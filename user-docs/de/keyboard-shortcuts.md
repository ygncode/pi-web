# Tastenkürzel

## Sitzungsseite (`/session?id=...`)

Wenn du pi-web (`/`) öffnest, landest du direkt in deiner neuesten Sitzung. Dies sind also die Tastenkürzel, die du überall verwendest.

### Seite scrollen (im Vim-Stil)

Diese funktionieren, wenn der Fokus **nicht** auf einem Input, einer Textarea oder einem contenteditable-Element liegt.

| Tastenkürzel | Aktion |
|----------|--------|
| `j` | 300px nach unten scrollen |
| `k` | 300px nach oben scrollen |
| `g g` | Zum Seitenanfang scrollen |
| `G` (Shift+G) | Zum Seitenende scrollen |
| `I` (Shift+I) | Textarea des Chat-Eingabefelds fokussieren |
| `Escape` | Fokus aus dem aktiven Eingabefeld entfernen, damit die Navigation mit j/k funktioniert |

### Seitenleiste & Navigation

| Tastenkürzel | Kontext | Aktion |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Seitenebene | Seitenleiste ein-/ausblenden |
| `⌘K` / `Ctrl+K` | Seitenebene | Palette mit der Sitzungsliste öffnen |
| `⌘T` / `Ctrl+T` | Seitenebene | Neue Sitzung |
| `⌘P` / `Ctrl+P` | Seitenebene | Dialog zur Projektverwaltung öffnen oder schließen |
| `⌘/` / `Ctrl+/` | Seitenebene | Dialog mit den Tastenkürzeln anzeigen |
| `⌘,` / `Ctrl+,` | Seitenebene | Einstellungen öffnen |
| `⌘⇧L` / `Ctrl+Shift+L` | Seitenebene | Zum nächsten Theme wechseln (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → deine eigenen Themes) |
| `⌘⇧N` / `Ctrl+Shift+N` | Seitenebene | Rechte Seitenleiste ein-/ausblenden (Notizblock, Anmerkungen, Artefakte) |

> `⌘K` und `⌘T` sind auch Browser-Tastenkürzel (Adressleiste fokussieren / neuer Tab). Der Browser fängt sie möglicherweise ab, sofern der Fokus nicht in einem Texteingabefeld liegt.

### Chat-Eingabefeld

| Tastenkürzel | Kontext | Aktion |
|----------|---------|--------|
| `Enter` | Chat-Textarea | Nachricht absenden (wird in die Warteschlange gestellt, falls pi noch arbeitet) |
| `Ctrl+Enter` / `⌘Enter` | Chat-Textarea | Die laufende Antwort mit dieser Nachricht lenken |
| `Shift+Enter` | Chat-Textarea | Zeilenumbruch einfügen |
| `Shift+Tab` | Chat-Textarea | Zur nächsten Denkstufe wechseln (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` / `Ctrl+L` | Chat-Textarea | Popup zur Modellauswahl öffnen (zum Filtern tippen, Enter zum Auswählen, der Fokus kehrt zur Textarea zurück) |

### Popups für Slash-Befehle und @-Erwähnungen

| Tastenkürzel | Kontext | Aktion |
|----------|---------|--------|
| `/` | Am Anfang der Nachricht | Palette mit Prompt-Vorlagen / Skills öffnen |
| `@` | Beliebige Stelle in der Nachricht | Autovervollständigung für Dateien und Ordner öffnen |
| `ArrowUp` / `ArrowDown` | Popup geöffnet | In der Liste navigieren |
| `Enter` / `Tab` | Popup geöffnet | Markierten Eintrag einfügen |
| `Escape` | Popup geöffnet | Popup schließen |

### Nachrichten in der Warteschlange

Diese funktionieren, während das Warteschlangen-Panel angezeigt wird und die Chat-Textarea leer ist (oder der Fokus außerhalb aller Eingabefelder liegt).

| Tastenkürzel | Aktion |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Zwischen den Nachrichten in der Warteschlange wechseln |
| `Enter` | Markierte Nachricht aus der Warteschlange jetzt senden |
| `E` | Markierte Nachricht aus der Warteschlange bearbeiten |
| `Backspace` / `Delete` | Markierte Nachricht entfernen |
| `Escape` | Warteschlange verlassen und zur Textarea zurückkehren |

### Sichtbarkeit von Einträgen umschalten

| Tastenkürzel | Kontext | Aktion |
|----------|---------|--------|
| `t` | Wenn der Fokus **nicht** auf einem Input oder einer Textarea liegt | Gedankengänge ein-/ausblenden |
| `o` | Wenn der Fokus **nicht** auf einem Input oder einer Textarea liegt | Tools ein-/ausblenden |
| `p` | Wenn der Fokus **nicht** auf einem Input oder einer Textarea liegt | Tool-Ausgaben ein-/ausblenden |

### Paletten, Menüs & Sheets

| Tastenkürzel | Kontext | Aktion |
|----------|---------|--------|
| `Escape` | Seitenebene | Geöffnete Paletten, Menüs oder Sheets schließen; Suche in der Gliederung leeren |
| `⌘K` / `Ctrl+K` | Seitenebene | Palette mit der Sitzungsliste öffnen |
| `ArrowUp` / `ArrowDown` | Palette mit der Sitzungsliste | In den Sitzungsergebnissen navigieren |
| `Enter` | Palette mit der Sitzungsliste | Ausgewählte (oder erste) Sitzung öffnen |
| `ArrowUp` / `ArrowDown` | Popup zur Modellauswahl | In der Modellliste navigieren |
| `Enter` | Popup zur Modellauswahl | Markiertes Modell auswählen |
| `ArrowUp` / `ArrowDown` | Fork-Dialog | In den Nachrichten navigieren |
| `Enter` | Fork-Dialog | Ab der markierten Nachricht forken |
| `Tab` | Vollbild-Sheet | Fokus innerhalb des Sheets weiterschalten |
| `Escape` | Vollbild-Sheet | Sheet schließen |
