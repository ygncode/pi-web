#!/usr/bin/env python3
import json
import os
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOCS_DIR = ROOT / "user-docs"
EN_DIR = DOCS_DIR / "en"

# Override with PI_USERDOCS_MODEL=provider/model (same idea as PI_README_MODEL in build_readmes.py).
MODEL = os.environ.get("PI_USERDOCS_MODEL", "opencode-go/deepseek-v4-pro")

# Every page of the docs, in the order of the sidebar.
DOCS = [
    doc
    for group in json.loads((EN_DIR / "site.json").read_text())["groups"]
    for doc in group["pages"]
]

# code -> native name (display order). en first.
LANGS = [
    ("en", "English"),
    ("es", "Español"),
    ("fr", "Français"),
    ("de", "Deutsch"),
    ("zh", "中文"),
    ("ja", "日本語"),
    ("id", "Bahasa Indonesia"),
    ("ms", "Bahasa Melayu"),
    ("vi", "Tiếng Việt"),
    ("th", "ไทย"),
    ("fil", "Filipino"),
    ("my", "မြန်မာ"),
    ("km", "ភាសាខ្មែរ"),
    ("lo", "ລາວ"),
]

TRANSLATE_TARGET = {
    "es": "Spanish (Español)",
    "fr": "French (Français)",
    "de": "German (Deutsch)",
    "zh": "Simplified Chinese (简体中文)",
    "ja": "Japanese (日本語)",
    "id": "Indonesian (Bahasa Indonesia)",
    "ms": "Malay (Bahasa Melayu)",
    "vi": "Vietnamese (Tiếng Việt)",
    "th": "Thai (ไทย)",
    "fil": "Filipino",
    "my": "Burmese (မြန်မာ)",
    "km": "Khmer (ភាសាខ្មែរ)",
    "lo": "Lao (ລາວ)",
}

NAV_RE = re.compile(r'\n\n<div align="center">\n\n\*\*English\*\*.*?\n\n</div>\n', re.DOTALL)


def nav_block(current: str) -> str:
    parts = []
    for code, name in LANGS:
        if code == current:
            parts.append(f"**{name}**")
        else:
            parts.append(f"[{name}](../{code}/README.md)")
    return '<div align="center">\n\n' + " · ".join(parts) + "\n\n</div>"


PROMPT = """You are translating a software project's documentation page from English into {target}.

Rules:
- Output ONLY the translated Markdown. No preamble, no commentary, no surrounding code fence.
- Preserve all Markdown structure exactly: headings, tables (keep the | column layout), blockquotes (>), lists, bold/italic, horizontal rules (---), HTML tags, and all emoji.
- Do NOT translate or alter: fenced code blocks and their contents, inline code in backticks, URLs, file paths, link targets in parentheses, image paths, and anchor fragments (#...).
- Translate visible prose, link text, table cell text, and image alt text.
- Keep these terms in English / as-is: pi, pi-web, Tailscale, PWA, SSE, JSONL, fsnotify, launchd, systemd, macOS, Linux, Windows, npm, QR, RPC, MagicDNS, Claude, Cowork, OpenClaw, Hermes, Git, GitHub, Gist, Vim, pomodoro, beta, Termius, Chrome, Edge, Safari.

Here is the Markdown to translate (begin your output directly with the translated content):

{body}
"""


def translate(body: str, code: str) -> str:
    prompt = PROMPT.format(target=TRANSLATE_TARGET[code], body=body)
    result = subprocess.run(
        ["pi", "-p", "--model", MODEL, "--no-session", prompt],
        capture_output=True,
        text=True,
        timeout=600,
    )
    if result.returncode != 0:
        raise RuntimeError(f"pi failed for {code}: {result.stderr}")
    out = result.stdout.strip()
    if out.startswith("```"):
        out = re.sub(r"^```[a-zA-Z]*\n", "", out)
        out = re.sub(r"\n```$", "", out)
    out = re.sub(r"^\s*---\s*\n+", "", out)  # drop a leading hr the model may echo
    return out.strip()


def build_readme(code: str, name: str) -> str:
    src = (EN_DIR / "README.md").read_text()
    src_no_nav = NAV_RE.sub("", src, count=1)
    if code == "en":
        translated = src_no_nav
    else:
        translated = translate(src_no_nav, code)
    title, _, rest = translated.partition("\n")
    return f"{title}\n\n{nav_block(code)}\n\n{rest.lstrip()}\n"


def build_doc(doc: str, code: str) -> str:
    src = (EN_DIR / f"{doc}.md").read_text()
    if code == "en":
        return src
    return translate(src, code) + "\n"


# hero.json is the home page and site.json has the page titles and the texts of the
# theme (see scripts/build_site.py). Only their texts are translated.
JSON_FILES = ["hero.json", "site.json"]
# Keys whose values are for the machine. llms.txt exists in English only.
KEPT_KEYS = {"to", "link", "icon", "theme", "install", "picture", "pictures", "video", "llms"}
JSON_PROMPT = """Translate the string VALUES of this JSON object into {target}.

Rules:
- Output ONLY valid JSON with the exact same keys. No preamble, no commentary, no code fence.
- Translate every value into {target}.
- Keep these terms in English / as-is: pi, pi-web, pi-web-ctl, PWA, SSE, MCP, Tailscale, GitHub, macOS, Linux, Windows, npm, Claude, AGENTS.md.
- Keep Markdown links and placeholders such as {{page}} and {{llms}} exactly as they are.
- Preserve emoji and punctuation.

{payload}
"""


def text_paths(value, path=()) -> list[tuple]:
    if isinstance(value, dict):
        return [
            found
            for key, child in value.items()
            if key not in KEPT_KEYS and not (key == "pages" and path[:1] == ("groups",))
            for found in text_paths(child, (*path, key))
        ]
    if isinstance(value, list):
        return [found for i, child in enumerate(value) for found in text_paths(child, (*path, i))]
    return [path] if isinstance(value, str) else []


def build_json(name: str, code: str) -> str:
    data = json.loads((EN_DIR / name).read_text())
    data.pop("llms", None)
    paths = text_paths(data)
    payload = json.dumps(
        {str(i): _at(data, p) for i, p in enumerate(paths)}, ensure_ascii=False, indent=2
    )
    prompt = JSON_PROMPT.format(target=TRANSLATE_TARGET[code], payload=payload)
    result = subprocess.run(
        ["pi", "-p", "--model", MODEL, "--no-session", prompt],
        capture_output=True,
        text=True,
        timeout=600,
    )
    if result.returncode != 0:
        raise RuntimeError(f"pi failed for {code} {name}: {result.stderr}")
    out = re.sub(r"\n```$", "", re.sub(r"^```[a-zA-Z]*\n", "", result.stdout.strip()))
    translated = json.loads(out)
    if len(translated) != len(paths):
        raise RuntimeError(f"{code} {name}: expected {len(paths)} strings, got {len(translated)}")
    for i, path in enumerate(paths):
        _set(data, path, translated[str(i)])
    return json.dumps(data, ensure_ascii=False, indent=2) + "\n"


def _at(obj, path):
    for key in path:
        obj = obj[key]
    return obj


def _set(obj, path, value):
    for key in path[:-1]:
        obj = obj[key]
    obj[path[-1]] = value


def parse_args(argv: list[str]) -> tuple[list[str], list[str]]:
    """Split argv into (languages, docs).

      build_userdocs.py                        # all languages, all docs + JSON files
      build_userdocs.py es ja                  # selected languages
      build_userdocs.py --docs install         # all languages, selected docs
      build_userdocs.py es --docs install      # both filters

    The JSON files are translated only when no --docs filter is given.
    """
    langs: list[str] = []
    docs: list[str] = []
    in_docs = False
    for arg in argv:
        if arg == "--docs":
            in_docs = True
        elif in_docs:
            docs.append(arg)
        else:
            langs.append(arg)
    return langs, docs


def main():
    only, only_docs = parse_args(sys.argv[1:])
    unknown = [doc for doc in only_docs if doc not in DOCS]
    if unknown:
        print(
            f"unknown doc(s): {', '.join(unknown)} (known: {', '.join(DOCS)})",
            file=sys.stderr,
        )
        sys.exit(2)
    docs = only_docs or DOCS
    for code, name in LANGS:
        if code == "en":
            continue
        if only and code not in only:
            continue
        out_dir = DOCS_DIR / code
        out_dir.mkdir(parents=True, exist_ok=True)
        for doc in docs:
            print(f"[{code}] {doc}…", flush=True)
            if doc == "README":
                content = build_readme(code, name)
            else:
                content = build_doc(doc, code)
            (out_dir / f"{doc}.md").write_text(content)
        if only_docs:
            print(f"[{code}] done ({len(docs)} docs)", flush=True)
            continue
        for name in JSON_FILES:
            print(f"[{code}] {name}…", flush=True)
            (out_dir / name).write_text(build_json(name, code))
        print(f"[{code}] done ({len(DOCS)} docs + {len(JSON_FILES)} JSON files)", flush=True)


if __name__ == "__main__":
    main()
