// Replaces VitePress's composable of the same name (see the alias in config.js).
// The language menu leads to the same page in the other language, or to its guide
// when that page is not translated yet.
import { computed } from 'vue'
import { useData } from 'vitepress'

export function useLangs({ correspondingLink = false } = {}) {
  const { site, localeIndex, page } = useData()
  const home = (key) => (key === 'root' ? '/' : `/${key}/`)
  const currentLang = computed(() => ({
    label: site.value.locales[localeIndex.value]?.label,
    link: home(localeIndex.value),
  }))
  const pageName = computed(() =>
    page.value.relativePath
      .slice(currentLang.value.link.length - 1)
      .replace(/\.md$/, '')
      .replace(/^index$/, ''),
  )
  const localeLinks = computed(() =>
    Object.entries(site.value.locales)
      .filter(([key]) => key !== localeIndex.value)
      .map(([key, { label, themeConfig }]) => {
        const name = pageName.value
        const target = !name || themeConfig.pages.includes(name) ? name : 'guide'
        return { text: label, link: home(key) + (correspondingLink ? target : '') }
      }),
  )
  return { localeLinks, currentLang }
}
