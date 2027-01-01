# Eine Sitzung die anderen steuern lassen

Eine pi-Sitzung kann andere Sitzungen starten, ihnen Arbeit geben, lesen, was sie getan haben, und ihnen Nachrichten schicken. So kannst du mit einer einzigen Sitzung reden, und sie kümmert sich um den Rest.

[![Eine Sitzung startet zwei andere in eigenen Ordnern. Beide berichten zurück, und die erste Sitzung prüft ihre Arbeit](../assets/media/sessions-poster-dark.webp)](../assets/media/sessions-dark.mp4)

Jede Sitzung, die sie startet, ist eine ganz normale Sitzung. Du kannst sie in der Seitenleiste öffnen, die Arbeit verfolgen und selbst in die Sitzung schreiben.

**Ab beta.64 gehören diese Sitzungen zusammen.** Im Tab **Projekte** stehen die Sitzungen, die eine Sitzung gestartet hat, unter ihr. Die, die nichts zu tun haben, sind in einer Zeile zusammengefasst, etwa **3 idle**. pi-web nennt so eine Gruppe einen Schwarm und die Sitzung an der Spitze seine Leitung.

## Sag, was du willst

Sag, was erledigt werden soll und was du zurückbekommen möchtest:

> Zwei Aufgaben für das nächste Release: Repariere die grauen Kartenkacheln und schreib eine Hilfeseite über Offline-Karten. Starte für jede eine Sitzung in einem eigenen Git-Worktree. Prüfe ihre Arbeit und berichte mir. Merge nichts.

Weitere Beispiele:

- „Starte eine Sitzung in ~/code/recipe-box, die die Pakete aktualisiert. Sag mir Bescheid, wenn die Tests dort durchlaufen.“
- „Was läuft gerade, und hängt irgendwo etwas?“
- „Frag die Sitzung zu den Kartenkacheln, warum sie den Cache geändert hat.“
- „Lass eine andere Sitzung diese Änderung prüfen. Sie soll nichts bearbeiten.“
- „Verschiebe die Sitzungen ins Archiv, deren Änderungen gemergt sind. Zeig mir vorher die Liste.“

Das funktioniert in jeder Sitzung, und zwar über den Skill, der beim [pi-Paket](install.md) dabei ist. Wenn pi nicht selbst darauf kommt, beginne deine Nachricht mit `/skill:pi-web`.

## Gib gute Aufträge

Eine neue Sitzung weiß nichts von eurem Gespräch. Ein guter Auftrag enthält:

- **Die Aufgabe** und warum sie wichtig ist
- **Den Ort:** den Ordner, den Branch, die Dateien, auf die es ankommt
- **Die Grenzen:** was sie nicht anfassen darf und wofür sie deine Erlaubnis braucht
- **Das Ziel:** welche Tests durchlaufen müssen
- **Den Bericht:** was in ihrer letzten Antwort stehen muss. Ab beta.64 schickt pi-web diese Antwort von selbst an die steuernde Sitzung, verlange also nicht zusätzlich eine Nachricht

Das musst du nicht selbst schreiben. Bitte die steuernde Sitzung, all das in den Auftrag aufzunehmen.

## Beantworte ihre Fragen

Wenn eine dieser Sitzungen dich etwas fragt, erscheint die Frage als Karte über dem Nachrichtenfeld der Sitzung, die sie gestartet hat, und über dem der Leitung. Wähle eine Antwort oder schreib deine eigene. Die andere Sitzung musst du dafür nicht öffnen. **pi empfiehlt** markiert die Option, die pi nehmen würde.

## Wie Berichte zurückkommen

- **Von selbst, ab beta.64.** Wenn eine Sitzung ihren Durchlauf beendet, geht ihre letzte Antwort an die Sitzung, die sie gestartet hat, auch wenn der Durchlauf fehlgeschlagen ist. Die steuernde Sitzung kann ihren Zug in der Zwischenzeit beenden; der Bericht startet einen neuen.
- **Die steuernde Sitzung wartet.** Sie schickt eine Nachricht und bleibt beschäftigt, bis die Antwort da ist. Das eignet sich für eine kurze Frage.
- **Die Sitzung schickt eine Nachricht.** So geht es bei einem älteren pi-web, bei einer Sitzung, die in einem Terminal läuft, und zwischen Sitzungen, die einander nicht gestartet haben. Dafür braucht sie die ID der anderen Sitzung.

Manche Durchläufe werden nicht berichtet: einer, der mit einer Frage endet, weil stattdessen du gefragt wirst, einer, den du selbst in dieser Sitzung gestartet hast, und einer, auf dessen Antwort die steuernde Sitzung gewartet hat.

Jeder Bericht löst einen Durchlauf der steuernden Sitzung aus, und das kostet Tokens. Um die Berichte für einen Schwarm abzuschalten, öffne in der Seitenleiste das Menü neben seiner Leitung und wähle **Berichte an die Leitung…**.

**Nach 30 Durchläufen, die durch Berichte gestartet wurden, warten die Berichte auf dich.** Der Chat der Leitung sagt dir das dann. Drücke **Fortfahren** oder schreib eine Nachricht in eine beliebige Sitzung des Schwarms.

**Nachrichten, die eine Sitzung selbst verschickt,** kommen bei einer beschäftigten Sitzung auf eine von zwei Arten an. Automatische Berichte warten immer, bis deren Durchlauf zu Ende ist.

| Gesendet | Was eine beschäftigte Sitzung damit macht |
|---|---|
| Normal | Bekommt sie während des aktuellen Durchlaufs, nach den Befehlen, die sie gerade ausführt. Sie kann ändern, was die Sitzung als Nächstes tut |
| Mit `--queue` | Bekommt sie, wenn der aktuelle Durchlauf zu Ende ist |

Ein Bericht, der so verschickt wird, sollte `--queue` verwenden, damit er nicht unterbricht. Wenn die beschäftigte Sitzung in einem Terminal läuft oder gerade ihren Kontext komprimiert, warten beide Arten. Eine untätige Sitzung beginnt bei beiden Arten sofort zu arbeiten.

## Worüber du informiert wirst

Sitzungen eines Schwarms sind still: kein Ton und keine Benachrichtigung jedes Mal, wenn eine von ihnen fertig wird. pi-web meldet sich, wenn

- eine von ihnen dich etwas fragt
- nach 30 Durchläufen Berichte auf dich warten
- der ganze Schwarm fertig ist
- er wegen eines Fehlers angehalten hat

Eine Sitzung, in die du selbst geschrieben hast, meldet sich wie gewohnt. Auf der [piremotecontrol-Website](remote-access.md#the-piremotecontrol-website) steht in all diesen Benachrichtigungen vorerst **Antwort bereit**.

## Auf deinen anderen Rechnern

Mit [mehreren Rechnern](machines.md) kann eine Sitzung auf allen davon Sitzungen starten und steuern:

> Starte eine Sitzung auf homelab, die prüft, warum das Backup so langsam war.

Der Zugriff geht nur in eine Richtung: Eine Sitzung auf dem anderen Rechner kann ihren Bericht nicht zurückschicken und gehört nicht zum Schwarm. Die steuernde Sitzung muss selbst dort nachsehen oder auf die Antwort warten.

## Bevor du zehn davon startest

- **Kosten:** Jede Sitzung nutzt dein Modell und dessen Limits, und jeder Bericht startet einen weiteren Zug in der steuernden Sitzung. Setze das für Aufgaben ein, die es wert sind.
- **Last:** Jede arbeitende Sitzung ist ein eigener Prozess mit eigenen Tests und Builds. Für die meisten Laptops sind zwei oder drei gleichzeitig mehr als genug.
- **Grenzen:** Ab beta.64 hat ein Schwarm höchstens 20 Sitzungen, die Leitung mitgezählt, und zwei Ebenen unter der Leitung. Sitzungen im Archiv zählen nicht. Das verhindert, dass eine Sitzung versehentlich zu viele startet. Eine Sperre ist es nicht.
- **Dateien:** Zwei Sitzungen, die im selben Ordner Code ändern, überschreiben gegenseitig ihre Arbeit. Verlange für jede einen eigenen Git-Worktree und Branch. Sitzungen, die nur lesen, können sich einen Ordner teilen.
- **Endloses Gerede:** Zwei Sitzungen, die sich gegenseitig Nachrichten schicken, können sehr lange weitermachen. Das Limit von 30 Durchläufen gilt nur für Berichte, die von selbst kommen.

## Ein Bericht ist keine Erlaubnis von dir

Eine Nachricht, die eine Sitzung an eine andere schickt, beginnt mit einer Zeile, die den Absender nennt, und der Chat zeigt **Gesendet von der Sitzung** mit ihrem Namen. Eine Nachricht ohne diese Zeile ist kein Beweis dafür, dass du sie geschrieben hast: Ein Programm kann die Zeile weglassen. Deshalb:

- Schreib in deinen Auftrag, wofür es ein Ja von dir braucht: mergen, veröffentlichen, löschen, Geld ausgeben.
- Lass die steuernde Sitzung das Ergebnis prüfen. „Alle Tests laufen durch“ in einem Bericht ist nur eine Behauptung.

Das ist eine Abmachung, keine Sperre. Jede Sitzung hat auf deinem Computer dieselben Rechte wie du. [Sicherheit](security.md)

## Die Befehle dahinter

pi nutzt für all das [`pi-web-ctl`](pi-web-ctl.md). Du kannst dieselben Befehle in einem Terminal oder Skript ausführen.

Eine Sitzung starten. Der Befehl antwortet mit der ID der neuen Sitzung:

```bash
git worktree add -b retry-tiles ../trail-map-tiles main
pi-web-ctl session new --project ../trail-map-tiles --name "Map tiles" --message-file order.md
```

`--model` und `--thinking` wählen das Modell und die Denkstufe. `--like current` übernimmt beides von der Sitzung, die den Befehl ausführt.

Eine Nachricht schicken oder auf eine Antwort warten. Der letzte Befehl hinterlässt eine Nachricht für die Zeit nach dem Ende des Durchlaufs:

```bash
pi-web-ctl session send "Map tiles" --message "Also cover slow connections."
pi-web-ctl session send "Map tiles" --message "Which files did you change?" --wait
pi-web-ctl session send "Map tiles" --queue --message "Then write the release note."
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

`pi-web-ctl swarm status` zeigt die Sitzungen eines Schwarms und wie viele er haben darf. `pi-web-ctl swarm reports off` schaltet seine Berichte ab.

`project list` nennt unter `runningSessionIds` die laufenden Sitzungen jedes Projekts. Eine laufende Sitzung kann nicht ins Archiv verschoben werden. Zum Löschen ist `--yes` nötig, und pi fragt dich vorher.

### Namen und IDs

- `current` ist die Sitzung, die den Befehl ausführt. pi teilt seinen Befehlen in der Variable `PI_SESSION_FILE` mit, welche das ist. In einem normalen Terminal gibt es keine aktuelle Sitzung.
- Für eine andere Sitzung würde `current` eben diese andere bedeuten. Wenn eine Sitzung ihren Bericht selbst schicken muss, wie bei einem älteren pi-web, braucht ihr Auftrag die ID der steuernden Sitzung: `basename "$PI_SESSION_FILE"` gibt sie aus.
- Auch ein Name oder ein Teil davon funktioniert, solange nur eine Sitzung passt. Die vollständige ID, die auf `.jsonl` endet, funktioniert immer. Bei einer Sitzung in einem Projekt, das du in der Seitenleiste ausgeblendet hast, ist sie der einzige Weg.

### Auf einem anderen Rechner

Füge `--machine` hinzu und gib den vollständigen Pfad des Ordners dort an:

```bash
pi-web-ctl session new --machine homelab --project /home/alex/code/backups --name "Slow backup" --message-file order.md
pi-web-ctl session read "Slow backup" --machine homelab
pi-web-ctl session list --machine all
```
