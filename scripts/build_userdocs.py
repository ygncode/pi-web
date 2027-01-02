#!/usr/bin/env python3
"""Translate user-docs/en into the other languages with a model, through pi.

  build_userdocs.py                        what is new or changed, all languages
  build_userdocs.py es ja                  the same, selected languages
  build_userdocs.py --docs chat site.json  selected files, also if unchanged
  build_userdocs.py --jobs 2               calls at the same time (default 3)

Every reply is checked: links, code, headings and tables have to be those of the
English page. A bad reply is asked for again, and never written.
translated.json holds which English text each file was made from.
"""

import argparse
import hashlib
import json
import os
import re
import subprocess
import sys
import tempfile
import threading
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from sync_locales import load_locale

ROOT = Path(__file__).resolve().parent.parent
DOCS_DIR = ROOT / "user-docs"
EN_DIR = DOCS_DIR / "en"
LOCALES_DIR = ROOT / "web" / "src" / "shared" / "locales"
SOURCES_FILE = "translated.json"
ATTEMPTS = 3

# Override with PI_USERDOCS_MODEL=provider/model (same idea as PI_README_MODEL in build_readmes.py).
# PI_USERDOCS_CLI=agy calls agy instead of pi; then the model is an agy model such as claude-sonnet-5-5-low.
USE_AGY = os.environ.get("PI_USERDOCS_CLI") == "agy"
MODEL = os.environ.get("PI_USERDOCS_MODEL", "claude-sonnet-5-5-low" if USE_AGY else "opencode-go/deepseek-v4-pro")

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


PROMPT = """You are translating a page of the documentation of pi-web, a web interface for the coding agent pi, from English into {target}.

Rules:
- Output ONLY the translated Markdown. No preamble, no commentary, no surrounding code fence.
- Write the way a native speaker would explain it to a colleague: short, plain and correct. Translate the meaning, not word by word.
- Preserve all Markdown structure exactly: headings, tables (keep the | column layout), blockquotes (>), lists, bold/italic and line breaks between blocks.
- Do NOT translate or alter: fenced code blocks and their contents, inline code in backticks, URLs, file paths, link targets in parentheses, image paths, and anchor fragments (#...).
- Translate visible prose, every heading, link text, table cell text, image alt text, and example prompts in quotation marks or blockquotes. Links to headings keep working: the website gives them fixed addresses.
- Keep warnings and limits as strict as in English: "Do not merge" is a prohibition, not "no need to merge".
{meanings}
- Keep these terms in English / as-is: pi, pi-web, pi-web-ctl, Tailscale, MagicDNS, PWA, MCP, JSONL, launchd, systemd, macOS, Linux, Windows, npm, QR, SSH, HTTPS, Claude, Codex, Git, GitHub, Vim, btw, Termius, Chrome, Edge, Safari.
{app}{retry}
Here is the Markdown to translate (begin your output directly with the translated content):

{body}
"""

# English words that models have translated with the wrong meaning.
MEANINGS = """- What some words mean here:
  - run (noun): one time that pi works on something, from start to end. Use a noun for one execution, as in software; never the word for moving on foot, a road, or the command "run!". This holds also if the app's button for the list of runs has such a word.
  - approval: permission from the user. "Not your approval" means that the user has not agreed to anything by it.
  - "the work is done": the work is finished. Write a full clause with a verb for finishing.
  - merged work: the changes have already been merged. The work is merged, not the session.
  - on either: whichever of the two arrives, not both together.
  - analytics: collecting data about how people use pi-web. Not analysis in general.
  - preview: a view of the file itself, not an example.
  - what I want to use it for: the purpose, not the place.
  - Run key: a key of the Windows registry, not of a keyboard.
  - "they stay there", about a model on your own computer: the messages and files stay on the computer. Name them.
  - its login (of a model): the credential, such as a key or token.
  - session: one saved conversation with pi. Not a period of time.
  - weekday, in a sentence: write "Monday to Friday", because many languages have no word that leaves out the weekend.
  - Runs as a table heading over times: when it runs, not a list or a number of runs.
  - how often: at which interval, not how many times in total.
  - to lock out a phone: that phone can no longer open pi-web. The phone itself is not blocked.
  - set up: install and configure.
  - to remove a machine: take it off the list. Nothing on it is deleted.
  - theme: the colors of the app. Not a team."""

# The names of buttons and settings, as the translated app shows them.
APP_NAMES = """- Names of buttons, menus and settings, where the page tells the reader to click or look for them, also in tables: use exactly the words of the {target} app, listed here. Names that are not listed stay in English. Where such a word is only part of a sentence, such as "**Queue** a message", write the sentence naturally instead.
{names}
- Use these words for the same things throughout. They are button texts: inside a sentence, change their form and capital letters to what the sentence needs, as in any other text.
{terms}
- Text of links to other pages of the documentation, if the English text is the name of the page:
{pages}
- Address the reader as the app does. Examples from the app:
{examples}
"""
# Words that appear on many pages and should be the same on all of them.
APP_TERMS = {
    "session (as in New Session)": "index.newSession",
    "theme": "settings.theme",
    "machine": "machines.choose",
    "machines": "machines.title",
    "queue": "composer.queueActive",
    "fork": "menu.fork",
    "clone": "menu.clone",
    "outline": "session.outlineTab",
    "schedule": "schedules.navTitle",
    "archive": "sidebar.archive",
    "artifacts": "sidebar.artifacts",
    "scratchpad": "sidebar.scratchpad",
    "annotations": "sidebar.annotations",
    "activity view": "settings.activityView",
    "token (to sign in)": "machines.token",
    "thinking level": "schedules.fieldThinking",
}
# The part of the app that a page is about, if it has another name than the page.
APP_PARTS = {"follow-work": "projectFiles"}
APP_EXAMPLES = ["onboarding.intro", "machines.offlineMessage", "settings.catEnableHint"]


def app_names(doc: str, body: str, code: str) -> str:
    english, translated = (load_locale(LOCALES_DIR / f"{each}.js") for each in ("en", code))
    in_bold = {part.strip(" ,.:") for bold in re.findall(r"\*\*(.+?)\*\*", body) for part in bold.split("→")}
    in_bold |= set(re.findall(r"\b([A-Z]\w+) tab\b", body))
    # Tables list choices and states without bold text.
    first_cells = re.findall(r"^\| ([^|`]+?) \|", body, re.MULTILINE)
    in_bold |= {name for cell in first_cells for name in (cell, *cell.split(", "))}
    choices: dict[str, Counter] = {}
    for key, text in english.items():
        name, word = text.removesuffix(" (cron)"), translated.get(key, "")
        name, word = name.replace("“{name}”", "{name}"), re.sub(r"\W?\s?\{name\}\s?[”“»」’]", "{name}", word)
        if "{count}" in name:  # "3 idle" is "{count} idle"
            example = re.compile(re.escape(name).replace(re.escape("{count}"), r"(\d+)"))
            found = next(filter(None, map(example.fullmatch, sorted(in_bold))), None)
            if found:
                name, word = found[0], word.replace("{count}", found[1])
        if name.endswith(" {name}"):
            name = name.removesuffix(" {name}")
            word = word.removeprefix("{name} ").removesuffix(" {name}").replace("{name}", "…")
        if name.removesuffix(".") in in_bold and word:
            # On the page about machines, the words of that part of the app count.
            choices.setdefault(name, Counter())[word] += 100 if key.startswith(f"{APP_PARTS.get(doc, doc)}.") else 1
    names = []
    for text, found in sorted(choices.items()):
        likely = [word for word, count in found.most_common() if count > found.total() / 10]
        note = " (choose: a button that does it, or the name of a place)" if len(likely) > 1 else ""
        names.append(f"  - {text} = {' / '.join(likely[:3])}{note}")
    terms = [f"  - {word} = {translated[key]}" for word, key in APP_TERMS.items() if key in translated]
    english_site, site = (json.loads((DOCS_DIR / each / "site.json").read_text())["pages"] for each in ("en", code))
    pages = [f"  - {english_site[doc]['nav']} = {site[doc]['nav']}" for doc in DOCS if f"]({doc}.md" in body]
    examples = [f"  - {translated[key]}" for key in APP_EXAMPLES if key in translated]
    return APP_NAMES.format(
        target=TRANSLATE_TARGET[code], names="\n".join(names) or "  (none)", terms="\n".join(terms),
        pages="\n".join(pages) or "  (none)", examples="\n".join(examples),
    )


def ask_pi(prompt: str) -> str:
    with tempfile.TemporaryDirectory() as empty_folder:
        # -p=PROMPT: "-p --model" would take "--model" as the prompt. Plan mode and an empty folder: text only.
        command = (
            ["agy", "--model", MODEL, "--mode", "plan", "--effort", "low", f"-p={prompt}"]
            if USE_AGY
            else ["pi", "-p", "--model", MODEL, "--no-session", "--no-tools", "--no-context-files", "--no-skills", prompt]
        )
        result = subprocess.run(command, capture_output=True, text=True, timeout=900, cwd=empty_folder)
    if result.returncode != 0:
        raise RuntimeError(f"pi failed: {result.stderr.strip()[-300:]}")
    reply = result.stdout.strip()
    # Some models wrap the whole reply in a code fence. A page can also end with one.
    wrapped = re.fullmatch(r"```(?:markdown|md|json)?\n(.*)\n```", reply, re.DOTALL)
    return wrapped[1] if wrapped and not reply.startswith("```bash") else reply


# Also code in two backticks, which can have one inside: `` Ctrl+` ``.
INLINE_CODE = re.compile(r"(?<!`)(`+)(?!`)([^\n]+?)(?<!`)\1(?!`)")


def structure(text: str) -> dict:
    """The parts of a page that a translation may not change."""
    fence = re.compile(r"^( *)```.*?^\1```", re.DOTALL | re.MULTILINE)
    prose = fence.sub("", text)
    return {
        "fenced code blocks": [match[0] for match in fence.finditer(text)],
        "inline code": Counter(match[2] for match in INLINE_CODE.finditer(prose)),
        "link and image targets": Counter(re.findall(r"\]\(([^)\s]+)\)", prose)),
        "headings": re.findall(r"^#+(?= )", prose, re.MULTILINE),
        "table columns": [len(re.findall(r"(?<!\\)\|", line)) for line in prose.split("\n") if line.startswith("|")],
        "list items": len(re.findall(r"^ *(?:[-*]|\d+\.) ", prose, re.MULTILINE)),
        "blockquotes": len(re.findall(r"^>", prose, re.MULTILINE)),
        "bold text": prose.count("**"),
    }


def without_code_blocks(text: str) -> str:
    return re.sub(r"^( *)```.*?^\1```", "", text, flags=re.DOTALL | re.MULTILINE)


def sentences(text: str) -> list[str]:
    """The lines of a page that have enough words of their own to be translated."""
    text = re.sub(r"\]\([^)]*\)|https?://\S+", "", INLINE_CODE.sub("", without_code_blocks(text)))
    return [line.strip() for line in text.split("\n") if len(re.findall(r"\b[a-z]{3,}\b", line)) > 6]


def find_problems(source: str, translated: str) -> list[str]:
    problems = []
    expected, found = structure(source), structure(translated)
    for part, value in expected.items():
        if found[part] == value:
            continue
        if isinstance(value, Counter):
            # A language may need to repeat a word that English refers to with "it".
            missing, extra = list((value - found[part]).elements()), list(found[part].keys() - value.keys())
            if missing or extra:
                problems.append(f"{part} changed: missing {missing[:6]}, not in the original {extra[:6]}")
        else:
            examples = [each for each in value if each not in found[part]] if isinstance(value, list) else [value]
            problems.append(f"{part} differ from the original: {str(examples[:1])[:300]}")
    headings = re.compile(r"^#+ (.*\b[a-z]{3,}\b.*\b[a-z]{3,}\b.*|[A-Z][a-z]+ .*\b[a-z]{3,}\b.*)$", re.MULTILINE)
    if same := set.intersection(*(set(headings.findall(without_code_blocks(each))) for each in (source, translated))):
        problems.append(f"headings left in English: {sorted(same)[:4]}")
    english = set(sentences(source))
    kept = [line for line in sentences(translated) if line in english]
    if kept:
        problems.append(f"left in English: {kept[0][:80]!r}")
    return problems


def translate_page(doc: str, source: str, code: str) -> str:
    app = app_names(doc, source, code)
    retry, problems = "", []
    for _ in range(ATTEMPTS):
        reply = ask_pi(PROMPT.format(target=TRANSLATE_TARGET[code], meanings=MEANINGS, app=app, retry=retry, body=source))
        problems = find_problems(source, reply)
        if not problems:
            return reply.strip() + "\n"
        retry = "- An earlier try had these mistakes. Avoid them:\n" + "".join(f"  - {each}\n" for each in problems)
    raise RuntimeError("; ".join(problems))


# hero.json is the home page and site.json has the page titles and the texts of the
# theme (see scripts/build_site.py). Only their texts are translated.
JSON_FILES = ["hero.json", "site.json"]
# Keys whose values are for the machine. llms.txt exists in English only.
KEPT_KEYS = {"to", "link", "install", "picture", "pictures", "video", "llms"}
JSON_PROMPT = """Translate the string VALUES of this JSON object into {target}. They are the home page, the page titles and the button texts of the documentation website of pi-web, a web interface for the coding agent pi.

Rules:
- Output ONLY valid JSON with the exact same keys. No preamble, no commentary, no code fence.
- Write the way a native speaker would: short, plain and correct. Translate the meaning, not word by word. Button texts and page names stay short.
- Keep these terms in English / as-is: pi, pi-web, pi-web-ctl, MCP, Tailscale, GitHub, macOS, Linux, Windows, npm, iPhone, iPad, Android, AGENTS.md, SSH, HTTPS, CSS.
- Keep Markdown link targets, HTML and placeholders such as {{page}} and {{llms}} exactly as they are.
{meanings}
- Use one word for one thing throughout. These are button texts of the {target} app of pi-web. Inside a sentence, change their form and capital letters to what the sentence needs.
{terms}
{retry}
{payload}
"""


def text_paths(value, path=()) -> list[tuple]:
    if isinstance(value, dict):
        return [
            found
            for key, child in value.items()
            # A page can have the name of such a key: "install".
            if (key not in KEPT_KEYS or isinstance(child, dict)) and not (key == "pages" and path[:1] == ("groups",))
            for found in text_paths(child, (*path, key))
        ]
    if isinstance(value, list):
        return [found for i, child in enumerate(value) for found in text_paths(child, (*path, i))]
    return [path] if isinstance(value, str) else []


def fixed_parts(text: str) -> Counter:
    return Counter(re.findall(r"\{\w+\}|\]\([^)]*\)|<[^>]+>", text))


def translate_json(source: str, code: str) -> str:
    data = json.loads(source)
    paths = text_paths(data)
    texts = {str(i): _at(data, path) for i, path in enumerate(paths)}
    app = load_locale(LOCALES_DIR / f"{code}.js")
    terms = "\n".join(f"  - {word} = {app[key]}" for word, key in APP_TERMS.items() if key in app)
    retry, problem = "", ""
    for _ in range(ATTEMPTS):
        payload = json.dumps(texts, ensure_ascii=False, indent=2)
        reply = ask_pi(JSON_PROMPT.format(target=TRANSLATE_TARGET[code], meanings=MEANINGS, terms=terms, retry=retry, payload=payload))
        try:
            translated = json.loads(reply)
        except ValueError as error:
            problem = f"the reply was not valid JSON: {error}"
        else:
            changed = [key for key, text in texts.items() if fixed_parts(text) != fixed_parts(str(translated.get(key, "")))]
            if translated.keys() == texts.keys() and not changed:
                for key, path in enumerate(paths):
                    _set(data, path, translated[str(key)])
                return json.dumps(data, ensure_ascii=False, indent=2) + "\n"
            problem = f"keys are missing, or placeholders or links changed in {changed[:6]}"
        retry = f"- An earlier try had this mistake. Avoid it: {problem}\n"
    raise RuntimeError(problem)


def _at(obj, path):
    for key in path:
        obj = obj[key]
    return obj


def _set(obj, path, value):
    for key in path[:-1]:
        obj = obj[key]
    obj[path[-1]] = value


def file_name(doc: str) -> str:
    return doc if doc in JSON_FILES else f"{doc}.md"


def english_source(doc: str) -> str:
    """The English text of a file, without what a translation does not have."""
    text = (EN_DIR / file_name(doc)).read_text()
    if doc in JSON_FILES:
        data = json.loads(text)
        data.pop("llms", None)
        return json.dumps(data, ensure_ascii=False)
    return NAV_RE.sub("", text, count=1)


def source_id(doc: str) -> str:
    return hashlib.sha256(english_source(doc).encode()).hexdigest()[:12]


def read_sources(code: str) -> dict[str, str]:
    """Which English text each file of a language was made from."""
    path = DOCS_DIR / code / SOURCES_FILE
    return json.loads(path.read_text()) if path.exists() else {}


def is_up_to_date(code: str, doc: str) -> bool:
    return read_sources(code).get(doc) == source_id(doc)


_writing = threading.Lock()


def build(code: str, doc: str) -> None:
    source = english_source(doc)
    text = translate_json(source, code) if doc in JSON_FILES else translate_page(doc, source, code)
    if doc == "README":
        title, _, rest = text.partition("\n")
        text = f"{title}\n\n{nav_block(code)}\n\n{rest.lstrip()}"
    with _writing:
        folder = DOCS_DIR / code
        folder.mkdir(parents=True, exist_ok=True)
        (folder / file_name(doc)).write_text(text)
        sources = {**read_sources(code), doc: source_id(doc)}
        (folder / SOURCES_FILE).write_text(json.dumps(dict(sorted(sources.items())), indent=2) + "\n")


def main() -> int:
    every_doc = [*DOCS, *JSON_FILES]
    codes = [code for code, _ in LANGS if code != "en"]
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("languages", nargs="*", metavar="LANGUAGE", help=" ".join(codes))
    parser.add_argument("--docs", nargs="+", metavar="DOC", choices=every_doc)
    parser.add_argument("--jobs", type=int, default=3)
    args = parser.parse_args()
    if unknown := set(args.languages) - set(codes):
        parser.error(f"unknown language: {', '.join(sorted(unknown))}")

    work = [
        (code, doc)
        for code in args.languages or codes
        for doc in args.docs or every_doc
        if args.docs or not is_up_to_date(code, doc)
    ]
    failed = []

    def run(item: tuple[str, str]) -> None:
        code, doc = item
        try:
            build(code, doc)
            print(f"[{code}] {doc}", flush=True)
        except (RuntimeError, subprocess.TimeoutExpired) as error:
            failed.append(item)
            print(f"[{code}] {doc} FAILED: {error}", file=sys.stderr, flush=True)

    # The pages use the page names in site.json.
    for is_json in (True, False):
        with ThreadPoolExecutor(args.jobs) as pool:
            list(pool.map(run, [item for item in work if (item[1] in JSON_FILES) == is_json]))
    print(f"{len(work) - len(failed)} of {len(work)} files translated")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
