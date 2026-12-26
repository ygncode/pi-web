# Maligayang pagdating sa pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · **Filipino** · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Iniisip mo bang subukan ang pi-web? Sige na — mai-in love ka rito.**

Ang pi-web ay isang magandang web UI at PWA para sa [pi](https://pi.dev) — ang open-source na AI coding agent. Hinahayaan ka nitong mag-browse, magbasa, at magpatuloy ng iyong mga pi session mula sa anumang browser, sa anumang device, na may mga pinag-isipang feature sa bawat hakbang.

**Ginawa ang pi-web para sa dalawang uri ng tao:**

- 🧑‍💻 **Para sa mga developer** — na babad sa terminal pero gustong magpatuloy ng mga session mula sa mobile, maglipat ng trabaho sa remote server, o magbantay ng matatagal na task mula saanman.
- ✨ **Para sa mga hindi developer** — na gusto lang ng magandang AI app na gumagana. Buksan, mag-type, mag-vibe. Walang terminal, walang SSH, walang kalituhan. Parang ang mga pinakamadaling gamiting AI tool, pero may kalayaang pumili ng model at kalayaan ng open source.

---

## Bakit pi-web?

Tuloy-tuloy na ang daloy ng trabaho mo sa pi sa iyong terminal. Pinananatili ng pi-web ang momentum na iyon kapag umalis ka sa iyong mesa:

- **Magpatuloy mula saanman** — ituloy ang isang session mula sa iyong telepono, tablet, o ibang computer. Walang SSH, walang Termius — buksan lang ang iyong browser.
- **Workspace na maraming session** — magsimula ng trabaho sa isang session habang pinapanood ang pag-stream ng iba. Mag-browse ayon sa proyekto, maghanap ayon sa pangalan, at mabilis na hanapin ang kailangan mo.
- **Pundasyong open source** — ganap na open source ang pi at hindi nakatali sa anumang provider. Hindi ka nakakulong sa iisang model o vendor. Open source din ang pi-web.
- **Ligtas na remote access** — may built-in na token auth kaya mailalantad mo ito sa iyong LAN o Tailscale nang walang pag-aalala.
- **Itago ang iyong mga session** — i-download ang anumang session bilang JSONL.

> Gusto mo bang malaman ang kuwento sa likod nito? [Basahin kung bakit namin ito ginawa →](why.md)

---

## pi-web bilang iyong personal na AI workspace 🏠

Ang pi-web ay isang PWA (Progressive Web App), kaya maaari mo itong **i-install na parang native app** sa iyong desktop, laptop, telepono, o tablet — hindi kailangan ng app store. Sa desktop, bumubukas ito sa sarili nitong window nang walang mga kontrol ng browser, kaya mukha at pakiramdam itong tunay na desktop application.

Isipin mo ito bilang **sarili mong Claude Cowork** — isang personal na AI workspace na nakatira sa iyong machine — pero open source ito at hindi nakatali sa anumang model:

- **Pag-aari mo ang buong stack.** Pumili ng anumang model, magpalit kahit kailan mo gusto. Magpatakbo ng lokal na model at hindi kailanman aalis ang data mo sa iyong machine.
- **Magagamit ito ng mga hindi teknikal na tao.** I-set up ang pi-web sa kanilang machine, ipakita nang isang beses kung paano ito gamitin, at handa na sila. Ang iyong mga magulang, partner, mga kaibigang hindi techie — walang terminal, walang SSH, isang pamilyar na chat interface lang.
- **Isang setup, maraming user.** I-install ito sa iyong desktop at ibahagi ang iyong screen, o ilantad ito sa iyong home network at hayaang buksan ito ng mga kapamilya sa sarili nilang mga device.

Gusto mo ba ng higit pa sa coding? Gawin itong isang nakalaang [personal na assistant](personal-assistant.md) na nakakakilala sa iyo at nakatira sa iyong machine — parang sarili mong OpenClaw o Hermes.

> 💡 **Pro tip:** I-install ang pi-web bilang PWA mula sa Chrome/Edge (i-click ang icon ng pag-install sa address bar) o Safari (Share → Add to Dock). Hindi mo na ito maiiba sa isang native app.

---

## Ano ang magagawa mo sa pi-web

| | |
|---|---|
| 📱 **PWA** | I-install ang pi-web bilang Progressive Web App sa desktop, telepono, o tablet para sa pakiramdam na native. |
| 🔄 **Ituloy ang mga session** | Ipagpatuloy ang anumang usapan kung saan ka mismo huminto — text, mga larawan, pagpapalit ng model at thinking level, lahat mula sa browser. |
| 🆕 **Magsimula ng mga bagong session** | Gumawa ng mga bagong session para sa anumang path ng proyekto, diretso mula sa web UI. |
| 📡 **Live streaming** | Panoorin ang pag-stream ng mga sagot ng pi nang real time na may ~ms na latency. Pinananatili ka ng follow mode sa pinakabago. |
| 🎯 **Gabayan at i-queue** | Magpadala ng follow-up habang gumagana pa ang pi para gabayan ang kasalukuyang sagot, o mag-queue ng mga mensahe (may kasamang mga larawan) na ipapadala kapag natapos ito. Nakatago sa server ang mga naka-queue na mensahe, kaya maipapadala pa rin ang mga ito kahit isara mo ang browser. |
| ⚡ **Mga slash command at @mention** | I-type ang `/` para pumili ng prompt template o skill, o ang `@` para mag-autocomplete ng file o folder mula sa proyekto. Kino-compact ng `/compact` ang context; magdagdag ng mga tagubilin pagkatapos nito para sabihin kung ano ang dapat panatilihin ng buod. |
| ❓ **Mga question card** | Kapag nagtanong ang pi ng multiple-choice na tanong, sagutin ito sa pag-click ng isang opsyon. |
| 🌲 **Tree view** | I-navigate ang native na message tree ng pi sa Outline tab — tingnan ang buong istruktura ng usapan, tumalon sa anumang branch, i-filter ito, at lagyan ng label ang mga entry na gusto mong mahanap muli. |
| 🔀 **Fork at clone** | Mag-fork ng session mula sa anumang mensahe para tuklasin ang ibang direksyon nang hindi nawawala ang iyong puwesto, o i-clone ang buong session. |
| 🔍 **Mag-browse at maghanap** | Mag-browse ng mga session ayon sa proyekto sa sidebar, maghanap ayon sa pangalan, o tumalon gamit ang `⌘K` — ang buong kasaysayan ng iyong mga session sa isang sulyap. Piliin kung aling mga proyekto ang lalabas mula sa Manage Projects. |
| 🗄️ **Palitan ang pangalan, i-archive at burahin** | Palitan ang pangalan ng isang session, at i-archive o burahin ang isang session o buong proyekto, mula sa sidebar. Mananatili ang mga naka-archive na session sa seksyong Archive hanggang sa i-restore mo ang mga ito. |
| 🏷️ **Mga awtomatikong pamagat** | Pinapangalanan ng mga session ang kanilang sarili. Naka-on bilang default gamit ang libreng built-in na heuristic; pumili ng model sa Settings para sa mas matatalinong pamagat. |
| 🌿 **Git integration** | Tingnan at palitan ang pangalan ng kasalukuyang branch, at ipagawa sa pi ang pag-commit at push, pagbukas ng draft PR, o pag-merge nito — mula mismo sa session viewer. |
| 🧾 **Pag-review ng diff** | Buksan ang hindi pa naka-commit na diff ng working tree (split o unified), mag-iwan ng mga komento sa mga linya, at ipadala ang review sa pi. |
| 📦 **Mga artifact** | Mga file na isinulat ng pi at mas malalaking code block, na tinipon sa isang sidebar tab para basahin, kopyahin, o i-download. May preview ang HTML, SVG, at Markdown. |
| 📝 **Scratchpad** | Magsulat ng mga tala, todo, o mabilisang ideya katabi ng iyong mga session nang hindi nagpapalit ng app. |
| 💬 **Mga anotasyon** | Mag-highlight at magkomento sa anumang bahagi ng session o artifact, pagkatapos ay ipadala ang iyong mga tala sa pi — mainam para sa code review, feedback, o pag-bookmark ng mahahalagang sandali. |
| 🗨️ **Mga btw chat** | Magbukas ng lumulutang na side chat para sa mabilisang tanong nang hindi naaabala ang kasalukuyan mong session. |
| 📊 **Paggamit at context** | Tingnan kung gaano na kapuno ang context window mula sa composer, at ang breakdown ng token, gastos, at bawat model ng session mula sa menu ng session. I-click ang context ring at piliin ang **Compact context** para ibuod ang mga mas lumang mensahe at magbakante ng espasyo; kusa rin itong ginagawa ng pi kapag halos puno na ang context. |
| 🗓️ **Mga iskedyul** | Magpatakbo ng prompt ayon sa timer — oras-oras, araw-araw, tuwing weekday, linggo-linggo, o gamit ang cron expression — mula sa page na `/schedules`. Nagsisimula ng bagong session ang bawat pagtakbo. |
| 🎨 **Mga tema at pag-customize** | Dark, Light, Nord, Dracula, Christmas 2026, New Year 2027, o sarili mong mga tema: magdagdag ng kahit ilan mula sa Settings, sa paglalagay ng CSS file sa isang folder, o sa pagpapagawa nito sa pi. Piliin ang mga font ng interface, content, at code at ang laki ng mga ito, at itakda kung ipapakita bilang default ang thinking at mga tool call — gawing *iyong-iyo* ang pi-web. |
| 🎉 **Mga pana-panahong pagbati** | Isang maikling pagbati sa Bagong Taon, ipinapakita nang isang beses at nawawala sa loob ng ilang segundo. I-off ito sa Settings → Appearance. |
| 🌐 **Maraming wika** | 14 na built-in na wika (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Magdagdag ng sarili mong custom na wika mula sa Settings. |
| 🔌 **Mga MCP server** | Magdagdag, mag-edit, mag-disable, o mag-alis ng iyong mga global MCP server mula sa Settings sa halip na mano-manong i-edit ang `mcp.json`. Makukuha ng mga bagong session ang pagbabago; ipadala ang `/reload` sa session na tumatakbo na. |
| 🐱 **Wellness at pomodoro** | Hindi malusog ang sobrang vibe coding. May built-in na pomodoro timer na may kasamang pusa at mga paalala sa pagtulog para manatili kang balanse. |
| 📤 **Export** | I-download ang isang session bilang JSONL. Kopyahin ang link sa anumang partikular na mensahe. |
| 🔔 **Mga notification** | Isang tunog at notification kapag handa na ang sagot, na may mapagpipiliang mga chime — manatiling may alam kahit nasa ibang tab ang pi-web. Sa HTTPS, makakatanggap ka rin ng mga push notification. |
| 🌍 **Remote access** | I-access ang pi-web mula sa anumang device sa iyong tailnet sa pamamagitan ng Tailscale HTTPS, na protektado ng token. Nagpapakita ang `/remote` sa pi ng QR code na ii-scan. |
| 🗄️ **Ilang machine** | Gamitin ang mga pi session sa iba mo pang machine mula sa iisang pi-web, lahat sa isang sidebar o isang machine sa bawat pagkakataon. [I-set up ito →](install.md#use-your-other-machines) |
| 🖥️ **Paglipat sa terminal** | Kopyahin ang command na `pi --session` para ituloy ang isang session sa terminal. Ipinapakita ng terminal pi na nasa parehong session ang live na pag-stream ng sagot ng pi-web, at kinukuha ng `/refresh` ang mga mensaheng isinulat mula sa browser. |
| ⬆️ **Mga in-app update** | Tingnan kung may bagong bersyon at mag-update at mag-restart mula sa menu ng session (desktop). |
| ⌨️ **Mga keyboard shortcut** | Vim-style na navigation, mabibilis na aksyon — [buong sanggunian →](keyboard-shortcuts.md) |
| 🤖 **Personal na assistant** | Gawing sarili mong AI assistant ang pi-web na nakatira sa iyong computer — parang OpenClaw o Hermes. [I-set up ito →](personal-assistant.md) |
| 🗣️ **Kausapin ang pi-web** | Mula sa isang pi session, sabihin ang “magdagdag ng iskedyul nang 2am oras ng Singapore para …”, “palitan ang pangalan ng session na ito”, “magsimula ng session sa ~/blog at ipagawa rito ang …”, “isulat ito sa mga tala” o “lumipat sa dark mode” — `/skill:pi-web`. |

---

## Mabilisang navigation

| Kung hinahanap mo ang… | Basahin |
|---|---|
| Paano i-install, i-configure, at gamitin ang pi-web | [install.md](install.md) |
| Paggamit ng pi-web bilang personal na assistant | [personal-assistant.md](personal-assistant.md) |
| Sanggunian ng mga keyboard shortcut | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Bakit may pi-web | [why.md](why.md) |
| Ano ang mga susunod na darating | [roadmap.md](roadmap.md) |
| May problema sa pag-install? Hayaang ayusin ito ng iyong LLM — i-paste sa kanila ang link ng llm-debug.md | [llm-debug.md](llm-debug.md) |

---

## Mga screenshot

| Desktop | Mobile |
|---|---|
| ![Desktop](../assets/pi-web-desktop-screenshot.png) | ![Mobile](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Mag-sponsor

Ginawa ang pi-web nang may pagmamahal at maraming gabing pagpupuyat. Galing sa sarili kong bulsa ang bayad sa mga coding plan (Claude Code, OpenCode, atbp.) para patuloy na umusad ang proyektong ito. Kung naging kapaki-pakinabang sa iyo ang pi-web, napakalaking bagay ng iyong suporta.

**Mga paraan para tumulong:**

- 💰 **[Mag-sponsor sa GitHub](https://github.com/sponsors/setkyar)** — tumulong sa gastos ng mga tool na nagpapaging-posible nito
- ☕ **[Ilibre mo ako ng kape](https://buymeacoffee.com/setkyar)** — malaking tulong ang bawat kaunti
- ⭐ **I-star ang repo** — wala itong gastos at nakakatulong para mas maraming tao ang makatuklas sa pi-web
- 📢 **Ibahagi sa mga kaibigan at pamilya** — kung may kilala kang magugustuhan ang pi-web, ipadala ito sa kanila

Hindi makapag-sponsor? Walang problema — malaki na ang naitutulong ng isang star at pagbabahagi. Salamat sa pagpunta rito. 🙏

---

Maligayang pag-code! 🚀
