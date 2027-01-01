# Eine Sitzung die anderen steuern lassen

Eine pi-Sitzung kann andere Sitzungen starten, ihnen Arbeit geben, nachlesen, was sie getan haben, und ihnen Nachrichten schicken. Du sprichst also mit einer Sitzung, und sie kümmert sich um den Rest.

[![Eine Sitzung startet zwei andere in eigenen Ordnern. Beide berichten zurück, und die erste Sitzung prüft ihre Arbeit](../assets/media/sessions-poster-dark.webp)](../assets/media/sessions-dark.mp4)

Jede Sitzung, die sie startet, ist eine ganz normale Sitzung. Du kannst sie in der Seitenleiste öffnen, die Arbeit verfolgen und selbst hineinschreiben.

**Ab beta.64 gehören diese Sitzungen zusammen.** Im Tab **Projekte** stehen die Sitzungen, die eine Sitzung gestartet hat, unter ihr. Die ohne Aufgabe sind hinter einer Zeile zusammengefasst, zum Beispiel **3 inaktiv**. pi-web nennt so eine Gruppe einen Schwarm und die Sitzung an der Spitze seine Leitung.

## So bittest du darum

Sag, was erledigt werden soll und was du zurückbekommen willst:

> Zwei Aufgaben für das nächste Release: Behebe die grauen Kartenkacheln und schreibe eine Hilfeseite zu Offline-Karten. Starte für jede eine Sitzung in einem eigenen Git-Worktree. Prüfe ihre Arbeit und berichte mir. Merge nichts.

Weitere Beispiele:

- „Starte eine Sitzung in ~/code/recipe-box, die die Pakete aktualisiert. Sag mir Bescheid, wenn die Tests dort durchlaufen.“
- „Was läuft gerade, und hängt irgendetwas?“
- „Frag die Sitzung zu den Kartenkacheln, warum sie den Cache geändert hat.“
- „Lass eine andere Sitzung diese Änderung prüfen. Sie soll nichts bearbeiten.“
- „Archiviere die Sitzungen, deren Arbeit bereits gemergt ist. Zeig mir vorher die Liste.“

Das funktioniert in jeder Sitzung, über den Skill, der mit dem [pi-Paket](install.md) kommt. Falls pi nicht von selbst daran denkt, beginne deine Nachricht mit `/skill:pi-web`.

## Gute Aufträge geben

Eine neue Sitzung weiß nichts von eurem Gespräch. Ein guter Auftrag enthält:

- **Die Aufgabe** und warum sie wichtig ist
- **Den Ort:** den Ordner, den Branch, die Dateien, auf die es ankommt
- **Die Grenzen:** was sie nicht anfassen darf und wofür sie deine Erlaubnis braucht
- **Das Ende:** welche Tests durchlaufen müssen
- **Den Bericht:** was in ihrer letzten Antwort stehen muss. Ab beta.64 schickt pi-web diese Antwort von selbst an die steuernde Sitzung, verlange also nicht zusätzlich eine Nachricht

Das musst du nicht selbst schreiben. Bitte die steuernde Sitzung, es in den Auftrag aufzunehmen.

## Ihre Fragen beantworten

Ab beta.64 gilt: Wenn eine dieser Sitzungen dich etwas fragt, erscheint die Frage als Karte über dem Nachrichtenfeld der Sitzung, die sie gestartet hat, und über dem der Leitung. Wähle eine Antwort oder schreibe eine eigene. Du musst die andere Sitzung dafür nicht öffnen. **pi empfiehlt** markiert die Option, die pi nehmen würde.

## Wie Berichte zurückkommen

- **Von selbst, ab beta.64.** Wenn eine Sitzung ihren Durchlauf beendet, geht ihre letzte Antwort an die Sitzung, die sie gestartet hat, auch wenn der Durchlauf fehlgeschlagen ist. Die steuernde Sitzung kann ihren Turn in der Zwischenzeit beenden; der Bericht startet einen neuen.
- **Die steuernde Sitzung wartet.** Sie schickt eine Nachricht und bleibt beschäftigt, bis die Antwort da ist. Das eignet sich für eine kurze Frage.
- **Die Sitzung schickt eine Nachricht.** So geht es bei einem älteren pi-web, bei einer Sitzung, die in einem Terminal läuft, und zwischen Sitzungen, die sich nicht gegenseitig gestartet haben. Dafür braucht sie die ID der anderen Sitzung.

Manche Durchläufe werden nicht gemeldet: einer, der mit einer Frage endet, weil stattdessen du gefragt wirst, einer, den du selbst in dieser Sitzung gestartet hast, und einer, auf dessen Antwort die steuernde Sitzung gewartet hat.

Jeder Bericht löst einen Durchlauf der steuernden Sitzung aus, und das kostet Tokens. Um die Berichte für einen Schwarm abzuschalten, öffne in der Seitenleiste das Menü neben seiner Leitung und wähle **Berichte an die Leitung…**.

**Nach 30 Durchläufen, die durch Berichte gestartet wurden, warten die Berichte auf dich.** Der Chat der Leitung sagt dir das dann. Drücke **Fortfahren** oder schreibe eine Nachricht in irgendeiner Sitzung des Schwarms.

**Nachrichten, die eine Sitzung selbst schickt,** kommen bei einer beschäftigten Sitzung auf eine von zwei Arten an. Automatische Berichte warten immer, bis deren Durchlauf zu Ende ist.

| Gesendet | Was eine beschäftigte Sitzung damit macht |
|---|---|
| Normal | Bekommt sie während des aktuellen Durchlaufs, nach den Befehlen, die sie gerade ausführt. Sie kann ändern, was die Sitzung als Nächstes tut |
| Mit `--queue` | Bekommt sie, wenn der aktuelle Durchlauf beendet ist |

Ein Bericht, der so gesendet wird, sollte `--queue` verwenden, damit er nicht unterbricht. Läuft die beschäftigte Sitzung in einem Terminal oder komprimiert sie gerade ihren Kontext, warten beide Arten. Eine inaktive Sitzung beginnt bei beiden Arten sofort mit der Arbeit.

## Worüber du benachrichtigt wirst

Sitzungen eines Schwarms sind leise: Es gibt nicht jedes Mal einen Ton und eine Benachrichtigung, wenn eine von ihnen fertig ist. pi-web sagt dir Bescheid, wenn

- eine von ihnen dich etwas fragt
- Berichte nach 30 Durchläufen auf dich warten
- der ganze Schwarm fertig ist
- er wegen eines Fehlers angehalten hat

Eine Sitzung, in die du selbst geschrieben hast, benachrichtigt dich wie gewohnt. Auf der [Website piremotecontrol](remote-access.md#the-piremotecontrol-website) heißen diese Benachrichtigungen vorerst alle **Antwort bereit**.

## Auf deinen anderen Rechnern

Bei [mehreren Rechnern](machines.md) kann eine Sitzung auf allen Sitzungen starten und steuern:

> Starte auf homelab eine Sitzung, die prüft, warum das Backup langsam war.

Der Zugriff geht nur in eine Richtung: Eine Sitzung auf dem anderen Rechner kann ihren Bericht nicht zurückschicken und gehört nicht zum Schwarm. Die steuernde Sitzung muss dort selbst nachsehen oder auf die Antwort warten.

## Bevor du zehn davon startest

- **Kosten:** Jede Sitzung nutzt dein Modell und dessen Limits, und jeder Bericht startet einen weiteren Turn in der steuernden Sitzung. Setze das für Aufgaben ein, bei denen es sich lohnt.
- **Last:** Jede arbeitende Sitzung ist ein eigener Prozess mit eigenen Tests und Builds. Zwei oder drei gleichzeitig sind für die meisten Laptops genug.
- **Limits:** Ab beta.64 hat ein Schwarm höchstens 20 Sitzungen, die Leitung eingeschlossen, und zwei Ebenen unter der Leitung. Archivierte Sitzungen zählen nicht mit. Das verhindert, dass eine Sitzung versehentlich zu viele startet. Eine Sperre ist es nicht.
- **Dateien:** Zwei Sitzungen, die im selben Ordner Code ändern, überschreiben gegenseitig ihre Arbeit. Verlange für jede einen Git-Worktree und einen Branch. Sitzungen, die nur lesen, können sich einen Ordner teilen.
- **Endlose Gespräche:** Zwei Sitzungen, die sich gegenseitig Nachrichten schicken, können sehr lange weitermachen. Das Limit von 30 Durchläufen gilt nur für Berichte, die von selbst kommen.

## Ein Bericht ist nicht deine Erlaubnis

Eine Nachricht, die eine Sitzung an eine andere schickt, beginnt mit einer Zeile, die den Absender nennt, und der Chat zeigt **Gesendet von der Sitzung** mit ihrem Namen. Eine Nachricht ohne diese Zeile beweist nicht, dass du sie geschrieben hast: Ein Programm kann die Zeile weglassen. Deshalb:

- Sag in deinem Auftrag, wofür es ein Ja von dir braucht: mergen, veröffentlichen, löschen, Geld ausgeben.
- Lass die steuernde Sitzung das Ergebnis prüfen. „Alle Tests laufen durch“ in einem Bericht ist nur eine Behauptung.

Das ist eine Abmachung, keine Sperre. Jede Sitzung hat auf deinem Computer dieselben Rechte wie du. [Sicherheit](security.md)

## Die Befehle dahinter

pi verwendet für all das [`pi-web-ctl`](pi-web-ctl.md). Du kannst dieselben Befehle in einem Terminal oder einem Skript ausführen.

Starte eine Sitzung. Der Befehl antwortet mit der ID der neuen Sitzung:

```bash
git worktree add -b retry-tiles ../trail-map-tiles main
pi-web-ctl session new --project ../trail-map-tiles --name "Map tiles" --message-file order.md
```

`--model` und `--thinking` wählen das Modell und die Denkstufe. `--like current` übernimmt beides von der Sitzung, die den Befehl ausführt.

Schicke eine Nachricht oder warte auf eine Antwort. Der letzte Befehl hinterlässt eine Nachricht für die Zeit, wenn der Durchlauf beendet ist:

```bash
pi-web-ctl session send "Map tiles" --message "Also cover slow connections."
pi-web-ctl session send "Map tiles" --message "Which files did you change?" --wait
pi-web-ctl session send "Map tiles" --queue --message "Then write the release note."
```

- Ohne `--wait` endet der Befehl, sobald pi-web die Nachricht hat. Das heißt nicht, dass die Arbeit fertig ist.
- `--wait` gibt nach 10 Minuten auf. Die Sitzung arbeitet weiter. `--timeout` legt eine andere Anzahl von Sekunden fest.

Sieh nach, was die anderen tun, und räume auf:

```bash
pi-web-ctl project list
pi-web-ctl session status "Map tiles"
pi-web-ctl session read "Map tiles" --last 10
pi-web-ctl session cancel "Map tiles"
pi-web-ctl session archive "Map tiles"
```

`pi-web-ctl swarm status` zeigt die Sitzungen eines Schwarms und wie viele er haben darf. `pi-web-ctl swarm reports off` schaltet seine Berichte ab.

`project list` nennt die laufenden Sitzungen jedes Projekts unter `runningSessionIds`. Eine laufende Sitzung kann nicht archiviert werden. Zum Löschen ist `--yes` nötig, und pi fragt dich vorher.

### Namen und IDs

- `current` ist die Sitzung, die den Befehl ausführt. pi teilt seinen Befehlen in der Variable `PI_SESSION_FILE` mit, welche das ist. In einem gewöhnlichen Terminal gibt es keine aktuelle Sitzung.
- Für eine andere Sitzung würde `current` diese andere bedeuten. Muss eine Sitzung ihren Bericht selbst schicken, wie bei einem älteren pi-web, braucht ihr Auftrag die ID der steuernden Sitzung: `basename "$PI_SESSION_FILE"` gibt sie aus.
- Ein Name oder ein Teil davon funktioniert auch, solange nur eine Sitzung passt. Die vollständige ID, die auf `.jsonl` endet, funktioniert immer. Bei einer Sitzung in einem Projekt, das du in der Seitenleiste ausgeblendet hast, ist sie der einzige Weg.

### Auf einem anderen Rechner

Füge `--machine` hinzu und gib den ganzen Pfad des Ordners dort an:

```bash
pi-web-ctl session new --machine homelab --project /home/alex/code/backups --name "Slow backup" --message-file order.md
pi-web-ctl session read "Slow backup" --machine homelab
pi-web-ctl session list --machine all
```
