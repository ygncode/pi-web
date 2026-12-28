# Gawing personal assistant mo ang pi

Hindi lang pagsusulat ng code ang kaya ng pi. Bigyan mo ito ng sariling folder at paglalarawan ng trabaho nito, at may assistant ka nang tumatakbo sa computer mo, gumagamit ng model na pinili mo at gumagana mula sa phone mo.

## I-set up ito

### 1. Gumawa ng folder

```bash
mkdir ~/assistant
```

### 2. Ilarawan ang assistant mo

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

### 4. Ilagay ito sa phone mo

I-set up ang [pi-web sa phone mo](phone.md) at idagdag ito sa home screen.

> **Gumagamit ka ba ng `APPEND_SYSTEM.md`?** Sa mga naunang bersyon ng page na ito, sinabing ilagay ang file na iyon sa folder. Hindi ito binabasa ng pi roon. Palitan ang pangalan nito ng `AGENTS.md`. Kung gusto mong nasa mismong system prompt ang text, ilipat ang file sa `.pi/APPEND_SYSTEM.md`, buksan ang pi nang isang beses sa folder na iyon sa terminal at i-type ang `/trust`: binabalewala ng pi ang file na iyon sa folder na hindi mo pa pinagkakatiwalaan.

## Bigyan ito ng mga dapat nitong malaman

Makakatulong ang lahat ng nasa folder: mga tala, listahan, dokumento. Binubuksan ng pi ang mga file kapag kailangan nito. Banggitin ang mahahalaga sa `AGENTS.md`, para alam nitong nandoon ang mga iyon.

| Assistant para sa | Magandang ilagay sa folder |
|---|---|
| Pagpaplano | Mga gawain, appointment, layunin |
| Bahay | Listahan ng bibilhin, mga gustong kainin ng bawat isa, mga manual |
| Pag-aaral | Mga tala sa kurso, listahan ng mga paksa, kung paano mo gustong ipaliwanag ang mga bagay |
| Pagsusulat | Mga sulating ipinagmamalaki mo, mga tala tungkol sa estilo mo |

Para ikonekta ito sa kalendaryo o iba pang serbisyo, magdagdag ng [MCP server](models-and-mcp.md#add-an-mcp-server).

## Hayaan itong magtrabaho nang mag-isa

Gumamit ng [iskedyul](schedules.md) para sa mga bagay na paulit-ulit:

> Tuwing Lunes hanggang Biyernes nang 7:00, basahin ang tasks.md at calendar.md, at sabihin sa akin kung ano ang mahalaga ngayong araw.

Nagsisimula ng bagong session ang iskedyul sa bawat takbo. Kailangang nasa isang file ang anumang dapat tandaan ng assistant.

## Hayaan itong pamahalaan ang pi-web

Puwede mo itong utusan sa sarili mong salita:

- "Paalalahanan mo ako tuwing Biyernes nang alas-singko na isulat ang report ko."
- "Magsimula ka ng session sa ~/blog at ipa-draft doon ang post ngayong linggo."
- "Isulat mo ito sa mga tala."
- "Ilipat mo ang pi-web sa dark mode."

[Iba pa tungkol sa kaya nitong gawin](pi-web-ctl.md)

## Mga dapat tandaan

- Ang assistant ay may parehong mga karapatan ng user mo sa computer na iyon. Hindi ito limitado sa folder nito.
- Napupunta sa provider ng model na pinili mo ang mga mensahe mo at ang mga file na binabasa nito. Kung nasa sarili mong computer ang model, nananatili ang mga iyon doon.
