# Maligayang pagdating sa pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · **Filipino** · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Naiisip mo bang subukan ang pi-web? G na — magugustuhan mo ito.**

Ang pi-web ay isang magandang web UI at PWA para sa [pi](https://pi.dev) — ang open-source na AI coding agent. Hinahayaan ka nitong mag-browse, magbasa, at magpatuloy ng iyong mga pi session mula sa kahit anong browser, sa kahit anong device, na may maalalahaning mga feature sa bawat hakbang.

**Ang pi-web ay ginawa para sa dalawang uri ng tao:**

- 🧑‍💻 **Para sa mga developer** — na namumuhay sa terminal pero gustong ipagpatuloy ang mga session mula sa mobile, mag-hand off sa isang remote server, o mag-monitor ng matagal na tumatakbong mga task mula sa kahit saan.
- ✨ **Para sa mga hindi developer** — na gusto lang ng isang magandang AI app na gumagana. Buksan, mag-type, mag-vibe. Walang terminal, walang SSH, walang kalituhan. Tulad ng pinaka-user-friendly na mga AI tool, pero may pagpipilian ng model at kalayaan ng open-source.

---

## Bakit pi-web?

Nasa kalagitnaan ka na ng flow kasama ang pi sa iyong terminal. Pinapanatili ng pi-web ang momentum na iyon kapag lumayo ka sa iyong desk:

- **Magpatuloy mula sa kahit saan** — ipagpatuloy ang isang session mula sa iyong phone, tablet, o ibang computer. Walang SSH, walang Termius — buksan lang ang iyong browser.
- **Workspace na may maraming session** — magsimula ng trabaho sa isang session habang nanonood ng isa pang stream. Mag-browse ayon sa project, mag-search ayon sa pangalan, mahanap ang kailangan nang mabilis.
- **Pundasyong open-source** — ang pi ay ganap na open source at provider-agnostic. Hindi ka nakakulong sa isang model o vendor. Open source din ang pi-web.
- **Ligtas na remote access** — built-in na token auth para ma-expose mo ito sa iyong LAN o Tailscale nang walang alalahanin.
- **Ibahagi ang iyong trabaho** — ibahagi ang isang session bilang static snapshot sa isang secret na GitHub Gist, o i-download ito bilang JSONL.

> Gusto mong malaman ang backstory? [Basahin kung bakit namin ito ginawa →](why.md)

---

## Ang pi-web bilang iyong personal na AI workspace 🏠

Ang pi-web ay isang PWA (Progressive Web App), kaya **ma-i-install mo ito tulad ng isang native app** sa iyong desktop, laptop, phone, o tablet — hindi kailangan ng app store. Sa desktop, bumubukas ito sa sarili nitong window na walang browser chrome, kaya mukha at pakiramdam nitong tunay na desktop application.

Isipin mo ito bilang **sarili mong Claude Cowork** — isang personal na AI workspace na nasa iyong makina — maliban na lang na ito ay open source at model-agnostic:

- **Ikaw ang may hawak ng stack.** Pumili ng kahit anong model, lumipat kahit kailan mo gusto. Magpatakbo ng local at hindi kailanman lalabas ang iyong data sa iyong makina.
- **Kayang gamitin ng mga non-technical na tao.** I-set up ang pi-web sa kanilang makina, ipakita sa kanila nang isang beses kung paano gamitin, at ayos na sila. Ang iyong mga magulang, partner, non-tech na kaibigan — walang terminal, walang SSH, isang pamilyar na chat interface lang.
- **Isang setup, maraming user.** I-install ito sa iyong desktop at ibahagi ang iyong screen, o i-expose ito sa iyong home network at hayaan ang mga miyembro ng pamilya na buksan ito sa sarili nilang mga device.

Gusto ng higit pa sa coding? Gawin itong dedikadong [personal assistant](personal-assistant.md) na alam kung sino ka at nasa iyong makina — tulad ng sarili mong OpenClaw o Hermes.

> 💡 **Pro tip:** I-install ang pi-web bilang PWA mula sa Chrome/Edge (i-click ang install icon sa address bar) o Safari (Share → Add to Dock). Magiging hindi na ito makikilala mula sa isang native app.

---

## Ano ang kaya mong gawin sa pi-web

| | |
|---|---|
| 📱 **PWA** | I-install ang pi-web bilang Progressive Web App sa desktop, phone, o tablet para sa native na pakiramdam. |
| 🔄 **Magpatuloy ng mga session** | Ituloy ang kahit anong usapan mula sa eksaktong iniwan mo — teksto, mga larawan, paglipat ng model at thinking-level, lahat mula sa browser. |
| 🆕 **Magsimula ng bagong session** | Gumawa ng bagong session para sa kahit anong project path, diretso mula sa web UI. |
| 📡 **Live streaming** | Panoorin ang mga sagot ng pi na nag-stream sa real time na may ~ms latency. Pinapanatili ka ng follow mode na nakatutok sa pinakabago. |
| 🎯 **Steer at queue** | Magpadala ng follow-up habang nagtatrabaho pa ang pi para i-steer ang kasalukuyang sagot, o mag-queue ng mga mensahe (kasama ang mga larawan) na ipapadala kapag natapos na ito. Ang mga naka-queue na mensahe ay itinatago sa server, kaya ipapadala pa rin ito kahit isinara mo ang browser. |
| ⚡ **Slash commands at @mentions** | I-type ang `/` para pumili ng prompt template o skill, o `@` para mag-autocomplete ng file o folder mula sa project. |
| ❓ **Question cards** | Kapag nagtanong ang pi ng multiple-choice na tanong, sagutin ito sa pamamagitan ng pag-click sa isang option. |
| 🌲 **Tree view** | I-navigate ang native na message tree ng pi sa Outline tab — tingnan ang buong istruktura ng usapan, tumalon sa kahit anong branch, i-filter ito, at lagyan ng label ang mga entry na gusto mong hanapin muli. |
| 🔀 **Fork at clone** | Mag-fork ng session mula sa kahit anong mensahe para mag-explore ng ibang direksyon nang hindi nawawala ang kinaroroonan mo, o i-clone ang buong session. |
| 🔍 **Mag-browse at mag-search** | Mag-browse ng mga session ayon sa project sa sidebar, mag-search ayon sa pangalan, o tumalon gamit ang `⌘K` — ang buong kasaysayan ng iyong session sa isang sulyap. Piliin kung aling mga project ang lalabas mula sa Manage Projects. |
| 🗄️ **Palitan ang pangalan, i-archive at i-delete** | Palitan ang pangalan ng isang session, at i-archive o i-delete ang isang session o buong project, mula sa sidebar. Ang mga naka-archive na session ay nananatili sa Archive section hanggang sa ma-restore mo ang mga ito. |
| 🏷️ **Auto-titles** | Nagpapangalan sa sarili ang mga session. Naka-on bilang default gamit ang libreng built-in na heuristic; pumili ng model sa Settings para sa mas matatalinong title. |
| 🌿 **Git integration** | Tingnan at palitan ang pangalan ng kasalukuyang branch, at hilingin sa pi na mag-commit at mag-push, magbukas ng draft PR, o i-merge ito — diretso mula sa session viewer. |
| 🧾 **Diff review** | Buksan ang uncommitted na diff ng working tree (split o unified), mag-iwan ng mga komento sa mga linya, at ipadala ang review sa pi. |
| 📦 **Artifacts** | Mga file na isinulat ng pi at mas malalaking code block, na nakolekta sa isang sidebar tab para basahin, kopyahin, o i-download. Ang HTML, SVG, at Markdown ay may preview. |
| 📝 **Scratchpad** | Magsulat ng mga notes, todo, o mabilis na ideya katabi ng iyong mga session nang hindi lumilipat ng app. |
| 💬 **Annotations** | I-highlight at magkomento sa kahit anong bahagi ng isang session o artifact, pagkatapos ay ipadala ang iyong mga note sa pi — mainam para sa code review, feedback, o pag-bookmark ng mahahalagang sandali. |
| 🗨️ **btw chats** | Buksan ang lumulutang na side chat para sa mabilis na tanong nang hindi nagagambala ang session na kinalalaman mo. |
| 📊 **Usage at context** | Tingnan kung gaano na kapuno ang context window mula sa composer, at ang token, cost, at per-model breakdown ng session mula sa session menu. |
| 🗓️ **Schedules** | Magpatakbo ng prompt sa timer — oras-oras, araw-araw, weekdays, linggo-linggo, o cron expression — mula sa `/schedules` page. Ang bawat run ay nagsisimula ng bagong session. |
| 🎨 **Themes at customization** | Dark, Light, Nord, Dracula, o sarili mong custom theme. Piliin ang interface, content, at code fonts at ang mga sukat nito, at itakda kung ang thinking at tool calls ay ipapakita bilang default — gawing parang *sa iyo* ang pi-web. |
| 🌐 **Multi-language** | 14 na built-in na wika (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Magdagdag ng sarili mong custom na wika mula sa Settings. |
| 🔌 **MCP servers** | Magdagdag, mag-edit, mag-disable, o mag-alis ng iyong global MCP servers mula sa Settings sa halip na i-edit ang `mcp.json` nang manu-mano. Nakukuha ng mga bagong session ang pagbabago; magpadala ng `/reload` sa isa na tumatakbo na. |
| 🐱 **Wellness at pomodoro** | Hindi healthy ang sobrang vibe coding. Built-in na pomodoro timer na may kasamang pusa at sleep reminders para manatiling balanse. |
| 📤 **Share at export** | I-download ang isang session bilang JSONL, o ibahagi ang isang static snapshot bilang secret na GitHub Gist na may `pi.dev` preview link. Kopyahin ang link sa kahit anong solong mensahe. |
| 🔔 **Notifications** | Isang tunog at notification kapag handa na ang isang sagot, na may pagpipilian ng mga chime — manatiling updated kahit nasa ibang tab ang pi-web. Sa HTTPS, nakakakuha ka rin ng push notifications. |
| 🌍 **Remote access** | Abutin ang pi-web mula sa kahit anong device sa iyong tailnet sa pamamagitan ng Tailscale HTTPS, na protektado ng token. Ang `/remote` sa pi ay nagpapakita ng QR code na mai-scan. |
| 🖥️ **Terminal handoff** | Kopyahin ang `pi --session` command para ipagpatuloy ang isang session sa terminal. Ang terminal pi sa parehong session ay nagpapakita ng sagot ng pi-web na nag-stream nang live, at ang `/refresh` ay humihila ng mga mensaheng isinulat mula sa browser. |
| ⬆️ **In-app updates** | Mag-check ng bagong version at mag-update at mag-restart mula sa session menu (desktop). |
| ⌨️ **Keyboard shortcuts** | Vim-style na navigation, mabilis na actions — [buong reference →](keyboard-shortcuts.md) |
| 🤖 **Personal assistant** | Gawin ang pi-web bilang sarili mong AI assistant na nasa iyong computer — tulad ng OpenClaw o Hermes. [I-set up ito →](personal-assistant.md) |
| 🗣️ **Kausapin ang pi-web** | Mula sa isang pi session, sabihin ang “magdagdag ng schedule sa 2am Singapore time para sa …”, “palitan ang pangalan ng session na ito”, “magsimula ng session sa ~/blog at hilingin dito na …”, “isulat ito sa notes” o “lumipat sa dark mode” — `/skill:pi-web`. |

---

## Mabilis na navigasyon

| Kung hinahanap mo… | Basahin |
|---|---|
| Paano i-install, i-configure, at gamitin ang pi-web | [install.md](install.md) |
| Gamitin ang pi-web bilang personal assistant | [personal-assistant.md](personal-assistant.md) |
| Reference ng keyboard shortcuts | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Bakit umiiral ang pi-web | [why.md](why.md) |
| Ano ang susunod | [roadmap.md](roadmap.md) |
| Nahihirapan mag-install? Hayaan ang iyong LLM na ayusin ito — i-paste ang link ng llm-debug.md sa kanila | [llm-debug.md](llm-debug.md) |

---

## Mga screenshot

| Desktop | Mobile |
|---|---|
| ![Desktop](../assets/pi-web-desktop-screenshot.png) | ![Mobile](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Sponsor

Ang pi-web ay ginawa nang may pagmamahal at maraming hatinggabi. Ako mismo ang gumagastos para sa mga coding plan (Claude Code, OpenCode, atbp.) para maituloy ang project na ito. Kung naging kapaki-pakinabang sa iyo ang pi-web, malaking bagay ang suporta mo.

**Mga paraan para makatulong:**

- 💰 **[Mag-sponsor sa GitHub](https://github.com/sponsors/setkyar)** — tumulong sa pagtustos ng mga tool na nagpapagawa nito
- ☕ **[Bilhan mo ako ng kape](https://buymeacoffee.com/setkyar)** — malaking tulong ang kahit maliit
- ⭐ **I-star ang repo** — walang gastos at nakakatulong para mas maraming tao ang makadiskubre ng pi-web
- 📢 **Ibahagi sa mga kaibigan at pamilya** — kung may kilala kang magugustuhan ang pi-web, ipakilala mo ito sa kanila

Hindi kaya mag-sponsor? Walang problema — malaki ang natutulong ng isang star at pagbabahagi. Salamat sa pagdating mo rito. 🙏

---

Maligayang pag-coding! 🚀
