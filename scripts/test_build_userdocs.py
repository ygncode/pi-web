import json
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import build_userdocs

PAGE = """# Chat

## Which keys

Open a session and choose **New** to write your very first message there.

| Key | What it does |
|---|---|
| `Enter` | Sends, see [Sessions](sessions.md#names) |

```bash
# Open the browser
pi-web -o
```
"""
TRANSLATED = """# Chat

## Die Tasten

Öffne eine Sitzung und wähle **Neu**, um deine erste Nachricht zu schreiben.

| Taste | Was sie tut |
|---|---|
| `Enter` | Sendet, siehe [Sitzungen](sessions.md#names) |

```bash
# Open the browser
pi-web -o
```
"""


class FindProblemsTest(unittest.TestCase):
    def test_accepts_a_translation_with_the_same_structure(self):
        self.assertEqual(build_userdocs.find_problems(PAGE, TRANSLATED), [])

    def test_finds_what_a_translation_may_not_change(self):
        for old, new, problem in [
            ("sessions.md#names", "sessions.md#namen", "link and image targets"),
            ("`Enter`", "`Eingabe`", "inline code"),
            ("pi-web -o", "pi-web --offen", "fenced code blocks"),
            ("# Chat", "## Chat", "headings"),
            ("| Taste | Was sie tut |", "| Taste |", "table columns"),
            ("**Neu**", "Neu", "bold text"),
            ("## Die Tasten", "## Which keys", "headings left"),
        ]:
            with self.subTest(problem):
                found = build_userdocs.find_problems(PAGE, TRANSLATED.replace(old, new))
                self.assertTrue(any(each.startswith(problem) for each in found), found)

    def test_code_with_a_backtick_inside_ends_where_it_should(self):
        english = "| `` Ctrl+` `` | Shows the terminal. It is `Ctrl` on macOS too |\n"
        german = "| `` Ctrl+` `` | Zeigt das Terminal. Auch auf dem Mac ist es `Ctrl` |\n"
        self.assertEqual(build_userdocs.find_problems(english, german), [])
        self.assertIn("inline code changed", build_userdocs.find_problems(english, german.replace("Ctrl+`", "Strg+`"))[0])

    def test_finds_a_sentence_left_in_english(self):
        found = build_userdocs.find_problems(PAGE, PAGE)
        self.assertTrue(any(each.startswith("left in English") for each in found), found)


class AppNamesTest(unittest.TestCase):
    def test_finds_names_with_a_comma_or_a_quoted_part(self):
        names = build_userdocs.app_names("chat", "**Update automatically,** and **Sent by the session** with its name, or **3 idle**.", "de")
        self.assertIn("  - Update automatically = Automatisch aktualisieren\n", names)
        self.assertIn("  - Sent by the session = Gesendet von der Sitzung\n", names)
        self.assertIn("  - 3 idle = 3 inaktiv\n", names)

    def test_finds_names_that_end_with_a_full_stop(self):
        names = build_userdocs.app_names("manage-sessions", "Wait for **Paused. Safe to leave.**", "de")
        self.assertIn("  - Paused. Safe to leave. = Pausiert. Du kannst jetzt gefahrlos gehen.\n", names)

    def test_prefers_the_words_of_the_part_that_the_page_is_about(self):
        self.assertIn("  - Delete = I-delete\n", build_userdocs.app_names("follow-work", "**Delete**", "fil"))


class TextPathsTest(unittest.TestCase):
    def test_skips_what_is_for_the_machine(self):
        site = {
            "groups": [{"title": "Start", "pages": ["README"]}],
            "ui": {"close": "Close"},
            "pages": {"install": {"nav": "Install"}},
            "install": "npm install",
        }
        self.assertEqual(
            build_userdocs.text_paths(site),
            [("groups", 0, "title"), ("ui", "close"), ("pages", "install", "nav")],
        )

    def test_every_page_has_a_file(self):
        for doc in [*build_userdocs.DOCS, *build_userdocs.JSON_FILES]:
            self.assertTrue(build_userdocs.english_source(doc), doc)
        json.loads(build_userdocs.english_source("site.json"))


if __name__ == "__main__":
    unittest.main()
