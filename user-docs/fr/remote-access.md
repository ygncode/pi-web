# Ouvrir pi-web depuis un autre appareil

pi-web n’écoute que sur votre propre ordinateur. Pour l’ouvrir depuis un autre endroit, utilisez l’un de ces moyens :

| Moyen | Adapté pour | HTTPS | Notifications sur un téléphone |
|---|---|---|---|
| [Tailscale](#tailscale) (recommandé) | Vos propres appareils, où que vous soyez | Oui | Oui |
| [Votre réseau domestique ou de bureau](#your-local-network) | Un coup d’œil rapide depuis la pièce d’à côté | Non | Non |
| [Tunnel SSH](#ssh-tunnel) | Un serveur auquel vous accédez déjà en SSH | Non | Non |
| [Le site web piremotecontrol](#the-piremotecontrol-website) | Vos propres appareils, sans Tailscale | Oui | Oui. Sur un iPhone ou un iPad, [ajoutez d’abord le site web à l’écran d’accueil](phone.md#get-a-message-when-pi-is-done) |

> Toute personne qui peut ouvrir pi-web peut faire exécuter des commandes par pi sur cet ordinateur. Gardez le jeton secret, et ne mettez pas pi-web sur l’internet public. [En savoir plus sur la sécurité](security.md)

## Tailscale

[Tailscale](https://tailscale.com) relie vos appareils dans un réseau privé. pi-web utilise **Tailscale Serve** pour y obtenir une adresse HTTPS, que seuls les appareils de votre réseau peuvent ouvrir.

1. Installez Tailscale sur les deux appareils et connectez-vous.
2. Dans les [paramètres DNS de la console d’administration](https://login.tailscale.com/admin/dns), activez MagicDNS et HTTPS Certificates.
3. Dans pi, tapez `/pi-web restart`.
4. Tapez `/remote` pour obtenir un code à scanner, ou `/pi-web status` pour l’adresse.
5. Si l’adresse ne s’ouvre pas, lancez `tailscale serve status` dans un terminal. Le port 31415 doit y figurer. Sinon, l’une des étapes ci-dessus manque.

L’adresse ressemble à `https://your-computer.your-network.ts.net:31415`. pi-web la configure à chaque démarrage, tant que Tailscale est lancé et qu’un jeton est défini. Le programme d’installation crée un jeton pour vous.

**Sur macOS**, ouvrez l’application Tailscale, approuvez ce qu’elle demande et connectez-vous avant de redémarrer pi-web.

**Sur Linux**, `tailscale serve` peut nécessiter une autorisation. Accordez-la une fois à votre utilisateur :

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

- Sans jeton, pi-web refuse de démarrer sur une telle adresse. `--insecure` désactive cette vérification. N’importe qui dans le réseau peut alors exécuter des commandes sur votre ordinateur : ne l’utilisez donc que pour des tests. Dans ce cas, ouvrez pi-web avec l’adresse IP, le nom propre de l’ordinateur ou son nom Tailscale. Sans jeton, il refuse les autres noms, comme `mini.lan`.
- La connexion n’est pas chiffrée. Ne le faites que dans un réseau de confiance.
- Arrêtez d’abord le pi-web qui tourne en arrière-plan, avec `/pi-web stop`.

## Tunnel SSH

Si vous pouvez joindre un ordinateur en SSH, vous n’avez besoin de rien d’autre :

```bash
ssh -L 31415:127.0.0.1:31415 you@your-server
```

Tant que cette connexion est ouverte, `http://127.0.0.1:31415` sur votre ordinateur affiche le pi-web du serveur. Si vous faites tourner pi-web sur les deux, utilisez un autre premier port, par exemple `-L 31500:127.0.0.1:31415`.

## Le site web piremotecontrol

Vous pouvez utiliser cet ordinateur depuis [app.piremotecontrol.com](https://app.piremotecontrol.com), sans Tailscale et sans port ouvert. C’est pi-web qui ouvre la connexion vers le site web. Sans les étapes ci-dessous, il ne s’y connecte jamais.

**Il vous faut un compte sur le site web. Pour le moment, on ne peut en obtenir un que sur invitation.**

> **Toute personne qui peut utiliser votre compte sur ce site peut utiliser le chat, les commandes shell, les planifications et les fichiers sur cet ordinateur, avec vos droits.** Ce n’est pas un bac à sable. Elle peut aussi [lancer une mise à jour de pi-web](#update-pi-web-from-the-website) ici.
>
> **Le site web peut lire ce qui passe par lui :** les chats, les réponses, les fichiers et la sortie des commandes. Il indique qu’il n’en conserve rien, mais pi-web ne peut pas le vérifier. Ne connectez un ordinateur que si vous faites confiance au site web. [Ce qu’il conserve](https://app.piremotecontrol.com/privacy)

1. Sur le site web, ouvrez **Paramètres → Machines** et ajoutez une machine.
2. Lancez la commande qu’il affiche dans un terminal sur cet ordinateur.

Le site web peut aussi [modifier des fichiers](#change-files-through-the-website), [ouvrir un terminal](#open-a-terminal-through-the-website) et [mettre à jour pi-web](#update-pi-web-from-the-website) sur cet ordinateur. Il n’a pas d’aperçus.

Ces commandes indiquent quel site web peut utiliser cet ordinateur, et mettent fin à la connexion :

```bash
~/.pi/agent/bin/pi-web remote status
~/.pi/agent/bin/pi-web remote disconnect
```

Si votre pi-web se trouve dans `/usr/local/bin`, là où le [script d’installation](install.md#install-without-the-pi-package) le plaçait avant janvier 2027, écrivez `pi-web` au lieu de `~/.pi/agent/bin/pi-web`.

`disconnect` indique la clé qu’il a supprimée. S’il ne trouve aucune clé, ou trouve les clés de plusieurs pi-web, il ne supprime rien et le signale. Ajoutez alors `--agent-dir` et le dossier de l’agent du pi-web voulu, par exemple `--agent-dir ~/.pi/agent`.

Après la déconnexion, retirez aussi la machine sur le site web. Les terminaux ouverts par le site web se ferment, mais les réponses, les commandes du chat et les planifications continuent. Arrêtez-les dans pi-web.

Sous Windows, personne n’a encore essayé.

### Modifier des fichiers depuis le site web

Dans l’onglet **Fichiers** d’une session, vous pouvez modifier et enregistrer des fichiers texte, créer des fichiers et des dossiers, les renommer, et supprimer un fichier ou un dossier vide à la fois. **Tout cela se passe sur votre ordinateur. La suppression demande une confirmation et elle est définitive.** Le site web vous le dit une fois dans chaque navigateur avant de proposer l’une de ces actions.

Il faut beta.59 ou une version plus récente sur cet ordinateur. Avec un pi-web plus ancien, le site web affiche les fichiers, mais ni **Modifier** ni **Gérer**, et n’explique pas pourquoi.

**Pour désactiver cette fonction sur un ordinateur,** ouvrez pi-web sur cet ordinateur lui-même, et non le site web. Désactivez **Autoriser la modification dans Fichiers** dans **Paramètres → Autres options de la machine**. Cela désactive aussi les modifications dans l’onglet Fichiers à cet endroit. Le site web indique si la fonction est activée, mais ne peut pas changer ce réglage.

> **Cet interrupteur n’évite que les accidents.** Toute personne qui peut utiliser votre compte peut toujours faire modifier des fichiers par pi via le chat.

- Les fichiers qui contiennent habituellement des clés, comme `.env`, le dossier `.git` et les fichiers de connexion de pi et de pi-web, ne peuvent pas être ouverts ni modifiés dans Fichiers.
- Si le fichier a changé entre-temps sur l’ordinateur, on vous demande confirmation avant que votre texte le remplace.
- Si la connexion est coupée pendant l’enregistrement, la page indique que l’enregistrement n’a pas pu être confirmé. Votre texte reste en brouillon dans cet onglet du navigateur. Si aucune réponse n’arrive après la création, le renommage ou la suppression d’un élément, la page recharge le dossier une fois. Si cela échoue aussi, actualisez la liste quand la connexion est rétablie.

### Ouvrir un terminal depuis le site web

**Le terminal est activé par défaut pour chaque ordinateur connecté, même pour ceux que vous avez connectés avant cette mise à jour.** Il ouvre un shell dans le dossier de la session avec les droits de votre utilisateur. Pi ne le journalise pas et ne lui applique pas ses limites. Tout ce que vous y tapez, mots de passe compris, passe par le site web.

Le site web vous avertit la première fois qu’un terminal devient disponible pour un ordinateur dans ce navigateur. Sa commande indique l’emplacement habituel du package pi sur macOS et Linux, `~/.pi/agent/bin/pi-web`, et non le chemin sur votre ordinateur.

Après la mise à jour, lancez `pi-web remote terminal off` sur l’ordinateur connecté, avec le chemin complet du programme mis à jour. Une copie plus ancienne peut passer avant dans votre PATH. Quand pi-web se connecte avec le terminal activé, son journal sur cet ordinateur affiche la commande exacte. `remote connect` l’affiche aussi avant de se connecter. Cette commande n’est pas disponible dans beta.52 ni beta.53.

Les terminaux du site web qui sont ouverts se ferment en quelques secondes, même si pi-web ne peut pas joindre le site web. Ce choix reste désactivé après une mise à jour ou si vous reconnectez l’ordinateur avec le même dossier de l’agent. Il ne désactive pas les terminaux de votre propre pi-web. Désactiver **Paramètres → Terminal** dans ce pi-web désactive aussi les terminaux du site web tant que ce réglage est désactivé.

Désactiver les terminaux du site web n’empêche pas une personne ayant accès à votre compte d’exécuter des commandes via le chat. Les ordinateurs que vous n’avez pas connectés ne sont pas concernés.

### Mettre à jour pi-web depuis le site web

**Paramètres → Machines** sur le site web indique quand un ordinateur connecté peut recevoir un pi-web plus récent, et propose un bouton pour le mettre à jour.

**Toute personne connectée à votre compte peut lancer une mise à jour de chaque ordinateur connecté,** y compris de ceux que vous avez connectés auparavant. Aucun réglage ne permet de désactiver cela. Si vous n’en voulez pas, [déconnectez l’ordinateur](#disconnect-a-computer).

**Une mise à jour redémarre pi-web.** Cela peut arrêter les réponses en cours et fermer tous les terminaux ouverts, y compris ceux que vous avez ouverts dans votre propre pi-web. Les programmes que pi a lancés en arrière-plan, comme un serveur de développement ou un long build, peuvent aussi s’arrêter. La page vous en avertit. Si l’ordinateur a beta.60 ou une version plus récente, **Mettre à jour quand tout est terminé** attend aussi les tâches en arrière-plan qui doivent réveiller pi quand elles se terminent. pi-web ne connaît que celles qu’une extension de pi signale, et seulement tant que pi reste ouvert pour elles, au maximum deux heures après sa dernière réponse. Il n’attend pas les autres programmes. [Sous Linux, les sessions et les terminaux peuvent continuer](install.md#on-linux-sessions-go-on-while-pi-web-restarts) pendant une mise à jour.

Le site web peut seulement demander une mise à jour. Il ne peut choisir ni la version ni la source. Votre ordinateur récupère lui-même notre dernière version publiée, et vérifie qu’elle a été construite par le processus de publication de pi-web. Si cette vérification échoue ou ne peut pas être faite, rien n’est installé. Cela ne limite pas quelqu’un qui dispose de votre compte : il peut de toute façon y exécuter des commandes via le chat.

Cela fonctionne à partir de beta.58. Mettez d’abord à jour un pi-web plus ancien sur l’ordinateur lui-même : [de la manière habituelle](install.md#update), ou [avec cette commande](#the-first-update-by-hand) si vous l’avez installé avec celle du site web.

1. Sur le site web, ouvrez **Paramètres → Machines**. La première fois dans chaque navigateur, lisez l’avis et confirmez-le. Avant cela, il n’y a pas de bouton.
2. Choisissez **Mettre à jour** à côté d’un ordinateur, ou **Tout mettre à jour**.
3. Si des réponses sont en cours ou des terminaux ouverts sur cet ordinateur, la page les nomme. Choisissez ce qu’ils deviennent :
   - **Mettre à jour quand tout est terminé** est sélectionné au départ. La mise à jour attend que plus rien ne tourne, pendant 24 heures au maximum. **Ne pas mettre à jour** met fin à l’attente. Un redémarrage de pi-web aussi, tout comme une mise à jour que vous lancez sur l’ordinateur lui-même.
   - **Tout arrêter et mettre à jour maintenant** les arrête.

Seul ce que pi-web fait tourner compte. Un pi lancé dans son propre terminal continue, et la mise à jour ne l’attend pas.

**Tout mettre à jour** apparaît quand plusieurs ordinateurs ont une mise à jour. Il les met à jour l’un après l’autre. Si l’un échoue, ou si vous fermez la page, les autres ne sont pas mis à jour.

**Si la nouvelle version ne démarre pas,** l’ordinateur revient de lui-même à l’ancienne après environ deux minutes, et la page le signale. Le site web ne peut plus y lancer cette version. Attendez la prochaine version, ou faites la mise à jour sur l’ordinateur lui-même.

- Une version qui démarre puis s’arrête plus tard n’est pas annulée.
- Si l’ordinateur s’éteint juste après le redémarrage et que la nouvelle version ne démarre pas, rien ne l’annule. [Réinstallez pi-web](install.md) sur cet ordinateur.
- Si le retour en arrière échoue, pi-web reste arrêté, et le site web affiche seulement l’ordinateur comme hors ligne.
- Personne n’a encore essayé une mise à jour avec ce bouton sur un Mac.

**Mettre à jour automatiquement,** dans les options de chaque ordinateur sous **Paramètres → Machines** (la flèche à droite), permet à cet ordinateur de se mettre à jour tout seul la nuit. Sur un ordinateur avec beta.64 ou une version plus récente, l’option est activée sauf si vous la désactivez. Un avis l’annonce, sur le site web ou dans pi-web sur cet ordinateur, au moins 24 heures avant la première mise à jour. Avec beta.63, elle est désactivée tant que vous ne l’activez pas. [Le moment de la mise à jour, et ce qu’il indique ensuite](install.md#update-automatically), sont les mêmes que dans pi-web. Nous ne pouvons pas changer ce réglage à votre place, et l’historique de votre compte montre chaque changement demandé depuis le site. Si vous déconnectez un ordinateur, le réglage reste tel quel : désactivez-le d’abord, ou bien dans pi-web sur cet ordinateur. Un pi-web plus ancien n’a pas ce réglage.

**Le site web ne peut pas mettre à jour les cas suivants :**

| pi-web | Que faire |
|---|---|
| Sous Windows, ou avec votre propre `npmCommand` dans les paramètres de pi | Lancez `/pi-web update` dans pi sur cet ordinateur |
| Installé avec le [script, sans le package pi](install.md#install-without-the-pi-package) | Relancez le script sur cet ordinateur. `/pi-web update` ne modifie pas ce programme |
| Dans un autre dossier de l’agent (`PI_CODING_AGENT_DIR`) | Mettez-le à jour [avec la commande prévue pour cela](#the-first-update-by-hand) |
| npm a reçu l’ordre de ne pas exécuter le programme d’installation de pi-web (`allowScripts`) | Lancez `/pi-web update` dans pi sur cet ordinateur, puis `/pi-web install` |
| Non lancé par un service, par exemple démarré à la main | Mettez-le à jour sur l’ordinateur lui-même |
| Bloqué sur une version dans les paramètres de pi | Lancez une fois `/pi-web update` dans pi sur cet ordinateur. Ensuite, cela fonctionne depuis le site web |

Le site web peut essayer au maximum trois fois par heure sur chaque ordinateur. Les essais qui échouent comptent aussi.

#### La première mise à jour à la main

La manière de mettre à jour dépend de la façon dont pi-web a été installé sur cet ordinateur :

- **Avec le [script d’installation](install.md#install-without-the-pi-package), sans le package pi :** relancez le script, dans le terminal de l’ordinateur lui-même ou via ssh. Le reste de cette partie ne vous concerne pas.
- **Avec le package pi :** mettez-le à jour [de la manière habituelle](install.md#update).
- **Avec la commande d’installation du site web :** lisez la suite.

Les anciennes versions de la commande d’installation n’installaient que le programme, sans le package pi. Il se peut donc que pi ne connaisse pas `/pi-web update` sur cet ordinateur. La commande actuelle ajoute le package. Attendez qu’aucune réponse ne soit en cours et qu’aucun terminal ne soit ouvert : cette mise à jour les arrête sans demander. Lancez ensuite ceci sur l’ordinateur :

```bash
pi install npm:@ygncode/pi-web@beta
~/.pi/agent/bin/pi-web -version
```

- **Utilisez le terminal de l’ordinateur lui-même ou ssh,** pas un terminal ni une session de pi-web. La mise à jour s’y arrêterait elle-même à mi-chemin. Si cela s’est produit, relancez la commande dans un terminal normal.
- **Si la deuxième ligne affiche encore l’ancienne version,** npm 12 n’a pas exécuté le programme d’installation. Démarrez pi dans un terminal et tapez `/pi-web install`.
- **À partir de beta.55,** vous pouvez utiliser à la place le bouton de mise à jour dans le pi-web de cet ordinateur. Avec une version plus ancienne, pi-web peut rester arrêté après ce bouton. Sous Linux, `systemctl --user start pi-remote-control.service` le redémarre.
- **Si vous avez lancé la commande d’installation avec `PI_CODING_AGENT_DIR`,** le programme se trouve dans le dossier `bin` de ce dossier. Utilisez plutôt les commandes suivantes, avec le chemin de ce dossier, sinon vous obtenez un second pi-web :

```bash
export PI_CODING_AGENT_DIR=/path/to/that/folder
export PI_WEB_INSTALL_DIR="$PI_CODING_AGENT_DIR/bin"
pi install npm:@ygncode/pi-web@beta
"$PI_CODING_AGENT_DIR/bin/pi-web" -version
```

Si l’ancienne version s’affiche toujours, démarrez pi dans le même terminal et tapez `/pi-web install`. Sans `PI_WEB_INSTALL_DIR`, il ne trouve rien à installer.

Personne n’a encore essayé cette première mise à jour sur un Mac.

### Déconnecter un ordinateur

Retirez la machine dans **Paramètres → Machines** sur le site web. Ou lancez ceci sur l’ordinateur, puis retirez-la sur le site web :

```bash
~/.pi/agent/bin/pi-web remote disconnect
```

Si votre pi-web se trouve dans `/usr/local/bin`, écrivez `pi-web` au lieu de `~/.pi/agent/bin/pi-web`.

La déconnexion annule aussi, en quelques secondes, une mise à jour encore en attente. Si vous retirez la machine sur le site web pendant qu’elle est hors ligne, cela ne se produit qu’à sa prochaine connexion. Une mise à jour déjà commencée continue. [En savoir plus sur cette commande](#the-piremotecontrol-website)

## Le jeton d’accès

Le jeton se trouve dans `~/.config/pi-web/env` sous le nom `PI_WEB_TOKEN`.

| Dans pi | Ce que cela fait |
|---|---|
| `/pi-web token` | Affiche le jeton |
| `/pi-web set-token NEW` | Le change. Lancez ensuite `/pi-web restart` |

Un navigateur demande le jeton une fois et le retient pendant 30 jours. Après un changement, chaque appareil doit saisir le nouveau. C’est aussi ainsi que vous bloquez l’accès à pi-web depuis un téléphone perdu.

**Sans jeton, pi-web ne répond que sur son propre ordinateur,** sauf si vous utilisez `--insecure`. Il refuse tout ce qui passe par Tailscale ou par un proxy, comme nginx ou Caddy.

**Votre propre proxy** doit transmettre l’adresse par laquelle il a été appelé : l’en-tête `Host`, avec le port. Sinon, pi-web peut s’ouvrir, mais il refuse le jeton que vous saisissez, les messages, les commandes `!`, les nouvelles sessions et les changements de paramètres. La liste des modèles et git peuvent aussi échouer.

Les scripts peuvent envoyer le jeton dans un en-tête, `Authorization: Bearer TOKEN` ou `X-Pi-Token: TOKEN`. Pour la plupart des scripts, [pi-web-ctl](pi-web-ctl.md) est plus simple.
