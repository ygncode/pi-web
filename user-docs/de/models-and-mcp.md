# Modelle auswählen und MCP-Server hinzufügen

pi-web verwendet die Modelle und Zugangsdaten, die du in pi eingerichtet hast. Es hat keine eigenen Konten oder Schlüssel.

## Bei einem Anbieter anmelden

Melde dich mit pi im Terminal an:

```bash
pi
```

Gib dort `/login` ein und wähle einen Anbieter. Danach erscheinen die Modelle in pi-web. Falls nicht, lade die Liste mit der Schaltfläche oben im Modellmenü neu. In der Dokumentation von pi findest du die [Liste der Anbieter](https://pi.dev/docs/latest/providers) und eine Anleitung, wie du [ein Modell auf deinem eigenen Computer](https://pi.dev/docs/latest/models) verwendest.

## Das Modell für neue Sitzungen wählen

Unter **Einstellungen → Standardmodell** legst du fest, mit welchem Modell und welcher Denkstufe neue Sitzungen starten. Das ändert die Einstellung von pi selbst und gilt daher auch im Terminal.

Um das Modell in einer einzelnen Sitzung zu wechseln, klicke unter dem Nachrichtenfeld auf seinen Namen. [Mehr dazu](chat.md#switch-the-model-or-the-thinking-level)

Für [Sitzungsnamen](sessions.md#names) und für das [Erklären eines Diffs](review-changes.md#ask-for-an-explanation) kannst du jeweils ein eigenes Modell wählen.

## Einen MCP-Server hinzufügen

[MCP](https://modelcontextprotocol.io)-Server geben pi zusätzliche Werkzeuge, zum Beispiel für einen Kalender, eine Datenbank oder einen Issue-Tracker.

Dafür brauchst du pi 0.99 oder neuer.

1. Öffne **Einstellungen → MCP-Server** und wähle **Server hinzufügen**.
2. Gib dem Server einen Namen aus Buchstaben, Ziffern, `_` und `-`.
3. Wähle den Typ:
   - **Local command** startet ein Programm auf diesem Computer. Trage das Programm unter **Befehl** ein und jedes Argument in eine eigene Zeile.
   - **Remote URL** stellt eine Verbindung zu einem Server im Netzwerk her. Die Adresse endet oft auf `/mcp`.
4. Beschreibe in einem Satz, was der Server bietet. Das hilft pi, die Werkzeuge zu finden.
5. Speichere.

Neue Sitzungen haben die Werkzeuge sofort. In einer bereits geöffneten Sitzung sendest du `/reload`: pi startet dann für diese Sitzung neu, mit demselben Modell und derselben Denkstufe.

Wenn die Sitzung auf [einem anderen Rechner](machines.md) mit pi-web beta.48 oder älter läuft, geht `/reload` als gewöhnliche Nachricht an das Modell. Aktualisiere dort zuerst pi-web.

Verwende für Schlüssel `${NAME}`, um eine Umgebungsvariable auszulesen. So steht der Schlüssel nicht in der Datei. Schlüssel, die du direkt eingibst, werden gespeichert und danach als `********` angezeigt.

Diese Server sind in jedem Projekt verfügbar. Sie werden in `~/.pi/agent/mcp.json` gespeichert, einer Datei, die zu pi selbst gehört. Du kannst sie auch von Hand bearbeiten. Wenn ein Server eine Anmeldung verlangt, meldest du dich mit pi im Terminal bei ihm an: siehe [die Seite von pi über MCP](https://pi.dev/docs/latest/mcp).

Server aus der `.pi/mcp.json` eines Projekts werden hier nicht angezeigt.
