<script setup>
import { useData, withBase } from 'vitepress'
import { ArrowLeft } from '@lucide/vue'

// Above the title of a news post.
const { frontmatter, theme } = useData()
</script>

<template>
  <div v-if="frontmatter.post" class="post-header">
    <a :href="withBase('/news/')"><ArrowLeft :size="16" aria-hidden="true" />{{ theme.ui.news }}</a>
    <p>
      <time :datetime="frontmatter.post.date">{{ frontmatter.post.dateText }}</time>
      <template v-if="frontmatter.post.version"> · {{ frontmatter.post.version }}</template>
    </p>
  </div>
</template>

<style scoped>
.post-header {
  font-size: 14px;
  line-height: 24px;
}
a {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 0;
  font-weight: 600;
  color: var(--accent);
}
a svg {
  transition: transform 0.15s;
}
a:hover svg {
  transform: translateX(-3px);
}
p {
  margin: 24px 0 8px;
  color: var(--vp-c-text-3);
}
</style>
