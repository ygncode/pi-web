# Eine Sitzung die anderen steuern lassen

Eine pi-Sitzung kann andere Sitzungen starten, ihnen Arbeit geben, nachlesen, was sie getan haben, und ihnen Nachrichten schicken. So kannst du mit einer einzigen Sitzung sprechen, und sie kümmert sich um den Rest.

[![Eine Sitzung startet zwei andere in eigenen Ordnern. Beide berichten zurück, und die erste Sitzung prüft ihre Arbeit](../assets/media/sessions-poster-dark.webp)](../assets/media/sessions-dark.mp4)

Jede Sitzung, die sie startet, ist eine ganz normale. Du kannst sie in der Seitenleiste öffnen, die Arbeit verfolgen und ihr selbst schreiben.

## Sag, was du willst

Sag, was erledigt werden soll und was du zurückbekommen willst:

> Zwei Aufgaben für das nächste Release: Behebe die grauen Kartenkacheln und schreibe eine Hilfeseite über Offline-Karten. Starte für jede eine Sitzung in einem eigenen Git-Worktree. Prüfe ihre Arbeit und berichte mir. Merge nichts.

Weitere Beispiele:

- „Starte eine Sitzung in ~/code/recipe-box, die die Pakete aktualisiert. Sag mir Bescheid, wenn ihre Tests durchlaufen.“
- „Was läuft gerade, und hängt irgendwo etwas?“
- „Frag die Sitzung zu den Kartenkacheln, warum sie den Cache geändert hat.“
- „Lass eine andere Sitzung diese Änderung prüfen. Sie soll nichts bearbeiten.“
- „Archiviere die Sitzungen, deren Arbeit gemergt ist. Zeig mir zuerst die Liste.“

Das funktioniert in jeder Sitzung, über den Skill, der mit dem [pi-Paket](install.md) kommt. Wenn pi nicht von selbst darauf kommt, beginne deine Nachricht mit `/skill:pi-web`.

## Gute Aufträge geben

Eine neue Sitzung weiß nichts von deinem Gespräch. Ein guter Auftrag enthält:

- **Die Aufgabe** und warum sie wichtig ist
- **Den Ort:** den Ordner, den Branch, die Dateien, auf die es ankommt
- **Die Grenzen:** was sie nicht anfassen darf und wofür sie deine Zustimmung braucht
- **Das Ende:** welche Tests durchlaufen müssen
- **Den Bericht:** was sie schicken soll und an welche Sitzung

Das musst du nicht selbst schreiben. Bitte die steuernde Sitzung, es in den Auftrag aufzunehmen.

## Wie Berichte zurückkommen

Es gibt zwei Wege:

- **Die Sitzung berichtet von sich aus.** Die steuernde Sitzung gibt ihr die eigene ID, und die andere schickt eine Nachricht dorthin, wenn sie fertig ist. Die steuernde Sitzung kann ihren Durchlauf inzwischen beenden. Der Bericht startet einen neuen. Bei langen Arbeiten ist das der bessere Weg.
- **Die steuernde Sitzung wartet.** Sie schickt eine Nachricht und bleibt beschäftigt, bis die Antwort da ist. Das eignet sich für eine kurze Frage.

Eine Nachricht an eine Sitzung, die schon arbeitet, kommt auf eine von zwei Arten an:

| Gesendet | Was eine beschäftigte Sitzung damit macht |
|---|---|
| Normal | Bekommt sie während des laufenden Durchlaufs, nach den Befehlen, die sie gerade ausführt. Die Nachricht kann ändern, was die Sitzung als Nächstes tut |
| Mit `--queue` | Bekommt sie, wenn der laufende Durchlauf beendet ist |

Berichte sollten `--queue` verwenden, damit sie nicht unterbrechen. Läuft die Sitzung in einem Terminal oder komprimiert sie gerade ihren Kontext, warten beide Arten. Eine untätige Sitzung beginnt bei beiden sofort zu arbeiten.

## Auf deinen anderen Rechnern

Mit [mehreren Rechnern](machines.md) kann eine Sitzung auf allen davon Sitzungen starten und steuern:

> Starte eine Sitzung auf homelab, die prüft, warum das Backup langsam war.

Der Zugriff geht nur in eine Richtung: Eine Sitzung auf dem anderen Rechner kann ihren Bericht nicht zurückschicken. Die steuernde Sitzung muss selbst dort nachsehen oder auf die Antwort warten.

## Bevor du zehn davon startest

- **Kosten:** Jede Sitzung nutzt dein Modell und dessen Limits, und jeder Bericht startet einen weiteren Durchlauf in der steuernden Sitzung. Setze das für Aufgaben ein, bei denen es sich lohnt.
- **Last:** Jede arbeitende Sitzung ist ein eigener Prozess mit eigenen Tests und Builds. pi-web setzt keine Grenze. Zwei oder drei gleichzeitig sind für die meisten Laptops reichlich.
- **Dateien:** Zwei Sitzungen, die im selben Ordner Code ändern, überschreiben sich gegenseitig die Arbeit. Verlange für jede einen eigenen Git-Worktree und Branch. Sitzungen, die nur lesen, können sich einen Ordner teilen.
- **Endloses Gerede:** Zwei Sitzungen, die einander antworten, können sehr lange weitermachen. Verlange einen Bericht am Ende, kein Gespräch.

## Ein Bericht ist nicht deine Zustimmung

Eine Nachricht von einer anderen Sitzung sieht genauso aus wie eine, die du selbst getippt hast. pi-web kennzeichnet nicht, wer sie geschickt hat. Deshalb:

- Sag in deinem Auftrag, wofür es ein Ja von dir braucht: mergen, veröffentlichen, löschen, Geld ausgeben.
- Bitte die Sitzungen, einen Bericht mit ihrem Namen zu beginnen, etwa *Bericht von Map tiles*.
- Lass die steuernde Sitzung das Ergebnis prüfen. „Alle Tests laufen durch“ in einem Bericht ist nur eine Behauptung.

Das ist eine Abmachung, keine Sperre. Jede Sitzung hat auf deinem Computer dieselben Rechte wie du. [Sicherheit](security.md)

## Die Befehle dahinter

pi nutzt für all das [`pi-web-ctl`](pi-web-ctl.md). Du kannst dieselben Befehle in einem Terminal oder Skript ausführen.

Eine Sitzung starten. Der Befehl antwortet mit der ID der neuen Sitzung:

```bash
git worktree add -b retry-tiles ../trail-map-tiles main
pi-web-ctl session new --project ../trail-map-tiles --name "Map tiles" --message-file order.md
```

`--model` und `--thinking` wählen das Modell. `--like current` übernimmt diese Einstellungen von der Sitzung, die den Befehl ausführt.

Eine Nachricht senden, auf eine Antwort warten oder einen Bericht hinterlassen:

```bash
pi-web-ctl session send "Map tiles" --message "Also cover slow connections."
pi-web-ctl session send "Map tiles" --message "Which files did you change?" --wait
pi-web-ctl session send SESSION_ID --queue --message "Report from Map tiles: done, 39 tests pass."
```

- Ohne `--wait` endet der Befehl, sobald pi-web die Nachricht hat. Das heißt nicht, dass die Arbeit erledigt ist.
- `--wait` gibt nach 10 Minuten auf. Die Sitzung arbeitet weiter. `--timeout` legt eine andere Anzahl von Sekunden fest.

Sehen, was die anderen tun, und aufräumen:

```bash
pi-web-ctl project list
pi-web-ctl session status "Map tiles"
pi-web-ctl session read "Map tiles" --last 10
pi-web-ctl session cancel "Map tiles"
pi-web-ctl session archive "Map tiles"
```

`project list` nennt die laufenden Sitzungen jedes Projekts unter `runningSessionIds`. Eine laufende Sitzung kann nicht archiviert werden. Zum Löschen ist `--yes` nötig, und pi fragt dich vorher.

### Namen und IDs

- `current` ist die Sitzung, die den Befehl ausführt. pi teilt seinen Befehlen in der Variable `PI_SESSION_FILE` mit, welche das ist. In einem normalen Terminal gibt es keine aktuelle Sitzung.
- Für eine andere Sitzung würde `current` eben diese andere bedeuten. Ein Auftrag braucht also die ID der steuernden Sitzung: `basename "$PI_SESSION_FILE"` gibt sie aus.
- Ein Name oder ein Teil davon funktioniert auch, solange nur eine Sitzung passt. Die vollständige ID, die auf `.jsonl` endet, funktioniert immer. Bei einer Sitzung in einem Projekt, das du in der Seitenleiste ausgeblendet hast, ist sie der einzige Weg.

### Auf einem anderen Rechner

Füge `--machine` hinzu und gib den ganzen Pfad des Ordners auf diesem Rechner an:

```bash
pi-web-ctl session new --machine homelab --project /home/alex/code/backups --name "Slow backup" --message-file order.md
pi-web-ctl session read "Slow backup" --machine homelab
pi-web-ctl session list --machine all
```
