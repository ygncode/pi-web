# Hayaang kontrolin ng pi ang pi-web

Kayang gamitin ng pi ang pi-web para sa iyo. Sa kahit anong session, sabihin lang ang gusto mo:

- "Magsimula ng session sa ~/blog at ipa-draft dito ang post ngayong linggo."
- "Magdagdag ng iskedyul nang 2 am oras sa Singapore na magche-check ng backup."
- "Palitan ang pangalan ng session na ito ng inbox triage."
- "Ano ang tumatakbo sa lahat ng machine ko?"
- "Isulat ito sa notes."

Gumagana ito dahil sa isang skill na kasama ng [pi package](install.md). Kung hindi ito maisip ng pi nang kusa, simulan ang mensahe mo sa `/skill:pi-web`.

## Ang command line tool

Ginagamit ng skill ang `pi-web-ctl`, at magagamit din ito ng sarili mong mga script. Kailangan nito ng Python 3 at ng tumatakbong pi-web. Nasa `~/.pi/agent/bin` ito, na alam ng pi pero maaaring hindi ng terminal mo. Idagdag ang folder para sa terminal na ito, o ilagay ang linyang ito sa `~/.bashrc` o `~/.zshrc`:

```bash
export PATH="$HOME/.pi/agent/bin:$PATH"
```

Pagkatapos:

```bash
pi-web-ctl --help
pi-web-ctl session --help
pi-web-ctl session send --help
```

JSON ang output, maliban kung iba ang sinasabi ng help.

### Mga session

```bash
pi-web-ctl session list --limit 5
pi-web-ctl session new --project ~/code/blog --message "Draft this week's post"
pi-web-ctl session send "blog post" --message "Make it shorter" --wait
pi-web-ctl session read "blog post" --last 4
```

Puwede mong tukuyin ang isang session gamit ang pamagat nito o bahagi ng pamagat, ang ID nito o ang mga unang character ng ID, o bilang `current` kapag nasa loob ng pi. Kung marami ang tumugma, bibigyan ka ng listahang pagpipilian.

May sariling page kung paano nagtutulungan ang mga session, at kung paano pinamamahalaan ng isa ang iba: [Isang session ang namamahala sa iba](manage-sessions.md).

Hinihintay ng `--wait` ang sagot at ipini-print ito. Ipinapadala ng `--queue` ang mensahe kapag tapos na ang kasalukuyang run.

### Mga Iskedyul

```bash
pi-web-ctl schedule create --name "Morning brief" --daily --hour 7 --timezone Europe/Berlin \
  --project ~/assistant --instructions "Read tasks.md and tell me what matters today."
pi-web-ctl schedule run "Morning brief"
pi-web-ctl schedule runs "Morning brief"
```

### Mga setting, theme at note

```bash
pi-web-ctl settings get
pi-web-ctl settings set theme nord
pi-web-ctl theme add forest --file forest.css --use
pi-web-ctl notes append --text "Ask Sam about the logo"
```

### Iba pang machine

Idagdag ang `--machine NAME` para magpatakbo ng command sa isa sa [iba mo pang machine](machines.md). Gumagana ang `--machine all` sa `session list` at `project list`.

```bash
pi-web-ctl machine list
pi-web-ctl session list --machine homelab
pi-web-ctl project list --machine all
```

## Ano ang itinatanong nito bago gumawa

Kailangan ng `--yes` para magbura ng session, project o theme, mag-alis ng machine, at mag-update o mag-restart ng pi-web. Hindi ito kailangan sa pagbura ng iskedyul o komento. Sinasabi ng skill sa pi na gamitin lang ito kapag pumayag ka na sa mismong aksyong iyon.

Magagawa pa rin ng pi ang anumang pinapayagan ng mga tool nito. Panangga ang `--yes` sa mga pagkakamali, hindi sa taong may access sa computer mo.

## Iba pang endpoint

Direktang tinatawag ng `pi-web-ctl api` ang HTTP API, gamit ang iyong token:

```bash
pi-web-ctl api GET /api/version
```

Bahagi ng dokumentasyon para sa mga developer ang [listahan ng mga endpoint](https://github.com/ygncode/pi-web/blob/main/docs/architecture/backend.md#http-handler-map). Maaari itong magbago sa pagitan ng mga version.
