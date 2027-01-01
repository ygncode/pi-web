# Ouvrir pi-web depuis un autre appareil

pi-web n’écoute que sur votre propre ordinateur. Pour l’ouvrir depuis un autre endroit, utilisez l’une de ces méthodes :

| Méthode | Adaptée à | HTTPS | Notifications sur un téléphone |
|---|---|---|---|
| [Tailscale](#tailscale) (recommandé) | Vos propres appareils, où que vous soyez | Oui | Oui |
| [Le réseau de votre domicile ou de votre bureau](#your-local-network) | Un coup d’œil rapide depuis la pièce d’à côté | Non | Non |
| [Tunnel SSH](#ssh-tunnel) | Un serveur auquel vous accédez déjà par SSH | Non | Non |
| [Le site piremotecontrol](#the-piremotecontrol-website) | Vos propres appareils, sans Tailscale | Oui | Oui. Sur un iPhone ou un iPad, [ajoutez d’abord le site à l’écran d’accueil](phone.md#get-a-message-when-pi-is-done) |

> Toute personne qui peut ouvrir pi-web peut faire exécuter des commandes par pi sur cet ordinateur. Gardez le jeton secret et n’exposez pas pi-web sur l’internet public. [En savoir plus sur la sécurité](security.md)

## Tailscale

[Tailscale](https://tailscale.com) relie vos appareils dans un réseau privé. pi-web utilise **Tailscale Serve** pour y obtenir une adresse HTTPS, que seuls les appareils de votre réseau peuvent ouvrir.

1. Installez Tailscale sur les deux appareils et connectez-vous.
2. Dans les [paramètres DNS de la console d’administration](https://login.tailscale.com/admin/dns), activez MagicDNS et HTTPS Certificates.
3. Dans pi, tapez `/pi-web restart`.
4. Tapez `/remote` pour obtenir un code à scanner, ou `/pi-web status` pour obtenir l’adresse.
5. Si l’adresse ne s’ouvre pas, exécutez `tailscale serve status` dans un terminal. Le port 31415 doit y figurer. Sinon, l’une des étapes ci-dessus n’a pas été faite.

L’adresse ressemble à `https://your-computer.your-network.ts.net:31415`. pi-web la configure à chaque démarrage, à condition que Tailscale soit lancé et qu’un jeton soit défini. Le programme d’installation crée un jeton pour vous.

**Sur macOS**, ouvrez l’application Tailscale, acceptez ce qu’elle demande et connectez-vous avant de redémarrer pi-web.

**Sur Linux**, `tailscale serve` peut nécessiter une autorisation. Accordez-la une fois à votre utilisateur :

```bash
sudo tailscale set --operator=$USER
```

**L’adresse reste dans Tailscale quand pi-web s’arrête.** Pour la supprimer, exécutez `tailscale serve --https=31415 off`. pi-web l’ajoute de nouveau au prochain démarrage avec un jeton.

**Le port est déjà pris ?** Si Tailscale sert déjà autre chose sur le port 31415, pi-web n’y touche pas et le signale dans son journal. [Changez le port de pi-web](configuration.md#change-the-port).

## Votre réseau local

Démarrez pi-web sur l’adresse de votre ordinateur dans le réseau, avec un jeton :

```bash
TOKEN=$(openssl rand -hex 16); echo "Token: $TOKEN"
PI_WEB_TOKEN=$TOKEN ~/.pi/agent/bin/pi-web --host 192.168.1.50
```

Ouvrez ensuite `http://192.168.1.50:31415` sur l’autre appareil et saisissez le jeton.

- Sans jeton, pi-web refuse de démarrer sur une telle adresse. `--insecure` désactive cette vérification. Toute personne présente sur le réseau peut alors exécuter des commandes sur votre ordinateur : ne l’utilisez donc que pour des tests. Dans ce cas, ouvrez pi-web avec l’adresse IP, le nom propre de l’ordinateur ou son nom Tailscale. Sans jeton, pi-web refuse les autres noms, comme `mini.lan`.
- La connexion n’est pas chiffrée. Ne faites cela que dans un réseau auquel vous faites confiance.
- Arrêtez d’abord le pi-web qui tourne en arrière-plan, avec `/pi-web stop`.

## Tunnel SSH

Si vous pouvez accéder à un ordinateur par SSH, vous n’avez besoin de rien d’autre :

```bash
ssh -L 31415:127.0.0.1:31415 you@your-server
```

Tant que cette connexion est ouverte, `http://127.0.0.1:31415` sur votre ordinateur affiche le pi-web du serveur. Si pi-web tourne sur les deux, utilisez un autre premier port, par exemple `-L 31500:127.0.0.1:31415`.

## Le site piremotecontrol

Vous pouvez utiliser cet ordinateur depuis [app.piremotecontrol.com](https://app.piremotecontrol.com), sans Tailscale et sans port ouvert. C’est pi-web lui-même qui ouvre la connexion au site. Sans les étapes ci-dessous, il ne s’y connecte jamais.

**Il vous faut un compte sur le site. Pour le moment, on ne peut en obtenir un que sur invitation.**

> **Toute personne qui peut utiliser votre compte sur ce site peut utiliser le chat, les commandes shell, les planifications et les fichiers de cet ordinateur, avec vos droits.** Ce n’est pas un bac à sable. Elle peut aussi [lancer une mise à jour de pi-web](#update-pi-web-from-the-website) ici.
>
> **Le site peut lire ce qui passe par lui :** les chats, les réponses, les fichiers et la sortie des commandes. Il affirme ne rien en conserver, mais pi-web ne peut pas le vérifier. Ne connectez un ordinateur que si vous faites confiance au site. [Ce qu’il conserve](https://app.piremotecontrol.com/privacy)

1. Sur le site, ouvrez **Paramètres → Machines** et ajoutez une machine.
2. Exécutez la commande affichée dans un terminal sur cet ordinateur.

Le site peut aussi [modifier des fichiers](#change-files-through-the-website), [ouvrir un terminal](#open-a-terminal-through-the-website) et [mettre à jour pi-web](#update-pi-web-from-the-website) sur cet ordinateur. Il ne propose pas d’aperçus.

Ces commandes indiquent quel site peut utiliser cet ordinateur et mettent fin à la connexion :

```bash
~/.pi/agent/bin/pi-web remote status
~/.pi/agent/bin/pi-web remote disconnect
```

Si vous avez installé pi-web sur macOS ou Linux [sans le paquet pi](install.md#install-without-the-pi-package), écrivez `pi-web` au lieu de `~/.pi/agent/bin/pi-web`.

`disconnect` indique le nom de la clé supprimée. S’il ne trouve aucune clé, ou s’il trouve les clés de plusieurs pi-web, il ne supprime rien et le signale. Ajoutez alors `--agent-dir` et le dossier d’agent du pi-web concerné, par exemple `--agent-dir ~/.pi/agent`.

Après la déconnexion, retirez aussi la machine sur le site. Les terminaux ouverts depuis le site se ferment, mais les réponses, les commandes de chat et les planifications continuent. Arrêtez-les dans pi-web.

Sur Windows, personne n’a encore essayé.

### Modifier des fichiers depuis le site

Dans l’onglet **Fichiers** d’une session, vous pouvez modifier et enregistrer des fichiers texte, créer des fichiers et des dossiers, les renommer, et supprimer un fichier ou un dossier vide à la fois. **Tout cela se passe sur votre ordinateur. Une confirmation est demandée avant toute suppression, et la suppression est définitive.** Le site vous en informe une fois dans chaque navigateur avant de proposer ces actions.

Il faut la version beta.59 ou une version plus récente sur cet ordinateur. Avec un pi-web plus ancien, le site affiche les fichiers, mais ni **Modifier** ni **Gérer**, et n’explique pas pourquoi.

**Pour désactiver cette fonction sur un ordinateur,** ouvrez pi-web sur cet ordinateur même, pas sur le site. Désactivez **Autoriser la modification dans Fichiers** dans **Paramètres → Autres options de la machine**. Cela désactive aussi les modifications dans l’onglet Fichiers sur cet ordinateur. Le site indique si l’option est activée, mais ne peut pas la changer.

> **Cette option évite seulement les accidents.** Toute personne qui peut utiliser votre compte peut toujours faire modifier des fichiers par pi dans le chat.

- Les fichiers qui contiennent généralement des clés, comme `.env`, le dossier `.git` et les fichiers de connexion de pi et de pi-web ne peuvent être ni ouverts ni modifiés dans Fichiers.
- Si le fichier a changé entre-temps sur l’ordinateur, une confirmation vous est demandée avant que votre texte le remplace.
- Si la connexion est coupée pendant l’enregistrement, la page indique que l’enregistrement n’a pas pu être confirmé. Votre texte reste à l’état de brouillon dans cet onglet du navigateur. Si aucune réponse n’arrive après une création, un renommage ou une suppression, la page recharge le dossier une fois. Si cela échoue aussi, actualisez la liste une fois la connexion rétablie.

### Ouvrir un terminal depuis le site

**Le terminal est activé par défaut pour chaque ordinateur connecté, même si vous l’avez connecté avant cette mise à jour.** Il ouvre un shell dans le dossier de la session, avec les droits de votre utilisateur. Pi ne le journalise pas et n’y applique pas ses limites. Tout ce que vous y tapez, y compris les mots de passe, passe par le site.

Le site vous avertit la première fois qu’un terminal devient disponible pour un ordinateur dans ce navigateur. La commande qu’il affiche utilise l’emplacement habituel du paquet pi sur macOS et Linux, `~/.pi/agent/bin/pi-web`, et non le chemin réel sur votre ordinateur.

Après la mise à jour, exécutez `pi-web remote terminal off` sur l’ordinateur connecté, avec le chemin complet du programme mis à jour. Une copie plus ancienne peut se trouver avant lui dans votre PATH. Quand pi-web se connecte avec le terminal activé, son journal sur cet ordinateur affiche la commande exacte. `remote connect` l’affiche aussi avant la connexion. Cette commande n’est pas disponible dans les versions beta.52 et beta.53.

Les terminaux ouverts depuis le site se ferment en quelques secondes, même si pi-web ne peut pas joindre le site. Ce choix reste désactivé après une mise à jour ou si vous vous reconnectez avec le même dossier d’agent. Il ne désactive pas les terminaux dans votre propre pi-web. Désactiver **Paramètres → Terminal** dans ce pi-web désactive aussi les terminaux du site tant que l’option est désactivée.

Désactiver les terminaux du site n’empêche pas une personne ayant accès à votre compte d’exécuter des commandes dans le chat. Les ordinateurs que vous n’avez pas connectés ne sont pas concernés.

### Mettre à jour pi-web depuis le site

Sur le site, **Paramètres → Machines** indique quand un ordinateur connecté peut recevoir un pi-web plus récent et propose un bouton pour le mettre à jour.

**Toute personne connectée à votre compte peut lancer une mise à jour de chaque ordinateur connecté,** y compris d’un ordinateur connecté auparavant. Aucun réglage ne permet de désactiver cela. Si vous ne le voulez pas, [déconnectez l’ordinateur](#disconnect-a-computer).

**Une mise à jour redémarre pi-web.** Cela peut interrompre les réponses en cours et fermer tous les terminaux ouverts, y compris ceux que vous avez ouverts dans votre propre pi-web. Les programmes que pi a lancés en arrière-plan, comme un serveur de développement ou une longue compilation, peuvent aussi s’arrêter. La page vous en avertit. Si l’ordinateur a la version beta.60 ou une version plus récente, **Mettre à jour quand tout est terminé** attend aussi les tâches d’arrière-plan qui doivent réveiller pi quand elles se terminent. pi-web ne connaît que celles qu’une extension de pi lui signale, et seulement tant que pi reste ouvert pour elles, au plus deux heures après sa dernière réponse. Il n’attend pas les autres programmes.

Le site peut seulement demander une mise à jour. Il ne peut choisir ni la version ni la source. Votre ordinateur récupère lui-même notre dernière version publiée et vérifie qu’elle a été construite par le processus de publication de pi-web. Si cette vérification échoue ou ne peut pas être faite, rien n’est installé. Cela ne limite pas une personne qui a accès à votre compte : elle peut de toute façon y exécuter des commandes dans le chat.

Cela fonctionne à partir de beta.58. Mettez d’abord à jour un pi-web plus ancien sur l’ordinateur même : [de la manière habituelle](install.md#update), ou [avec cette commande](#the-first-update-by-hand) si vous l’avez installé avec celle du site.

1. Sur le site, ouvrez **Paramètres → Machines**. La première fois dans chaque navigateur, lisez l’avertissement et confirmez-le. Avant cela, il n’y a pas de bouton.
2. Choisissez **Mettre à jour** à côté d’un ordinateur, ou **Tout mettre à jour**.
3. Si des réponses sont en cours ou si des terminaux y sont ouverts, la page les indique. Choisissez ce qu’il faut en faire :
   - **Mettre à jour quand tout est terminé** est sélectionné au départ. La mise à jour attend que plus rien ne tourne, pendant 24 heures au maximum. **Ne pas mettre à jour** met fin à l’attente. Un redémarrage de pi-web, ou une mise à jour lancée sur l’ordinateur même, y met fin aussi.
   - **Tout arrêter et mettre à jour maintenant** y met fin immédiatement.

Seul compte ce que pi-web exécute. Un pi lancé dans son propre terminal continue, et la mise à jour ne l’attend pas.

**Tout mettre à jour** apparaît quand une mise à jour est disponible pour plusieurs ordinateurs. Ils sont mis à jour l’un après l’autre. Si une mise à jour échoue, ou si vous fermez la page, les ordinateurs restants ne sont pas mis à jour.

**Si la nouvelle version ne démarre pas,** l’ordinateur revient de lui-même à l’ancienne après environ deux minutes, et la page l’indique. Le site ne peut plus relancer l’installation de cette version sur cet ordinateur. Attendez la version suivante, ou faites la mise à jour sur l’ordinateur même.

- Si une version démarre puis s’arrête plus tard, il n’y a pas de retour à l’ancienne.
- Si l’ordinateur s’éteint juste après le redémarrage et que la nouvelle version ne démarre pas, rien ne rétablit l’ancienne. [Réinstallez pi-web](install.md) sur cet ordinateur.
- Si le retour à l’ancienne version échoue, pi-web reste arrêté, et le site indique seulement que l’ordinateur est hors ligne.
- Personne n’a encore essayé une mise à jour avec ce bouton sur un Mac.

**Update automatically,** dans les options de chaque ordinateur sous **Paramètres → Machines** (la flèche à droite), permet à cet ordinateur de se mettre à jour lui-même la nuit. L’option est désactivée tant que vous ne l’activez pas. [Le moment de la mise à jour et ce qui est affiché ensuite](install.md#update-automatically) sont les mêmes que dans pi-web lui-même. Nous ne pouvons pas l’activer à votre place, et l’historique de votre compte montre chaque changement demandé ici. Si vous déconnectez un ordinateur, l’option reste dans son état actuel : désactivez-la avant, ou dans pi-web sur cet ordinateur. Un pi-web plus ancien n’a pas cette option.

**Le site ne peut pas mettre à jour les installations suivantes :**

| pi-web | Que faire |
|---|---|
| Sur Windows, ou avec votre propre `npmCommand` dans les paramètres de pi | Exécutez `/pi-web update` dans pi sur cet ordinateur |
| Installé avec le [script, sans le paquet pi](install.md#install-without-the-pi-package) | Exécutez de nouveau le script sur cet ordinateur. `/pi-web update` ne modifie pas ce programme |
| Dans un autre dossier d’agent (`PI_CODING_AGENT_DIR`) | Mettez-le à jour [avec la commande prévue pour cela](#the-first-update-by-hand) |
| npm a reçu l’instruction de ne pas exécuter le programme d’installation de pi-web (`allowScripts`) | Exécutez `/pi-web update` dans pi sur cet ordinateur, puis `/pi-web install` |
| Non lancé par un service, par exemple démarré à la main | Mettez-le à jour sur l’ordinateur même |
| Maintenu à une version fixe dans les paramètres de pi | Exécutez une fois `/pi-web update` dans pi sur cet ordinateur. Ensuite, la mise à jour fonctionne depuis le site |

Le site peut faire au maximum trois tentatives par heure sur chaque ordinateur. Les tentatives qui échouent comptent aussi.

#### La première mise à jour à la main

La méthode dépend de la façon dont pi-web a été installé sur cet ordinateur :

- **Avec le [script d’installation](install.md#install-without-the-pi-package), sans le paquet pi :** exécutez de nouveau le script, dans le terminal de l’ordinateur ou par ssh. Le reste de cette partie ne vous concerne pas.
- **Avec le paquet pi :** mettez-le à jour [de la manière habituelle](install.md#update).
- **Avec la commande d’installation du site :** lisez la suite.

La commande d’installation n’installe que le programme, sans le paquet pi. Il est donc possible que pi ne connaisse pas `/pi-web update` sur cet ordinateur. Attendez qu’aucune réponse ne soit en cours et qu’aucun terminal ne soit ouvert : cette mise à jour les arrête sans demander. Exécutez ensuite ceci sur l’ordinateur :

```bash
pi install npm:@ygncode/pi-web@beta
~/.pi/agent/bin/pi-web -version
```

- **Utilisez le terminal de l’ordinateur ou ssh,** pas un terminal ni une session de pi-web. La mise à jour s’y interromprait elle-même à mi-chemin. Si cela s’est produit, exécutez de nouveau la commande dans un terminal normal.
- **Si la deuxième ligne affiche toujours l’ancienne version,** npm 12 n’a pas exécuté le programme d’installation. Démarrez pi dans un terminal et tapez `/pi-web install`.
- **À partir de beta.55,** vous pouvez utiliser à la place le bouton de mise à jour dans le pi-web de cet ordinateur. Avec une version plus ancienne, pi-web peut rester arrêté après l’utilisation de ce bouton. Sur Linux, `systemctl --user start pi-remote-control.service` le redémarre.
- **Si vous avez exécuté la commande d’installation avec `PI_CODING_AGENT_DIR`,** le programme se trouve dans le sous-dossier `bin` de ce dossier. Utilisez plutôt les commandes suivantes, avec le chemin de ce dossier, sinon vous obtiendrez un deuxième pi-web :

```bash
export PI_CODING_AGENT_DIR=/path/to/that/folder
export PI_WEB_INSTALL_DIR="$PI_CODING_AGENT_DIR/bin"
pi install npm:@ygncode/pi-web@beta
"$PI_CODING_AGENT_DIR/bin/pi-web" -version
```

Si l’ancienne version s’affiche toujours, démarrez pi dans le même terminal et tapez `/pi-web install`. Sans `PI_WEB_INSTALL_DIR`, il ne trouve rien à installer.

Personne n’a encore essayé cette première mise à jour sur un Mac.

### Déconnecter un ordinateur

Retirez la machine dans **Paramètres → Machines** sur le site. Ou exécutez ceci sur l’ordinateur, puis retirez la machine sur le site :

```bash
~/.pi/agent/bin/pi-web remote disconnect
```

Si vous avez installé pi-web avec le script, écrivez `pi-web` au lieu de `~/.pi/agent/bin/pi-web`.

La déconnexion annule aussi, en quelques secondes, une mise à jour encore en attente. Si vous retirez la machine sur le site alors qu’elle est hors ligne, cela ne se produit que lorsqu’elle se reconnecte. Une mise à jour déjà commencée se poursuit. [En savoir plus sur cette commande](#the-piremotecontrol-website)

## Le jeton d’accès

Le jeton se trouve dans `~/.config/pi-web/env`, sous le nom `PI_WEB_TOKEN`.

| Dans pi | Effet |
|---|---|
| `/pi-web token` | Affiche le jeton |
| `/pi-web set-token NEW` | Le change. Exécutez ensuite `/pi-web restart` |

Un navigateur demande le jeton une fois et le retient pendant 30 jours. Si vous le changez, il faut saisir le nouveau sur chaque appareil. C’est aussi ainsi que vous empêchez un téléphone perdu d’ouvrir pi-web.

**Sans jeton, pi-web ne répond que sur son propre ordinateur,** sauf si vous utilisez `--insecure`. Il refuse tout ce qui arrive par Tailscale ou par un proxy, comme nginx ou Caddy.

**Votre propre proxy** doit transmettre l’adresse par laquelle il a été appelé : l’en-tête `Host`, avec le port. Sinon, pi-web s’ouvre peut-être, mais il refuse le jeton que vous saisissez, les messages, les commandes `!`, les nouvelles sessions et les changements de paramètres. La liste des modèles et git peuvent aussi ne pas fonctionner.

Les scripts peuvent envoyer le jeton dans un en-tête, `Authorization: Bearer TOKEN` ou `X-Pi-Token: TOKEN`. Pour la plupart des scripts, [pi-web-ctl](pi-web-ctl.md) est plus simple.
