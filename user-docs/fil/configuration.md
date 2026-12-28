# Mga opsyon, variable at file

Karamihan ng mga bagay ay itinatakda sa pahina ng Settings. Nakalista sa pahinang ito ang mga itinatakda sa labas nito.

## Command line

```bash
~/.pi/agent/bin/pi-web [options]
```

| Opsyon | Default | Ginagawa nito |
|---|---|---|
| `-p PORT` | `31415` | Ang port na pakikinggan |
| `-host ADDRESS` | `127.0.0.1` | Ang address na pakikinggan. Kailangan ng token sa anumang hindi ang computer na ito |
| `-o` | | Binubuksan ang browser |
| `-headless` | | Walang inihahaing web page, ang kailangan lang ng [isa pang pi-web](machines.md#turn-off-the-pages-of-a-machine) |
| `-insecure` | | Pinapayagan ang ibang address nang walang token. **Delikado**, pang-test lang |
| `-version` | | Ipinapakita ang bersyon |

Isang pi-web lang ang tumatakbo sa isang pagkakataon. Kapag may `-host`, hindi ise-set up ng pi-web ang Tailscale.

### Palitan ang port

Ang port ng pi-web na nagsisimula sa pag-login ay nasa file na nagpapasimula rito.

**Linux:** patakbuhin ang `systemctl --user edit pi-web.service`, ilagay ang mga linyang ito at i-save. Pagkatapos ay i-type ang `/pi-web restart` sa pi.

```ini
[Service]
ExecStart=
ExecStart=%h/.pi/agent/bin/pi-web -p 31500
```

**macOS:** palitan ang `31415` sa `~/Library/LaunchAgents/com.pi-web.plist`, saka i-type ang `/pi-web restart`. Ibinabalik ito sa dati ng bagong installation.

**Windows:** wala pang setting para rito.

## Environment file

Binabasa ng pi-web ang `~/.config/pi-web/env` kapag nagsimula ito sa pag-login, at ipinapasa ang mga variable sa pi. Bawat linya ay `NAME=value`, nang walang `export`:

```text
PI_WEB_TOKEN=your-token
PI_WEB_HEADLESS=1
CLAUDE_CODE_OAUTH_TOKEN=your-provider-token
```

Pagkatapos ng pagbabago, i-type ang `/pi-web restart` sa pi. Hindi binabasa ng pi-web na mano-mano mong pinatakbo sa macOS o Linux ang file na ito. Ang mga variable nito ay galing sa terminal kung saan mo ito pinatakbo.

| Variable | Ginagawa nito |
|---|---|
| `PI_WEB_TOKEN` | Ang access token. Kung wala ito, sa computer na ito lang sumasagot ang pi-web |
| `PI_WEB_HEADLESS` | Ang `1` ay kapareho ng `-headless` |
| `PI_CODING_AGENT_DIR` | Kung saan itinatago ng pi ang data nito, kung wala sa `~/.pi/agent` |
| `PATH` | Kung saan hahanapin ang `pi`, `git` at `gh`. Sine-save ng installer ang dati mong gamit |

Hinahanap ng pi-web ang mga session sa folder na `sessions` sa data folder ng pi. Kung ang mga session lang ang inilipat mo, gamit ang `PI_CODING_AGENT_SESSION_DIR` o `--session-dir`, hindi makikita ng pi-web ang mga iyon.

Para sa installer, itinatakda ng `PI_WEB_INSTALL_DIR` ang folder na paglalagyan ng program.

## Mga file

| Path | Ano ang laman |
|---|---|
| `~/.pi/agent/sessions/` | Ang mga session mo. Ang pi ang nagsusulat sa mga ito; nagdadagdag ang pi-web ng mga pangalan at label |
| `~/.pi/agent/archives/` | Mga session na nasa Arkibo |
| `~/.pi/agent/pi-web.sqlite` | Mga setting, iskedyul, note, anotasyon at mensaheng nakapila |
| `~/.pi/agent/pi-web/themes/` | Ang mga theme mo |
| `~/.pi/agent/pi-web/machines.json` | Ang iba mo pang machine at ang mga token nila |
| `~/.pi/agent/pi-web/pi-web-state.json` | Ang port at address ng tumatakbong pi-web |
| `~/.pi/agent/bin/pi-web` | Ang program |
| `~/.config/pi-web/env` | Ang mga variable sa itaas |

Para sa backup, kopyahin ang `~/.pi/agent` at `~/.config/pi-web`. Nandoon ang mga token at login mo, kaya itago nang maayos ang kopya.

## Mga limitasyon

| Ano | Limitasyon |
|---|---|
| Isang larawan | 10 MB |
| Isang mensahe kasama ang mga larawan nito | 32 MB |
| Mga larawang naghihintay sa pila ng isang session | Mga 48 MB |
| Nakatengga na pi process ng isang session | Natatapos pagkalipas ng 10 minuto, at nagsisimula ulit sa susunod na mensahe |
