# Mga opsyon, variable at file

Karamihan ng mga setting ay nasa pahina ng Settings. Nakalista sa pahinang ito ang mga itinatakda sa labas nito.

## Linya ng command

```bash
~/.pi/agent/bin/pi-web [options]
```

| Opsyon | Default | Ano ang ginagawa nito |
|---|---|---|
| `-p PORT` | `31415` | Ang port kung saan nakikinig ang pi-web |
| `-host ADDRESS` | `127.0.0.1` | Ang address kung saan nakikinig ang pi-web. Kailangan ng token ang anumang address maliban sa computer na ito |
| `-o` | | Binubuksan ang browser |
| `-headless` | | Hindi naghahatid ng mga web page, kundi ang kailangan lang ng [ibang pi-web](machines.md#turn-off-the-pages-of-a-machine) |
| `-insecure` | | Pinapayagan ang ibang address nang walang token. **Mapanganib**, para sa mga test lang. Gumagana lang sa mga IP address at sa [mga pangalan ng computer na ito](remote-access.md#your-local-network) |
| `-version` | | Ipinapakita ang bersyon |

Isang pi-web lang ang tumatakbo sa bawat pagkakataon. Kapag may `-host`, hindi sine-set up ng pi-web ang Tailscale.

Ginagamit ng [mga preview](preview.md) ang mga port mula 31420 hanggang 31519. Kung iba ang port ng pi-web, nagsisimula ang mga ito nang 5 ang taas mula roon.

### Palitan ang port

Ang port ng pi-web na nagsisimula sa pag-login ay nasa file na nagpapasimula rito.

**Linux:** patakbuhin ang `systemctl --user edit pi-web.service`, ilagay ang mga linyang ito at i-save. Pagkatapos, i-type ang `/pi-web restart` sa pi.

```ini
[Service]
ExecStart=
ExecStart=%h/.pi/agent/bin/pi-web -p 31500
```

**macOS:** palitan ang `31415` sa `~/Library/LaunchAgents/com.pi-web.plist`, pagkatapos ay i-type ang `/pi-web restart`. Ibinabalik ito sa dati ng bagong pag-install.

**Windows:** wala pang setting para dito.

## File ng environment

Binabasa ng pi-web ang `~/.config/pi-web/env` kapag nagsisimula ito sa pag-login, at ipinapasa ang mga variable sa pi. Nakukuha rin ng [terminal](browser-terminal.md) ang mga ito, maliban sa token. Ang bawat linya ay `NAME=value`, nang walang `export`:

```text
PI_WEB_TOKEN=your-token
PI_WEB_HEADLESS=1
CLAUDE_CODE_OAUTH_TOKEN=your-provider-token
```

Pagkatapos ng pagbabago, i-type ang `/pi-web restart` sa pi. Hindi binabasa ng pi-web ang file na ito kung mano-mano mo itong sinimulan sa macOS o Linux. Ang mga variable nito ay ang sa terminal kung saan mo ito sinimulan.

| Variable | Ano ang ginagawa nito |
|---|---|
| `PI_WEB_TOKEN` | Ang access token. Kung wala ito, sumasagot lang ang pi-web sa computer na ito, at tinatanggihan ang anumang dumarating sa pamamagitan ng Tailscale o proxy |
| `PI_WEB_HEADLESS` | Ang `1` ay katumbas ng `-headless` |
| `PI_CODING_AGENT_DIR` | Kung saan inilalagay ng pi ang data nito, kung wala sa `~/.pi/agent` |
| `PATH` | Kung saan hahanapin ang `pi`, `git` at `gh`. Sine-save ng installer ang dati mong `PATH` |

Hinahanap ng pi-web ang mga session sa folder na `sessions` sa loob ng data folder ng pi. Kung ang mga session lang ang inilipat mo, gamit ang `PI_CODING_AGENT_SESSION_DIR` o `--session-dir`, hindi mahahanap ng pi-web ang mga ito.

Para sa installer, itinatakda ng `PI_WEB_INSTALL_DIR` ang folder kung saan ilalagay ang program.

## Mga file

| Path | Ano ang laman nito |
|---|---|
| `~/.pi/agent/sessions/` | Ang iyong mga session. Ang pi ang nagsusulat ng mga ito; nagdaragdag ang pi-web ng mga pangalan at label |
| `~/.pi/agent/archives/` | Mga naka-archive na session |
| `~/.pi/agent/pi-web.sqlite` | Mga setting, iskedyul, tala, anotasyon at mensaheng nasa pila |
| `~/.pi/agent/pi-web/themes/` | Ang iyong mga tema |
| `~/.pi/agent/pi-web/machines.json` | Ang iba mo pang machine at ang mga token ng mga ito |
| `~/.pi/agent/pi-web/session-key` | Ang key na nagpapanatiling naka-sign in ang iyong mga browser. Kung wala ito, kailangang mag-sign in ulit ang lahat |
| `~/.pi/agent/pi-web/remote.json` | Ang key para sa [website na piremotecontrol](remote-access.md#the-piremotecontrol-website), kung ikinonekta mo ang computer na ito. Panatilihin itong lihim |
| `~/.pi/agent/pi-web/previews.json` | Ang iyong [mga preview](preview.md) |
| `~/.pi/agent/pi-web/pi-web-state.json` | Ang port at address ng tumatakbong pi-web |
| `~/.pi/agent/bin/pi-web` | Ang program |
| `~/.config/pi-web/env` | Ang mga variable sa itaas |

Para sa backup, kopyahin ang `~/.pi/agent` at `~/.config/pi-web`. Nasa mga ito ang iyong mga token at login, kaya itago ang kopya sa ligtas na lugar.

## Mga limitasyon

| Ano | Limitasyon |
|---|---|
| Isang larawan | 10 MB |
| Isang mensahe kasama ang mga larawan nito | 32 MB |
| Mga larawang naghihintay sa pila ng isang session | Mga 48 MB |
| Mga hindi pa naipapadalang mensahe na nakatago sa browser | Ang 50 pinakabago, hanggang 30 araw |
| Mga terminal na sabay-sabay na nakabukas | 8 |
| Isang file sa [tab na Mga File](follow-work.md#look-through-the-files-of-a-project) | 1 MB ng text |
| Isang kahilingang [ipaliwanag ang isang diff](review-changes.md#ask-for-an-explanation) | Mga 24 KB |
| Idle na proseso ng pi ng isang session | Nagtatapos pagkalipas ng 10 minuto, at nagsisimula ulit sa susunod na mensahe |
