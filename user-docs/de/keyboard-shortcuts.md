# Tastaturkürzel

## Session-Seite (`/session?id=...`)

Beim Öffnen von pi-web (`/`) gelangst du direkt zu deiner letzten Session. Diese Kürzel verwendest du daher überall.

### Seiten-Scrolling (Vim-Stil)

Diese Kürzel funktionieren, wenn der Fokus **nicht** in einem Eingabefeld, Textarea oder contenteditable-Element liegt.

| Kürzel | Aktion |
|----------|--------|
| `j` | 300px nach unten scrollen |
| `k` | 300px nach oben scrollen |
| `g g` | Zum Seitenanfang scrollen |
| `G` (Shift+G) | Zum Seitenende scrollen |
| `I` (Shift+I) | Fokus auf das Chat-Eingabefeld setzen |
| `Escape` | Aktives Eingabefeld verlassen, damit die j/k-Navigation funktioniert |

### Seitenleiste & Navigation

| Kürzel | Kontext | Aktion |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Seitenebene | Sichtbarkeit der Seitenleiste umschalten |
| `⌘K` / `Ctrl+K` | Seitenebene | Session-Liste öffnen |
| `⌘T` / `Ctrl+T` | Seitenebene | Neue Session |
| `⌘/` / `Ctrl+/` | Seitenebene | Modal mit den Tastaturkürzeln anzeigen |
| `⌘,` / `Ctrl+,` | Seitenebene | Einstellungen öffnen |
| `⌘⇧L` / `Ctrl+Shift+L` | Seitenebene | Zum nächsten Theme wechseln (Dunkel → Hell → Nord → Dracula → Benutzerdefiniert) |
| `⌘⇧N` / `Ctrl+Shift+N` | Seitenebene | Rechte Seitenleiste umschalten (Notizblock, Anmerkungen, Artefakte) |

> `⌘K` und `⌘T` sind auch Browser-Kürzel (Adressleiste fokussieren / neuer Tab). Der Browser fängt sie möglicherweise ab, sofern der Fokus nicht in einem Textfeld liegt.

### Chat-Eingabefeld

| Kürzel | Kontext | Aktion |
|----------|---------|--------|
| `Enter` | Chat-Textarea | Nachricht senden (lenkt die aktuelle Antwort, wenn pi noch arbeitet) |
| `Shift+Enter` | Chat-Textarea | Zeilenumbruch einfügen |
| `Shift+Tab` | Chat-Textarea | Zur nächsten Denkstufe wechseln (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` / `Ctrl+L` | Chat-Textarea | Modellauswahl öffnen (tippen zum Filtern, Enter zum Auswählen, Fokus kehrt zur Textarea zurück) |

### Slash-Befehl- und @-Erwähnungs-Popups

| Kürzel | Kontext | Aktion |
|----------|---------|--------|
| `/` | Anfang der Nachricht | Prompt-Vorlagen-/Skill-Auswahl öffnen |
| `@` | Irgendwo in der Nachricht | Datei- und Ordner-Autovervollständigung öffnen |
| `ArrowUp` / `ArrowDown` | Popup geöffnet | In der Liste navigieren |
| `Enter` / `Tab` | Popup geöffnet | Hervorgehobenes Element einfügen |
| `Escape` | Popup geöffnet | Popup schließen |

### Warteschlangen-Nachrichten

Diese Kürzel funktionieren, während das Warteschlangen-Panel angezeigt wird und die Chat-Textarea leer ist (oder der Fokus außerhalb eines Eingabefelds liegt).

| Kürzel | Aktion |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Zwischen Nachrichten in der Warteschlange wechseln |
| `Enter` | Hervorgehobene Nachricht in der Warteschlange sofort senden |
| `E` | Hervorgehobene Nachricht in der Warteschlange bearbeiten |
| `Backspace` / `Delete` | Hervorgehobene Nachricht entfernen |
| `Escape` | Warteschlange verlassen und zur Textarea zurückkehren |

### Sichtbarkeit von Einträgen umschalten

| Kürzel | Kontext | Aktion |
|----------|---------|--------|
| `t` | Wenn der Fokus **nicht** in einem Eingabefeld/Textarea liegt | Sichtbarkeit des Denkens umschalten |
| `o` | Wenn der Fokus **nicht** in einem Eingabefeld/Textarea liegt | Sichtbarkeit der Tools umschalten |
| `p` | Wenn der Fokus **nicht** in einem Eingabefeld/Textarea liegt | Tool-Ausgaben umschalten |

### Auswahlen, Menüs & Sheets

| Kürzel | Kontext | Aktion |
|----------|---------|--------|
| `Escape` | Seitenebene | Jede geöffnete Auswahl, jedes Menü oder Sheet schließen; die Gliederungssuche leeren |
| `⌘K` / `Ctrl+K` | Seitenebene | Session-Liste öffnen |
| `ArrowUp` / `ArrowDown` | Session-Liste | Durch Session-Ergebnisse navigieren |
| `Enter` | Session-Liste | Ausgewählte (oder erste) Session öffnen |
| `ArrowUp` / `ArrowDown` | Modellauswahl | Durch Modellliste navigieren |
| `Enter` | Modellauswahl | Hervorgehobenes Modell auswählen |
| `ArrowUp` / `ArrowDown` | Fork-Modal | Durch Nachrichten navigieren |
| `Enter` | Fork-Modal | Von der hervorgehobenen Nachricht forken |
| `Tab` | Vollbild-Sheet | Fokus innerhalb des Sheets durchlaufen |
| `Escape` | Vollbild-Sheet | Sheet schließen |
