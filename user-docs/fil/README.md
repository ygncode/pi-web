# Maligayang pagdating sa pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · **Filipino** · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Naiisip mo bang subukan ang pi-web? Subukan mo na — magugustuhan mo ito.**

Ang pi-web ay isang magandang web UI at PWA para sa [pi](https://pi.dev) — ang open-source AI coding agent. Hinahayaan ka nitong mag-browse, magbasa, at magpatuloy ng iyong mga pi session mula sa anumang browser, sa anumang device, na may mga maalalahaning feature sa bawat hakbang.

**Ang pi-web ay ginawa para sa dalawang uri ng tao:**

- 🧑‍💻 **Para sa mga developer** — na naninirahan sa terminal ngunit gustong magpatuloy ng mga session mula sa mobile, mag-hand off sa isang remote server, o mag-monitor ng mga long-running task mula sa kahit saan.
- ✨ **Para sa mga hindi developer** — na gusto lang ng magandang AI app na gumagana. Buksan, mag-type, mag-vibe. Walang terminal, walang SSH, walang kalituhan. Tulad ng pinaka-user-friendly na AI tools, ngunit may pagpili ng modelo at kalayaan sa open-source.

---

## Bakit pi-web?

Malalim ka na sa flow kasama ang pi sa iyong terminal. Pinapanatili ng pi-web ang momentum na iyon kapag lumalayo ka sa iyong desk:

- **Magpatuloy mula sa kahit saan** — ipagpatuloy ang isang session mula sa iyong phone, tablet, o ibang computer. Walang SSH, walang Termius — buksan lang ang iyong browser.
- **Multi-session workspace** — magsimula ng trabaho sa isang session habang nanonood ng isa pang stream. Mag-browse ayon sa project, mag-search ayon sa pangalan, hanapin ang kailangan nang mabilis.
- **Open-source na pundasyon** — ganap na open source ang pi at provider-agnostic. Hindi ka nakakulong sa isang modelo o vendor. Open source din ang pi-web.
- **Ligtas na remote access** — built-in na token auth para ma-expose mo ito sa iyong LAN o Tailscale nang walang alalahanin.
- **Ibahagi ang iyong trabaho** — ibahagi ang isang session bilang static snapshot sa isang secret na GitHub Gist, o i-download ito bilang JSONL.

> Gusto mong malaman ang backstory? [Basahin kung bakit namin ito ginawa →](why.md)

---

## pi-web bilang iyong personal na AI workspace 🏠

Ang pi-web ay isang PWA (Progressive Web App), kaya maaari mo itong **i-install tulad ng isang native app** sa iyong desktop, laptop, phone, o tablet — hindi kailangan ng app store. Sa desktop, nagbubukas ito sa sarili nitong window na walang browser chrome, kaya mukha at pakiramdam itong tunay na desktop application.

Isipin mo ito bilang **sarili mong Claude Cowork** — isang personal na AI workspace na nasa iyong machine — maliban na lang na ito ay open source at model-agnostic:

- **Sa iyo ang stack.** Pumili ng kahit anong modelo, lumipat kahit kailan mo gusto. Magpatakbo ng lokal at hindi kailanman aalis ang iyong data sa iyong machine.
- **Magagamit ito ng mga hindi teknikal.** I-set up ang pi-web sa kanilang machine, ipakita sa kanila kung paano gamitin nang isang beses, at ayos na sila. Ang iyong mga magulang, partner, hindi tech na kaibigan — walang terminal, walang SSH, pamilyar na chat interface lang.
- **Isang setup, maraming user.** I-install ito sa iyong desktop at ibahagi ang iyong screen, o i-expose sa iyong home network at hayaang buksan ito ng mga miyembro ng pamilya sa kanilang sariling mga device.

Gusto ng higit pa sa coding? Gawin itong dedikadong [personal assistant](personal-assistant.md) na alam kung sino ka at nasa iyong machine — tulad ng sarili mong OpenClaw o Hermes.

> 💡 **Pro tip:** I-install ang pi-web bilang PWA mula sa Chrome/Edge (i-click ang install icon sa address bar) o Safari (Share → Add to Dock). Nagiging hindi makikilala mula sa isang native app.

---

## Ano ang magagawa mo gamit ang pi-web

| | |
|---|---|
| 📱 **PWA** | I-install ang pi-web bilang Progressive Web App sa desktop, phone, o tablet para sa native na pakiramdam. |
| 🔄 **Magpatuloy ng mga session** | Ituloy ang anumang usapan kung saan mo ito iniwan — text, mga larawan, pagpapalit ng modelo at thinking-level, lahat mula sa browser. |
| 🆕 **Magsimula ng bagong session** | Gumawa ng bagong session para sa anumang project path, diretso mula sa web UI. |
| 📡 **Live streaming** | Panoorin ang mga tugon ng pi na nag-stream sa real time na may ~ms latency. Pinapanatili ka ng Follow mode na nakatutok sa pinakabago. |
| 🎯 **Steer & queue** | Magpadala ng follow-up habang nagtatrabaho pa ang pi para i-steer ang kasalukuyang tugon, o mag-queue ng mga mensahe (kasama ang mga larawan) na ipapadala kapag natapos na ito. Ang mga naka-queue na mensahe ay nananatili sa server, kaya ipapadala pa rin ang mga ito kahit isara mo ang browser. |
| ⚡ **Slash commands at @mentions** | Mag-type ng `/` para pumili ng prompt template o skill, o `@` para mag-autocomplete ng file o folder mula sa project. |
| ❓ **Question cards** | Kapag nagtanong ang pi ng multiple-choice na tanong, sagutin ito sa pamamagitan ng pag-click sa isang option. |
| 🌲 **Tree view** | Mag-navigate sa native message tree ng pi sa Outline tab — tingnan ang buong istruktura ng usapan, tumalon sa anumang branch, i-filter ito, at lagyan ng label ang mga entry na gusto mong hanapin muli. |
| 🔀 **Fork & clone** | Mag-fork ng session mula sa anumang mensahe para tuklasin ang ibang direksyon nang hindi nawawala ang iyong lugar, o i-clone ang buong session. |
| 🔍 **Mag-browse at mag-search** | Mag-browse ng mga session ayon sa project sa sidebar, mag-search ayon sa pangalan, o tumalon gamit ang `⌘K` — ang buong kasaysayan ng iyong session sa isang sulyap. Piliin kung aling mga project ang lalabas mula sa Manage Projects. |
| 🗄️ **I-rename, i-archive at i-delete** | I-rename ang isang session, at i-archive o i-delete ang isang session o ang buong project, mula sa sidebar. Ang mga naka-archive na session ay nananatili sa Archive section hanggang ibalik mo ang mga ito. |
| 🏷️ **Auto-titles** | Nagbibigay-pangalan sa sarili ang mga session. Naka-on bilang default gamit ang libreng built-in na heuristic; pumili ng modelo sa Settings para sa mas matalinong titles. |
| 🌿 **Git integration** | Tingnan at i-rename ang kasalukuyang branch, at hilingin sa pi na mag-commit at mag-push, magbukas ng draft PR, o i-merge ito — diretso mula sa session viewer. |
| 🧾 **Diff review** | Buksan ang uncommitted working-tree diff (split o unified), mag-iwan ng mga komento sa mga linya, at ipadala ang review sa pi. |
| 📦 **Artifacts** | Mga file na isinulat ng pi at mas malalaking code block, nakolekta sa isang sidebar tab para basahin, kopyahin, o i-download. Ang HTML, SVG, at Markdown ay may preview. |
| 📝 **Scratchpad** | Magsulat ng mga tala, todos, o mabilis na kaisipan sa tabi ng iyong mga session nang hindi lumilipat ng app. |
| 💬 **Annotations** | I-highlight at magkomento sa anumang bahagi ng isang session o artifact, pagkatapos ay ipadala ang iyong mga tala sa pi — maganda para sa code review, feedback, o pag-bookmark ng mahahalagang sandali. |
| 🗨️ **btw chats** | Magbukas ng lumulutang na side chat para sa mabilis na tanong nang hindi ginagambala ang session na kinalalagyan mo. |
| 📊 **Usage at context** | Tingnan kung gaano kapuno ang context window mula sa composer, at ang token, gastos, at per-model breakdown ng session mula sa session menu. |
| 🗓️ **Schedules** | Magpatakbo ng prompt ayon sa timer — hourly, daily, weekdays, weekly, o isang cron expression — mula sa `/schedules` page. Bawat run ay nagsisimula ng bagong session. |
| 🎨 **Themes at customization** | Dark, Light, Nord, Dracula, o ang sarili mong custom theme. Piliin ang interface, content, at code fonts at ang kanilang mga sukat, at itakda kung ang thinking at tool calls ay ipapakita bilang default — gawing *iyo* ang pakiramdam ng pi-web. |
| 🌐 **Multi-language** | 14 na built-in na wika (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Magdagdag ng sarili mong custom na wika mula sa Settings. |
| 🔌 **MCP servers** | Magdagdag, mag-edit, mag-disable, o mag-alis ng iyong global MCP servers mula sa Settings sa halip na i-edit ang `mcp.json` nang manu-mano. Nakukuha ng mga bagong session ang pagbabago; magpadala ng `/reload` sa isa na tumatakbo na. |
| 🐱 **Wellness at pomodoro** | Ang sobrang vibe coding ay hindi malusog. Built-in na pomodoro timer na may kasamang pusa at mga paalala sa pagtulog para manatiling balanse ka. |
| 📤 **Share at export** | I-download ang isang session bilang JSONL, o ibahagi ang isang static snapshot bilang secret na GitHub Gist na may `pi.dev` preview link. Kopyahin ang link sa anumang isang mensahe. |
| 🔔 **Notifications** | Isang tunog at notification kapag ready na ang tugon, na may pagpipilian ng mga chime — manatiling updated kahit nasa ibang tab ang pi-web. Sa HTTPS, makakakuha ka rin ng push notifications. |
| 🌍 **Remote access** | Maabot ang pi-web mula sa anumang device sa iyong tailnet sa pamamagitan ng Tailscale HTTPS, na protektado ng token. Ang `/remote` sa pi ay nagpapakita ng QR code na i-scan. |
| 🖥️ **Terminal handoff** | Kopyahin ang `pi --session` command para ipagpatuloy ang isang session sa terminal. Ang terminal pi sa parehong session ay nagpapakita ng sagot ng pi-web na nag-stream nang live, at ang `/refresh` ay humahatak ng mga mensaheng isinulat mula sa browser. |
| ⬆️ **In-app updates** | Mag-check ng bagong version at mag-update at mag-restart mula sa session menu (desktop). |
| ⌨️ **Keyboard shortcuts** | Vim-style na navigation, mabilis na aksyon — [buong reference →](keyboard-shortcuts.md) |
| 🤖 **Personal assistant** | Gawing sarili mong AI assistant ang pi-web na nasa iyong computer — tulad ng OpenClaw o Hermes. [I-set up →](personal-assistant.md) |
| 🗓️ **Kausapin ang schedules** | Mula sa isang pi session, sabihin ang "magdagdag ng schedule sa 2am Singapore time para sa …" — `/skill:pi-web-schedule`. |
| 📝 **Kausapin ang notes at settings** | "Isulat ito sa notes" (`/skill:pi-web-notes`) o "lumipat sa dark mode" (`/skill:pi-web-settings`). |

---

## Mabilis na navigation

| Kung naghahanap ka ng… | Basahin |
|---|---|
| Paano mag-install, mag-configure, at gumamit ng pi-web | [install.md](install.md) |
| Gamitin ang pi-web bilang personal assistant | [personal-assistant.md](personal-assistant.md) |
| Reference ng keyboard shortcuts | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Bakit umiiral ang pi-web | [why.md](why.md) |
| Ano ang susunod | [roadmap.md](roadmap.md) |
| Nagkakaproblema sa install? Hayaang ayusin ito ng iyong LLM — i-paste sa kanila ang llm-debug.md link | [llm-debug.md](llm-debug.md) |

---

## Mga Screenshot

| Desktop | Mobile |
|---|---|
| ![Desktop](../assets/pi-web-desktop-screenshot.png) | ![Mobile](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Sponsor

Ang pi-web ay ginawa nang may pagmamahal at maraming hatinggabi. Ako mismo ang nagbabayad para sa mga coding plan (Claude Code, OpenCode, atbp.) para maituloy ang proyektong ito. Kung nakatulong sa iyo ang pi-web, malaki ang kahulugan ng iyong suporta.

**Mga paraan para tumulong:**

- 💰 **[Mag-sponsor sa GitHub](https://github.com/sponsors/setkyar)** — tumulong sa pagtustos sa mga tool na nagpapagana nito
- ☕ **[Bilhan mo ako ng kape](https://buymeacoffee.com/setkyar)** — malaki ang tulong ng bawat maliit na bagay
- ⭐ **I-star ang repo** — walang gastos at tumutulong sa mas maraming tao na matuklasan ang pi-web
- 📢 **Ibahagi sa mga kaibigan at pamilya** — kung may kilala kang magugustuhan ang pi-web, ipasa mo sa kanila

Hindi ka makakapag-sponsor? Walang problema — malaki ang natutulong ng isang star at isang share. Salamat sa pagdating dito. 🙏

---

Maligayang pag-coding! 🚀
