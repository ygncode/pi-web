"""Tests for scripts/sync_locales.py. Run: python3 -m unittest scripts/test_sync_locales.py"""
from __future__ import annotations

import contextlib
import io
import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent))
import sync_locales  # noqa: E402

EN_JS = """// English source.
export default {
  // ── Common ──
  'common.cancel': 'Cancel',
  'common.close': 'Close {name}',
  'common.sessions': 'Sessions',
  'common.range': '{start}–{end}',
};
"""

FR_JS = """// Français — machine-drafted.
export default {
  // ── Common ──
  'common.cancel': 'Annuler',
  'common.close': 'Fermer {name}',
  'common.sessions': 'Sessions',
  'common.range': '{start}–{end}',
};
"""


def js_locale(values: dict[str, str], header: str = "// Français — machine-drafted.") -> str:
    body = "".join(f"  '{k}': {sync_locales.js_string(v)},\n" for k, v in values.items())
    return f"{header}\nexport default {{\n{body}}};\n"


class SyncLocalesTest(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        (self.tmp / "en.js").write_text(EN_JS, encoding="utf-8")
        self.fr = self.tmp / "fr.js"
        self.fr.write_text(FR_JS, encoding="utf-8")
        self.prompts: list[str] = []
        self.replies: list[dict] = []
        self.prettier_calls: list[list[str]] = []
        real_run = sync_locales.subprocess.run

        def fake_run(cmd, *args, **kwargs):
            if cmd[0] == "npx":
                self.prettier_calls.append(cmd)
                return mock.Mock(returncode=0)
            return real_run(cmd, *args, **kwargs)

        def fake_call_pi(model, prompt):
            self.prompts.append(prompt)
            return json.dumps(self.replies.pop(0) if self.replies else {})

        for patcher in (
            mock.patch.object(sync_locales, "LOCALES_DIR", self.tmp),
            mock.patch.object(sync_locales, "EN_PATH", self.tmp / "en.js"),
            mock.patch.object(sync_locales, "WEB_DIR", self.tmp),
            mock.patch.object(sync_locales, "LANGS", [("fr", "Français")]),
            mock.patch.object(sync_locales.subprocess, "run", side_effect=fake_run),
            mock.patch.object(sync_locales, "call_pi", side_effect=fake_call_pi),
        ):
            patcher.start()
            self.addCleanup(patcher.stop)

    def run_main(self, *argv: str) -> tuple[int, str]:
        out = io.StringIO()
        with contextlib.redirect_stdout(out):
            code = sync_locales.main(list(argv))
        return code, out.getvalue()

    def fr_values(self) -> dict:
        return sync_locales.load_locale(self.fr)

    def test_unresolved_retranslate_exits_nonzero_and_keeps_old_value(self):
        self.replies = [{}, {"common.cancel": "Fermer {oops}"}]
        code, out = self.run_main("--retranslate", "common.cancel")
        self.assertEqual(code, sync_locales.EXIT_UNRESOLVED)
        self.assertEqual(self.fr_values()["common.cancel"], "Annuler")
        self.assertIn("FAILED [fr] unresolved: common.cancel", out)

    def test_unresolved_bad_placeholder_is_removed_and_reported(self):
        self.fr.write_text(FR_JS.replace("Fermer {name}", "Fermer {nom}"), encoding="utf-8")
        code, out = self.run_main()
        self.assertEqual(code, sync_locales.EXIT_UNRESOLVED)
        self.assertNotIn("common.close", self.fr_values())
        self.assertIn("removed, falls back to English", out)

    def test_successful_keys_written_even_when_others_fail(self):
        self.fr.write_text(js_locale({"common.range": "{start}–{end}"}), encoding="utf-8")
        reply = {"common.cancel": "Annuler", "common.sessions": "Séances"}
        self.replies = [reply, reply]
        code, _ = self.run_main()
        self.assertEqual(code, sync_locales.EXIT_UNRESOLVED)
        values = self.fr_values()
        self.assertEqual(values["common.cancel"], "Annuler")
        self.assertNotIn("common.close", values)

    def test_echoed_english_is_retried_once_then_warned(self):
        self.fr.write_text(js_locale({"common.close": "Fermer {name}"}), encoding="utf-8")
        reply = {"common.cancel": "Annuler", "common.sessions": "Sessions", "common.range": "{start}–{end}"}
        self.replies = [reply, {"common.sessions": "Sessions"}]
        code, out = self.run_main()
        self.assertEqual(code, 0)
        self.assertEqual(len(self.prompts), 2)
        self.assertIn('"common.sessions"', self.prompts[1])
        self.assertNotIn('"common.range": "{start}', self.prompts[1])
        self.assertIn("same as English, please check: common.sessions", out)
        self.assertEqual(self.fr_values()["common.sessions"], "Sessions")

    def test_echo_retry_accepts_a_real_translation(self):
        self.fr.write_text(js_locale({"common.close": "Fermer {name}", "common.range": "{start}–{end}"}), encoding="utf-8")
        self.replies = [{"common.cancel": "Cancel", "common.sessions": "Séances"}, {"common.cancel": "Annuler"}]
        code, out = self.run_main()
        self.assertEqual(code, 0)
        self.assertNotIn("same as English", out)
        self.assertEqual(self.fr_values()["common.cancel"], "Annuler")

    def test_rendered_key_mismatch_aborts_without_writing(self):
        self.fr.write_text(js_locale({"common.close": "Fermer {name}"}), encoding="utf-8")
        before = self.fr.read_text(encoding="utf-8")
        self.replies = [{"common.cancel": "Annuler", "common.sessions": "Séances", "common.range": "{start}–{end}"}]
        with mock.patch.object(sync_locales, "render_locale", return_value="export default {\n};\n"):
            code, out = self.run_main()
        self.assertEqual(code, sync_locales.EXIT_UNRESOLVED)
        self.assertEqual(self.fr.read_text(encoding="utf-8"), before)
        self.assertIn("ABORTED", out)
        self.assertEqual(self.prettier_calls, [])

    def test_en_without_export_marker_fails_early(self):
        (self.tmp / "en.js").write_text(EN_JS.replace("export default {", "const x = {") + "export default x;\n", encoding="utf-8")
        with self.assertRaises(SystemExit) as ctx:
            self.run_main()
        self.assertIn("layout not understood", str(ctx.exception.code))

    def test_empty_value_is_drift_and_retranslated(self):
        self.fr.write_text(FR_JS.replace("'Annuler'", "'  '"), encoding="utf-8")
        missing, stale, bad, empty = sync_locales.find_drift(
            sync_locales.load_locale(self.tmp / "en.js"), self.fr_values()
        )
        self.assertEqual((missing, stale, bad, empty), ([], [], [], ["common.cancel"]))
        self.assertEqual(sync_locales.find_drift({"a": "x"}, {"a": 3})[3], ["a"])
        code, _ = self.run_main("--check")
        self.assertEqual(code, 1)
        self.replies = [{"common.cancel": "Annuler"}]
        code, _ = self.run_main()
        self.assertEqual(code, 0)
        self.assertEqual(self.fr_values()["common.cancel"], "Annuler")

    def test_unicode_placeholder_not_matched(self):
        self.assertEqual(sync_locales.placeholders("{名前} {count}"), {"count"})

    def test_prettier_only_on_written_paths(self):
        code, _ = self.run_main()
        self.assertEqual((code, self.prettier_calls), (0, []))
        self.fr.write_text(FR_JS.replace("'Annuler'", "''"), encoding="utf-8")
        self.replies = [{"common.cancel": "Annuler"}]
        code, _ = self.run_main()
        self.assertEqual(code, 0)
        self.assertEqual(self.prettier_calls, [["npx", "prettier", "--write", str(self.fr)]])



class SectionNotesTest(unittest.TestCase):
    SOURCE = """export default {
  // ── Common ──
  'common.ok': 'OK',

  // ── Steps ──
  // Past tense.
  'steps.read': 'Read {object}',
  'steps.ran': 'Ran {object}',
};
"""

    def test_gives_the_comment_of_a_section_once(self):
        notes = sync_locales.section_notes(self.SOURCE, ["common.ok", "steps.read", "steps.ran"])
        self.assertEqual(notes, "// ── Steps ──\n// Past tense.")


if __name__ == "__main__":
    unittest.main()
