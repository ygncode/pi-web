# Tastenkürzel

`⌘/` oder `Ctrl+/` zeigt die wichtigsten Tastenkürzel direkt in pi-web an. In einer Sitzung auf einem breiten Bildschirm findest du sie auch im Sitzungsmenü (**⋯**) unter **Tastenkürzel**. Auf dieser Seite stehen alle, jeweils mit den Tasten, die anfangs eingestellt sind.

## Ein Tastenkürzel ändern

1. Öffne **Einstellungen → Tastenkürzel**.
2. Wähle ein Tastenkürzel und drücke die neuen Tasten auf einer Tastatur. `Escape` bricht ab.

Die neuen Tasten gelten sofort, und zwar in jedem Browser, der dieses pi-web nutzt. Die Schaltfläche neben einem geänderten Tastenkürzel stellt die ursprünglichen Tasten wieder her. **Alle Tastenkürzel zurücksetzen** macht das für alle.

- Die meisten Tastenkürzel brauchen `Ctrl` oder `⌘`, weil sie auch beim Tippen funktionieren. Fürs Scrollen, fürs Ein- und Ausblenden und im Diff-Fenster genügt eine einzelne Taste.
- Sind die Tasten schon belegt, nennt pi-web die Aktion, die sie verwendet. Um zwei Tastenkürzel zu tauschen, gib einem davon zuerst andere Tasten.
- Nicht verwenden kannst du `Alt`, Pfeil- und Funktionstasten sowie Tasten wie die zum Kopieren, Einfügen, Rückgängigmachen, Speichern, Suchen, Neuladen und Zoomen.
- `g g`, `Enter`, `Escape` und die Tasten für [Nachrichten in der Warteschlange](#queued-messages) lassen sich nicht ändern.
- Manche Browser behalten Tasten wie `Ctrl+T` für sich. Wenn ein Tastenkürzel nichts bewirkt, wähle andere Tasten.

## Seite scrollen (wie in Vim)

Diese Tastenkürzel funktionieren, wenn der Fokus **nicht** in einem Eingabefeld, einem Textbereich oder einem contenteditable-Element liegt.

| Tastenkürzel | Aktion |
|----------|--------|
| `j` | 300px nach unten scrollen |
| `k` | 300px nach oben scrollen |
| `g g` | Zum Seitenanfang scrollen |
| `G` (Shift+G) | Zum Seitenende scrollen |
| `I` (Shift+I) | Den Fokus in das Eingabefeld des Chats setzen |
| `Escape` | Das aktive Eingabefeld verlassen, damit die Navigation mit j/k funktioniert |

## Seitenleiste und Navigation

| Tastenkürzel | Kontext | Aktion |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Ganze Seite | Seitenleiste ein- oder ausblenden |
| `⌘K` / `Ctrl+K` | Ganze Seite | Palette mit der Sitzungsliste öffnen |
| `⌘T` / `Ctrl+T` | Ganze Seite | Neue Sitzung |
| `⌘P` / `Ctrl+P` | Ganze Seite | Dialog zum Verwalten der Projekte öffnen oder schließen |
| `⌘/` / `Ctrl+/` | Ganze Seite | Fenster mit den Tastenkürzeln anzeigen |
| `⌘,` / `Ctrl+,` | Ganze Seite | Einstellungen öffnen |
| `⌘⇧L` / `Ctrl+Shift+L` | Ganze Seite | Zum nächsten Design wechseln (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → deine eigenen Designs) |
| `⌘⇧N` / `Ctrl+Shift+N` | Ganze Seite | Rechte Seitenleiste ein- oder ausblenden (Dateien, Notizblock, Anmerkungen, Artefakte) |
| `` Ctrl+` `` | Ganze Seite | Das [Terminal](browser-terminal.md) ein- oder ausblenden. Auch unter macOS ist es `Ctrl` |

> Manche Browser behalten `⌘T` und `⌘K` für sich.

## Eingabefeld des Chats

| Tastenkürzel | Kontext | Aktion |
|----------|---------|--------|
| `Enter` | Chat-Textfeld | Nachricht senden (sie kommt in die Warteschlange, wenn pi noch arbeitet). Auf einem Smartphone oder Tablet beginnt damit eine neue Zeile |
| `Ctrl+Enter` / `⌘Enter` | Chat-Textfeld | Die laufende Antwort mit dieser Nachricht lenken |
| `Shift+Enter` | Chat-Textfeld | Zeilenumbruch einfügen |
| `Shift+Tab` | Chat-Textfeld | Zur nächsten Denkstufe wechseln (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` | Chat-Textfeld | Modellauswahl öffnen (zum Filtern tippen, mit Enter auswählen, der Fokus kehrt ins Textfeld zurück) |
| `Ctrl+L` | Chat-Textfeld | Das Kontext-Popover öffnen, in dem **Kontext komprimieren** ausgewählt ist. `Enter` komprimiert, `Escape` führt zurück ins Textfeld |

> Auch unter macOS ist es bei `Ctrl+L` die Taste `Ctrl`; `⌘L` bleibt für die Adressleiste des Browsers.

## Slash-Befehle, @-Erwähnungen und Shell-Befehle

| Tastenkürzel | Kontext | Aktion |
|----------|---------|--------|
| `/` | Am Anfang der Nachricht | Die Palette mit Prompt-Vorlagen und Skills öffnen. `/compact` komprimiert den Kontext; Text dahinter sagt pi, was die Zusammenfassung behalten soll. `/reload` startet pi für diese Sitzung neu |
| `@` | Überall in der Nachricht | Autovervollständigung für Dateien und Ordner öffnen |
| `!` / `!!` | Am Anfang der Nachricht | [Einen Shell-Befehl ausführen](chat.md#run-a-command-yourself). Mit `!!` sieht pi die Ausgabe nicht |
| `ArrowUp` / `ArrowDown` | Popup geöffnet | In der Liste navigieren |
| `Enter` / `Tab` | Popup geöffnet | Den markierten Eintrag einfügen |
| `Escape` | Popup geöffnet | Das Popup schließen |

## Nachrichten in der Warteschlange

Diese Tastenkürzel funktionieren, solange die Warteschlange angezeigt wird und das Chat-Textfeld leer ist (oder der Fokus außerhalb aller Eingabefelder liegt).

| Tastenkürzel | Aktion |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Zwischen den Nachrichten in der Warteschlange wechseln |
| `Enter` | Die markierte Nachricht aus der Warteschlange jetzt senden |
| `E` | Die markierte Nachricht in der Warteschlange bearbeiten |
| `Backspace` / `Delete` | Die markierte Nachricht entfernen |
| `Escape` | Die Warteschlange verlassen und zum Textfeld zurückkehren |

## Einträge ein- und ausblenden

Diese Tastenkürzel funktionieren, wenn der Fokus **nicht** in einem Eingabe- oder Textfeld liegt. `t`, `o` und `p` funktionieren nur, solange die [Aktivitätsansicht](follow-work.md) ausgeschaltet ist.

| Tastenkürzel | Aktion |
|----------|--------|
| `a` | Die Aktivitätsansicht ein- oder ausschalten |
| `t` | Denkprozess ein- oder ausblenden |
| `o` | Tools ein- oder ausblenden |
| `p` | Tool-Ausgaben ein- oder ausblenden |

## Diff-Fenster

Diese Tastenkürzel funktionieren im [Diff](review-changes.md), solange du nicht tippst.

| Tastenkürzel | Aktion |
|----------|--------|
| `n` / `p` | Nächste oder vorherige Änderung |
| `j` / `k` | Nächste oder vorherige Datei |
| `s` | Die Datei als gesehen oder als nicht gesehen markieren |

## Paletten, Menüs und Sheets

| Tastenkürzel | Kontext | Aktion |
|----------|---------|--------|
| `Escape` | Ganze Seite | Jede offene Palette, jedes Menü oder Sheet schließen; die Suche in der Gliederung leeren |
| `⌘K` / `Ctrl+K` | Ganze Seite | Palette mit der Sitzungsliste öffnen |
| `ArrowUp` / `ArrowDown` | Palette mit der Sitzungsliste | In den gefundenen Sitzungen navigieren |
| `Enter` | Palette mit der Sitzungsliste | Die ausgewählte (oder erste) Sitzung öffnen |
| `⌘1` bis `⌘9` / `Ctrl+1` bis `Ctrl+9` | Palette mit der Sitzungsliste | Zum [Rechner](machines.md) mit dieser Nummer wechseln. Halte `⌘` oder `Ctrl` gedrückt, um die Nummern zu sehen |
| `⌘⇧K` / `Ctrl+Shift+K` | Palette mit der Sitzungsliste | Einen Rechner hinzufügen, sobald du den ersten in den Einstellungen hinzugefügt hast |
| `ArrowUp` / `ArrowDown` | Modellauswahl | In der Modellliste navigieren |
| `Enter` | Modellauswahl | Das markierte Modell auswählen |
| `ArrowUp` / `ArrowDown` | Fork-Fenster | In den Nachrichten navigieren |
| `Enter` | Fork-Fenster | Ab der markierten Nachricht forken |
| `Tab` | Bildschirmfüllendes Sheet | Den Fokus innerhalb des Sheets weiterbewegen |
| `Escape` | Bildschirmfüllendes Sheet | Das Sheet schließen |
