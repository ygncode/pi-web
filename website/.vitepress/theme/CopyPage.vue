<script setup>
import { computed, ref } from 'vue'
import { useData, withBase } from 'vitepress'
import { Check, Copy } from '@lucide/vue'
import AskAi from './AskAi.vue'

// Copies the page as Markdown, for an AI chat or a note.
const { theme, page, frontmatter } = useData()
const url = computed(() => withBase(`/${page.value.relativePath}`))
const hasCopied = ref(false)

async function copy() {
  // Safari allows a copy after a request only with a promise inside the item.
  const text = fetch(url.value).then((response) => {
    if (!response.ok) throw new Error(response.status)
    return response.text()
  })
  try {
    if (window.ClipboardItem) {
      const blob = text.then((value) => new Blob([value], { type: 'text/plain' }))
      await navigator.clipboard.write([new ClipboardItem({ 'text/plain': blob })])
    } else {
      await navigator.clipboard.writeText(await text)
    }
    hasCopied.value = true
    setTimeout(() => (hasCopied.value = false), 2000)
  } catch {
    location.href = url.value
  }
}
</script>

<template>
  <div v-if="theme.ui && !page.isNotFound && !frontmatter.post" class="page-tools">
    <button type="button" @click="copy">
      <component :is="hasCopied ? Check : Copy" :size="14" aria-hidden="true" />
      <span aria-live="polite">{{ hasCopied ? theme.ui.copied : theme.ui.copyPage }}</span>
    </button>
    <a :href="url" target="_blank">{{ theme.ui.viewMarkdown }}</a>
    <AskAi :page="page.relativePath.replace(/\.md$/, '')" />
  </div>
</template>

<style scoped>
.page-tools {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0 16px;
  margin-bottom: 16px;
  font-size: 14px;
  line-height: 24px;
  color: var(--vp-c-text-3);
}
button {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: inherit;
}
button:hover,
a:hover {
  color: var(--accent);
}
</style>
