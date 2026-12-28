# Tastenkürzel

`⌘/` oder `Ctrl+/` zeigt direkt in pi-web die wichtigsten Tastenkürzel. Auf dieser Seite findest du alle. Ändern kannst du sie noch nicht; das ist [geplant](roadmap.md).

## Seite scrollen (wie in Vim)

Diese Kürzel funktionieren, wenn der Fokus **nicht** in einem input-, textarea- oder contenteditable-Element liegt.

| Kürzel | Aktion |
|----------|--------|
| `j` | 300px nach unten scrollen |
| `k` | 300px nach oben scrollen |
| `g g` | An den Seitenanfang scrollen |
| `G` (Shift+G) | Ans Seitenende scrollen |
| `I` (Shift+I) | Das Eingabefeld des Chats fokussieren |
| `Escape` | Das aktive Eingabefeld verlassen, damit die Navigation mit j/k funktioniert |

## Seitenleiste & Navigation

| Kürzel | Kontext | Aktion |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Ganze Seite | Seitenleiste ein- oder ausblenden |
| `⌘K` / `Ctrl+K` | Ganze Seite | Palette mit der Sitzungsliste öffnen |
| `⌘T` / `Ctrl+T` | Ganze Seite | Neue Sitzung |
| `⌘P` / `Ctrl+P` | Ganze Seite | Dialog zur Projektverwaltung öffnen oder schließen |
| `⌘/` / `Ctrl+/` | Ganze Seite | Fenster mit den Tastenkürzeln anzeigen |
| `⌘,` / `Ctrl+,` | Ganze Seite | Einstellungen öffnen |
| `⌘⇧L` / `Ctrl+Shift+L` | Ganze Seite | Zum nächsten Theme wechseln (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → deine eigenen Themes) |
| `⌘⇧N` / `Ctrl+Shift+N` | Ganze Seite | Rechte Seitenleiste ein- oder ausblenden (Notizblock, Anmerkungen, Artefakte) |

> Manche Browser behalten `⌘T` und `⌘K` für sich.

## Eingabefeld des Chats

| Kürzel | Kontext | Aktion |
|----------|---------|--------|
| `Enter` | Eingabefeld | Nachricht senden (arbeitet pi noch, kommt sie in die Warteschlange). Auf dem Smartphone oder Tablet beginnt eine neue Zeile |
| `Ctrl+Enter` / `⌘Enter` | Eingabefeld | Die laufende Antwort mit dieser Nachricht lenken |
| `Shift+Enter` | Eingabefeld | Zeilenumbruch einfügen |
| `Shift+Tab` | Eingabefeld | Zur nächsten Denkstufe wechseln (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` | Eingabefeld | Modellauswahl öffnen (tippen zum Filtern, Enter zum Auswählen, danach ist der Fokus wieder im Eingabefeld) |
| `Ctrl+L` | Eingabefeld | Das Kontext-Popover öffnen, **Kontext komprimieren** ist dabei ausgewählt. `Enter` komprimiert, `Escape` führt zurück zum Eingabefeld |

> `Ctrl+L` ist auch unter macOS `Ctrl`; `⌘L` springt weiterhin in die Adressleiste des Browsers.

## Popups für Slash-Befehle und @-Erwähnungen

| Kürzel | Kontext | Aktion |
|----------|---------|--------|
| `/` | Anfang der Nachricht | Palette mit Prompt-Vorlagen und Skills öffnen. `/compact` komprimiert den Kontext; mit Text dahinter sagst du pi, was die Zusammenfassung behalten soll |
| `@` | Überall in der Nachricht | Autovervollständigung für Dateien und Ordner öffnen |
| `ArrowUp` / `ArrowDown` | Popup offen | In der Liste navigieren |
| `Enter` / `Tab` | Popup offen | Den markierten Eintrag einfügen |
| `Escape` | Popup offen | Popup schließen |

## Nachrichten in der Warteschlange

Diese Kürzel funktionieren, solange die Warteschlange angezeigt wird und das Eingabefeld des Chats leer ist (oder der Fokus in keinem Eingabefeld liegt).

| Kürzel | Aktion |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Zwischen den wartenden Nachrichten wechseln |
| `Enter` | Die markierte Nachricht sofort senden |
| `E` | Die markierte Nachricht bearbeiten |
| `Backspace` / `Delete` | Die markierte Nachricht entfernen |
| `Escape` | Die Warteschlange verlassen und zum Eingabefeld zurückkehren |

## Einträge ein- und ausblenden

Diese Kürzel funktionieren, wenn der Fokus **nicht** in einem Eingabe- oder Textfeld liegt. `t`, `o` und `p` funktionieren nur, solange die [Aktivitätsansicht](follow-work.md) ausgeschaltet ist.

| Kürzel | Aktion |
|----------|--------|
| `a` | Aktivitätsansicht ein- oder ausschalten |
| `t` | Gedankengänge ein- oder ausblenden |
| `o` | Tools ein- oder ausblenden |
| `p` | Tool-Ausgaben ein- oder ausblenden |

## Paletten, Menüs & Sheets

| Kürzel | Kontext | Aktion |
|----------|---------|--------|
| `Escape` | Ganze Seite | Offene Paletten, Menüs oder Sheets schließen; die Suche in der Gliederung leeren |
| `⌘K` / `Ctrl+K` | Ganze Seite | Palette mit der Sitzungsliste öffnen |
| `ArrowUp` / `ArrowDown` | Palette mit der Sitzungsliste | In den Suchergebnissen navigieren |
| `Enter` | Palette mit der Sitzungsliste | Die ausgewählte (oder erste) Sitzung öffnen |
| `ArrowUp` / `ArrowDown` | Modellauswahl | In der Modellliste navigieren |
| `Enter` | Modellauswahl | Das markierte Modell auswählen |
| `ArrowUp` / `ArrowDown` | Forken-Fenster | Zwischen den Nachrichten wechseln |
| `Enter` | Forken-Fenster | Ab der markierten Nachricht forken |
| `Tab` | Sheet im Vollbild | Den Fokus innerhalb des Sheets weitersetzen |
| `Escape` | Sheet im Vollbild | Sheet schließen |
