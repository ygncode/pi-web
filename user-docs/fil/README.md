# Maligayang pagdating sa pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · **Filipino** · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Nag-iisip ka bang subukan ang pi-web? Gawin mo na — magugustuhan mo ito.**

Ang pi-web ay isang magandang web UI at PWA para sa [pi](https://pi.dev) — ang open-source na AI coding agent. Hinahayaan ka nitong mag-browse, magbasa, at magpatuloy ng iyong mga pi session mula sa anumang browser, sa anumang device, na may maalalahaning mga feature sa bawat hakbang.

**Ang pi-web ay ginawa para sa dalawang uri ng tao:**

- 🧑‍💻 **Para sa mga developer** — na namumuhay sa terminal pero gustong ipagpatuloy ang mga session mula sa mobile, ibigay sa isang remote server, o subaybayan ang mga long-running task mula saanman.
- ✨ **Para sa mga hindi developer** — na gustong-gusto lang ng isang magandang AI app na gumagana. Buksan, mag-type, mag-vibe. Walang terminal, walang SSH, walang kalituhan. Tulad ng pinaka-user-friendly na AI tool, pero may pagpipilian ng model at kalayaan ng open source.

---

## Bakit pi-web?

Nasa kalaliman ka na ng flow kasama ang pi sa iyong terminal. Pinapanatili ng pi-web ang momentum na iyon kapag lumayo ka sa iyong desk:

- **Magpatuloy mula saanman** — ipagpatuloy ang isang session mula sa iyong phone, tablet, o ibang computer. Walang SSH, walang Termius — buksan lang ang iyong browser.
- **Multi-session workspace** — simulan ang trabaho sa isang session habang nanonood ng isa pang stream. Mag-browse ayon sa project, maghanap ayon sa pangalan, hanapin ang kailangan mo nang mabilis.
- **Open-source na pundasyon** — ang pi ay ganap na open source at provider-agnostic. Hindi ka naka-lock sa isang model o vendor. Open source din ang pi-web.
- **Ligtas na remote access** — built-in na token auth para ma-expose mo ito sa iyong LAN o Tailscale nang walang alalahanin.
- **Ibahagi ang iyong trabaho** — ibahagi ang isang session bilang static na snapshot sa isang secret na GitHub Gist, o i-download ito bilang JSONL.

> Gusto mong malaman ang backstory? [Basahin kung bakit namin ito ginawa →](why.md)

---

## Ang pi-web bilang iyong personal na AI workspace 🏠

Ang pi-web ay isang PWA (Progressive Web App), kaya **mai-install mo ito na parang native app** sa iyong desktop, laptop, phone, o tablet — hindi kailangan ng app store. Sa desktop, bumubukas ito sa sarili nitong window na walang browser chrome, kaya mukha at pakiramdam itong tunay na desktop application.

Isipin mo ito bilang **sarili mong Claude Cowork** — isang personal na AI workspace na nasa iyong machine — maliban lang na ito ay open source at model-agnostic:

- **Ikaw ang may-ari ng stack.** Pumili ng kahit anong model, lumipat anumang oras. Magpatakbo ng local at hindi kailanman lalabas ang data mo sa machine mo.
- **Magagamit ito ng mga hindi technical.** I-set up ang pi-web sa machine nila, ipakita sa kanila kung paano gamitin nang isang beses, at okay na sila. Ang mga magulang mo, partner mo, mga kaibigang hindi tech — walang terminal, walang SSH, pamilyar na chat interface lang.
- **Isang setup, maraming user.** I-install ito sa iyong desktop at i-share ang iyong screen, o i-expose ito sa home network mo para mabuksan ng mga kapamilya sa sarili nilang device.

Gusto mo ng higit pa sa coding? Gawin itong dedikadong [personal assistant](personal-assistant.md) na alam kung sino ka at nabubuhay sa iyong machine — tulad ng sarili mong OpenClaw o Hermes.

> 💡 **Pro tip:** I-install ang pi-web bilang PWA mula sa Chrome/Edge (i-click ang install icon sa address bar) o Safari (Share → Add to Dock). Magiging hindi na ito makikilala mula sa isang native app.

---

## Ano ang magagawa mo sa pi-web

| | |
|---|---|
| 📱 **PWA** | I-install ang pi-web bilang Progressive Web App sa desktop, phone, o tablet para sa native na pakiramdam. |
| 🔄 **Magpatuloy ng mga session** | Ituloy ang anumang usapan mula mismo sa kung saan mo ito iniwan — text, larawan, pagpapalit ng model at thinking-level, lahat mula sa browser. |
| 🆕 **Magsimula ng bagong session** | Gumawa ng bagong session sa anumang project path, direkta mula sa web UI. |
| 📡 **Live streaming** | Panoorin ang mga sagot ng pi na dumadaloy sa real time na may ~ms latency. Pinapanatili ka ng Follow mode na nakatutok sa pinakabago. |
| 🎯 **Steer at queue** | Magpadala ng follow-up habang nagtatrabaho pa ang pi para i-steer ang kasalukuyang sagot, o mag-queue ng mga mensahe (kasama ang mga larawan) na ipapadala kapag natapos na. Ang mga naka-queue na mensahe ay nananatili sa server, kaya ipapadala pa rin ang mga ito kahit isara mo ang browser. |
| ⚡ **Slash commands at @mentions** | I-type ang `/` para pumili ng prompt template o skill, o `@` para mag-autocomplete ng file o folder mula sa project. |
| ❓ **Question cards** | Kapag nagtanong ang pi ng multiple-choice na tanong, sagutin ito sa pamamagitan ng pag-click sa isang option. |
| 🌲 **Tree view** | Mag-navigate sa native na message tree ng pi sa Outline tab — tingnan ang buong istruktura ng usapan, tumalon sa anumang branch, i-filter ito, at lagyan ng label ang mga entry na gusto mong hanapin muli. |
| 🔀 **Fork at clone** | I-fork ang isang session mula sa anumang mensahe para tuklasin ang ibang direksyon nang hindi nawawala ang lugar mo, o i-clone ang buong session. |
| 🔍 **Mag-browse at maghanap** | Mag-browse ng mga session ayon sa project sa sidebar, maghanap ayon sa pangalan, o tumalon gamit ang `⌘K` — ang buong kasaysayan ng session mo sa isang sulyap. Piliin kung aling mga project ang lalabas mula sa Manage Projects. |
| 🗄️ **Palitan ng pangalan, i-archive at i-delete** | Palitan ang pangalan ng session, at i-archive o i-delete ang isang session o buong project, mula sa sidebar. Ang mga naka-archive na session ay nananatili sa Archive section hanggang ibalik mo ang mga ito. |
| 🏷️ **Auto-titles** | Nagpapangalan ang mga session sa sarili nila. Naka-on bilang default gamit ang libreng built-in na heuristic; pumili ng model sa Settings para sa mas matalinong title. |
| 🌿 **Git integration** | Tingnan at palitan ang pangalan ng kasalukuyang branch, at hilingin sa pi na mag-commit at mag-push, magbukas ng draft PR, o i-merge ito — direkta mula sa session viewer. |
| 🧾 **Diff review** | Buksan ang uncommitted na working-tree diff (split o unified), mag-iwan ng komento sa mga linya, at ipadala ang review sa pi. |
| 📦 **Artifacts** | Mga file na isinulat ng pi at mas malalaking code block, nakolekta sa isang sidebar tab para basahin, kopyahin, o i-download. May preview ang HTML, SVG, at Markdown. |
| 📝 **Scratchpad** | Magsulat ng mga note, todo, o mabilis na naisip kasama ng iyong mga session nang hindi lumilipat ng app. |
| 💬 **Annotations** | I-highlight at magkomento sa anumang bahagi ng isang session o artifact, pagkatapos ay ipadala ang mga note mo sa pi — mainam para sa code review, feedback, o pag-bookmark ng mahahalagang sandali. |
| 🗨️ **btw chats** | Magbukas ng lumulutang na side chat para sa mabilis na tanong nang hindi ginagambala ang session na kinalalagyan mo. |
| 📊 **Usage at context** | Tingnan kung gaano kapuno ang context window mula sa composer, at ang token, cost, at per-model breakdown ng session mula sa session menu. |
| 🗓️ **Schedules** | Magpatakbo ng prompt sa timer — oras-oras, araw-araw, weekdays, linggo-linggo, o cron expression — mula sa `/schedules` page. Ang bawat run ay nagsisimula ng bagong session. |
| 🎨 **Themes at customization** | Dark, Light, Nord, Dracula, o sarili mong custom theme. Piliin ang interface, content, at code fonts at ang kanilang laki, at itakda kung ang thinking at tool calls ay lalabas bilang default — gawin ang pi-web na parang *sa iyo*. |
| 🌐 **Multi-language** | 14 na built-in na wika (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Magdagdag ng sarili mong custom na wika mula sa Settings. |
| 🐱 **Wellness at pomodoro** | Hindi healthy ang sobrang vibe coding. Built-in na pomodoro timer na may kasamang pusa at sleep reminder para manatiling balanse ka. |
| 📤 **Ibahagi at i-export** | I-download ang isang session bilang JSONL, o ibahagi ang static na snapshot bilang secret na GitHub Gist na may `pi.dev` preview link. Kopyahin ang link sa anumang indibidwal na mensahe. |
| 🔔 **Notifications** | Isang tunog at notification kapag ready na ang sagot, na may pagpipilian ng chimes — manatiling updated kahit nasa ibang tab ang pi-web. Sa HTTPS, makakakuha ka rin ng push notifications. |
| 🌍 **Remote access** | Abutin ang pi-web mula sa anumang device sa iyong tailnet sa pamamagitan ng Tailscale HTTPS, na protektado ng token. Ang `/remote` sa pi ay nagpapakita ng QR code na i-scan. |
| 🖥️ **Terminal handoff** | Kopyahin ang `pi --session` command para ipagpatuloy ang isang session sa terminal. Ang terminal pi sa parehong session ay nagpapakita ng sagot ng pi-web na nag-stream nang live, at ang `/refresh` ay humihila ng mga mensaheng isinulat mula sa browser. |
| ⬆️ **In-app updates** | Mag-check ng bagong version at mag-update at mag-restart mula sa session menu (desktop). |
| ⌨️ **Keyboard shortcuts** | Vim-style na navigation, quick actions — [buong reference →](keyboard-shortcuts.md) |
| 🤖 **Personal assistant** | Gawin ang pi-web bilang sarili mong AI assistant na nabubuhay sa iyong computer — tulad ng OpenClaw o Hermes. [I-set up →](personal-assistant.md) |
| 🗓️ **Kausapin ang schedules** | Mula sa isang pi session, sabihin ang “magdagdag ng schedule sa 2am Singapore time para sa …” — `/skill:pi-web-schedule`. |
| 📝 **Kausapin ang notes at settings** | “Isulat ito sa notes” (`/skill:pi-web-notes`) o “lumipat sa dark mode” (`/skill:pi-web-settings`). |

---

## Mabilis na navigation

| Kung hinahanap mo ang… | Basahin |
|---|---|
| Paano mag-install, mag-configure, at gumamit ng pi-web | [install.md](install.md) |
| Gamitin ang pi-web bilang personal assistant | [personal-assistant.md](personal-assistant.md) |
| Reference ng keyboard shortcuts | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Bakit umiiral ang pi-web | [why.md](why.md) |
| Ano ang susunod | [roadmap.md](roadmap.md) |
| Nahihirapan mag-install? Hayaang ayusin ito ng iyong LLM — i-paste sa kanila ang link ng llm-debug.md | [llm-debug.md](llm-debug.md) |

---

## Mga screenshot

| Desktop | Mobile |
|---|---|
| ![Desktop](../assets/pi-web-desktop-screenshot.png) | ![Mobile](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Sponsor

Ang pi-web ay ginawa nang may pagmamahal at maraming hatinggabi. Nagbabayad ako para sa mga coding plan (Claude Code, OpenCode, atbp.) mula sa sarili kong bulsa para maituloy ang project na ito. Kung naging kapaki-pakinabang sa iyo ang pi-web, malaki ang ibig sabihin ng suporta mo.

**Mga paraan para tumulong:**

- 💰 **[Mag-sponsor sa GitHub](https://github.com/sponsors/setkyar)** — tulungan ang pag-cover ng mga tool na nagpapagawa nito
- ☕ **[Bilhan mo ako ng kape](https://buymeacoffee.com/setkyar)** — malaki ang tulong ng kahit maliit
- ⭐ **I-star ang repo** — walang gastos at nakakatulong sa mas maraming tao na madiskubre ang pi-web
- 📢 **Ibahagi sa mga kaibigan at pamilya** — kung may kilala kang magugustuhan ang pi-web, ipakilala mo sa kanila

Hindi ka makakapag-sponsor? Walang problema — malaki ang ambag ng isang star at pagbabahagi. Salamat sa pagiging narito. 🙏

---

Happy coding! 🚀
