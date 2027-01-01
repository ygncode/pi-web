# Mga opsyon, variable at file

Karamihan ng mga bagay ay itinatakda sa page na Settings. Nakalista sa page na ito ang mga itinatakda sa labas nito.

## Linya ng utos

```bash
~/.pi/agent/bin/pi-web [options]
```

| Opsyon | Default | Ang ginagawa nito |
|---|---|---|
| `-p PORT` | `31415` | Ang port na pakikinggan |
| `-host ADDRESS` | `127.0.0.1` | Ang address na pakikinggan. Kailangan ng token sa anumang address na hindi para sa computer na ito lang |
| `-o` | | Binubuksan ang browser |
| `-headless` | | Walang ipinapakitang web page, ang kailangan lang ng [ibang pi-web](machines.md#turn-off-the-pages-of-a-machine) ang ibinibigay |
| `-insecure` | | Pinapayagan ang ibang address nang walang token. **Delikado**, para sa mga test lang. Gumagana lang sa mga IP address at sa [mga pangalan ng computer na ito](remote-access.md#your-local-network) |
| `-version` | | Ipinapakita ang bersyon |

Isang pi-web lang ang puwedeng tumakbo nang sabay. Kapag may `-host`, hindi sine-set up ng pi-web ang Tailscale.

Ginagamit ng [mga preview](preview.md) ang mga port mula 31420 hanggang 31519. Kung iba ang port ng pi-web, nagsisimula sila sa 5 na mas mataas doon.

### Palitan ang port

Ang port ng pi-web na nagsisimula sa pag-log in ay nakasulat sa file na nagpapatakbo rito.

**Linux:** patakbuhin ang `systemctl --user edit pi-web.service`, ilagay ang mga linyang ito at i-save. Pagkatapos, i-type ang `/pi-web restart` sa pi.

```ini
[Service]
ExecStart=
ExecStart=%h/.pi/agent/bin/pi-web -p 31500
```

**macOS:** palitan ang `31415` sa `~/Library/LaunchAgents/com.pi-web.plist`, pagkatapos ay i-type ang `/pi-web restart`. Ibinabalik ito sa dati ng bagong pag-install.

**Windows:** wala pang setting para dito.

## File ng environment

Binabasa ng pi-web ang `~/.config/pi-web/env` kapag nagsimula ito sa pag-log in, at ipinapasa ang mga variable sa pi. Nakukuha rin ng [terminal](browser-terminal.md) ang mga ito, maliban sa token. Bawat linya ay `NAME=value`, na walang `export`:

```text
PI_WEB_TOKEN=your-token
PI_WEB_HEADLESS=1
CLAUDE_CODE_OAUTH_TOKEN=your-provider-token
```

Pagkatapos ng pagbabago, i-type ang `/pi-web restart` sa pi. Hindi binabasa ang file na ito ng pi-web na mano-mano mong pinatakbo sa macOS o Linux. Ang mga variable nito ay ang sa terminal na pinagpatakbuhan mo.

| Variable | Ang ginagawa nito |
|---|---|
| `PI_WEB_TOKEN` | Ang Token para sa access. Kapag wala ito, sa computer na ito lang sumasagot ang pi-web, at tinatanggihan ang anumang dumadaan sa Tailscale o sa proxy |
| `PI_WEB_HEADLESS` | Ang `1` ay kapareho ng `-headless` |
| `PI_CODING_AGENT_DIR` | Kung saan itinatago ng pi ang data nito, kung wala sa `~/.pi/agent` |
| `PATH` | Kung saan hahanapin ang `pi`, `git`, `gh` at mga program na kailangan ng mga extension ng pi. Sine-save ng installer ang dati mong `PATH`. Mula beta.64, naghahanap din ang pi-web sa `~/.local/bin`, at sa Windows ay sa `%APPDATA%\npm` |

Hinahanap ng pi-web ang mga session sa folder na `sessions` sa loob ng folder ng data ng pi. Kung ang mga session lang ang inilipat mo, gamit ang `PI_CODING_AGENT_SESSION_DIR` o `--session-dir`, hindi makikita ng pi-web ang mga ito.

Para sa installer, itinatakda ng `PI_WEB_INSTALL_DIR` ang folder na paglalagyan ng program.

## Mga File

| Path | Ang laman nito |
|---|---|
| `~/.pi/agent/sessions/` | Ang mga session mo. Ang pi ang sumusulat ng mga ito; nagdadagdag ang pi-web ng mga pangalan at label |
| `~/.pi/agent/archives/` | Mga session na nasa Arkibo |
| `~/.pi/agent/pi-web.sqlite` | Mga setting, iskedyul, note, anotasyon at mensaheng nasa pila |
| `~/.pi/agent/pi-web/themes/` | Ang mga tema mo |
| `~/.pi/agent/pi-web/machines.json` | Ang iba mo pang machine at ang mga token nila |
| `~/.pi/agent/pi-web/session-key` | Ang key na nagpapanatiling naka-sign in ang mga browser mo. Kapag wala ito, kailangang mag-sign in ulit ang lahat |
| `~/.pi/agent/pi-web/remote.json` | Ang key para sa [website ng piremotecontrol](remote-access.md#the-piremotecontrol-website), kung ikinonekta mo ang computer na ito. Panatilihin itong lihim |
| `~/.pi/agent/pi-web/previews.json` | Ang [mga preview](preview.md) mo |
| `~/.pi/agent/pi-web/pi-web-state.json` | Ang port at address ng tumatakbong pi-web |
| `~/.pi/agent/bin/pi-web` | Ang program |
| `~/.config/pi-web/env` | Ang mga variable sa itaas |

Para sa backup, kopyahin ang `~/.pi/agent` at `~/.config/pi-web`. Nasa mga ito ang mga token at login mo, kaya itago nang ligtas ang kopya.

## Mga limitasyon

| Ano | Limitasyon |
|---|---|
| Isang larawan | 10 MB |
| Isang mensahe kasama ang mga larawan nito | 32 MB |
| Mga larawang naghihintay sa pila ng isang session | Humigit-kumulang 48 MB |
| Mga hindi pa naipadalang mensaheng nakatago sa browser | Ang 50 pinakabago, hanggang 30 araw |
| Mga terminal na sabay-sabay na nakabukas | 8 |
| Isang file sa [tab na Mga File](follow-work.md#look-through-the-files-of-a-project) | 1 MB ng text |
| Isang kahilingan para [ipaliwanag ang isang diff](review-changes.md#ask-for-an-explanation) | Humigit-kumulang 24 KB |
| Nakatenggang proseso ng pi ng isang session | Natatapos pagkalipas ng 10 minuto, at nagsisimula ulit sa susunod na mensahe |
