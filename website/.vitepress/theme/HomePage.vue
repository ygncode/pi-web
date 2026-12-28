<script setup>
import { computed, ref } from 'vue'
import { useData, withBase } from 'vitepress'
import { ArrowRight, Check, Copy } from '@lucide/vue'
import mediaSizes from '../../../user-docs/assets/media/sizes.json'
import AskAi from './AskAi.vue'
import DemoVideo from './DemoVideo.vue'
import ThemePicture from './ThemePicture.vue'
import { THEMES, chooseTheme, useTheme } from './theme-choice.js'

// Everything it says is in user-docs/<lang>/hero.json. A language that still has
// the older, shorter file gets its headline, demo and list of features.
const INSTALL = 'pi install npm:@ygncode/pi-web@beta'
const { frontmatter, theme: themeConfig, lang, localeIndex } = useData()
const home = computed(() => frontmatter.value.home)
const more = computed(
  () => home.value.more ?? home.value.features.map(({ title, details }) => ({ title, text: details })),
)
const theme = useTheme()
const hasCopied = ref(false)

const href = (link) => (link.startsWith('/') ? withBase(link) : link)
function localLink(link) {
  const isTranslated = lang.value !== 'en-US' && themeConfig.value.pages.includes(link.slice(1))
  return isTranslated ? `/${localeIndex.value}${link}` : link
}
const withLinks = (text) =>
  text.replace(
    /\[([^\]]+)\]\(([^)]+)\)/g,
    (_, label, link) => `<a href="${href(localLink(link))}">${label}</a>`,
  )

function copyInstall() {
  navigator.clipboard?.writeText(INSTALL).then(
    () => {
      hasCopied.value = true
      setTimeout(() => (hasCopied.value = false), 2000)
    },
    () => {},
  )
}
</script>

<template>
  <main class="home">
    <header class="wide intro">
      <h1>{{ home.text }}</h1>
      <div>
        <p class="tagline">{{ home.tagline }}</p>
        <div class="actions">
          <a
            v-for="(action, index) in home.actions"
            :key="action.text"
            :class="index === 0 ? 'action-primary' : 'action'"
            :href="href(action.link)"
            >{{ action.text }}</a
          >
        </div>
        <button class="command" type="button" @click="copyInstall">
          <code>{{ INSTALL }}</code>
          <component :is="hasCopied ? Check : Copy" :size="16" aria-hidden="true" />
          <span class="visually-hidden" aria-live="polite">{{ hasCopied ? (themeConfig.ui?.copied ?? 'Copied') : (themeConfig.ui?.copyCommand ?? 'Copy') }}</span>
        </button>
        <p v-if="home.installNote" class="note">{{ home.installNote }}</p>
      </div>
    </header>

    <div class="wide stage">
      <DemoVideo name="run" :alt="home.demo?.desktop ?? ''" v-bind="mediaSizes['run-poster']" />
      <DemoVideo class="stage-phone" name="phone" :alt="home.demo?.phone ?? ''" v-bind="mediaSizes['phone-poster']" />
    </div>

    <section v-for="section in home.sections" :key="section.title" class="wide feature">
      <div class="feature-text">
        <h2>{{ section.title }}</h2>
        <p>{{ section.text }}</p>
        <a class="arrow-link" :href="href(section.link)"
          >{{ section.link_text }} <ArrowRight :size="16" aria-hidden="true"
        /></a>
      </div>
      <div class="feature-media" :class="{ 'is-row': section.pictures }">
        <DemoVideo v-if="section.video" :name="section.video" :alt="section.alt" v-bind="mediaSizes[`${section.video}-poster`]" />
        <ThemePicture
          v-for="(picture, index) in section.pictures ?? (section.picture ? [section.picture] : [])"
          :key="picture"
          :name="picture"
          :alt="index === 0 ? section.alt : ''"
          v-bind="mediaSizes[picture]"
        />
      </div>
    </section>

    <section class="wide more">
      <h2 v-if="home.moreTitle">{{ home.moreTitle }}</h2>
      <ul>
        <li v-for="item in more" :key="item.title">
          <h3>
            <a v-if="item.link" :href="href(item.link)">{{ item.title }}</a>
            <template v-else>{{ item.title }}</template>
          </h3>
          <p>{{ item.text }}</p>
        </li>
      </ul>
    </section>

    <section v-if="home.themes" class="wide themes">
      <div>
        <h2>{{ home.themes.title }}</h2>
        <p>{{ home.themes.text }}</p>
      </div>
      <div class="theme-choices" role="group" :aria-label="home.themes.title">
        <button
          v-for="{ id, label } in THEMES"
          :key="id"
          type="button"
          class="theme-choice"
          :data-theme="id"
          :aria-pressed="theme === id"
          @click="chooseTheme(id)"
        >
          <span class="theme-lines" aria-hidden="true"><i></i><i></i><i></i></span>
          <span>{{ label }}</span>
        </button>
      </div>
    </section>

    <section v-if="home.questions" class="wide questions">
      <h2>{{ home.questionsTitle }}</h2>
      <div>
        <details v-for="{ question, answer } in home.questions" :key="question">
          <summary>{{ question }}</summary>
          <p v-html="withLinks(answer)"></p>
        </details>
      </div>
    </section>

    <div class="wide"><AskAi /></div>
  </main>
</template>

<style scoped>
.wide {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
}
h1,
h2 {
  font-family: var(--font-display);
  font-weight: 700;
  letter-spacing: -0.03em;
  text-wrap: balance;
  color: var(--vp-c-text-1);
}
h1 {
  font-size: 40px;
  line-height: 1.05;
}
h2 {
  font-size: 28px;
  line-height: 1.15;
}
p {
  color: var(--vp-c-text-2);
  line-height: 1.6;
}

.intro {
  display: grid;
  gap: 24px;
  padding-top: 48px;
}
.tagline {
  max-width: 34em;
  font-size: 18px;
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 24px;
}
.action,
.action-primary {
  padding: 10px 20px;
  border-radius: 8px;
  font-weight: 600;
  line-height: 24px;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg-soft);
  transition: background-color 0.15s;
}
.action:hover {
  background: var(--vp-c-divider);
}
.action-primary {
  color: var(--brand-text);
  background: var(--accent);
}
.action-primary:hover {
  background: color-mix(in srgb, var(--accent) 88%, var(--vp-c-text-1));
}
.command {
  display: flex;
  align-items: center;
  gap: 16px;
  max-width: 100%;
  margin-top: 16px;
  padding: 12px 0;
  color: var(--vp-c-text-3);
}
.command code {
  overflow-wrap: anywhere;
  text-align: left;
  font-size: 14px;
  color: var(--vp-c-text-1);
}
.command:hover {
  color: var(--accent);
}
.command svg {
  flex: none;
}
.note {
  font-size: 14px;
  color: var(--vp-c-text-3);
}

.stage {
  position: relative;
  margin-top: 48px;
}
.stage > * {
  margin: 0;
}
.stage-phone :deep(img) {
  box-shadow: 0 0 0 1px var(--vp-c-divider), 0 16px 48px rgb(0 0 0 / 0.45);
}
/* On a phone, only the video of the phone: the other is too small to read there. */
@media (max-width: 639px) {
  .stage > :not(.stage-phone) {
    display: none;
  }
}
@media (min-width: 640px) {
  .stage {
    padding-right: 140px;
  }
  .stage .stage-phone {
    position: absolute;
    right: 24px;
    bottom: -64px;
    width: 24%;
  }
}

.feature {
  display: grid;
  gap: 24px;
  margin-top: 96px;
}
.feature-text p {
  max-width: 34em;
  margin: 16px 0;
  font-size: 18px;
}
.feature-media > * {
  margin: 0;
}
.feature-media.is-row {
  display: flex;
  gap: 16px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
}
.feature-media.is-row > * {
  flex: 0 0 min(64%, 250px);
  scroll-snap-align: start;
}
.arrow-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 0;
  font-weight: 600;
  color: var(--accent);
}
.arrow-link svg {
  transition: transform 0.15s;
}
.arrow-link:hover svg {
  transform: translateX(3px);
}

.more,
.themes,
.questions {
  margin-top: 96px;
}
.more ul {
  display: grid;
  gap: 32px 48px;
  margin-top: 32px;
}
.more h3 {
  font-size: 18px;
  font-weight: 600;
  line-height: 24px;
}
.more h3 a {
  text-decoration: underline;
  text-decoration-color: var(--vp-c-divider);
  text-decoration-thickness: 2px;
  text-underline-offset: 5px;
}
.more h3 a:hover {
  text-decoration-color: var(--accent);
}
.more p {
  max-width: 30em;
  margin-top: 8px;
}

.themes {
  display: grid;
  gap: 32px;
}
.themes p {
  max-width: 34em;
  margin-top: 16px;
}
.theme-choices {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}
.theme-choice {
  display: block;
  padding: 16px;
  border-radius: 8px;
  text-align: left;
  font-size: 14px;
  font-weight: 600;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg);
  box-shadow: inset 0 0 0 1px var(--vp-c-divider);
}
.theme-choice[aria-pressed='true'] {
  box-shadow: inset 0 0 0 2px var(--accent);
}
.theme-lines {
  display: grid;
  gap: 8px;
  margin-bottom: 24px;
}
.theme-lines i {
  width: 80%;
  height: 8px;
  border-radius: 4px;
  background: var(--vp-c-divider);
}
.theme-lines i:first-child {
  width: 40%;
  background: var(--accent);
}
.theme-lines i:last-child {
  width: 60%;
}

.questions {
  display: grid;
  gap: 24px;
  margin-bottom: 96px;
}
details {
  border-bottom: 1px solid var(--vp-c-divider);
}
summary {
  padding: 16px 0;
  font-size: 18px;
  font-weight: 600;
  line-height: 24px;
  cursor: pointer;
}
summary::marker {
  color: var(--accent);
}
details p {
  max-width: 40em;
  padding: 0 0 24px 20px;
}
details :deep(a) {
  color: var(--accent);
  text-decoration: underline;
  text-underline-offset: 3px;
}
.home {
  padding-bottom: 64px;
}

@media (min-width: 640px) {
  .more ul {
    grid-template-columns: repeat(2, 1fr);
  }
  .theme-choices {
    grid-template-columns: repeat(4, 1fr);
  }
}
@media (min-width: 960px) {
  .wide {
    padding: 0 32px;
  }
  h1 {
    font-size: 60px;
    line-height: 1;
  }
  h2 {
    font-size: 36px;
    line-height: 1.1;
  }
  .intro {
    grid-template-columns: 7fr 5fr;
    gap: 48px;
    padding-top: 64px;
  }
  .stage {
    padding-right: 160px;
  }
  .stage .stage-phone {
    position: absolute;
    right: 32px;
    bottom: -64px;
    width: 230px;
    margin: 0;
  }
  .feature {
    grid-template-columns: 1fr 2fr;
    align-items: center;
    gap: 64px;
    margin-top: 160px;
  }
  .feature:nth-of-type(even) {
    grid-template-columns: 2fr 1fr;
  }
  .feature:nth-of-type(even) .feature-text {
    order: 1;
  }
  .feature-media.is-row {
    justify-content: center;
    gap: 24px;
    overflow: visible;
  }
  .feature-media.is-row > * {
    flex: 0 1 300px;
  }
  .more,
  .themes,
  .questions {
    margin-top: 160px;
  }
  .more ul {
    grid-template-columns: repeat(3, 1fr);
  }
  .themes,
  .questions {
    grid-template-columns: 1fr 2fr;
    gap: 64px;
  }
}
</style>
