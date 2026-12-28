# Modelle auswählen und MCP-Server hinzufügen

pi-web verwendet die Modelle und Zugangsdaten, die du in pi hast. Es hat keine eigenen Konten oder Schlüssel.

## Bei einem Anbieter anmelden

Melde dich im Terminal mit pi an:

```bash
pi
```

Gib dort `/login` ein und wähle einen Anbieter. Die Modelle erscheinen dann in pi-web. Falls nicht, lade die Liste mit der Schaltfläche oben im Modellmenü neu. pi hat eine [Liste der Anbieter](https://pi.dev/docs/latest/providers) und erklärt, wie du [ein Modell auf deinem eigenen Computer](https://pi.dev/docs/latest/models) nutzt.

## Modell für neue Sitzungen wählen

Unter **Einstellungen → Standardmodell** legst du das Modell und die Denkstufe fest, mit denen neue Sitzungen starten. Das ändert die eigene Einstellung von pi und gilt deshalb auch im Terminal.

Um das Modell in einer einzelnen Sitzung zu wechseln, klicke unter dem Nachrichtenfeld auf seinen Namen. [Mehr dazu](chat.md#switch-the-model-or-the-thinking-level)

## MCP-Server hinzufügen

[MCP](https://modelcontextprotocol.io)-Server geben pi weitere Werkzeuge, zum Beispiel für einen Kalender, eine Datenbank oder einen Issue-Tracker.

Dafür brauchst du pi 0.99 oder neuer.

1. Öffne **Einstellungen → MCP-Server** und wähle **Server hinzufügen**.
2. Gib dem Server einen Namen aus Buchstaben, Ziffern, `_` und `-`.
3. Wähle den Typ:
   - **Local command** startet ein Programm auf diesem Computer. Trage das Programm unter **Befehl** ein, und jedes Argument in eine eigene Zeile.
   - **Remote URL** verbindet sich mit einem Server im Netzwerk. Die Adresse endet oft auf `/mcp`.
4. Schreibe einen Satz darüber, was der Server bietet. Das hilft pi, die Werkzeuge zu finden.
5. Speichere.

Neue Sitzungen haben die Werkzeuge sofort. In einer Sitzung, die schon geöffnet ist, sende `/reload`: pi startet für diese Sitzung neu, mit demselben Modell und derselben Denkstufe.

Läuft die Sitzung auf einem [anderen Rechner](machines.md) mit pi-web beta.48 oder älter, geht `/reload` als gewöhnliche Nachricht an das Modell. Aktualisiere dort zuerst pi-web.

Für Schlüssel verwendest du `${NAME}`, um eine Umgebungsvariable zu lesen, damit der Schlüssel nicht in der Datei steht. Schlüssel, die du direkt eingibst, werden gespeichert und danach als `********` angezeigt.

Diese Server sind in jedem Projekt verfügbar. Sie werden in `~/.pi/agent/mcp.json` gespeichert, der eigenen Datei von pi; du kannst sie auch von Hand bearbeiten. Bei einem Server, der eine Anmeldung braucht, meldest du dich mit pi im Terminal an: siehe [die MCP-Seite von pi](https://pi.dev/docs/latest/mcp).

Server aus der `.pi/mcp.json` eines Projekts werden hier nicht angezeigt.
