# Maligayang pagdating sa pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · **Filipino** · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Iniisip mong subukan ang pi-web? Sige lang — siguradong magugustuhan mo ito.**

Ang pi-web ay isang magandang web UI at PWA para sa [pi](https://pi.dev) — ang open-source na AI coding agent. Gamit ito, puwede kang mag-browse, magbasa, at magpatuloy ng iyong mga pi session mula sa anumang browser, sa anumang device, na may pinag-isipang mga feature sa bawat hakbang.

**Ang pi-web ay ginawa para sa dalawang uri ng tao:**

- 🧑‍💻 **Para sa mga developer** — na sa terminal na halos nakatira pero gustong magpatuloy ng mga session mula sa mobile, maglipat ng trabaho sa remote server, o magbantay ng matatagal na task mula saanman.
- ✨ **Para sa mga hindi developer** — na gusto lang ng magandang AI app na gumagana. Buksan, mag-type, at mag-vibe. Walang terminal, walang SSH, walang kalituhan. Katulad ng pinaka-user-friendly na mga AI tool, pero may pagpipilian ng model at kalayaang dala ng open-source.

---

## Bakit pi-web?

Nasa kasagsagan ka na ng trabaho kasama ang pi sa iyong terminal. Pinapanatili ng pi-web ang momentum na iyon kapag lumayo ka sa iyong mesa:

- **Magpatuloy mula saanman** — ituloy ang isang session mula sa iyong telepono, tablet, o ibang computer. Walang SSH, walang Termius — buksan lang ang iyong browser.
- **Workspace para sa maraming session** — magsimula ng trabaho sa isang session habang pinapanood ang pag-stream ng isa pa. Mag-browse ayon sa project, maghanap ayon sa pangalan, at mabilis na hanapin ang kailangan mo.
- **Open-source na pundasyon** — ganap na open source ang pi at hindi nakatali sa iisang provider. Hindi ka naka-lock sa iisang model o vendor. Open source din ang pi-web.
- **Ligtas na remote access** — may built-in na token auth kaya maaari mo itong buksan sa iyong LAN o Tailscale nang walang alalahanin.
- **Itago ang iyong mga session** — i-download ang anumang session bilang JSONL.

> Gusto mo bang malaman ang kuwento sa likod nito? [Basahin kung bakit namin ito ginawa →](why.md)

---

## pi-web bilang iyong personal na AI workspace 🏠

Ang pi-web ay isang PWA (Progressive Web App), kaya maaari mo itong **i-install na parang native app** sa iyong desktop, laptop, telepono, o tablet — hindi kailangan ng app store. Sa desktop, nagbubukas ito sa sarili nitong window na walang browser chrome, kaya ang hitsura at pakiramdam nito ay parang totoong desktop application.

Isipin mo ito bilang **sarili mong Claude Cowork** — isang personal na AI workspace na nasa iyong machine — maliban sa open source ito at hindi nakatali sa isang model:

- **Ikaw ang may-ari ng stack.** Pumili ng anumang model at magpalit kahit kailan mo gusto. Magpatakbo ng lokal na model at hindi kailanman aalis ang iyong data sa iyong machine.
- **Magagamit ng mga hindi teknikal.** I-set up ang pi-web sa kanilang machine, ituro sa kanila kung paano gamitin nang isang beses, at ayos na sila. Ang iyong mga magulang, partner, at mga kaibigang hindi mahilig sa tech — walang terminal, walang SSH, isang pamilyar na chat interface lang.
- **Isang setup, maraming user.** I-install ito sa iyong desktop at i-share ang iyong screen, o buksan ito sa iyong home network at hayaang gamitin ng mga kapamilya sa sarili nilang device.

Gusto mo ng higit pa sa coding? Gawin itong nakalaang [personal assistant](personal-assistant.md) na kilala ka at nasa iyong machine — parang sarili mong OpenClaw o Hermes.

> 💡 **Pro tip:** I-install ang pi-web bilang PWA mula sa Chrome/Edge (i-click ang install icon sa address bar) o sa Safari (Share → Add to Dock). Hindi mo na ito maipagkakaiba sa isang native app.

---

## Ano ang magagawa mo sa pi-web

| | |
|---|---|
| 📱 **PWA** | I-install ang pi-web bilang Progressive Web App sa desktop, telepono, o tablet para sa native na pakiramdam. |
| 🔄 **Ituloy ang mga session** | Ipagpatuloy ang anumang usapan kung saan ka huminto — text, mga larawan, pagpapalit ng model at thinking level, lahat mula sa browser. |
| 🆕 **Magsimula ng mga bagong session** | Gumawa ng mga bagong session para sa anumang project path, direkta mula sa web UI. |
| 📡 **Live streaming** | Panoorin ang pag-stream ng mga sagot ng pi nang real time na may ~ms na latency. Pinapanatili ka ng follow mode sa pinakabago. |
| 🧭 **Activity view** | Ang bawat sunod-sunod na pag-iisip at tool call ay isang linya lang sa chat, gaya ng "Ran 4 commands, read 2 files". I-click ito para makita ang mga hakbang sa side panel, o sa sheet kapag nasa telepono. Pindutin ang `A` para i-off ito sa isang session, o baguhin ang default sa Settings → Session Display. |
| 🎯 **Steer at queue** | Magpadala ng follow-up habang nagtatrabaho pa ang pi para gabayan ang kasalukuyang sagot, o i-queue ang mga mensahe (kasama ang mga larawan) para ipadala kapag tapos na ito. Nakatago sa server ang mga naka-queue na mensahe, kaya maipapadala pa rin ang mga ito kahit isara mo ang browser. |
| ⚡ **Mga slash command at @mention** | I-type ang `/` para pumili ng prompt template o skill, o `@` para i-autocomplete ang file o folder mula sa project. Kino-compact ng `/compact` ang context; magdagdag ng instruction pagkatapos nito para sabihin kung ano ang dapat manatili sa summary. |
| ❓ **Mga question card** | Kapag nagtanong ang pi ng multiple-choice na tanong, sagutin ito sa pag-click ng isang opsyon. |
| 🌲 **Tree view** | I-navigate ang native message tree ng pi sa Outline tab — tingnan ang buong istruktura ng usapan, tumalon sa anumang branch, i-filter ito, at lagyan ng label ang mga entry na gusto mong balikan. |
| 🔀 **Fork at clone** | I-fork ang isang session mula sa anumang mensahe para sumubok ng ibang direksyon nang hindi nawawala ang iyong puwesto, o i-clone ang buong session. |
| 🔍 **Mag-browse at maghanap** | Mag-browse ng mga session ayon sa project sa sidebar, maghanap ayon sa pangalan, o tumalon gamit ang `⌘K` — kita agad ang buong history ng iyong mga session. Piliin kung aling mga project ang lalabas mula sa Manage Projects. |
| 🗄️ **Palitan ng pangalan, i-archive, at burahin** | Palitan ang pangalan ng session, at i-archive o burahin ang isang session o buong project, mula sa sidebar. Mananatili sa Archive section ang mga naka-archive na session hanggang i-restore mo. |
| 🏷️ **Mga auto-title** | Kusang pinapangalanan ng mga session ang sarili nila. Naka-on bilang default gamit ang libreng built-in na heuristic; pumili ng model sa Settings para sa mas matalinong mga pamagat. |
| 🌿 **Git integration** | Tingnan at palitan ang pangalan ng kasalukuyang branch, at hilingin sa pi na mag-commit at push, magbukas ng draft PR, o i-merge ito — direkta mula sa session viewer. |
| 🧾 **Pag-review ng diff** | Buksan ang diff ng mga hindi pa naka-commit sa working tree (split o unified), mag-iwan ng komento sa mga linya, at ipadala ang review sa pi. |
| 📦 **Mga artifact** | Ang mga file na isinulat ng pi at malalaking code block, nakaipon sa isang tab sa sidebar para basahin, kopyahin, o i-download. May preview ang HTML, SVG, at Markdown. |
| 📝 **Scratchpad** | Magtala ng mga note, todo, o mabilisang ideya katabi ng iyong mga session nang hindi lumilipat ng app. |
| 💬 **Mga annotation** | Mag-highlight at magkomento sa anumang bahagi ng session o artifact, saka ipadala ang iyong mga note sa pi — mainam para sa code review, feedback, o pag-bookmark ng mahahalagang sandali. |
| 🗨️ **Mga btw chat** | Magbukas ng lumulutang na side chat para sa mabilis na tanong nang hindi naaabala ang session na kinaroroonan mo. |
| 📊 **Usage at context** | Tingnan mula sa composer kung gaano na kapuno ang context window, at mula sa session menu ang token, gastos, at breakdown ng session kada model. I-click ang context ring at piliin ang **Compact context** para ibuod ang mga lumang mensahe at magbakante ng espasyo; kusa rin itong ginagawa ng pi kapag halos puno na ang context. |
| 🗓️ **Mga schedule** | Magpatakbo ng prompt ayon sa timer — kada oras, araw-araw, tuwing weekday, lingguhan, o cron expression — mula sa `/schedules` page. Nagsisimula ng bagong session ang bawat takbo. |
| 🎨 **Mga tema at pag-customize** | Dark, Light, Nord, Dracula, Christmas 2026, New Year 2027, o sarili mong mga tema: magdagdag ng kahit ilan mula sa Settings, sa paglalagay ng CSS file sa isang folder, o sa pagpapagawa sa pi. Piliin ang mga font para sa interface, content, at code pati ang laki ng mga ito, at itakda kung ipapakita bilang default ang pag-iisip at mga tool call — gawing *sa iyo* ang dating ng pi-web. |
| 🎉 **Mga pagbati ayon sa panahon** | Maikling pagbati tuwing Bagong Taon, isang beses lang lalabas at mawawala sa loob ng ilang segundo. I-off ito sa Settings → Appearance. |
| 🌐 **Maraming wika** | 14 na built-in na wika (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Magdagdag ng sarili mong custom na wika mula sa Settings. |
| 🔌 **Mga MCP server** | Magdagdag, mag-edit, mag-disable, o mag-alis ng iyong global MCP server mula sa Settings sa halip na mano-manong i-edit ang `mcp.json`. Makukuha ng mga bagong session ang pagbabago; ipadala ang `/reload` sa session na tumatakbo na. |
| 🐱 **Wellness at pomodoro** | Hindi malusog ang sobrang vibe coding. May built-in na pomodoro timer na may kasamang pusa at mga paalala sa pagtulog para manatili kang balanse. |
| 📤 **Export** | I-download ang session bilang JSONL. Kopyahin ang link sa anumang mensahe. |
| 🔔 **Mga notification** | May tunog at notification kapag handa na ang sagot, na may mapagpipiliang chime — manatiling updated kahit nasa ibang tab ang pi-web. Sa HTTPS, may push notification ka rin. |
| 🌍 **Remote access** | Abutin ang pi-web mula sa anumang device sa iyong tailnet gamit ang Tailscale HTTPS, na protektado ng token. Nagpapakita ang `/remote` sa pi ng QR code na ii-scan. |
| 🗄️ **Maraming machine** | Gamitin ang mga pi session sa iba mong machine mula sa iisang pi-web, lahat sa iisang sidebar o paisa-isang machine. [I-set up ito →](install.md#use-your-other-machines) |
| 🖥️ **Paglipat sa terminal** | Kopyahin ang `pi --session` command para ituloy ang session sa terminal. Ipinapakita ng terminal pi na nasa parehong session ang sagot ng pi-web habang nag-stream, at kinukuha ng `/refresh` ang mga mensaheng isinulat mula sa browser. |
| ⬆️ **In-app na mga update** | Mag-check ng bagong bersyon at mag-update at mag-restart mula sa session menu (desktop), o i-update ang pi-web sa [lahat ng iyong machine](install.md#update-pi-web-on-your-machines) nang sabay-sabay. |
| ⌨️ **Mga keyboard shortcut** | Vim-style na navigation at mabilisang aksyon — [kumpletong reference →](keyboard-shortcuts.md) |
| 🤖 **Personal assistant** | Gawing sarili mong AI assistant ang pi-web na nasa iyong computer — parang OpenClaw o Hermes. [I-set up ito →](personal-assistant.md) |
| 🗣️ **Kausapin ang pi-web** | Mula sa isang pi session, sabihin ang “add a schedule at 2am Singapore time to …”, “rename this session”, “start a session in ~/blog and ask it to …”, “write this in the notes” o “switch to dark mode” — `/skill:pi-web`. |

---

## Mabilisang navigation

| Kung hinahanap mo ang… | Basahin |
|---|---|
| Paano i-install, i-configure, at gamitin ang pi-web | [install.md](install.md) |
| Paggamit ng pi-web bilang personal assistant | [personal-assistant.md](personal-assistant.md) |
| Reference ng mga keyboard shortcut | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Bakit may pi-web | [why.md](why.md) |
| Ano ang mga paparating | [roadmap.md](roadmap.md) |
| Nahihirapang mag-install? Ipaayos ito sa iyong LLM — i-paste sa kanila ang link ng llm-debug.md | [llm-debug.md](llm-debug.md) |

---

## Mga screenshot

| Desktop | Mobile |
|---|---|
| ![Desktop](../assets/pi-web-desktop-screenshot.png) | ![Mobile](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Sponsor

Ang pi-web ay binuo nang may pagmamahal at maraming puyatan. Sarili kong pera ang ipinambabayad ko sa mga coding plan (Claude Code, OpenCode, atbp.) para patuloy na umusad ang project na ito. Kung naging kapaki-pakinabang sa iyo ang pi-web, napakalaking bagay ng iyong suporta.

**Mga paraan para makatulong:**

- 💰 **[Mag-sponsor sa GitHub](https://github.com/sponsors/setkyar)** — tumulong sa gastos ng mga tool na nagpapaging posible nito
- ☕ **[Ilibre mo ako ng kape](https://buymeacoffee.com/setkyar)** — malaking tulong ang bawat kaunti
- ⭐ **I-star ang repo** — libre ito at tumutulong para mas maraming tao ang makatuklas sa pi-web
- 📢 **I-share sa mga kaibigan at pamilya** — kung may kilala kang magugustuhan ang pi-web, ipadala mo sa kanila

Hindi makapag-sponsor? Walang problema — malayo ang nararating ng isang star at share. Salamat sa pagiging narito. 🙏

---

Happy coding! 🚀
