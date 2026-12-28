# Ligtas bang gamitin ang pi-web?

Tumatakbo ang pi-web sa iyong computer at bilang default, doon lang ito mabubuksan. Ang panganib ay nasa kung ano ang kinokontrol nito: **sinumang makakabukas ng iyong pi-web ay maaaring mag-utos sa pi na magpatakbo ng mga command at magbasa ng mga file gamit ang iyong mga pahintulot.** Ituring ang address at token nito na parang isang SSH key.

## Sino ang makakabukas nito

- Nakikinig ang pi-web sa `127.0.0.1`, na mga program lang sa parehong computer ang makakaabot.
- Kapag may Tailscale at token, mabubuksan din ito ng mga device sa iyong Tailscale network sa pamamagitan ng HTTPS. Kung walang token, hindi naglalathala ang pi-web ng address doon.
- Sa anumang ibang address, hindi ito magsisimula kung walang token, maliban kung pipilitin mo ito gamit ang `--insecure`.

Ang token lang ang tanging kandado. Walang hiwalay na mga user: lahat ng may token ay makikita ang lahat ng session at magagawa ang lahat. Ang mga taong nagsasalo sa isang pi-web ay nagsasalo sa computer.

## Paano ito panatilihing ligtas

- Huwag ilagay ang pi-web sa pampublikong internet: walang port forwarding, walang Tailscale Funnel, walang pampublikong proxy. Hindi ito ginawa para doon.
- Huwag ibahagi ang code o ang link na ipinapakita ng `/remote`. Naglalaman ang mga ito ng token.
- Nawalan ng device? Palitan ang token gamit ang `/pi-web set-token`, i-restart ang pi-web, at alisin ang device sa Tailscale.
- Magdagdag lang ng machine sa ilalim ng [Ilang machine](machines.md) kung ikaw ang may-ari nito.
- Maaaring magsimula at gumabay ang isang session ng iba pang session, at mukhang galing sa iyo ang mga mensahe nito. Sabihin kung ano ang nangangailangan ng iyong pahintulot. [Isang session, namamahala sa iba](manage-sessions.md#a-report-is-not-your-approval)
- Upang limitahan ang maaabot ng pi, patakbuhin ito gamit ang sarili nitong user, o sa isang container o virtual machine. May [pahina ang pi tungkol diyan](https://pi.dev/docs/latest/security).

## Ano ang lumalabas sa iyong computer

Walang mga account, walang pagkolekta ng data ng paggamit, at walang sariling server ang pi-web. Ito ang mga koneksyong umiiral:

| Patungo sa | Para saan |
|---|---|
| Iyong model provider | Ipinapadala ng pi ang iyong mga mensahe at ang binabasa nito para sa mga ito. Kung pipili ka ng model para sa mga pamagat ng session, natatanggap nito ang tekstong pinagbabatayan ng pangalan ng session |
| npm, at GitHub para sa mga release note | Nagtatanong ang pi-web para sa pinakabagong bersyon tuwing anim na oras |
| GitHub | Hinahanap ng `gh` ang pull request ng branch kung nasaan ka |
| Push service ng iyong browser | Kapag naka-on lang ang mga notification: isang maikling "Handa na ang sagot", naka-encrypt, papunta sa iyong device |
| Iyong iba pang mga machine | Yaon lang mga idinagdag mo |

Kapag may model na tumatakbo sa sarili mong computer, hindi lumalabas dito ang iyong mga mensahe.

## Ano ang ginagawa ng pi-web upang protektahan ka

- Sinusuri nito ang token sa constant time at iniimbak ito sa isang cookie na hindi mababasa ng mga script sa pahina.
- Tinatanggihan nito ang mga pagbabagong nagmumula sa ibang mga website, kahit walang token.
- Ang mga HTML file mula sa isang session ay tinitingnan sa preview sa loob ng sandbox. Hindi nila mababasa ang pi-web o ang iyong token, at hindi sila makakapag-load ng kahit ano mula sa network. Sa Firefox, Safari, at mas lumang bersyon ng Chrome at Edge, maaari pa ring ipadala palabas ng isang script sa ganoong file ang mismong laman ng file. Tingnan lang sa preview ang mga file na pinagkakatiwalaan mo.
- Maaaring magpadala rito ng data ang ibang machine, ngunit walang mga pahina o script.

## Mag-ulat ng problema

Mangyaring huwag mag-post ng mga problema sa seguridad sa publiko. Gamitin ang [pribadong ulat ng GitHub](https://github.com/ygncode/pi-web/security/advisories/new).

Bukas ang code sa ilalim ng lisensyang MIT, kaya maaari mong suriin ang lahat ng ito [nang mag-isa](https://github.com/ygncode/pi-web).
