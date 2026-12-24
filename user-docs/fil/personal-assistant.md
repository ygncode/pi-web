# pi-web bilang Iyong Personal Assistant

Hindi lang pang-coding ang pi-web — puwede mo itong gawing **personal AI assistant** na nakatira sa computer mo, na parang may sarili kang OpenClaw o Hermes.

## Paano ito gumagana

Gagawa ka ng nakalaang folder sa machine mo — doon nakatira ang assistant mo. Sa loob nito, maglalagay ka ng `APPEND_SYSTEM.md` file na tumutukoy kung sino ang assistant mo, ano ang alam nito, at paano ito kumilos. Binibigyan ka ng pi-web ng magandang chat interface para makausap ito mula sa kahit anong device.

## Hakbang-hakbang

### 1. Gawin ang folder ng iyong assistant

Pumili ng folder sa computer mo. Halimbawa:

```
~/my-assistant/
```

### 2. Tukuyin ang iyong assistant

Gumawa ng `APPEND_SYSTEM.md` file sa loob ng folder na iyon. Dito mo sasabihin sa pi kung sino ang assistant mo:

```markdown
# My Personal Assistant

You are Jarvis, my personal AI assistant. You help me with:

- Daily planning and reminders
- Research and summarization
- Drafting emails and messages
- Brainstorming ideas
- Keeping track of things I mention

## About me

- I'm a software engineer who works remotely
- I have a cat named Pixel
- I prefer short, direct answers
- My timezone is PST

## Rules

- Be concise — I value brevity
- If you don't know something, say so
- Proactively remind me of things I asked you to track
```

Awtomatikong idinadagdag ito ng pi sa system prompt ng bawat usapan, kaya laging alam ng assistant mo kung sino ka at paano ka tutulungan.

### 3. Magsimula ng session sa folder na iyon

Sa pi-web, gumawa ng bagong session na nakaturo sa `~/my-assistant/` (o kung anuman ang ipinangalan mo rito). Iyon na — kausap mo na ang personal assistant mo.

### 4. Gamitin ito kahit saan

I-install ang pi-web bilang PWA sa iyong phone, tablet, o laptop. Laging nandiyan ang assistant mo — tanungin ito ng kahit ano, kahit kailan.

## Mga ideya para sa iyong assistant

| Papel | Ano ang ilalagay sa APPEND_SYSTEM.md |
|---|---|
| 🧠 **Life coach** | Mga layunin mo, mga gawing pinagsisikapan mo, mga prompt sa pag-journal |
| 🏠 **Tagapamahala ng bahay** | Format ng listahan ng grocery, mga gusto ng kapamilya, pagpaplano ng pagkain |
| 💼 **Katuwang sa trabaho** | Papel mo, mga kasalukuyang proyekto, format ng meeting notes, konteksto ng kompanya |
| 📚 **Kasama sa pag-aaral** | Ang pinag-aaralan mo, gustong estilo ng paliwanag, quiz me mode |
| ✍️ **Assistant sa pagsusulat** | Estilo mo sa pagsulat, mga gustong tono, mga karaniwang format na ginagamit mo |

## Magdagdag pa ng konteksto

Puwede kang maglagay ng kahit ano sa folder ng assistant mo na makakatulong para mas maging kapaki-pakinabang ang pi:

- `notes/` — mga reference file na mababasa ng assistant mo
- `context.md` — background na impormasyon tungkol sa buhay o trabaho mo
- `projects.md` — mga kasalukuyang proyekto at ang kanilang status

Kayang basahin ng pi ang mga file sa folder, kaya habang mas marami kang ibinibigay na konteksto, mas humuhusay ito.

## Ipagawa ang mga bagay sa pi-web

Pagkatapos ng `pi install npm:@ygncode/pi-web@beta`, puwede nang makipag-usap ang mga session sa mismong pi-web.
Subukan ang:

- “Magdagdag ng schedule sa 2am oras ng Singapore para ibuod ang inbox ko”
- “Ilista ang mga pi-web schedule ko”
- “I-pause ang inbox schedule”
- “Isulat mo ito sa notes”
- “Ilipat ang pi-web sa dark mode / i-off ang auto-title”
- “Gawan mo ako ng pi-web theme na kamukha ng Solarized at lumipat dito”
- “Palitan ang pangalan ng session na ito ng ‘inbox triage’”
- “Magsimula ng session sa ~/blog at ipa-draft dito ang post ngayong linggo”
- “Idagdag ang ~/work/api bilang project”

Ginagawa ng kasamang **/skill:pi-web** skill ang mga ito sa pamamagitan ng sariling API ng pi-web, kaya
pareho ang resulta sa paggawa nito sa browser. Ang schedule na ginagawa nito ay
totoong pi-web schedule (ang mga mismong ine-edit mo sa `/schedules`). Bawat pagtakbo ay nagsisimula ng **bagong**
session, kaya dapat buo na ang mga tagubilin kahit mag-isa — gumagana ang “ibuod ang mga hindi pa nababasang mail sa
~/inbox”; ang “ituloy ang ginagawa natin kanina” ay hindi.

Tumatakbo lang ang mga schedule habang tumatakbo ang pi-web.

---

> 💡 **Tip:** Magsimula nang simple. Ilang linya lang tungkol sa kung sino ka at kung paano mo gustong kumilos ang assistant. Pahusayin ito sa paglipas ng panahon habang natututunan mo kung ano ang gumagana.
