# Tastenkürzel

`⌘/` oder `Ctrl+/` zeigt direkt in pi-web die wichtigsten Kürzel an. Auf dieser Seite findest du alle. Ändern kann man sie noch nicht, das ist aber [geplant](roadmap.md).

## Seite scrollen (wie in Vim)

Diese Kürzel funktionieren, wenn der Fokus **nicht** in einem Eingabefeld, einer Textarea oder einem contenteditable-Element liegt.

| Kürzel | Aktion |
|----------|--------|
| `j` | 300px nach unten scrollen |
| `k` | 300px nach oben scrollen |
| `g g` | Zum Seitenanfang scrollen |
| `G` (Shift+G) | Zum Seitenende scrollen |
| `I` (Shift+I) | Das Nachrichtenfeld im Chat fokussieren |
| `Escape` | Das aktive Eingabefeld verlassen, damit die Navigation mit j/k funktioniert |

## Seitenleiste & Navigation

| Kürzel | Kontext | Aktion |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Ganze Seite | Seitenleiste ein- oder ausblenden |
| `⌘K` / `Ctrl+K` | Ganze Seite | Palette mit der Sitzungsliste öffnen |
| `⌘T` / `Ctrl+T` | Ganze Seite | Neue Sitzung |
| `⌘P` / `Ctrl+P` | Ganze Seite | Den Dialog zum Verwalten der Projekte öffnen oder schließen |
| `⌘/` / `Ctrl+/` | Ganze Seite | Das Fenster mit den Tastenkürzeln anzeigen |
| `⌘,` / `Ctrl+,` | Ganze Seite | Einstellungen öffnen |
| `⌘⇧L` / `Ctrl+Shift+L` | Ganze Seite | Zum nächsten Design wechseln (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → deine eigenen Designs) |
| `⌘⇧N` / `Ctrl+Shift+N` | Ganze Seite | Die rechte Seitenleiste ein- oder ausblenden (Notizblock, Anmerkungen, Artefakte) |

> Manche Browser behalten `⌘T` und `⌘K` für sich.

## Nachrichtenfeld im Chat

| Kürzel | Kontext | Aktion |
|----------|---------|--------|
| `Enter` | Nachrichtenfeld | Nachricht senden (arbeitet pi noch, kommt sie in die Warteschlange). Auf dem Smartphone oder Tablet beginnt damit eine neue Zeile |
| `Ctrl+Enter` / `⌘Enter` | Nachrichtenfeld | Die laufende Antwort mit dieser Nachricht lenken |
| `Shift+Enter` | Nachrichtenfeld | Zeilenumbruch einfügen |
| `Shift+Tab` | Nachrichtenfeld | Zur nächsten Denkstufe wechseln (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` | Nachrichtenfeld | Die Modellauswahl öffnen (zum Filtern tippen, mit Enter auswählen, der Fokus springt zurück ins Nachrichtenfeld) |
| `Ctrl+L` | Nachrichtenfeld | Das Kontext-Popover öffnen, wobei **Kontext komprimieren** ausgewählt ist. `Enter` komprimiert, `Escape` führt zurück ins Nachrichtenfeld |

> `Ctrl+L` ist auch unter macOS `Ctrl`; `⌘L` bleibt für die Adressleiste des Browsers.

## Popups für Slash-Befehle und @-Erwähnungen

| Kürzel | Kontext | Aktion |
|----------|---------|--------|
| `/` | Am Anfang der Nachricht | Die Palette mit Prompt-Vorlagen und Skills öffnen. `/compact` komprimiert den Kontext; mit Text dahinter sagst du pi, was die Zusammenfassung behalten soll |
| `@` | Überall in der Nachricht | Autovervollständigung für Dateien und Ordner öffnen |
| `ArrowUp` / `ArrowDown` | Popup offen | In der Liste navigieren |
| `Enter` / `Tab` | Popup offen | Den markierten Eintrag einfügen |
| `Escape` | Popup offen | Das Popup schließen |

## Nachrichten in der Warteschlange

Diese Kürzel funktionieren, solange die Warteschlange angezeigt wird und das Nachrichtenfeld leer ist (oder der Fokus in keinem Eingabefeld liegt).

| Kürzel | Aktion |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Zwischen den wartenden Nachrichten wechseln |
| `Enter` | Die markierte Nachricht jetzt senden |
| `E` | Die markierte Nachricht bearbeiten |
| `Backspace` / `Delete` | Die markierte Nachricht entfernen |
| `Escape` | Die Warteschlange verlassen und zum Nachrichtenfeld zurückkehren |

## Einträge ein- und ausblenden

Diese Kürzel funktionieren, wenn der Fokus **nicht** in einem Eingabe- oder Textfeld liegt. `t`, `o` und `p` funktionieren nur, solange die [Aktivitätsansicht](follow-work.md) ausgeschaltet ist.

| Kürzel | Aktion |
|----------|--------|
| `a` | Die Aktivitätsansicht ein- oder ausschalten |
| `t` | Die Überlegungen ein- oder ausblenden |
| `o` | Die Tools ein- oder ausblenden |
| `p` | Die Tool-Ausgaben ein- oder ausblenden |

## Paletten, Menüs & Sheets

| Kürzel | Kontext | Aktion |
|----------|---------|--------|
| `Escape` | Ganze Seite | Offene Paletten, Menüs oder Sheets schließen; die Suche in der Gliederung leeren |
| `⌘K` / `Ctrl+K` | Ganze Seite | Palette mit der Sitzungsliste öffnen |
| `ArrowUp` / `ArrowDown` | Palette mit der Sitzungsliste | In den gefundenen Sitzungen navigieren |
| `Enter` | Palette mit der Sitzungsliste | Die ausgewählte (oder erste) Sitzung öffnen |
| `ArrowUp` / `ArrowDown` | Modellauswahl | In der Modellliste navigieren |
| `Enter` | Modellauswahl | Das markierte Modell auswählen |
| `ArrowUp` / `ArrowDown` | Fenster zum Forken | Zwischen den Nachrichten wechseln |
| `Enter` | Fenster zum Forken | Ab der markierten Nachricht forken |
| `Tab` | Sheet im Vollbild | Den Fokus innerhalb des Sheets weiterbewegen |
| `Escape` | Sheet im Vollbild | Das Sheet schließen |
