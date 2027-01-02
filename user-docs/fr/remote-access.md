# Ouvrir pi-web depuis un autre appareil

pi-web n’écoute que sur votre propre ordinateur. Pour l’ouvrir d’ailleurs, utilisez l’un de ces moyens :

| Moyen | Idéal pour | HTTPS | Notifications sur un téléphone |
|---|---|---|---|
| [Tailscale](#tailscale) (recommandé) | Vos propres appareils, où que vous soyez | Oui | Oui |
| [Votre réseau à la maison ou au bureau](#your-local-network) | Un coup d’œil rapide depuis la pièce d’à côté | Non | Non |
| [Tunnel SSH](#ssh-tunnel) | Un serveur auquel vous accédez déjà en SSH | Non | Non |
| [Le site web piremotecontrol](#the-piremotecontrol-website) | Vos propres appareils, sans Tailscale | Oui | Oui. Sur un iPhone ou un iPad, [ajoutez d’abord le site à l’écran d’accueil](phone.md#get-a-message-when-pi-is-done) |

> Toute personne qui peut ouvrir pi-web peut faire exécuter des commandes à pi sur cet ordinateur. Gardez le jeton secret et n’exposez pas pi-web sur l’internet public. [En savoir plus sur la sécurité](security.md)

## Tailscale

[Tailscale](https://tailscale.com) relie vos appareils dans un réseau privé. pi-web utilise **Tailscale Serve** pour y obtenir une adresse HTTPS, que seuls les appareils de votre réseau peuvent ouvrir.

1. Installez Tailscale sur les deux appareils et connectez-vous.
2. Dans les [paramètres DNS de la console d’administration](https://login.tailscale.com/admin/dns), activez MagicDNS et HTTPS Certificates.
3. Dans pi, tapez `/pi-web restart`.
4. Tapez `/remote` pour obtenir un code à scanner, ou `/pi-web status` pour obtenir l’adresse.
5. Si l’adresse ne s’ouvre pas, lancez `tailscale serve status` dans un terminal. Le port 31415 doit y figurer. Sinon, l’une des étapes ci-dessus manque.

L’adresse ressemble à `https://your-computer.your-network.ts.net:31415`. pi-web la configure à chaque démarrage, tant que Tailscale est lancé et qu’un jeton est défini. Le programme d’installation crée un jeton pour vous.

**Sur macOS**, ouvrez l’application Tailscale, autorisez ce qu’elle demande et connectez-vous avant de redémarrer pi-web.

**Sur Linux**, `tailscale serve` peut nécessiter une permission. Accordez-la une fois à votre utilisateur :

```bash
sudo tailscale set --operator=$USER
```

**L’adresse reste dans Tailscale quand pi-web s’arrête.** Pour la supprimer, lancez `tailscale serve --https=31415 off`. pi-web l’ajoute de nouveau au prochain démarrage avec un jeton.

**Le port est déjà pris ?** Si Tailscale sert déjà autre chose sur le port 31415, pi-web n’y touche pas et le signale dans son journal. [Changez le port de pi-web](configuration.md#change-the-port).

## Votre réseau local

Démarrez pi-web sur l’adresse de votre ordinateur dans le réseau, avec un jeton :

```bash
TOKEN=$(openssl rand -hex 16); echo "Token: $TOKEN"
PI_WEB_TOKEN=$TOKEN ~/.pi/agent/bin/pi-web --host 192.168.1.50
```

Ouvrez ensuite `http://192.168.1.50:31415` sur l’autre appareil et saisissez le jeton.

- Sans jeton, pi-web refuse de démarrer sur une telle adresse. `--insecure` désactive cette vérification. N’importe qui sur le réseau peut alors exécuter des commandes sur votre ordinateur : ne l’utilisez donc que pour des tests. Dans ce cas, ouvrez pi-web avec l’adresse IP, le nom de l’ordinateur lui-même ou son nom Tailscale. Sans jeton, il refuse les autres noms, comme `mini.lan`.
- La connexion n’est pas chiffrée. Ne faites cela que sur un réseau de confiance.
- Arrêtez d’abord le pi-web qui tourne en arrière-plan, avec `/pi-web stop`.

## Tunnel SSH

Si vous pouvez accéder à un ordinateur en SSH, vous n’avez besoin de rien d’autre :

```bash
ssh -L 31415:127.0.0.1:31415 you@your-server
```

Tant que cette connexion est ouverte, `http://127.0.0.1:31415` sur votre ordinateur affiche le pi-web du serveur. Si pi-web tourne sur les deux, utilisez un autre premier port, par exemple `-L 31500:127.0.0.1:31415`.

## Le site web piremotecontrol

Vous pouvez utiliser cet ordinateur depuis [app.piremotecontrol.com](https://app.piremotecontrol.com), sans Tailscale et sans port ouvert. C’est pi-web qui ouvre lui-même la connexion vers le site. Sans les étapes ci-dessous, il ne s’y connecte jamais.

**Il vous faut un compte sur le site. Pour le moment, on n’en obtient un que sur invitation.**

> **Toute personne qui peut utiliser votre compte sur le site peut utiliser le chat, les commandes shell, les planifications et les fichiers de cet ordinateur, avec vos droits.** Ce n’est pas un bac à sable. Elle peut aussi [lancer une mise à jour de pi-web](#update-pi-web-from-the-website) sur cet ordinateur.
>
> **Le site peut lire ce qui passe par lui :** les chats, les réponses, les fichiers et la sortie des commandes. Il déclare n’en rien conserver, mais pi-web ne peut pas le vérifier. Ne connectez un ordinateur que si vous faites confiance au site. [Ce qu’il conserve](https://app.piremotecontrol.com/privacy)

1. Sur le site, ouvrez **Paramètres → Machines** et ajoutez une machine.
2. Lancez la commande affichée dans un terminal sur cet ordinateur.

Le site peut aussi [modifier des fichiers](#change-files-through-the-website), [ouvrir un terminal](#open-a-terminal-through-the-website) et [mettre à jour pi-web](#update-pi-web-from-the-website) sur cet ordinateur. Il ne propose pas d’aperçus.

Ces commandes affichent quel site peut utiliser cet ordinateur, et mettent fin à la connexion :

```bash
~/.pi/agent/bin/pi-web remote status
~/.pi/agent/bin/pi-web remote disconnect
```

Si votre pi-web se trouve dans `/usr/local/bin`, là où le [script d’installation](install.md#install-without-the-pi-package) le plaçait avant janvier 2027, écrivez `pi-web` au lieu de `~/.pi/agent/bin/pi-web`.

`disconnect` indique la clé qu’il a supprimée. S’il ne trouve aucune clé, ou s’il trouve les clés de plusieurs pi-web, il ne supprime rien et le signale. Ajoutez alors `--agent-dir` et le dossier d’agent du pi-web voulu, par exemple `--agent-dir ~/.pi/agent`.

Après la déconnexion, retirez aussi la machine sur le site. Les terminaux ouverts depuis le site se ferment, mais les réponses, les commandes du chat et les planifications continuent. Arrêtez-les dans pi-web.

Sur Windows, personne n’a encore essayé.

### Modifier des fichiers depuis le site

Dans l’onglet **Fichiers** d’une session, vous pouvez modifier et enregistrer des fichiers texte, créer des fichiers et des dossiers, les renommer, et supprimer un fichier ou un dossier vide à la fois. **Tout cela se passe sur votre ordinateur. La suppression demande confirmation et elle est définitive.** Le site vous le signale une fois dans chaque navigateur avant de proposer la moindre de ces actions.

Il faut la version beta.59 ou plus récente sur cet ordinateur. Avec un pi-web plus ancien, le site affiche les fichiers, mais ni **Modifier** ni **Gérer**, et ne dit pas pourquoi.

**Pour désactiver cela sur un ordinateur,** ouvrez pi-web sur cet ordinateur même, et non le site. Désactivez **Autoriser la modification dans Fichiers** dans **Paramètres → Autres options de la machine**. Cela désactive aussi les modifications dans l’onglet Fichiers de ce pi-web. Le site indique si l’option est activée, mais ne peut pas la changer.

> **Cette option n’évite que les accidents.** Toute personne qui peut utiliser votre compte peut toujours faire modifier des fichiers par pi via le chat.

- Les fichiers qui contiennent habituellement des clés, comme `.env`, le dossier `.git` et les fichiers de connexion de pi et de pi-web, ne peuvent être ni ouverts ni modifiés dans Fichiers.
- Si le fichier a changé entre-temps sur l’ordinateur, on vous demande confirmation avant que votre texte le remplace.
- Si la connexion est coupée pendant un enregistrement, la page indique que l’enregistrement n’a pas pu être confirmé. Votre texte reste en brouillon dans cet onglet du navigateur. Si aucune réponse n’arrive après une création, un renommage ou une suppression, la page recharge le dossier une fois. Si cela échoue aussi, actualisez la liste quand la connexion est rétablie.

### Ouvrir un terminal depuis le site

**Le terminal est activé par défaut pour chaque ordinateur connecté, même ceux que vous avez connectés avant cette mise à jour.** Il ouvre un shell dans le dossier de la session avec les droits de votre utilisateur. Pi ne le journalise pas et ne lui applique pas ses limites. Tout ce que vous y tapez, mots de passe compris, passe par le site.

Le site vous avertit la première fois qu’un terminal devient disponible pour un ordinateur dans ce navigateur. Sa commande indique l’emplacement habituel du paquet pi sur macOS et Linux, `~/.pi/agent/bin/pi-web`, et non le chemin sur votre ordinateur.

Après la mise à jour, lancez `pi-web remote terminal off` sur l’ordinateur connecté, en utilisant le chemin complet du programme mis à jour. Une copie plus ancienne peut passer avant dans votre path. Quand pi-web se connecte avec le terminal activé, son journal sur cet ordinateur affiche la commande exacte. `remote connect` l’affiche aussi avant de se connecter. Cette commande n’est pas disponible en beta.52 ni en beta.53.

Les terminaux ouverts depuis le site se ferment en quelques secondes, même si pi-web ne parvient pas à joindre le site. Le choix reste désactivé après une mise à jour, ou si vous reconnectez l’ordinateur avec le même dossier d’agent. Il ne désactive pas les terminaux de votre propre pi-web. Désactiver **Paramètres → Terminal** dans ce pi-web désactive aussi les terminaux du site tant que ce réglage est désactivé.

Désactiver les terminaux du site n’empêche pas une personne qui a accès à votre compte d’exécuter des commandes via le chat. Les ordinateurs que vous n’avez pas connectés ne sont pas concernés.

### Mettre à jour pi-web depuis le site

**Paramètres → Machines** sur le site indique quand un ordinateur connecté peut recevoir un pi-web plus récent, et propose un bouton pour le mettre à jour.

**Toute personne connectée à votre compte peut lancer une mise à jour de chaque ordinateur connecté,** y compris d’un ordinateur que vous avez connecté auparavant. Aucun réglage ne permet de désactiver cela. Si vous n’en voulez pas, [déconnectez l’ordinateur](#disconnect-a-computer).

**Une mise à jour redémarre pi-web.** Cela peut interrompre les réponses en cours et fermer tous les terminaux ouverts, y compris ceux que vous avez ouverts dans votre propre pi-web. Les programmes que pi a lancés en arrière-plan, comme un serveur de développement ou une longue compilation, peuvent aussi s’arrêter. La page vous en avertit. Si l’ordinateur a la version beta.60 ou plus récente, **Mettre à jour quand tout est terminé** attend aussi les tâches en arrière-plan qui doivent réveiller pi quand elles se terminent. pi-web ne connaît que celles qu’une extension de pi signale, et seulement tant que pi reste ouvert pour elles, au maximum deux heures après sa dernière réponse. Il n’attend pas les autres programmes. [Sur Linux](install.md#on-linux-sessions-go-on-while-pi-web-restarts), et [sur un Mac](install.md#on-a-mac-they-go-on-too) à partir de la beta.65, les sessions et les terminaux peuvent continuer pendant une mise à jour.

Le site peut seulement demander une mise à jour. Il ne peut choisir ni la version ni la source. Votre ordinateur récupère lui-même notre dernière version publiée et vérifie qu’elle a bien été construite par le processus de publication de pi-web. Si cette vérification échoue ou ne peut pas être faite, rien n’est installé. Cela ne limite pas une personne qui a accès à votre compte : elle peut de toute façon exécuter des commandes sur l’ordinateur via le chat.

Cela fonctionne à partir de la beta.58. Un pi-web plus ancien doit d’abord être mis à jour sur l’ordinateur même : [de la manière habituelle](install.md#update), ou [avec cette commande](#the-first-update-by-hand) si vous l’avez configuré avec celle du site.

1. Sur le site, ouvrez **Paramètres → Machines**. La première fois dans chaque navigateur, lisez l’avis et confirmez-le. Avant cela, il n’y a pas de bouton.
2. Choisissez **Mettre à jour** à côté d’un ordinateur, ou **Tout mettre à jour**.
3. Si des réponses sont en cours ou des terminaux sont ouverts sur l’ordinateur, la page les nomme. Choisissez ce qu’il faut en faire :
   - **Mettre à jour quand tout est terminé** est choisi au départ. La mise à jour attend que plus rien ne tourne, pendant 24 heures au maximum. **Ne pas mettre à jour** met fin à l’attente. Un redémarrage de pi-web, ou une mise à jour lancée sur l’ordinateur même, y met fin aussi.
   - **Tout arrêter et mettre à jour maintenant** les arrête.

Seul ce que pi-web exécute compte. Un pi lancé dans son propre terminal continue, et la mise à jour ne l’attend pas.

**Tout mettre à jour** apparaît quand plusieurs ordinateurs ont une mise à jour disponible. Il les met à jour l’un après l’autre. Si l’un échoue, ou si vous fermez la page, les suivants ne sont pas mis à jour.

**Si la nouvelle version ne démarre pas,** l’ordinateur revient de lui-même à l’ancienne au bout d’environ deux minutes, et la page le signale. Le site ne peut plus démarrer cette version sur cet ordinateur. Attendez la version suivante, ou faites la mise à jour sur l’ordinateur même.

- Une version qui démarre puis s’arrête plus tard n’est pas annulée.
- Si l’ordinateur s’éteint juste après le redémarrage et que la nouvelle version ne démarre pas, rien ne l’annule. [Réinstallez pi-web](install.md) sur cet ordinateur.
- Si le retour en arrière échoue, pi-web reste arrêté, et le site affiche seulement l’ordinateur comme hors ligne.
- Personne n’a encore essayé une mise à jour avec ce bouton sur un Mac.

**Mettre à jour automatiquement,** dans les options de chaque ordinateur dans **Paramètres → Machines** (la flèche à droite), permet à cet ordinateur de se mettre à jour tout seul la nuit. Sur un ordinateur avec la beta.64 ou plus récente, l’option est activée tant que vous ne la désactivez pas. Un avis le signale, sur le site ou dans pi-web sur cet ordinateur, au moins 24 heures avant la première mise à jour. Avec la beta.63, elle est désactivée tant que vous ne l’activez pas. [Le moment de la mise à jour et ce qui est affiché ensuite](install.md#update-automatically) sont les mêmes que dans pi-web. Nous ne pouvons pas la changer à votre place, et l’historique de votre compte montre chaque changement demandé ici. Si vous déconnectez un ordinateur, l’option reste telle quelle : désactivez-la d’abord, ou faites-le dans pi-web sur cet ordinateur. Un pi-web plus ancien n’a pas cette option.

**Le site ne peut pas mettre à jour ceux-ci :**

| pi-web | Que faire |
|---|---|
| Sur Windows, ou avec votre propre `npmCommand` dans les paramètres de pi | Lancez `/pi-web update` dans pi sur cet ordinateur |
| Installé avec le [script, sans le paquet pi](install.md#install-without-the-pi-package) | Relancez le script sur cet ordinateur. `/pi-web update` ne modifie pas ce programme |
| Dans un autre dossier d’agent (`PI_CODING_AGENT_DIR`) | Mettez-le à jour [avec la commande prévue pour cela](#the-first-update-by-hand) |
| npm a reçu la consigne de ne pas lancer le programme d’installation de pi-web (`allowScripts`) | Lancez `/pi-web update` dans pi sur cet ordinateur, puis `/pi-web install` |
| Non lancé par un service, par exemple démarré à la main | Mettez-le à jour sur l’ordinateur même |
| Bloqué sur une version dans les paramètres de pi | Lancez une fois `/pi-web update` dans pi sur cet ordinateur. Ensuite, cela fonctionne depuis le site |

Le site peut essayer au maximum trois fois par heure sur chaque ordinateur. Les essais qui échouent comptent aussi.

#### La première mise à jour à la main

La méthode dépend de la façon dont pi-web a été installé sur cet ordinateur :

- **Avec le [script d’installation](install.md#install-without-the-pi-package), sans le paquet pi :** relancez le script, dans un terminal de l’ordinateur même ou via ssh. La suite de cette partie ne vous concerne pas.
- **Avec le paquet pi :** mettez-le à jour [de la manière habituelle](install.md#update).
- **Avec la commande de configuration du site :** lisez la suite.

Les anciennes versions de la commande de configuration n’installaient que le programme, sans le paquet pi : il se peut donc que pi sur cet ordinateur ne connaisse pas `/pi-web update`. La commande actuelle ajoute le paquet. Attendez qu’aucune réponse ne soit en cours et qu’aucun terminal ne soit ouvert : cette mise à jour les arrête sans demander. Lancez ensuite ceci sur l’ordinateur :

```bash
pi install npm:@ygncode/pi-web@beta
~/.pi/agent/bin/pi-web -version
```

- **Utilisez un terminal de l’ordinateur même ou ssh,** pas un terminal ni une session de pi-web. Là, la mise à jour s’interromprait à mi-chemin. Si cela s’est produit, relancez la commande dans un terminal normal.
- **Si la deuxième ligne affiche toujours l’ancienne version,** npm 12 n’a pas lancé le programme d’installation. Démarrez pi dans un terminal et tapez `/pi-web install`.
- **À partir de la beta.55,** vous pouvez utiliser à la place le bouton de mise à jour dans le pi-web de cet ordinateur. Avec une version plus ancienne, pi-web peut rester arrêté après ce bouton. Sur Linux, `systemctl --user start pi-remote-control.service` le redémarre.
- **Si vous avez lancé la commande de configuration avec `PI_CODING_AGENT_DIR`,** le programme se trouve dans le dossier `bin` de ce dossier. Utilisez plutôt les commandes suivantes, avec le chemin de ce dossier, sinon vous obtiendrez un deuxième pi-web :

```bash
export PI_CODING_AGENT_DIR=/path/to/that/folder
export PI_WEB_INSTALL_DIR="$PI_CODING_AGENT_DIR/bin"
pi install npm:@ygncode/pi-web@beta
"$PI_CODING_AGENT_DIR/bin/pi-web" -version
```

Si l’ancienne version s’affiche toujours, démarrez pi dans le même terminal et tapez `/pi-web install`. Sans `PI_WEB_INSTALL_DIR`, il ne trouve rien à installer.

Personne n’a encore essayé cette première mise à jour sur un Mac.

### Déconnecter un ordinateur

Retirez la machine dans **Paramètres → Machines** sur le site. Ou lancez ceci sur l’ordinateur, puis retirez-la sur le site :

```bash
~/.pi/agent/bin/pi-web remote disconnect
```

Si votre pi-web se trouve dans `/usr/local/bin`, écrivez `pi-web` au lieu de `~/.pi/agent/bin/pi-web`.

La déconnexion annule aussi, en quelques secondes, une mise à jour encore en attente. Si vous retirez la machine sur le site alors qu’elle est hors ligne, cela n’arrive que lorsqu’elle se reconnecte. Une mise à jour déjà commencée continue. [En savoir plus sur cette commande](#the-piremotecontrol-website)

## Le jeton d’accès

Le jeton se trouve dans `~/.config/pi-web/env`, sous le nom `PI_WEB_TOKEN`.

| Dans pi | Effet |
|---|---|
| `/pi-web token` | Affiche le jeton |
| `/pi-web set-token NEW` | Le change. Lancez ensuite `/pi-web restart` |

Un navigateur demande le jeton une fois et le retient pendant 30 jours. Après un changement, chaque appareil doit saisir le nouveau. C’est aussi ainsi que vous retirez l’accès à un téléphone perdu.

**Sans jeton, pi-web ne répond que sur son propre ordinateur,** sauf si vous utilisez `--insecure`. Il refuse tout ce qui arrive par Tailscale ou par un proxy, comme nginx ou Caddy.

**Votre propre proxy** doit transmettre l’adresse par laquelle il a été appelé : l’en-tête `Host`, avec le port. Sinon, pi-web peut s’ouvrir, mais il refuse le jeton que vous saisissez, les messages, les commandes `!`, les nouvelles sessions et les changements de paramètres. La liste des modèles et Git peuvent aussi échouer.

Les scripts peuvent envoyer le jeton dans un en-tête, `Authorization: Bearer TOKEN` ou `X-Pi-Token: TOKEN`. Pour la plupart des scripts, [pi-web-ctl](pi-web-ctl.md) est plus simple.
