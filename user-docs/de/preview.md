# Vorschau einer laufenden App

pi baut eine Website, und du möchtest sie dir auf dem Handy ansehen. Die **Vorschau** öffnet eine App, die auf demselben Computer wie pi-web läuft, zum Beispiel einen Dev-Server, in deinem Browser.

## Eine App öffnen

1. Schalte **Einstellungen → Vorschau** ein. Standardmäßig ist sie ausgeschaltet.
2. Starte deine App, zum Beispiel mit `npm run dev` im [Terminal](browser-terminal.md), oder bitte pi darum.
3. Gib den Port ein, den die App verwendet, etwa `5173`, und wähle **Hinzufügen**.
4. Wähle **Öffnen**. Die App öffnet sich in einem neuen Tab.

Die Liste zeigt für jede App, ob sie läuft. pi-web startet und beendet keine Apps. Wenn eine App nicht mehr läuft, starte sie neu und lade ihren Tab neu.

**Schließen** beendet eine einzelne Vorschau, **Alle schließen** beendet alle. Die App selbst läuft weiter.

## Die App neben dem Chat sehen

Solange die Vorschau eingeschaltet ist, steht sie auch in jeder Sitzung auf diesem Computer bereit:

- **Am Computer oder auf einem Tablet im Querformat** ist sie der Tab **Vorschau** auf der rechten Seite. Ziehe am Rand, um die Breite zu ändern. Wenn wenig Platz ist, wird die Projektliste ausgeblendet, solange der Tab geöffnet ist.
- **Auf dem Handy oder einem Tablet im Hochformat** wählst du **Vorschau** im Sitzungsmenü (**⋯**). Sie füllt den ganzen Bildschirm.
- **Klicke auf einen Link** wie `http://localhost:5173` im Chat, um diese App in der Vorschau zu sehen. Falls die App noch nicht in der Liste steht, wird sie dadurch hinzugefügt.

Wenn die App nicht mehr läuft, weist die Vorschau darauf hin und zeigt sie wieder an, sobald sie läuft. **pi bitten, sie zu starten** schreibt eine Nachricht für dich, sendet sie aber nicht ab.

**pi kann dir eine App auch selbst zeigen**, solange die Vorschau eingeschaltet ist. Unter der Antwort von pi steht dann ein Button mit dem Namen der App. Am Computer oder auf einem Tablet im Querformat öffnet sich die Vorschau außerdem von selbst, wenn du gerade diese Sitzung ansiehst. Auf dem Handy tippst du auf den Button.

Wenn pi-web eine App nicht mehr anzeigt, weil sie immer wieder die Tastatureingaben an sich gezogen hat, kann pi sie nicht zurückholen. Du kannst es, mit **Wieder anzeigen** oder dem Button.

Wenn du oder pi in einer Sitzung eine App hinzufügt, wird ihre Vorschau geschlossen, sobald du diese Sitzung archivierst oder löschst.

## Wer sie öffnen kann

- **Mit Tailscale und einem Token** können alle deine Geräte eine Vorschau öffnen. Sie müssen in deinem Tailscale-Netzwerk und bei pi-web angemeldet sein.
- **Ohne beides** lässt sich eine Vorschau nur auf dem Computer selbst öffnen.

**Öffne nur Apps in der Vorschau, denen du vertraust.** Wenn eine App neben dem Chat immer wieder die Tastatureingaben an sich zieht, während du woanders tippst, zeigt pi-web sie nicht mehr an und weist dich darauf hin. **Wieder anzeigen** holt sie zurück, aber was du in der App eingegeben hattest, ist weg. Ein oder zwei Buchstaben können vorher bei der App ankommen, und eine App, die dabei langsam vorgeht, wird nicht bemerkt.

Eine Vorschau ist nie öffentlich. pi-web hält sein eigenes Token und seine Anmeldung von der App fern. [Mehr zur Sicherheit](security.md)

## Was nicht funktioniert

- Apps auf deinen [anderen Rechnern](machines.md) und in Sitzungen dort. Öffne stattdessen pi-web auf dem jeweiligen Rechner.
- Seiten, die etwas von einem zweiten Server unter `localhost` laden, zum Beispiel von einer API auf einem anderen Port.
- Anmeldedienste, die nur zu `localhost` zurückleiten.
- Live Reload, wenn die App dafür einen festen Port vorgibt. Ansonsten funktioniert es.

Jede App bekommt eine eigene Adresse mit einem Port zwischen 31420 und 31519. Diese Adresse behält sie, sodass sich der Browser merkt, was die App gespeichert hat.
