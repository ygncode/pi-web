# Bienvenue dans pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · **Français** · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Vous hésitez à essayer pi-web ? Lancez-vous — vous allez l'adorer.**

pi-web est une belle interface web et une PWA pour [pi](https://pi.dev) — l'agent de codage IA open source. Il vous permet de parcourir, lire et poursuivre vos sessions pi depuis n'importe quel navigateur, sur n'importe quel appareil, avec des fonctionnalités bien pensées à chaque étape.

**pi-web est conçu pour deux types de personnes :**

- 🧑‍💻 **Pour les développeurs** — qui vivent dans le terminal mais veulent poursuivre leurs sessions sur mobile, passer le relais à un serveur distant ou surveiller des tâches longues depuis n'importe où.
- ✨ **Pour les non-développeurs** — qui veulent simplement une belle application d'IA qui fonctionne. Ouvrez, tapez, laissez-vous porter. Pas de terminal, pas de SSH, pas de confusion. Comme les outils d'IA les plus conviviaux, mais avec le choix du modèle et la liberté de l'open source.

---

## Pourquoi pi-web ?

Vous êtes déjà en plein élan avec pi dans votre terminal. pi-web préserve cette dynamique lorsque vous quittez votre bureau :

- **Reprenez de n'importe où** — poursuivez une session depuis votre téléphone, votre tablette ou un autre ordinateur. Pas de SSH, pas de Termius — ouvrez simplement votre navigateur.
- **Espace de travail multi-sessions** — lancez un travail dans une session tout en regardant une autre défiler en direct. Parcourez par projet, recherchez par nom, trouvez vite ce qu'il vous faut.
- **Fondation open source** — pi est entièrement open source et indépendant des fournisseurs. Vous n'êtes pas enfermé dans un seul modèle ou un seul fournisseur. pi-web est lui aussi open source.
- **Accès distant sécurisé** — authentification par jeton intégrée, pour l'exposer sur votre réseau local ou Tailscale en toute tranquillité.
- **Partagez votre travail** — partagez une session sous forme d'instantané statique dans un GitHub Gist secret, ou téléchargez-la en JSONL.

> Curieux de connaître l'histoire du projet ? [Découvrez pourquoi nous l'avons créé →](why.md)

---

## pi-web comme espace de travail IA personnel 🏠

pi-web est une PWA (Progressive Web App) : vous pouvez donc **l'installer comme une application native** sur votre ordinateur de bureau, votre portable, votre téléphone ou votre tablette — sans passer par une boutique d'applications. Sur ordinateur, il s'ouvre dans sa propre fenêtre, sans les éléments d'interface du navigateur, et ressemble donc à une véritable application de bureau, à l'œil comme à l'usage.

Voyez-le comme **votre propre Claude Cowork** — un espace de travail IA personnel qui vit sur votre machine — sauf qu'il est open source et indépendant du modèle :

- **Vous maîtrisez toute la pile.** Choisissez n'importe quel modèle, changez-en quand vous voulez. Utilisez un modèle local et vos données ne quittent jamais votre machine.
- **Les personnes non techniques peuvent l'utiliser.** Installez pi-web sur leur machine, montrez-leur une fois comment s'en servir, et c'est parti. Vos parents, votre partenaire, vos amis peu portés sur la technique — pas de terminal, pas de SSH, juste une interface de chat familière.
- **Une installation, plusieurs utilisateurs.** Installez-le sur votre ordinateur et partagez votre écran, ou exposez-le sur votre réseau domestique et laissez les membres de votre famille l'ouvrir sur leurs propres appareils.

Envie d'aller au-delà du code ? Transformez-le en [assistant personnel](personal-assistant.md) dédié, qui sait qui vous êtes et vit sur votre machine — comme votre propre OpenClaw ou Hermes.

> 💡 **Astuce de pro :** Installez pi-web comme PWA depuis Chrome/Edge (cliquez sur l'icône d'installation dans la barre d'adresse) ou Safari (Partager → Ajouter au Dock). Il devient impossible à distinguer d'une application native.

---

## Ce que vous pouvez faire avec pi-web

| | |
|---|---|
| 📱 **PWA** | Installez pi-web comme Progressive Web App sur ordinateur, téléphone ou tablette pour une expérience native. |
| 🔄 **Poursuivre des sessions** | Reprenez n'importe quelle conversation là où vous l'avez laissée — texte, images, changement de modèle et de niveau de réflexion, le tout depuis le navigateur. |
| 🆕 **Démarrer de nouvelles sessions** | Créez de nouvelles sessions sur n'importe quel chemin de projet, directement depuis l'interface web. |
| 📡 **Streaming en direct** | Regardez les réponses de pi arriver en temps réel avec une latence de l'ordre de la milliseconde. Le mode suivi vous maintient sur les derniers messages. |
| 🎯 **Orienter et mettre en file d'attente** | Envoyez un message complémentaire pendant que pi travaille encore pour orienter la réponse en cours, ou mettez des messages en file d'attente (avec images) pour les envoyer quand il aura terminé. Les messages en attente sont conservés sur le serveur, ils partent donc même si vous fermez le navigateur. |
| ⚡ **Commandes slash et @mentions** | Tapez `/` pour choisir un modèle de prompt ou une compétence, ou `@` pour autocompléter un fichier ou un dossier du projet. `/compact` compacte le contexte ; ajoutez des instructions à la suite pour préciser ce que le résumé doit conserver. |
| ❓ **Cartes de questions** | Quand pi pose une question à choix multiples, répondez en cliquant sur une option. |
| 🌲 **Vue arborescente** | Naviguez dans l'arbre de messages natif de pi dans l'onglet Plan — visualisez la structure complète de la conversation, sautez à n'importe quelle branche, filtrez l'arbre et étiquetez les entrées que vous voulez retrouver. |
| 🔀 **Fork et clonage** | Créez un fork d'une session à partir de n'importe quel message pour explorer une autre direction sans perdre votre place, ou clonez la session entière. |
| 🔍 **Parcourir et rechercher** | Parcourez les sessions par projet dans la barre latérale, recherchez par nom ou accédez-y directement avec `⌘K` — tout votre historique de sessions en un coup d'œil. Choisissez les projets affichés depuis Gérer les projets. |
| 🗄️ **Renommer, archiver et supprimer** | Renommez une session, et archivez ou supprimez une session ou un projet entier, depuis la barre latérale. Les sessions archivées restent dans la section Archive jusqu'à ce que vous les restauriez. |
| 🏷️ **Titres automatiques** | Les sessions se nomment toutes seules. Activé par défaut avec une heuristique intégrée gratuite ; choisissez un modèle dans les Paramètres pour des titres plus pertinents. |
| 🌿 **Intégration Git** | Affichez et renommez la branche actuelle, et demandez à pi de faire un commit et un push, d'ouvrir une PR en brouillon ou de la fusionner — directement depuis la vue de session. |
| 🧾 **Revue de diff** | Ouvrez le diff non commité de l'arbre de travail (côte à côte ou unifié), laissez des commentaires sur les lignes et envoyez la revue à pi. |
| 📦 **Artefacts** | Les fichiers écrits par pi et les blocs de code plus volumineux, rassemblés dans un onglet de la barre latérale pour les lire, les copier ou les télécharger. Un aperçu est disponible pour HTML, SVG et Markdown. |
| 📝 **Bloc-notes** | Notez des remarques, des tâches ou des idées rapides à côté de vos sessions sans changer d'application. |
| 💬 **Annotations** | Surlignez et commentez n'importe quelle partie d'une session ou d'un artefact, puis envoyez vos notes à pi — idéal pour la revue de code, les retours ou pour marquer les moments clés. |
| 🗨️ **Discussions btw** | Ouvrez une discussion latérale flottante pour une question rapide sans perturber la session en cours. |
| 📊 **Utilisation et contexte** | Voyez le taux de remplissage de la fenêtre de contexte depuis la zone de saisie, et le détail des jetons, du coût et de la répartition par modèle de la session depuis le menu de session. Cliquez sur l'anneau de contexte et choisissez **Compacter le contexte** pour résumer les anciens messages et libérer de la place ; pi le fait aussi de lui-même quand le contexte est presque plein. |
| 🗓️ **Planifications** | Exécutez un prompt à intervalles réguliers — toutes les heures, tous les jours, en semaine, chaque semaine ou selon une expression cron — depuis la page `/schedules`. Chaque exécution démarre une nouvelle session. |
| 🎨 **Thèmes et personnalisation** | Sombre, Clair, Nord, Dracula, Noël 2026, Nouvel An 2027, ou vos propres thèmes : ajoutez-en autant que vous voulez depuis les Paramètres, en déposant un fichier CSS dans un dossier ou en demandant à pi d'en créer un. Choisissez les polices de l'interface, du contenu et du code ainsi que leurs tailles, et décidez si la réflexion et les appels d'outils s'affichent par défaut — faites de pi-web *votre* espace. |
| 🎉 **Vœux de saison** | Un court message de vœux au Nouvel An, affiché une seule fois et disparu en quelques secondes. Désactivez-le dans Paramètres → Apparence. |
| 🌐 **Multilingue** | 14 langues intégrées (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Ajoutez votre propre langue personnalisée depuis les Paramètres. |
| 🔌 **Serveurs MCP** | Ajoutez, modifiez, désactivez ou supprimez vos serveurs MCP globaux depuis les Paramètres au lieu de modifier `mcp.json` à la main. Les nouvelles sessions prennent le changement en compte ; envoyez `/reload` dans une session déjà en cours. |
| 🐱 **Bien-être et pomodoro** | Trop de vibe coding n'est pas bon pour la santé. Minuteur pomodoro intégré avec un chat pour compagnon et des rappels de sommeil pour préserver votre équilibre. |
| 📤 **Partager et exporter** | Téléchargez une session en JSONL, ou partagez un instantané statique sous forme de GitHub Gist secret avec un lien d'aperçu `pi.dev`. Copiez un lien vers n'importe quel message. |
| 🔔 **Notifications** | Un son et une notification quand une réponse est prête, avec plusieurs carillons au choix — restez informé même quand pi-web est dans un autre onglet. En HTTPS, vous recevez aussi des notifications push. |
| 🌍 **Accès distant** | Accédez à pi-web depuis n'importe quel appareil de votre tailnet via Tailscale en HTTPS, avec la protection d'un jeton. `/remote` dans pi affiche un code QR à scanner. |
| 🗄️ **Plusieurs machines** | Utilisez les sessions pi de vos autres machines depuis un seul pi-web, et passez de l'une à l'autre depuis l'en-tête. [Configurer →](install.md#use-your-other-machines) |
| 🖥️ **Passage au terminal** | Copiez la commande `pi --session` pour reprendre une session dans le terminal. Un pi ouvert dans le terminal sur la même session affiche la réponse de pi-web en streaming direct, et `/refresh` récupère les messages écrits depuis le navigateur. |
| ⬆️ **Mises à jour intégrées** | Vérifiez la présence d'une nouvelle version, puis mettez à jour et redémarrez depuis le menu de session (ordinateur). |
| ⌨️ **Raccourcis clavier** | Navigation à la Vim, actions rapides — [référence complète →](keyboard-shortcuts.md) |
| 🤖 **Assistant personnel** | Transformez pi-web en votre propre assistant IA qui vit sur votre ordinateur — comme OpenClaw ou Hermes. [Configurer →](personal-assistant.md) |
| 🗣️ **Parler à pi-web** | Depuis une session pi, dites « ajoute une planification à 2 h du matin, heure de Singapour, pour… », « renomme cette session », « démarre une session dans ~/blog et demande-lui de… », « écris ceci dans les notes » ou « passe en mode sombre » — `/skill:pi-web`. |

---

## Navigation rapide

| Si vous cherchez… | Lisez |
|---|---|
| Comment installer, configurer et utiliser pi-web | [install.md](install.md) |
| Utiliser pi-web comme assistant personnel | [personal-assistant.md](personal-assistant.md) |
| La référence des raccourcis clavier | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Pourquoi pi-web existe | [why.md](why.md) |
| Ce qui arrive prochainement | [roadmap.md](roadmap.md) |
| Des problèmes d'installation ? Laissez votre LLM les résoudre — collez-lui le lien vers llm-debug.md | [llm-debug.md](llm-debug.md) |

---

## Captures d'écran

| Ordinateur | Mobile |
|---|---|
| ![Ordinateur](../assets/pi-web-desktop-screenshot.png) | ![Mobile](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Sponsoriser

pi-web est fait avec amour et beaucoup de nuits blanches. Je paie de ma poche des abonnements de codage (Claude Code, OpenCode, etc.) pour continuer à faire avancer ce projet. Si pi-web vous a été utile, votre soutien compterait énormément pour moi.

**Comment aider :**

- 💰 **[Sponsoriser sur GitHub](https://github.com/sponsors/setkyar)** — aidez à financer les outils qui rendent tout cela possible
- ☕ **[M'offrir un café](https://buymeacoffee.com/setkyar)** — chaque petit geste compte
- ⭐ **Mettre une étoile au dépôt** — cela ne coûte rien et aide davantage de personnes à découvrir pi-web
- 📢 **Partager avec vos amis et votre famille** — si vous connaissez quelqu'un qui adorerait pi-web, faites-le-lui découvrir

Vous ne pouvez pas sponsoriser ? Aucun souci — une étoile et un partage aident déjà beaucoup. Merci d'être là. 🙏

---

Bon code ! 🚀
