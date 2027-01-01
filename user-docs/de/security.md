# Ist pi-web sicher?

pi-web läuft auf deinem Computer und lässt sich standardmäßig nur dort öffnen. Das Risiko liegt in dem, was es steuert: **Wer dein pi-web öffnen kann, kann pi mit deinen Rechten Befehle ausführen und Dateien lesen lassen.** Behandle Adresse und Token wie einen SSH-Schlüssel.

## Wer es öffnen kann

- pi-web lauscht auf `127.0.0.1`. Diese Adresse erreichen nur Programme auf demselben Computer.
- Mit Tailscale und einem Token können es auch Geräte in deinem Tailscale-Netzwerk öffnen, und zwar über HTTPS. Ohne Token veröffentlicht pi-web dort keine Adresse. Hat Tailscale die Adresse noch von einem früheren Start, weist pi-web alle ab, die von dort kommen.
- Hinter einem eigenen Proxy braucht pi-web ein Token.
- Auf jeder anderen Adresse startet es ohne Token nicht, es sei denn, du erzwingst es mit `--insecure`.

Das Token ist das einzige Schloss. Es gibt keine getrennten Benutzer: Alle, die das Token haben, sehen alle Sitzungen und können alles tun. Wer sich ein pi-web teilt, teilt sich den Computer.

Ohne Token kann jeder Benutzer desselben Computers pi-web öffnen und Befehle in deinem Namen ausführen. Das Installationsprogramm legt ein Token fest. Falls du es entfernt hast und andere den Computer benutzen, lege wieder eines fest.

## Das Terminal und Befehle

Das [Terminal](browser-terminal.md) ist standardmäßig eingeschaltet, und [`!` im Nachrichtenfeld](chat.md#run-a-command-yourself) führt einen Befehl aus. Beides verschafft niemandem Zugriff, der ihn nicht schon hatte: Wer dein pi-web öffnen kann, konnte pi auch bisher schon bitten, etwas auszuführen. Es gibt aber Unterschiede:

- **Einschränkungen, die du in pi eingerichtet hast, gelten nicht für das Terminal,** zum Beispiel eine Erweiterung, die bestimmte Befehle blockiert. Bei `!` muss eine Erweiterung auch Befehle prüfen, die du selbst eingibst, nicht nur die Werkzeuge von pi.
- **Keine Sitzung zeichnet auf, was im Terminal passiert.** Die Ausgabe von `!` und `!!` wird in der Sitzungsdatei gespeichert.
- pi und das Modell sehen das Terminal nicht. Das Modell bekommt die Ausgabe von `!` mit deiner nächsten Nachricht, die von `!!` dagegen nicht.

Du kannst das Terminal unter **Einstellungen → Terminal** ausschalten. Wer pi-web benutzen kann, kann es auch wieder einschalten.

## So bleibt es sicher

- Stelle pi-web nicht ins öffentliche Internet: keine Portweiterleitung, kein Tailscale Funnel, kein öffentlicher Proxy. Dafür wurde es nicht gebaut.
- Gib den Code und den Link, die `/remote` anzeigt, nicht weiter. Sie enthalten das Token.
- Gerät verloren? Ändere das Token mit `/pi-web set-token`, starte pi-web neu und entferne das Gerät aus Tailscale.
- Nicht gesendete Texte und Bilder liegen bis zu 30 Tage unverschlüsselt in dem Browser, in dem du sie eingegeben hast. Wer dieses Browserprofil benutzen kann, kann sie lesen. Leere das Nachrichtenfeld auf einem Computer, den du mit anderen teilst.
- Wer dein Konto auf der [piremotecontrol-Website](remote-access.md#the-piremotecontrol-website) benutzen kann, hat deine Rechte auf jedem Computer, den du damit verbunden hast, und kann dort [ein Update von pi-web starten](remote-access.md#update-pi-web-from-the-website). Schütze dieses Konto wie einen SSH-Schlüssel.
- Füge einen Rechner unter [Mehrere Rechner](machines.md) nur hinzu, wenn er dir gehört.
- Eine Sitzung kann andere starten und steuern, und ihre Nachrichten sehen aus wie deine. Sag, was deine Zustimmung braucht. [Sitzung steuert Sitzungen](manage-sessions.md#a-report-is-not-your-approval)
- Um einzuschränken, worauf pi zugreifen kann, führe es unter einem eigenen Benutzer, in einem Container oder in einer virtuellen Maschine aus. pi hat [eine Seite dazu](https://pi.dev/docs/latest/security).

## Was deinen Computer verlässt

pi-web hat keine Konten, keine Nutzungsstatistik und keinen eigenen Server, es sei denn, du verbindest diesen Computer mit der [piremotecontrol-Website](remote-access.md#the-piremotecontrol-website). Diese Verbindungen gibt es:

| Wohin | Wofür |
|---|---|
| Dein Modellanbieter | pi sendet deine Nachrichten, alles, was es dafür liest, und die Ausgabe von `!`-Befehlen. Wenn du ein Modell für Sitzungstitel auswählst, bekommt es die Nachricht, nach der es die Sitzung benennt. [Explain](review-changes.md#ask-for-an-explanation) im Diff sendet die Änderung oder die markierten Zeilen und den Dateinamen, aber nur, wenn du darauf drückst |
| npm sowie GitHub für die Versionshinweise | pi-web fragt alle sechs Stunden nach der neuesten Version |
| GitHub | `gh` sucht den Pull Request zu dem Branch, auf dem du bist |
| Der Push-Dienst deines Browsers | Nur bei eingeschalteten Benachrichtigungen: ein kurzes „Response ready“, der Name des Rechners oder Zeitplans und um welche Sitzung es geht. Auf dem Weg zu deinem Gerät ist alles verschlüsselt |
| Deine anderen Rechner | Nur die, die du hinzugefügt hast |
| Die piremotecontrol-Website | Nur wenn du diesen Computer verbunden hast: alles, was du dort siehst und tust |

Mit einem Modell, das auf deinem eigenen Computer läuft, verlassen deine Nachrichten ihn nicht.

**Die piremotecontrol-Website kann lesen, was durch sie hindurchgeht:** Chats, Antworten, Dateien und Befehlsausgaben. Sie gibt an, nichts davon zu speichern. pi-web kann das nicht überprüfen. Verbinde einen Computer also nur, wenn du der Website vertraust. Was sie tatsächlich speichert, steht auf [ihrer Datenschutzseite](https://app.piremotecontrol.com/privacy).

**Explain sucht nicht nach Geheimnissen in einer Datei.** Es lehnt Dateien mit bekannten Namen ab, etwa `.env` oder `id_rsa`. Ein Passwort oder Schlüssel in einer gewöhnlichen Datei wird mitgesendet.

## Was pi-web zu deinem Schutz tut

- Es prüft das Token in konstanter Zeit. Das Cookie, das deinen Browser angemeldet hält, enthält das Token nicht, und Skripte auf der Seite können es nicht lesen.
- Zugriff auf das Terminal haben nur die eigenen Seiten von pi-web und, bei Computern, die du damit verbunden hast, die [piremotecontrol-Website](remote-access.md#open-a-terminal-through-the-website). Das Terminal der Website zeigt nur Shells, die über die Website gestartet wurden. Das schützt deine anderen Shells nicht vor jemandem, der dein Konto benutzen kann: Der Chat führt Befehle mit den Rechten deines Benutzers aus.
- [Vorschauen](preview.md) sind standardmäßig ausgeschaltet. pi-web entfernt sein Token und sein Cookie aus allem, was an die App geht. Eine bösartige Seite in einer App könnte dich in Firefox trotzdem von pi-web abmelden.
- Es lehnt ab, was andere Websites senden, auch ohne Token: Änderungen ebenso wie das Lesen von Sitzungen, Dateien und Live-Aktualisierungen. Ein Link auf einer anderen Website kann trotzdem eine Seite von pi-web öffnen.
- Ohne Token akzeptiert es nur Namen, die es kennt, auch mit `--insecure`. Sonst könnte eine Website einen eigenen Namen auf deinen Computer zeigen lassen.
- Der Chat zeigt Bilder, Videos, Webseiten und Markdown-Dokumente von überall auf dem Computer, wenn pi sie erstellt oder erwähnt, denn pi kann sie ohnehin lesen. Dateien mit Schlüsseln und Anmeldedaten werden nicht angezeigt. Bilder aus dem Web werden nicht von selbst geladen.
- HTML-Dateien aus einer Sitzung werden in der Vorschau als eigene Seiten angezeigt. Sie können weder pi-web noch dein Token lesen. Ihre Skripte laufen, können Inhalte aus dem Web laden und können Dateien im Ordner der Seite und darunter lesen, ausgenommen versteckte Dateien und Dateien mit Anmeldedaten. In deinem Home-Ordner bekommen sie gar keine Datendateien. Eine solche Seite könnte das, was sie liest, ins Web senden. Öffne die Vorschau nur bei Seiten, denen du vertraust.
- Wenn du dir ein Projekt ansiehst, startet das keine Programme, die in dessen Git-Einstellungen stehen. pi selbst und das Terminal verwenden Git wie gewohnt.
- Der Tab „Dateien“ und der Diff zeigen die Dateien nicht an, in denen pi und pi-web ihre eigenen Anmeldedaten aufbewahren, etwa `auth.json` und das Zugriffstoken. Das ist kein Schloss: Wer dein pi-web benutzen kann, kann sie trotzdem über pi, einen Befehl oder das Terminal lesen.
- Sein Protokoll lässt weg, was pi und Erweiterungen zu einem Fehler melden, weil das einen Schlüssel enthalten kann. Der Browser zeigt es dir an. Protokolle von beta.49 und älter können solche Meldungen noch enthalten.
- Ein anderer Rechner kann ihm Daten senden, aber keine Seiten oder Skripte.

**Eines solltest du wissen:** Browser senden dieses Cookie an jedes Programm unter demselben Hostnamen, egal auf welchem Port. Ein bösartiges Programm dort kann sich damit Zugang zu pi-web verschaffen. Öffne unter dem Hostnamen von pi-web also nur Programme, denen du vertraust. Vorschauen sind davor geschützt.

## Ein Problem melden

Bitte veröffentliche Sicherheitsprobleme nicht. Nutze [die private Meldung bei GitHub](https://github.com/ygncode/pi-web/security/advisories/new).

Der Code ist unter der MIT-Lizenz offen, du kannst das alles also [selbst](https://github.com/ygncode/pi-web) überprüfen.
