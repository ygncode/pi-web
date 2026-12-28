<script setup>
import { computed } from 'vue'
import { THEMES, chooseTheme, useTheme } from './theme-choice.js'

const theme = useTheme()
const label = computed(() => THEMES.find(({ id }) => id === theme.value)?.label)

function chooseNext() {
  const next = THEMES.findIndex(({ id }) => id === theme.value) + 1
  chooseTheme(THEMES[next % THEMES.length].id)
}
</script>

<template>
  <button
    class="nav-button theme-switcher"
    type="button"
    :aria-label="`Theme: ${label}. Switch to the next one`"
    :title="`Theme: ${label}. Click for the next one`"
    @click="chooseNext"
  >
    <span class="theme-swatch"></span>
    <span class="nav-button-label">{{ label }}</span>
  </button>
</template>

<style scoped>
.theme-swatch {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--accent);
}
.theme-switcher .nav-button-label {
  min-width: 48px;
  text-align: left;
}
</style>
