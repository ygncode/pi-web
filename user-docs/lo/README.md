# ຍິນດີຕ້ອນຮັບສູ່ pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · **ລາວ**

</div>

**ກຳລັງຄິດຢາກລອງ pi-web ບໍ? ໃຊ້ເລີຍ — ເຈົ້າຈະຫຼົງຮັກມັນ.**

pi-web ແມ່ນ web UI ແລະ PWA ທີ່ສວຍງາມສຳລັບ [pi](https://pi.dev) — AI coding agent ແບບ open-source. ມັນຊ່ວຍໃຫ້ເຈົ້າເບິ່ງ, ອ່ານ ແລະສືບຕໍ່ pi sessions ຂອງເຈົ້າໄດ້ຈາກທຸກ browser, ໃນທຸກອຸປະກອນ, ພ້ອມ features ທີ່ຄິດມາຢ່າງດີໃນທຸກຈຸດ.

**pi-web ຖືກສ້າງຂຶ້ນສຳລັບຄົນສອງປະເພດ:**

- 🧑‍💻 **ສຳລັບ developers** — ຜູ້ທີ່ຢູ່ກັບ terminal ແຕ່ຕ້ອງການສືບຕໍ່ sessions ຈາກມືຖື, ສົ່ງຕໍ່ໄປ remote server ຫຼືຕິດຕາມວຽກທີ່ໃຊ້ເວລາດົນຈາກທຸກບ່ອນ.
- ✨ **ສຳລັບຜູ້ບໍ່ແມ່ນ developers** — ຜູ້ທີ່ພຽງຢາກໄດ້ AI app ທີ່ສວຍງາມແລະໃຊ້ໄດ້ແທ້. ເປີດມັນ, ພິມ, ເຮັດວຽກ. ບໍ່ມີ terminal, ບໍ່ມີ SSH, ບໍ່ມີຄວາມສັບສົນ. ຄືກັບ AI tools ທີ່ເປັນມິດກັບຜູ້ໃຊ້ທີ່ສຸດ, ແຕ່ມີທາງເລືອກ model ແລະອິດສະລະພາບແບບ open-source.

---

## ເປັນຫຍັງຕ້ອງ pi-web?

ເຈົ້າກຳລັງຢູ່ໃນ flow ກັບ pi ໃນ terminal ຂອງເຈົ້າແລ້ວ. pi-web ຮັກສາ momentum ນັ້ນໄວ້ເມື່ອເຈົ້າອອກຈາກໂຕະ:

- **ສືບຕໍ່ໄດ້ຈາກທຸກບ່ອນ** — ສືບຕໍ່ session ຈາກໂທລະສັບ, tablet ຫຼືຄອມພິວເຕີອື່ນ. ບໍ່ຕ້ອງ SSH, ບໍ່ຕ້ອງ Termius — ພຽງແຕ່ເປີດ browser.
- **Workspace ຫຼາຍ session** — ເລີ່ມວຽກໃນ session ໜຶ່ງຂະນະທີ່ເບິ່ງອີກ stream ໜຶ່ງ. ເບິ່ງຕາມ project, ຄົ້ນຫາຕາມຊື່, ຊອກຫາສິ່ງທີ່ເຈົ້າຕ້ອງການໄດ້ໄວ.
- **ພື້ນຖານ open-source** — pi ເປັນ open source ທັງໝົດ ແລະບໍ່ຜູກກັບ provider ໃດໜຶ່ງ. ເຈົ້າບໍ່ໄດ້ຖືກລັອກໃສ່ model ຫຼື vendor ດຽວ. pi-web ກໍເປັນ open source ຄືກັນ.
- **ການເຂົ້າເຖິງທາງໄກທີ່ປອດໄພ** — ມີ token auth ໃນຕົວ ເພື່ອໃຫ້ເຈົ້າເປີດໃຊ້ໃນ LAN ຫຼື Tailscale ໄດ້ຢ່າງສະບາຍໃຈ.
- **ແບ່ງປັນວຽກຂອງເຈົ້າ** — ແບ່ງປັນ session ເປັນ static snapshot ໃນ secret GitHub Gist, ຫຼືດາວໂຫຼດເປັນ JSONL.

> ຢາກຮູ້ເບື້ອງຫຼັງບໍ? [ອ່ານເປັນຫຍັງພວກເຮົາຈຶ່ງສ້າງມັນ →](why.md)

---

## pi-web ເປັນ personal AI workspace ຂອງເຈົ້າ 🏠

pi-web ແມ່ນ PWA (Progressive Web App), ດັ່ງນັ້ນເຈົ້າສາມາດ **ຕິດຕັ້ງມັນຄືກັບ native app** ໃນ desktop, laptop, ໂທລະສັບ ຫຼື tablet — ບໍ່ຕ້ອງການ app store. ໃນ desktop ມັນເປີດໃນໜ້າຕ່າງຂອງຕົວເອງໂດຍບໍ່ມີ browser chrome, ດັ່ງນັ້ນມັນເບິ່ງ ແລະຮູ້ສຶກຄືກັບ desktop application ແທ້ໆ.

ຄິດວ່າມັນເປັນ **Claude Cowork ຂອງເຈົ້າເອງ** — personal AI workspace ທີ່ຢູ່ໃນເຄື່ອງຂອງເຈົ້າ — ແຕ່ວ່າມັນເປັນ open source ແລະບໍ່ຜູກກັບ model:

- **ເຈົ້າເປັນເຈົ້າຂອງ stack.** ເລືອກ model ໃດກໍໄດ້, ສະຫຼັບໄດ້ທຸກເມື່ອທີ່ຕ້ອງການ. ຮັນ local model ແລ້ວຂໍ້ມູນຂອງເຈົ້າຈະບໍ່ອອກຈາກເຄື່ອງ.
- **ຄົນທີ່ບໍ່ເກັ່ງເຕັກນິກກໍໃຊ້ໄດ້.** ຕິດຕັ້ງ pi-web ໃນເຄື່ອງຂອງເຂົາເຈົ້າ, ສອນວິທີໃຊ້ເທື່ອດຽວ, ແລ້ວກໍໃຊ້ໄດ້ເລີຍ. ພໍ່ແມ່ຂອງເຈົ້າ, ຄູ່ຮັກຂອງເຈົ້າ, ໝູ່ທີ່ບໍ່ເກັ່ງເຕັກ — ບໍ່ຕ້ອງ terminal, ບໍ່ຕ້ອງ SSH, ພຽງແຕ່ໜ້າຈໍ chat ທີ່ຄຸ້ນເຄີຍ.
- **ຕິດຕັ້ງຄັ້ງດຽວ, ຫຼາຍຜູ້ໃຊ້.** ຕິດຕັ້ງໃນ desktop ຂອງເຈົ້າແລ້ວແບ່ງປັນໜ້າຈໍ, ຫຼືເປີດໃນ home network ແລ້ວໃຫ້ສະມາຊິກໃນຄອບຄົວເປີດໃນອຸປະກອນຂອງເຂົາເຈົ້າເອງ.

ຢາກໄດ້ຫຼາຍກວ່າການ coding ບໍ? ປ່ຽນມັນໃຫ້ເປັນ [personal assistant](personal-assistant.md) ທີ່ຮູ້ຈັກເຈົ້າແລະຢູ່ໃນເຄື່ອງຂອງເຈົ້າ — ຄືກັບ OpenClaw ຫຼື Hermes ຂອງເຈົ້າເອງ.

> 💡 **Pro tip:** ຕິດຕັ້ງ pi-web ເປັນ PWA ຈາກ Chrome/Edge (ກົດໄອຄອນ install ໃນ address bar) ຫຼື Safari (Share → Add to Dock). ມັນຈະແຍກບໍ່ອອກຈາກ native app ເລີຍ.

---

## ສິ່ງທີ່ເຈົ້າເຮັດໄດ້ກັບ pi-web

| | |
|---|---|
| 📱 **PWA** | ຕິດຕັ້ງ pi-web ເປັນ Progressive Web App ໃນ desktop, ໂທລະສັບ ຫຼື tablet ເພື່ອໃຫ້ຮູ້ສຶກຄື native. |
| 🔄 **ສືບຕໍ່ sessions** | ກັບມາເຮັດການສົນທະນາໃດກໍໄດ້ຈາກຈຸດທີ່ເຈົ້າຢຸດໄວ້ — ຂໍ້ຄວາມ, ຮູບພາບ, ການສະຫຼັບ model ແລະ thinking-level, ທັງໝົດຈາກ browser. |
| 🆕 **ເລີ່ມ session ໃໝ່** | ສ້າງ session ໃໝ່ສຳລັບ project path ໃດກໍໄດ້, ໂດຍກົງຈາກ web UI. |
| 📡 **Live streaming** | ເບິ່ງການຕອບສະໜອງຂອງ pi streaming ແບບ real time ດ້ວຍ latency ~ms. Follow mode ຈະລັອກເຈົ້າໃຫ້ຢູ່ກັບຂໍ້ຄວາມລ່າສຸດ. |
| 🎯 **Steer & queue** | ສົ່ງຂໍ້ຄວາມຕື່ມຂະນະທີ່ pi ຍັງເຮັດວຽກຢູ່ ເພື່ອ steer ການຕອບສະໜອງປັດຈຸບັນ, ຫຼື queue ຂໍ້ຄວາມ (ພ້ອມຮູບພາບ) ເພື່ອສົ່ງເມື່ອມັນເຮັດສຳເລັດ. ຂໍ້ຄວາມທີ່ queue ໄວ້ຈະຖືກເກັບໄວ້ໃນ server, ດັ່ງນັ້ນມັນຈະຍັງຖືກສົ່ງອອກເຖິງແມ່ນເຈົ້າປິດ browser. |
| ⚡ **Slash commands & @mentions** | ພິມ `/` ເພື່ອເລືອກ prompt template ຫຼື skill, ຫຼື `@` ເພື່ອ autocomplete ໄຟລ໌ ຫຼື folder ຈາກ project. |
| ❓ **Question cards** | ເມື່ອ pi ຖາມຄຳຖາມແບບຫຼາຍທາງເລືອກ, ຕອບໄດ້ໂດຍການຄລິກທາງເລືອກ. |
| 🌲 **Tree view** | ເບິ່ງ message tree ພື້ນເມືອງຂອງ pi ໃນ Outline tab — ເບິ່ງໂຄງສ້າງການສົນທະນາທັງໝົດ, ກະໂດດໄປສາຂາໃດກໍໄດ້, ກັ່ນຕອງ, ແລະຕິດປ້າຍລາຍການທີ່ເຈົ້າຢາກຊອກຄືນ. |
| 🔀 **Fork & clone** | Fork session ຈາກຂໍ້ຄວາມໃດກໍໄດ້ ເພື່ອສຳຫຼວດທິດທາງອື່ນໂດຍບໍ່ສູນເສຍຈຸດທີ່ເຈົ້າຢູ່, ຫຼື clone session ທັງໝົດ. |
| 🔍 **Browse & search** | ເບິ່ງ session ຕາມ project ໃນ sidebar, ຄົ້ນຫາຕາມຊື່, ຫຼືກະໂດດດ້ວຍ `⌘K` — ເບິ່ງປະຫວັດ session ທັງໝົດຂອງເຈົ້າໃນບ່ອນດຽວ. ເລືອກວ່າ project ໃດຈະສະແດງຈາກ Manage Projects. |
| 🗄️ **Rename, archive & delete** | ປ່ຽນຊື່ session, ແລະ archive ຫຼືລຶບ session ຫຼື project ທັງໝົດ, ຈາກ sidebar. Session ທີ່ archive ໄວ້ຈະຢູ່ໃນ Archive section ຈົນກວ່າເຈົ້າຈະ restore ມັນ. |
| 🏷️ **Auto-titles** | Session ຕັ້ງຊື່ໂຕເອງ. ເປີດໃຊ້ໂດຍຄ່າເລີ່ມຕົ້ນດ້ວຍ heuristic ໃນຕົວທີ່ບໍ່ເສຍຄ່າ; ເລືອກ model ໃນ Settings ເພື່ອໃຫ້ຊື່ສະຫຼາດຂຶ້ນ. |
| 🌿 **Git integration** | ເບິ່ງ ແລະປ່ຽນຊື່ branch ປັດຈຸບັນ, ແລະຂໍໃຫ້ pi commit & push, ເປີດ draft PR, ຫຼື merge ມັນ — ໂດຍກົງຈາກ session viewer. |
| 🧾 **Diff review** | ເປີດ working-tree diff ທີ່ຍັງບໍ່ໄດ້ commit (split ຫຼື unified), ສະແດງຄຳເຫັນໃສ່ແຖວ, ແລະສົ່ງ review ໃຫ້ pi. |
| 📦 **Artifacts** | ໄຟລ໌ທີ່ pi ຂຽນ ແລະ code block ຂະໜາດໃຫຍ່, ລວບລວມໄວ້ໃນ sidebar tab ເພື່ອອ່ານ, ສຳເນົາ ຫຼືດາວໂຫຼດ. HTML, SVG ແລະ Markdown ມີ preview. |
| 📝 **Scratchpad** | ຂຽນບັນທຶກ, todos ຫຼືຄວາມຄິດສັ້ນໆ ຄຽງກັບ sessions ຂອງເຈົ້າໂດຍບໍ່ຕ້ອງສະຫຼັບ app. |
| 💬 **Annotations** | Highlight ແລະສະແດງຄຳເຫັນໃສ່ສ່ວນໃດກໍໄດ້ຂອງ session ຫຼື artifact, ແລ້ວສົ່ງບັນທຶກຂອງເຈົ້າໃຫ້ pi — ດີສຳລັບ code review, feedback ຫຼື bookmark ຊ່ວງເວລາສຳຄັນ. |
| 🗨️ **btw chats** | ເປີດ side chat ແບບລອຍ ສຳລັບຄຳຖາມດ່ວນໆ ໂດຍບໍ່ລົບກວນ session ທີ່ເຈົ້າກຳລັງຢູ່. |
| 📊 **Usage & context** | ເບິ່ງວ່າ context window ເຕັມແຄ່ໃດຈາກ composer, ແລະ token, ຄ່າໃຊ້ຈ່າຍ ແລະການແບ່ງຕາມ model ຂອງ session ຈາກ session menu. |
| 🗓️ **Schedules** | ຮັນ prompt ຕາມເວລາ — ທຸກຊົ່ວໂມງ, ທຸກມື້, ວັນເຮັດວຽກ, ທຸກອາທິດ ຫຼື cron expression — ຈາກໜ້າ `/schedules`. ແຕ່ລະຄັ້ງທີ່ຮັນຈະເລີ່ມ session ໃໝ່. |
| 🎨 **Themes & customization** | Dark, Light, Nord, Dracula ຫຼື theme ຂອງເຈົ້າເອງ. ເລືອກ font ສຳລັບ interface, content ແລະ code ພ້ອມຂະໜາດ, ແລະຕັ້ງວ່າຈະສະແດງ thinking ແລະ tool calls ໂດຍຄ່າເລີ່ມຕົ້ນຫຼືບໍ່ — ເຮັດໃຫ້ pi-web ຮູ້ສຶກວ່າເປັນ *ຂອງເຈົ້າ*. |
| 🌐 **Multi-language** | 14 ພາສາໃນຕົວ (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). ເພີ່ມພາສາຂອງເຈົ້າເອງຈາກ Settings. |
| 🔌 **MCP servers** | ເພີ່ມ, ແກ້ໄຂ, ປິດໃຊ້ ຫຼື ລຶບ MCP server ທົ່ວໂລກຂອງເຈົ້າໄດ້ຈາກ Settings ແທນການແກ້ໄຂ `mcp.json` ດ້ວຍມື. ເຊສຊັນໃໝ່ຈະຮັບການປ່ຽນແປງ; ສົ່ງ `/reload` ໃນເຊສຊັນທີ່ກຳລັງເຮັດວຽກຢູ່ແລ້ວ. |
| 🐱 **Wellness & pomodoro** | vibe coding ຫຼາຍເກີນໄປບໍ່ດີຕໍ່ສຸຂະພາບ. ມີ pomodoro timer ໃນຕົວ ພ້ອມເພື່ອນແມວ ແລະການເຕືອນນອນ ເພື່ອຮັກສາຄວາມສົມດຸນ. |
| 📤 **Share & export** | ດາວໂຫຼດ session ເປັນ JSONL, ຫຼືແບ່ງປັນ static snapshot ເປັນ secret GitHub Gist ພ້ອມລິ້ງ preview `pi.dev`. ສຳເນົາລິ້ງຂອງຂໍ້ຄວາມໃດກໍໄດ້. |
| 🔔 **Notifications** | ສຽງ ແລະ notification ເມື່ອການຕອບສະໜອງພ້ອມ, ພ້ອມທາງເລືອກສຽງ chime — ຢູ່ໃນ loop ສະເໝີເຖິງແມ່ນ pi-web ຢູ່ໃນ tab ອື່ນ. ຜ່ານ HTTPS ຍັງໄດ້ push notifications. |
| 🌍 **Remote access** | ເຂົ້າເຖິງ pi-web ຈາກອຸປະກອນໃດກໍໄດ້ໃນ tailnet ຂອງເຈົ້າຜ່ານ Tailscale HTTPS, ປົກປ້ອງດ້ວຍ token. `/remote` ໃນ pi ຈະສະແດງ QR code ໃຫ້ສະແກນ. |
| 🖥️ **Terminal handoff** | ສຳເນົາຄຳສັ່ງ `pi --session` ເພື່ອສືບຕໍ່ session ໃນ terminal. pi ໃນ terminal ທີ່ໃຊ້ session ດຽວກັນຈະສະແດງຄຳຕອບຂອງ pi-web streaming ແບບ live, ແລະ `/refresh` ຈະດຶງຂໍ້ຄວາມທີ່ຂຽນຈາກ browser ເຂົ້າມາ. |
| ⬆️ **In-app updates** | ກວດຫາ version ໃໝ່ ແລະອັບເດດ & restart ຈາກ session menu (desktop). |
| ⌨️ **Keyboard shortcuts** | ການນຳທາງແບບ Vim, quick actions — [ເອກະສານອ້າງອີງເຕັມ →](keyboard-shortcuts.md) |
| 🤖 **Personal assistant** | ປ່ຽນ pi-web ໃຫ້ເປັນ AI assistant ຂອງເຈົ້າເອງທີ່ຢູ່ໃນຄອມພິວເຕີ — ຄືກັບ OpenClaw ຫຼື Hermes. [ຕັ້ງຄ່າມັນ →](personal-assistant.md) |
| 🗣️ **ເວົ້າກັບ pi-web** | ຈາກ pi session, ເວົ້າວ່າ “ເພີ່ມ schedule ເວລາ 2am ເວລາສິງຄະໂປຣໃຫ້ …”, “ປ່ຽນຊື່ session ນີ້”, “ເລີ່ມ session ໃນ ~/blog ແລະຖາມມັນວ່າ …”, “ຂຽນສິ່ງນີ້ໃນ notes” ຫຼື “ສະຫຼັບໄປ dark mode” — `/skill:pi-web`. |

---

## ການນຳທາງດ່ວນ

| ຖ້າເຈົ້າກຳລັງຊອກຫາ… | ອ່ານ |
|---|---|
| ວິທີຕິດຕັ້ງ, ຕັ້ງຄ່າ ແລະໃຊ້ pi-web | [install.md](install.md) |
| ໃຊ້ pi-web ເປັນ personal assistant | [personal-assistant.md](personal-assistant.md) |
| ເອກະສານອ້າງອີງ keyboard shortcuts | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| ເປັນຫຍັງຈຶ່ງມີ pi-web | [why.md](why.md) |
| ສິ່ງທີ່ຈະມາຕໍ່ໄປ | [roadmap.md](roadmap.md) |
| ມີບັນຫາການຕິດຕັ້ງບໍ? ໃຫ້ LLM ຂອງເຈົ້າແກ້ — ວາງລິ້ງ llm-debug.md ໃຫ້ມັນ | [llm-debug.md](llm-debug.md) |

---

## ຮູບໜ້າຈໍ

| Desktop | ມືຖື |
|---|---|
| ![ໜ້າຈໍ desktop](../assets/pi-web-desktop-screenshot.png) | ![ໜ້າຈໍມືຖື](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 ສະໜັບສະໜູນ

pi-web ຖືກສ້າງຂຶ້ນດ້ວຍຄວາມຮັກ ແລະຫຼາຍຄືນທີ່ຕ້ອງນອນດຶກ. ຂ້ອຍຈ່າຍຄ່າ coding plans (Claude Code, OpenCode ແລະອື່ນໆ) ຈາກກະເປົ໋າເອງ ເພື່ອຮັກສາໂຄງການນີ້ໃຫ້ກ້າວຕໍ່ໄປ. ຖ້າ pi-web ມີປະໂຫຍດກັບເຈົ້າ, ການສະໜັບສະໜູນຂອງເຈົ້າຈະມີຄ່າຫຼາຍທີ່ສຸດ.

**ວິທີທີ່ຈະຊ່ວຍ:**

- 💰 **[Sponsor on GitHub](https://github.com/sponsors/setkyar)** — ຊ່ວຍອອກຄ່າເຄື່ອງມືທີ່ເຮັດໃຫ້ສິ່ງນີ້ເປັນໄປໄດ້
- ☕ **[Buy me a coffee](https://buymeacoffee.com/setkyar)** — ທຸກຢ່າງນ້ອຍໆກໍຊ່ວຍໄດ້
- ⭐ **Star repo** — ບໍ່ເສຍຫຍັງເລີຍ ແລະຊ່ວຍໃຫ້ຄົນອື່ນຄົ້ນພົບ pi-web ຫຼາຍຂຶ້ນ
- 📢 **ແບ່ງປັນກັບໝູ່ ແລະຄອບຄົວ** — ຖ້າເຈົ້າຮູ້ຈັກໃຜທີ່ຈະມັກ pi-web, ສົ່ງໃນຫາພວກເຂົາ

ບໍ່ສາມາດ sponsor ໄດ້ເລີຍບໍ? ບໍ່ເປັນຫຍັງ — ການ star ແລະແບ່ງປັນກໍຊ່ວຍໄດ້ຫຼາຍ. ຂອບໃຈທີ່ຢູ່ນຳກັນ. 🙏

---

ຂໍໃຫ້ coding ມ່ວນ! 🚀
