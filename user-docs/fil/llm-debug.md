# Hayaang AI ang mag-ayos ng installation mo

Kung hindi gumagana ang pi-web, madalas na malalaman ng pi o ng ibang coding agent sa computer na iyon kung bakit. Ibigay sa kanya ang mensaheng ito:

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

Kailangang agent ito na kayang magpatakbo ng mga command doon, gaya ng pi mismo. Manghuhula lang ang isang chat website.

## Mga tala para sa agent

In-install ng user ang pi-web gamit ang `pi install npm:@ygncode/pi-web@beta`. Pinapatakbo nito ang [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh), o ang [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1) sa Windows. Sabihin sa user kung ano ang sira at kung ano ang gusto mong gawin, at hintayin ang pagpayag niya bago ka magbago ng anuman. Huwag kailanman i-print ang value ng `PI_WEB_TOKEN` o ng iba pang variable sa environment file.

**Ano ang mayroon sa gumaganang installation**

- Ang program: `~/.pi/agent/bin/pi-web`, o `/usr/local/bin/pi-web` para sa installation na walang pi. Ipinapakita ng `pi-web -version` ang version nito.
- Isang state file habang tumatakbo ito: `~/.pi/agent/pi-web/pi-web-state.json`, na may port, process ID at address sa Tailscale.
- Sagot sa `http://127.0.0.1:31415`. Ayos lang ang HTTP 401: ibig sabihin, may nakatakdang token.
- Ang folder na `~/.pi/agent/sessions`. Nag-e-exit ang pi-web na may error hangga't hindi pa ito nagagawa ng pi.
- Ang environment file na `~/.config/pi-web/env`, na may `PI_WEB_TOKEN` at isang `PATH` na naglalaman ng `pi`.

**Paano ito pinapaandar**

| System | Pinapaandar ng | Log |
|---|---|---|
| macOS | launchd, [com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | systemd user service, [pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | Run key, `~/.config/pi-web/pi-web-start.vbs` | Wala |

**Mga dapat suriin, ayon sa pagkakasunod-sunod**

1. Tumatakbo ba ang process, at ano ang mga huling linya ng log?
2. Sa pi-web ba ang port, o sa ibang program?
3. Nahahanap ba ng service ang `pi`? Ikumpara ang `PATH` sa environment file sa `command -v pi`.
4. Kung ibang device lang ang hindi makakonekta: gumagana ba ang `tailscale status`, nakalista ba ang port sa `tailscale serve status`, at naka-enable ba ang MagicDNS at HTTPS sa `https://login.tailscale.com/admin/dns`? Sa Linux, maaaring kailanganin ng `tailscale serve` ang `sudo tailscale set --operator=$USER`.
5. Kung may nawawalang model: variable ba ang login nito na nasa sariling mga file lang ng shell? Kung ganoon, kailangang nasa environment file din ito.

Kapag ni-restart ang pi-web, titigil ang mga run na sinimulan nito. Kung isa ka sa mga iyon, sabihin sa user na i-restart na lang ito gamit ang `/pi-web restart`.

Nasa [Ayusin ang mga karaniwang problema](troubleshooting.md) ang mga solusyon, at nasa [Mga opsyon, variable at file](configuration.md) ang lahat ng path.
