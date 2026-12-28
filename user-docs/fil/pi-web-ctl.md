# Hayaang kontrolin ng pi ang pi-web

Puwedeng gamitin ng pi ang pi-web para sa iyo. Sa kahit anong session, sabihin lang ang gusto mo:

- "Magsimula ng session sa ~/blog at ipasulat ang draft ng post ngayong linggo."
- "Magdagdag ng iskedyul tuwing 2 am, oras sa Singapore, na magche-check ng backup."
- "Palitan ang pangalan ng session na ito ng inbox triage."
- "Ano ang tumatakbo sa lahat ng machine ko?"
- "Isulat ito sa notes."

Gumagana ito sa pamamagitan ng isang skill na kasama sa [pi package](install.md). Kung hindi ito maisip ng pi nang kusa, simulan ang mensahe mo sa `/skill:pi-web`.

## Ang command line tool

Ginagamit ng skill ang `pi-web-ctl`, at magagamit din ito ng sarili mong mga script. Kailangan nito ng Python 3 at tumatakbong pi-web. Nasa `~/.pi/agent/bin` ito, na alam ng pi pero baka hindi alam ng terminal mo. Idagdag ang folder para sa terminal na ito, o ilagay ang linya sa `~/.bashrc` o `~/.zshrc`:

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

### Mga Session

```bash
pi-web-ctl session list --limit 5
pi-web-ctl session new --project ~/code/blog --message "Draft this week's post"
pi-web-ctl session send "blog post" --message "Make it shorter" --wait
pi-web-ctl session read "blog post" --last 4
```

Puwede mong tukuyin ang isang session gamit ang pamagat nito o bahagi nito, ang ID nito o ang mga unang character ng ID, o bilang `current` mula sa loob ng pi. Kung marami ang tumugma, may lalabas na listahang mapagpipilian.

May sariling pahina kung paano nagtutulungan ang mga session, at kung paano pinamamahalaan ng isa ang iba: [Session na namamahala ng iba](manage-sessions.md).

Hinihintay ng `--wait` ang sagot at ipiniprint ito. Ipinapadala ng `--queue` ang mensahe kapag tapos na ang kasalukuyang run.

### Mga Iskedyul

```bash
pi-web-ctl schedule create --name "Morning brief" --daily --hour 7 --timezone Europe/Berlin \
  --project ~/assistant --instructions "Read tasks.md and tell me what matters today."
pi-web-ctl schedule run "Morning brief"
pi-web-ctl schedule runs "Morning brief"
```

### Mga setting, tema at notes

```bash
pi-web-ctl settings get
pi-web-ctl settings set theme nord
pi-web-ctl theme add forest --file forest.css --use
pi-web-ctl notes append --text "Ask Sam about the logo"
```

### Iba pang machine

Idagdag ang `--machine NAME` para patakbuhin ang isang command sa isa sa [iba mo pang machine](machines.md). Gumagana ang `--machine all` sa `session list` at `project list`.

```bash
pi-web-ctl machine list
pi-web-ctl session list --machine homelab
pi-web-ctl project list --machine all
```

## Ano ang itinatanong nito bago gumawa

Kailangan ng `--yes` para magbura ng session, proyekto o tema, mag-alis ng machine, at mag-update o mag-restart ng pi-web. Hindi ito kailangan sa pagbura ng iskedyul o komento. Sinasabi ng skill sa pi na gamitin lang ito pagkatapos mong pumayag sa mismong aksyong iyon.

Magagawa pa rin ng pi ang anumang pinapayagan ng mga tool nito. Proteksyon ang `--yes` laban sa mga pagkakamali, hindi laban sa taong may access sa computer mo.

## Iba pang endpoint

Direktang tinatawag ng `pi-web-ctl api` ang HTTP API, gamit ang token mo:

```bash
pi-web-ctl api GET /api/version
```

Bahagi ng dokumentasyon para sa mga developer ang [listahan ng mga endpoint](https://github.com/ygncode/pi-web/blob/main/docs/architecture/backend.md#http-handler-map). Puwede itong magbago sa pagitan ng mga version.
