# Choisir les modèles et ajouter des serveurs MCP

pi-web utilise les modèles et les identifiants que vous avez dans pi. Il n’a ni comptes ni clés qui lui soient propres.

## Se connecter à un fournisseur

Connectez-vous avec pi dans le terminal :

```bash
pi
```

Tapez-y `/login` et choisissez un fournisseur. Les modèles apparaissent ensuite dans pi-web. Si ce n’est pas le cas, rechargez la liste avec le bouton en haut du menu des modèles. pi fournit la [liste des fournisseurs](https://pi.dev/docs/latest/providers) et explique comment utiliser [un modèle sur votre propre ordinateur](https://pi.dev/docs/latest/models).

## Choisir le modèle des nouvelles sessions

**Paramètres → Modèle par défaut** définit le modèle et le niveau de réflexion avec lesquels démarrent les nouvelles sessions. Cela modifie le réglage de pi lui-même, qui s’applique donc aussi dans le terminal.

Pour changer de modèle dans une seule session, cliquez sur son nom sous la zone de message. [En savoir plus](chat.md#switch-the-model-or-the-thinking-level)

Vous pouvez choisir des modèles distincts pour les [noms de session](sessions.md#names) et pour l’[explication d’un diff](review-changes.md#ask-for-an-explanation).

## Ajouter un serveur MCP

Les serveurs [MCP](https://modelcontextprotocol.io) donnent à pi des outils supplémentaires, par exemple pour un calendrier, une base de données ou un outil de suivi des tickets.

Il faut pi 0.99 ou une version plus récente.

1. Ouvrez **Paramètres → Serveurs MCP** et choisissez **Ajouter un serveur**.
2. Donnez-lui un nom composé de lettres, de chiffres, de `_` et de `-`.
3. Choisissez le type :
   - **Local command** lance un programme sur cet ordinateur. Indiquez le programme sous **Commande**, et chaque argument sur sa propre ligne.
   - **Remote URL** se connecte à un serveur sur le réseau. L’adresse se termine souvent par `/mcp`.
4. Écrivez une phrase sur ce que propose le serveur. Elle aide pi à trouver les outils.
5. Enregistrez.

Les nouvelles sessions disposent aussitôt des outils. Dans une session déjà ouverte, envoyez `/reload` : pi redémarre pour cette session, avec le même modèle et le même niveau de réflexion.

Si la session tourne sur [une autre machine](machines.md) avec pi-web beta.48 ou une version plus ancienne, `/reload` est transmis au modèle comme un message ordinaire. Mettez d’abord pi-web à jour sur cette machine.

Pour les clés, utilisez `${NAME}` afin de lire une variable d’environnement : la clé ne figure ainsi pas dans le fichier. Les clés que vous saisissez sont enregistrées, puis affichées sous la forme `********`.

Ces serveurs sont disponibles dans tous les projets. Ils sont enregistrés dans `~/.pi/agent/mcp.json`, le fichier de pi lui-même ; vous pouvez aussi le modifier à la main. Si un serveur exige une connexion, celle-ci se fait avec pi, dans le terminal : consultez [la page de pi sur MCP](https://pi.dev/docs/latest/mcp).

Les serveurs du fichier `.pi/mcp.json` d’un projet ne sont pas affichés ici.
