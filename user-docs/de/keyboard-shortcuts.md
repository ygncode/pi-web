# Tastenkürzel

`⌘/` oder `Ctrl+/` zeigt die wichtigsten Tastenkürzel direkt in pi-web an. In einer Sitzung auf einem breiten Bildschirm findest du sie auch im Sitzungsmenü (**⋯**) unter **Tastenkürzel**. Auf dieser Seite stehen alle, mit den Tasten, die anfangs eingestellt sind.

## Ein Tastenkürzel ändern

1. Öffne **Einstellungen → Tastenkürzel**.
2. Wähle ein Tastenkürzel und drücke die neuen Tasten auf einer Tastatur. `Escape` bricht ab.

Die neuen Tasten gelten sofort, in jedem Browser, der dieses pi-web nutzt. Der Button neben einem geänderten Tastenkürzel stellt die ursprünglichen Tasten wieder her. **Alle Tastenkürzel zurücksetzen** macht das für alle.

- Die meisten Tastenkürzel brauchen `Ctrl` oder `⌘`, weil sie auch funktionieren, während du tippst. Für das Scrollen, das Ein- und Ausblenden, das Bearbeiten des Notizblocks und das Diff-Fenster reicht eine einzelne Taste.
- Sind die Tasten schon belegt, nennt pi-web die Aktion, die sie verwendet. Um zwei Tastenkürzel zu tauschen, gib zuerst einem von beiden andere Tasten.
- Du kannst weder `Alt`, Pfeil- oder Funktionstasten verwenden noch Tasten wie die für Kopieren, Einfügen, Rückgängig, Speichern, Suchen, Neuladen und Zoomen.
- `g g`, `Enter`, `Escape` und die Tasten für [Nachrichten in der Warteschlange](#queued-messages) lassen sich nicht ändern.
- Manche Browser behalten Tasten wie `Ctrl+T` für sich. Wenn ein Tastenkürzel nichts bewirkt, wähle andere Tasten.

## Seite scrollen (wie in Vim)

Diese funktionieren, wenn der Fokus **nicht** in einem Eingabefeld, einer Textarea oder einem contenteditable-Element liegt.

| Tastenkürzel | Aktion |
|----------|--------|
| `j` | 300px nach unten scrollen |
| `k` | 300px nach oben scrollen |
| `g g` | Zum Seitenanfang scrollen |
| `G` (Shift+G) | Zum Seitenende scrollen |
| `I` (Shift+I) | Fokus in das Eingabefeld des Chats setzen |
| `Escape` | Fokus aus dem aktiven Eingabefeld nehmen, damit die Navigation mit j/k funktioniert |

## Seitenleiste & Navigation

| Tastenkürzel | Kontext | Aktion |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Seitenweit | Seitenleiste ein- oder ausblenden |
| `⌘K` / `Ctrl+K` | Seitenweit | Palette mit der Sitzungsliste öffnen |
| `⌘T` / `Ctrl+T` | Seitenweit | Neue Sitzung |
| `⌘P` / `Ctrl+P` | Seitenweit | Dialog zum Verwalten der Projekte öffnen oder schließen |
| `⌘/` / `Ctrl+/` | Seitenweit | Dialog mit den Tastenkürzeln anzeigen |
| `⌘,` / `Ctrl+,` | Seitenweit | Einstellungen öffnen |
| `⌘⇧L` / `Ctrl+Shift+L` | Seitenweit | Zum nächsten Design wechseln (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → deine eigenen Designs) |
| `⌘⇧N` / `Ctrl+Shift+N` | Seitenweit | Rechte Seitenleiste ein- oder ausblenden (Dateien, Notizblock, Anmerkungen, Artefakte) |
| `` Ctrl+` `` | Seitenweit | [Terminal](browser-terminal.md) ein- oder ausblenden. Auch unter macOS ist es `Ctrl` |

> Manche Browser behalten `⌘T` und `⌘K` für sich.

## Eingabefeld des Chats

| Tastenkürzel | Kontext | Aktion |
|----------|---------|--------|
| `Enter` | Chat-Eingabefeld | Nachricht senden (sie kommt in die Warteschlange, wenn pi noch arbeitet). Auf einem Handy oder Tablet beginnt damit eine neue Zeile |
| `Ctrl+Enter` / `⌘Enter` | Chat-Eingabefeld | Die laufende Antwort mit dieser Nachricht lenken |
| `Shift+Enter` | Chat-Eingabefeld | Zeilenumbruch einfügen |
| `Shift+Tab` | Chat-Eingabefeld | Zur nächsten Denkstufe wechseln (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` | Chat-Eingabefeld | Popup zur Modellauswahl öffnen (zum Filtern tippen, mit Enter auswählen, der Fokus kehrt ins Eingabefeld zurück) |
| `Ctrl+L` | Chat-Eingabefeld | Kontext-Popover öffnen, mit **Kontext komprimieren** ausgewählt. `Enter` komprimiert, `Escape` führt zurück ins Eingabefeld |

> `Ctrl+L` ist auch unter macOS `Ctrl`; `⌘L` bleibt für die Adressleiste des Browsers.

## Slash-Befehle, @-Erwähnungen und Shell-Befehle

| Tastenkürzel | Kontext | Aktion |
|----------|---------|--------|
| `/` | Anfang der Nachricht | Palette mit Prompt-Vorlagen und Skills öffnen. `/compact` komprimiert den Kontext; Text dahinter sagt pi, was die Zusammenfassung behalten soll. `/reload` startet pi für diese Sitzung neu |
| `@` | Überall in der Nachricht | Autovervollständigung für Dateien und Ordner öffnen |
| `!` / `!!` | Anfang der Nachricht | [Einen Shell-Befehl ausführen](chat.md#run-a-command-yourself). Mit `!!` sieht pi die Ausgabe nicht |
| `ArrowUp` / `ArrowDown` | Popup offen | In der Liste navigieren |
| `Enter` / `Tab` | Popup offen | Markierten Eintrag einfügen |
| `Escape` | Popup offen | Popup schließen |

## Nachrichten in der Warteschlange

Diese funktionieren, während die Warteschlange angezeigt wird und das Chat-Eingabefeld leer ist (oder der Fokus außerhalb aller Eingabefelder liegt).

| Tastenkürzel | Aktion |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Zwischen den Nachrichten in der Warteschlange wechseln |
| `Enter` | Markierte Nachricht aus der Warteschlange jetzt senden |
| `E` | Markierte Nachricht aus der Warteschlange bearbeiten |
| `Backspace` / `Delete` | Markierte Nachricht entfernen |
| `Escape` | Warteschlange verlassen und zum Eingabefeld zurückkehren |

## Einträge ein- und ausblenden

Diese funktionieren, wenn der Fokus **nicht** in einem Eingabe- oder Textfeld liegt. `t`, `o` und `p` funktionieren nur, solange die [Aktivitätsansicht](follow-work.md) ausgeschaltet ist.

| Tastenkürzel | Aktion |
|----------|--------|
| `a` | Aktivitätsansicht ein- oder ausschalten |
| `t` | Denkschritte ein- oder ausblenden |
| `o` | Tools ein- oder ausblenden |
| `p` | Tool-Ausgaben ein- oder ausblenden |

## Notizblock

Diese funktionieren, während der Fokus im [Notizblock](follow-work.md#write-things-down) liegt, zum Beispiel nachdem du hineingeklickt hast.

| Tastenkürzel | Aktion |
|----------|--------|
| `i` | In der Vorschau: den Text bearbeiten, mit dem Cursor dort, wo er war |
| `Escape` | Beim Bearbeiten: die Vorschau anzeigen. Ist der Notizblock leer, nur das Textfeld verlassen |

## Diff-Fenster

Diese funktionieren im [Diff](review-changes.md), solange du nicht tippst.

| Tastenkürzel | Aktion |
|----------|--------|
| `n` / `p` | Nächste oder vorherige Änderung |
| `j` / `k` | Nächste oder vorherige Datei |
| `s` | Datei als gesehen oder als nicht gesehen markieren |

## Paletten, Menüs & Sheets

| Tastenkürzel | Kontext | Aktion |
|----------|---------|--------|
| `Escape` | Seitenweit | Offene Palette, offenes Menü oder Sheet schließen; Suche in der Gliederung leeren |
| `⌘K` / `Ctrl+K` | Seitenweit | Palette mit der Sitzungsliste öffnen |
| `ArrowUp` / `ArrowDown` | Palette mit der Sitzungsliste | In den gefundenen Sitzungen navigieren |
| `Enter` | Palette mit der Sitzungsliste | Ausgewählte (oder erste) Sitzung öffnen |
| `⌘1` bis `⌘9` / `Ctrl+1` bis `Ctrl+9` | Palette mit der Sitzungsliste | Zum [Rechner](machines.md) mit dieser Nummer wechseln. Halte `⌘` oder `Ctrl` gedrückt, um die Nummern zu sehen |
| `⌘⇧K` / `Ctrl+Shift+K` | Palette mit der Sitzungsliste | Einen Rechner hinzufügen, sobald du den ersten in den Einstellungen hinzugefügt hast |
| `ArrowUp` / `ArrowDown` | Popup zur Modellauswahl | In der Modellliste navigieren |
| `Enter` | Popup zur Modellauswahl | Markiertes Modell auswählen |
| `ArrowUp` / `ArrowDown` | Forken-Dialog | Zwischen den Nachrichten navigieren |
| `Enter` | Forken-Dialog | Ab der markierten Nachricht forken |
| `Tab` | Sheet im Vollbild | Fokus innerhalb des Sheets weiterbewegen |
| `Escape` | Sheet im Vollbild | Sheet schließen |
