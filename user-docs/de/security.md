# Ist pi-web sicher?

pi-web läuft auf deinem Computer und ist standardmäßig nur dort erreichbar. Das Risiko liegt in dem, was es steuert: **Wer dein pi-web öffnen kann, kann pi anweisen, Befehle auszuführen und Dateien mit deinen Rechten zu lesen.** Behandle Adresse und Token wie einen SSH-Schlüssel.

## Wer es öffnen kann

- pi-web lauscht auf `127.0.0.1`. Das erreichen nur Programme auf demselben Computer.
- Mit Tailscale und einem Token können auch Geräte in deinem Tailscale-Netzwerk pi-web über HTTPS öffnen. Ohne Token veröffentlicht pi-web dort keine Adresse.
- Auf jeder anderen Adresse startet pi-web nicht ohne Token, es sei denn, du erzwingst den Start mit `--insecure`.

Das Token ist das einzige Schloss. Es gibt keine getrennten Benutzer: Jeder mit dem Token sieht alle Sitzungen und kann alles tun. Wer sich ein pi-web teilt, teilt sich den Computer.

## So bleibt es sicher

- Stelle pi-web nicht ins öffentliche Internet: keine Portweiterleitung, kein Tailscale Funnel, kein öffentlicher Proxy. Dafür ist es nicht gebaut.
- Gib den Code und den Link, den `/remote` anzeigt, nicht weiter. Beide enthalten das Token.
- Gerät verloren? Ändere das Token mit `/pi-web set-token`, starte pi-web neu und entferne das Gerät aus Tailscale.
- Füge nur dann einen Rechner unter [Mehrere Rechner](machines.md) hinzu, wenn er dir gehört.
- Eine Sitzung kann andere starten und steuern, und ihre Nachrichten sehen aus wie deine. Lege fest, was deine Zustimmung braucht. [Eine Sitzung steuert andere](manage-sessions.md#a-report-is-not-your-approval)
- Um zu begrenzen, worauf pi zugreifen kann, starte es mit einem eigenen Benutzer oder in einem Container oder einer virtuellen Maschine. pi hat dazu [eine eigene Seite](https://pi.dev/docs/latest/security).

## Was deinen Computer verlässt

pi-web hat keine Konten, keine Analyse-Daten über die Nutzung und keinen eigenen Server. Diese Verbindungen gibt es:

| Wohin | Wofür |
|---|---|
| Dein Modellanbieter | pi sendet deine Nachrichten und das, was es dafür liest. Wenn du ein Modell für Sitzungstitel wählst, bekommt es den Text, nach dem es eine Sitzung benennt |
| npm und GitHub für die Versionshinweise | pi-web fragt alle sechs Stunden nach der neuesten Version |
| GitHub | `gh` sucht den Pull Request des Branches, auf dem du gerade bist |
| Der Push-Dienst deines Browsers | Nur bei eingeschalteten Benachrichtigungen: ein kurzes „Response ready“, verschlüsselt, auf dem Weg zu deinem Gerät |
| Deine anderen Rechner | Nur die, die du hinzugefügt hast |

Bei einem Modell, das auf deinem eigenen Computer läuft, verlassen deine Nachrichten und Dateien den Computer nicht.

## Was pi-web zu deinem Schutz tut

- Es prüft das Token in konstanter Zeit und speichert es in einem Cookie, das Skripte auf der Seite nicht lesen können.
- Es lehnt Änderungen ab, die von anderen Websites kommen, auch ohne Token.
- HTML-Dateien aus einer Sitzung werden in einer Sandbox als Vorschau angezeigt. Sie können weder pi-web noch dein Token lesen und nichts aus dem Netzwerk laden. In Firefox, Safari und älteren Versionen von Chrome und Edge kann ein Skript in so einer Datei trotzdem den Inhalt der Datei selbst nach außen senden. Zeige nur Dateien in der Vorschau an, denen du vertraust.
- Ein anderer Rechner kann ihm Daten senden, aber keine Seiten und keine Skripte.

## Ein Problem melden

Bitte melde Sicherheitsprobleme nicht öffentlich. Nutze die [private Meldung von GitHub](https://github.com/ygncode/pi-web/security/advisories/new).

Der Code ist unter der MIT-Lizenz offen, du kannst das alles also [selbst prüfen](https://github.com/ygncode/pi-web).
