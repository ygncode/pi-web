# Tastenkürzel

## Sitzungsseite (`/session?id=...`)

Beim Öffnen von pi-web (`/`) gelangst du direkt zu deiner neuesten Sitzung – dies sind also die Tastenkürzel, die du überall verwendest.

### Seite scrollen (im Vim-Stil)

Diese funktionieren, wenn der Fokus **nicht** auf einem input-, textarea- oder contenteditable-Element liegt.

| Tastenkürzel | Aktion |
|----------|--------|
| `j` | 300px nach unten scrollen |
| `k` | 300px nach oben scrollen |
| `g g` | Zum Seitenanfang scrollen |
| `G` (Shift+G) | Zum Seitenende scrollen |
| `I` (Shift+I) | Textfeld des Chat-Composers fokussieren |
| `Escape` | Fokus vom aktiven Eingabefeld nehmen, damit die j/k-Navigation funktioniert |

### Seitenleiste & Navigation

| Tastenkürzel | Kontext | Aktion |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Seitenebene | Seitenleiste ein-/ausblenden |
| `⌘K` / `Ctrl+K` | Seitenebene | Palette mit der Sitzungsliste öffnen |
| `⌘T` / `Ctrl+T` | Seitenebene | Neue Sitzung |
| `⌘/` / `Ctrl+/` | Seitenebene | Dialog mit den Tastenkürzeln anzeigen |
| `⌘,` / `Ctrl+,` | Seitenebene | Einstellungen öffnen |
| `⌘⇧L` / `Ctrl+Shift+L` | Seitenebene | Zum nächsten Theme wechseln (Dark → Light → Nord → Dracula → Custom) |
| `⌘⇧N` / `Ctrl+Shift+N` | Seitenebene | Rechte Seitenleiste ein-/ausblenden (Notizblock, Anmerkungen, Artefakte) |

> `⌘K` und `⌘T` sind auch Browser-Tastenkürzel (Adressleiste fokussieren / neuer Tab). Der Browser fängt sie möglicherweise ab, sofern der Fokus nicht in einem Texteingabefeld liegt.

### Chat-Composer

| Tastenkürzel | Kontext | Aktion |
|----------|---------|--------|
| `Enter` | Chat-Textfeld | Nachricht absenden (wird in die Warteschlange gestellt, wenn pi noch arbeitet) |
| `Ctrl+Enter` / `⌘Enter` | Chat-Textfeld | Die aktuelle Antwort mit dieser Nachricht steuern |
| `Shift+Enter` | Chat-Textfeld | Zeilenumbruch einfügen |
| `Shift+Tab` | Chat-Textfeld | Zur nächsten Denkstufe wechseln (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` / `Ctrl+L` | Chat-Textfeld | Popup zur Modellauswahl öffnen (tippen zum Filtern, Enter zum Auswählen, der Fokus kehrt zum Textfeld zurück) |

### Popups für Slash-Befehle und @-Erwähnungen

| Tastenkürzel | Kontext | Aktion |
|----------|---------|--------|
| `/` | Anfang der Nachricht | Palette für Prompt-Vorlagen / Skills öffnen |
| `@` | Beliebige Stelle in der Nachricht | Autovervollständigung für Dateien und Ordner öffnen |
| `ArrowUp` / `ArrowDown` | Popup geöffnet | In der Liste navigieren |
| `Enter` / `Tab` | Popup geöffnet | Hervorgehobenen Eintrag einfügen |
| `Escape` | Popup geöffnet | Popup schließen |

### Nachrichten in der Warteschlange

Diese funktionieren, solange das Warteschlangen-Panel angezeigt wird und das Chat-Textfeld leer ist (oder der Fokus außerhalb eines Eingabefelds liegt).

| Tastenkürzel | Aktion |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Zwischen Nachrichten in der Warteschlange wechseln |
| `Enter` | Hervorgehobene Nachricht aus der Warteschlange jetzt senden |
| `E` | Hervorgehobene Nachricht in der Warteschlange bearbeiten |
| `Backspace` / `Delete` | Hervorgehobene Nachricht entfernen |
| `Escape` | Warteschlange verlassen und zum Textfeld zurückkehren |

### Sichtbarkeit von Einträgen umschalten

| Tastenkürzel | Kontext | Aktion |
|----------|---------|--------|
| `t` | Wenn der Fokus **nicht** in einem input/textarea liegt | Sichtbarkeit der Denkschritte umschalten |
| `o` | Wenn der Fokus **nicht** in einem input/textarea liegt | Sichtbarkeit der Tools umschalten |
| `p` | Wenn der Fokus **nicht** in einem input/textarea liegt | Tool-Ausgaben umschalten |

### Paletten, Menüs & Sheets

| Tastenkürzel | Kontext | Aktion |
|----------|---------|--------|
| `Escape` | Seitenebene | Geöffnete Palette, geöffnetes Menü oder Sheet schließen; Gliederungssuche leeren |
| `⌘K` / `Ctrl+K` | Seitenebene | Palette mit der Sitzungsliste öffnen |
| `ArrowUp` / `ArrowDown` | Palette mit der Sitzungsliste | In den Sitzungsergebnissen navigieren |
| `Enter` | Palette mit der Sitzungsliste | Ausgewählte (oder erste) Sitzung öffnen |
| `ArrowUp` / `ArrowDown` | Popup zur Modellauswahl | In der Modellliste navigieren |
| `Enter` | Popup zur Modellauswahl | Hervorgehobenes Modell auswählen |
| `ArrowUp` / `ArrowDown` | Fork-Dialog | In den Nachrichten navigieren |
| `Enter` | Fork-Dialog | Ab der hervorgehobenen Nachricht forken |
| `Tab` | Vollbild-Sheet | Fokus innerhalb des Sheets durchlaufen |
| `Escape` | Vollbild-Sheet | Sheet schließen |
