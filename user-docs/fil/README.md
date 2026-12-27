# Maligayang Pagdating sa pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · **Filipino** · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Iniisip mo bang subukan ang pi-web? Sige lang — mapapamahal ka rito.**

Ang pi-web ay isang magandang web UI at PWA para sa [pi](https://pi.dev) — ang open-source na AI coding agent. Gamit ito, maaari mong i-browse, basahin, at ipagpatuloy ang iyong mga pi session mula sa anumang browser, sa anumang device, na may pinag-isipang mga feature sa bawat hakbang.

**Ang pi-web ay ginawa para sa dalawang uri ng tao:**

- 🧑‍💻 **Para sa mga developer** — na sa terminal na halos nakatira pero gustong ipagpatuloy ang mga session mula sa mobile, ilipat sa isang remote server, o subaybayan ang matatagal na gawain mula sa kahit saan.
- ✨ **Para sa mga hindi developer** — na ang gusto lang ay isang magandang AI app na gumagana. Buksan, mag-type, mag-vibe. Walang terminal, walang SSH, walang kalituhan. Tulad ng mga pinaka-user-friendly na AI tool, pero may pagpipilian ng model at kalayaan ng open-source.

---

## Bakit pi-web?

Tuloy-tuloy na ang daloy ng trabaho mo kasama ang pi sa iyong terminal. Pinananatili ng pi-web ang momentum na iyon kapag umalis ka sa iyong mesa:

- **Magpatuloy mula sa kahit saan** — ipagpatuloy ang isang session mula sa iyong telepono, tablet, o ibang computer. Walang SSH, walang Termius — buksan lang ang iyong browser.
- **Workspace para sa maraming session** — magsimula ng trabaho sa isang session habang pinapanood ang pag-stream ng isa pa. Mag-browse ayon sa project, maghanap ayon sa pangalan, at mabilis na hanapin ang kailangan mo.
- **Open-source na pundasyon** — ang pi ay ganap na open source at hindi nakatali sa anumang provider. Hindi ka nakakulong sa iisang model o vendor. Open source din ang pi-web.
- **Ligtas na remote access** — may built-in na token auth kaya maaari mo itong i-expose sa iyong LAN o Tailscale nang walang alalahanin.
- **Itago ang iyong mga session** — i-download ang anumang session bilang JSONL.

> Gusto mo bang malaman ang kuwento sa likod nito? [Basahin kung bakit namin ito ginawa →](why.md)

---

## pi-web bilang iyong personal na AI workspace 🏠

Ang pi-web ay isang PWA (Progressive Web App), kaya maaari mo itong **i-install na parang native app** sa iyong desktop, laptop, telepono, o tablet — hindi kailangan ng app store. Sa desktop, nagbubukas ito sa sarili nitong window na walang browser chrome, kaya mukha at pakiramdam itong tunay na desktop application.

Ituring mo itong **sarili mong Claude Cowork** — isang personal na AI workspace na nasa iyong machine — maliban sa open source ito at hindi nakatali sa anumang model:

- **Sa iyo ang buong stack.** Pumili ng anumang model, magpalit kahit kailan mo gusto. Magpatakbo ng lokal na model at hindi kailanman aalis ang iyong data sa iyong machine.
- **Magagamit ito ng mga hindi teknikal.** I-set up ang pi-web sa kanilang machine, ipakita kung paano gamitin nang isang beses, at ayos na sila. Ang iyong mga magulang, partner, at mga kaibigang hindi techie — walang terminal, walang SSH, isang pamilyar na chat interface lang.
- **Isang setup, maraming user.** I-install ito sa iyong desktop at i-share ang iyong screen, o i-expose ito sa iyong home network at hayaang buksan ito ng mga kapamilya sa sarili nilang mga device.

Gusto mo ng higit pa sa coding? Gawin itong nakalaang [personal assistant](personal-assistant.md) na nakakakilala sa iyo at nasa iyong machine — parang sarili mong OpenClaw o Hermes.

> 💡 **Pro tip:** I-install ang pi-web bilang PWA mula sa Chrome/Edge (i-click ang install icon sa address bar) o Safari (Share → Add to Dock). Halos hindi na ito maiiba sa isang native app.

---

## Ano ang magagawa mo sa pi-web

| | |
|---|---|
| 📱 **PWA** | I-install ang pi-web bilang Progressive Web App sa desktop, telepono, o tablet para sa native na pakiramdam. |
| 🔄 **Ipagpatuloy ang mga session** | Ituloy ang anumang usapan kung saan ka huminto — teksto, mga larawan, pagpapalit ng model at thinking level, lahat mula sa browser. |
| 🆕 **Magsimula ng mga bagong session** | Gumawa ng mga bagong session para sa anumang project path, diretso mula sa web UI. |
| 📡 **Live streaming** | Panoorin ang pag-stream ng mga sagot ng pi nang real time na may latency na ilang ms lang. Pinananatili ka ng follow mode sa pinakabago. |
| 🎯 **Gabayan at i-queue** | Magpadala ng follow-up habang nagtatrabaho pa ang pi para gabayan ang kasalukuyang sagot, o i-queue ang mga mensahe (na may mga larawan) para ipadala kapag tapos na ito. Nakatago sa server ang mga naka-queue na mensahe, kaya maipapadala pa rin ang mga ito kahit isara mo ang browser. |
| ⚡ **Slash command at @mentions** | I-type ang `/` para pumili ng prompt template o skill, o `@` para i-autocomplete ang isang file o folder mula sa project. Pinaiikli ng `/compact` ang context; magdagdag ng mga tagubilin pagkatapos nito para sabihin kung ano ang dapat manatili sa buod. |
| ❓ **Mga question card** | Kapag nagtanong ang pi ng multiple-choice, sagutin ito sa pag-click ng isang opsyon. |
| 🌲 **Tree view** | I-navigate ang native message tree ng pi sa Outline tab — tingnan ang buong istruktura ng usapan, tumalon sa anumang branch, i-filter ito, at lagyan ng label ang mga entry na gusto mong mahanap muli. |
| 🔀 **Fork at clone** | Mag-fork ng session mula sa anumang mensahe para tuklasin ang ibang direksyon nang hindi nawawala ang iyong puwesto, o i-clone ang buong session. |
| 🔍 **Mag-browse at maghanap** | Mag-browse ng mga session ayon sa project sa sidebar, maghanap ayon sa pangalan, o tumalon gamit ang `⌘K` — ang buong kasaysayan ng iyong mga session sa isang tingin. Piliin kung aling mga project ang lalabas mula sa Manage Projects. |
| 🗄️ **Palitan ang pangalan, i-archive at burahin** | Palitan ang pangalan ng session, at i-archive o burahin ang isang session o buong project, mula sa sidebar. Nananatili sa seksyong Archive ang mga naka-archive na session hanggang ibalik mo ang mga ito. |
| 🏷️ **Mga awtomatikong pamagat** | Kusang pinapangalanan ng mga session ang sarili nila. Naka-on bilang default gamit ang libreng built-in na heuristic; pumili ng model sa Settings para sa mas matatalinong pamagat. |
| 🌿 **Git integration** | Tingnan at palitan ang pangalan ng kasalukuyang branch, at hilingin sa pi na mag-commit at push, magbukas ng draft PR, o i-merge ito — diretso mula sa session viewer. |
| 🧾 **Pagsusuri ng diff** | Buksan ang uncommitted na diff ng working tree (split o unified), mag-iwan ng mga komento sa mga linya, at ipadala ang review sa pi. |
| 📦 **Artifacts** | Ang mga file na isinulat ng pi at malalaking code block, naipon sa isang tab sa sidebar para basahin, kopyahin, o i-download. May preview ang HTML, SVG, at Markdown. |
| 📝 **Scratchpad** | Magtala ng mga note, todo, o mabibilis na ideya katabi ng iyong mga session nang hindi lumilipat ng app. |
| 💬 **Mga anotasyon** | I-highlight at magkomento sa anumang bahagi ng isang session o artifact, pagkatapos ay ipadala ang iyong mga note sa pi — mainam para sa code review, feedback, o pag-bookmark ng mahahalagang sandali. |
| 🗨️ **Mga btw chat** | Magbukas ng lumulutang na side chat para sa mabilis na tanong nang hindi naaabala ang session na kinaroroonan mo. |
| 📊 **Paggamit at context** | Tingnan mula sa composer kung gaano na kapuno ang context window, at mula sa session menu ang token, gastos, at breakdown ng session ayon sa model. I-click ang context ring at piliin ang **Compact context** para ibuod ang mga lumang mensahe at magbakante ng espasyo; kusa rin itong ginagawa ng pi kapag halos puno na ang context. |
| 🗓️ **Mga iskedyul** | Magpatakbo ng prompt ayon sa timer — kada oras, araw-araw, tuwing weekday, lingguhan, o gamit ang cron expression — mula sa pahinang `/schedules`. Bawat takbo ay nagsisimula ng bagong session. |
| 🎨 **Mga tema at pag-customize** | Dark, Light, Nord, Dracula, Christmas 2026, New Year 2027, o sarili mong mga tema: magdagdag ng kahit ilan mula sa Settings, sa paglalagay ng CSS file sa isang folder, o sa paghiling sa pi na gumawa nito. Piliin ang mga font para sa interface, content, at code pati ang laki ng mga ito, at itakda kung ipapakita bilang default ang thinking at mga tool call — gawing *sa iyo* ang dating ng pi-web. |
| 🎉 **Mga pana-panahong pagbati** | Isang maikling pagbati sa Bagong Taon, ipinapakita nang isang beses at nawawala pagkalipas ng ilang segundo. I-off ito sa Settings → Appearance. |
| 🌐 **Maraming wika** | 14 na built-in na wika (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Magdagdag ng sarili mong wika mula sa Settings. |
| 🔌 **Mga MCP server** | Magdagdag, mag-edit, mag-disable, o mag-alis ng iyong mga global MCP server mula sa Settings sa halip na mano-manong i-edit ang `mcp.json`. Kukunin ng mga bagong session ang pagbabago; ipadala ang `/reload` sa session na tumatakbo na. |
| 🐱 **Wellness at pomodoro** | Hindi malusog ang sobrang vibe coding. May built-in na pomodoro timer na may kasamang pusa at mga paalala sa pagtulog para mapanatili kang balanse. |
| 📤 **Export** | Mag-download ng session bilang JSONL. Kumopya ng link sa anumang partikular na mensahe. |
| 🔔 **Mga notification** | Isang tunog at notification kapag handa na ang sagot, na may mapagpipiliang chime — manatiling updated kahit nasa ibang tab ang pi-web. Sa HTTPS, makakatanggap ka rin ng mga push notification. |
| 🌍 **Remote access** | Abutin ang pi-web mula sa anumang device sa iyong tailnet sa pamamagitan ng Tailscale HTTPS, protektado ng token. Nagpapakita ang `/remote` sa pi ng QR code na ii-scan. |
| 🗄️ **Maraming machine** | Gamitin ang mga pi session sa iba mo pang machine mula sa iisang pi-web, lahat sa iisang sidebar o isang machine sa bawat pagkakataon. [I-set up ito →](install.md#use-your-other-machines) |
| 🖥️ **Paglipat sa terminal** | Kopyahin ang command na `pi --session` para ipagpatuloy ang isang session sa terminal. Ang terminal pi na nasa parehong session ay live na nagpapakita ng pag-stream ng sagot ng pi-web, at kinukuha ng `/refresh` ang mga mensaheng isinulat mula sa browser. |
| ⬆️ **Mga in-app update** | Tingnan kung may bagong bersyon at mag-update at mag-restart mula sa session menu (desktop), o i-update ang pi-web sa [lahat ng iyong machine](install.md#update-pi-web-on-your-machines) nang sabay-sabay. |
| ⌨️ **Mga keyboard shortcut** | Vim-style na navigation at mabibilis na aksyon — [kumpletong sanggunian →](keyboard-shortcuts.md) |
| 🤖 **Personal assistant** | Gawing sarili mong AI assistant ang pi-web na nasa iyong computer — tulad ng OpenClaw o Hermes. [I-set up ito →](personal-assistant.md) |
| 🗣️ **Kausapin ang pi-web** | Mula sa isang pi session, sabihin ang “magdagdag ng iskedyul nang 2am oras ng Singapore para …”, “palitan ang pangalan ng session na ito”, “magsimula ng session sa ~/blog at hilingin dito na …”, “isulat ito sa mga note” o “lumipat sa dark mode” — `/skill:pi-web`. |

---

## Mabilis na navigation

| Kung ang hanap mo ay… | Basahin ang |
|---|---|
| Paano i-install, i-configure, at gamitin ang pi-web | [install.md](install.md) |
| Paggamit ng pi-web bilang personal assistant | [personal-assistant.md](personal-assistant.md) |
| Sanggunian ng mga keyboard shortcut | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Bakit umiiral ang pi-web | [why.md](why.md) |
| Ano ang mga susunod na darating | [roadmap.md](roadmap.md) |
| Nahihirapan sa pag-install? Ipaayos sa iyong LLM — i-paste sa kanila ang link ng llm-debug.md | [llm-debug.md](llm-debug.md) |

---

## Mga screenshot

| Desktop | Mobile |
|---|---|
| ![Desktop](../assets/pi-web-desktop-screenshot.png) | ![Mobile](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Sponsor

Ang pi-web ay binuo nang may pagmamahal at maraming gabing puyat. Sariling bulsa ko ang pinanggagalingan ng bayad sa mga coding plan (Claude Code, OpenCode, atbp.) para patuloy na umusad ang proyektong ito. Kung naging kapaki-pakinabang sa iyo ang pi-web, napakalaking bagay ng iyong suporta.

**Mga paraan para makatulong:**

- 💰 **[Mag-sponsor sa GitHub](https://github.com/sponsors/setkyar)** — tumulong sa gastos ng mga tool na nagpapaging posible nito
- ☕ **[Ilibre mo ako ng kape](https://buymeacoffee.com/setkyar)** — malaking tulong ang bawat kaunti
- ⭐ **I-star ang repo** — wala itong bayad at nakakatulong para mas maraming tao ang makatuklas sa pi-web
- 📢 **Ibahagi sa mga kaibigan at pamilya** — kung may kilala kang magugustuhan ang pi-web, ipadala ito sa kanila

Hindi makapag-sponsor? Walang problema — malaki na ang nagagawa ng isang star at share. Salamat sa pagpunta rito. 🙏

---

Happy coding! 🚀
