# Tastenkürzel

## Sitzungsseite (`/session?id=...`)

Wenn du pi-web (`/`) öffnest, gelangst du direkt zu deiner neuesten Sitzung. Diese Tastenkürzel verwendest du also überall.

### Seite scrollen (im Vim-Stil)

Diese funktionieren, wenn der Fokus **nicht** in einem input, textarea oder contenteditable-Element liegt.

| Tastenkürzel | Aktion |
|----------|--------|
| `j` | 300px nach unten scrollen |
| `k` | 300px nach oben scrollen |
| `g g` | Zum Seitenanfang scrollen |
| `G` (Shift+G) | Zum Seitenende scrollen |
| `I` (Shift+I) | Das Textfeld der Chat-Eingabe fokussieren |
| `Escape` | Den Fokus aus dem aktiven Eingabefeld nehmen, damit die j/k-Navigation funktioniert |

### Seitenleiste & Navigation

| Tastenkürzel | Kontext | Aktion |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Seitenweit | Seitenleiste ein-/ausblenden |
| `⌘K` / `Ctrl+K` | Seitenweit | Palette mit der Sitzungsliste öffnen |
| `⌘T` / `Ctrl+T` | Seitenweit | Neue Sitzung |
| `⌘/` / `Ctrl+/` | Seitenweit | Dialog mit den Tastenkürzeln anzeigen |
| `⌘,` / `Ctrl+,` | Seitenweit | Einstellungen öffnen |
| `⌘⇧L` / `Ctrl+Shift+L` | Seitenweit | Zum nächsten Theme wechseln (Dunkel → Hell → Nord → Dracula → Benutzerdefiniert → deine eigenen Themes) |
| `⌘⇧N` / `Ctrl+Shift+N` | Seitenweit | Rechte Seitenleiste ein-/ausblenden (Scratchpad, Anmerkungen, Artefakte) |

> `⌘K` und `⌘T` sind auch Browser-Tastenkürzel (Adressleiste fokussieren / neuer Tab). Der Browser fängt sie möglicherweise ab, sofern der Fokus nicht in einem Texteingabefeld liegt.

### Chat-Eingabe

| Tastenkürzel | Kontext | Aktion |
|----------|---------|--------|
| `Enter` | Chat-Textfeld | Nachricht senden (lenkt die aktuelle Antwort, falls pi noch arbeitet) |
| `Shift+Enter` | Chat-Textfeld | Zeilenumbruch einfügen |
| `Shift+Tab` | Chat-Textfeld | Zur nächsten Denkstufe wechseln (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` / `Ctrl+L` | Chat-Textfeld | Popup zur Modellauswahl öffnen (zum Filtern tippen, Enter zum Auswählen, der Fokus kehrt zum Textfeld zurück) |

### Popups für Slash-Befehle und @-Erwähnungen

| Tastenkürzel | Kontext | Aktion |
|----------|---------|--------|
| `/` | Am Anfang der Nachricht | Palette für Prompt-Vorlagen / Skills öffnen |
| `@` | An beliebiger Stelle in der Nachricht | Autovervollständigung für Dateien und Ordner öffnen |
| `ArrowUp` / `ArrowDown` | Popup geöffnet | In der Liste navigieren |
| `Enter` / `Tab` | Popup geöffnet | Markierten Eintrag einfügen |
| `Escape` | Popup geöffnet | Popup schließen |

### Nachrichten in der Warteschlange

Diese funktionieren, während das Warteschlangen-Panel angezeigt wird und das Chat-Textfeld leer ist (oder der Fokus außerhalb aller Eingabefelder liegt).

| Tastenkürzel | Aktion |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Zwischen Nachrichten in der Warteschlange wechseln |
| `Enter` | Markierte Nachricht aus der Warteschlange jetzt senden |
| `E` | Markierte Nachricht aus der Warteschlange bearbeiten |
| `Backspace` / `Delete` | Markierte Nachricht entfernen |
| `Escape` | Warteschlange verlassen und zum Textfeld zurückkehren |

### Sichtbarkeit von Einträgen umschalten

| Tastenkürzel | Kontext | Aktion |
|----------|---------|--------|
| `t` | Wenn der Fokus **nicht** in einem input/textarea liegt | Sichtbarkeit der Denkschritte umschalten |
| `o` | Wenn der Fokus **nicht** in einem input/textarea liegt | Sichtbarkeit der Tools umschalten |
| `p` | Wenn der Fokus **nicht** in einem input/textarea liegt | Tool-Ausgaben ein-/ausblenden |

### Paletten, Menüs & Sheets

| Tastenkürzel | Kontext | Aktion |
|----------|---------|--------|
| `Escape` | Seitenweit | Geöffnete Palette, geöffnetes Menü oder Sheet schließen; Suche in der Gliederung leeren |
| `⌘K` / `Ctrl+K` | Seitenweit | Palette mit der Sitzungsliste öffnen |
| `ArrowUp` / `ArrowDown` | Palette mit der Sitzungsliste | In den Sitzungsergebnissen navigieren |
| `Enter` | Palette mit der Sitzungsliste | Ausgewählte (oder erste) Sitzung öffnen |
| `ArrowUp` / `ArrowDown` | Popup zur Modellauswahl | In der Modellliste navigieren |
| `Enter` | Popup zur Modellauswahl | Markiertes Modell auswählen |
| `ArrowUp` / `ArrowDown` | Fork-Dialog | In den Nachrichten navigieren |
| `Enter` | Fork-Dialog | Ab der markierten Nachricht forken |
| `Tab` | Vollbild-Sheet | Fokus innerhalb des Sheets weiterbewegen |
| `Escape` | Vollbild-Sheet | Sheet schließen |
