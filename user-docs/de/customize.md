# Themes, Schriften und Sprache ändern

Alles hier findest du unter **Einstellungen** (`⌘,` oder `Ctrl+,`). Es gilt für jeden Browser, der dieses pi-web öffnet.

![Einstellungen zum Erscheinungsbild mit Design, Schriften und Schriftgrößen](../assets/media/settings-appearance-dark.webp)

## Designs

pi-web hat Dark, Light, Nord, Dracula und zwei Designs für die Jahreszeit: Christmas 2026 und New Year 2027. Mit `⌘⇧L` oder `Ctrl+Shift+L` wechselst du zum nächsten Design.

## Eigenes Design erstellen

Am schnellsten fragst du pi in einer beliebigen Sitzung:

> Erstelle mir ein pi-web-Design, das wie Solarized Dark aussieht, und wechsle dazu.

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

- Der Name in den eckigen Klammern muss der Name des Designs sein.
- Eine Farbe, die du weglässt, behält ihren Wert aus dem Dark-Design. Ein helles Design muss deshalb alle Farben festlegen.
- Setze `--line-height` nicht. Das Layout hängt davon ab.

Alle Farbnamen stehen im [Skill, den pi verwendet](https://github.com/ygncode/pi-web/blob/main/.pi/skills/pi-web/SKILL.md#themes). Designs sind Dateien in `~/.pi/agent/pi-web/themes`. Du kannst dort auch selbst eine `.css`-Datei ablegen. Sie erscheint, wenn du die Seite das nächste Mal lädst.

## Schriften

Unter **Einstellungen → Erscheinungsbild** kannst du drei Schriften festlegen: für die Oberfläche, für Nachrichten und für Code. Die ersten beiden haben außerdem eine Größe. **Detect installed fonts** listet die Schriften auf deinem Computer auf, in Browsern, die das erlauben. In den anderen wählst du **Benutzerdefiniert** und gibst einen Namen ein.

## Sprache

pi-web spricht English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ und ລາວ. Die Übersetzungen stammen von einem KI-Modell. Wenn etwas falsch klingt, [sag uns Bescheid](https://github.com/ygncode/pi-web/issues).

Unter **Einstellungen → Sprache → Benutzerdefinierte Sprachen** kannst du eine Sprache hinzufügen oder einzelne Wörter korrigieren. **Englische Schlüssel kopieren** gibt dir eine Vorlage. Texte, die du weglässt, bleiben Englisch.

## Die Katze

Der **Katzen-Wächter** erinnert dich daran, dich auszuruhen. Nach 25 Minuten Fokus bedeckt eine Katze die Seite für eine Pause von 5 Minuten. Zur Schlafenszeit, standardmäßig um 23:00 Uhr, schickt sie dich ins Bett. Du kannst einmal um fünf weitere Minuten bitten. Zur Aufwachzeit, standardmäßig um 7:00 Uhr, geht die Katze von selbst.

Ändere die Zeiten oder schalte sie aus unter **Einstellungen → Katzen-Wächter**. Die Katze bedeckt nur die Seite. pi arbeitet dahinter weiter.

## Weitere Einstellungen

| Einstellung | Wo |
|---|---|
| Gedanken und Tool-Aufrufe im Chat anzeigen | Session Display |
| CPU- und Speicherwerte ausblenden | Session Display |
| Andere Animation neben laufenden Sitzungen | Sessions List |
| Ton, wenn eine Antwort fertig ist | Notifications. Lege deine eigenen `.mp3`-Dateien in `~/.pi/agent/pi-web/assets` ab |
| Keine Neujahrsgrüße | Appearance |
