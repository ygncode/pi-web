# Designs, Schriften und Sprache ändern

Alles dazu findest du unter **Einstellungen** (`⌘,` oder `Ctrl+,`). Es gilt für jeden Browser, der dieses pi-web öffnet.

![Einstellungen zum Erscheinungsbild mit Design, Schriften und Schriftgrößen](../assets/media/settings-appearance-dark.webp)

## Designs

pi-web hat Dark, Light, Nord, Dracula und zwei für die Jahreszeit: Christmas 2026 und New Year 2027. Dark, Light, Nord und Dracula sehen in beta.64 neu aus: Die Unterhaltung hebt sich stärker ab, die Seitenleisten sind ruhiger, und die Designs bringen ihre eigenen Schriften mit. `⌘⇧L` oder `Ctrl+Shift+L` wechselt zum nächsten Design.

![Dieselbe Sitzung in Dark, Light, Nord und Dracula](../assets/media/themes-dark.webp)

## Ein eigenes Design erstellen

Am schnellsten geht es, wenn du pi in irgendeiner Sitzung darum bittest:

> Erstelle mir ein pi-web-Design, das wie Solarized Dark aussieht, und wechsle dorthin.

Wenn du selbst eines schreiben willst, öffne **Einstellungen → Erscheinungsbild → Deine Designs** und wähle **Design hinzufügen**. Ein Design ist ein Stück CSS, das Farben festlegt:

```css
[data-theme="forest"] {
  --body-bg: #10160f;
  --surface: #151d14;
  --surface-2: #1c261a;
  --text: #e4ebe0;
  --text-soft: #b9c6b3;
  --muted: #87967f;
  --dim: #2a3727;
  --accent: #9fcf83;
  --border-accent: #9fcf83;
  --userMessageBg: #22301f;
}
```

- Der Name in den Klammern muss der Name des Designs sein.
- Eine Farbe, die du weglässt, behält einen dunklen Standardwert. Ein helles Design muss deshalb alle Farben setzen.
- Setze `--line-height` nicht. Das Layout hängt davon ab.

Alle Farbnamen stehen in dem [Skill, den pi verwendet](https://github.com/ygncode/pi-web/blob/main/.pi/skills/pi-web/SKILL.md#themes). Designs sind Dateien in `~/.pi/agent/pi-web/themes`. Du kannst dort auch selbst eine `.css`-Datei ablegen; sie erscheint, wenn du die Seite das nächste Mal lädst.

## Schriften

Unter **Einstellungen → Erscheinungsbild** kannst du drei Schriften festlegen: für die Oberfläche, für Nachrichten und für Code. **Aus dem Design** ist die Voreinstellung. Eine Schrift, die du selbst wählst, wird in jedem Design verwendet. Bei den ersten beiden kannst du auch die Größe einstellen. **Detect installed fonts** listet die Schriften auf deinem Computer auf, sofern der Browser das erlaubt. In anderen Browsern wählst du **Benutzerdefiniert** und gibst einen Namen ein.

## Sprache

pi-web spricht English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ und ລາວ. Die Übersetzungen stammen von einem KI-Modell. Wenn etwas komisch klingt, [sag uns Bescheid](https://github.com/ygncode/pi-web/issues).

Unter **Einstellungen → Sprache → Benutzerdefinierte Sprachen** kannst du eine Sprache hinzufügen oder einzelne Wörter korrigieren. **Englische Schlüssel kopieren** liefert dir eine Vorlage. Texte, die du weglässt, bleiben englisch.

## Die Katze

Der **Katzen-Wächter** erinnert dich daran, dich auszuruhen. Nach 25 Minuten konzentrierter Arbeit verdeckt eine Katze die Seite für eine 5-minütige Pause. Zur Schlafenszeit, standardmäßig um 23:00 Uhr, schickt sie dich ins Bett. Du kannst einmal um fünf weitere Minuten bitten. Zur Aufwachzeit, standardmäßig um 7:00 Uhr, geht die Katze von selbst.

Unter **Einstellungen → Katzen-Wächter** kannst du die Zeiten ändern oder ihn ausschalten. Die Katze verdeckt nur die Seite. pi arbeitet dahinter weiter.

## Weitere Einstellungen

| Einstellung | Wo |
|---|---|
| Gedanken und Tool-Aufrufe im Chat anzeigen | Session Display |
| CPU- und Speicherwerte ausblenden | Session Display |
| Den Cursor ins Nachrichtenfeld setzen, wenn auf einem Telefon oder Tablet eine Sitzung geöffnet wird | Session Display |
| Eine andere Animation neben laufenden Sitzungen | Sessions List |
| Ton, wenn eine Antwort fertig ist | Notifications. Lege eigene `.mp3`-Dateien in `~/.pi/agent/pi-web/assets` ab |
| Keine Begrüßung an Neujahr | Erscheinungsbild |
