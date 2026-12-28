import DefaultTheme from 'vitepress/theme'
import { useData } from 'vitepress'
import { h } from 'vue'
import AskAi from './AskAi.vue'
import CopyPage from './CopyPage.vue'
import DemoVideo from './DemoVideo.vue'
import GitHubStar from './GitHubStar.vue'
import HomePage from './HomePage.vue'
import ThemePicture from './ThemePicture.vue'
import ThemeSwitcher from './ThemeSwitcher.vue'
import './custom.css'

// Sections of /install that have their own pages now.
const MOVED = {
  '#features': '/guide',
  '#remote-control': '/chat',
  '#reading-sessions': '/sessions',
  '#usage': '/configuration',
  '#remote-access': '/remote-access',
  '#use-your-other-machines': '/machines',
  '#settings-for-several-machines': '/machines#settings',
  '#machine-status': '/machines#machine-status',
  '#update-pi-web-on-your-machines': '/machines#update-pi-web-on-your-machines',
  '#headless-a-machine-without-its-own-web-pages': '/machines#turn-off-the-pages-of-a-machine',
  '#browser-chat': '/chat',
  '#auto-start-on-login': '/install#start-at-login',
  '#troubleshooting': '/troubleshooting',
  '#a-provider-works-in-the-terminal-but-its-models-are-missing-in-pi-web':
    '/troubleshooting#a-model-is-missing',
}

export default {
  extends: DefaultTheme,
  Layout: {
    setup() {
      const { page, frontmatter } = useData()
      const isDoc = () => frontmatter.value.layout !== 'home-page' && !page.value.isNotFound
      return () =>
        h(DefaultTheme.Layout, null, {
          'nav-bar-content-after': () => [h(GitHubStar), h(ThemeSwitcher)],
          'doc-before': () => h(CopyPage),
          'doc-footer-before': () =>
            isDoc() ? h(AskAi, { class: 'ask-page', page: page.value.relativePath.replace(/\.md$/, '') }) : null,
        })
    },
  },
  enhanceApp({ app, siteData }) {
    app.component('home-page', HomePage)
    app.component('DemoVideo', DemoVideo)
    app.component('ThemePicture', ThemePicture)

    if (import.meta.env.SSR) return
    const { base } = siteData.value
    const moved = location.pathname.replace(/\.html$/, '') === `${base}install` && MOVED[location.hash]
    if (moved) location.replace(base + moved.slice(1))
  },
}
