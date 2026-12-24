# Bienvenue sur pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · **Français** · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Vous pensez essayer pi-web ? Lancez-vous — vous allez tomber sous le charme.**

pi-web est une interface web élégante et une PWA pour [pi](https://pi.dev) — l'agent de développement IA open source. Il vous permet de parcourir, lire et poursuivre vos sessions pi depuis n'importe quel navigateur, sur n'importe quel appareil, avec des fonctionnalités réfléchies à chaque instant.

**pi-web est conçu pour deux types de personnes :**

- 🧑‍💻 **Pour les développeurs** — qui vivent dans le terminal mais veulent poursuivre leurs sessions depuis un mobile, déléguer à un serveur distant ou surveiller des tâches de longue durée de partout.
- ✨ **Pour les non-développeurs** — qui veulent simplement une belle application IA qui fonctionne. Ouvrez-la, tapez, laissez-vous porter. Pas de terminal, pas de SSH, pas de confusion. Comme les outils IA les plus conviviaux, mais avec le choix du modèle et la liberté de l'open source.

---

## Pourquoi pi-web ?

Vous êtes déjà bien dans le flux avec pi dans votre terminal. pi-web maintient cet élan lorsque vous quittez votre bureau :

- **Reprenez de partout** — poursuivez une session depuis votre téléphone, votre tablette ou un autre ordinateur. Pas de SSH, pas de Termius — ouvrez simplement votre navigateur.
- **Espace de travail multi-sessions** — lancez du travail dans une session tout en regardant une autre diffuser. Parcourez par projet, recherchez par nom, trouvez rapidement ce qu'il vous faut.
- **Fondation open source** — pi est entièrement open source et agnostique vis-à-vis des fournisseurs. Vous n'êtes enfermé dans aucun modèle ni aucun vendeur. pi-web est open source aussi.
- **Accès distant sûr** — authentification par token intégrée pour l'exposer sur votre LAN ou Tailscale sans souci.
- **Partagez votre travail** — partagez une session sous forme d'instantané statique dans un GitHub Gist secret, ou téléchargez-la en JSONL.

> Curieux de connaître l'histoire derrière tout ça ? [Découvrez pourquoi nous l'avons créé →](why.md)

---

## pi-web comme espace de travail IA personnel 🏠

pi-web est une PWA (Progressive Web App), vous pouvez donc **l'installer comme une application native** sur votre ordinateur de bureau, votre portable, votre téléphone ou votre tablette — sans passer par un magasin d'applications. Sur ordinateur, elle s'ouvre dans sa propre fenêtre sans barre chrome du navigateur, pour une apparence et une sensation d'application de bureau à part entière.

Considérez-le comme **votre propre Claude Cowork** — un espace de travail IA personnel qui vit sur votre machine — sauf qu'il est open source et agnostique vis-à-vis des modèles :

- **Vous possédez la pile.** Choisissez n'importe quel modèle, changez quand vous voulez. Exécutez-en un en local et vos données ne quittent jamais votre machine.
- **Les non-techniciens peuvent l'utiliser.** Installez pi-web sur leur machine, montrez-leur une fois comment faire, et c'est parti. Vos parents, votre partenaire, vos amis non techniciens — pas de terminal, pas de SSH, juste une interface de chat familière.
- **Une installation, plusieurs utilisateurs.** Installez-le sur votre ordinateur et partagez votre écran, ou exposez-le sur votre réseau domestique pour que les membres de votre famille l'ouvrent sur leurs propres appareils.

Vous voulez plus que du code ? Transformez-le en [assistant personnel](personal-assistant.md) dédié qui sait qui vous êtes et vit sur votre machine — comme votre propre OpenClaw ou Hermes.

> 💡 **Astuce de pro :** Installez pi-web en tant que PWA depuis Chrome/Edge (cliquez sur l'icône d'installation dans la barre d'adresse) ou Safari (Partager → Ajouter au Dock). Elle devient indiscernable d'une application native.

---

## Ce que vous pouvez faire avec pi-web

| | |
|---|---|
| 📱 **PWA** | Installez pi-web comme Progressive Web App sur ordinateur, téléphone ou tablette pour une sensation native. |
| 🔄 **Poursuivre les sessions** | Reprenez n'importe quelle conversation là où vous l'aviez laissée — texte, images, changement de modèle et de niveau de réflexion, le tout depuis le navigateur. |
| 🆕 **Démarrer de nouvelles sessions** | Créez de nouvelles sessions sur n'importe quel chemin de projet, directement depuis l'interface web. |
| 📡 **Diffusion en direct** | Regardez les réponses de pi défiler en temps réel avec une latence de l'ordre de la ms. Le mode suivi vous garde calé sur les dernières. |
| 🎯 **Orienter et mettre en file** | Envoyez un message complémentaire pendant que pi travaille encore pour orienter la réponse en cours, ou mettez des messages en file (avec images) à envoyer une fois terminé. Les messages en file sont conservés sur le serveur, ils partent donc même si vous fermez le navigateur. |
| ⚡ **Commandes slash et @mentions** | Tapez `/` pour choisir un modèle de prompt ou une compétence, ou `@` pour compléter automatiquement un fichier ou un dossier du projet. |
| ❓ **Cartes de question** | Lorsque pi pose une question à choix multiples, répondez en cliquant sur une option. |
| 🌲 **Vue en arbre** | Naviguez dans l'arbre de messages natif de pi dans l'onglet Plan — voyez la structure complète de la conversation, sautez vers n'importe quelle branche, filtrez-la et étiquetez les entrées que vous voulez retrouver. |
| 🔀 **Fork et clone** | Forkez une session depuis n'importe quel message pour explorer une autre direction sans perdre votre place, ou clonez la session entière. |
| 🔍 **Parcourir et rechercher** | Parcourez les sessions par projet dans la barre latérale, recherchez par nom ou sautez avec `⌘K` — tout votre historique de sessions en un coup d'œil. Choisissez quels projets apparaissent depuis Gérer les projets. |
| 🗄️ **Renommer, archiver et supprimer** | Renommez une session, et archivez ou supprimez une session ou un projet entier, depuis la barre latérale. Les sessions archivées restent dans la section Archive jusqu'à ce que vous les restauriez. |
| 🏷️ **Titres automatiques** | Les sessions se nomment elles-mêmes. Activé par défaut avec une heuristique gratuite intégrée ; choisissez un modèle dans les paramètres pour des titres plus intelligents. |
| 🌿 **Intégration Git** | Voyez et renommez la branche actuelle, et demandez à pi de committer et pousser, d'ouvrir une PR brouillon ou de fusionner — directement depuis la visionneuse de session. |
| 🧾 **Revue de diff** | Ouvrez le diff non commité de l'arbre de travail (côte à côte ou unifié), laissez des commentaires sur les lignes et envoyez la revue à pi. |
| 📦 **Artefacts** | Fichiers écrits par pi et gros blocs de code, rassemblés dans un onglet de la barre latérale pour les lire, copier ou télécharger. HTML, SVG et Markdown disposent d'un aperçu. |
| 📝 **Bloc-notes** | Notez des réflexions, des tâches ou des idées rapides à côté de vos sessions sans changer d'application. |
| 💬 **Annotations** | Surlignez et commentez n'importe quelle partie d'une session ou d'un artefact, puis envoyez vos notes à pi — idéal pour la revue de code, les retours ou marquer des moments clés. |
| 🗨️ **Discussions btw** | Ouvrez une discussion latérale flottante pour une question rapide sans perturber la session dans laquelle vous êtes. |
| 📊 **Utilisation et contexte** | Voyez à quel point la fenêtre de contexte est remplie depuis le composeur, et la répartition des tokens, du coût et par modèle de la session depuis le menu de session. |
| 🗓️ **Planifications** | Exécutez un prompt selon un minuteur — horaire, quotidien, en semaine, hebdomadaire ou expression cron — depuis la page `/schedules`. Chaque exécution démarre une nouvelle session. |
| 🎨 **Thèmes et personnalisation** | Sombre, Clair, Nord, Dracula ou votre propre thème personnalisé. Choisissez les polices de l'interface, du contenu et du code ainsi que leurs tailles, et définissez si la réflexion et les appels d'outils s'affichent par défaut — faites de pi-web le vôtre. |
| 🌐 **Multilinguisme** | 14 langues intégrées (anglais, español, français, deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Ajoutez votre propre langue personnalisée depuis les paramètres. |
| 🐱 **Bien-être et pomodoro** | Trop de vibe coding n'est pas bon pour la santé. Minuteur pomodoro intégré avec un compagnon chat et des rappels de sommeil pour garder l'équilibre. |
| 📤 **Partager et exporter** | Téléchargez une session en JSONL, ou partagez un instantané statique dans un GitHub Gist secret avec un lien d'aperçu `pi.dev`. Copiez un lien vers n'importe quel message individuel. |
| 🔔 **Notifications** | Un son et une notification lorsqu'une réponse est prête, avec un choix de carillons — restez informé même quand pi-web est dans un autre onglet. En HTTPS, vous bénéficiez aussi des notifications push. |
| 🌍 **Accès distant** | Atteignez pi-web depuis n'importe quel appareil de votre tailnet via Tailscale HTTPS, protégé par un token. `/remote` dans pi affiche un QR code à scanner. |
| 🖥️ **Passage au terminal** | Copiez la commande `pi --session` pour reprendre une session dans le terminal. Un pi de terminal sur la même session affiche la réponse de pi-web en direct, et `/refresh` récupère les messages écrits depuis le navigateur. |
| ⬆️ **Mises à jour dans l'application** | Vérifiez si une nouvelle version est disponible et mettez à jour et redémarrez depuis le menu de session (ordinateur). |
| ⌨️ **Raccourcis clavier** | Navigation de style Vim, actions rapides — [référence complète →](keyboard-shortcuts.md) |
| 🤖 **Assistant personnel** | Transformez pi-web en votre propre assistant IA qui vit sur votre ordinateur — comme OpenClaw ou Hermes. [Configurer →](personal-assistant.md) |
| 🗣️ **Parlez à pi-web** | Depuis une session pi, dites « ajoute une planification à 2 h, heure de Singapour, pour… », « renomme cette session », « démarre une session dans ~/blog et demande-lui de… », « écris ceci dans les notes » ou « passe en mode sombre » — `/skill:pi-web`. |

---

## Navigation rapide

| Si vous cherchez… | Lisez |
|---|---|
| Comment installer, configurer et utiliser pi-web | [install.md](install.md) |
| Utiliser pi-web comme assistant personnel | [personal-assistant.md](personal-assistant.md) |
| Référence des raccourcis clavier | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Pourquoi pi-web existe | [why.md](why.md) |
| Ce qui arrive ensuite | [roadmap.md](roadmap.md) |
| Des problèmes d'installation ? Laissez votre LLM les corriger — collez-lui le lien llm-debug.md | [llm-debug.md](llm-debug.md) |

---

## Captures d'écran

| Ordinateur | Mobile |
|---|---|
| ![Ordinateur](../assets/pi-web-desktop-screenshot.png) | ![Mobile](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Sponsor

pi-web est construit avec amour et beaucoup de nuits blanches. Je paie mes forfaits de développement (Claude Code, OpenCode, etc.) de ma poche pour faire avancer ce projet. Si pi-web vous a été utile, votre soutien compterait énormément.

**Façons d'aider :**

- 💰 **[Sponsoriser sur GitHub](https://github.com/sponsors/setkyar)** — aidez à couvrir les outils qui rendent cela possible
- ☕ **[Offrez-moi un café](https://buymeacoffee.com/setkyar)** — chaque petit geste compte
- ⭐ **Mettez une étoile au dépôt** — ça ne coûte rien et ça aide plus de gens à découvrir pi-web
- 📢 **Partagez avec vos amis et votre famille** — si vous connaissez quelqu'un qui aimerait pi-web, faites-le-lui connaître

Pas moyen de sponsoriser ? Aucun souci — une étoile et un partage font déjà beaucoup. Merci d'être là. 🙏

---

Bon code ! 🚀
