<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useData, withBase } from 'vitepress'
import { Pause, Play } from '@lucide/vue'
import ThemePicture from './ThemePicture.vue'
import { useTheme } from './theme-choice.js'

// A short silent video of the app in the theme of the site. It plays while it is
// in view, except for people who asked for less motion or less data: they see the
// last frame and a play button.
const props = defineProps({ name: String, alt: String, width: Number, height: Number })
const { theme: config } = useData()
const theme = useTheme()

const root = ref(null)
const video = ref(null)
const source = ref('')
const isPlaying = ref(false)
const isShown = ref(false)
let wantsToPlay = false
let isInView = false
let observer

function update() {
  if (wantsToPlay && isInView) {
    const wanted = withBase(`/assets/media/${props.name}-${theme.value}.mp4`)
    if (source.value !== wanted) {
      isShown.value = false
      source.value = wanted
      video.value.src = wanted
    }
    // Rejected when the browser does not allow it; the button is still there.
    video.value.play().catch(() => {})
  } else {
    video.value?.pause()
  }
}

function toggle() {
  wantsToPlay = !isPlaying.value
  isInView = true
  update()
}

onMounted(() => {
  wantsToPlay =
    !matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData
  observer = new IntersectionObserver(
    ([entry]) => {
      isInView = entry.isIntersecting
      update()
    },
    { threshold: 0.35 },
  )
  observer.observe(root.value)
})
onBeforeUnmount(() => observer?.disconnect())

watch(theme, () => {
  isShown.value = false
  update()
})
</script>

<template>
  <span class="demo" :class="{ 'is-phone': height > width }">
    <span ref="root" class="demo-screen">
    <ThemePicture :name="`${name}-poster`" :alt="alt" :width="width" :height="height" is-plain />
    <video
      ref="video"
      muted
      loop
      playsinline
      preload="none"
      tabindex="-1"
      aria-hidden="true"
      :class="{ 'is-shown': isShown }"
      @playing="isPlaying = isShown = true"
      @pause="isPlaying = false"
    ></video>
    </span>
    <button type="button" class="demo-button" @click="toggle">
      <component :is="isPlaying ? Pause : Play" :size="14" aria-hidden="true" />
      {{ isPlaying ? (config.ui?.pause ?? 'Pause') : (config.ui?.play ?? 'Play') }}
    </button>
  </span>
</template>

<style scoped>
.demo-screen {
  position: relative;
  display: block;
}
.demo {
  display: block;
  margin: 24px 0;
}
.demo.is-phone {
  max-width: 300px;
}
video {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border-radius: 8px;
  opacity: 0;
}
video.is-shown {
  opacity: 1;
}
.demo-button {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 8px;
  padding: 4px 0;
  font-size: 14px;
  line-height: 24px;
  color: var(--vp-c-text-3);
}
.demo-button:hover {
  color: var(--accent);
}
</style>
