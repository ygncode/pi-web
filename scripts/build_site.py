#!/usr/bin/env python3
"""Assemble the VitePress source tree (website/src) for the docs site.

Everything people read lives in user-docs/<lang>/ and is translated by
build_userdocs.py. This script writes the generated, gitignored srcDir from it:

  *.md        one page each (README -> guide)
  site.json   sidebar groups, page titles and descriptions, texts of the theme
  hero.json   the home page

English is complete. Another language shows the pages it has, and gets the
grouped sidebar and the theme's extras once it has a site.json.

For English it also writes llms.txt, llms-full.txt and each page as Markdown
(guide.md, install.md, ...) for AI tools.
"""

import html
import json
import re
import shutil
from pathlib import Path

from build_userdocs import LANGS

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "website"
SRC = SITE / "src"
USER_DOCS = ROOT / "user-docs"
ASSETS = USER_DOCS / "assets"
LOCALES_JSON = SITE / ".vitepress" / "locales.generated.json"

SITE_URL = "https://ygncode.github.io/pi-web"
PACKAGE_URL = "https://pi.dev/packages/@ygncode/pi-web?name=pi-web"

# BCP-47 tags for the <html lang> attribute, keyed by user-docs dir name.
LANG_TAGS = {
    "en": "en-US",
    "es": "es",
    "fr": "fr",
    "de": "de",
    "zh": "zh-Hans",
    "ja": "ja",
    "id": "id",
    "ms": "ms",
    "vi": "vi",
    "th": "th",
    "fil": "fil",
    "my": "my",
    "km": "km",
    "lo": "lo",
}

# Sidebar title for docs with no Markdown heading to derive one from.
FALLBACK_TITLES = {"llm-debug": "LLM Debugging"}

# The language-switcher nav block authored for GitHub rendering: the only
# <div align="center"> in a README, recognizable by its README.md) links.
NAV_BLOCK_RE = re.compile(
    r'<div align="center">\s*\n.*?README\.md\).*?</div>\n*',
    re.DOTALL,
)
# The Markdown files name the Dark picture, so that they also work on GitHub.
MEDIA = r"\.\./assets/media/([a-z-]+)"
VIDEO_RE = re.compile(rf"\[!\[([^\]]*)\]\({MEDIA}-poster-dark\.webp\)\]\({MEDIA}-dark\.mp4\)")
PICTURE_RE = re.compile(rf"!\[([^\]]*)\]\({MEDIA}-dark\.webp\)")


def read_json(path: Path) -> dict | None:
    return json.loads(path.read_text()) if path.exists() else None


EN_SITE = read_json(USER_DOCS / "en" / "site.json")
DOC_ORDER = [doc for group in EN_SITE["groups"] for doc in group["pages"]]
MEDIA_SIZES = read_json(ASSETS / "media" / "sizes.json")


def page_name(doc: str) -> str:
    return "guide" if doc == "README" else doc


def slug(code: str, doc: str) -> str:
    return f"/{page_name(doc)}" if code == "en" else f"/{code}/{page_name(doc)}"


def media_tag(component: str, name: str, size_of: str, alt: str) -> str:
    size = MEDIA_SIZES[size_of]
    return (
        f'<{component} name="{name}" alt="{html.escape(alt)}" '
        f':width="{size["width"]}" :height="{size["height"]}" />'
    )


HEADING_RE = re.compile(r"^(#{2,3}) (.+)$", re.MULTILINE)


def is_up_to_date(code: str, doc: str) -> bool:
    """Whether a translation belongs to the English page of today: it was made
    since there is a site.json, and has as many sections."""
    if not (USER_DOCS / code / "site.json").exists():
        return False
    path = USER_DOCS / code / f"{doc}.md"
    sections = [len(HEADING_RE.findall(each.read_text())) for each in (path, USER_DOCS / "en" / path.name)]
    return sections[0] == sections[1]


def link_sections_in_english(page: str, code: str, doc: str) -> str:
    """Gives translated headings the ids of the English ones, so that links to a
    section work in every language. Links into a page that is not up to date lead
    to its top."""
    if is_up_to_date(code, doc):
        english = (USER_DOCS / "en" / f"{doc}.md").read_text()
        ids = iter(
            re.sub(r"[^\w]+", "-", re.sub(r"[`*]", "", match[2])).strip("-").lower()
            for match in HEADING_RE.finditer(english)
        )
        page = HEADING_RE.sub(lambda match: f"{match[0]} {{#{next(ids)}}}", page)

    def link(match: re.Match) -> str:
        target = "README" if match[1] == "guide" else match[1]
        return match[0] if is_up_to_date(code, target) else f"]({match[1]}.md)"

    return re.sub(r"\]\(([a-z-]+)\.md#[^)]*\)", link, page)


def first_sentences(page: str) -> str:
    """The start of a page without Markdown, as its description."""
    for block in page.split("\n\n"):
        if re.match(r"[#<|>\-`!\d]", block):
            continue
        text = re.sub(r"!?\[([^\]]*)\]\([^)]*\)|[*`]", r"\1", block).replace("\n", " ").strip()
        return text if len(text) <= 155 else text[:154].rstrip() + "…"
    return ""


OUTDATED_NOTE = "> The English page may be newer than this translation. [Read it in English](/{page})\n\n"


def transform(text: str, code: str) -> str:
    """A page for VitePress."""
    text = NAV_BLOCK_RE.sub("", text, count=1)
    text = VIDEO_RE.sub(lambda m: media_tag("DemoVideo", m[2], f"{m[2]}-poster", m[1]), text)
    text = PICTURE_RE.sub(lambda m: media_tag("ThemePicture", m[2], m[2], m[1]), text)
    text = text.replace("](../assets/", "](/assets/")
    if code == "en":
        text = text.replace("](README.md", "](guide.md")
    else:
        text = re.sub(r"\]\(README\.md(#[^)]*)?\)", "](guide.md)", text)
    return re.sub(r"\n{3,}", "\n\n", text).lstrip("\n")


def plain_markdown(text: str) -> str:
    """A page for AI tools: links and pictures work from its own address."""
    text = NAV_BLOCK_RE.sub("", text, count=1)
    text = text.replace("](../assets/", f"]({SITE_URL}/assets/")
    text = text.replace("](README.md", "](guide.md")
    text = re.sub(r"\]\(([a-z-]+\.md)", rf"]({SITE_URL}/\1", text)
    return re.sub(r"\n{3,}", "\n\n", text).strip() + "\n"


def page_title(text: str, doc: str) -> str:
    match = re.search(r"^#\s+(.+)$", text, re.MULTILINE)
    if match:
        return match.group(1).strip()
    return FALLBACK_TITLES.get(doc, doc.replace("-", " ").title())


def front_matter(fields: dict) -> str:
    # JSON is valid YAML.
    lines = [f"{key}: {json.dumps(value, ensure_ascii=False)}" for key, value in fields.items()]
    return "\n".join(["---", *lines, "---", ""])


def page_front_matter(doc: str, meta: dict) -> str:
    has_name = "pi-web" in meta["title"]
    return front_matter(
        {
            "title": meta["title"],
            "titleTemplate": False if has_name else ":title | pi-web",
            "description": meta["description"],
        }
    )


def home_page(code: str) -> str:
    """The home page: hero.json as front matter, drawn by HomePage.vue."""
    hero = read_json(USER_DOCS / code / "hero.json")

    def linked(item: dict) -> dict:
        if "to" not in item:
            return item
        page, _, anchor = item["to"].partition("#")
        doc = "README" if page == "guide" else page
        link = slug(code if (USER_DOCS / code / f"{doc}.md").exists() else "en", doc)
        return {**item, "link": f"{link}#{anchor}" if anchor else link}

    for key in ("actions", "sections", "more"):
        if key in hero:
            hero[key] = [linked(item) for item in hero[key]]
    fields = {"layout": "home-page", "sidebar": False, "titleTemplate": False, "home": hero}
    fields["title"] = hero.get("title", "pi-web - Web UI for Pi (Access pi via Remote, Mobile)")
    fields["description"] = hero.get("description", hero["tagline"])
    return front_matter(fields)


def sidebar_for(code: str, titles: dict, site: dict | None) -> list:
    def item(doc: str) -> dict:
        return {"text": titles[doc], "link": slug(code, doc)}

    if not site:
        return [item(doc) for doc in titles]
    groups = [
        {"text": group["title"], "items": [item(doc) for doc in group["pages"] if doc in titles]}
        for group in site["groups"]
    ]
    return [group for group in groups if group["items"]]


def build_locale(code: str) -> dict:
    """Writes the pages of a language. Returns its theme config."""
    site = read_json(USER_DOCS / code / "site.json")
    out_dir = SRC if code == "en" else SRC / code
    out_dir.mkdir(parents=True, exist_ok=True)
    (out_dir / "index.md").write_text(home_page(code))

    titles = {}
    for doc in DOC_ORDER:
        source = USER_DOCS / code / f"{doc}.md"
        if not source.exists():
            continue
        page = transform(source.read_text(), code)
        if code != "en":
            page = link_sections_in_english(page, code, doc)
        note = "" if code == "en" or is_up_to_date(code, doc) else OUTDATED_NOTE.format(page=page_name(doc))
        page = re.sub(r"^(# .+\n+)?", lambda match: match[0] + note, page, count=1)
        if site:
            meta = site["pages"][doc]
            titles[doc] = meta["nav"]
            page = page_front_matter(doc, meta) + "\n" + page
        else:
            titles[doc] = page_title(page, doc)
            page = front_matter({"description": first_sentences(page)}) + "\n" + page
        (out_dir / f"{page_name(doc)}.md").write_text(page)

    guide = (site or {}).get("ui", {}).get("docs", "Guide")
    nav = [{"text": guide, "link": slug(code, "README"), "activeMatch": "^(?!/$)"}]
    if code != "en":
        nav[0].pop("activeMatch")
    nav.append({"text": "Package", "link": PACKAGE_URL})
    theme = {
        "nav": nav,
        "sidebar": sidebar_for(code, titles, site),
        "pages": [page_name(doc) for doc in titles],
    }
    if site:
        theme["ui"] = site["ui"]
        theme["outline"] = {"label": site["ui"]["onThisPage"]}
    return theme


def write_llms_files(public: Path) -> None:
    summary = EN_SITE["llms"]
    index = ["# pi-web", "", f"> {summary['summary']}", "", *[f"- {fact}" for fact in summary["facts"]], ""]
    full = ["# pi-web documentation", "", f"> {summary['summary']}", ""]
    for group in EN_SITE["groups"]:
        index += [f"## {group['title']}", ""]
        for doc in group["pages"]:
            meta = EN_SITE["pages"][doc]
            url = f"{SITE_URL}/{page_name(doc)}"
            text = plain_markdown((USER_DOCS / "en" / f"{doc}.md").read_text())
            (public / f"{page_name(doc)}.md").write_text(text)
            index.append(f"- [{meta['nav']}]({url}.md): {meta['description']}")
            full += ["---", "", f"Source: {url}", "", text]
        index.append("")
    index += [
        "## Optional",
        "",
        f"- [All pages in one file]({SITE_URL}/llms-full.txt)",
        "- [Source code](https://github.com/ygncode/pi-web): Go server, Svelte web app, MIT license",
        "- [Release notes](https://github.com/ygncode/pi-web/releases)",
        "",
    ]
    (public / "llms.txt").write_text("\n".join(index))
    (public / "llms-full.txt").write_text("\n".join(full))


def main() -> None:
    if SRC.exists():
        shutil.rmtree(SRC)
    public = SRC / "public"
    shutil.copytree(ASSETS, public / "assets", ignore=shutil.ignore_patterns(".npmignore", "sizes.json", "*-readme-*"))

    locales = {}
    for code, label in LANGS:
        entry = {"label": label, "lang": LANG_TAGS[code], "themeConfig": build_locale(code)}
        if code != "en":
            entry["link"] = f"/{code}/"
        locales["root" if code == "en" else code] = entry
    write_llms_files(public)

    LOCALES_JSON.write_text(json.dumps(locales, ensure_ascii=False, indent=2) + "\n")
    print(f"Assembled VitePress src at {SRC.relative_to(ROOT)} ({len(LANGS)} locales)")


if __name__ == "__main__":
    main()
