# Ipaayos sa AI ang iyong installation

Kung hindi gumagana ang pi-web, madalas na kayang alamin ng pi o ng ibang coding agent sa computer na iyon kung bakit. Ibigay dito ang mensaheng ito:

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

Dapat ay agent ito na kayang magpatakbo ng mga command doon, gaya ng pi mismo. Manghuhula lang ang isang chat website.

## Mga tala para sa agent

In-install ng user ang pi-web gamit ang `pi install npm:@ygncode/pi-web@beta`. Pinapatakbo nito ang [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh), o ang [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1) sa Windows, pero **hindi sa npm 12**, tingnan sa ibaba. Sabihin sa user kung ano ang mali at kung ano ang gusto mong gawin tungkol dito, at hintayin ang pagsang-ayon niya bago ka magbago ng anuman. Huwag na huwag i-print ang value ng `PI_WEB_TOKEN` o ng iba pang variable sa environment file.

**Ano ang mayroon sa gumaganang installation**

- Ang program: `~/.pi/agent/bin/pi-web`, o `/usr/local/bin/pi-web` para sa installation na walang pi. Ipinapakita ng `pi-web -version` ang bersyon nito.
- Isang state file habang tumatakbo ito: `~/.pi/agent/pi-web/pi-web-state.json`, na may port, process ID at Tailscale address.
- Isang sagot sa `http://127.0.0.1:31415`. Ayos lang ang HTTP 401: ibig sabihin nito ay may nakatakdang token. Ang HTTP 403 na may "runs without a token" sa Tailscale address ay nangangahulugang wala ang `PI_WEB_TOKEN`.
- Ang folder na `~/.pi/agent/sessions`. Mula beta.60, ginagawa ito ng pi-web kung wala pa ito; ang mas lumang bersyon ay humihinto nang may error hangga't hindi pa ito nagagawa ng pi. Kung nakatakda ang `PI_CODING_AGENT_DIR`, dapat ay mayroon na ang folder na iyon: hindi ito ginagawa ng pi-web, at humihinto ito nang may error na nagsasabi kung aling folder iyon.
- Ang environment file na `~/.config/pi-web/env`, na may `PI_WEB_TOKEN` at isang `PATH` na naglalaman ng `pi`.

**Sa npm 12, nawawala o luma ang program**

Tingnan ang `npm -v`. Hindi pinapatakbo ng npm 12 ang installer ng isang package hangga't hindi ito inaaprubahan ng user, kahit sinasabi ng pi na "Installed". Hilingin sa user na i-type ang `/pi-web install` sa pi sa isang terminal. Gumagana ito mula beta.49, walang ginagawa sa session sa browser, at nagtatanong muna bago palitan ang mas lumang program.

Kung ang package ay beta.48 o mas luma, inaaprubahan ng mga command na ito ang bersyong iyon at pinapatakbo ang installer nito:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Nire-restart ng mga ito ang pi-web kung tumatakbo ito. Para sa installation gamit ang `pi install -l`, gamitin ang folder na `.pi/npm` ng proyekto. Sa Linux lang nasubukan ang lahat ng ito.

**Paano ito sinisimulan**

| System | Sinisimulan ng | Log |
|---|---|---|
| macOS | launchd, [com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | systemd user service, [pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | Run key ng Windows registry, `~/.config/pi-web/pi-web-start.vbs` | Wala |

**Mga dapat suriin, ayon sa pagkakasunod-sunod na ito**

1. Naroon ba ang program, at ito ba ang bersyon ng package? Kung hindi, tingnan kung npm 12 ang gamit.
2. Tumatakbo ba ang process, at ano ang mga huling linya ng log?
3. Sa pi-web ba ang port, o sa ibang program?
4. Nahahanap ba ng service ang `pi`? Ihambing ang `PATH` sa environment file sa `command -v pi`.
5. Kung ibang device lang ang hindi makakonekta: gumagana ba ang `tailscale status`, nakalista ba ang port sa `tailscale serve status`, at naka-enable ba ang MagicDNS at HTTPS sa `https://login.tailscale.com/admin/dns`? Sa Linux, maaaring kailanganin ng `tailscale serve` ang `sudo tailscale set --operator=$USER`.
6. Kung may nawawalang model: ang credential ba nito ay variable na nasa sariling mga file lang ng shell? Kung oo, dapat ay nasa environment file din ito.

Kapag ni-restart ang pi-web, hihinto ang mga run na sinimulan nito. Kung isa ka sa mga iyon, sabihin sa user na siya na ang mag-restart nito gamit ang `/pi-web restart`.

Nasa [Ayusin ang mga karaniwang problema](troubleshooting.md) ang mga solusyon, at nasa [Mga opsyon, variable at file](configuration.md) ang lahat ng path.
