<script setup>
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import { AI_LOGOS } from './ai-logos.js'

// Opens an AI assistant with a question that points to these docs.
const SITE_URL = 'https://ygncode.github.io/pi-web'
const ASSISTANTS = [
  { id: 'chatgpt', name: 'ChatGPT', url: 'https://chatgpt.com/?q=' },
  { id: 'claude', name: 'Claude', url: 'https://claude.ai/new?q=' },
  { id: 'perplexity', name: 'Perplexity', url: 'https://www.perplexity.ai/search?q=' },
  { id: 'grok', name: 'Grok', url: 'https://grok.com/?q=' },
  // Gemini ignores a question in its address, so it goes to the clipboard.
  { id: 'gemini', name: 'Gemini', url: 'https://gemini.google.com/app', isPasted: true },
]

const props = defineProps({ page: String })
const { theme } = useData()
const ui = computed(() => theme.value.ui)
const question = computed(() =>
  (props.page ? ui.value.pagePrompt : ui.value.prompt)
    .replace('{page}', `${SITE_URL}/${props.page}.md`)
    .replace('{llms}', `${SITE_URL}/llms.txt`),
)
const hasCopied = ref(false)

function copyFor({ isPasted }) {
  if (!isPasted) return
  navigator.clipboard?.writeText(question.value).then(
    () => (hasCopied.value = true),
    () => {},
  )
}
</script>

<template>
  <div v-if="ui" class="ask">
    <p class="ask-title">{{ page ? ui.askPageTitle : ui.askTitle }}</p>
    <ul>
      <li v-for="assistant in ASSISTANTS" :key="assistant.id">
        <a
          :href="assistant.isPasted ? assistant.url : assistant.url + encodeURIComponent(question)"
          target="_blank"
          rel="noopener nofollow"
          :aria-label="assistant.isPasted ? `${assistant.name}: ${ui.pasteHint}` : assistant.name"
          :title="assistant.isPasted ? `${assistant.name}: ${ui.pasteHint}` : assistant.name"
          @click="copyFor(assistant)"
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
            <path :d="AI_LOGOS[assistant.id]" />
          </svg>
        </a>
      </li>
    </ul>
    <p class="ask-hint" role="status">{{ hasCopied ? `Gemini: ${ui.pasteHint}` : page ? '' : ui.askHint }}</p>
  </div>
</template>

<style scoped>
.ask p {
  margin: 0;
  max-width: none;
  line-height: 20px;
}
.ask-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}
.ask-hint {
  font-size: 14px;
  color: var(--vp-c-text-3);
}
ul {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 12px 0;
  padding: 0;
  list-style: none;
}
a {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: 8px;
  color: var(--vp-c-text-2);
  background: var(--vp-c-bg-soft);
  transition: color 0.15s;
}
a:hover {
  color: var(--accent);
}
</style>
