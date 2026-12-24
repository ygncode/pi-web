# Maligayang pagdating sa pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · **Filipino** · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Naiisip mo bang subukan ang pi-web? Gawin mo na — mamahalin mo ito.**

Ang pi-web ay isang magandang web UI at PWA para sa [pi](https://pi.dev) — ang open-source AI coding agent. Hinahayaan ka nitong mag-browse, magbasa, at magpatuloy ng iyong mga session ng pi mula sa anumang browser, sa anumang device, na may maingat na mga feature sa bawat hakbang.

**Ang pi-web ay ginawa para sa dalawang uri ng tao:**

- 🧑‍💻 **Para sa mga developer** — na namumuhay sa terminal pero gustong magpatuloy ng mga session mula sa mobile, mag-hand off sa isang remote server, o mag-monitor ng matagal na mga gawain mula sa kahit saan.
- ✨ **Para sa mga hindi developer** — na gusto lang ng magandang AI app na gumagana. Buksan, mag-type, mag-vibe. Walang terminal, walang SSH, walang kalituhan. Tulad ng pinaka-user-friendly na AI tools, pero may pagpili ng modelo at kalayaan sa open-source.

---

## Bakit pi-web?

Nasa kalaliman ka na ng flow sa pi sa iyong terminal. Pinapanatili ng pi-web ang momentum na iyon kapag lumalayo ka sa iyong desk:

- **Mag-resume mula sa kahit saan** — ipagpatuloy ang isang session mula sa iyong telepono, tablet, o ibang computer. Walang SSH, walang Termius — buksan lang ang iyong browser.
- **Multi-session dashboard** — simulan ang trabaho sa isang session habang nanonood ng ibang stream. Mag-search sa mga proyekto, mag-filter ayon sa branch, hanapin agad ang kailangan mo.
- **Open-source na pundasyon** — ang pi ay ganap na open source at provider-agnostic. Hindi ka nakakulong sa isang modelo o vendor. Ang pi-web ay open source din.
- **Ligtas na remote access** — built-in na token auth para ma-expose mo ito sa iyong LAN o Tailscale nang walang alalahanin.
- **Ibahagi ang iyong trabaho** — i-export ang mga session bilang static snapshots o secret GitHub Gists sa isang click.

> Gusto mong malaman ang backstory? [Basahin kung bakit namin ito ginawa →](why.md)

---

## Ang pi-web bilang iyong personal na AI workspace 🏠

Ang pi-web ay isang PWA (Progressive Web App), kaya maaari mo itong **i-install tulad ng isang native app** sa iyong desktop, laptop, telepono, o tablet — hindi kailangan ng app store. Sa desktop, bumubukas ito sa sarili nitong window na walang browser chrome, kaya mukha at pakiramdam nito ay tunay na desktop application.

Isipin mo ito bilang **sarili mong Claude Cowork** — isang personal na AI workspace na nasa iyong makina — maliban lang na ito ay open source at model-agnostic:

- **Ikaw ang may-ari ng stack.** Pumili ng kahit anong modelo, lumipat anumang oras na gusto mo. Magpatakbo ng lokal na modelo at hinding-hindi aalis ang iyong data sa makina mo.
- **Kayang gamitin ng mga hindi teknikal.** I-set up ang pi-web sa kanilang makina, ipakita sa kanila kung paano ito gamitin nang isang beses, at ayos na sila. Ang iyong mga magulang, kapareha, mga kaibigang hindi techy — walang terminal, walang SSH, isang pamilyar na chat interface lang.
- **Isang setup, maraming user.** I-install ito sa iyong desktop at ibahagi ang iyong screen, o i-expose sa iyong home network at hayaang buksan ito ng mga kapamilya sa kanilang sariling mga device.

Gusto ng higit pa sa coding? Gawin itong dedikadong [personal assistant](personal-assistant.md) na nakakakilala sa iyo at nasa iyong makina — tulad ng sarili mong OpenClaw o Hermes.

> 💡 **Pro tip:** I-install ang pi-web bilang PWA mula sa Chrome/Edge (i-click ang install icon sa address bar) o Safari (Share → Add to Dock). Nagiging hindi makikilala mula sa isang native app.

---

## Ano ang magagawa mo sa pi-web

| | |
|---|---|
| 📱 **PWA** | I-install ang pi-web bilang Progressive Web App sa desktop, telepono, o tablet para sa native na pakiramdam. |
| 🔄 **Magpatuloy ng mga session** | Ituloy ang anumang usapan mula sa eksaktong hininto mo — teksto, mga larawan, paglipat ng modelo, lahat mula sa browser. |
| 🆕 **Magsimula ng bagong session** | Gumawa ng bagong session sa anumang project path, diretso mula sa web UI. |
| 📡 **Live streaming** | Panoorin ang mga tugon ng pi na dumarating nang real time na may ~ms latency. Pinapanatili ka ng Follow mode na nakatutok sa pinakabago. |
| 🌲 **Tree view** | I-navigate ang native message tree ng pi — tingnan ang buong istruktura ng usapan, tumalon sa anumang branch, at mag-fork mula sa anumang punto. |
| 🔀 **Mag-fork ng mga session** | I-fork ang isang session mula sa anumang mensahe o kahit isang partikular na tool call — tuklasin ang iba't ibang direksyon nang hindi nawawala ang kinaroroonan mo. |
| 🔍 **Mag-browse at mag-search** | I-filter ang mga session sa mga proyekto, mag-search ayon sa pangalan, mag-navigate sa mga branch — ang buong history ng iyong session sa isang sulyap. |
| 🌿 **Integrasyon sa Git** | Tingnan ang kasalukuyang branch at buksan ang GitHub PR diretso mula sa session viewer. |
| 📝 **Scratchpad** | Isulat ang mga tala, todo, o mabilis na isip kasabay ng iyong mga session nang hindi lumilipat ng app. |
| 💬 **Mga Anotasyon** | I-highlight at lagyan ng komento ang anumang bahagi ng isang session — mainam para sa code review, feedback, o pag-bookmark ng mahahalagang sandali. |
| 🎨 **Mga Tema at customization** | Lumipat sa pagitan ng dark at light mode, i-tweak ang UI ayon sa gusto mo — gawing *iyo* ang pakiramdam ng pi-web. |
| 🌐 **Multi-language** | 14 na built-in na wika (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Magdagdag ng sarili mong custom na wika mula sa Settings. |
| 🐱 **Wellness at pomodoro** | Hindi healthy ang sobrang vibe coding. Built-in na pomodoro timer na may kasamang pusa at mga paalala sa pagtulog para manatiling balanse. |
| 📤 **Ibahagi at i-export** | Mag-download ng JSONL, i-export ang mga static snapshot na naka-render sa native na `pi.dev` look ng pi, o ibahagi bilang private na GitHub Gists — lahat ay naka-render sa client-side. |
| 🔔 **Mga tunog ng notification** | Nako-customize na notification chimes para sa mga session event — manatiling updated kahit nasa ibang tab ang pi-web. |
| ⌨️ **Mga keyboard shortcut** | Vim-style na navigation, mabilis na actions — [buong reference →](keyboard-shortcuts.md) |
| 🤖 **Personal assistant** | Gawing sarili mong AI assistant ang pi-web na nasa iyong computer — tulad ng OpenClaw o Hermes. [I-set up →](personal-assistant.md) |
| 🗣️ **Kausapin ang pi-web** | Mula sa isang pi session, sabihin ang “magdagdag ng schedule sa 2am Singapore time para sa …”, “palitan ang pangalan ng session na ito”, “magsimula ng session sa ~/blog at ipatanong na …”, “isulat ito sa notes” o “lumipat sa dark mode” — `/skill:pi-web`. |

---

## Mabilis na navigation

| Kung hinahanap mo ang… | Basahin |
|---|---|
| Paano mag-install, mag-configure, at gumamit ng pi-web | [install.md](install.md) |
| Gamitin ang pi-web bilang personal assistant | [personal-assistant.md](personal-assistant.md) |
| Reference para sa keyboard shortcut | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Bakit umiiral ang pi-web | [why.md](why.md) |
| Ano ang susunod na darating | [roadmap.md](roadmap.md) |
| Nagkakaproblema sa install? Hayaang ayusin ito ng iyong LLM — i-paste sa kanila ang link ng llm-debug.md | [llm-debug.md](llm-debug.md) |

---

## Mga Screenshot

| Desktop | Mobile |
|---|---|
| ![Desktop](../assets/pi-web-desktop-screenshot.png) | ![Mobile](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Sponsor

Ang pi-web ay ginawa nang may pagmamahal at maraming hatinggabi. Ako mismo ang gumagastos para sa mga coding plan (Claude Code, OpenCode, atbp.) para maituloy ang proyektong ito. Kung nakatulong sa iyo ang pi-web, malaking bagay ang suporta mo.

**Mga paraan para makatulong:**

- 💰 **[Mag-sponsor sa GitHub](https://github.com/sponsors/setkyar)** — tumulong sa pagtustos ng mga tool na nagpapagana nito
- ☕ **[Bilhan mo ako ng kape](https://buymeacoffee.com/setkyar)** — malaking tulong ang kahit maliit
- ⭐ **I-star ang repo** — walang gastos at nakakatulong sa mas maraming tao na matuklasan ang pi-web
- 📢 **Ibahagi sa mga kaibigan at pamilya** — kung may kakilala kang magugustuhan ang pi-web, ipasa mo sa kanila

Hindi makakapag-sponsor? Ayos lang — malaki ang natutulong ng isang star at isang share. Salamat sa pagdating dito. 🙏

---

Maligayang pag-coding! 🚀
