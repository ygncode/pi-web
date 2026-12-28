# pi-web von einem anderen Gerät aus öffnen

pi-web lauscht nur auf deinem eigenen Computer. Um es von woanders zu öffnen, nutze einen dieser Wege:

| Weg | Gut für | HTTPS | Benachrichtigungen auf dem Smartphone |
|---|---|---|---|
| [Tailscale](#tailscale) (empfohlen) | Deine eigenen Geräte, von überall | Ja | Ja |
| [Dein Heim- oder Büronetzwerk](#your-local-network) | Ein kurzer Blick aus dem Nebenzimmer | Nein | Nein |
| [SSH-Tunnel](#ssh-tunnel) | Ein Server, den du schon per SSH erreichst | Nein | Nein |

> Wer pi-web öffnen kann, kann pi Befehle auf diesem Computer ausführen lassen. Halte das Token geheim und stelle pi-web nicht ins öffentliche Internet. [Mehr zur Sicherheit](security.md)

## Tailscale

[Tailscale](https://tailscale.com) verbindet deine Geräte in einem privaten Netzwerk. pi-web nutzt **Tailscale Serve**, um dort eine HTTPS-Adresse zu bekommen, die nur Geräte in deinem Netzwerk öffnen können.

1. Installiere Tailscale auf beiden Geräten und melde dich an.
2. Aktiviere in den [DNS-Einstellungen der Admin-Konsole](https://login.tailscale.com/admin/dns) MagicDNS und HTTPS Certificates.
3. Gib in pi `/pi-web restart` ein.
4. Gib `/remote` ein, um einen Code zum Scannen zu bekommen, oder `/pi-web status` für die Adresse.
5. Wenn sich die Adresse nicht öffnen lässt, führe `tailscale serve status` in einem Terminal aus. Dort muss Port 31415 aufgeführt sein. Falls nicht, fehlt einer der Schritte oben.

Die Adresse sieht so aus: `https://your-computer.your-network.ts.net:31415`. pi-web richtet sie bei jedem Start ein, solange Tailscale läuft und ein Token gesetzt ist. Das Installationsprogramm erstellt ein Token für dich.

**Unter macOS** öffne die Tailscale-App, bestätige, was sie anfragt, und melde dich an, bevor du pi-web neu startest.

**Unter Linux** kann `tailscale serve` eine Berechtigung brauchen. Erteile sie deinem Benutzer einmalig:

```bash
sudo tailscale set --operator=$USER
```

**Der Port ist belegt?** Wenn Tailscale auf Port 31415 schon etwas anderes bereitstellt, lässt pi-web es unangetastet und vermerkt das in seinem Log. [Ändere den Port von pi-web](configuration.md#change-the-port).

## Dein lokales Netzwerk

Starte pi-web mit einem Token auf der Adresse, die dein Computer im Netzwerk hat:

```bash
TOKEN=$(openssl rand -hex 16); echo "Token: $TOKEN"
PI_WEB_TOKEN=$TOKEN ~/.pi/agent/bin/pi-web --host 192.168.1.50
```

Öffne dann `http://192.168.1.50:31415` auf dem anderen Gerät und gib das Token ein.

- Ohne Token weigert sich pi-web, auf so einer Adresse zu starten. `--insecure` schaltet diese Prüfung ab. Dann kann jeder im Netzwerk Befehle auf deinem Computer ausführen, also nutze das nur für Tests.
- Die Verbindung ist nicht verschlüsselt. Mach das nur in einem Netzwerk, dem du vertraust.
- Stoppe zuerst das pi-web, das im Hintergrund läuft, mit `/pi-web stop`.

## SSH-Tunnel

Wenn du einen Computer per SSH erreichst, brauchst du sonst nichts:

```bash
ssh -L 31415:127.0.0.1:31415 you@your-server
```

Solange diese Verbindung offen ist, zeigt `http://127.0.0.1:31415` auf deinem Computer das pi-web des Servers. Wenn du pi-web auf beiden laufen hast, nimm einen anderen ersten Port, etwa `-L 31500:127.0.0.1:31415`.

## Das Zugriffstoken

Das Token steht in `~/.config/pi-web/env` als `PI_WEB_TOKEN`.

| In pi | Was es macht |
|---|---|
| `/pi-web token` | Zeigt das Token an |
| `/pi-web set-token NEW` | Ändert es. Führe danach `/pi-web restart` aus |

Ein Browser fragt einmal nach dem Token und merkt es sich 30 Tage lang. Nachdem du es geändert hast, muss jedes Gerät das neue eingeben. So sperrst du auch ein verlorenes Smartphone aus.

Skripte können das Token als Header senden, `Authorization: Bearer TOKEN` oder `X-Pi-Token: TOKEN`. Für die meisten Skripte ist [pi-web-ctl](pi-web-ctl.md) einfacher.
