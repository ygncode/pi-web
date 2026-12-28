# pi auf dem Smartphone nutzen

Du kannst deine pi-Sitzungen auf dem Smartphone oder Tablet lesen und fortsetzen. pi läuft weiter auf deinem Computer. Das Smartphone zeigt die Seite, die pi-web bereitstellt, über eine private Verbindung.

[![Auf einem Smartphone wird eine Sitzung aus der Liste geöffnet, eine Nachricht gesendet und die Schritte der Antwort werden angezeigt](../assets/media/phone-poster-dark.webp)](../assets/media/phone-dark.mp4)

## Einrichten

1. **Installiere [Tailscale](https://tailscale.com/download)** auf deinem Computer und deinem Smartphone und melde dich auf beiden mit demselben Konto an. Es verbindet deine eigenen Geräte miteinander, egal wo sie sind.
2. **Aktiviere HTTPS** für dein Netzwerk, das ist nur einmal nötig: Öffne die [DNS-Seite der Tailscale-Admin-Konsole](https://login.tailscale.com/admin/dns), aktiviere MagicDNS und dann HTTPS Certificates.
3. **Starte pi-web neu**, damit es Tailscale findet: Gib in pi `/pi-web restart` ein.
4. **Gib in pi `/remote` ein** und scanne den Code mit der Kamera deines Smartphones.

Der Code öffnet die Sitzung, in der du gerade bist. Er enthält dein Zugriffstoken, teile also kein Foto davon. Dein Smartphone bleibt 30 Tage lang angemeldet.

> Unter Linux lässt Tailscale pi-web seine Adresse eventuell nicht veröffentlichen. Führe einmal `sudo tailscale set --operator=$USER` aus und starte dann pi-web neu.

Klappt etwas anderes nicht? Siehe [Fernzugriff](remote-access.md).

## Zum Home-Bildschirm hinzufügen

Als App hat pi-web ein eigenes Symbol und nutzt den ganzen Bildschirm.

- **iPhone und iPad:** Öffne pi-web in Safari, tippe auf **Share** und dann auf **Add to Home Screen**.
- **Android:** Öffne pi-web in Chrome, öffne das Menü und dann **Add to Home screen** oder **Install app**.

## Eine Nachricht bekommen, wenn pi fertig ist

Aktiviere **Einstellungen → Benachrichtigungen → Benachrichtigen, wenn eine Antwort bereit ist** und erlaube Benachrichtigungen, wenn das Smartphone danach fragt. Ist die Einstellung schon an, weil du sie auf einem anderen Gerät aktiviert hast, schalte sie auf dem Smartphone aus und wieder ein.

- Dafür brauchst du die HTTPS-Adresse von Tailscale. Eine einfache `http://`-Adresse kann keine Benachrichtigungen an ein Smartphone senden.
- Auf einem iPhone oder iPad fügst du pi-web zuerst zum Home-Bildschirm hinzu und aktivierst die Einstellung dort. Apple erlaubt Benachrichtigungen nur für Web-Apps auf dem Home-Bildschirm, ab iOS 16.4.

Der Computer muss wach bleiben. Geht ein Laptop in den Ruhezustand, pausiert pi und damit auch pi-web.

## Was auf kleinen Bildschirmen anders ist

- Die Seitenleiste mit Projekten und Sitzungen öffnest du mit der Schaltfläche oben links.
- Die Schritte eines Durchlaufs öffnen sich in einem Blatt, das von unten erscheint.
- `Enter` auf der Smartphone-Tastatur beginnt eine neue Zeile. Zum Senden tippst du auf den Pfeil. Während pi arbeitet, kommt eine Nachricht in die Warteschlange. Tippe auf den Pfeil in ihrer Zeile, um sie in den laufenden Durchlauf zu schicken.

Auf einem Tablet im Querformat bekommst du das Desktop-Layout mit der Seitenleiste neben dem Chat.

![pi-web auf einem Tablet im Querformat: links die Seitenleiste und eine Frage von pi mit zwei Antworten zur Auswahl](../assets/media/ipad-dark.webp)

## Wie es weitergeht

- [Mit pi chatten](chat.md): Bilder, Befehle und die Richtung ändern, während pi arbeitet
- [Mehrere Rechner](machines.md): alle deine Computer in einer App
