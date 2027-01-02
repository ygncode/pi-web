# Eine Sitzung die anderen verwalten lassen

Eine pi-Sitzung kann andere Sitzungen starten, ihnen Arbeit geben, lesen, was sie getan haben, und ihnen Nachrichten schicken. Du kannst also mit einer einzigen Sitzung sprechen, und sie kümmert sich um den Rest.

[![Eine Sitzung startet zwei andere in eigenen Ordnern. Beide berichten zurück, und die erste Sitzung prüft ihre Arbeit](../assets/media/sessions-poster-dark.webp)](../assets/media/sessions-dark.mp4)

Jede Sitzung, die sie startet, ist eine ganz normale Sitzung. Du kannst sie in der Seitenleiste öffnen, die Arbeit verfolgen und selbst hineinschreiben.

**Ab beta.64 gehören diese Sitzungen zusammen.** Im Tab **Projekte** stehen die Sitzungen, die eine Sitzung gestartet hat, unter ihr. Die ohne Aufgabe verbergen sich hinter einer Zeile, etwa **3 inaktiv**. pi-web nennt eine solche Gruppe einen Schwarm und die Sitzung an der Spitze seine Leitung. Was eine neuere Version braucht, ist unten entsprechend vermerkt.

## Danach fragen

Sag, was erledigt werden soll und was du zurückhaben willst:

> Zwei Aufgaben für das nächste Release: Behebe die grauen Kartenkacheln und schreibe eine Hilfeseite über Offline-Karten. Starte für jede eine Sitzung in ihrem eigenen Git-Worktree. Prüfe ihre Arbeit und berichte mir. Merge nichts.

Weitere Beispiele:

- „Starte in ~/code/recipe-box eine Sitzung, die die Pakete aktualisiert. Sag mir Bescheid, wenn die Tests dort durchlaufen.“
- „Was läuft gerade, und hängt irgendetwas fest?“
- „Frag die Sitzung zu den Kartenkacheln, warum sie den Cache geändert hat.“
- „Lass eine andere Sitzung diese Änderung prüfen. Sie soll nichts bearbeiten.“
- „Archiviere die Sitzungen, deren Arbeit gemergt ist. Zeig mir zuerst die Liste.“

Das funktioniert in jeder Sitzung, und zwar über den Skill, der mit dem [pi-Paket](install.md) kommt. Wenn pi nicht daran denkt, beginne deine Nachricht mit `/skill:pi-web`.

### Mit einem Schwarm beginnen

Ab beta.65 kannst du auch im Menü neben einem Projekt in der Seitenleiste **Neuer Schwarm** wählen. Das öffnet eine Sitzung, die einen Schwarm leitet, noch ohne weitere Sitzungen. Schreib, was erledigt werden soll. pi entscheidet, wie die Arbeit aufgeteilt wird.

pi-web setzt Regeln vor deine erste Nachricht, zum Beispiel nur dann aufzuteilen, wenn es hilft, und dich zu fragen, bevor etwas veröffentlicht oder gelöscht wird. Der Chat zeigt sie eingeklappt als **Schwarmregeln**. Die Sitzungen, die er startet, bekommen eigene Regeln. Beide Texte kannst du unter **Einstellungen → Schwarm** ändern, für jeden Computer einzeln. Ein Schwarm behält die Regeln, mit denen er begonnen hat. Sie sind Text für das Modell, keine Sperre.

## Gute Aufträge geben

Eine neue Sitzung weiß nichts von eurem Gespräch. Ein guter Auftrag enthält:

- **Die Aufgabe** und warum sie wichtig ist
- **Den Ort:** den Ordner, den Branch, die Dateien, auf die es ankommt
- **Die Grenzen:** was sie nicht anfassen darf und wofür sie deine Erlaubnis braucht
- **Das Ende:** welche Tests durchlaufen müssen
- **Den Bericht:** was in ihrer letzten Antwort stehen muss. Ab beta.64 schickt pi-web diese Antwort von selbst an die verwaltende Sitzung, verlange also nicht zusätzlich eine Nachricht

Du musst das nicht selbst schreiben. Bitte die verwaltende Sitzung, diese Punkte aufzunehmen.

## Ihre Fragen beantworten

Ab beta.64 gilt: Wenn eine dieser Sitzungen dich etwas fragt, erscheint die Frage als Karte über dem Eingabefeld der Sitzung, die sie gestartet hat, und der Leitung. Wähle eine Antwort oder schreib eine eigene. Du musst die andere Sitzung nicht öffnen. **pi empfiehlt** markiert die Option, die pi wählen würde.

## Den Schwarm als Bild sehen

Ab beta.65 zeigt ein Button oben in der Leitung den Schwarm anstelle des Chats: die Fragen an dich, die Leitung und jede Sitzung, die sie gestartet hat, mit ihrem Status und dem, was sie gerade tut. Klicke auf eine Sitzung, um sie zu öffnen. Von dort aus kannst du Fragen beantworten, pausieren und stoppen.

## Alle pausieren oder stoppen

Ab beta.65 bietet das Menü neben der Leitung im Tab **Projekte** der Seitenleiste Folgendes:

| | Was passiert |
|---|---|
| **Schwarm pausieren** | Jede Sitzung beendet den Schritt, bei dem sie gerade ist, es wird also kein Befehl abgeschnitten. Warte auf **Pausiert. Du kannst jetzt gefahrlos gehen.** |
| **Alle Sitzungen stoppen…** | Alle stoppen sofort, auch mitten in einem Befehl. Vorher wird nachgefragt |
| **Schwarm fortsetzen** | Sie machen weiter. Das kannst nur du, nicht pi |

Solange ein Schwarm pausiert ist, startet darin nichts, und Nachrichten warten, auch deine. Nichts wird gelöscht. Programme, die eine Sitzung im Hintergrund laufen gelassen hat, laufen weiter; die Seite zeigt an, von wie vielen pi-web weiß.

## Wie Berichte zurückkommen

- **Von selbst, ab beta.64.** Wenn eine Sitzung ihren Lauf beendet, geht ihre letzte Antwort an die Sitzung, die sie gestartet hat, auch wenn der Lauf fehlgeschlagen ist. Die verwaltende Sitzung kann ihren Turn in der Zwischenzeit beenden; der Bericht startet einen neuen.
- **Die verwaltende Sitzung wartet.** Sie schickt eine Nachricht und bleibt beschäftigt, bis die Antwort da ist. Das eignet sich für eine kurze Frage.
- **Die Sitzung schickt eine Nachricht.** So geht es bei einem älteren pi-web, bei einer Sitzung, die in einem Terminal läuft, und zwischen Sitzungen, die sich nicht gegenseitig gestartet haben. Dafür braucht es die ID der anderen Sitzung.

Manche Läufe werden nicht gemeldet: einer, der mit einer Frage endet, weil stattdessen du gefragt wirst, einer, den du selbst in dieser Sitzung gestartet hast, und einer, auf dessen Antwort die verwaltende Sitzung gewartet hat.

Jeder Bericht löst einen Lauf der verwaltenden Sitzung aus, und das kostet Tokens. Um die Berichte für einen Schwarm abzuschalten, öffne im Tab **Projekte** das Menü neben seiner Leitung und wähle **Berichte an die Leitung…**.

**Nach 30 durch Berichte gestarteten Läufen warten die Berichte auf dich.** Der Chat der Leitung sagt das dann. Klicke auf **Fortfahren** oder schreib eine Nachricht in irgendeiner Sitzung des Schwarms.

**Nachrichten, die eine Sitzung selbst schickt,** kommen bei einer beschäftigten Sitzung auf eine von zwei Arten an. Automatische Berichte warten immer bis zum Ende ihres Laufs.

| Gesendet | Was eine beschäftigte Sitzung damit macht |
|---|---|
| Normal | Bekommt sie während des aktuellen Laufs, nach den Befehlen, die sie gerade ausführt. Die Nachricht kann ändern, was die Sitzung als Nächstes tut |
| Mit `--queue` | Bekommt sie, wenn der aktuelle Lauf beendet ist |

Ein so gesendeter Bericht sollte `--queue` verwenden, damit er nicht unterbricht. Wenn die beschäftigte Sitzung in einem Terminal läuft oder gerade ihren Kontext komprimiert, warten beide Arten. Eine inaktive Sitzung beginnt bei beiden sofort zu arbeiten.

## Worüber du informiert wirst

Sitzungen eines Schwarms sind still: kein Ton und keine Benachrichtigung jedes Mal, wenn eine von ihnen fertig ist. pi-web sagt dir Bescheid, wenn

- eine von ihnen dich etwas fragt
- Berichte nach 30 Läufen auf dich warten
- der ganze Schwarm fertig ist
- er wegen eines Fehlers angehalten hat

Eine Sitzung, der du selbst geschrieben hast, meldet sich wie gewohnt. Auf der [piremotecontrol-Website](remote-access.md#the-piremotecontrol-website) heißen all diese Benachrichtigungen vorerst **Antwort bereit**.

## Auf deinen anderen Rechnern

Mit [mehreren Rechnern](machines.md) kann eine Sitzung auf allen Sitzungen starten und verwalten:

> Starte auf homelab eine Sitzung, die prüft, warum das Backup langsam war.

**Ab beta.65 gehört eine solche Sitzung zum Schwarm.** Sie zählt beim Limit von 20 mit, ihr Bericht kommt von selbst zurück, und ihre Fragen erreichen dich im Chat der Leitung. Ist der Rechner ausgeschaltet, kommt der Bericht, sobald er wieder da ist. Du siehst die Sitzung im [Bild](#see-the-swarm-as-a-picture), nicht unter der Leitung in der Seitenleiste.

- **Schwarm pausieren und Alle stoppen** erreichen sie auch. Ein ausgeschalteter Rechner bekommt den Befehl, sobald er wieder da ist. Zum Pausieren braucht dieser Rechner ebenfalls beta.65 oder neuer, zum Stoppen nicht.
- Das gilt für Rechner, die du [zu diesem pi-web hinzugefügt](machines.md) hast. Wenn du dieses pi-web über ein anderes oder über die Website öffnest, wird eine Frage von einem dritten Rechner dort nicht angezeigt.
- Der andere Rechner prüft nicht, ob er [Kapazität hat](#before-you-start-ten-of-them), und seine Sitzungen bekommen keine Schwarmregeln. Was sie selbst starten, gehört nicht zu deinem Schwarm.
- Wir haben das mit zwei pi-webs auf einem Computer ausprobiert, noch nicht mit zwei Computern.

Mit einer älteren Version kann eine Sitzung auf einem anderen Rechner nicht zurückberichten. Die verwaltende Sitzung muss dort selbst nachsehen oder auf die Antwort warten.

## Bevor du zehn davon startest

- **Kosten:** Jede Sitzung nutzt dein Modell und dessen Limits, und jeder Bericht startet einen weiteren Turn in der verwaltenden Sitzung. Nutze das für Aufgaben, die es wert sind.
- **Last:** Jede arbeitende Sitzung ist ein eigener Prozess mit eigenen Tests und Builds. Für die meisten Laptops sind zwei oder drei gleichzeitig mehr als genug.
- **Kapazität:** Ab beta.65 wartet eine Sitzung, die von einer anderen gestartet wird, solange dieser Computer ausgelastet ist: wenn 4 Sitzungen aus Schwärmen arbeiten, wenn weniger als 2 GB Arbeitsspeicher oder 5 GB Speicherplatz frei sind oder wenn der Prozessor voll ausgelastet ist. Sie startet von selbst, sobald Kapazität frei ist. Der Chat der Leitung sagt, warum sie wartet, und bietet **Trotzdem starten** an. Die Zahlen änderst du unter **Einstellungen → Schwarm**; 0 schaltet eine Prüfung ab.
- **Limits:** Ab beta.64 hat ein Schwarm höchstens 20 Sitzungen, die Leitung eingeschlossen, und zwei Ebenen unter der Leitung. Archivierte Sitzungen zählen nicht mit. Das verhindert, dass eine Sitzung versehentlich zu viele startet. Es ist keine Sperre.
- **Dateien:** Zwei Sitzungen, die im selben Ordner Code ändern, überschreiben gegenseitig ihre Arbeit. Verlange für jede einen Git-Worktree und einen Branch. Sitzungen, die nur lesen, können sich einen Ordner teilen.
- **Endloses Gerede:** Zwei Sitzungen, die sich gegenseitig Nachrichten schicken, können sehr lange weitermachen. Das Limit von 30 Läufen gilt nur für Berichte, die von selbst kommen.

## Ein Bericht ist nicht deine Erlaubnis

Eine Nachricht, die eine Sitzung an eine andere schickt, beginnt mit einer Zeile, die den Absender nennt, und der Chat zeigt **Gesendet von der Sitzung** mit ihrem Namen. Eine Nachricht ohne diese Zeile ist kein Beweis, dass du sie geschrieben hast: Ein Programm kann die Zeile weglassen. Deshalb:

- Sag in deinem Auftrag, wofür es ein Ja von dir braucht: Mergen, Veröffentlichen, Löschen, Geld ausgeben.
- Lass die verwaltende Sitzung das Ergebnis prüfen. „Alle Tests laufen durch“ in einem Bericht ist nur eine Behauptung.

Das ist eine Abmachung, keine Sperre. Jede Sitzung hat auf deinem Computer dieselben Rechte wie du. [Sicherheit](security.md)

## Die Befehle dahinter

pi nutzt für all das [`pi-web-ctl`](pi-web-ctl.md). Du kannst dieselben Befehle in einem Terminal oder einem Skript ausführen.

Eine Sitzung starten. Als Antwort kommt die ID der neuen Sitzung:

```bash
git worktree add -b retry-tiles ../trail-map-tiles main
pi-web-ctl session new --project ../trail-map-tiles --name "Map tiles" --message-file order.md
```

`--model` und `--thinking` wählen das Modell. `--like current` übernimmt beides von der Sitzung, die den Befehl ausführt.

Eine Nachricht schicken oder auf eine Antwort warten. Der letzte Befehl hinterlässt eine Nachricht für die Zeit, wenn der Lauf beendet ist:

```bash
pi-web-ctl session send "Map tiles" --message "Also cover slow connections."
pi-web-ctl session send "Map tiles" --message "Which files did you change?" --wait
pi-web-ctl session send "Map tiles" --queue --message "Then write the release note."
```

- Ohne `--wait` endet der Befehl, sobald pi-web die Nachricht hat. Das heißt nicht, dass die Arbeit fertig ist.
- `--wait` gibt nach 10 Minuten auf. Die Sitzung arbeitet weiter. `--timeout` legt eine andere Anzahl von Sekunden fest.

Sehen, was die anderen tun, und aufräumen:

```bash
pi-web-ctl project list
pi-web-ctl session status "Map tiles"
pi-web-ctl session read "Map tiles" --last 10
pi-web-ctl session cancel "Map tiles"
pi-web-ctl session archive "Map tiles"
```

`pi-web-ctl swarm status` zeigt die Sitzungen eines Schwarms und wie viele er haben darf. `pi-web-ctl swarm reports off` schaltet seine Berichte ab. Ab beta.65 tun `pi-web-ctl swarm pause` und `pi-web-ctl swarm stop` das, was auch das Menü tut. Fortsetzen lässt er sich nur über die Seite.

`project list` nennt unter `runningSessionIds` die laufenden Sitzungen jedes Projekts. Eine laufende Sitzung kann nicht archiviert werden. Zum Löschen braucht es `--yes`, und pi fragt dich vorher.

### Namen und IDs

- `current` ist die Sitzung, die den Befehl ausführt. pi teilt seinen Befehlen in der Variable `PI_SESSION_FILE` mit, welche das ist. In einem normalen Terminal gibt es keine aktuelle Sitzung.
- Für eine andere Sitzung würde `current` diese andere bedeuten. Wenn eine Sitzung ihren Bericht selbst schicken muss, wie bei einem älteren pi-web, braucht ihr Auftrag die ID der verwaltenden Sitzung: `basename "$PI_SESSION_FILE"` gibt sie aus.
- Ein Name oder ein Teil davon funktioniert auch, solange nur eine Sitzung dazu passt. Die vollständige ID, die auf `.jsonl` endet, funktioniert immer. Für eine Sitzung in einem Projekt, das du in der Seitenleiste ausgeblendet hast, ist sie der einzige Weg.

### Auf einem anderen Rechner

Füge `--machine` hinzu und gib den ganzen Pfad des Ordners dort an:

```bash
pi-web-ctl session new --machine homelab --project /home/alex/code/backups --name "Slow backup" --message-file order.md
pi-web-ctl session read "Slow backup" --machine homelab
pi-web-ctl session list --machine all
```
