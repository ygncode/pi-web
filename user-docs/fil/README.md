# Maligayang Pagdating sa pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · **Filipino** · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Iniisip mo bang subukan ang pi-web? Sige lang — siguradong maiibigan mo ito.**

Ang pi-web ay isang magandang web UI at PWA para sa [pi](https://pi.dev) — ang open-source na AI coding agent. Hinahayaan ka nitong mag-browse, magbasa, at magpatuloy ng iyong mga pi session mula sa anumang browser, sa anumang device, na may pinag-isipang mga feature sa bawat hakbang.

**Ginawa ang pi-web para sa dalawang uri ng tao:**

- 🧑‍💻 **Para sa mga developer** — na nakatira sa terminal pero gustong magpatuloy ng mga session mula sa mobile, ipasa sa remote server, o bantayan ang matatagal na gawain mula saanman.
- ✨ **Para sa mga hindi developer** — na gusto lang ng magandang AI app na gumagana. Buksan, mag-type, mag-vibe. Walang terminal, walang SSH, walang kalituhan. Tulad ng pinaka-user-friendly na mga AI tool, pero may pagpipiliang model at kalayaang open-source.

---

## Bakit pi-web?

Malalim na ang daloy ng trabaho mo sa pi sa iyong terminal. Pinapanatili ng pi-web ang momentum na iyon kapag umalis ka sa iyong mesa:

- **Magpatuloy mula saanman** — ituloy ang session mula sa iyong phone, tablet, o ibang computer. Walang SSH, walang Termius — buksan lang ang iyong browser.
- **Workspace na may maraming session** — magsimula ng trabaho sa isang session habang pinapanood ang stream ng iba. Mag-browse ayon sa proyekto, maghanap ayon sa pangalan, at mabilis na mahanap ang kailangan mo.
- **Open-source na pundasyon** — ang pi ay ganap na open source at hindi nakatali sa provider. Hindi ka nakakulong sa iisang model o vendor. Open source din ang pi-web.
- **Ligtas na remote access** — may built-in na token auth para mailantad mo ito sa iyong LAN o Tailscale nang walang alalahanin.
- **Ibahagi ang iyong gawa** — ibahagi ang session bilang static snapshot sa isang secret na GitHub Gist, o i-download ito bilang JSONL.

> Gusto mong malaman ang pinagmulan nito? [Basahin kung bakit namin ito binuo →](why.md)

---

## pi-web bilang iyong personal na AI workspace 🏠

Ang pi-web ay isang PWA (Progressive Web App), kaya maaari mo itong **i-install na parang native app** sa iyong desktop, laptop, phone, o tablet — hindi kailangan ng app store. Sa desktop, bumubukas ito sa sarili nitong window na walang browser chrome, kaya mukha at pakiramdam itong tunay na desktop application.

Isipin mo itong **sarili mong Claude Cowork** — isang personal na AI workspace na nakatira sa iyong machine — maliban lang na open source ito at hindi nakatali sa model:

- **Ikaw ang may-ari ng stack.** Pumili ng anumang model, magpalit kahit kailan mo gusto. Magpatakbo ng lokal na model at hindi kailanman aalis ang iyong data sa iyong machine.
- **Magagamit ito ng mga hindi teknikal.** I-set up ang pi-web sa machine nila, ituro nang isang beses kung paano gamitin, at ayos na sila. Ang iyong mga magulang, partner, at mga kaibigang hindi techie — walang terminal, walang SSH, isang pamilyar na chat interface lang.
- **Isang setup, maraming user.** I-install ito sa iyong desktop at i-share ang iyong screen, o ilantad ito sa iyong home network at hayaang buksan ito ng mga kapamilya sa sarili nilang device.

Gusto mo ng higit pa sa coding? Gawin itong nakalaang [personal assistant](personal-assistant.md) na nakakakilala sa iyo at nakatira sa iyong machine — parang sarili mong OpenClaw o Hermes.

> 💡 **Pro tip:** I-install ang pi-web bilang PWA mula sa Chrome/Edge (i-click ang install icon sa address bar) o Safari (Share → Add to Dock). Hindi mo na ito maipagkakaiba sa isang native app.

---

## Ano ang magagawa mo sa pi-web

| | |
|---|---|
| 📱 **PWA** | I-install ang pi-web bilang Progressive Web App sa desktop, phone, o tablet para sa pakiramdam na native. |
| 🔄 **Ituloy ang mga session** | Balikan ang anumang usapan kung saan ka tumigil — text, mga larawan, pagpapalit ng model at thinking level, lahat mula sa browser. |
| 🆕 **Magsimula ng mga bagong session** | Gumawa ng mga bagong session para sa anumang project path, direkta mula sa web UI. |
| 📡 **Live streaming** | Panoorin ang pag-stream ng mga tugon ng pi nang real time na may ~ms latency. Pinapanatili ka ng follow mode na nakatutok sa pinakabago. |
| 🎯 **Steer at queue** | Magpadala ng follow-up habang gumagana pa ang pi para gabayan ang kasalukuyang tugon, o mag-queue ng mga mensahe (na may mga larawan) na ipapadala kapag natapos ito. Nakatago sa server ang mga naka-queue na mensahe, kaya maipapadala pa rin ang mga ito kahit isara mo ang browser. |
| ⚡ **Slash command at @mentions** | I-type ang `/` para pumili ng prompt template o skill, o `@` para i-autocomplete ang isang file o folder mula sa proyekto. |
| ❓ **Mga question card** | Kapag nagtanong ang pi ng multiple-choice na tanong, sagutin ito sa pag-click ng isang opsyon. |
| 🌲 **Tree view** | I-navigate ang native message tree ng pi sa Outline tab — tingnan ang buong istruktura ng usapan, tumalon sa anumang branch, i-filter ito, at lagyan ng label ang mga entry na gusto mong mahanap muli. |
| 🔀 **Fork at clone** | Mag-fork ng session mula sa anumang mensahe para sumubok ng ibang direksyon nang hindi nawawala ang iyong puwesto, o i-clone ang buong session. |
| 🔍 **Mag-browse at maghanap** | Mag-browse ng mga session ayon sa proyekto sa sidebar, maghanap ayon sa pangalan, o tumalon gamit ang `⌘K` — ang buong kasaysayan ng iyong mga session sa isang tingin. Piliin kung aling mga proyekto ang lalabas mula sa Manage Projects. |
| 🗄️ **Palitan ang pangalan, i-archive at burahin** | Palitan ang pangalan ng session, at i-archive o burahin ang isang session o buong proyekto, mula sa sidebar. Nananatili sa seksyong Archive ang mga naka-archive na session hanggang i-restore mo ang mga ito. |
| 🏷️ **Mga awtomatikong pamagat** | Kusang pinapangalanan ng mga session ang sarili nila. Naka-on bilang default gamit ang libreng built-in na heuristic; pumili ng model sa Settings para sa mas matalinong mga pamagat. |
| 🌿 **Git integration** | Tingnan at palitan ang pangalan ng kasalukuyang branch, at ipagawa sa pi ang commit at push, pagbukas ng draft PR, o pag-merge nito — direkta mula sa session viewer. |
| 🧾 **Diff review** | Buksan ang uncommitted na working-tree diff (split o unified), mag-iwan ng mga komento sa mga linya, at ipadala ang review sa pi. |
| 📦 **Artifacts** | Ang mga file na isinulat ng pi at mas malalaking code block, na tinipon sa isang tab sa sidebar para basahin, kopyahin, o i-download. May preview ang HTML, SVG, at Markdown. |
| 📝 **Scratchpad** | Magtala ng mga note, todo, o mabilisang ideya sa tabi ng iyong mga session nang hindi lumilipat ng app. |
| 💬 **Mga anotasyon** | Mag-highlight at magkomento sa anumang bahagi ng session o artifact, pagkatapos ay ipadala sa pi ang iyong mga tala — mahusay para sa code review, feedback, o pag-bookmark ng mahahalagang sandali. |
| 🗨️ **Mga btw chat** | Magbukas ng lumulutang na side chat para sa mabilisang tanong nang hindi naaabala ang kasalukuyan mong session. |
| 📊 **Usage at context** | Tingnan mula sa composer kung gaano na kapuno ang context window, at mula sa session menu ang token, gastos, at breakdown ng session ayon sa model. |
| 🗓️ **Mga iskedyul** | Magpatakbo ng prompt ayon sa timer — kada oras, araw-araw, tuwing weekday, lingguhan, o cron expression — mula sa pahinang `/schedules`. Bawat takbo ay nagsisimula ng bagong session. |
| 🎨 **Mga tema at pag-customize** | Dark, Light, Nord, Dracula, Christmas 2026, New Year 2027, o sarili mong mga tema: magdagdag ng kahit ilan mula sa Settings, sa paglalagay ng CSS file sa isang folder, o sa pagpapagawa sa pi. Piliin ang mga font para sa interface, content, at code pati ang laki ng mga ito, at itakda kung ipapakita bilang default ang thinking at mga tool call — gawing *sa iyo* ang pi-web. |
| 🌐 **Maraming wika** | 14 na built-in na wika (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Magdagdag ng sarili mong custom na wika mula sa Settings. |
| 🔌 **Mga MCP server** | Magdagdag, mag-edit, mag-disable, o mag-alis ng iyong mga global MCP server mula sa Settings sa halip na mano-manong i-edit ang `mcp.json`. Nakukuha ng mga bagong session ang pagbabago; ipadala ang `/reload` sa session na tumatakbo na. |
| 🐱 **Wellness at pomodoro** | Hindi malusog ang sobrang vibe coding. May built-in na pomodoro timer na may kasamang pusa at mga paalala sa pagtulog para manatili kang balanse. |
| 📤 **Ibahagi at i-export** | I-download ang session bilang JSONL, o magbahagi ng static snapshot bilang secret na GitHub Gist na may `pi.dev` preview link. Kumopya ng link sa alinmang iisang mensahe. |
| 🔔 **Mga notification** | Tunog at notification kapag handa na ang tugon, na may mapagpipiliang chime — manatiling updated kahit nasa ibang tab ang pi-web. Sa HTTPS, makakatanggap ka rin ng push notification. |
| 🌍 **Remote access** | Abutin ang pi-web mula sa anumang device sa iyong tailnet sa pamamagitan ng Tailscale HTTPS, na protektado ng token. Ang `/remote` sa pi ay nagpapakita ng QR code na maaaring i-scan. |
| 🖥️ **Paglipat sa terminal** | Kopyahin ang command na `pi --session` para ituloy ang session sa terminal. Ang terminal pi sa parehong session ay nagpapakita ng live na pag-stream ng sagot ng pi-web, at kinukuha ng `/refresh` ang mga mensaheng isinulat mula sa browser. |
| ⬆️ **Mga update sa loob ng app** | Tingnan kung may bagong bersyon, at mag-update at mag-restart mula sa session menu (desktop). |
| ⌨️ **Mga keyboard shortcut** | Vim-style na navigation, mabibilis na aksyon — [buong sanggunian →](keyboard-shortcuts.md) |
| 🤖 **Personal assistant** | Gawing sarili mong AI assistant ang pi-web na nakatira sa iyong computer — parang OpenClaw o Hermes. [I-set up ito →](personal-assistant.md) |
| 🗣️ **Kausapin ang pi-web** | Mula sa isang pi session, sabihin ang “add a schedule at 2am Singapore time to …”, “rename this session”, “start a session in ~/blog and ask it to …”, “write this in the notes” o “switch to dark mode” — `/skill:pi-web`. |

---

## Mabilisang nabigasyon

| Kung hinahanap mo ang… | Basahin |
|---|---|
| Paano i-install, i-configure, at gamitin ang pi-web | [install.md](install.md) |
| Paggamit ng pi-web bilang personal assistant | [personal-assistant.md](personal-assistant.md) |
| Sanggunian ng mga keyboard shortcut | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Bakit may pi-web | [why.md](why.md) |
| Ano ang mga susunod na darating | [roadmap.md](roadmap.md) |
| May problema sa pag-install? Ipaayos sa iyong LLM — i-paste sa kanila ang link ng llm-debug.md | [llm-debug.md](llm-debug.md) |

---

## Mga Screenshot

| Desktop | Mobile |
|---|---|
| ![Desktop](../assets/pi-web-desktop-screenshot.png) | ![Mobile](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Sponsor

Binuo ang pi-web nang may pagmamahal at maraming puyatan. Sariling bulsa ko ang ipinambabayad sa mga coding plan (Claude Code, OpenCode, atbp.) para patuloy na umusad ang proyektong ito. Kung nakatulong sa iyo ang pi-web, napakalaking bagay sa akin ng iyong suporta.

**Mga paraan para makatulong:**

- 💰 **[Mag-sponsor sa GitHub](https://github.com/sponsors/setkyar)** — tulungang sagutin ang mga tool na nagpapaging-posible nito
- ☕ **[Ilibre mo ako ng kape](https://buymeacoffee.com/setkyar)** — malaking tulong ang bawat kaunti
- ⭐ **I-star ang repo** — wala itong bayad at tinutulungan ang mas maraming tao na matuklasan ang pi-web
- 📢 **Ibahagi sa mga kaibigan at pamilya** — kung may kilala kang magugustuhan ang pi-web, ipadala ito sa kanila

Hindi makapag-sponsor? Walang problema — malayo na ang nararating ng isang star at isang share. Salamat sa pagpunta rito. 🙏

---

Maligayang coding! 🚀
