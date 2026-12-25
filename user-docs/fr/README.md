# Bienvenue sur pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · **Français** · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Vous pensez essayer pi-web ? Lancez-vous — vous allez adorer.**

pi-web est une belle interface web et une PWA pour [pi](https://pi.dev) — l'agent de code IA open source. Elle vous permet de parcourir, lire et poursuivre vos sessions pi depuis n'importe quel navigateur, sur n'importe quel appareil, avec des fonctionnalités bien pensées à chaque étape.

**pi-web est conçu pour deux types de personnes :**

- 🧑‍💻 **Pour les développeurs** — qui vivent dans le terminal mais veulent poursuivre leurs sessions depuis leur mobile, passer le relais à un serveur distant ou surveiller de longues tâches où qu'ils soient.
- ✨ **Pour les non-développeurs** — qui veulent simplement une belle application d'IA qui fonctionne. Ouvrez-la, tapez, laissez-vous porter. Pas de terminal, pas de SSH, pas de confusion. Comme les outils d'IA les plus conviviaux, mais avec le choix du modèle et la liberté de l'open source.

---

## Pourquoi pi-web ?

Vous êtes déjà en pleine concentration avec pi dans votre terminal. pi-web conserve cet élan lorsque vous quittez votre bureau :

- **Reprenez où que vous soyez** — poursuivez une session depuis votre téléphone, votre tablette ou un autre ordinateur. Pas de SSH, pas de Termius — ouvrez simplement votre navigateur.
- **Espace de travail multi-session** — lancez un travail dans une session tout en regardant une autre s'afficher en direct. Parcourez par projet, cherchez par nom, trouvez rapidement ce qu'il vous faut.
- **Des fondations open source** — pi est entièrement open source et indépendant du fournisseur. Vous n'êtes pas enfermé dans un seul modèle ou chez un seul éditeur. pi-web est également open source.
- **Accès distant sécurisé** — authentification par jeton intégrée, pour l'exposer sur votre réseau local ou Tailscale sans inquiétude.
- **Partagez votre travail** — partagez une session sous forme d'instantané statique dans un Gist GitHub secret, ou téléchargez-la au format JSONL.

> Curieux de connaître son histoire ? [Découvrez pourquoi nous l'avons créé →](why.md)

---

## pi-web comme espace de travail IA personnel 🏠

pi-web est une PWA (Progressive Web App), vous pouvez donc **l'installer comme une application native** sur votre ordinateur de bureau, votre portable, votre téléphone ou votre tablette — aucune boutique d'applications n'est nécessaire. Sur ordinateur, elle s'ouvre dans sa propre fenêtre sans l'habillage du navigateur, si bien qu'elle ressemble à une véritable application de bureau et se comporte comme telle.

Voyez-le comme **votre propre Claude Cowork** — un espace de travail IA personnel qui réside sur votre machine — sauf qu'il est open source et indépendant du modèle :

- **Vous maîtrisez toute la pile.** Choisissez n'importe quel modèle, changez quand vous voulez. Exécutez-en un en local et vos données ne quittent jamais votre machine.
- **Les personnes non techniques peuvent l'utiliser.** Installez pi-web sur leur machine, montrez-leur une fois comment s'en servir, et le tour est joué. Vos parents, votre partenaire, vos amis peu à l'aise avec la technique — pas de terminal, pas de SSH, juste une interface de discussion familière.
- **Une seule installation, plusieurs utilisateurs.** Installez-le sur votre ordinateur et partagez votre écran, ou exposez-le sur votre réseau domestique et laissez les membres de votre famille l'ouvrir sur leurs propres appareils.

Envie d'aller au-delà du code ? Transformez-le en un [assistant personnel](personal-assistant.md) dédié qui sait qui vous êtes et réside sur votre machine — comme votre propre OpenClaw ou Hermes.

> 💡 **Astuce :** Installez pi-web en tant que PWA depuis Chrome/Edge (cliquez sur l'icône d'installation dans la barre d'adresse) ou Safari (Partager → Ajouter au Dock). Il devient impossible à distinguer d'une application native.

---

## Ce que vous pouvez faire avec pi-web

| | |
|---|---|
| 📱 **PWA** | Installez pi-web en tant que Progressive Web App sur ordinateur, téléphone ou tablette pour une sensation native. |
| 🔄 **Poursuivre des sessions** | Reprenez n'importe quelle conversation là où vous l'aviez laissée — texte, images, changement de modèle et de niveau de réflexion, le tout depuis le navigateur. |
| 🆕 **Démarrer de nouvelles sessions** | Créez de nouvelles sessions sur n'importe quel chemin de projet, directement depuis l'interface web. |
| 📡 **Diffusion en direct** | Regardez les réponses de pi s'afficher en temps réel avec une latence de l'ordre de la milliseconde. Le mode suivi vous maintient sur les dernières nouveautés. |
| 🎯 **Orienter et mettre en file d'attente** | Envoyez un message de suivi pendant que pi travaille encore pour orienter la réponse en cours, ou mettez des messages (avec images) en file d'attente pour qu'ils soient envoyés quand il a terminé. Les messages en attente sont conservés sur le serveur, ils partent donc même si vous fermez le navigateur. |
| ⚡ **Commandes slash et @mentions** | Tapez `/` pour choisir un modèle de prompt ou une compétence, ou `@` pour autocompléter un fichier ou un dossier du projet. |
| ❓ **Cartes de questions** | Lorsque pi pose une question à choix multiple, répondez en cliquant sur une option. |
| 🌲 **Vue arborescente** | Parcourez l'arbre de messages natif de pi dans l'onglet Outline — visualisez toute la structure de la conversation, accédez à n'importe quelle branche, filtrez l'arbre et étiquetez les entrées que vous voulez retrouver. |
| 🔀 **Bifurquer et cloner** | Créez une bifurcation d'une session à partir de n'importe quel message pour explorer une autre direction sans perdre votre place, ou clonez la session entière. |
| 🔍 **Parcourir et rechercher** | Parcourez les sessions par projet dans la barre latérale, cherchez par nom ou accédez-y avec `⌘K` — tout l'historique de vos sessions en un coup d'œil. Choisissez les projets affichés depuis Manage Projects. |
| 🗄️ **Renommer, archiver et supprimer** | Renommez une session, et archivez ou supprimez une session ou un projet entier, depuis la barre latérale. Les sessions archivées restent dans la section Archive jusqu'à ce que vous les restauriez. |
| 🏷️ **Titres automatiques** | Les sessions se nomment toutes seules. Activé par défaut avec une heuristique intégrée gratuite ; choisissez un modèle dans les paramètres pour des titres plus pertinents. |
| 🌿 **Intégration Git** | Consultez et renommez la branche courante, et demandez à pi de valider et pousser les changements (commit & push), d'ouvrir une PR en brouillon ou de la fusionner — directement depuis la visionneuse de session. |
| 🧾 **Revue des différences** | Ouvrez le diff des modifications non validées de l'arbre de travail (côte à côte ou unifié), laissez des commentaires sur les lignes et envoyez la revue à pi. |
| 📦 **Artefacts** | Les fichiers écrits par pi et les blocs de code volumineux, réunis dans un onglet de la barre latérale pour les lire, les copier ou les télécharger. HTML, SVG et Markdown disposent d'un aperçu. |
| 📝 **Bloc-notes** | Notez des idées, des tâches ou des réflexions rapides à côté de vos sessions sans changer d'application. |
| 💬 **Annotations** | Surlignez et commentez n'importe quelle partie d'une session ou d'un artefact, puis envoyez vos notes à pi — idéal pour la revue de code, les retours ou le marquage des moments clés. |
| 🗨️ **Discussions btw** | Ouvrez une discussion latérale flottante pour une question rapide sans perturber la session en cours. |
| 📊 **Utilisation et contexte** | Voyez depuis la zone de saisie à quel point la fenêtre de contexte est remplie, et depuis le menu de la session le détail des jetons, des coûts et de la répartition par modèle. |
| 🗓️ **Planifications** | Exécutez un prompt à intervalles programmés — toutes les heures, tous les jours, les jours ouvrés, toutes les semaines ou selon une expression cron — depuis la page `/schedules`. Chaque exécution démarre une nouvelle session. |
| 🎨 **Thèmes et personnalisation** | Dark, Light, Nord, Dracula, Christmas 2026, New Year 2027 ou vos propres thèmes : ajoutez-en autant que vous voulez depuis les paramètres, en déposant un fichier CSS dans un dossier ou en demandant à pi d'en créer un. Choisissez les polices de l'interface, du contenu et du code ainsi que leurs tailles, et définissez si la réflexion et les appels d'outils s'affichent par défaut — faites de pi-web *votre* outil. |
| 🌐 **Multilingue** | 14 langues intégrées (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Ajoutez votre propre langue personnalisée depuis les paramètres. |
| 🔌 **Serveurs MCP** | Ajoutez, modifiez, désactivez ou supprimez vos serveurs MCP globaux depuis les paramètres au lieu de modifier `mcp.json` à la main. Les nouvelles sessions prennent en compte le changement ; envoyez `/reload` dans une session déjà en cours. |
| 🐱 **Bien-être et pomodoro** | Trop de vibe coding n'est pas bon pour la santé. Un minuteur pomodoro intégré, avec un chat pour compagnon et des rappels de sommeil, pour garder l'équilibre. |
| 📤 **Partage et export** | Téléchargez une session au format JSONL, ou partagez un instantané statique sous forme de Gist GitHub secret avec un lien d'aperçu `pi.dev`. Copiez un lien vers n'importe quel message. |
| 🔔 **Notifications** | Un son et une notification quand une réponse est prête, avec un choix de carillons — restez informé même lorsque pi-web est dans un autre onglet. En HTTPS, vous recevez aussi des notifications push. |
| 🌍 **Accès distant** | Accédez à pi-web depuis n'importe quel appareil de votre tailnet via Tailscale en HTTPS, avec la protection d'un jeton. `/remote` dans pi affiche un code QR à scanner. |
| 🖥️ **Relais vers le terminal** | Copiez la commande `pi --session` pour reprendre une session dans le terminal. Un pi ouvert dans le terminal sur la même session affiche en direct la réponse de pi-web, et `/refresh` récupère les messages écrits depuis le navigateur. |
| ⬆️ **Mises à jour intégrées** | Vérifiez la disponibilité d'une nouvelle version, puis mettez à jour et redémarrez depuis le menu de la session (ordinateur). |
| ⌨️ **Raccourcis clavier** | Navigation à la Vim, actions rapides — [référence complète →](keyboard-shortcuts.md) |
| 🤖 **Assistant personnel** | Transformez pi-web en votre propre assistant IA qui réside sur votre ordinateur — comme OpenClaw ou Hermes. [Configurez-le →](personal-assistant.md) |
| 🗣️ **Parlez à pi-web** | Depuis une session pi, dites « ajoute une planification à 2 h du matin, heure de Singapour, pour … », « renomme cette session », « démarre une session dans ~/blog et demande-lui de … », « écris ceci dans les notes » ou « passe en mode sombre » — `/skill:pi-web`. |

---

## Navigation rapide

| Si vous cherchez… | Lisez |
|---|---|
| Comment installer, configurer et utiliser pi-web | [install.md](install.md) |
| Utiliser pi-web comme assistant personnel | [personal-assistant.md](personal-assistant.md) |
| La référence des raccourcis clavier | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Pourquoi pi-web existe | [why.md](why.md) |
| Les prochaines nouveautés | [roadmap.md](roadmap.md) |
| Des difficultés d'installation ? Laissez votre LLM les résoudre — collez-lui le lien vers llm-debug.md | [llm-debug.md](llm-debug.md) |

---

## Captures d'écran

| Ordinateur | Mobile |
|---|---|
| ![Ordinateur](../assets/pi-web-desktop-screenshot.png) | ![Mobile](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Parrainage

pi-web est développé avec passion et au prix de nombreuses nuits tardives. Je paie de ma poche des forfaits de code (Claude Code, OpenCode, etc.) pour continuer à faire avancer ce projet. Si pi-web vous a été utile, votre soutien compterait énormément pour moi.

**Comment aider :**

- 💰 **[Parrainer sur GitHub](https://github.com/sponsors/setkyar)** — aidez à financer les outils qui rendent tout cela possible
- ☕ **[Offrez-moi un café](https://buymeacoffee.com/setkyar)** — la moindre contribution aide
- ⭐ **Ajoutez une étoile au dépôt** — cela ne coûte rien et aide davantage de personnes à découvrir pi-web
- 📢 **Partagez avec vos amis et votre famille** — si vous connaissez quelqu'un qui adorerait pi-web, envoyez-le-lui

Vous ne pouvez pas parrainer ? Aucun souci — une étoile et un partage font déjà beaucoup. Merci d'être là. 🙏

---

Bon code ! 🚀
