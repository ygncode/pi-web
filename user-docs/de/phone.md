# pi auf dem Smartphone nutzen

Du kannst deine pi-Sitzungen auf dem Smartphone oder Tablet lesen und fortsetzen. pi läuft weiter auf deinem Computer. Das Smartphone zeigt die Seite, die pi-web über eine private Verbindung bereitstellt.

[![Auf einem Smartphone wird eine Sitzung aus der Liste geöffnet, eine Nachricht gesendet und die Schritte der Antwort werden angezeigt](../assets/media/phone-poster-dark.webp)](../assets/media/phone-dark.mp4)

## Einrichten

1. **Installiere [Tailscale](https://tailscale.com/download)** auf deinem Computer und auf deinem Smartphone und melde dich auf beiden mit demselben Konto an. Tailscale verbindet deine eigenen Geräte miteinander, egal wo sie sind.
2. **Aktiviere HTTPS** einmalig für dein Netzwerk: Öffne die [DNS-Seite der Tailscale-Admin-Konsole](https://login.tailscale.com/admin/dns), aktiviere MagicDNS und dann HTTPS Certificates.
3. **Starte pi-web neu**, damit es Tailscale findet: Gib in pi `/pi-web restart` ein.
4. **Gib in pi `/remote` ein** und scanne den Code mit der Kamera deines Smartphones.

Der Code öffnet die Sitzung, in der du gerade bist. Er enthält dein Zugriffs-Token, teile also kein Bild davon. Dein Smartphone bleibt 30 Tage lang angemeldet.

> Unter Linux erlaubt Tailscale pi-web möglicherweise nicht, seine Adresse zu veröffentlichen. Führe einmal `sudo tailscale set --operator=$USER` aus und starte dann pi-web neu.

Klappt etwas anderes nicht? Sieh unter [Fernzugriff](remote-access.md) nach.

## Zum Home-Bildschirm hinzufügen

Als App hat pi-web ein eigenes Symbol und nutzt den ganzen Bildschirm.

- **iPhone und iPad:** Öffne pi-web in Safari, tippe auf **Share** und dann auf **Add to Home Screen**.
- **Android:** Öffne pi-web in Chrome, öffne das Menü und tippe dann auf **Add to Home screen** oder **Install app**.

## Eine Nachricht bekommen, wenn pi fertig ist

Aktiviere **Einstellungen → Benachrichtigungen → Benachrichtigen, wenn eine Antwort bereit ist** und erlaube Benachrichtigungen, wenn das Smartphone danach fragt. Ist die Einstellung schon aktiv, weil du sie auf einem anderen Gerät eingeschaltet hast, schalte sie auf dem Smartphone aus und wieder ein.

- Dafür brauchst du die HTTPS-Adresse von Tailscale oder die [piremotecontrol-Website](remote-access.md#the-piremotecontrol-website). Eine einfache `http://`-Adresse kann keine Benachrichtigungen an ein Smartphone senden.
- Auf dem iPhone oder iPad fügst du zuerst pi-web oder die Website zum Home-Bildschirm hinzu und aktivierst die Einstellung dort. Apple erlaubt Benachrichtigungen ab iOS 16.4 nur für Web-Apps auf dem Home-Bildschirm.
- **Bei [mehreren Rechnern](machines.md#notifications)** gilt die Einstellung für die Sitzungen auf allen und die Benachrichtigung nennt den Rechner.
- Du bekommst sie auch, während du pi-web nutzt, außer du siehst dir gerade die Sitzung an, die fertig geworden ist.
- Werden mehrere Sitzungen fertig, zählt eine Benachrichtigung pro Rechner sie zusammen. Tippe darauf, um die neueste zu öffnen. Geplante Ausführungen haben eine eigene Benachrichtigung.
- Ein Benachrichtigungston kommt höchstens alle 30 Sekunden.

Der Computer muss wach bleiben. Geht ein Laptop in den Ruhezustand, pausiert pi und damit auch pi-web.

## Was auf einem kleinen Bildschirm anders ist

- Die Seitenleiste mit Projekten und Sitzungen öffnest du mit dem Button oben links.
- Die Schritte einer Ausführung öffnen sich in einem Bereich, der von unten hereinfährt.
- Wenn du eine Sitzung öffnest, bleibt die Tastatur zu, damit du lesen kannst. Tippe zum Schreiben auf das Nachrichtenfeld. Wenn der Cursor gleich dort stehen soll, aktiviere **Einstellungen → Sitzungsanzeige → Nachrichtenfeld auf Smartphones und Tablets fokussieren**.
- `Enter` auf der Smartphone-Tastatur beginnt eine neue Zeile. Zum Senden tippst du auf den Pfeil. Während pi arbeitet, kommt eine Nachricht in die Warteschlange. Tippe auf den Pfeil in ihrer Zeile, um sie in die laufende Ausführung zu senden.
- [Ein Terminal](browser-terminal.md), die Version und Updates findest du im Sitzungsmenü (**⋯**).

Wenn du pi-web wieder öffnest, zeigt es die Sitzung, die du auf diesem Gerät zuletzt verwendet hast. Gibt es diese Sitzung nicht mehr, zeigt es die neueste. Eine noch nicht gesendete Nachricht steht weiterhin im Feld.

Auf einem Tablet im Querformat bekommst du das Desktop-Layout mit der Seitenleiste neben dem Chat.

![pi-web auf einem Tablet im Querformat: links die Seitenleiste und eine Frage von pi mit zwei Antworten zur Auswahl](../assets/media/ipad-dark.webp)

## Wie es weitergeht

- [Mit pi chatten](chat.md): Bilder, Befehle und die Richtung ändern, während pi arbeitet
- [Mehrere Rechner](machines.md): alle deine Computer in einer App
