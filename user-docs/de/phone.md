# pi auf dem Handy nutzen

Du kannst deine pi-Sitzungen auf dem Handy oder Tablet lesen und fortsetzen. pi läuft weiter auf deinem Computer. Das Handy zeigt die Seite, die pi-web über eine private Verbindung ausliefert.

[![Auf einem Handy wird eine Sitzung aus der Liste geöffnet, eine Nachricht gesendet und die Schritte der Antwort werden angezeigt](../assets/media/phone-poster-dark.webp)](../assets/media/phone-dark.mp4)

## Einrichten

1. **Installiere [Tailscale](https://tailscale.com/download)** auf deinem Computer und auf deinem Handy und melde dich auf beiden mit demselben Konto an. Es verbindet deine eigenen Geräte miteinander, egal wo sie sind.
2. **Aktiviere HTTPS** einmalig für dein Netzwerk: Öffne die [DNS-Seite der Tailscale-Admin-Konsole](https://login.tailscale.com/admin/dns), aktiviere MagicDNS und dann HTTPS Certificates.
3. **Starte pi-web neu**, damit es Tailscale findet: Gib `/pi-web restart` in pi ein.
4. **Gib `/remote` in pi ein** und scanne den Code mit der Kamera deines Handys.

Der Code öffnet die Sitzung, in der du gerade bist. Er enthält dein Zugriffstoken, also teile kein Bild davon. Dein Handy bleibt 30 Tage lang angemeldet.

> Unter Linux erlaubt Tailscale pi-web unter Umständen nicht, seine Adresse zu veröffentlichen. Führe einmal `sudo tailscale set --operator=$USER` aus und starte dann pi-web neu.

Steht noch etwas anderes im Weg? Siehe [Fernzugriff](remote-access.md).

## Zum Home-Bildschirm hinzufügen

Als App hat pi-web ein eigenes Symbol und nutzt den ganzen Bildschirm.

- **iPhone und iPad:** Öffne pi-web in Safari, tippe auf **Share** und dann auf **Add to Home Screen**.
- **Android:** Öffne pi-web in Chrome, öffne das Menü und wähle **Add to Home screen** oder **Install app**.

## Eine Nachricht bekommen, wenn pi fertig ist

Aktiviere **Einstellungen → Benachrichtigungen → Benachrichtigen, wenn eine Antwort bereit ist** und erlaube Benachrichtigungen, wenn das Handy danach fragt. Ist die Einstellung schon aktiv, weil du sie auf einem anderen Gerät eingeschaltet hast, schalte sie auf dem Handy aus und wieder ein.

- Dafür brauchst du die HTTPS-Adresse von Tailscale. Eine einfache `http://`-Adresse kann keine Benachrichtigungen an ein Handy senden.
- Auf einem iPhone oder iPad füge pi-web zuerst zum Home-Bildschirm hinzu und aktiviere die Einstellung dort. Apple erlaubt Benachrichtigungen nur für Web-Apps auf dem Home-Bildschirm, ab iOS 16.4.

Der Computer muss wach bleiben. Ein Laptop im Ruhezustand pausiert pi und damit auch pi-web.

## Was auf einem kleinen Bildschirm anders ist

- Die Seitenleiste mit Projekten und Sitzungen öffnest du mit der Schaltfläche oben links.
- Die Schritte eines Durchlaufs öffnen sich in einem Panel von unten.
- `Enter` auf der Handytastatur beginnt eine neue Zeile. Zum Senden tippe auf den Pfeil. Während pi arbeitet, kommt eine Nachricht in die Warteschlange. Tippe auf den Pfeil in ihrer Zeile, um sie in den laufenden Durchlauf zu schicken.

Auf einem Tablet im Querformat bekommst du das Desktop-Layout mit der Seitenleiste neben dem Chat.

![pi-web auf einem Tablet im Querformat: links die Seitenleiste und eine Frage von pi mit zwei Antworten zur Auswahl](../assets/media/ipad-dark.webp)

## Wie es weitergeht

- [Mit pi chatten](chat.md): Bilder, Befehle und die Richtung ändern, während pi arbeitet
- [Mehrere Rechner](machines.md): alle deine Computer in einer App
