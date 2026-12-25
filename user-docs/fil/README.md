# Maligayang pagdating sa pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · **Filipino** · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Iniisip mo bang subukan ang pi-web? Sige lang — mamahalin mo ito.**

Ang pi-web ay isang magandang web UI at PWA para sa [pi](https://pi.dev) — ang open-source na AI coding agent. Hinahayaan ka nitong mag-browse, magbasa, at magpatuloy ng iyong mga pi session mula sa anumang browser, sa anumang device, na may mga pinag-isipang feature sa bawat hakbang.

**Ginawa ang pi-web para sa dalawang uri ng tao:**

- 🧑‍💻 **Para sa mga developer** — na babad sa terminal pero gustong ipagpatuloy ang mga session mula sa mobile, ipasa ang gawain sa remote server, o bantayan ang mahahabang task mula saanman.
- ✨ **Para sa mga hindi developer** — na gusto lang ng magandang AI app na gumagana. Buksan, mag-type, mag-vibe. Walang terminal, walang SSH, walang kalituhan. Tulad ng mga pinakamadaling gamiting AI tool, pero may kalayaang pumili ng model at kalayaan ng open source.

---

## Bakit pi-web?

Tuloy-tuloy na ang daloy ng trabaho mo sa pi sa iyong terminal. Pinapanatili ng pi-web ang momentum na iyon kapag lumayo ka sa iyong mesa:

- **Magpatuloy mula saanman** — ituloy ang isang session mula sa iyong telepono, tablet, o ibang computer. Walang SSH, walang Termius — buksan lang ang iyong browser.
- **Workspace na maraming session** — magsimula ng gawain sa isang session habang pinapanood ang pag-stream ng iba. Mag-browse ayon sa proyekto, maghanap ayon sa pangalan, at mabilis na hanapin ang kailangan mo.
- **Pundasyong open source** — ganap na open source ang pi at hindi nakatali sa anumang provider. Hindi ka nakakulong sa iisang model o vendor. Open source din ang pi-web.
- **Ligtas na remote access** — may built-in na token auth para mailantad mo ito sa iyong LAN o Tailscale nang walang pag-aalala.
- **Itago ang iyong mga session** — i-download ang anumang session bilang JSONL.

> Gusto mo bang malaman ang kuwento sa likod nito? [Basahin kung bakit namin ito ginawa →](why.md)

---

## pi-web bilang iyong personal na AI workspace 🏠

Ang pi-web ay isang PWA (Progressive Web App), kaya maaari mo itong **i-install na parang native app** sa iyong desktop, laptop, telepono, o tablet — hindi kailangan ng app store. Sa desktop, bumubukas ito sa sarili nitong window nang walang mga kontrol ng browser, kaya ang itsura at pakiramdam nito ay parang tunay na desktop application.

Isipin mo ito bilang **sarili mong Claude Cowork** — isang personal na AI workspace na nasa iyong machine — pero open source ito at hindi nakatali sa anumang model:

- **Ikaw ang may-ari ng buong stack.** Pumili ng anumang model, lumipat kailan mo man gusto. Magpatakbo ng lokal na model at hindi kailanman lalabas ang data mo sa iyong machine.
- **Magagamit ito ng mga hindi teknikal na tao.** I-set up ang pi-web sa kanilang machine, ipakita nang isang beses kung paano ito gamitin, at ayos na sila. Ang iyong mga magulang, ang iyong partner, ang mga kaibigan mong hindi techie — walang terminal, walang SSH, isang pamilyar na chat interface lang.
- **Isang setup, maraming user.** I-install ito sa iyong desktop at ibahagi ang iyong screen, o ilantad ito sa iyong home network at hayaan ang mga kapamilya na buksan ito sa sarili nilang mga device.

Gusto mo ba ng higit pa sa coding? Gawin itong isang nakalaang [personal na assistant](personal-assistant.md) na kilala ka at nasa iyong machine — parang sarili mong OpenClaw o Hermes.

> 💡 **Pro tip:** I-install ang pi-web bilang PWA mula sa Chrome/Edge (i-click ang install icon sa address bar) o Safari (Share → Add to Dock). Hindi na ito maipagkakaiba sa isang native app.

---

## Ang mga magagawa mo sa pi-web

| | |
|---|---|
| 📱 **PWA** | I-install ang pi-web bilang Progressive Web App sa desktop, telepono, o tablet para sa pakiramdam na native. |
| 🔄 **Ipagpatuloy ang mga session** | Ituloy ang anumang usapan mula mismo sa kung saan ka huminto — text, mga larawan, pagpapalit ng model at thinking level, lahat mula sa browser. |
| 🆕 **Magsimula ng mga bagong session** | Gumawa ng mga bagong session para sa anumang path ng proyekto, diretso mula sa web UI. |
| 📡 **Live streaming** | Panoorin ang pag-stream ng mga sagot ng pi nang real time na may ~ms na latency. Pinananatili ka ng follow mode sa pinakabago. |
| 🎯 **Gabayan at i-queue** | Magpadala ng follow-up habang gumagana pa ang pi para gabayan ang kasalukuyang sagot, o mag-queue ng mga mensahe (na may mga larawan) na ipapadala kapag natapos ito. Nakatago sa server ang mga naka-queue na mensahe, kaya maipapadala pa rin ang mga ito kahit isara mo ang browser. |
| ⚡ **Mga slash command at @mention** | I-type ang `/` para pumili ng prompt template o skill, o `@` para i-autocomplete ang isang file o folder mula sa proyekto. Kino-compact ng `/compact` ang context; magdagdag ng mga tagubilin pagkatapos nito para sabihin kung ano ang dapat panatilihin ng buod. |
| ❓ **Mga question card** | Kapag nagtanong ang pi ng multiple-choice na tanong, sagutin ito sa pag-click ng isang opsyon. |
| 🌲 **Tree view** | I-navigate ang native na message tree ng pi sa Outline tab — tingnan ang buong istruktura ng usapan, tumalon sa anumang branch, i-filter ito, at lagyan ng label ang mga entry na gusto mong mahanap muli. |
| 🔀 **Fork at clone** | Mag-fork ng session mula sa anumang mensahe para tuklasin ang ibang direksyon nang hindi nawawala ang iyong puwesto, o i-clone ang buong session. |
| 🔍 **Mag-browse at maghanap** | Mag-browse ng mga session ayon sa proyekto sa sidebar, maghanap ayon sa pangalan, o tumalon gamit ang `⌘K` — ang buong history ng iyong mga session sa isang tingin. Piliin kung aling mga proyekto ang lalabas mula sa Manage Projects. |
| 🗄️ **Palitan ang pangalan, i-archive at i-delete** | Palitan ang pangalan ng isang session, at i-archive o i-delete ang isang session o buong proyekto, mula sa sidebar. Nananatili ang mga naka-archive na session sa seksyong Archive hanggang i-restore mo ang mga ito. |
| 🏷️ **Mga awtomatikong pamagat** | Pinapangalanan ng mga session ang sarili nila. Naka-on bilang default gamit ang libreng built-in na heuristic; pumili ng model sa Settings para sa mas matatalinong pamagat. |
| 🌿 **Git integration** | Tingnan at palitan ang pangalan ng kasalukuyang branch, at hilingin sa pi na mag-commit at push, magbukas ng draft PR, o i-merge ito — mula mismo sa session viewer. |
| 🧾 **Diff review** | Buksan ang diff ng mga hindi pa naka-commit na pagbabago sa working tree (split o unified), mag-iwan ng mga komento sa mga linya, at ipadala ang review sa pi. |
| 📦 **Mga artifact** | Mga file na isinulat ng pi at mas malalaking code block, tinipon sa isang sidebar tab para basahin, kopyahin, o i-download. May preview ang HTML, SVG, at Markdown. |
| 📝 **Scratchpad** | Magsulat ng mga tala, todo, o mabilisang ideya katabi ng iyong mga session nang hindi lumilipat ng app. |
| 💬 **Mga annotation** | Mag-highlight at magkomento sa anumang bahagi ng isang session o artifact, pagkatapos ay ipadala ang iyong mga tala sa pi — mainam para sa code review, feedback, o pag-bookmark ng mahahalagang sandali. |
| 🗨️ **Mga btw chat** | Magbukas ng lumulutang na side chat para sa mabilis na tanong nang hindi naaabala ang session na kinaroroonan mo. |
| 📊 **Paggamit at context** | Tingnan kung gaano na kapuno ang context window mula sa composer, at ang token, gastos, at breakdown bawat model ng session mula sa session menu. I-click ang context ring at piliin ang **Compact context** para ibuod ang mga lumang mensahe at magbakante ng espasyo; kusa rin itong ginagawa ng pi kapag halos puno na ang context. |
| 🗓️ **Mga iskedyul** | Magpatakbo ng prompt ayon sa timer — bawat oras, araw-araw, tuwing weekday, lingguhan, o gamit ang cron expression — mula sa pahinang `/schedules`. Nagsisimula ng bagong session ang bawat pagtakbo. |
| 🎨 **Mga theme at pag-customize** | Dark, Light, Nord, Dracula, Christmas 2026, New Year 2027, o mga sarili mong theme: magdagdag ng kahit ilan mula sa Settings, sa paglalagay ng CSS file sa isang folder, o sa paghiling sa pi na gumawa nito. Piliin ang mga font ng interface, content, at code at ang mga laki nito, at itakda kung ipapakita ang thinking at mga tool call bilang default — gawing tunay na *iyo* ang pi-web. |
| 🎉 **Mga pana-panahong pagbati** | Isang maikling pagbati sa Bagong Taon, ipinapakita nang isang beses at nawawala sa loob ng ilang segundo. I-off ito sa Settings → Appearance. |
| 🌐 **Maraming wika** | 14 na built-in na wika (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Magdagdag ng sarili mong custom na wika mula sa Settings. |
| 🔌 **Mga MCP server** | Magdagdag, mag-edit, mag-disable, o mag-alis ng iyong mga global MCP server mula sa Settings sa halip na mano-manong i-edit ang `mcp.json`. Makukuha ng mga bagong session ang pagbabago; ipadala ang `/reload` sa session na tumatakbo na. |
| 🐱 **Wellness at pomodoro** | Hindi malusog ang sobrang vibe coding. May built-in na pomodoro timer na may kasamang pusa at mga paalala sa pagtulog para mapanatili kang balanse. |
| 📤 **Export** | Mag-download ng session bilang JSONL. Kumopya ng link sa anumang indibidwal na mensahe. |
| 🔔 **Mga notification** | Isang tunog at notification kapag handa na ang sagot, na may mapagpipiliang mga chime — manatiling may alam kahit nasa ibang tab ang pi-web. Sa HTTPS, makakakuha ka rin ng mga push notification. |
| 🌍 **Remote access** | I-access ang pi-web mula sa anumang device sa iyong tailnet sa pamamagitan ng Tailscale HTTPS, na protektado ng token. Nagpapakita ang `/remote` sa pi ng QR code na maaaring i-scan. |
| 🗄️ **Maraming machine** | Gamitin ang mga pi session sa iba mo pang machine mula sa iisang pi-web, at magpalipat-lipat sa mga ito mula sa header. [I-set up ito →](install.md#use-your-other-machines) |
| 🖥️ **Paglipat sa terminal** | Kopyahin ang command na `pi --session` para ipagpatuloy ang isang session sa terminal. Ipinapakita ng terminal pi na nasa parehong session ang live na pag-stream ng sagot ng pi-web, at kinukuha ng `/refresh` ang mga mensaheng isinulat mula sa browser. |
| ⬆️ **Mga in-app update** | Tingnan kung may bagong bersyon at mag-update at mag-restart mula sa session menu (desktop). |
| ⌨️ **Mga keyboard shortcut** | Vim-style na navigation, mabilisang aksyon — [buong reference →](keyboard-shortcuts.md) |
| 🤖 **Personal na assistant** | Gawing sarili mong AI assistant na nasa iyong computer ang pi-web — tulad ng OpenClaw o Hermes. [I-set up ito →](personal-assistant.md) |
| 🗣️ **Kausapin ang pi-web** | Mula sa isang pi session, sabihin ang “magdagdag ng iskedyul sa 2am oras ng Singapore para …”, “palitan ang pangalan ng session na ito”, “magsimula ng session sa ~/blog at hilingin ditong …”, “isulat ito sa mga tala” o “lumipat sa dark mode” — `/skill:pi-web`. |

---

## Mabilis na navigation

| Kung hinahanap mo ang… | Basahin |
|---|---|
| Paano i-install, i-configure, at gamitin ang pi-web | [install.md](install.md) |
| Paggamit ng pi-web bilang personal na assistant | [personal-assistant.md](personal-assistant.md) |
| Reference ng mga keyboard shortcut | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Bakit may pi-web | [why.md](why.md) |
| Ano ang susunod na darating | [roadmap.md](roadmap.md) |
| May problema sa pag-install? Hayaang ayusin ito ng iyong LLM — i-paste sa kanila ang link ng llm-debug.md | [llm-debug.md](llm-debug.md) |

---

## Mga screenshot

| Desktop | Mobile |
|---|---|
| ![Desktop](../assets/pi-web-desktop-screenshot.png) | ![Mobile](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Mag-sponsor

Ginawa ang pi-web nang may pagmamahal at maraming gabing puyat. Sarili kong pera ang ibinabayad ko sa mga coding plan (Claude Code, OpenCode, atbp.) para patuloy na umusad ang proyektong ito. Kung naging kapaki-pakinabang sa iyo ang pi-web, napakalaking bagay ng iyong suporta.

**Mga paraan para tumulong:**

- 💰 **[Mag-sponsor sa GitHub](https://github.com/sponsors/setkyar)** — tumulong na tustusan ang mga tool na nagpapaging-posible nito
- ☕ **[Ilibre mo ako ng kape](https://buymeacoffee.com/setkyar)** — nakakatulong ang bawat kaunting halaga
- ⭐ **I-star ang repo** — wala itong gastos at nakakatulong na mas maraming tao ang makatuklas ng pi-web
- 📢 **Ibahagi sa mga kaibigan at pamilya** — kung may kilala kang magugustuhan ang pi-web, ipadala ito sa kanila

Hindi makapag-sponsor? Walang problema — malaking tulong na ang isang star at isang share. Salamat sa pagpunta rito. 🙏

---

Maligayang pag-code! 🚀
