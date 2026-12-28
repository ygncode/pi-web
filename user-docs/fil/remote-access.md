# Buksan ang pi-web mula sa ibang device

Sa sarili mong computer lang nakikinig ang pi-web. Para mabuksan ito mula sa ibang lugar, gamitin ang isa sa mga ito:

| Paraan | Mainam para sa | HTTPS | Mga notification sa telepono |
|---|---|---|---|
| [Tailscale](#tailscale) (inirerekomenda) | Sarili mong mga device, kahit nasaan | Oo | Oo |
| [Network sa bahay o opisina](#your-local-network) | Mabilis na pagsilip mula sa kabilang kuwarto | Hindi | Hindi |
| [SSH tunnel](#ssh-tunnel) | Server na naaabot mo na gamit ang SSH | Hindi | Hindi |

> Kahit sinong makakapagbukas ng pi-web ay makakapagpatakbo ng mga command sa computer na iyon gamit ang pi. Panatilihing lihim ang token, at huwag ilagay ang pi-web sa pampublikong internet. [Higit pa tungkol sa seguridad](security.md)

## Tailscale

Pinagkokonekta ng [Tailscale](https://tailscale.com) ang mga device mo sa isang pribadong network. Ginagamit ng pi-web ang **Tailscale Serve** para magkaroon doon ng HTTPS address na mga device lang sa network mo ang makakapagbukas.

1. I-install ang Tailscale sa parehong device at mag-sign in.
2. Sa [DNS settings ng admin console](https://login.tailscale.com/admin/dns), i-enable ang MagicDNS at HTTPS Certificates.
3. Sa pi, i-type ang `/pi-web restart`.
4. I-type ang `/remote` para sa code na isa-scan, o `/pi-web status` para sa address.
5. Kung hindi bumubukas ang address, patakbuhin ang `tailscale serve status` sa terminal. Dapat nakalista roon ang port 31415. Kung wala, may nakaligtaan sa mga hakbang sa itaas.

Ganito ang itsura ng address: `https://your-computer.your-network.ts.net:31415`. Sine-set up ito ng pi-web sa bawat pagsisimula, basta tumatakbo ang Tailscale at may nakatakdang token. Gumagawa ang installer ng token para sa iyo.

**Sa macOS**, buksan ang Tailscale app, aprubahan ang hinihingi nito, at mag-sign in bago mo i-restart ang pi-web.

**Sa Linux**, maaaring mangailangan ng permiso ang `tailscale serve`. Ibigay ito sa user mo nang isang beses:

```bash
sudo tailscale set --operator=$USER
```

**May gumagamit na ng port?** Kung may iba nang sine-serve ang Tailscale sa port 31415, hindi ito gagalawin ng pi-web at sasabihin iyon sa log nito. [Palitan ang port ng pi-web](configuration.md#change-the-port).

## Ang iyong local network

Simulan ang pi-web sa address ng computer mo sa network, na may token:

```bash
TOKEN=$(openssl rand -hex 16); echo "Token: $TOKEN"
PI_WEB_TOKEN=$TOKEN ~/.pi/agent/bin/pi-web --host 192.168.1.50
```

Pagkatapos, buksan ang `http://192.168.1.50:31415` sa kabilang device at ilagay ang token.

- Kapag walang token, tumatangging magsimula ang pi-web sa ganitong address. Pinapatay ng `--insecure` ang pagsusuring iyon. Kung gayon, kahit sino sa network ay makakapagpatakbo ng mga command sa computer mo, kaya gamitin lang ito para sa mga test.
- Hindi naka-encrypt ang koneksyon. Gawin lang ito sa network na pinagkakatiwalaan mo.
- Ihinto muna ang pi-web na tumatakbo sa background gamit ang `/pi-web stop`.

## SSH tunnel

Kung naaabot mo ang isang computer gamit ang SSH, wala ka nang ibang kailangan:

```bash
ssh -L 31415:127.0.0.1:31415 you@your-server
```

Habang bukas ang koneksyong iyon, ipinapakita ng `http://127.0.0.1:31415` sa computer mo ang pi-web ng server. Kung pinapatakbo mo ang pi-web sa pareho, gumamit ng ibang unang port, gaya ng `-L 31500:127.0.0.1:31415`.

## Ang access token

Nasa `~/.config/pi-web/env` ang token bilang `PI_WEB_TOKEN`.

| Sa pi | Ang ginagawa nito |
|---|---|
| `/pi-web token` | Ipinapakita ang token |
| `/pi-web set-token NEW` | Pinapalitan ito. Patakbuhin ang `/pi-web restart` pagkatapos |

Isang beses lang hihingin ng browser ang token at tatandaan ito nang 30 araw. Kapag pinalitan mo ito, kailangang ilagay ng bawat device ang bago. Ganito mo rin mapipigilan ang nawalang telepono na mabuksan pa ang pi-web.

Puwedeng ipadala ng mga script ang token bilang header, `Authorization: Bearer TOKEN` o `X-Pi-Token: TOKEN`. Para sa karamihan ng script, mas madali ang [pi-web-ctl](pi-web-ctl.md).
