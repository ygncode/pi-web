#!/usr/bin/env python3
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

from build_site import bold_beside_punctuation

ROOT = Path(__file__).resolve().parent.parent
README = ROOT / "README.md"
OUT_DIR = ROOT / "user-docs" / "readme"

# code -> native name, in display order. en first.
# Override with PI_README_MODEL=provider/model (same idea as sync_locales.py --model).
DEFAULT_MODEL = "opencode-go/deepseek-v4-pro"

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

# Full language names for the translation instruction.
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


def extract_body(text: str) -> str:
    """Everything after the title, the badges and the language list."""
    return text.split("</div>\n\n", 1)[1]


def rewrite_paths(body: str) -> str:
    body = re.sub(r'(\(|src="|srcset=")user-docs/', r"\1../", body)
    # Other files of the repository, such as LICENSE.
    return re.sub(r"\]\((?!\.\./|#|[a-z]+:)", "](../../", body)


def nav_line(current: str) -> str:
    parts = []
    for code, name in LANGS:
        if code == current:
            parts.append(f"**{name}**")
        elif code == "en":
            parts.append(f"[{name}](../../README.md)")
        else:
            parts.append(f"[{name}](README.{code}.md)")
    return " · ".join(parts)


def header(current: str) -> str:
    return f"""<h1 align="center">pi-web</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dw/@ygncode/pi-web?label=downloads/wk&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Windows-555)

{nav_line(current)}

</div>

"""


PROMPT = """You are translating a software project's README from English into {target}.

Rules:
- Output ONLY the translated Markdown. No preamble, no code fences around the whole thing, no commentary.
- Preserve all Markdown structure exactly: headings (##), tables, blockquotes, line breaks, HTML tags (<picture>, <source>, <img>, <table>, <br />).
- Do NOT translate or alter: code blocks (the ``` fenced ASCII diagram and bash commands), URLs, file paths, link targets in parentheses, image src attributes, HTML attribute values.
- Translate the visible link text and table cell text.
- Keep these terms in English / as-is: pi, pi-web, Tailscale, PWA, SSE, JSONL, fsnotify, launchd, systemd, macOS, Linux, npm, QR, RPC, MagicDNS, Claude, Cowork, beta.
- Keep the GitHub alert keywords literally as `> [!WARNING]` and `> [!TIP]` (do not translate WARNING/TIP), but translate the alert body text.

Here is the Markdown to translate:

---
{body}
"""


def translate(body: str, code: str) -> str:
    prompt = PROMPT.format(target=TRANSLATE_TARGET[code], body=body)
    model = os.environ.get("PI_README_MODEL", DEFAULT_MODEL)
    with tempfile.TemporaryDirectory() as empty_folder:
        # PI_README_CLI=agy calls agy; -p=PROMPT because "-p --model" takes "--model" as the prompt.
        command = (
            ["agy", "--model", model, "--mode", "plan", "--effort", "low", f"-p={prompt}"]
            if os.environ.get("PI_README_CLI") == "agy"
            else ["pi", "-p", "--model", model, "--no-session", prompt]
        )
        result = subprocess.run(command, capture_output=True, text=True, timeout=600, cwd=empty_folder)
    if result.returncode != 0:
        raise RuntimeError(f"pi failed for {code}: {result.stderr}")
    out = result.stdout.strip()
    # Strip an accidental wrapping code fence if present.
    if out.startswith("```"):
        out = re.sub(r"^```[a-zA-Z]*\n", "", out)
        out = re.sub(r"\n```$", "", out)
    return out.strip()


def main():
    only = sys.argv[1:]  # optional list of codes to (re)build
    text = README.read_text()
    body = rewrite_paths(extract_body(text))
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for code, name in LANGS:
        if code == "en":
            continue
        if only and code not in only:
            continue
        print(f"[{code}] translating…", flush=True)
        translated = translate(body, code)
        # GitHub shows this file itself, so the site's repair of bold text is needed here too.
        content = header(code) + bold_beside_punctuation(translated) + "\n"
        (OUT_DIR / f"README.{code}.md").write_text(content)
        print(f"[{code}] wrote README.{code}.md ({len(content)} bytes)", flush=True)


if __name__ == "__main__":
    main()
