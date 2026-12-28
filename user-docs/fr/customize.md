# Changer de thème, de polices et de langue

Tout se trouve dans **Paramètres** (`⌘,` ou `Ctrl+,`). Les réglages s’appliquent à tous les navigateurs qui ouvrent ce pi-web.

![Paramètres d’apparence avec le thème, les polices et les tailles de police](../assets/media/settings-appearance-dark.webp)

## Thèmes

pi-web propose Dark, Light, Nord, Dracula et deux thèmes de saison : Christmas 2026 et New Year 2027. `⌘⇧L` ou `Ctrl+Shift+L` passe au thème suivant.

## Créer votre propre thème

Le plus simple est de le demander à pi dans une session :

> Crée-moi un thème pi-web qui ressemble à Solarized Dark, et active-le.

Pour en écrire un vous-même, ouvrez **Paramètres → Apparence → Vos thèmes** et choisissez **Ajouter un thème**. Un thème est un bout de CSS qui définit des couleurs :

```css
[data-theme="forest"] {
  --body-bg: #10160f;
  --surface: #151d14;
  --surface-2: #1c261a;
  --text: #e4ebe0;
  --text-soft: #b9c6b3;
  --muted: #87967f;
  --dim: #2a3727;
  --accent: #9fcf83;
  --border-accent: #9fcf83;
  --userMessageBg: #22301f;
}
```

- Le nom entre crochets doit être celui du thème.
- Une couleur que vous omettez garde sa valeur du thème Dark. Un thème clair doit donc toutes les définir.
- Ne définissez pas `--line-height`. La mise en page en dépend.

Tous les noms de couleurs figurent dans la [skill utilisée par pi](https://github.com/ygncode/pi-web/blob/main/.pi/skills/pi-web/SKILL.md#themes). Les thèmes sont des fichiers dans `~/.pi/agent/pi-web/themes`. Vous pouvez aussi y déposer vous-même un fichier `.css` ; il apparaît au prochain chargement de la page.

## Polices

Vous pouvez choisir trois polices dans **Paramètres → Apparence** : pour l’interface, pour les messages et pour le code. Les deux premières ont aussi une taille. **Detect installed fonts** liste les polices de votre ordinateur, dans les navigateurs qui le permettent. Dans les autres, choisissez **Personnalisé** et saisissez un nom.

## Langue

pi-web parle English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ et ລາວ. Les traductions ont été faites par un modèle d’IA. Si quelque chose sonne faux, [dites-le-nous](https://github.com/ygncode/pi-web/issues).

Vous pouvez ajouter une langue ou corriger quelques mots dans **Paramètres → Langue → Langues personnalisées**. **Copier les clés anglaises** vous donne un modèle. Les textes que vous omettez restent en anglais.

## Le chat

**Chat gardien** vous rappelle de vous reposer. Après 25 minutes de concentration, un chat recouvre la page pour une pause de 5 minutes. À l’heure du coucher, 23 h 00 par défaut, il vous envoie dormir. Vous pouvez demander cinq minutes de plus, une seule fois. Le chat part tout seul à l’heure du réveil, 7 h 00 par défaut.

Modifiez les horaires ou désactivez-le dans **Paramètres → Chat gardien**. Il ne couvre que la page. pi continue de travailler derrière lui.

## Autres réglages

| Réglage | Où |
|---|---|
| Afficher les réflexions et les appels d’outils dans le chat | Session Display |
| Masquer les chiffres du CPU et de la mémoire | Session Display |
| Une autre animation à côté des sessions en cours d’exécution | Sessions List |
| Son quand une réponse est prête | Notifications. Placez vos propres fichiers `.mp3` dans `~/.pi/agent/pi-web/assets` |
| Pas de vœux au Nouvel An | Apparence |
