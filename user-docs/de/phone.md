# pi auf dem Smartphone nutzen

Du kannst deine pi-Sitzungen auf dem Smartphone oder Tablet lesen und fortsetzen. pi läuft weiter auf deinem Computer. Das Smartphone zeigt die Seite, die pi-web bereitstellt, über eine private Verbindung.

[![Auf einem Smartphone wird eine Sitzung aus der Liste geöffnet, eine Nachricht gesendet und die Schritte der Antwort werden angezeigt](../assets/media/phone-poster-dark.webp)](../assets/media/phone-dark.mp4)

## Einrichten

1. **Installiere [Tailscale](https://tailscale.com/download)** auf deinem Computer und auf deinem Smartphone und melde dich auf beiden mit demselben Konto an. Es verbindet deine eigenen Geräte miteinander, egal wo sie sind.
2. **Aktiviere HTTPS** für dein Netzwerk, einmalig: Öffne die [DNS-Seite der Tailscale-Admin-Konsole](https://login.tailscale.com/admin/dns), aktiviere MagicDNS und dann HTTPS Certificates.
3. **Starte pi-web neu**, damit es Tailscale findet: Gib `/pi-web restart` in pi ein.
4. **Gib `/remote` in pi ein** und scanne den Code mit der Kamera deines Smartphones.

Der Code öffnet die Sitzung, in der du gerade bist. Er enthält dein Zugriffstoken, also gib kein Bild davon weiter. Dein Smartphone bleibt 30 Tage lang angemeldet.

> Unter Linux kann es sein, dass Tailscale pi-web nicht erlaubt, seine Adresse zu veröffentlichen. Führe einmal `sudo tailscale set --operator=$USER` aus und starte dann pi-web neu.

Steht noch etwas anderes im Weg? Siehe [Fernzugriff](remote-access.md).

## Zum Home-Bildschirm hinzufügen

Als App hat pi-web ein eigenes Symbol und nutzt den ganzen Bildschirm.

- **iPhone und iPad:** Öffne pi-web in Safari, tippe auf **Share** und dann auf **Add to Home Screen**.
- **Android:** Öffne pi-web in Chrome, öffne das Menü und dann **Add to Home screen** oder **Install app**.

## Eine Nachricht bekommen, wenn pi fertig ist

Aktiviere **Einstellungen → Benachrichtigungen → Benachrichtigen, wenn eine Antwort bereit ist** und erlaube Benachrichtigungen, wenn das Smartphone danach fragt. Wenn die Einstellung schon aktiviert ist, weil du sie auf einem anderen Gerät eingeschaltet hast, schalte sie auf dem Smartphone aus und wieder ein.

- Dafür brauchst du die HTTPS-Adresse von Tailscale oder die [piremotecontrol-Website](remote-access.md#the-piremotecontrol-website). Eine einfache `http://`-Adresse kann keine Benachrichtigungen an ein Smartphone senden.
- Auf einem iPhone oder iPad fügst du zuerst pi-web oder die Website zum Home-Bildschirm hinzu und aktivierst die Einstellung dort. Apple erlaubt Benachrichtigungen nur für Web-Apps auf dem Home-Bildschirm, ab iOS 16.4.
- **Bei [mehreren Rechnern](machines.md#notifications)** gelten sie für die Sitzungen auf allen und nennen den Rechner.
- Du bekommst sie auch, während du pi-web nutzt, außer du siehst dir gerade die Sitzung an, die fertig geworden ist.
- Wenn mehrere Sitzungen fertig werden, fasst pro Rechner eine Benachrichtigung sie mit ihrer Anzahl zusammen. Tippe darauf, um die neueste zu öffnen. Geplante Durchläufe haben eine eigene Benachrichtigung.
- Sitzungen, die [eine andere Sitzung gestartet hat](manage-sessions.md#what-you-are-told), benachrichtigen dich nicht einzeln, wenn sie fertig werden.
- Es gibt höchstens alle 30 Sekunden einen Benachrichtigungston.

Der Computer muss wach bleiben. Ein Laptop im Ruhezustand hält pi an und pi-web mit ihm.

## Was auf einem kleinen Bildschirm anders ist

- Die Seitenleiste mit Projekten und Sitzungen öffnest du mit der Schaltfläche oben links.
- Die Schritte eines Durchlaufs öffnen sich in einem Feld, das von unten hereinkommt.
- Wenn du eine Sitzung öffnest, bleibt die Tastatur zu, damit du lesen kannst. Tippe zum Schreiben auf das Nachrichtenfeld. Wenn der Cursor sofort dort stehen soll, aktiviere **Einstellungen → Sitzungsanzeige → Nachrichtenfeld auf Smartphones und Tablets fokussieren**.
- `Enter` auf der Smartphone-Tastatur beginnt eine neue Zeile. Zum Senden tippst du auf den Pfeil. Während pi arbeitet, kommt eine Nachricht in die Warteschlange; tippe auf den Pfeil in ihrer Zeile, um sie in den laufenden Durchlauf zu schicken.
- [Ein Terminal](browser-terminal.md), die Version und Updates findest du im Sitzungsmenü (**⋯**).

Wenn du pi-web wieder öffnest, zeigt es die Sitzung, die du auf diesem Gerät zuletzt verwendet hast. Wenn es diese Sitzung nicht mehr gibt, zeigt es die neueste. Eine Nachricht, die du noch nicht gesendet hattest, steht weiterhin im Feld.

Auf einem Tablet im Querformat bekommst du das Desktop-Layout, mit der Seitenleiste neben dem Chat.

![pi-web auf einem Tablet im Querformat: links die Seitenleiste und eine Frage von pi mit zwei Antworten zur Auswahl](../assets/media/ipad-dark.webp)

## Als Nächstes

- [Mit pi chatten](chat.md): Bilder, Befehle und die Richtung ändern, während pi arbeitet
- [Mehrere Rechner](machines.md): alle deine Computer in einer App
