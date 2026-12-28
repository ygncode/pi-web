# Buksan ang pi-web mula sa ibang device

Sa sarili mong computer lang nakikinig ang pi-web. Para mabuksan ito mula sa ibang lugar, gamitin ang isa sa mga ito:

| Paraan | Bagay para sa | HTTPS | Mga notification sa telepono |
|---|---|---|---|
| [Tailscale](#tailscale) (inirerekomenda) | Sarili mong mga device, nasaan ka man | Oo | Oo |
| [Network sa bahay o opisina](#your-local-network) | Mabilisang pagsilip mula sa kabilang kuwarto | Hindi | Hindi |
| [Tunnel ng SSH](#ssh-tunnel) | Server na naaabot mo na sa SSH | Hindi | Hindi |

> Kahit sinong makakapagbukas ng pi-web ay makakapagpatakbo ng mga command sa computer na iyon sa pamamagitan ng pi. Panatilihing lihim ang token, at huwag ilagay ang pi-web sa pampublikong internet. [Higit pa tungkol sa seguridad](security.md)

## Tailscale

Pinagdudugtong ng [Tailscale](https://tailscale.com) ang mga device mo sa isang pribadong network. Ginagamit ng pi-web ang **Tailscale Serve** para magkaroon doon ng HTTPS address, na mga device lang sa network mo ang makakapagbukas.

1. I-install ang Tailscale sa parehong device at mag-sign in.
2. Sa [mga setting ng DNS sa admin console](https://login.tailscale.com/admin/dns), i-enable ang MagicDNS at HTTPS Certificates.
3. Sa pi, i-type ang `/pi-web restart`.
4. I-type ang `/remote` para sa code na isa-scan, o `/pi-web status` para sa address.
5. Kung hindi bumukas ang address, patakbuhin ang `tailscale serve status` sa terminal. Dapat nakalista roon ang port 31415. Kung wala, may nalaktawan sa mga hakbang sa itaas.

Ganito ang itsura ng address: `https://your-computer.your-network.ts.net:31415`. Sine-set up ito ng pi-web tuwing magsisimula, basta tumatakbo ang Tailscale at may nakatakdang token. Gumagawa ang installer ng token para sa iyo.

**Sa macOS**, buksan ang Tailscale app, aprubahan ang hinihingi nito at mag-sign in bago mo i-restart ang pi-web.

**Sa Linux**, maaaring kailangan ng pahintulot ng `tailscale serve`. Ibigay ito sa user mo nang isang beses:

```bash
sudo tailscale set --operator=$USER
```

**May gumagamit na ba sa port?** Kung may iba nang sine-serve ang Tailscale sa port 31415, hindi ito gagalawin ng pi-web at isusulat iyon sa log nito. [Palitan ang port ng pi-web](configuration.md#change-the-port).

## Ang iyong lokal na network

Simulan ang pi-web sa address ng computer mo sa network, nang may token:

```bash
TOKEN=$(openssl rand -hex 16); echo "Token: $TOKEN"
PI_WEB_TOKEN=$TOKEN ~/.pi/agent/bin/pi-web --host 192.168.1.50
```

Pagkatapos, buksan ang `http://192.168.1.50:31415` sa kabilang device at ilagay ang token.

- Kung walang token, ayaw magsimula ng pi-web sa ganitong address. Pinapatay ng `--insecure` ang pagsusuring iyon. Kapag ganoon, kahit sino sa network ay makakapagpatakbo ng mga command sa computer mo, kaya gamitin lang ito sa mga test.
- Hindi naka-encrypt ang koneksiyon. Gawin lang ito sa network na pinagkakatiwalaan mo.
- Ihinto muna ang pi-web na tumatakbo sa background, gamit ang `/pi-web stop`.

## Tunnel ng SSH

Kung naaabot mo ang isang computer sa SSH, wala ka nang ibang kailangan:

```bash
ssh -L 31415:127.0.0.1:31415 you@your-server
```

Habang bukas ang koneksiyong iyon, ipinapakita ng `http://127.0.0.1:31415` sa computer mo ang pi-web ng server. Kung pinapatakbo mo ang pi-web sa pareho, gumamit ng ibang unang port, gaya ng `-L 31500:127.0.0.1:31415`.

## Ang access token

Nasa `~/.config/pi-web/env` ang token bilang `PI_WEB_TOKEN`.

| Sa pi | Ano ang ginagawa |
|---|---|
| `/pi-web token` | Ipinapakita ang token |
| `/pi-web set-token NEW` | Pinapalitan ito. Patakbuhin ang `/pi-web restart` pagkatapos |

Isang beses lang hihingin ng browser ang token at tatandaan ito nang 30 araw. Kapag pinalitan mo ito, kailangang ilagay ng bawat device ang bago. Ganito mo rin mapipigilan ang nawalang telepono na mabuksan pa ang pi-web.

Maipapadala ng mga script ang token bilang header, `Authorization: Bearer TOKEN` o `X-Pi-Token: TOKEN`. Para sa karamihan ng script, mas madali ang [pi-web-ctl](pi-web-ctl.md).
