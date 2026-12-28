# Tastenkürzel

## Sitzungsseite (`/session?id=...`)

Wenn du pi-web (`/`) öffnest, landest du direkt in deiner letzten Sitzung. Diese Tastenkürzel verwendest du also überall.

### Seite scrollen (im Vim-Stil)

Diese funktionieren, wenn der Fokus **nicht** in einem input-, textarea- oder contenteditable-Element liegt.

| Tastenkürzel | Aktion |
|----------|--------|
| `j` | 300px nach unten scrollen |
| `k` | 300px nach oben scrollen |
| `g g` | Zum Seitenanfang scrollen |
| `G` (Shift+G) | Zum Seitenende scrollen |
| `I` (Shift+I) | Das Textfeld des Chat-Eingabebereichs fokussieren |
| `Escape` | Fokus vom aktiven Eingabefeld entfernen, damit die Navigation mit j/k funktioniert |

### Seitenleiste & Navigation

| Tastenkürzel | Kontext | Aktion |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Seitenweit | Seitenleiste ein- oder ausblenden |
| `⌘K` / `Ctrl+K` | Seitenweit | Palette mit der Sitzungsliste öffnen |
| `⌘T` / `Ctrl+T` | Seitenweit | Neue Sitzung |
| `⌘P` / `Ctrl+P` | Seitenweit | Dialog zur Projektverwaltung öffnen oder schließen |
| `⌘/` / `Ctrl+/` | Seitenweit | Dialog mit den Tastenkürzeln anzeigen |
| `⌘,` / `Ctrl+,` | Seitenweit | Einstellungen öffnen |
| `⌘⇧L` / `Ctrl+Shift+L` | Seitenweit | Zum nächsten Theme wechseln (Dunkel → Hell → Nord → Dracula → Christmas 2026 → New Year 2027 → Benutzerdefiniert → deine eigenen Themes) |
| `⌘⇧N` / `Ctrl+Shift+N` | Seitenweit | Rechte Seitenleiste ein- oder ausblenden (Notizblock, Anmerkungen, Artefakte) |

> `⌘K` und `⌘T` sind auch Tastenkürzel des Browsers (Adressleiste fokussieren / neuer Tab). Der Browser fängt sie möglicherweise ab, sofern der Fokus nicht in einem Texteingabefeld liegt.

### Chat-Eingabebereich

| Tastenkürzel | Kontext | Aktion |
|----------|---------|--------|
| `Enter` | Chat-Textfeld | Nachricht absenden (wird in die Warteschlange gestellt, wenn pi noch arbeitet) |
| `Ctrl+Enter` / `⌘Enter` | Chat-Textfeld | Die laufende Antwort mit dieser Nachricht lenken |
| `Shift+Enter` | Chat-Textfeld | Zeilenumbruch einfügen |
| `Shift+Tab` | Chat-Textfeld | Zur nächsten Denkstufe wechseln (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` | Chat-Textfeld | Popup zur Modellauswahl öffnen (zum Filtern tippen, mit Enter auswählen, der Fokus kehrt zum Textfeld zurück) |
| `Ctrl+L` | Chat-Textfeld | Das Kontext-Popover mit ausgewähltem **Kontext komprimieren** öffnen. `Enter` komprimiert, `Escape` führt zurück zum Textfeld |

> `Ctrl+L` ist auch unter macOS `Ctrl`; `⌘L` bleibt der Adressleiste des Browsers vorbehalten. Bevor es die Komprimierung gab, war `Ctrl+L` ein zweites Tastenkürzel für die Modellauswahl.

### Popups für Slash-Befehle und @-Erwähnungen

| Tastenkürzel | Kontext | Aktion |
|----------|---------|--------|
| `/` | Anfang der Nachricht | Palette mit Prompt-Vorlagen / Skills öffnen. `/compact` komprimiert den Kontext; der Text danach sagt pi, was die Zusammenfassung behalten soll |
| `@` | Beliebige Stelle in der Nachricht | Autovervollständigung für Dateien und Ordner öffnen |
| `ArrowUp` / `ArrowDown` | Popup geöffnet | In der Liste navigieren |
| `Enter` / `Tab` | Popup geöffnet | Den hervorgehobenen Eintrag einfügen |
| `Escape` | Popup geöffnet | Das Popup schließen |

### Nachrichten in der Warteschlange

Diese funktionieren, während das Warteschlangen-Panel angezeigt wird und das Chat-Textfeld leer ist (oder der Fokus außerhalb aller Eingabefelder liegt).

| Tastenkürzel | Aktion |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Zwischen den Nachrichten in der Warteschlange wechseln |
| `Enter` | Die hervorgehobene Nachricht aus der Warteschlange jetzt senden |
| `E` | Die hervorgehobene Nachricht in der Warteschlange bearbeiten |
| `Backspace` / `Delete` | Die hervorgehobene Nachricht entfernen |
| `Escape` | Die Warteschlange verlassen und zum Textfeld zurückkehren |

### Sichtbarkeit von Einträgen umschalten

`t`, `o` und `p` funktionieren nur, solange die Aktivitätsansicht ausgeschaltet ist.

| Tastenkürzel | Kontext | Aktion |
|----------|---------|--------|
| `a` | Wenn der Fokus **nicht** in einem input-/textarea-Element liegt | Die Aktivitätsansicht ein- oder ausschalten |
| `t` | Wenn der Fokus **nicht** in einem input-/textarea-Element liegt | Sichtbarkeit der Denkschritte umschalten |
| `o` | Wenn der Fokus **nicht** in einem input-/textarea-Element liegt | Sichtbarkeit der Tools umschalten |
| `p` | Wenn der Fokus **nicht** in einem input-/textarea-Element liegt | Tool-Ausgaben ein- oder ausblenden |

### Paletten, Menüs & Sheets

| Tastenkürzel | Kontext | Aktion |
|----------|---------|--------|
| `Escape` | Seitenweit | Jede geöffnete Palette, jedes Menü oder Sheet schließen; die Suche in der Gliederung leeren |
| `⌘K` / `Ctrl+K` | Seitenweit | Palette mit der Sitzungsliste öffnen |
| `ArrowUp` / `ArrowDown` | Palette mit der Sitzungsliste | In den Sitzungsergebnissen navigieren |
| `Enter` | Palette mit der Sitzungsliste | Die ausgewählte (oder erste) Sitzung öffnen |
| `ArrowUp` / `ArrowDown` | Popup zur Modellauswahl | In der Modellliste navigieren |
| `Enter` | Popup zur Modellauswahl | Das hervorgehobene Modell auswählen |
| `ArrowUp` / `ArrowDown` | Fork-Dialog | Zwischen Nachrichten navigieren |
| `Enter` | Fork-Dialog | Ab der hervorgehobenen Nachricht forken |
| `Tab` | Vollbild-Sheet | Den Fokus innerhalb des Sheets weiterschalten |
| `Escape` | Vollbild-Sheet | Das Sheet schließen |
