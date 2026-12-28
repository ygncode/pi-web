# Gawing personal assistant mo ang pi

Higit pa sa pagsusulat ng code ang kayang gawin ng pi. Bigyan ito ng sarili nitong folder at paglalarawan ng trabaho nito, at may assistant ka nang tumatakbo sa computer mo, gumagamit ng modelong pinili mo, at gumagana mula sa telepono mo.

## I-set up ito

### 1. Gumawa ng folder

```bash
mkdir ~/assistant
```

### 2. Ilarawan ang iyong assistant

Gumawa ng file na `AGENTS.md` sa folder na iyon. Binabasa ito ng pi sa simula ng bawat session doon.

```markdown
# My assistant

You are my personal assistant. You help me plan my days, draft messages
and remember things.

## About me

- I work remotely as a designer. My time zone is Europe/Berlin.
- I like short, direct answers.

## How to work

- My tasks are in tasks.md, my appointments in calendar.md.
- When I ask you to remember something, add it to notes.md.
- If you do not know something, say so.
- Ask before you send, delete or buy anything.
```

### 3. Magsimula ng session doon

Sa pi-web, buksan ang **Pamahalaan ang mga Proyekto**, ilagay ang `~/assistant` sa ilalim ng **Magrehistro ng folder** at piliin ang **Idagdag**. Pagkatapos, buksan ang menu sa tabi ng folder sa sidebar, piliin ang **Bago** at mag-hello.

### 4. Ilagay ito sa telepono mo

I-set up ang [pi-web sa telepono mo](phone.md) at idagdag ito sa home screen.

> **Gumagamit ka ba ng `APPEND_SYSTEM.md`?** Sinabi ng mga naunang bersiyon ng page na ito na ilagay ang file na iyon sa folder. Hindi ito binabasa ng pi roon. Palitan ang pangalan nito ng `AGENTS.md`. Kung gusto mong nasa system prompt mismo ang teksto, ilipat ang file sa `.pi/APPEND_SYSTEM.md`, buksan ang pi nang isang beses sa folder na iyon sa terminal at i-type ang `/trust`: binabalewala ng pi ang file na iyon sa folder na hindi mo pa pinagkatiwalaan.

## Bigyan ito ng mga dapat nitong malaman

Makakatulong ang lahat ng nasa folder: mga tala, listahan, dokumento. Binubuksan ng pi ang mga file kapag kailangan nito. Banggitin ang mahahalaga sa `AGENTS.md`, para alam nitong naroon ang mga iyon.

| Assistant para sa | Magandang ilagay sa folder |
|---|---|
| Pagpaplano | Mga gawain, appointment, layunin |
| Sa bahay | Listahan ng bibilhin, mga gustong kainin ng bawat isa, mga manual |
| Pag-aaral | Mga tala sa kurso, listahan ng mga paksa, kung paano mo gustong ipaliwanag ang mga bagay |
| Pagsusulat | Mga tekstong ipinagmamalaki mo, mga tala tungkol sa estilo mo |

Para ikonekta ito sa kalendaryo o ibang serbisyo, magdagdag ng [MCP server](models-and-mcp.md#add-an-mcp-server).

## Hayaan itong magtrabaho nang mag-isa

Gumamit ng [iskedyul](schedules.md) para sa mga bagay na paulit-ulit:

> Mula Lunes hanggang Biyernes nang 7:00, basahin ang tasks.md at calendar.md, at sabihin sa akin kung ano ang mahalaga ngayong araw.

Bagong session ang sinisimulan ng iskedyul sa bawat pagkakataon. Ang dapat matandaan ng assistant ay kailangang nasa isang file.

## Hayaan itong pamahalaan ang pi-web

Puwede mo itong utusan sa sarili mong salita:

- "Paalalahanan mo ako tuwing Biyernes nang alas-singko na isulat ang report ko."
- "Magsimula ng session sa ~/blog at ipa-draft dito ang post ngayong linggo."
- "Isulat ito sa mga tala."
- "Ilipat ang pi-web sa dark mode."

[Iba pa tungkol sa kaya nitong gawin](pi-web-ctl.md)

## Mga dapat tandaan

- Ang assistant ay may parehong mga karapatan gaya ng user mo sa computer na iyon. Hindi ito limitado sa folder nito.
- Ang mga mensahe mo at ang mga file na binabasa nito ay napupunta sa provider ng modelong pinili mo. Kapag modelong nasa sarili mong computer ang gamit, nananatili roon ang mga mensahe at file.
