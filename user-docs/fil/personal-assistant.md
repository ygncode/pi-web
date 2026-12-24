# Ang pi-web bilang Iyong Personal Assistant

Ang pi-web ay hindi lang para sa coding — maaari mo itong gawing **personal AI assistant** na nasa iyong computer, tulad ng pagkakaroon ng sarili mong OpenClaw o Hermes.

## Paano ito gumagana

Gumawa ka ng nakalaang folder sa iyong machine — doon nakatira ang iyong assistant. Sa loob, maglalagay ka ng `APPEND_SYSTEM.md` file na tumutukoy kung sino ang iyong assistant, ano ang alam nito, at paano ito kumikilos. Nagbibigay ang pi-web ng magandang chat interface para makipag-usap dito mula sa kahit anong device.

## Hakbang-hakbang

### 1. Gumawa ng folder para sa iyong assistant

Pumili ng folder sa iyong computer. Tulad ng:

```
~/my-assistant/
```

### 2. Tukuyin ang iyong assistant

Gumawa ng `APPEND_SYSTEM.md` file sa loob ng folder na iyon. Dito mo sasabihin sa pi kung sino ang iyong assistant:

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

Awtomatikong idinadagdag ito ng pi sa system prompt ng bawat pag-uusap, kaya laging alam ng iyong assistant kung sino ka at paano ka tutulungan.

### 3. Magsimula ng session sa folder na iyon

Sa pi-web, gumawa ng bagong session na nakatutok sa `~/my-assistant/` (o kung ano man ang ipinangalan mo). Ayan na — nakikipag-usap ka na sa iyong personal assistant.

### 4. Gamitin ito mula sa kahit saan

I-install ang pi-web bilang PWA sa iyong phone, tablet, o laptop. Nandiyan lang palagi ang iyong assistant — magtanong ng kahit ano, kahit kailan.

## Mga ideya para sa iyong assistant

| Tungkulin | Ano ang ilalagay sa APPEND_SYSTEM.md |
|---|---|
| 🧠 **Tagapayo sa buhay** | Ang iyong mga layunin, mga ugali na ginagawa mo, mga journaling prompt |
| 🏠 **Tagapamahala ng tahanan** | Format ng grocery list, mga kagustuhan ng pamilya, pagpaplano ng pagkain |
| 💼 **Kasama sa trabaho** | Ang iyong tungkulin, kasalukuyang mga proyekto, format ng meeting notes, konteksto ng kumpanya |
| 📚 **Kasama sa pag-aaral** | Ang iyong pinag-aaralan, gustong istilo ng paliwanag, mode na may quiz |
| ✍️ **Katulong sa pagsulat** | Ang iyong istilo sa pagsulat, mga kagustuhan sa tono, karaniwang format na ginagamit mo |

## Magdagdag ng mas maraming konteksto

Maaari kang maglagay ng kahit ano sa iyong assistant folder na makakatulong para maging mas kapaki-pakinabang ang pi:

- `notes/` — mga reference file na mababasa ng iyong assistant
- `context.md` — impormasyon sa background tungkol sa iyong buhay o trabaho
- `projects.md` — kasalukuyang mga proyekto at ang kanilang status

Mababasa ng pi ang mga file sa folder, kaya habang mas maraming konteksto ang ibinibigay mo, mas gumagaling ito.

## Hilingin sa pi-web na gumawa ng mga bagay

Pagkatapos ng `pi install npm:@ygncode/pi-web@beta`, makakausap na ng mga session ang pi-web mismo.
Subukan:

- “Magdagdag ng schedule sa 2am Singapore time para i-summarize ang aking inbox”
- “Ilista ang aking mga pi-web schedule”
- “I-pause ang inbox schedule”
- “Isulat ito sa notes”
- “Ilipat ang pi-web sa dark mode / patayin ang auto-title”
- “Palitan ang pangalan ng session na ito sa ‘inbox triage’”
- “Magsimula ng session sa ~/blog at hilingin na i-draft ang post ngayong linggo”
- “Idagdag ang ~/work/api bilang isang proyekto”

Ginagawa ng kasamang **/skill:pi-web** skill ang mga ito sa pamamagitan ng sariling API ng pi-web, kaya
pareho ang resulta sa paggawa nito sa browser. Ang schedule na ginagawa nito ay
totoong pi-web schedule (parehong mga ine-edit mo sa `/schedules`). Ang bawat pag-trigger ay nagsisimula ng **bagong**
session, kaya kailangang makatayo mag-isa ang mga instruksyon — gumagana ang “i-summarize ang hindi pa nababasang mail sa
~/inbox”; hindi gumagana ang “ipagpatuloy ang ginagawa natin”.

Tumatakbo lang ang mga schedule habang tumatakbo ang pi-web.

---

> 💡 **Tip:** Magsimula nang simple. Ilang linya lang tungkol sa kung sino ka at kung paano mo gustong kumilos ang assistant. Mag-iterate sa paglipas ng panahon habang natututunan mo kung ano ang gumagana.
