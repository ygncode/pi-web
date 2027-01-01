# Peut-on utiliser pi-web sans risque ?

pi-web tourne sur votre ordinateur et, par défaut, ne peut être ouvert que depuis celui-ci. Le risque vient de ce qu’il contrôle : **toute personne qui peut ouvrir votre pi-web peut demander à pi d’exécuter des commandes et de lire des fichiers avec vos droits.** Traitez son adresse et son jeton comme une clé SSH.

## Qui peut l’ouvrir

- pi-web écoute sur `127.0.0.1`, que seuls les programmes du même ordinateur peuvent joindre.
- Avec Tailscale et un jeton, les appareils de votre réseau Tailscale peuvent aussi l’ouvrir, en HTTPS. Sans jeton, pi-web n’y publie pas d’adresse. Si Tailscale a gardé l’adresse d’un démarrage précédent, pi-web refuse tous ceux qui arrivent par là.
- Derrière votre propre proxy, pi-web exige un jeton.
- Sur toute autre adresse, il refuse de démarrer sans jeton, sauf si vous le forcez avec `--insecure`.

Le jeton est le seul verrou. Il n’y a pas d’utilisateurs distincts : toute personne qui a le jeton voit toutes les sessions et peut tout faire. Partager un pi-web, c’est partager l’ordinateur.

Sans jeton, tout utilisateur du même ordinateur peut ouvrir pi-web et exécuter des commandes en votre nom. Le programme d’installation définit un jeton. Si vous l’avez supprimé et que d’autres personnes utilisent l’ordinateur, définissez-en un nouveau.

## Le terminal et les commandes

Le [terminal](browser-terminal.md) est activé par défaut, et [`!` dans la zone de message](chat.md#run-a-command-yourself) exécute une commande. Aucun des deux ne donne accès à quelqu’un qui ne l’avait pas déjà : toute personne qui peut ouvrir votre pi-web pouvait déjà demander à pi d’exécuter quelque chose. Il y a toutefois des différences :

- **Les limites que vous configurez dans pi ne s’appliquent pas au terminal,** par exemple une extension qui bloque certaines commandes. Pour `!`, une extension doit vérifier les commandes que vous tapez vous-même, et pas seulement les outils de pi.
- **Aucune session n’enregistre ce qui se passe dans le terminal.** La sortie de `!` et de `!!` est enregistrée dans le fichier de session.
- pi et le modèle ne voient pas le terminal. Le modèle reçoit la sortie de `!` avec votre message suivant, mais pas celle de `!!`.

Vous pouvez désactiver le terminal sous **Paramètres → Terminal**. Toute personne qui peut utiliser pi-web peut le réactiver.

## Comment le garder sûr

- N’exposez pas pi-web sur l’internet public : pas de redirection de port, pas de Tailscale Funnel, pas de proxy public. Il n’a pas été conçu pour cela.
- Ne partagez ni le code ni le lien affichés par `/remote`. Ils contiennent le jeton.
- Vous avez perdu un appareil ? Changez le jeton avec `/pi-web set-token`, redémarrez pi-web et retirez l’appareil de Tailscale.
- Le texte et les images non envoyés sont stockés sans chiffrement dans le navigateur où vous les avez saisis, pendant 30 jours au maximum. Toute personne qui peut utiliser ce profil de navigateur peut les lire. Videz la zone de message sur un ordinateur partagé.
- Toute personne qui peut utiliser votre compte sur le [site piremotecontrol](remote-access.md#the-piremotecontrol-website) a vos droits sur chaque ordinateur que vous y avez connecté, et peut y [lancer une mise à jour de pi-web](remote-access.md#update-pi-web-from-the-website). Protégez ce compte comme une clé SSH.
- N’ajoutez une machine sous [Plusieurs machines](machines.md) que si elle vous appartient.
- Une session peut en démarrer et en piloter d’autres, et ses messages ressemblent aux vôtres. Précisez ce qui nécessite votre accord. [Une session en gère d’autres](manage-sessions.md#a-report-is-not-your-approval)
- Pour limiter ce que pi peut atteindre, exécutez-le avec un utilisateur dédié, ou dans un conteneur ou une machine virtuelle. pi a [une page à ce sujet](https://pi.dev/docs/latest/security).

## Ce qui quitte votre ordinateur

pi-web n’a ni comptes, ni collecte de données d’utilisation, ni serveur à lui, sauf si vous connectez cet ordinateur au [site piremotecontrol](remote-access.md#the-piremotecontrol-website). Voici les connexions qui existent :

| Vers | Pour quoi faire |
|---|---|
| Votre fournisseur de modèle | pi envoie vos messages, ce qu’il lit pour y répondre et la sortie des commandes `!`. Si vous choisissez un modèle pour les titres de session, il reçoit le message d’après lequel il nomme la session. [Explain](review-changes.md#ask-for-an-explanation) dans le diff envoie le changement ou les lignes sélectionnées ainsi que le nom du fichier, uniquement quand vous appuyez dessus |
| npm, et GitHub pour les notes de version | pi-web vérifie toutes les six heures quelle est la dernière version |
| GitHub | `gh` cherche la pull request de la branche sur laquelle vous êtes |
| Le service push de votre navigateur | Uniquement si les notifications sont activées : un court « Response ready », le nom de la machine ou de la planification, et la session concernée. Le tout est chiffré pendant le trajet vers votre appareil |
| Vos autres machines | Uniquement celles que vous avez ajoutées |
| Le site piremotecontrol | Uniquement si vous avez connecté cet ordinateur : tout ce que vous y voyez et y faites |

Avec un modèle qui tourne sur votre propre ordinateur, vos messages ne le quittent pas.

**Le site piremotecontrol peut lire ce qui passe par lui :** discussions, réponses, fichiers et sorties de commandes. Il affirme ne rien en stocker. pi-web ne peut pas le vérifier : ne connectez donc un ordinateur que si vous faites confiance au site. Ce qu’il stocke est indiqué sur [sa page de confidentialité](https://app.piremotecontrol.com/privacy).

**Explain ne recherche pas les secrets à l’intérieur d’un fichier.** Il refuse les fichiers aux noms bien connus, comme `.env` ou `id_rsa`. Un mot de passe ou une clé dans un fichier ordinaire est envoyé avec le reste.

## Ce que fait pi-web pour vous protéger

- Il vérifie le jeton en temps constant. Le cookie qui maintient votre navigateur connecté ne contient pas le jeton, et les scripts de la page ne peuvent pas le lire.
- L’accès au terminal est limité aux pages de pi-web, ainsi qu’au [site piremotecontrol](remote-access.md#open-a-terminal-through-the-website) pour les ordinateurs que vous y avez connectés. Le terminal du site n’affiche que les shells démarrés depuis le site. Cela ne protège pas vos autres shells contre une personne qui peut utiliser votre compte : le chat exécute des commandes avec les droits de votre utilisateur.
- Les [aperçus](preview.md) sont désactivés par défaut. pi-web retire son jeton et son cookie de tout ce qui est transmis à l’application. Une page malveillante dans une application pourrait tout de même vous déconnecter de pi-web dans Firefox.
- Il refuse ce qu’envoient les autres sites web, même sans jeton : les modifications, ainsi que la lecture des sessions, des fichiers et des mises à jour en direct. Un lien sur un autre site peut toujours ouvrir une page de pi-web.
- Sans jeton, il n’accepte que les noms qu’il connaît, même avec `--insecure`. Sinon, un site web pourrait faire pointer un de ses propres noms vers votre ordinateur.
- Le chat affiche les images, vidéos, pages web et documents Markdown situés n’importe où sur l’ordinateur quand pi les crée ou les mentionne, car pi peut de toute façon les lire. Les fichiers contenant des clés et des données de connexion ne sont pas affichés. Les images du web ne se chargent pas d’elles-mêmes.
- Les fichiers HTML d’une session s’affichent en aperçu comme des pages séparées. Ils ne peuvent lire ni pi-web ni votre jeton. Leurs scripts s’exécutent, peuvent charger des éléments depuis le web et peuvent lire les fichiers du dossier de la page et de ses sous-dossiers, sauf les fichiers cachés et ceux qui contiennent des données de connexion. Dans votre dossier personnel, ils n’ont accès à aucun fichier de données. Une telle page pourrait envoyer sur le web ce qu’elle lit. N’affichez en aperçu que les pages auxquelles vous faites confiance.
- Consulter un projet ne démarre pas les programmes indiqués dans ses paramètres git. pi lui-même et le terminal utilisent git normalement.
- L’onglet Fichiers et le diff n’affichent pas les fichiers où pi et pi-web conservent leurs propres données de connexion, comme `auth.json` et le jeton d’accès. Ce n’est pas un verrou : toute personne qui peut utiliser votre pi-web peut toujours les lire au moyen de pi, d’une commande ou du terminal.
- Son journal omet ce que pi et les extensions disent d’une erreur, car cela peut contenir une clé. Le navigateur vous l’affiche. Les journaux de la beta.49 et des versions antérieures peuvent encore contenir de tels messages.
- Une autre machine peut lui envoyer des données, mais ni pages ni scripts.

**Une chose à savoir :** les navigateurs envoient ce cookie à tous les programmes qui partagent le même nom d’hôte, quel que soit leur port. Un programme malveillant peut s’en servir pour entrer dans pi-web. N’ouvrez donc sous le nom d’hôte de pi-web que des programmes auxquels vous faites confiance. Les aperçus sont protégés contre ce risque.

## Signaler un problème

Merci de ne pas publier les problèmes de sécurité. Utilisez [le signalement privé de GitHub](https://github.com/ygncode/pi-web/security/advisories/new).

Le code est ouvert, sous licence MIT : vous pouvez donc vérifier tout cela [vous-même](https://github.com/ygncode/pi-web).
