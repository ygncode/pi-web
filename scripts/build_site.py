#!/usr/bin/env python3
"""Assemble the VitePress source tree (website/src) for the docs site.

Everything people read lives in user-docs/<lang>/ and is translated by
build_userdocs.py. This script writes the generated, gitignored srcDir from it:

  *.md        one page each (README -> guide)
  site.json   sidebar groups, page titles and descriptions, texts of the theme
  hero.json   the home page
  news/*.md   the posts of the news page, English only (see docs/dev/website.md)

English is complete. Another language shows the pages it has, with a note on those
made from an older English text, and links to English for the others. It gets the
grouped sidebar and the theme's extras once it has a site.json.

It also writes each page as Markdown (guide.md, es/guide.md, ...) for AI tools, and
llms.txt and llms-full.txt for English. The news also get an RSS feed.
"""

import html
import json
import re
import shutil
import string
import unicodedata
from datetime import date, datetime, timezone
from email.utils import format_datetime
from pathlib import Path
from xml.sax.saxutils import escape

from build_userdocs import LANGS, is_up_to_date, read_sources

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "website"
SRC = SITE / "src"
USER_DOCS = ROOT / "user-docs"
ASSETS = USER_DOCS / "assets"
NEWS = USER_DOCS / "en" / "news"
LOCALES_JSON = SITE / ".vitepress" / "locales.generated.json"
NEWS_JSON = SITE / ".vitepress" / "news.generated.json"

SITE_URL = "https://ygncode.github.io/pi-web"
RELEASE_URL = "https://github.com/ygncode/pi-web/releases/tag"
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


# The title only as the first line: elsewhere, "# " is a comment in a code block.
HEADING_RE = re.compile(r"^(\A#|#{2,4}) (.+)$", re.MULTILINE)


def has_page(code: str, doc: str) -> bool:
    return (USER_DOCS / code / f"{doc}.md").exists()


def has_english_sections(code: str, doc: str) -> bool:
    """Whether a translated page has the sections of the English one."""
    if doc not in read_sources(code):
        return False
    pages = [(USER_DOCS / each / f"{doc}.md").read_text() for each in (code, "en")]
    return len(HEADING_RE.findall(pages[0])) == len(HEADING_RE.findall(pages[1]))


def link_sections_in_english(page: str, code: str, doc: str) -> str:
    """Gives translated headings the ids of the English ones, so that links to a
    section work in every language. Links into a page that has other sections lead
    to its top, and links to a page that is not translated to the English one. Links
    within a page that has other sections become text."""
    if has_english_sections(code, doc):
        english = (USER_DOCS / "en" / f"{doc}.md").read_text()
        ids = iter(
            re.sub(r"[^\w]+", "-", re.sub(r"[`*]", "", match[2])).strip("-").lower()
            for match in HEADING_RE.finditer(english)
        )
        page = HEADING_RE.sub(lambda match: f"{match[0]} {{#{next(ids)}}}", page)
    else:
        page = re.sub(r"(?<!!)\[([^\]]*)\]\(#[^)]*\)", r"\1", page)

    def link(match: re.Match) -> str:
        name, anchor = match[1], match[2] or ""
        target = "README" if name == "guide" else name
        if target not in DOC_ORDER:
            return match[0]
        if not has_page(code, target):
            return f"](/{name}{anchor})"
        return match[0] if has_english_sections(code, target) else f"]({name}.md)"

    return re.sub(r"\]\(([a-z-]+)\.md(#[^)]*)?\)", link, page)


def first_sentences(page: str) -> str:
    """The start of a page without Markdown, as its description."""
    for block in page.split("\n\n"):
        if re.match(r"[#<|>\-`!\d]", block):
            continue
        text = re.sub(r"!?\[([^\]]*)\]\([^)]*\)|[*`]", r"\1", block).replace("\n", " ").strip()
        return text if len(text) <= 155 else text[:154].rstrip() + "…"
    return ""


def is_punctuation(char: str) -> bool:
    return char in string.punctuation or unicodedata.category(char).startswith("P")


def bold_beside_punctuation(text: str) -> str:
    """Markdown takes ** for text when punctuation is inside it and a letter outside,
    as in **更新：**从. Languages without spaces need that, so these become <strong>."""

    def line_with_tags(line: str) -> str:
        # ** in code is no bold text.
        masked = re.sub(r"(`+)(.+?)\1", lambda m: m[1] + "x" * len(m[2]) + m[1], line)
        for match in reversed(list(re.finditer(r"(?<!\*)\*\*(?![\s*])([^*]+?)(?<!\s)\*\*(?!\*)", masked))):
            start, end = match.span()
            before, after = masked[start - 1 : start] or " ", masked[end : end + 1] or " "
            is_text = any(
                is_punctuation(inside) and not outside.isspace() and not is_punctuation(outside)
                for inside, outside in ((match[1][0], before), (match[1][-1], after))
            )
            if is_text:
                line = f"{line[:start]}<strong>{line[start + 2 : end - 2]}</strong>{line[end:]}"
        return line

    blocks = re.split(r"(^ *```.*?^ *```)", text, flags=re.DOTALL | re.MULTILINE)
    return "".join(
        block if i % 2 else "\n".join(map(line_with_tags, block.split("\n"))) for i, block in enumerate(blocks)
    )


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
    return re.sub(r"\n{3,}", "\n\n", bold_beside_punctuation(text)).lstrip("\n")


def plain_markdown(text: str, code: str) -> str:
    """A page for AI tools: links and pictures work from its own address."""
    text = NAV_BLOCK_RE.sub("", text, count=1)
    text = text.replace("](../assets/", f"]({SITE_URL}/assets/")

    def link(match: re.Match) -> str:
        if match[1] not in DOC_ORDER:
            return match[0]
        return f"]({SITE_URL}{slug(code if has_page(code, match[1]) else 'en', match[1])}.md"

    text = re.sub(r"\]\(([A-Za-z-]+)\.md", link, text)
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
        link = slug(code if has_page(code, doc) else "en", doc)
        if code != "en" and has_page(code, doc) and not has_english_sections(code, doc):
            anchor = ""
        return {**item, "link": f"{link}#{anchor}" if anchor else link}

    for key in ("actions", "sections", "more"):
        if key in hero:
            hero[key] = [linked(item) for item in hero[key]]
    fields = {"layout": "home-page", "sidebar": False, "titleTemplate": False, "home": hero}
    fields["title"] = hero.get("title", "pi-web - Web UI for Pi (Access pi via Remote, Mobile)")
    fields["description"] = hero.get("description", hero["tagline"])
    return front_matter(fields)


POST_FIELDS = {"title", "date", "summary", "version", "guide", "featured"}


def read_post(path: Path) -> dict:
    """A news post: the fields of its front matter, slug, body and first picture."""

    def fail(problem: str):
        raise SystemExit(f"News post {path.name}: {problem}. See docs/dev/website.md")

    match = re.match(r"---\n(.*?)\n---\n(.*)", path.read_text(), re.DOTALL)
    if not match:
        fail("it has to start with front matter between two lines of ---")
    post = {}
    for line in filter(str.strip, match[1].split("\n")):
        key, _, value = line.partition(":")
        if key not in POST_FIELDS:
            fail(f'unknown field "{key}", use {", ".join(sorted(POST_FIELDS))}')
        post[key] = re.sub(r'^"(.*)"$', r"\1", value.strip())
    if missing := [key for key in ("title", "date", "summary") if not post.get(key)]:
        fail(f"{', '.join(missing)} missing in the front matter")
    try:
        day = date.fromisoformat(post["date"])
    except ValueError:
        fail(f'"{post["date"]}" is not a date like 2026-12-28')
    if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", path.stem):
        fail("the file name is the address, use lowercase letters, digits and hyphens")
    if post.get("version") and not re.fullmatch(r"v\d+\.\d+\.\d+(-beta(\.\d+)?)?", post["version"]):
        fail(f'version "{post["version"]}" is not a tag like v0.0.1-beta.49')
    if post.get("guide") and post["guide"] not in DOC_ORDER:
        fail(f'there is no guide "{post["guide"]}" in site.json')
    if post.get("featured", "true") != "true":
        fail("featured can only be true, leave it out otherwise")
    body = match[2].strip()
    picture = re.search(r"!\[([^\]]*)\]\(\.\./\.\./assets/media/([a-z-]+)-dark\.webp\)", body)
    if picture and picture[2] not in MEDIA_SIZES:
        fail(f"{picture[2]} is not in user-docs/assets/media/sizes.json")
    if post.get("featured") and not picture:
        fail("a featured post needs a picture")
    return {
        **post,
        "slug": path.stem,
        "dateText": f"{day:%B} {day.day}, {day.year}",
        "body": body,
        "picture": picture and {"name": picture[2], "alt": picture[1], **MEDIA_SIZES[picture[2]]},
    }


def read_posts() -> list[dict]:
    """The posts, newest first. On the same day, the newer version is first."""

    def age(post: dict) -> tuple:
        return post["date"], [int(number) for number in re.findall(r"\d+", post.get("version", ""))], post["slug"]

    posts = sorted(map(read_post, NEWS.glob("*.md")), key=age, reverse=True)
    if not any(post.get("featured") for post in posts):
        raise SystemExit("News: no post in user-docs/en/news has featured: true")
    return posts


def post_page(posts: list[dict], index: int) -> str:
    """A post for VitePress. The theme draws its date and version from the front matter."""
    post = posts[index]

    def neighbour(at: int) -> dict | bool:
        return {"text": posts[at]["title"], "link": f"/news/{posts[at]['slug']}"} if 0 <= at < len(posts) else False

    fields = front_matter(
        {
            "title": post["title"],
            "titleTemplate": ":title | pi-web",
            "description": post["summary"],
            "sidebar": False,
            "aside": False,
            "prev": neighbour(index + 1),
            "next": neighbour(index - 1),
            "post": {key: post.get(key) for key in ("date", "dateText", "version")},
        }
    )
    body = post["body"].replace("](../../assets/", "](../assets/").replace("](../README.md", "](../guide.md")
    links = [f"[{text}]({link})" for text, link in post_links(post, "../{}.md")]
    note = '<p class="post-note">Guides and pictures show the newest pi-web, so they can differ from this post.</p>'
    parts = [
        f"# {post['title']}",
        f'<p class="post-summary">{html.escape(post["summary"])}</p>',
        transform(body, "en"),
        "\n".join(f"- {link}" for link in links),
        note if post.get("guide") or post["picture"] else "",
    ]
    return fields + "\n" + "\n\n".join(filter(None, parts)) + "\n"


def post_links(post: dict, guide_url: str) -> list[tuple[str, str]]:
    links = []
    if doc := post.get("guide"):
        links.append((f"Guide: {EN_SITE['pages'][doc]['nav']}", guide_url.format(page_name(doc))))
    if version := post.get("version"):
        links.append((f"Release notes of {version}", f"{RELEASE_URL}/{version}"))
    return links


def post_markdown(post: dict) -> str:
    """A post for AI tools, with links that work from its own address."""
    body = re.sub(r"\]\(([a-z0-9-]+)\.md", rf"]({SITE_URL}/news/\1.md", post["body"])
    body = body.replace("](../../assets/", "](../assets/")
    body = re.sub(r"\]\(\.\./([A-Za-z-]+\.md)", r"](\1", body)
    links = "\n".join(f"- [{text}]({url})" for text, url in post_links(post, SITE_URL + "/{}.md"))
    return plain_markdown(
        f"# {post['title']}\n\n{post['dateText']}\n\n{post['summary']}\n\n{body}\n\n{links}", "en"
    )


def news_feed(posts: list[dict]) -> str:
    # Noon, so that it is the same day in nearly every time zone.
    def rfc_date(post: dict) -> str:
        return format_datetime(datetime.fromisoformat(f"{post['date']}T12:00:00").replace(tzinfo=timezone.utc), usegmt=True)

    items = "".join(
        f"""
    <item>
      <title>{escape(post["title"])}</title>
      <link>{SITE_URL}/news/{post["slug"]}</link>
      <guid>{SITE_URL}/news/{post["slug"]}</guid>
      <pubDate>{rfc_date(post)}</pubDate>
      <description>{escape(post["summary"])}</description>
    </item>"""
        for post in posts
    )
    return f"""<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>pi-web news</title>
    <link>{SITE_URL}/news/</link>
    <description>{escape(EN_SITE["news"]["description"])}</description>
    <language>en</language>
    <lastBuildDate>{rfc_date(posts[0])}</lastBuildDate>
    <atom:link href="{SITE_URL}/news/feed.xml" rel="self" type="application/rss+xml"/>{items}
  </channel>
</rss>
"""


def write_news(public: Path) -> None:
    posts = read_posts()
    news = EN_SITE["news"]
    (SRC / "news").mkdir()
    (public / "news").mkdir()
    for index, post in enumerate(posts):
        (SRC / "news" / f"{post['slug']}.md").write_text(post_page(posts, index))
        (public / "news" / f"{post['slug']}.md").write_text(post_markdown(post))
    fields = {"layout": "news-page", "sidebar": False, "titleTemplate": False}
    (SRC / "news" / "index.md").write_text(
        front_matter({**fields, "title": news["title"], "description": news["description"]})
    )
    (public / "news" / "feed.xml").write_text(news_feed(posts))
    entries = [f"- {post['date']}: [{post['title']}]({SITE_URL}/news/{post['slug']}.md): {post['summary']}" for post in posts]
    (public / "news.md").write_text("\n".join([f"# {news['heading']}", "", news["text"], "", *entries, ""]))
    listed = ("slug", "title", "date", "dateText", "summary", "featured", "picture")
    NEWS_JSON.write_text(
        json.dumps([{key: post.get(key) for key in listed} for post in posts], ensure_ascii=False, indent=2) + "\n"
    )


def sidebar_for(code: str, titles: dict, site: dict | None) -> list:
    def item(doc: str) -> dict:
        if doc in titles:
            return {"text": titles[doc], "link": slug(code, doc)}
        return {"text": f"{site['pages'][doc]['nav']} (EN)", "link": slug("en", doc)}

    if not site:
        return [item(doc) for doc in titles]
    return [
        {"text": group["title"], "items": [item(doc) for doc in group["pages"]]}
        for group in site["groups"]
    ]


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
        if code != "en" and not is_up_to_date(code, doc):
            note = (site or EN_SITE)["ui"]["outdated"].replace("{page}", slug("en", doc))
            page = re.sub(r"^(# .+\n+)?", lambda match: f"{match[0]}> {note}\n\n", page, count=1)
        if site:
            meta = site["pages"][doc]
            titles[doc] = meta["nav"]
            page = page_front_matter(doc, meta) + "\n" + page
        else:
            titles[doc] = page_title(page, doc)
            page = front_matter({"description": first_sentences(page)}) + "\n" + page
        (out_dir / f"{page_name(doc)}.md").write_text(page)

    ui = (site or EN_SITE)["ui"]
    docs_link = {"text": ui["docs"], "link": slug(code, "README")}
    # The news are in English only.
    news_link = {"text": ui.get("news", EN_SITE["ui"]["news"]), "link": "/news/"}
    if code == "en":
        docs_link["activeMatch"] = "^/(?!$|news/)"
        news_link["activeMatch"] = "^/news/"
    else:
        news_link["text"] += " (EN)"
    theme = {
        "nav": [docs_link, news_link, {"text": ui["package"], "link": PACKAGE_URL}],
        "sidebar": sidebar_for(code, titles, site),
        "pages": [page_name(doc) for doc in titles],
        "outline": {"label": ui["onThisPage"]},
        "docFooter": {"prev": ui["previousPage"], "next": ui["nextPage"]},
        "sidebarMenuLabel": ui["menu"],
        "returnToTopLabel": ui["returnToTop"],
        "langMenuLabel": ui["changeLanguage"],
        "footer": {"message": f'{ui["footer"]} <a href="/pi-web/llms.txt">llms.txt</a>'},
    }
    if site:
        theme["ui"] = ui
        write_markdown_files(code)
    return theme


def write_markdown_files(code: str) -> None:
    """Each page as Markdown at its own address, such as /es/chat.md."""
    folder = SRC / "public" / ("" if code == "en" else code)
    folder.mkdir(parents=True, exist_ok=True)
    for doc in DOC_ORDER:
        if has_page(code, doc):
            text = (USER_DOCS / code / f"{doc}.md").read_text()
            (folder / f"{page_name(doc)}.md").write_text(plain_markdown(text, code))


def write_llms_files(public: Path) -> None:
    summary = EN_SITE["llms"]
    index = ["# pi-web", "", f"> {summary['summary']}", "", *[f"- {fact}" for fact in summary["facts"]], ""]
    full = ["# pi-web documentation", "", f"> {summary['summary']}", ""]
    for group in EN_SITE["groups"]:
        index += [f"## {group['title']}", ""]
        for doc in group["pages"]:
            meta = EN_SITE["pages"][doc]
            url = f"{SITE_URL}/{page_name(doc)}"
            text = (public / f"{page_name(doc)}.md").read_text()
            index.append(f"- [{meta['nav']}]({url}.md): {meta['description']}")
            full += ["---", "", f"Source: {url}", "", text]
        index.append("")
    index += [
        "## Optional",
        "",
        f"- [All pages in one file]({SITE_URL}/llms-full.txt)",
        f"- [News]({SITE_URL}/news.md): what was new in pi-web, by date. The pages above describe the newest version",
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
    write_news(public)

    LOCALES_JSON.write_text(json.dumps(locales, ensure_ascii=False, indent=2) + "\n")
    print(f"Assembled VitePress src at {SRC.relative_to(ROOT)} ({len(LANGS)} locales)")


if __name__ == "__main__":
    main()
