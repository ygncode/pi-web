#!/usr/bin/env python3
"""Sync every web/src/shared/locales/<code>.js with en.js, the source of truth.

For each locale: keys in en.js that the locale lacks (or whose translation
drops/adds {placeholders}) are machine-translated with one `pi` call per
locale; keys the locale has but en.js no longer does are removed. The file is
rewritten in en.js key order with en.js's section comments, then Prettier runs.

Usage:
  python3 scripts/sync_locales.py                 # sync all locales
  python3 scripts/sync_locales.py ja th           # only these locales
  python3 scripts/sync_locales.py --check         # report drift, exit 1 if any
  python3 scripts/sync_locales.py --dry-run       # translate, print, don't write
  python3 scripts/sync_locales.py --retranslate settings.foo common.bar

Model: --model, else $PI_LOCALE_MODEL, else DEFAULT_MODEL.
"""
from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
WEB_DIR = REPO / "web"
LOCALES_DIR = WEB_DIR / "src" / "shared" / "locales"
EN_PATH = LOCALES_DIR / "en.js"

DEFAULT_MODEL = "deepseek/deepseek-v4-pro"
PARALLEL_LOCALES = 4
MAX_REFERENCE_PAIRS = 25

LANGS = [
    ("de", "Deutsch"),
    ("es", "Español"),
    ("fil", "Filipino"),
    ("fr", "Français"),
    ("id", "Bahasa Indonesia"),
    ("ja", "日本語"),
    ("km", "ខ្មែរ"),
    ("lo", "ລາວ"),
    ("ms", "Bahasa Melayu"),
    ("my", "မြန်မာ"),
    ("th", "ไทย"),
    ("vi", "Tiếng Việt"),
    ("zh", "中文"),
]

PLACEHOLDER_RE = re.compile(r"\{(\w+)\}")
KEY_START_RE = re.compile(r"^\s*'([^']+)':")
COMMENT_RE = re.compile(r"^\s*//")

NODE_LOAD = (
    "const { pathToFileURL } = await import('node:url');"
    "const m = await import(pathToFileURL(process.argv[1]).href);"
    "process.stdout.write(JSON.stringify(m.default));"
)


def load_locale(path: Path) -> dict[str, str]:
    result = subprocess.run(
        ["node", "--input-type=module", "-e", NODE_LOAD, str(path)],
        capture_output=True,
        text=True,
        check=True,
    )
    return json.loads(result.stdout)


def placeholders(value: str) -> set[str]:
    return set(PLACEHOLDER_RE.findall(value))


def find_drift(en: dict[str, str], locale: dict[str, str]):
    missing = [k for k in en if k not in locale]
    stale = [k for k in locale if k not in en]
    bad_placeholders = [
        k for k in en if k in locale and placeholders(en[k]) != placeholders(locale[k])
    ]
    return missing, stale, bad_placeholders


def build_prompt(code: str, native: str, en: dict, locale: dict, keys: list[str]) -> str:
    prefixes = {k.split(".")[0] for k in keys}
    references = [
        {"key": k, "english": en[k], "translation": locale[k]}
        for k in en
        if k in locale and k not in keys and k.split(".")[0] in prefixes
    ][:MAX_REFERENCE_PAIRS]
    to_translate = {k: en[k] for k in keys}
    return (
        f"You translate English UI strings of pi-web (a web UI for the `pi` coding "
        f"agent) into {native} (locale code `{code}`).\n\n"
        f"Rules:\n"
        f"- Keep every {{placeholder}} (e.g. {{name}}, {{count}}) exactly as written; "
        f"never translate or rename it.\n"
        f"- Keep brand/product terms as-is: pi, pi-web, Git, GitHub, Gist, PR, SSE, "
        f"JSON, Markdown, HTML, URL.\n"
        f"- Keep keyboard keys and shortcuts as-is (Enter, Esc, Shift, Ctrl, Cmd, ⌘, Tab, ↑, ↓).\n"
        f"- Keep any HTML tags exactly; translate only the text between them.\n"
        f"- Match the tone and terminology of the existing translations below.\n\n"
        f"Existing translations in this locale (style reference):\n"
        f"{json.dumps(references, ensure_ascii=False, indent=2)}\n\n"
        f"Translate these (key -> English):\n"
        f"{json.dumps(to_translate, ensure_ascii=False, indent=2)}\n\n"
        f"Respond with ONLY one JSON object mapping each key to its {native} "
        f"translation. No prose, no code fences.\n"
    )


def call_pi(model: str, prompt: str) -> str:
    result = subprocess.run(
        ["pi", "-p", "--model", model, "--no-session", prompt],
        capture_output=True,
        text=True,
        timeout=900,
    )
    if result.returncode != 0:
        raise RuntimeError(f"pi exited {result.returncode}: {result.stderr.strip()}")
    return result.stdout


def parse_json_reply(raw: str) -> dict[str, str]:
    first, last = raw.find("{"), raw.rfind("}")
    if first == -1 or last == -1:
        raise ValueError("no JSON object in reply")
    data = json.loads(raw[first : last + 1])
    if not isinstance(data, dict):
        raise ValueError("reply is not a JSON object")
    return {str(k): v for k, v in data.items() if isinstance(v, str)}


def translate(code, native, model, en, locale, keys, log) -> dict[str, str]:
    accepted: dict[str, str] = {}
    pending = list(keys)
    for attempt in (1, 2):
        if not pending:
            break
        try:
            reply = parse_json_reply(call_pi(model, build_prompt(code, native, en, locale, pending)))
        except (RuntimeError, ValueError, json.JSONDecodeError, subprocess.TimeoutExpired) as err:
            log(f"attempt {attempt} failed: {err}")
            continue
        for key in list(pending):
            value = reply.get(key, "").strip()
            if value and placeholders(value) == placeholders(en[key]):
                accepted[key] = value
                pending.remove(key)
        if pending:
            log(f"attempt {attempt}: {len(pending)} key(s) invalid or missing: {', '.join(pending)}")
    for key in pending:
        log(f"SKIPPED {key} (left untranslated; falls back to English)")
    return accepted


def js_string(value: str) -> str:
    escaped = (
        value.replace("\\", "\\\\")
        .replace("'", "\\'")
        .replace("\n", "\\n")
        .replace("\r", "\\r")
        .replace("\u2028", "\\u2028")
        .replace("\u2029", "\\u2029")
    )
    return f"'{escaped}'"


def render_locale(en_lines: list[str], header: list[str], values: dict[str, str]) -> str:
    out = list(header)
    out.append("export default {")
    body_started = False
    for line in en_lines:
        if not body_started:
            body_started = line.startswith("export default {")
            continue
        if line.startswith("};"):
            break
        key_match = KEY_START_RE.match(line)
        if key_match:
            key = key_match.group(1)
            if key in values:
                out.append(f"  '{key}': {js_string(values[key])},")
        elif COMMENT_RE.match(line) or not line.strip():
            out.append(line.rstrip())
    out.append("};")
    return "\n".join(out) + "\n"


def leading_comments(path: Path) -> list[str]:
    header = []
    for line in path.read_text(encoding="utf-8").splitlines():
        if not line.startswith("//"):
            break
        header.append(line)
    return header


def main() -> int:
    parser = argparse.ArgumentParser(description="Sync locale files with en.js via pi.")
    parser.add_argument("locales", nargs="*", help="locale codes to limit the run (default: all)")
    parser.add_argument("--check", action="store_true", help="report drift only; exit 1 if any")
    parser.add_argument("--dry-run", action="store_true", help="translate and print, don't write")
    parser.add_argument("--retranslate", nargs="+", default=[], metavar="KEY",
                        help="force re-translation of these keys (e.g. English changed)")
    parser.add_argument("--model", default=os.environ.get("PI_LOCALE_MODEL", DEFAULT_MODEL))
    args = parser.parse_args()

    known = dict(LANGS)
    unknown = [c for c in args.locales if c not in known]
    if unknown:
        parser.error(f"unknown locale(s): {', '.join(unknown)}")
    langs = [(c, n) for c, n in LANGS if not args.locales or c in args.locales]

    en = load_locale(EN_PATH)
    en_lines = EN_PATH.read_text(encoding="utf-8").splitlines()
    line_keys = [m.group(1) for line in en_lines if (m := KEY_START_RE.match(line))]
    if line_keys != list(en):
        sys.exit("en.js layout not understood: key lines don't match the module's keys")
    bad_retranslate = [k for k in args.retranslate if k not in en]
    if bad_retranslate:
        parser.error(f"--retranslate key(s) not in en.js: {', '.join(bad_retranslate)}")

    def sync(code: str, native: str) -> bool:
        def log(msg: str) -> None:
            print(f"[{code}] {msg}", flush=True)

        path = LOCALES_DIR / f"{code}.js"
        locale = load_locale(path)
        missing, stale, bad_placeholders = find_drift(en, locale)
        drifted = bool(missing or stale or bad_placeholders)
        log(f"missing {len(missing)}, stale {len(stale)}, placeholder mismatch {len(bad_placeholders)}")
        for label, keys in (("missing", missing), ("stale", stale), ("placeholders", bad_placeholders)):
            if keys and (args.check or args.dry_run):
                log(f"  {label}: {', '.join(keys)}")
        if args.check:
            return drifted

        to_translate = [k for k in en if k in missing or k in bad_placeholders or k in args.retranslate]
        if not to_translate and not stale:
            return False
        translations = {}
        if to_translate:
            log(f"translating {len(to_translate)} key(s) with {args.model}…")
            translations = translate(code, native, args.model, en, locale, to_translate, log)
        values = {k: v for k, v in locale.items() if k in en and k not in bad_placeholders}
        values.update(translations)
        if args.dry_run:
            for key, value in translations.items():
                log(f"  {key}: {value}")
            return drifted
        path.write_text(render_locale(en_lines, leading_comments(path), values), encoding="utf-8")
        log(f"wrote {len(translations)} translation(s), removed {len(stale)} stale key(s)")
        return True

    with ThreadPoolExecutor(max_workers=PARALLEL_LOCALES) as pool:
        results = list(pool.map(lambda lang: sync(*lang), langs))

    if args.check:
        print("drift found" if any(results) else "no drift")
        return 1 if any(results) else 0
    if any(results) and not args.dry_run:
        subprocess.run(["npx", "prettier", "--write", "src/shared/locales"], cwd=WEB_DIR, check=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
