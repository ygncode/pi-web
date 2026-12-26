# Bienvenue sur pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · **Français** · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Vous hésitez à essayer pi-web ? Lancez-vous — vous allez l'adorer.**

pi-web est une belle interface web et une PWA pour [pi](https://pi.dev) — l'agent de codage IA open source. Il vous permet de parcourir, lire et poursuivre vos sessions pi depuis n'importe quel navigateur, sur n'importe quel appareil, avec des fonctionnalités bien pensées à chaque étape.

**pi-web est conçu pour deux types de personnes :**

- 🧑‍💻 **Pour les développeurs** — qui vivent dans le terminal mais veulent poursuivre leurs sessions depuis un mobile, passer le relais à un serveur distant ou surveiller des tâches longues où qu'ils soient.
- ✨ **Pour les non-développeurs** — qui veulent simplement une belle application d'IA qui fonctionne. Ouvrez-la, écrivez, laissez-vous porter. Pas de terminal, pas de SSH, pas de confusion. Comme les outils d'IA les plus conviviaux, mais avec le choix du modèle et la liberté de l'open source.

---

## Pourquoi pi-web ?

Vous êtes déjà en plein élan avec pi dans votre terminal. pi-web entretient cette dynamique lorsque vous quittez votre bureau :

- **Reprenez de n'importe où** — poursuivez une session depuis votre téléphone, votre tablette ou un autre ordinateur. Pas de SSH, pas de Termius — ouvrez simplement votre navigateur.
- **Espace de travail multisession** — lancez un travail dans une session pendant que vous en regardez une autre s'afficher en direct. Parcourez par projet, cherchez par nom, trouvez vite ce qu'il vous faut.
- **Fondation open source** — pi est entièrement open source et indépendant de tout fournisseur. Vous n'êtes pas enfermé dans un seul modèle ou fournisseur. pi-web est lui aussi open source.
- **Accès distant sécurisé** — une authentification par jeton intégrée vous permet de l'exposer sur votre réseau local ou sur Tailscale sans inquiétude.
- **Conservez vos sessions** — téléchargez n'importe quelle session au format JSONL.

> Curieux de connaître l'histoire du projet ? [Découvrez pourquoi nous l'avons créé →](why.md)

---

## pi-web, votre espace de travail IA personnel 🏠

pi-web est une PWA (Progressive Web App) : vous pouvez donc **l'installer comme une application native** sur votre ordinateur de bureau, votre portable, votre téléphone ou votre tablette — sans passer par une boutique d'applications. Sur ordinateur, il s'ouvre dans sa propre fenêtre, sans l'interface du navigateur, et offre donc l'apparence et les sensations d'une véritable application de bureau.

Voyez-le comme **votre propre Claude Cowork** — un espace de travail IA personnel qui réside sur votre machine — mais open source et indépendant du modèle :

- **Toute la pile vous appartient.** Choisissez n'importe quel modèle, changez-en quand vous voulez. Exécutez-en un en local et vos données ne quittent jamais votre machine.
- **Les personnes non techniques peuvent l'utiliser.** Installez pi-web sur leur machine, montrez-leur une fois comment s'en servir, et le tour est joué. Vos parents, votre partenaire, vos amis non techniciens — pas de terminal, pas de SSH, juste une interface de chat familière.
- **Une installation, plusieurs utilisateurs.** Installez-le sur votre ordinateur et partagez votre écran, ou exposez-le sur votre réseau domestique et laissez les membres de votre famille l'ouvrir sur leurs propres appareils.

Vous voulez aller au-delà du code ? Transformez-le en [assistant personnel](personal-assistant.md) dédié, qui sait qui vous êtes et réside sur votre machine — comme votre propre OpenClaw ou Hermes.

> 💡 **Astuce de pro :** installez pi-web en tant que PWA depuis Chrome/Edge (cliquez sur l'icône d'installation dans la barre d'adresse) ou Safari (Partager → Ajouter au Dock). Il devient impossible à distinguer d'une application native.

---

## Ce que vous pouvez faire avec pi-web

| | |
|---|---|
| 📱 **PWA** | Installez pi-web en tant que Progressive Web App sur ordinateur, téléphone ou tablette pour une expérience native. |
| 🔄 **Poursuivre des sessions** | Reprenez n'importe quelle conversation exactement là où vous l'aviez laissée — texte, images, changement de modèle et de niveau de réflexion, le tout depuis le navigateur. |
| 🆕 **Démarrer de nouvelles sessions** | Créez de nouvelles sessions sur n'importe quel chemin de projet, directement depuis l'interface web. |
| 📡 **Streaming en direct** | Regardez les réponses de pi s'afficher en temps réel avec une latence de l'ordre de la milliseconde. Le mode suivi vous maintient sur les derniers messages. |
| 🎯 **Orienter et mettre en file d'attente** | Envoyez un message complémentaire pendant que pi travaille encore pour orienter la réponse en cours, ou mettez des messages en file d'attente (avec des images) pour les envoyer lorsqu'il aura terminé. Les messages en attente sont conservés sur le serveur : ils partent donc même si vous fermez le navigateur. |
| ⚡ **Commandes slash et @mentions** | Tapez `/` pour choisir un modèle de prompt ou une compétence, ou `@` pour compléter automatiquement un fichier ou un dossier du projet. `/compact` compacte le contexte ; ajoutez des instructions à la suite pour indiquer ce que le résumé doit conserver. |
| ❓ **Cartes de questions** | Lorsque pi pose une question à choix multiples, répondez-y en cliquant sur une option. |
| 🌲 **Vue arborescente** | Naviguez dans l'arborescence native des messages de pi depuis l'onglet Plan — visualisez toute la structure de la conversation, accédez à n'importe quelle branche, filtrez-la et étiquetez les entrées que vous voulez retrouver. |
| 🔀 **Fork et clonage** | Créez un fork d'une session à partir de n'importe quel message pour explorer une autre direction sans perdre le fil, ou clonez la session entière. |
| 🔍 **Parcourir et rechercher** | Parcourez les sessions par projet dans la barre latérale, cherchez par nom ou accédez-y directement avec `⌘K` — tout votre historique de sessions en un coup d'œil. Choisissez les projets à afficher depuis Gérer les projets. |
| 🗄️ **Renommer, archiver et supprimer** | Renommez une session, et archivez ou supprimez une session ou un projet entier, depuis la barre latérale. Les sessions archivées restent dans la section Archives jusqu'à ce que vous les restauriez. |
| 🏷️ **Titres automatiques** | Les sessions se nomment toutes seules. Activé par défaut avec une heuristique intégrée gratuite ; choisissez un modèle dans les Paramètres pour des titres plus pertinents. |
| 🌿 **Intégration Git** | Consultez et renommez la branche actuelle, et demandez à pi de faire un commit et un push, d'ouvrir une PR en brouillon ou de la fusionner — directement depuis la vue de session. |
| 🧾 **Revue de diff** | Ouvrez le diff non commité de l'arbre de travail (côte à côte ou unifié), laissez des commentaires sur les lignes et envoyez la revue à pi. |
| 📦 **Artefacts** | Les fichiers écrits par pi et les blocs de code plus volumineux, réunis dans un onglet de la barre latérale pour les lire, les copier ou les télécharger. Un aperçu est disponible pour le HTML, le SVG et le Markdown. |
| 📝 **Bloc-notes** | Consignez des notes, des tâches ou des idées rapides à côté de vos sessions, sans changer d'application. |
| 💬 **Annotations** | Surlignez et commentez n'importe quelle partie d'une session ou d'un artefact, puis envoyez vos notes à pi — idéal pour la revue de code, les retours ou pour marquer les moments clés. |
| 🗨️ **Chats btw** | Ouvrez un chat latéral flottant pour une question rapide sans perturber la session en cours. |
| 📊 **Utilisation et contexte** | Voyez le taux de remplissage de la fenêtre de contexte depuis la zone de saisie, et le détail des tokens, du coût et de la répartition par modèle de la session depuis le menu de session. Cliquez sur l'anneau de contexte et choisissez **Compacter le contexte** pour résumer les anciens messages et libérer de la place ; pi le fait aussi de lui-même lorsque le contexte est presque plein. |
| 🗓️ **Planifications** | Exécutez un prompt à intervalles programmés — toutes les heures, tous les jours, en semaine, toutes les semaines ou selon une expression cron — depuis la page `/schedules`. Chaque exécution démarre une nouvelle session. |
| 🎨 **Thèmes et personnalisation** | Dark, Light, Nord, Dracula, Christmas 2026, New Year 2027, ou vos propres thèmes : ajoutez-en autant que vous le souhaitez depuis les Paramètres, en déposant un fichier CSS dans un dossier ou en demandant à pi d'en créer un. Choisissez les polices de l'interface, du contenu et du code ainsi que leurs tailles, et définissez si la réflexion et les appels d'outils s'affichent par défaut — faites de pi-web *votre* espace. |
| 🎉 **Vœux de saison** | Un petit message de vœux au Nouvel An, affiché une seule fois et disparu en quelques secondes. Désactivez-le dans Paramètres → Apparence. |
| 🌐 **Multilingue** | 14 langues intégrées (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Ajoutez votre propre langue personnalisée depuis les Paramètres. |
| 🔌 **Serveurs MCP** | Ajoutez, modifiez, désactivez ou supprimez vos serveurs MCP globaux depuis les Paramètres au lieu de modifier `mcp.json` à la main. Les nouvelles sessions prennent en compte le changement ; envoyez `/reload` dans une session déjà en cours. |
| 🐱 **Bien-être et pomodoro** | Trop de vibe coding n'est pas bon pour la santé. Un minuteur pomodoro intégré avec un chat pour compagnon et des rappels de sommeil pour préserver votre équilibre. |
| 📤 **Export** | Téléchargez une session au format JSONL. Copiez un lien vers n'importe quel message. |
| 🔔 **Notifications** | Un son et une notification lorsqu'une réponse est prête, avec plusieurs carillons au choix — restez informé même lorsque pi-web est dans un autre onglet. En HTTPS, vous recevez aussi des notifications push. |
| 🌍 **Accès distant** | Accédez à pi-web depuis n'importe quel appareil de votre tailnet via Tailscale en HTTPS, avec la protection d'un jeton. `/remote` dans pi affiche un code QR à scanner. |
| 🗄️ **Plusieurs machines** | Utilisez les sessions pi de vos autres machines depuis un seul pi-web, toutes réunies dans une même barre latérale ou une machine à la fois. [Configurez-le →](install.md#use-your-other-machines) |
| 🖥️ **Passage au terminal** | Copiez la commande `pi --session` pour reprendre une session dans le terminal. Un pi ouvert dans un terminal sur la même session affiche en direct la réponse de pi-web, et `/refresh` récupère les messages écrits depuis le navigateur. |
| ⬆️ **Mises à jour intégrées** | Vérifiez si une nouvelle version est disponible, puis mettez à jour et redémarrez depuis le menu de session (ordinateur). |
| ⌨️ **Raccourcis clavier** | Navigation façon Vim, actions rapides — [référence complète →](keyboard-shortcuts.md) |
| 🤖 **Assistant personnel** | Transformez pi-web en votre propre assistant IA qui réside sur votre ordinateur — comme OpenClaw ou Hermes. [Configurez-le →](personal-assistant.md) |
| 🗣️ **Parler à pi-web** | Depuis une session pi, dites « ajoute une planification à 2 h du matin, heure de Singapour, pour … », « renomme cette session », « démarre une session dans ~/blog et demande-lui de … », « écris ceci dans les notes » ou « passe en mode sombre » — `/skill:pi-web`. |

---

## Navigation rapide

| Si vous cherchez… | Lisez |
|---|---|
| Comment installer, configurer et utiliser pi-web | [install.md](install.md) |
| Utiliser pi-web comme assistant personnel | [personal-assistant.md](personal-assistant.md) |
| Référence des raccourcis clavier | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Pourquoi pi-web existe | [why.md](why.md) |
| Ce qui arrive prochainement | [roadmap.md](roadmap.md) |
| Un problème d'installation ? Laissez votre LLM le résoudre — collez-lui le lien vers llm-debug.md | [llm-debug.md](llm-debug.md) |

---

## Captures d'écran

| Ordinateur | Mobile |
|---|---|
| ![Ordinateur](../assets/pi-web-desktop-screenshot.png) | ![Mobile](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Soutenir le projet

pi-web est construit avec amour et beaucoup de nuits blanches. Je paie de ma poche des abonnements de codage (Claude Code, OpenCode, etc.) pour continuer à faire avancer ce projet. Si pi-web vous a été utile, votre soutien compterait énormément pour moi.

**Comment aider :**

- 💰 **[Sponsorisez sur GitHub](https://github.com/sponsors/setkyar)** — contribuez à financer les outils qui rendent tout cela possible
- ☕ **[Offrez-moi un café](https://buymeacoffee.com/setkyar)** — chaque petit geste compte
- ⭐ **Mettez une étoile au dépôt** — cela ne coûte rien et aide davantage de personnes à découvrir pi-web
- 📢 **Partagez avec vos amis et votre famille** — si vous connaissez quelqu'un qui adorerait pi-web, faites-le-lui découvrir

Vous ne pouvez pas sponsoriser ? Aucun souci — une étoile et un partage aident déjà beaucoup. Merci d'être là. 🙏

---

Bon code ! 🚀
