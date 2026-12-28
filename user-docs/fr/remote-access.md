# Ouvrir pi-web depuis un autre appareil

pi-web n'écoute que sur votre propre ordinateur. Pour l'ouvrir d'ailleurs, utilisez l'une de ces solutions :

| Solution | Pour quoi | HTTPS | Notifications sur un téléphone |
|---|---|---|---|
| [Tailscale](#tailscale) (recommandé) | Vos propres appareils, où que vous soyez | Oui | Oui |
| [Votre réseau domestique ou de bureau](#your-local-network) | Un coup d'œil rapide depuis la pièce d'à côté | Non | Non |
| [Tunnel SSH](#ssh-tunnel) | Un serveur auquel vous accédez déjà par SSH | Non | Non |

> Toute personne qui peut ouvrir pi-web peut faire exécuter des commandes par pi sur cet ordinateur. Gardez le jeton secret et n'exposez pas pi-web sur l'internet public. [En savoir plus sur la sécurité](security.md)

## Tailscale

[Tailscale](https://tailscale.com) relie vos appareils dans un réseau privé. pi-web utilise **Tailscale Serve** pour y obtenir une adresse HTTPS, que seuls les appareils de votre réseau peuvent ouvrir.

1. Installez Tailscale sur les deux appareils et connectez-vous.
2. Dans les [paramètres DNS de la console d'administration](https://login.tailscale.com/admin/dns), activez MagicDNS et HTTPS Certificates.
3. Dans pi, tapez `/pi-web restart`.
4. Tapez `/remote` pour obtenir un code à scanner, ou `/pi-web status` pour obtenir l'adresse.
5. Si l'adresse ne s'ouvre pas, lancez `tailscale serve status` dans un terminal. Le port 31415 doit y figurer. S'il n'y est pas, c'est qu'une des étapes ci-dessus manque.

L'adresse ressemble à `https://your-computer.your-network.ts.net:31415`. pi-web la configure à chaque démarrage, tant que Tailscale est lancé et qu'un jeton est défini. L'installateur crée un jeton pour vous.

**Sur macOS**, ouvrez l'application Tailscale, approuvez ce qu'elle demande et connectez-vous avant de redémarrer pi-web.

**Sur Linux**, `tailscale serve` peut nécessiter une autorisation. Accordez-la une fois à votre utilisateur :

```bash
sudo tailscale set --operator=$USER
```

**Le port est déjà pris ?** Si Tailscale sert déjà autre chose sur le port 31415, pi-web n'y touche pas et l'indique dans son journal. [Changez le port de pi-web](configuration.md#change-the-port).

## Votre réseau local

Démarrez pi-web sur l'adresse de votre ordinateur dans le réseau, avec un jeton :

```bash
TOKEN=$(openssl rand -hex 16); echo "Token: $TOKEN"
PI_WEB_TOKEN=$TOKEN ~/.pi/agent/bin/pi-web --host 192.168.1.50
```

Ouvrez ensuite `http://192.168.1.50:31415` sur l'autre appareil et saisissez le jeton.

- Sans jeton, pi-web refuse de démarrer sur une telle adresse. `--insecure` désactive cette vérification. N'importe qui sur le réseau peut alors exécuter des commandes sur votre ordinateur : ne l'utilisez donc que pour des tests.
- La connexion n'est pas chiffrée. Ne faites cela que sur un réseau de confiance.
- Arrêtez d'abord le pi-web qui tourne en arrière-plan, avec `/pi-web stop`.

## Tunnel SSH

Si vous pouvez accéder à un ordinateur par SSH, vous n'avez besoin de rien d'autre :

```bash
ssh -L 31415:127.0.0.1:31415 you@your-server
```

Tant que cette connexion est ouverte, `http://127.0.0.1:31415` sur votre ordinateur affiche le pi-web du serveur. Si vous lancez pi-web sur les deux, utilisez un autre premier port, par exemple `-L 31500:127.0.0.1:31415`.

## Le jeton d'accès

Le jeton se trouve dans `~/.config/pi-web/env`, sous le nom `PI_WEB_TOKEN`.

| Dans pi | Effet |
|---|---|
| `/pi-web token` | Affiche le jeton |
| `/pi-web set-token NEW` | Le modifie. Lancez ensuite `/pi-web restart` |

Un navigateur demande le jeton une seule fois et le mémorise pendant 30 jours. Après un changement de jeton, chaque appareil doit saisir le nouveau. C'est aussi ainsi que vous bloquez l'accès d'un téléphone perdu à pi-web.

Les scripts peuvent envoyer le jeton dans un en-tête, `Authorization: Bearer TOKEN` ou `X-Pi-Token: TOKEN`. Pour la plupart des scripts, [pi-web-ctl](pi-web-ctl.md) est plus simple.
