# The website

https://ygncode.github.io/pi-web/ is a VitePress site. Everything people read is in `user-docs/`, the look is in `website/.vitepress/`. A merge to `main` that changes either publishes the site (`.github/workflows/docs.yml`).

```bash
make docs         # build into website/dist
make docs-dev     # the same with live changes to the theme
make docs-check   # build, then open every page in all sizes and themes, and check links to sections
```

`scripts/build_site.py` writes `website/src` from `user-docs/`. Never edit `website/src` or `website/.vitepress/*.generated.json`.

| Source | Becomes |
|---|---|
| `user-docs/<lang>/*.md` | The guides. `en/site.json` has their order, titles and descriptions |
| `user-docs/<lang>/hero.json` | The home page, drawn by `HomePage.vue` |
| `user-docs/en/news/*.md` | The news: `/news/` drawn by `NewsPage.vue`, a page for each post, and `/news/feed.xml` |

## Add a news post

Create one file, `user-docs/en/news/<address>.md`. The file name is the address of the post, so do not change it later. There is no list to edit.

```markdown
---
title: Run pi on a schedule
date: 2026-06-16
summary: Give pi a prompt and a time, and it starts a new session every hour, day or week.
version: v0.0.1-beta.32
guide: schedules
---

A few short paragraphs.

![What the picture shows](../../assets/media/schedules-dark.webp)
```

| Field | |
|---|---|
| `title`, `date`, `summary` | Required. The date is the day of the release (UTC, as in the release on GitHub). The summary is one sentence |
| `version` | The tag of the release. Adds a link to its release notes |
| `guide` | A page of `site.json`, such as `schedules`. Adds a link to it |
| `featured: true` | Shows the post at the top with its first picture. The newest featured post is there, older ones are in the list |

- Write a post when its release is out, never about something that is only in `main`. Not every fix needs one: would a user notice it?
- Links go to other posts as `other-post.md`, and to guides as `../chat.md`.
- Pictures are those in `user-docs/assets/media`, with the name of the Dark one. For a new one see [`scripts/docs-media/README.md`](../../scripts/docs-media/README.md).
- The build stops and names the file if a field is missing or wrong. `make check` finds this too (`scripts/test_build_site.py`).

## Where posts appear

- **Search** finds posts, but guides come first, because they describe the newest version.
- **`llms.txt`** has one link, to `news.md`, the list of posts as Markdown. `llms-full.txt` has no posts, so that an AI does not take an old post for how pi-web works today.
- The **sitemap**, the social pictures, the check for dead links and `make docs-check` include every post.
- **Other languages** link to the English news. `build_userdocs.py` does not translate posts.

