# Hayaang kontrolin ng pi ang pi-web

Kayang gamitin ng pi ang pi-web para sa iyo. Sa anumang session, sabihin kung ano ang gusto mo:

- "Magsimula ng session sa ~/blog at ipasulat ang draft ng post para sa linggong ito."
- "Magdagdag ng iskedyul tuwing 2 am, oras sa Singapore, na titingin sa backup."
- "Palitan ang pangalan ng session na ito ng inbox triage."
- "Ano ang tumatakbo sa lahat ng machine ko?"
- "Gaano kaabala ang mga machine ko?"
- "Isulat ito sa mga tala."

Gumagana ito sa pamamagitan ng skill na kasama sa [pi package](install.md). Kung hindi ito maisip ng pi nang kusa, simulan ang mensahe mo sa `/skill:pi-web`.

## Ang command line tool

Ginagamit ng skill ang `pi-web-ctl`, at magagamit din ito ng sarili mong mga script. Kailangan nito ng Python 3 at ng tumatakbong pi-web. Nasa `~/.pi/agent/bin` ito, na alam ng pi pero maaaring hindi alam ng terminal mo. Idagdag ang folder para sa terminal na ito, o ilagay ang linya sa `~/.bashrc` o `~/.zshrc`:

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

Matutukoy mo ang isang session gamit ang pamagat nito o bahagi ng pamagat, ang ID nito o ang mga unang character ng ID, o bilang `current` mula sa loob ng pi. Kung marami ang tumugma, may lalabas na listahang mapagpipilian mo.

May sariling page kung paano nagtutulungan ang mga session, at kung paano pinamamahalaan ng isa ang iba: [Session na namamahala ng iba](manage-sessions.md).

Hinihintay ng `--wait` ang sagot at ipini-print ito. Ipinapadala ng `--queue` ang mensahe kapag natapos na ang kasalukuyang run.

### Mga Iskedyul

```bash
pi-web-ctl schedule create --name "Morning brief" --daily --hour 7 --timezone Europe/Berlin \
  --project ~/assistant --instructions "Read tasks.md and tell me what matters today."
pi-web-ctl schedule run "Morning brief"
pi-web-ctl schedule runs "Morning brief"
```

### Mga setting, tema at tala

```bash
pi-web-ctl settings get
pi-web-ctl settings set theme nord
pi-web-ctl theme add forest --file forest.css --use
pi-web-ctl notes append --text "Ask Sam about the logo"
```

### Iba pang machine

Idagdag ang `--machine NAME` para patakbuhin ang isang command sa isa sa [iba mo pang machine](machines.md). Gumagana ang `--machine all` para sa `session list` at `project list`.

```bash
pi-web-ctl machine list
pi-web-ctl session list --machine homelab
pi-web-ctl project list --machine all
pi-web-ctl machine usage all
```

Ipinapakita ng `machine usage` ang CPU, memory at libreng espasyo sa disk. Ibigay rito ang pangalan ng isang machine, o `all`. Kapag walang pangalan, ang computer na ito ang tinutukoy.

## Ano ang itinatanong nito bago gawin

Kailangan ng `--yes` ang pag-delete ng session, proyekto o tema, ang pag-alis ng machine sa listahan, at ang pag-update o pag-restart ng pi-web. Hindi ito kailangan sa pag-delete ng iskedyul o komento. Kapag may `--machine`, tinatanggihan ang update habang may tumatakbong session o bukas na terminal doon. Inililista nito ang mga iyon, at sumasang-ayon ka sa bawat uri gamit ang `--stop-sessions` at `--end-terminals`. Sinasabi ng skill sa pi na gamitin lang ito pagkatapos mong sumang-ayon sa mismong aksyong iyon.

Magagawa pa rin ng pi ang anumang pinapayagan ng mga tool nito. Nagpoprotekta ang `--yes` laban sa mga pagkakamali, hindi laban sa taong may access sa computer mo.

## Anumang iba pang endpoint

Direktang tinatawag ng `pi-web-ctl api` ang HTTP API, gamit ang token mo:

```bash
pi-web-ctl api GET /api/version
```

Ang [listahan ng mga endpoint](https://github.com/ygncode/pi-web/blob/main/docs/architecture/backend.md#http-handler-map) ay bahagi ng dokumentasyon para sa mga developer. Maaari itong magbago sa bawat bersyon.
