# Hayaang ayusin ng AI ang iyong pag-install

Kung hindi gumagana ang pi-web, kadalasang malalaman ng pi o ng ibang coding agent sa computer na iyon kung bakit. Ibigay dito ang mensaheng ito:

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

Kailangang isang agent ito na nakakapagpatakbo ng mga command doon, tulad ng mismong pi. Manghuhula lang ang isang chat website.

## Mga tala para sa agent

Na-install ng user ang pi-web gamit ang `pi install npm:@ygncode/pi-web@beta`. Pinapatakbo nito ang [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh), o ang [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1) sa Windows, pero **hindi sa npm 12**, tingnan sa ibaba. Sabihin sa user kung ano ang mali at kung ano ang gusto mong gawin tungkol dito, at hintayin ang kanilang pagsang-ayon bago ka magbago ng kahit ano. Huwag kailanman i-print ang value ng `PI_WEB_TOKEN` o ng iba pang mga variable sa environment file.

**Kung ano ang mayroon sa gumaganang pag-install**

- Ang program: `~/.pi/agent/bin/pi-web`, o `/usr/local/bin/pi-web` para sa pag-install na walang pi. Ipi-print ng `pi-web -version` ang bersyon nito.
- Isang state file habang tumatakbo ito: `~/.pi/agent/pi-web/pi-web-state.json`, na may port, process ID, at Tailscale address.
- Isang tugon sa `http://127.0.0.1:31415`. Ayos lang ang HTTP 401: ibig sabihin nito ay may nakatakdang token.
- Ang folder na `~/.pi/agent/sessions`. Magsasara ang pi-web nang may error hanggang sa magawa ito ng pi.
- Ang environment file na `~/.config/pi-web/env`, na may `PI_WEB_TOKEN` at isang `PATH` na naglalaman ng `pi`.

**Sa npm 12, nawawala o luma ang program**

Tingnan ang `npm -v`. Hindi pinapatakbo ng npm 12 ang installer ng isang package hanggang sa aprubahan ito ng user, kahit na sinasabi ng pi na "Installed". Hilingin sa user na i-type ang `/pi-web install` sa pi sa isang terminal. Gumagana ito mula beta.49 pataas, walang ginagawa sa isang browser session, at nagtatanong muna bago palitan ang mas lumang program.

Sa package na beta.48 o mas luma, inaaprubahan ng mga command na ito ang bersyong iyon at pinapatakbo ang installer nito:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Nire-restart ng mga ito ang pi-web kung tumatakbo ito. Para sa pag-install gamit ang `pi install -l`, gamitin ang folder na `.pi/npm` ng proyekto. Nasubukan lang ang lahat ng ito sa Linux.

**Paano ito sinisimulan**

| System | Sinisimulan ng | Log |
|---|---|---|
| macOS | launchd, [com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | systemd user service, [pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | Run key sa Windows registry, `~/.config/pi-web/pi-web-start.vbs` | Wala |

**Mga pagsusuri, sa ganitong pagkakasunod-sunod**

1. Nandoon ba ang program, at ito ba ang bersyon ng package? Kung hindi, tingnan kung npm 12 ito.
2. Tumatakbo ba ang proseso, at ano ang mga huling linya ng log?
3. Sa pi-web ba nakalaan ang port, o sa ibang program?
4. Mahahanap ba ng service ang `pi`? Ikumpara ang `PATH` sa environment file sa `command -v pi`.
5. Kung ibang device lang ang hindi makakonekta: gumagana ba ang `tailscale status`, nakalista ba ang port sa `tailscale serve status`, at naka-enable ba ang MagicDNS at HTTPS sa `https://login.tailscale.com/admin/dns`? Sa Linux, maaaring mangailangan ang `tailscale serve` ng `sudo tailscale set --operator=$USER`.
6. Kung may nawawalang model: ang kredensyal sa pag-login ba nito ay isang variable na nasa mga sariling file lang ng shell? Kailangan din itong nasa environment file.

Pinatitigil ng pag-restart ng pi-web ang mga pagpapatakbo na sinimulan nito. Kung isa ka sa mga iyon, sabihin sa user na i-restart na lang ito gamit ang `/pi-web restart`.

Nasa [Ayusin ang mga karaniwang problema](troubleshooting.md) ang mga solusyon, at nasa [Mga opsyon, variable at file](configuration.md) ang lahat ng path.
