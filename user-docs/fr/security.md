# pi-web est-il sûr à utiliser ?

pi-web tourne sur votre ordinateur et, par défaut, il ne peut être ouvert que depuis celui-ci. Le risque tient à ce qu'il contrôle : **quiconque peut ouvrir votre pi-web peut demander à pi d'exécuter des commandes et de lire des fichiers avec vos droits.** Traitez son adresse et son jeton comme une clé SSH.

## Qui peut l'ouvrir

- pi-web écoute sur `127.0.0.1`, que seuls les programmes du même ordinateur peuvent atteindre.
- Avec Tailscale et un jeton, les appareils de votre réseau Tailscale peuvent aussi l'ouvrir, en HTTPS. Sans jeton, pi-web n'y publie aucune adresse.
- Sur toute autre adresse, il refuse de démarrer sans jeton, sauf si vous le forcez avec `--insecure`.

Le jeton est la seule serrure. Il n'y a pas d'utilisateurs distincts : toute personne qui a le jeton voit toutes les sessions et peut tout faire. Ceux qui partagent un pi-web partagent l'ordinateur.

## Comment le garder sûr

- Ne mettez pas pi-web sur l'internet public : pas de redirection de port, pas de Tailscale Funnel, pas de proxy public. Il n'a pas été conçu pour ça.
- Ne partagez pas le code ni le lien que `/remote` affiche. Ils contiennent le jeton.
- Vous avez perdu un appareil ? Changez le jeton avec `/pi-web set-token`, redémarrez pi-web et retirez l'appareil de Tailscale.
- N'ajoutez une machine dans [Plusieurs machines](machines.md) que si elle vous appartient.
- Une session peut en démarrer et en piloter d'autres, et ses messages ressemblent aux vôtres. Précisez ce qui nécessite votre approbation. [Une session pilote](manage-sessions.md#a-report-is-not-your-approval)
- Pour limiter ce que pi peut atteindre, lancez-le avec un utilisateur dédié, ou dans un conteneur ou une machine virtuelle. pi a [une page à ce sujet](https://pi.dev/docs/latest/security).

## Ce qui quitte votre ordinateur

pi-web n'a ni compte, ni outil de mesure d'audience, ni serveur propre. Ces connexions existent :

| Vers | Pourquoi |
|---|---|
| Votre fournisseur de modèle | pi envoie vos messages et ce qu'il lit pour y répondre. Si vous choisissez un modèle pour les titres de session, il reçoit le texte à partir duquel il nomme une session |
| npm, et GitHub pour les notes de version | pi-web demande la dernière version toutes les six heures |
| GitHub | `gh` cherche la pull request de la branche sur laquelle vous êtes |
| Le service push de votre navigateur | Uniquement si les notifications sont activées : un court « Réponse prête », chiffré, en route vers votre appareil |
| Vos autres machines | Uniquement celles que vous avez ajoutées |

Avec un modèle qui tourne sur votre propre ordinateur, vos messages ne le quittent pas.

## Ce que pi-web fait pour vous protéger

- Il vérifie le jeton en temps constant et le garde dans un cookie que les scripts de la page ne peuvent pas lire.
- Il rejette les modifications venant d'autres sites web, même sans jeton.
- Les fichiers HTML d'une session sont affichés en aperçu dans un bac à sable. Ils ne peuvent lire ni pi-web ni votre jeton, et ne peuvent rien charger depuis le réseau. Dans Firefox, Safari et les anciennes versions de Chrome et Edge, un script de ce type de fichier peut tout de même envoyer à l'extérieur le contenu du fichier lui-même. N'affichez en aperçu que des fichiers de confiance.
- Une autre machine peut lui envoyer des données, mais pas des pages ni des scripts.

## Signaler un problème

Merci de ne pas publier les problèmes de sécurité en public. Utilisez [le signalement privé de GitHub](https://github.com/ygncode/pi-web/security/advisories/new).

Le code est ouvert sous licence MIT : vous pouvez tout vérifier [vous-même](https://github.com/ygncode/pi-web).
