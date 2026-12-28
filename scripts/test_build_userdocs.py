import json
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import build_userdocs

PAGE = """# Chat

Open a session and choose **New** to write your very first message there.

| Key | What it does |
|---|---|
| `Enter` | Sends, see [Sessions](sessions.md#names) |

```bash
pi-web -o
```
"""
TRANSLATED = """# Chat

Öffne eine Sitzung und wähle **Neu**, um deine erste Nachricht zu schreiben.

| Taste | Was sie tut |
|---|---|
| `Enter` | Sendet, siehe [Sitzungen](sessions.md#names) |

```bash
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
        ]:
            with self.subTest(problem):
                found = build_userdocs.find_problems(PAGE, TRANSLATED.replace(old, new))
                self.assertTrue(any(each.startswith(problem) for each in found), found)

    def test_finds_a_sentence_left_in_english(self):
        found = build_userdocs.find_problems(PAGE, PAGE)
        self.assertTrue(any(each.startswith("left in English") for each in found), found)


class TextPathsTest(unittest.TestCase):
    def test_skips_what_is_for_the_machine(self):
        site = {
            "groups": [{"title": "Start", "pages": ["README"]}],
            "ui": {"close": "Close"},
            "pages": {"README": {"nav": "Get started"}},
        }
        self.assertEqual(
            build_userdocs.text_paths(site),
            [("groups", 0, "title"), ("ui", "close"), ("pages", "README", "nav")],
        )

    def test_every_page_has_a_file(self):
        for doc in [*build_userdocs.DOCS, *build_userdocs.JSON_FILES]:
            self.assertTrue(build_userdocs.english_source(doc), doc)
        json.loads(build_userdocs.english_source("site.json"))


if __name__ == "__main__":
    unittest.main()
