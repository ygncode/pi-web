# Bienvenue dans pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · **Français** · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Vous pensez essayer pi-web ? Lancez-vous — vous allez l’adorer.**

pi-web est une superbe interface web et une PWA pour [pi](https://pi.dev) — l’agent de programmation IA open source. Elle vous permet de parcourir, lire et reprendre vos sessions pi depuis n’importe quel navigateur, sur n’importe quel appareil, avec des fonctionnalités bien pensées à chaque étape.

**pi-web s’adresse à deux types de personnes :**

- 🧑‍💻 **Aux développeurs** — qui vivent dans le terminal, mais veulent poursuivre leurs sessions sur mobile, les confier à un serveur distant ou suivre des tâches de longue durée où qu’ils soient.
- ✨ **Aux non-développeurs** — qui veulent simplement une belle application d’IA fonctionnelle. Ouvrez-la, écrivez, laissez-vous porter. Pas de terminal, pas de SSH, pas de confusion. Comme les outils d’IA les plus faciles à utiliser, mais avec le choix du modèle et la liberté de l’open source.

---

## Pourquoi pi-web ?

Vous êtes déjà plongé dans votre travail avec pi dans le terminal. pi-web vous permet de garder le rythme quand vous vous éloignez de votre bureau :

- **Reprenez de n’importe où** — poursuivez une session depuis votre téléphone, votre tablette ou un autre ordinateur. Pas de SSH, pas de Termius — ouvrez simplement votre navigateur.
- **Espace de travail multi-sessions** — lancez une tâche dans une session pendant que vous suivez le flux d’une autre. Parcourez les projets, recherchez par nom et trouvez rapidement ce qu’il vous faut.
- **Une base open source** — pi est entièrement open source et indépendant des fournisseurs. Vous n’êtes lié à aucun modèle ni fournisseur unique. pi-web est également open source.
- **Accès distant sécurisé** — l’authentification par jeton intégrée vous permet de l’exposer sur votre réseau local ou Tailscale sans inquiétude.
- **Partagez votre travail** — partagez une session sous forme d’instantané statique dans un GitHub Gist secret, ou téléchargez-la au format JSONL.

> Curieux d’en connaître l’histoire ? [Découvrez pourquoi nous l’avons créé →](why.md)

---

## pi-web comme espace de travail IA personnel 🏠

pi-web est une PWA (application web progressive) : vous pouvez donc **l’installer comme une application native** sur votre ordinateur de bureau, votre portable, votre téléphone ou votre tablette — sans passer par une boutique d’applications. Sur ordinateur, elle s’ouvre dans sa propre fenêtre, sans l’interface du navigateur, et ressemble à une véritable application de bureau.

Voyez-la comme **votre propre Claude Cowork** — un espace de travail IA personnel installé sur votre machine — sauf qu’il est open source et compatible avec tous les modèles :

- **Vous maîtrisez toute la pile.** Choisissez n’importe quel modèle et changez-en quand vous le souhaitez. Exécutez-en un localement et vos données ne quittent jamais votre machine.
- **Les personnes sans connaissances techniques peuvent l’utiliser.** Installez pi-web sur leur machine, montrez-leur une fois comment s’en servir, et elles sont prêtes. Vos parents, votre partenaire, vos amis peu technophiles — pas de terminal, pas de SSH, juste une interface de chat familière.
- **Une seule installation, plusieurs utilisateurs.** Installez-la sur votre ordinateur et partagez votre écran, ou exposez-la sur votre réseau domestique pour que les membres de votre famille puissent l’ouvrir sur leurs propres appareils.

Envie de faire autre chose que du code ? Transformez-la en [assistant personnel](personal-assistant.md) dédié, qui sait qui vous êtes et réside sur votre machine — comme votre propre OpenClaw ou Hermes.

> 💡 **Conseil de pro :** Installez pi-web comme PWA depuis Chrome/Edge (cliquez sur l’icône d’installation dans la barre d’adresse) ou Safari (Partager → Ajouter au Dock). Elle devient impossible à distinguer d’une application native.

---

## Ce que vous pouvez faire avec pi-web

| | |
|---|---|
| 📱 **PWA** | Installez pi-web comme application web progressive sur ordinateur, téléphone ou tablette pour profiter d’une expérience native. |
| 🔄 **Poursuivre des sessions** | Reprenez n’importe quelle conversation là où vous l’aviez laissée — texte, images, changement de modèle et de niveau de réflexion, le tout depuis le navigateur. |
| 🆕 **Démarrer de nouvelles sessions** | Créez de nouvelles sessions à partir de n’importe quel chemin de projet, directement depuis l’interface web. |
| 📡 **Diffusion en direct** | Suivez les réponses de pi en temps réel avec une latence de l’ordre de quelques millisecondes. Le mode suivi vous garde concentré sur les dernières réponses. |
| 🎯 **Orienter et mettre en file d’attente** | Envoyez un message de suivi pendant que pi travaille encore pour orienter la réponse en cours, ou mettez des messages (avec images) en file d’attente pour les envoyer une fois le travail terminé. Les messages en attente sont conservés sur le serveur et seront donc envoyés même si vous fermez le navigateur. |
| ⚡ **Commandes slash et @mentions** | Saisissez `/` pour choisir un modèle de prompt ou une compétence, ou `@` pour compléter automatiquement un fichier ou un dossier du projet. `/compact` réduit le contexte ; ajoutez des instructions après la commande pour préciser ce que le résumé doit conserver. |
| ❓ **Cartes de questions** | Quand pi pose une question à choix multiple, répondez en cliquant sur une option. |
| 🌲 **Vue arborescente** | Parcourez l’arbre natif des messages de pi dans l’onglet Plan — consultez toute la structure de la conversation, accédez à n’importe quelle branche, filtrez-la et étiquetez les entrées que vous souhaitez retrouver. |
| 🔀 **Fork et clonage** | Créez un fork d’une session à partir de n’importe quel message pour explorer une autre direction sans perdre votre place, ou clonez la session entière. |
| 🔍 **Parcourir et rechercher** | Parcourez les sessions par projet dans la barre latérale, recherchez par nom ou accédez-y avec `⌘K` — tout l’historique de vos sessions en un coup d’œil. Choisissez les projets affichés dans Gérer les projets. |
| 🗄️ **Renommer, archiver et supprimer** | Renommez une session, archivez ou supprimez une session ou un projet entier depuis la barre latérale. Les sessions archivées restent dans la section Archive jusqu’à ce que vous les restauriez. |
| 🏷️ **Titres automatiques** | Les sessions se nomment elles-mêmes. Cette fonctionnalité est activée par défaut et utilise une heuristique intégrée gratuite ; choisissez un modèle dans les Paramètres pour obtenir des titres plus pertinents. |
| 🌿 **Intégration Git** | Consultez et renommez la branche actuelle, et demandez à pi de valider et pousser vos changements, d’ouvrir une pull request en brouillon ou de la fusionner — directement depuis la visionneuse de session. |
| 🧾 **Révision des différences** | Ouvrez les différences non validées de l’arbre de travail (en parallèle ou unifiées), commentez des lignes et envoyez la révision à pi. |
| 📦 **Artefacts** | Les fichiers créés par pi et les grands blocs de code sont regroupés dans un onglet de la barre latérale pour être lus, copiés ou téléchargés. Les fichiers HTML, SVG et Markdown disposent d’un aperçu. |
| 📝 **Bloc-notes** | Notez vos idées, tâches ou pensées rapides à côté de vos sessions sans changer d’application. |
| 💬 **Annotations** | Surlignez et commentez n’importe quelle partie d’une session ou d’un artefact, puis envoyez vos notes à pi — idéal pour les révisions de code, les retours ou les moments clés à marquer. |
| 🗨️ **Discussions btw** | Ouvrez une discussion latérale flottante pour poser une question rapide sans interrompre la session en cours. |
| 📊 **Utilisation et contexte** | Consultez le niveau de remplissage de la fenêtre de contexte depuis le composeur, ainsi que le nombre de jetons, le coût et le détail par modèle de la session depuis son menu. Cliquez sur l’indicateur de contexte et choisissez **Réduire le contexte** pour résumer les anciens messages et libérer de l’espace ; pi le fait aussi automatiquement lorsque le contexte est presque plein. |
| 🗓️ **Plannings** | Exécutez un prompt selon une fréquence — toutes les heures, chaque jour, en semaine, chaque semaine ou avec une expression cron — depuis la page `/schedules`. Chaque exécution démarre une nouvelle session. |
| 🎨 **Thèmes et personnalisation** | Sombre, Clair, Nord, Dracula, Noël 2026, Nouvel An 2027 ou vos propres thèmes : ajoutez-en autant que vous le souhaitez depuis les Paramètres, en déposant un fichier CSS dans un dossier ou en demandant à pi d’en créer un. Choisissez les polices de l’interface, du contenu et du code, ainsi que leur taille, et définissez si la réflexion et les appels d’outils s’affichent par défaut — faites de pi-web une interface *à votre image*. |
| 🎉 **Vœux saisonniers** | Un bref message pour le Nouvel An, affiché une seule fois et disparu en quelques secondes. Désactivez-le dans Paramètres → Apparence. |
| 🌐 **Plusieurs langues** | 14 langues intégrées (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Ajoutez votre propre langue depuis les Paramètres. |
| 🔌 **Serveurs MCP** | Ajoutez, modifiez, désactivez ou supprimez vos serveurs MCP globaux depuis les Paramètres au lieu de modifier `mcp.json` à la main. Les nouvelles sessions prennent en compte le changement ; envoyez `/reload` dans une session déjà en cours. |
| 🐱 **Bien-être et pomodoro** | Trop de programmation au feeling n’est pas bon pour la santé. Un minuteur pomodoro intégré, accompagné d’un chat et de rappels pour dormir, vous aide à garder l’équilibre. |
| 📤 **Partager et exporter** | Téléchargez une session au format JSONL ou partagez-en un instantané statique dans un GitHub Gist secret avec un lien d’aperçu `pi.dev`. Copiez le lien de n’importe quel message. |
| 🔔 **Notifications** | Un son et une notification vous avertissent quand une réponse est prête ; choisissez parmi plusieurs sonneries pour rester informé même lorsque pi-web est dans un autre onglet. En HTTPS, vous recevez également des notifications push. |
| 🌍 **Accès distant** | Accédez à pi-web depuis n’importe quel appareil de votre réseau Tailscale via HTTPS, avec une protection par jeton. `/remote` dans pi affiche un QR code à scanner. |
| 🖥️ **Relais vers le terminal** | Copiez la commande `pi --session` pour reprendre une session dans le terminal. Une session pi ouverte dans le terminal partage la même session : les réponses de pi-web s’y affichent en direct et `/refresh` récupère les messages écrits depuis le navigateur. |
| ⬆️ **Mises à jour intégrées** | Recherchez une nouvelle version, puis mettez à jour et redémarrez depuis le menu de session (ordinateur). |
| ⌨️ **Raccourcis clavier** | Navigation de type Vim, actions rapides — [référence complète →](keyboard-shortcuts.md) |
| 🤖 **Assistant personnel** | Transformez pi-web en votre propre assistant IA installé sur votre ordinateur — comme OpenClaw ou Hermes. [Configurer →](personal-assistant.md) |
| 🗣️ **Parler à pi-web** | Depuis une session pi, dites « ajoute un planning à 2 h du matin, heure de Singapour, pour… », « renomme cette session », « démarre une session dans ~/blog et demande-lui de… », « écris ceci dans les notes » ou « passe en mode sombre » — `/skill:pi-web`. |

---

## Navigation rapide

| Si vous cherchez… | À lire |
|---|---|
| Comment installer, configurer et utiliser pi-web | [install.md](install.md) |
| Utiliser pi-web comme assistant personnel | [personal-assistant.md](personal-assistant.md) |
| Référence des raccourcis clavier | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Pourquoi pi-web existe | [why.md](why.md) |
| Les prochaines nouveautés | [roadmap.md](roadmap.md) |
| Des difficultés d’installation ? Demandez à votre LLM de les résoudre — collez-lui le lien vers llm-debug.md | [llm-debug.md](llm-debug.md) |

---

## Captures d’écran

| Ordinateur | Mobile |
|---|---|
| ![Ordinateur](../assets/pi-web-desktop-screenshot.png) | ![Mobile](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Soutenir le projet

pi-web est créé avec amour, au prix de nombreuses nuits tardives. Je paie de ma poche les abonnements de programmation (Claude Code, OpenCode, etc.) pour faire avancer ce projet. Si pi-web vous a été utile, votre soutien compterait énormément.

**Comment aider :**

- 💰 **[Soutenir sur GitHub](https://github.com/sponsors/setkyar)** — contribuer au financement des outils qui rendent ce projet possible
- ☕ **[M’offrir un café](https://buymeacoffee.com/setkyar)** — chaque petite contribution compte
- ⭐ **Mettre une étoile au dépôt** — c’est gratuit et cela permet à davantage de personnes de découvrir pi-web
- 📢 **En parler à vos proches** — si vous connaissez quelqu’un qui aimerait pi-web, faites-lui découvrir

Vous ne pouvez pas contribuer financièrement ? Aucun souci — une étoile et un partage font déjà beaucoup. Merci d’être là. 🙏

---

Bon codage ! 🚀
