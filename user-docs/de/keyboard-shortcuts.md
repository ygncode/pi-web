# Tastenkürzel

`⌘/` oder `Ctrl+/` zeigt dir die wichtigsten Tastenkürzel direkt in pi-web. Diese Seite listet alle auf. Sie lassen sich noch nicht ändern; das ist [geplant](roadmap.md).

## Seite scrollen (wie in Vim)

Diese Kürzel funktionieren, wenn der Fokus **nicht** in einem Eingabefeld, Textfeld oder bearbeitbaren Element (contenteditable) liegt.

| Tastenkürzel | Aktion |
|----------|--------|
| `j` | 300 px nach unten scrollen |
| `k` | 300 px nach oben scrollen |
| `g g` | Zum Seitenanfang scrollen |
| `G` (Shift+G) | Zum Seitenende scrollen |
| `I` (Shift+I) | Das Texteingabefeld des Chats fokussieren |
| `Escape` | Das aktive Eingabefeld verlassen, damit die Navigation mit j/k funktioniert |

## Seitenleiste & Navigation

| Tastenkürzel | Kontext | Aktion |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Gesamte Seite | Seitenleiste ein- oder ausblenden |
| `⌘K` / `Ctrl+K` | Gesamte Seite | Palette mit der Sitzungsliste öffnen |
| `⌘T` / `Ctrl+T` | Gesamte Seite | Neue Sitzung |
| `⌘P` / `Ctrl+P` | Gesamte Seite | Den Dialog zur Projektverwaltung öffnen oder schließen |
| `⌘/` / `Ctrl+/` | Gesamte Seite | Das Fenster mit den Tastenkürzeln anzeigen |
| `⌘,` / `Ctrl+,` | Gesamte Seite | Einstellungen öffnen |
| `⌘⇧L` / `Ctrl+Shift+L` | Gesamte Seite | Zum nächsten Design wechseln (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → deine eigenen Designs) |
| `⌘⇧N` / `Ctrl+Shift+N` | Gesamte Seite | Die rechte Seitenleiste ein- oder ausblenden (Notizblock, Anmerkungen, Artefakte) |

> Manche Browser reservieren `⌘T` und `⌘K` für sich.

## Chat-Eingabe

| Tastenkürzel | Kontext | Aktion |
|----------|---------|--------|
| `Enter` | Chat-Textfeld | Nachricht senden (kommt in die Warteschlange, wenn pi noch arbeitet). Auf Smartphone oder Tablet beginnt es eine neue Zeile |
| `Ctrl+Enter` / `⌘Enter` | Chat-Textfeld | Die laufende Antwort mit dieser Nachricht steuern |
| `Shift+Enter` | Chat-Textfeld | Neue Zeile einfügen |
| `Shift+Tab` | Chat-Textfeld | Zur nächsten Denkstufe wechseln (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` | Chat-Textfeld | Popup zur Modellauswahl öffnen (tippen zum Filtern, Enter zum Auswählen, danach springt der Fokus zurück ins Textfeld) |
| `Ctrl+L` | Chat-Textfeld | Das Kontext-Popover öffnen, mit **Kontext komprimieren** ausgewählt. `Enter` komprimiert, `Escape` führt zurück ins Textfeld |

> `Ctrl+L` ist auch unter macOS `Ctrl`; `⌘L` bleibt die Adressleiste des Browsers.

## Popups für Slash-Befehle und @-Erwähnungen

| Tastenkürzel | Kontext | Aktion |
|----------|---------|--------|
| `/` | Anfang der Nachricht | Die Palette mit Prompt-Vorlagen und Skills öffnen. `/compact` komprimiert den Kontext; Text danach sagt pi, was die Zusammenfassung behalten soll. `/reload` startet pi für diese Sitzung neu |
| `@` | Irgendwo in der Nachricht | Autovervollständigung für Dateien und Ordner öffnen |
| `ArrowUp` / `ArrowDown` | Popup geöffnet | In der Liste navigieren |
| `Enter` / `Tab` | Popup geöffnet | Den markierten Eintrag einfügen |
| `Escape` | Popup geöffnet | Das Popup schließen |

## Nachrichten in der Warteschlange

Diese Kürzel funktionieren, solange das Panel der Warteschlange angezeigt wird und das Chat-Textfeld leer ist (oder der Fokus in keinem Eingabefeld liegt).

| Tastenkürzel | Aktion |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Zwischen den Nachrichten in der Warteschlange wechseln |
| `Enter` | Die markierte Nachricht aus der Warteschlange jetzt senden |
| `E` | Die markierte Nachricht aus der Warteschlange bearbeiten |
| `Backspace` / `Delete` | Die markierte Nachricht entfernen |
| `Escape` | Die Warteschlange verlassen und zum Textfeld zurückkehren |

## Einträge ein- und ausblenden

Diese Kürzel funktionieren, wenn der Fokus **nicht** in einem Eingabe- oder Textfeld liegt. `t`, `o` und `p` funktionieren nur, solange die [Aktivitätsansicht](follow-work.md) ausgeschaltet ist.

| Tastenkürzel | Aktion |
|----------|--------|
| `a` | Die Aktivitätsansicht ein- oder ausschalten |
| `t` | Denkschritte ein- oder ausblenden |
| `o` | Tools ein- oder ausblenden |
| `p` | Tool-Ausgaben ein- oder ausblenden |

## Paletten, Menüs & Sheets

| Tastenkürzel | Kontext | Aktion |
|----------|---------|--------|
| `Escape` | Gesamte Seite | Jede geöffnete Palette, jedes Menü und jedes Sheet schließen; die Suche in der Gliederung leeren |
| `⌘K` / `Ctrl+K` | Gesamte Seite | Palette mit der Sitzungsliste öffnen |
| `ArrowUp` / `ArrowDown` | Palette mit der Sitzungsliste | In den Sitzungsergebnissen navigieren |
| `Enter` | Palette mit der Sitzungsliste | Die ausgewählte (oder die erste) Sitzung öffnen |
| `ArrowUp` / `ArrowDown` | Popup zur Modellauswahl | In der Modellliste navigieren |
| `Enter` | Popup zur Modellauswahl | Das markierte Modell auswählen |
| `ArrowUp` / `ArrowDown` | Fenster zum Forken | In den Nachrichten navigieren |
| `Enter` | Fenster zum Forken | Ab der markierten Nachricht forken |
| `Tab` | Vollbild-Sheet | Den Fokus innerhalb des Sheets wechseln |
| `Escape` | Vollbild-Sheet | Das Sheet schließen |
