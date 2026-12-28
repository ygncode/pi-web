<script setup>
import { withBase } from 'vitepress'
import { Rss } from '@lucide/vue'
import site from '../../../user-docs/en/site.json'
import posts from '../news.generated.json'
import ThemePicture from './ThemePicture.vue'

// The posts are the files in user-docs/en/news, newest first.
const featured = posts.find((post) => post.featured)
const others = posts.filter((post) => post !== featured)
const link = (post) => withBase(`/news/${post.slug}`)
</script>

<template>
  <main class="news">
    <header>
      <h1>{{ site.news.heading }}</h1>
      <p>{{ site.news.text }}</p>
      <a class="feed" :href="withBase('/news/feed.xml')"><Rss :size="16" aria-hidden="true" />RSS</a>
    </header>

    <article class="featured">
      <div>
        <p class="label">Featured · <time :datetime="featured.date">{{ featured.dateText }}</time></p>
        <h2><a :href="link(featured)">{{ featured.title }}</a></h2>
        <p>{{ featured.summary }}</p>
      </div>
      <ThemePicture v-bind="featured.picture" is-plain />
    </article>

    <article v-for="post in others" :key="post.slug" class="post">
      <time :datetime="post.date">{{ post.dateText }}</time>
      <div>
        <h2><a :href="link(post)">{{ post.title }}</a></h2>
        <p>{{ post.summary }}</p>
      </div>
    </article>
  </main>
</template>

<style scoped>
.news {
  max-width: 1200px;
  margin: 0 auto;
  padding: 48px 24px;
}
h1,
h2 {
  font-family: var(--font-display);
  font-weight: 700;
  letter-spacing: -0.02em;
  text-wrap: balance;
  color: var(--vp-c-text-1);
}
h1 {
  font-size: 40px;
  line-height: 1.05;
  letter-spacing: -0.03em;
}
h2 {
  font-size: 20px;
  line-height: 1.25;
}
p {
  max-width: 38em;
  line-height: 1.6;
  color: var(--vp-c-text-2);
  text-wrap: pretty;
}
.label,
time {
  font-size: 14px;
  line-height: 24px;
  color: var(--vp-c-text-3);
}

header {
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: baseline;
  gap: 8px 24px;
  margin-bottom: 32px;
}
header p {
  grid-row: 2;
  grid-column: 1 / -1;
}
.feed {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--accent);
}
.feed:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}

/* The link of the title covers the whole post. */
article {
  position: relative;
}
h2 a::after {
  position: absolute;
  inset: 0;
  z-index: 1;
  content: '';
}
article:hover h2 a {
  color: var(--accent);
}
h2 a:focus-visible {
  outline: none;
}
h2 a:focus-visible::after {
  outline: 2px solid var(--accent);
  outline-offset: 8px;
  border-radius: 8px;
}

.featured {
  display: grid;
  gap: 24px;
  margin-bottom: 32px;
}
.featured .picture {
  order: -1;
}
.featured h2 {
  margin: 4px 0 12px;
  font-size: 28px;
  line-height: 1.15;
}
.featured h2 + p {
  font-size: 18px;
}

.post {
  display: grid;
  gap: 4px;
  padding: 24px 0;
  border-top: 1px solid var(--vp-c-divider);
}
.post p {
  margin-top: 4px;
}

@media (min-width: 768px) {
  .post {
    grid-template-columns: 1fr 2fr;
    gap: 32px;
  }
}
@media (min-width: 960px) {
  .news {
    padding: 64px 32px;
  }
  h1 {
    font-size: 60px;
    line-height: 1;
  }
  header {
    margin-bottom: 48px;
  }
  .featured {
    grid-template-columns: 1fr 2fr;
    align-items: center;
    gap: 64px;
    margin-bottom: 64px;
  }
  .featured .picture {
    order: 0;
  }
  .featured h2 {
    font-size: 36px;
    line-height: 1.1;
  }
  .post {
    gap: 64px;
  }
}
</style>
