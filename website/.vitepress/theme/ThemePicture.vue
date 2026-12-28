<script setup>
import { ref } from 'vue'
import { useData, withBase } from 'vitepress'
import { Maximize2, X } from '@lucide/vue'
import { THEMES } from './theme-choice.js'

// A picture of the app in the theme of the site. Every theme has an <img>, and
// CSS shows one of them: the browser loads a lazy picture only when it is shown.
const props = defineProps({
  name: String,
  alt: { type: String, default: '' },
  width: Number,
  height: Number,
  isPlain: Boolean,
})
const { theme } = useData()
const source = (themeId) => withBase(`/assets/media/${props.name}-${themeId}.webp`)

const dialog = ref(null)
const isOpen = ref(false)
function open() {
  isOpen.value = true
  dialog.value.showModal()
}
</script>

<template>
  <span class="picture" :class="{ 'is-plain': isPlain }" :style="{ maxWidth: `${width}px` }">
    <img
      v-for="{ id } in THEMES"
      :key="id"
      :class="`only-${id}`"
      :src="source(id)"
      :alt="alt"
      :width="width"
      :height="height"
      loading="lazy"
      decoding="async"
    />
    <template v-if="!isPlain">
      <button class="picture-enlarge" type="button" :aria-label="`${theme.ui?.enlarge ?? 'Enlarge'}: ${alt}`" @click="open">
        <Maximize2 :size="16" aria-hidden="true" />
      </button>
      <dialog ref="dialog" class="picture-dialog" :aria-label="alt" @click="dialog.close()" @close="isOpen = false">
        <template v-if="isOpen">
          <img v-for="{ id } in THEMES" :key="id" :class="`only-${id}`" :src="source(id)" :alt="alt" loading="lazy" />
          <button class="picture-close" type="button" :aria-label="theme.ui?.close ?? 'Close'">
            <X :size="20" aria-hidden="true" />
          </button>
        </template>
      </dialog>
    </template>
  </span>
</template>

<style scoped>
.picture {
  position: relative;
  display: block;
  margin: 24px 0;
}
.picture.is-plain {
  margin: 0;
}
.picture > img {
  width: 100%;
  height: auto;
  border-radius: 8px;
  box-shadow: var(--picture-shadow);
}
.picture-enlarge {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: flex-end;
  justify-content: flex-end;
  padding: 8px;
  border-radius: 8px;
  cursor: zoom-in;
}
.picture-enlarge svg {
  box-sizing: content-box;
  padding: 8px;
  border-radius: 6px;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg-soft);
  opacity: 0;
  transition: opacity 0.15s;
}
.picture-enlarge:hover svg,
.picture-enlarge:focus-visible svg {
  opacity: 1;
}
.picture-dialog {
  width: 100vw;
  height: 100dvh;
  max-width: none;
  max-height: none;
  padding: 24px;
  border: 0;
  background: transparent;
  cursor: zoom-out;
}
.picture-dialog::backdrop {
  background: rgb(0 0 0 / 0.8);
}
.picture-dialog img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
@media (max-width: 767px) {
  /* Large enough to read, and moved with a finger. */
  .picture-dialog {
    overflow: auto;
    padding: 72px 0 0;
  }
  .picture-dialog img {
    width: auto;
    max-width: none;
    height: 75dvh;
  }
}
.picture-close {
  position: fixed;
  top: 16px;
  right: 16px;
  padding: 10px;
  border-radius: 8px;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg-soft);
}
</style>
