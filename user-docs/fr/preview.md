# Prévisualiser une application en cours d’exécution

pi crée un site web et vous voulez le voir sur votre téléphone. **Aperçu** ouvre dans votre navigateur une application qui tourne sur le même ordinateur que pi-web, par exemple un serveur de développement.

## Ouvrir une application

1. Activez **Paramètres → Aperçu**. Cette option est désactivée par défaut.
2. Démarrez votre application, par exemple avec `npm run dev` dans le [terminal](browser-terminal.md), ou demandez à pi de le faire.
3. Saisissez le port utilisé par l’application, par exemple `5173`, puis choisissez **Ajouter**.
4. Choisissez **Ouvrir**. L’application s’ouvre dans un nouvel onglet.

La liste indique si chaque application est en cours d’exécution. pi-web ne démarre et n’arrête aucune application. Si une application s’est arrêtée, redémarrez-la et rechargez son onglet.

**Fermer** met fin à un aperçu, et **Tout fermer** met fin à tous les aperçus. L’application elle-même continue de tourner.

## La voir à côté du chat

Quand Aperçu est activé, il est aussi disponible dans chaque session de cet ordinateur :

- **Sur un ordinateur ou une tablette en mode paysage,** c’est l’onglet **Aperçu** à droite. Faites glisser le bord pour changer la largeur. Si la place manque, la liste des projets est masquée tant que l’onglet est ouvert.
- **Sur un téléphone ou une tablette en mode portrait,** choisissez **Aperçu** dans le menu de la session (**⋯**). Il occupe tout l’écran.
- **Cliquez sur un lien** comme `http://localhost:5173` dans le chat pour voir cette application dans Aperçu. Si elle n’est pas encore dans la liste, ce clic l’ajoute.

Quand l’application s’arrête, Aperçu le signale, puis l’affiche de nouveau dès qu’elle tourne. **Demander à pi de la démarrer** rédige un message pour vous, mais ne l’envoie pas.

**pi peut vous montrer une application de lui-même** quand Aperçu est activé. Un bouton portant le nom de l’application apparaît alors sous sa réponse. Sur un ordinateur ou une tablette en mode paysage, Aperçu s’ouvre aussi tout seul si vous êtes en train de regarder cette session. Sur un téléphone, touchez le bouton.

Si pi-web a cessé d’afficher une application parce qu’elle accaparait sans cesse le clavier, pi ne peut pas la faire réapparaître ; vous le pouvez, avec **Afficher de nouveau** ou avec le bouton.

Si vous ou pi ajoutez une application dans une session, son aperçu se ferme quand vous archivez ou supprimez cette session.

## Qui peut l’ouvrir

- **Avec Tailscale et un jeton,** tous vos appareils peuvent ouvrir un aperçu. Ils doivent faire partie de votre réseau Tailscale et être connectés à pi-web.
- **Sans eux,** un aperçu ne s’ouvre que sur l’ordinateur lui-même.

**N’ouvrez dans Aperçu que des applications auxquelles vous faites confiance.** Si une application affichée à côté du chat accapare sans cesse le clavier pendant que vous écrivez ailleurs, pi-web cesse de l’afficher et le signale. **Afficher de nouveau** la fait réapparaître, mais ce que vous aviez saisi dans l’application est perdu. Une lettre ou deux peuvent parvenir à l’application avant cela, et une application qui procède lentement n’est pas détectée.

Un aperçu n’est jamais public. pi-web garde son propre jeton et sa connexion hors de portée de l’application. [En savoir plus sur la sécurité](security.md)

## Ce qui ne fonctionne pas

- Les applications sur vos [autres machines](machines.md), ainsi que les sessions qui s’y trouvent. Ouvrez plutôt le pi-web de la machine concernée.
- Les pages qui chargent des éléments depuis un deuxième serveur sur `localhost`, par exemple une API sur un autre port.
- Les services de connexion qui ne renvoient que vers `localhost`.
- Le rechargement automatique, si l’application lui attribue un port fixe. Sinon, il fonctionne.

Chaque application reçoit sa propre adresse, avec un port compris entre 31420 et 31519. Elle conserve cette adresse, et le navigateur garde donc en mémoire ce que l’application a enregistré.
