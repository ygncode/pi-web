# Maligayang pagdating sa pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · **Filipino** · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Iniisip mo bang subukan ang pi-web? Sige lang — siguradong magugustuhan mo ito.**

Ang pi-web ay isang magandang web UI at PWA para sa [pi](https://pi.dev) — ang open-source na AI coding agent. Binibigyang-daan ka nitong mag-browse, magbasa, at magpatuloy ng mga pi session mo mula sa anumang browser at anumang device, na may kapaki-pakinabang na mga feature sa bawat hakbang.

**Dinisenyo ang pi-web para sa dalawang uri ng tao:**

- 🧑‍💻 **Para sa mga developer** — na palaging nasa terminal pero gustong magpatuloy ng mga session sa mobile, ipasa ang gawain sa remote server, o subaybayan ang mga matagal matapos na gawain kahit saan.
- ✨ **Para sa mga hindi developer** — na gusto lang ng magandang AI app na gumagana. Buksan ito, mag-type, mag-enjoy. Walang terminal, walang SSH, walang kalituhan. Parang mga AI tool na napakadaling gamitin, pero may pagpipilian ng model at kalayaan ng open-source.

---

## Bakit pi-web?

Abala ka na sa trabaho kasama ang pi sa terminal mo. Ipinagpapatuloy ng pi-web ang tuloy-tuloy mong trabaho kapag lumayo ka sa mesa:

- **Magpatuloy kahit saan** — ipagpatuloy ang session mula sa phone, tablet, o ibang computer. Walang SSH, walang Termius — buksan lang ang browser mo.
- **Workspace para sa maraming session** — magsimula ng trabaho sa isang session habang pinapanood ang daloy ng isa pa. Mag-browse ayon sa project, maghanap ayon sa pangalan, at mabilis na makita ang kailangan mo.
- **Pundasyong open-source** — ganap na open source at provider-agnostic ang pi. Hindi ka nakatali sa iisang model o vendor. Open source rin ang pi-web.
- **Ligtas na remote access** — may built-in na token auth para maipagamit mo ito sa LAN o Tailscale nang walang pag-aalala.
- **Ibahagi ang gawa mo** — magbahagi ng session bilang static snapshot sa isang lihim na GitHub Gist, o i-download ito bilang JSONL.

> Gustong malaman ang pinagmulan nito? [Basahin kung bakit namin ito ginawa →](why.md)

---

## pi-web bilang personal mong AI workspace 🏠

Ang pi-web ay isang PWA (Progressive Web App), kaya puwede mo itong **i-install na parang native app** sa desktop, laptop, phone, o tablet — hindi kailangan ng app store. Sa desktop, bubukas ito sa sarili nitong window na walang browser chrome, kaya mukha at pakiramdam nito ay tunay na desktop application.

Isipin ito bilang **sarili mong Claude Cowork** — isang personal na AI workspace na nasa sarili mong makina — pero open source at hindi nakatali sa iisang model:

- **Ikaw ang may kontrol sa stack.** Pumili ng kahit anong model at magpalit kahit kailan mo gusto. Magpatakbo ng local model at hindi kailanman aalis sa makina mo ang data mo.
- **Magagamit ito ng mga hindi teknikal.** I-set up ang pi-web sa makina nila, ipakita minsan kung paano gamitin, at handa na sila. Mga magulang mo, kapareha mo, mga kaibigang hindi teknikal — walang terminal, walang SSH, pamilyar na chat interface lang.
- **Isang setup, maraming user.** I-install ito sa desktop mo at ibahagi ang screen, o ilantad ito sa home network mo para mabuksan ito ng mga kapamilya sa sarili nilang device.

Gusto mo ng higit pa sa coding? Gawin itong dedikadong [personal assistant](personal-assistant.md) na nakakakilala sa iyo at nasa makina mo — parang sarili mong OpenClaw o Hermes.

> 💡 **Tip:** I-install ang pi-web bilang PWA mula sa Chrome/Edge (i-click ang install icon sa address bar) o Safari (Share → Add to Dock). Magiging halos hindi na ito maibubukod sa isang native app.

---

## Mga puwede mong gawin sa pi-web

| | |
|---|---|
| 📱 **PWA** | I-install ang pi-web bilang Progressive Web App sa desktop, phone, o tablet para sa pakiramdam na parang native app. |
| 🔄 **Ipagpatuloy ang mga session** | Balikan ang anumang usapan sa mismong bahaging iniwan mo — text, mga larawan, pagpapalit ng model at antas ng pag-iisip, lahat mula sa browser. |
| 🆕 **Magsimula ng mga bagong session** | Gumawa ng mga bagong session para sa anumang project path, direkta mula sa web UI. |
| 📡 **Live streaming** | Panoorin ang mga sagot ng pi habang ipinapakita ang mga ito nang real time na may ~ms na latency. Tinitiyak ng follow mode na nakatutok ka sa pinakabago. |
| 🎯 **Magdirekta at mag-queue** | Magpadala ng follow-up habang gumagana pa ang pi para gabayan ang kasalukuyang sagot, o mag-queue ng mga mensahe (kasama ang mga larawan) na ipapadala kapag natapos ito. Nananatili sa server ang mga naka-queue na mensahe, kaya maipapadala pa rin ang mga ito kahit isara mo ang browser. |
| ⚡ **Slash command at @mention** | Mag-type ng `/` para pumili ng prompt template o skill, o `@` para mag-autocomplete ng file o folder mula sa project. Pinaiikli ng `/compact` ang context; magdagdag ng mga tagubilin pagkatapos nito para tukuyin kung ano ang dapat panatilihin ng buod. |
| ❓ **Mga question card** | Kapag nagtanong ang pi na may maraming pagpipilian, sagutin ito sa pamamagitan ng pag-click sa isang opsyon. |
| 🌲 **Tree view** | Mag-navigate sa native message tree ng pi sa Outline tab — tingnan ang buong estruktura ng usapan, lumipat sa anumang sangay, salain ito, at lagyan ng label ang mga entry na gusto mong mahanap muli. |
| 🔀 **I-fork at i-clone** | Mag-fork ng session mula sa anumang mensahe para tuklasin ang ibang direksyon nang hindi nawawala sa kasalukuyang lugar, o i-clone ang buong session. |
| 🔍 **Mag-browse at maghanap** | Mag-browse ng mga session ayon sa project sa sidebar, maghanap ayon sa pangalan, o lumipat gamit ang `⌘K` — kita agad ang buong kasaysayan ng session mo. Piliin kung aling mga project ang lalabas sa Manage Projects. |
| 🗄️ **Palitan ang pangalan, i-archive at burahin** | Palitan ang pangalan ng session, at i-archive o burahin ang session o buong project mula sa sidebar. Mananatili ang mga naka-archive na session sa Archive section hanggang ibalik mo ang mga ito. |
| 🏷️ **Mga awtomatikong pamagat** | Sariling pinapangalanan ng mga session ang sarili nila. Naka-on ito bilang default gamit ang libreng built-in heuristic; pumili ng model sa Settings para sa mas matalinong mga pamagat. |
| 🌿 **Integrasyon sa Git** | Tingnan at palitan ang pangalan ng kasalukuyang branch, at hilingin sa pi na mag-commit at mag-push, magbukas ng draft PR, o mag-merge nito — direkta sa session viewer. |
| 🧾 **Pagsusuri ng diff** | Buksan ang diff ng mga hindi pa na-commit na pagbabago sa working tree (split o unified), mag-iwan ng mga komento sa mga linya, at ipadala ang review sa pi. |
| 📦 **Mga artifact** | Nasa sidebar tab ang mga file na isinulat ng pi at mas mahahabang code block para basahin, kopyahin, o i-download. May preview ang HTML, SVG, at Markdown. |
| 📝 **Scratchpad** | Magsulat ng mga tala, todo, o maiikling ideya kasabay ng mga session mo nang hindi nagpapalit ng app. |
| 💬 **Mga annotation** | I-highlight at lagyan ng komento ang anumang bahagi ng session o artifact, pagkatapos ay ipadala ang mga tala mo sa pi — mahusay para sa code review, feedback, o pag-bookmark ng mahahalagang sandali. |
| 🗨️ **Mga btw chat** | Magbukas ng lumulutang na side chat para sa mabilisang tanong nang hindi ginagambala ang session na ginagamit mo. |
| 📊 **Paggamit at context** | Tingnan sa composer kung gaano kapuno ang context window, at tingnan sa session menu ang token, gastos, at pagkakahati-hati ayon sa model ng session. I-click ang context ring at piliin ang **I-compact ang context** para ibuod ang mga lumang mensahe at magbakante ng espasyo; ginagawa rin ito ng pi kapag halos puno na ang context. |
| 🗓️ **Mga iskedyul** | Magpatakbo ng prompt ayon sa iskedyul — kada oras, araw-araw, tuwing weekday, lingguhan, o gamit ang cron expression — mula sa `/schedules` page. Nagsisimula ng bagong session ang bawat pagtakbo. |
| 🎨 **Mga theme at pag-customize** | Dark, Light, Nord, Dracula, Christmas 2026, New Year 2027, o sarili mong mga theme: magdagdag ng kahit ilan mula sa Settings, sa pamamagitan ng paglagay ng CSS file sa isang folder, o sa paghiling sa pi na gumawa nito. Piliin ang interface, content, at code font pati ang mga laki ng mga ito, at itakda kung ipapakita bilang default ang pag-iisip at mga tool call — gawing tunay na *sa iyo* ang pi-web. |
| 🎉 **Mga pana-panahong pagbati** | Maikling pagbati sa New Year na minsan lang ipinapakita at nawawala pagkalipas ng ilang segundo. I-off ito sa Settings → Appearance. |
| 🌐 **Maraming wika** | May 14 na built-in na wika (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Magdagdag ng sarili mong wika mula sa Settings. |
| 🔌 **Mga MCP server** | Magdagdag, mag-edit, mag-disable, o mag-alis ng mga global MCP server mo mula sa Settings sa halip na mano-manong mag-edit ng `mcp.json`. Makukuha ng mga bagong session ang pagbabago; ipadala ang `/reload` sa session na tumatakbo na. |
| 🐱 **Wellness at pomodoro** | Hindi mabuti sa kalusugan ang sobrang vibe coding. May built-in na pomodoro timer, kasamang pusa, at mga paalala para matulog para mapanatili ang balanse mo. |
| 📤 **Magbahagi at mag-export** | Mag-download ng session bilang JSONL, o magbahagi ng static snapshot bilang lihim na GitHub Gist na may preview link na `pi.dev`. Kopyahin ang link ng anumang indibidwal na mensahe. |
| 🔔 **Mga notification** | May tunog at notification kapag handa na ang sagot, at mapagpipilian ang mga chime — manatiling updated kahit nasa ibang tab ang pi-web. Kapag HTTPS ang gamit, makakatanggap ka rin ng push notification. |
| 🌍 **Remote access** | Ma-access ang pi-web mula sa anumang device sa tailnet mo gamit ang Tailscale HTTPS, na protektado ng token. Ipinapakita ng `/remote` sa pi ang QR code na puwedeng i-scan. |
| 🖥️ **Paglipat sa terminal** | Kopyahin ang command na `pi --session` para ipagpatuloy ang session sa terminal. Ipinapakita nang live ng pi sa terminal na gumagamit ng parehong session ang sagot ng pi-web, at kinukuha ng `/refresh` ang mga mensaheng isinulat mula sa browser. |
| ⬆️ **Mga update sa app** | Tingnan kung may bagong bersyon at mag-update at mag-restart mula sa session menu (desktop). |
| ⌨️ **Mga keyboard shortcut** | Pag-navigate na parang Vim, mabilisang aksyon — [buong gabay →](keyboard-shortcuts.md) |
| 🤖 **Personal assistant** | Gawing sarili mong AI assistant ang pi-web na nasa computer mo — tulad ng OpenClaw o Hermes. [I-set up →](personal-assistant.md) |
| 🗣️ **Makipag-usap sa pi-web** | Mula sa pi session, sabihin ang “magdagdag ng iskedyul nang 2am Singapore time para …”, “palitan ang pangalan ng session na ito”, “magsimula ng session sa ~/blog at hilingin dito na …”, “isulat ito sa mga tala” o “lumipat sa dark mode” — `/skill:pi-web`. |

---

## Mabilisang pag-navigate

| Kung hinahanap mo ang… | Basahin |
|---|---|
| Paano i-install, i-configure, at gamitin ang pi-web | [install.md](install.md) |
| Gamitin ang pi-web bilang personal assistant | [personal-assistant.md](personal-assistant.md) |
| Gabay sa mga keyboard shortcut | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Bakit ginawa ang pi-web | [why.md](why.md) |
| Ano ang susunod na darating | [roadmap.md](roadmap.md) |
| Nagkakaproblema sa pag-install? Ipaayos ito sa LLM mo — ipadala rito ang link ng llm-debug.md | [llm-debug.md](llm-debug.md) |

---

## Mga screenshot

| Desktop | Mobile |
|---|---|
| ![Desktop](../assets/pi-web-desktop-screenshot.png) | ![Mobile](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Sponsor

Ginawa ang pi-web nang may pagmamahal at maraming gabing walang tulog. Sarili kong bulsa ang pinanggagalingan ng bayad sa mga coding plan (Claude Code, OpenCode, at iba pa) para maipagpatuloy ang proyektong ito. Kung naging kapaki-pakinabang sa iyo ang pi-web, napakahalaga ng suporta mo.

**Mga paraan para makatulong:**

- 💰 **[Mag-sponsor sa GitHub](https://github.com/sponsors/setkyar)** — tumulong sa pagsagot sa gastos ng mga tool na nagpapaging posible rito
- ☕ **[Bilhan ako ng kape](https://buymeacoffee.com/setkyar)** — malaking tulong ang kahit kaunti
- ⭐ **I-star ang repo** — wala itong gastos at nakatutulong para mas maraming tao ang makatuklas sa pi-web
- 📢 **Ibahagi sa mga kaibigan at pamilya** — kung may kilala kang magugustuhan ang pi-web, ipadala ito sa kanila

Hindi makapag-sponsor? Ayos lang talaga — malaking tulong na ang pag-star at pagbabahagi. Salamat sa pagsama rito. 🙏

---

Maligayang pagko-code! 🚀
