import { onMounted, ref } from 'vue'

// The app's own themes that this site has colors and pictures for.
export const THEMES = [
  { id: 'dark', label: 'Dark' },
  { id: 'light', label: 'Light' },
  { id: 'nord', label: 'Nord' },
  { id: 'dracula', label: 'Dracula' },
]
const DEFAULT_THEME = 'dracula'
const theme = ref(DEFAULT_THEME)

export function chooseTheme(id) {
  const root = document.documentElement
  root.dataset.theme = id
  root.classList.toggle('dark', id !== 'light')
  theme.value = id
  try {
    localStorage.setItem('pi-web-docs-theme', id)
  } catch {
    // The choice then lasts for this visit only.
  }
}

/** The current theme. The inline script in config.js has set it before the first paint. */
export function useTheme() {
  onMounted(() => (theme.value = document.documentElement.dataset.theme || DEFAULT_THEME))
  return theme
}
