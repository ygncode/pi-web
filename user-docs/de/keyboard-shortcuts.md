# Tastenkombinationen

## Sitzungsseite (`/session?id=...`)

Wenn du pi-web (`/`) öffnest, gelangst du direkt zu deiner letzten Sitzung. Daher verwendest du diese Tastenkombinationen überall.

### Seitenscrollen (Vim-Stil)

Diese funktionieren, wenn der Fokus **nicht** in einem Eingabefeld, Textbereich oder contenteditable-Element liegt.

| Tastenkombination | Aktion |
|----------|--------|
| `j` | 300 px nach unten scrollen |
| `k` | 300 px nach oben scrollen |
| `g g` | Zum Seitenanfang scrollen |
| `G` (Shift+G) | Zum Seitenende scrollen |
| `I` (Shift+I) | Den Textbereich des Chat-Editors fokussieren |
| `Escape` | Den Fokus vom aktiven Eingabefeld lösen, damit die j/k-Navigation funktioniert |

### Seitenleiste & Navigation

| Tastenkombination | Kontext | Aktion |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Seitenebene | Sichtbarkeit der Seitenleiste umschalten |
| `⌘K` / `Ctrl+K` | Seitenebene | Sitzungsliste öffnen |
| `⌘T` / `Ctrl+T` | Seitenebene | Neue Sitzung |
| `⌘P` / `Ctrl+P` | Seitenebene | Dialog zum Verwalten von Projekten öffnen oder schließen |
| `⌘/` / `Ctrl+/` | Seitenebene | Dialog mit den Tastenkombinationen anzeigen |
| `⌘,` / `Ctrl+,` | Seitenebene | Einstellungen öffnen |
| `⌘⇧L` / `Ctrl+Shift+L` | Seitenebene | Zum nächsten Theme wechseln (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → deine eigenen Themes) |
| `⌘⇧N` / `Ctrl+Shift+N` | Seitenebene | Rechte Seitenleiste umschalten (Notizblock, Anmerkungen, Artefakte) |

> `⌘K` und `⌘T` sind auch Browser-Tastenkombinationen (Adressleiste fokussieren / neuer Tab). Der Browser fängt sie möglicherweise ab, sofern der Fokus nicht in einem Texteingabefeld liegt.

### Chat-Editor

| Tastenkombination | Kontext | Aktion |
|----------|---------|--------|
| `Enter` | Chat-Textbereich | Nachricht absenden (wird eingereiht, wenn pi noch arbeitet) |
| `Ctrl+Enter` / `⌘Enter` | Chat-Textbereich | Mit dieser Nachricht die aktuelle Antwort steuern |
| `Shift+Enter` | Chat-Textbereich | Zeilenumbruch einfügen |
| `Shift+Tab` | Chat-Textbereich | Zur nächsten Denkstufe wechseln (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` | Chat-Textbereich | Modellauswahl-Popup öffnen (zum Filtern tippen, mit Enter auswählen, Fokus kehrt zum Textbereich zurück) |
| `Ctrl+L` | Chat-Textbereich | Kontext-Popover mit ausgewähltem **Kontext kompaktieren** öffnen. `Enter` kompaktet, `Escape` kehrt zum Textbereich zurück |

> `Ctrl+L` ist auch unter macOS `Ctrl`; `⌘L` bleibt die Adressleiste des Browsers. Bevor das Kompaktieren eingeführt wurde, war `Ctrl+L` eine zweite Tastenkombination für die Modellauswahl.

### Slash-Befehls- und @Erwähnungs-Popups

| Tastenkombination | Kontext | Aktion |
|----------|---------|--------|
| `/` | Nachrichtenanfang | Prompt-Vorlagen-/Skill-Auswahl öffnen. `/compact` kompaktet den Kontext; der Text danach gibt pi vor, was die Zusammenfassung beibehalten soll |
| `@` | Überall in der Nachricht | Autovervollständigung für Dateien und Ordner öffnen |
| `ArrowUp` / `ArrowDown` | Popup geöffnet | In der Liste navigieren |
| `Enter` / `Tab` | Popup geöffnet | Hervorgehobenen Eintrag einfügen |
| `Escape` | Popup geöffnet | Popup schließen |

### Eingereihte Nachrichten

Diese funktionieren, wenn das Warteschlangenfeld angezeigt wird und der Chat-Textbereich leer ist (oder der Fokus außerhalb aller Eingabefelder liegt).

| Tastenkombination | Aktion |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Zwischen eingereihten Nachrichten wechseln |
| `Enter` | Die hervorgehobene eingereihte Nachricht jetzt senden |
| `E` | Die hervorgehobene eingereihte Nachricht bearbeiten |
| `Backspace` / `Delete` | Die hervorgehobene Nachricht entfernen |
| `Escape` | Warteschlange verlassen und zum Textbereich zurückkehren |

### Sichtbarkeit von Einträgen umschalten

| Tastenkombination | Kontext | Aktion |
|----------|---------|--------|
| `t` | Wenn der Fokus **nicht** in einem Eingabefeld/Textbereich liegt | Sichtbarkeit von Denkprozessen umschalten |
| `o` | Wenn der Fokus **nicht** in einem Eingabefeld/Textbereich liegt | Sichtbarkeit von Tools umschalten |
| `p` | Wenn der Fokus **nicht** in einem Eingabefeld/Textbereich liegt | Tool-Ausgaben umschalten |

### Auswahllisten, Menüs & Dialoge

| Tastenkombination | Kontext | Aktion |
|----------|---------|--------|
| `Escape` | Seitenebene | Eine geöffnete Auswahlliste, ein Menü oder einen Dialog schließen; die Gliederungssuche zurücksetzen |
| `⌘K` / `Ctrl+K` | Seitenebene | Sitzungsliste öffnen |
| `ArrowUp` / `ArrowDown` | Sitzungsliste | In den Sitzungsergebnissen navigieren |
| `Enter` | Sitzungsliste | Die ausgewählte (oder erste) Sitzung öffnen |
| `ArrowUp` / `ArrowDown` | Modellauswahl-Popup | In der Modellliste navigieren |
| `Enter` | Modellauswahl-Popup | Hervorgehobenes Modell auswählen |
| `ArrowUp` / `ArrowDown` | Fork-Dialog | In den Nachrichten navigieren |
| `Enter` | Fork-Dialog | Beim hervorgehobenen Eintrag einen Fork erstellen |
| `Tab` | Vollbilddialog | Fokus innerhalb des Dialogs weiterbewegen |
| `Escape` | Vollbilddialog | Dialog schließen |
