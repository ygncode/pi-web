import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock
from xml.etree import ElementTree

sys.path.insert(0, str(Path(__file__).resolve().parent))

import build_site

POST = """---
title: Tea & <biscuits>
date: 2026-12-28
summary: "Now: with tea."
version: v0.0.1-beta.48
guide: README
---

Read the [guide](../README.md) or [the other post](other-post.md).

![A session](../../assets/media/session-dark.webp)
"""


class ReadPostTest(unittest.TestCase):
    def read(self, text, name="tea.md"):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / name
            path.write_text(text)
            return build_site.read_post(path)

    def test_reads_a_post(self):
        post = self.read(POST)
        self.assertEqual(
            (post["slug"], post["title"], post["summary"], post["dateText"], post["picture"]["name"]),
            ("tea", "Tea & <biscuits>", "Now: with tea.", "December 28, 2026", "session"),
        )

    def test_stops_with_the_name_of_the_file_and_the_problem(self):
        for old, new, problem in [
            ("title: Tea & <biscuits>\n", "", "title missing"),
            ("date: 2026-12-28\n", "", "date missing"),
            ('"Now: with tea."', "", "summary missing"),
            ("2026-12-28", "28 December", "is not a date"),
            ("v0.0.1-beta.48", "beta.48", "is not a tag"),
            ("guide: README", "guide: tea", 'no guide "tea"'),
            ("guide: README", "guid: README", 'unknown field "guid"'),
            ("guide: README", "featured: yes", "featured can only be true"),
            ("session-dark", "tea-dark", "is not in user-docs/assets/media/sizes.json"),
            ("---\ntitle", "title", "front matter"),
        ]:
            with self.subTest(problem), self.assertRaises(SystemExit) as stop:
                self.read(POST.replace(old, new))
            self.assertIn("tea.md", str(stop.exception))
            self.assertIn(problem, str(stop.exception))
        with self.assertRaisesRegex(SystemExit, "file name is the address"):
            self.read(POST, "My Tea.md")

    def test_links_work_from_each_kind_of_page(self):
        post = self.read(POST)
        page = build_site.post_page([post], 0)
        self.assertIn("](../guide.md)", page)
        self.assertIn("](other-post.md)", page)
        self.assertIn('<ThemePicture name="session"', page)
        markdown = build_site.post_markdown(post)
        self.assertIn(f"]({build_site.SITE_URL}/guide.md)", markdown)
        self.assertIn(f"]({build_site.SITE_URL}/news/other-post.md)", markdown)
        self.assertIn(f"]({build_site.SITE_URL}/assets/media/session-dark.webp)", markdown)

    def test_feed_is_xml_with_the_text_of_the_post(self):
        item = ElementTree.fromstring(build_site.news_feed([self.read(POST)])).find("channel/item")
        self.assertEqual(item.findtext("title"), "Tea & <biscuits>")
        self.assertEqual(item.findtext("pubDate"), "Mon, 28 Dec 2026 12:00:00 GMT")


class PostsTest(unittest.TestCase):
    def test_all_posts_can_be_built_and_the_newest_is_first(self):
        dates = [post["date"] for post in build_site.read_posts()]
        self.assertEqual(dates, sorted(dates, reverse=True))


class LinkSectionsTest(unittest.TestCase):
    def test_translated_headings_of_every_level_get_the_english_ids(self):
        with tempfile.TemporaryDirectory() as folder:
            english = Path(folder) / "en" / "chat.md"
            english.parent.mkdir()
            english.write_text("# Tea\n\n## Make tea\n\n### With milk\n\n#### By hand\n")
            with (
                mock.patch.object(build_site, "USER_DOCS", Path(folder)),
                mock.patch.object(build_site, "has_english_sections", return_value=True),
            ):
                page = build_site.link_sections_in_english("# Tee\n\n## Tee kochen\n\n### Mit Milch\n\n#### Von Hand\n\n```\n# Wasser\n```\n", "de", "chat")
        self.assertEqual(
            page,
            "# Tee {#tea}\n\n## Tee kochen {#make-tea}\n\n### Mit Milch {#with-milk}\n\n#### Von Hand {#by-hand}\n\n```\n# Wasser\n```\n",
        )


class BoldTest(unittest.TestCase):
    def test_bold_text_that_markdown_would_not_see_gets_tags(self):
        for text, expected in [
            ("**更新：**从 beta.49 起", "<strong>更新：</strong>从 beta.49 起"),
            ("にある**「編集」**を", "にある<strong>「編集」</strong>を"),
            ("- **`!!` 的输出。**它", "- <strong>`!!` 的输出。</strong>它"),
            ("**Updates:** from **New**, `**a.**b`", None),
            ("**更新**从", None),
            ("```\n**更新：**从\n```", None),
        ]:
            with self.subTest(text):
                self.assertEqual(build_site.bold_beside_punctuation(text), expected or text)


if __name__ == "__main__":
    unittest.main()
