# Buksan ang pi-web mula sa ibang device

Sa sarili mong computer lang nakikinig ang pi-web. Para mabuksan ito mula sa ibang lugar, gamitin ang isa sa mga ito:

| Paraan | Bagay para sa | HTTPS | Mga notification sa phone |
|---|---|---|---|
| [Tailscale](#tailscale) (inirerekomenda) | Mga sarili mong device, kahit saan | Oo | Oo |
| [Ang network mo sa bahay o opisina](#your-local-network) | Mabilis na pagtingin mula sa kabilang kuwarto | Hindi | Hindi |
| [SSH tunnel](#ssh-tunnel) | Server na naaabot mo na sa SSH | Hindi | Hindi |
| [Ang website na piremotecontrol](#the-piremotecontrol-website) | Mga sarili mong device, nang walang Tailscale | Oo | Oo. Sa iPhone o iPad, [idagdag muna ang website sa home screen](phone.md#get-a-message-when-pi-is-done) |

> Kayang magpatakbo ng mga command sa computer na iyon, sa pamamagitan ng pi, ang sinumang makakapagbukas ng pi-web. Panatilihing lihim ang token, at huwag ilagay ang pi-web sa pampublikong internet. [Higit pa tungkol sa seguridad](security.md)

## Tailscale

Pinagkokonekta ng [Tailscale](https://tailscale.com) ang mga device mo sa isang pribadong network. Ginagamit ng pi-web ang **Tailscale Serve** para makakuha roon ng HTTPS address na mga device lang sa network mo ang makakapagbukas.

1. I-install ang Tailscale sa parehong device at mag-sign in.
2. Sa [mga DNS setting ng admin console](https://login.tailscale.com/admin/dns), i-enable ang MagicDNS at HTTPS Certificates.
3. Sa pi, i-type ang `/pi-web restart`.
4. I-type ang `/remote` para sa code na i-scan, o ang `/pi-web status` para sa address.
5. Kung hindi bumukas ang address, patakbuhin ang `tailscale serve status` sa terminal. Dapat nakalista roon ang port 31415. Kung wala, may kulang sa mga hakbang sa itaas.

Ganito ang hitsura ng address: `https://your-computer.your-network.ts.net:31415`. Sine-set up ito ng pi-web tuwing magsisimula ito, basta tumatakbo ang Tailscale at may nakatakdang token. Ang installer ang gumagawa ng token para sa iyo.

**Sa macOS**, buksan ang Tailscale app, aprubahan ang mga hinihingi nito at mag-sign in bago mo i-restart ang pi-web.

**Sa Linux**, maaaring mangailangan ng pahintulot ang `tailscale serve`. Ibigay ito sa user mo nang isang beses:

```bash
sudo tailscale set --operator=$USER
```

**Nananatili sa Tailscale ang address kapag huminto ang pi-web.** Para alisin ito, patakbuhin ang `tailscale serve --https=31415 off`. Idaragdag ulit ito ng pi-web sa susunod na pagsisimula nito nang may token.

**May gumagamit na ng port?** Kung may iba nang sine-serve ang Tailscale sa port 31415, hindi iyon gagalawin ng pi-web at sasabihin nito iyon sa log nito. [Palitan ang port ng pi-web](configuration.md#change-the-port).

## Ang lokal mong network

Simulan ang pi-web sa address ng computer mo sa network, nang may token:

```bash
TOKEN=$(openssl rand -hex 16); echo "Token: $TOKEN"
PI_WEB_TOKEN=$TOKEN ~/.pi/agent/bin/pi-web --host 192.168.1.50
```

Pagkatapos, buksan ang `http://192.168.1.50:31415` sa kabilang device at ilagay ang token.

- Kung walang token, tatanggi ang pi-web na magsimula sa ganoong address. Pinapatay ng `--insecure` ang pagsusuring iyon. Kapag ganoon, kahit sino sa network ay makakapagpatakbo ng mga command sa computer mo, kaya gamitin lang ito sa mga pagsubok. Buksan noon ang pi-web gamit ang IP address, ang sariling pangalan ng computer o ang pangalan nito sa Tailscale. Kapag walang token, tinatanggihan nito ang ibang pangalan, gaya ng `mini.lan`.
- Hindi naka-encrypt ang koneksyon. Gawin lang ito sa network na pinagkakatiwalaan mo.
- Ihinto muna ang pi-web na tumatakbo sa background, gamit ang `/pi-web stop`.

## SSH tunnel

Kung naaabot mo ang isang computer sa SSH, wala ka nang ibang kailangan:

```bash
ssh -L 31415:127.0.0.1:31415 you@your-server
```

Habang bukas ang koneksyong iyon, ipinapakita ng `http://127.0.0.1:31415` sa computer mo ang pi-web ng server. Kung pinapatakbo mo ang pi-web sa dalawa, gumamit ng ibang unang port, gaya ng `-L 31500:127.0.0.1:31415`.

## Ang website na piremotecontrol

Magagamit mo ang computer na ito mula sa [app.piremotecontrol.com](https://app.piremotecontrol.com), nang walang Tailscale at walang bukas na port. Ang pi-web mismo ang nagbubukas ng koneksyon papunta sa website. Kung hindi mo gagawin ang mga hakbang sa ibaba, hindi ito kailanman kokonekta roon.

**Kailangan mo ng account sa website. Sa ngayon, sa imbitasyon lang makakakuha nito.**

> **Ang sinumang makakagamit ng account mo roon ay makakagamit ng chat, mga shell command, mga iskedyul at mga file sa computer na ito, nang may mga karapatan mo.** Hindi ito sandbox. Kaya rin nilang [magsimula ng update ng pi-web](#update-pi-web-from-the-website) dito.
>
> **Nababasa ng website ang dumaraan dito:** mga chat, sagot, file at output ng command. Sinasabi nitong wala itong iniimbak sa mga iyon, pero hindi iyon masusuri ng pi-web. Magkonekta lang ng computer kung pinagkakatiwalaan mo ang website. [Ano ang iniimbak nito](https://app.piremotecontrol.com/privacy)

1. Sa website, buksan ang **Mga Setting → Mga Machine** at magdagdag ng machine.
2. Patakbuhin ang command na ipinapakita nito sa isang terminal sa computer na ito.

Kaya rin ng website na [magbago ng mga file](#change-files-through-the-website), [magbukas ng terminal](#open-a-terminal-through-the-website) at [i-update ang pi-web](#update-pi-web-from-the-website) sa computer na ito. Wala itong mga preview.

Ipinapakita ng mga command na ito kung aling website ang puwedeng gumamit sa computer na ito, at tinatapos ang koneksyon:

```bash
~/.pi/agent/bin/pi-web remote status
~/.pi/agent/bin/pi-web remote disconnect
```

Kung in-install mo ang pi-web sa macOS o Linux [nang wala ang pi package](install.md#install-without-the-pi-package), isulat ang `pi-web` sa halip na `~/.pi/agent/bin/pi-web`.

Binabanggit ng `disconnect` ang key na inalis nito. Kung wala itong makitang key, o kung mga key ng ilang pi-web ang makita nito, wala itong aalisin at sasabihin nito iyon. Kapag ganoon, idagdag ang `--agent-dir` at ang agent folder ng pi-web na tinutukoy mo, halimbawa `--agent-dir ~/.pi/agent`.

Pagkatapos mong magdiskonekta, alisin din ang machine sa website. Magsasara ang mga terminal na binuksan sa website, pero patuloy na tatakbo ang mga sagot, chat command at iskedyul. Ihinto ang mga iyon sa pi-web.

Sa Windows, wala pang sumusubok nito.

### Magbago ng mga file sa pamamagitan ng website

Sa tab na **Mga File** ng isang session, puwede kang mag-edit at mag-save ng mga text file, gumawa ng mga file at folder, palitan ang pangalan ng mga ito, at mag-delete ng isang file o isang folder na walang laman. **Nangyayari ito sa computer mo. Nagtatanong muna bago mag-delete, at permanente ito.** Sinasabi ito sa iyo ng website nang isang beses sa bawat browser bago nito ialok ang alinman dito.

Kailangan nito ng beta.59 o mas bago sa computer na iyon. Kung mas luma ang pi-web, ipinapakita ng website ang mga file pero walang **I-edit** o **Pamahalaan**, at hindi nito sinasabi kung bakit.

**Para patayin ito sa isang computer,** buksan ang pi-web sa mismong computer na iyon, hindi ang website. I-off ang **Payagan ang pag-edit sa Mga File** sa **Mga Setting → Iba pang opsyon sa machine**. Pinapatay rin nito ang mga pagbabago sa tab na Mga File doon. Ipinapakita ng website kung naka-on ito, pero hindi nito ito mababago.

> **Mga aksidente lang ang napipigilan ng switch na ito.** Kaya pa ring ipabago sa pi ang mga file sa pamamagitan ng chat ng sinumang makakagamit ng account mo.

- Hindi mabubuksan o mababago sa Mga File ang mga file na karaniwang may lamang key, gaya ng `.env`, ang folder na `.git`, at ang mga sign-in file ng pi at pi-web.
- Kung nagbago ang file sa computer habang nag-e-edit ka, tatanungin ka muna bago ito palitan ng text mo.
- Kung maputol ang koneksyon habang nagse-save ka, sasabihin ng page na hindi makumpirma ang pag-save. Mananatili ang text mo bilang draft sa tab na iyon ng browser. Kung walang dumating na sagot pagkatapos mong gumawa, magpalit ng pangalan o mag-delete ng anuman, ilo-load ulit ng page ang folder nang isang beses. Kung pumalya rin iyon, i-refresh ang listahan kapag bumalik na ang koneksyon.

### Magbukas ng terminal sa pamamagitan ng website

**Naka-on ang terminal bilang default sa bawat nakakonektang computer, kahit sa ikinonekta mo bago ang update na ito.** Nagbubukas ito ng shell sa folder ng session nang may mga karapatan ng user mo. Hindi ito inila-log ng pi at hindi inilalapat dito ang mga limitasyon ng pi. Dumaraan sa website ang lahat ng tina-type mo roon, pati mga password.

Binabalaan ka ng website sa unang pagkakataong magkaroon ng terminal para sa isang computer sa browser na iyon. Ipinapakita ng command nito ang karaniwang lokasyon ng pi package sa macOS at Linux, `~/.pi/agent/bin/pi-web`, hindi ang path sa computer mo.

Pagkatapos mag-update, patakbuhin ang `pi-web remote terminal off` sa nakakonektang computer, gamit ang buong path papunta sa na-update na program. Maaaring may mas lumang kopya na nauuna sa path mo. Kapag kumonekta ang pi-web nang naka-on ang terminal, inilalagay nito ang eksaktong command sa log nito sa computer na iyon. Ipinapakita rin ito ng `remote connect` bago kumonekta. Wala ang command na ito sa beta.52 o beta.53.

Magsasara sa loob ng ilang segundo ang mga nakabukas na terminal ng website, kahit hindi maabot ng pi-web ang website. Mananatiling naka-off ang pinili mo pagkatapos ng update o kung kokonekta ka ulit gamit ang parehong agent folder. Hindi nito pinapatay ang mga terminal sa sarili mong pi-web. Kapag in-off mo ang **Mga Setting → Terminal** sa pi-web na iyon, naka-off din ang mga terminal ng website habang naka-off ang setting.

Kahit patayin mo ang mga terminal ng website, makakapagpatakbo pa rin ng mga command sa pamamagitan ng chat ang taong may access sa account mo. Hindi apektado ang mga computer na hindi mo pa ikinokonekta.

### I-update ang pi-web mula sa website

Ipinapakita ng **Mga Setting → Mga Machine** sa website kung may mas bagong pi-web na makukuha ang isang nakakonektang computer, at may button doon para i-update ito.

**Ang sinumang naka-sign in sa account mo ay makakapagsimula ng update ng bawat nakakonektang computer,** pati ng ikinonekta mo noon pa. Walang setting na pumapatay nito. Kung ayaw mo nito, [idiskonekta ang computer](#disconnect-a-computer).

**Nire-restart ng update ang pi-web.** Maaari nitong ihinto ang mga tumatakbong sagot at isara ang bawat nakabukas na terminal, pati ang mga binuksan mo sa sarili mong pi-web. Maaari ring magsara ang mga program na sinimulan ng pi sa background, gaya ng dev server o mahabang build. Binabalaan ka ng page tungkol doon. Kung beta.60 o mas bago ang nasa computer, hinihintay rin ng **Mag-update kapag tapos na ang mga ito** ang mga background job na gigising sa pi kapag natapos ang mga ito. Ang alam lang ng pi-web ay ang mga iniuulat ng isang extension ng pi, at habang nakabukas lang ang pi para sa mga ito, hanggang dalawang oras lang pagkatapos ng huling sagot nito. Hindi nito hinihintay ang ibang program.

Humiling lang ng update ang kaya ng website. Hindi ito makakapili ng bersyon o pinagmulan. Ang computer mo mismo ang kumukuha ng pinakabago naming nailathalang release, at sinusuri nito kung ang sariling proseso ng pag-release ng pi-web ang nag-build nito. Kung pumalya o hindi magawa ang pagsusuring iyon, walang ii-install. Hindi nito nililimitahan ang taong may hawak ng account mo: kaya pa rin naman niyang magpatakbo ng mga command doon sa pamamagitan ng chat.

Gumagana ito simula sa beta.58. Kung mas luma ang pi-web, i-update muna ito sa mismong computer: sa [karaniwang paraan](install.md#update), o [gamit ang command na ito](#the-first-update-by-hand) kung na-set up mo ito gamit ang command ng website.

1. Sa website, buksan ang **Mga Setting → Mga Machine**. Sa unang pagkakataon sa bawat browser, basahin ang paunawa at kumpirmahin ito. Walang button bago iyon.
2. Piliin ang **I-update** sa tabi ng isang computer, o ang **I-update lahat**.
3. Kung may mga tumatakbong sagot o nakabukas na terminal doon, tutukuyin ng page ang mga ito. Piliin kung ano ang mangyayari sa mga ito:
   - **Mag-update kapag tapos na ang mga ito** ang nakapili sa simula. Naghihintay ito hanggang wala nang tumatakbo, nang hanggang 24 na oras. Tinatapos ng **Huwag i-update** ang paghihintay. Ganoon din ang pag-restart ng pi-web, o ang update na sinimulan mo sa mismong computer.
   - Tinatapos ng **Ihinto ang mga ito at mag-update na ngayon** ang mga ito.

Ang mga pinapatakbo lang ng pi-web ang binibilang. Nagpapatuloy ang pi na nasa sarili nitong terminal, at hindi ito hinihintay ng update.

Lumalabas ang **I-update lahat** kapag higit sa isang computer ang may update. Isa-isa nitong ina-update ang mga ito. Kung may pumalya, o kung isara mo ang page, hindi maa-update ang mga natitira.

**Kung hindi magsimula ang bagong bersyon,** kusang babalik ang computer sa luma pagkalipas ng mga dalawang minuto, at sasabihin iyon ng page. Hindi na ulit masisimulan ng website ang bersyong iyon doon. Hintayin ang susunod na release, o mag-update sa mismong computer.

- Hindi ibinabalik sa luma ang bersyong nagsimula pero huminto kalaunan.
- Kung mamatay ang computer pagkatapos na pagkatapos ng restart at hindi magsimula ang bagong bersyon, walang magbabalik nito sa luma. [I-install ulit ang pi-web](install.md) doon.
- Kung pumalya ang pagbalik sa luma, mananatiling patay ang pi-web, at offline lang ang ipapakita ng website para sa computer.
- Wala pang sumusubok mag-update gamit ang button na ito sa Mac.

**Hindi maa-update ng website ang mga ito:**

| pi-web | Ano ang gagawin |
|---|---|
| Nasa Windows, o may sarili kang `npmCommand` sa mga setting ng pi | Patakbuhin ang `/pi-web update` sa pi doon |
| Na-install gamit ang [script, nang wala ang pi package](install.md#install-without-the-pi-package) | Patakbuhin ulit ang script doon. Hindi binabago ng `/pi-web update` ang program na ito |
| Nasa ibang agent folder (`PI_CODING_AGENT_DIR`) | I-update ito [gamit ang command para doon](#the-first-update-by-hand) |
| Sinabihan ang npm na huwag patakbuhin ang installer ng pi-web (`allowScripts`) | Patakbuhin ang `/pi-web update` sa pi doon, pagkatapos ang `/pi-web install` |
| Hindi pinapatakbo ng isang service, halimbawa mano-manong sinimulan | I-update ito sa mismong computer |
| Nakapako sa isang bersyon sa mga setting ng pi | Patakbuhin ang `/pi-web update` sa pi doon nang isang beses. Pagkatapos noon, gagana na ito mula sa website |

Hanggang tatlong beses lang sa isang oras makakasubok ang website sa bawat computer. Binibilang din ang mga pumalyang subok.

#### Ang unang update nang mano-mano

Nakadepende ang paraan ng pag-update sa kung paano na-install ang pi-web sa computer na iyon:

- **Gamit ang [install script](install.md#install-without-the-pi-package), nang wala ang pi package:** patakbuhin ulit ang script, sa sariling terminal ng computer o sa ssh. Hindi para sa iyo ang natitira sa bahaging ito.
- **Gamit ang pi package:** i-update ito sa [karaniwang paraan](install.md#update).
- **Gamit ang setup command ng website:** ituloy ang pagbasa.

Ang program lang ang ini-install ng setup command, nang wala ang pi package, kaya maaaring hindi kilala ng pi doon ang `/pi-web update`. Hintaying wala nang tumatakbong sagot at walang nakabukas na terminal: ihihinto ng update na ito ang mga iyon nang hindi nagtatanong. Pagkatapos, patakbuhin ito sa computer:

```bash
pi install npm:@ygncode/pi-web@beta
~/.pi/agent/bin/pi-web -version
```

- **Gamitin ang sariling terminal ng computer o ang ssh,** hindi ang terminal o session ng pi-web. Doon, ihihinto ng update ang sarili nito sa kalagitnaan. Kung nangyari iyon, patakbuhin ulit ang command sa normal na terminal.
- **Kung lumang bersyon pa rin ang ipinapakita ng ikalawang linya,** hindi pinatakbo ng npm 12 ang installer. Simulan ang pi sa terminal at i-type ang `/pi-web install`.
- **Simula sa beta.55,** puwede mong gamitin sa halip ang button na pang-update sa sariling pi-web ng computer na iyon. Sa mas lumang bersyon, maaaring manatiling patay ang pi-web pagkatapos gamitin ang button na iyon. Sa Linux, sinisimulan ulit ito ng `systemctl --user start pi-remote-control.service`.
- **Kung pinatakbo mo ang setup command nang may `PI_CODING_AGENT_DIR`,** nasa folder na `bin` ng folder na iyon ang program. Gamitin sa halip ang mga command na ito, kasama ang path ng folder na iyon, kung hindi ay magkakaroon ka ng ikalawang pi-web:

```bash
export PI_CODING_AGENT_DIR=/path/to/that/folder
export PI_WEB_INSTALL_DIR="$PI_CODING_AGENT_DIR/bin"
pi install npm:@ygncode/pi-web@beta
"$PI_CODING_AGENT_DIR/bin/pi-web" -version
```

Kung lumang bersyon pa rin ang ipinapakita niyon, simulan ang pi sa parehong terminal at i-type ang `/pi-web install`. Kung wala ang `PI_WEB_INSTALL_DIR`, wala itong makikitang ii-install.

Wala pang sumusubok ng unang update na ito sa Mac.

### Idiskonekta ang isang computer

Alisin ang machine sa **Mga Setting → Mga Machine** sa website. O patakbuhin ito sa computer, at pagkatapos ay alisin ang machine sa website:

```bash
~/.pi/agent/bin/pi-web remote disconnect
```

Kung in-install mo ang pi-web gamit ang script, isulat ang `pi-web` sa halip na `~/.pi/agent/bin/pi-web`.

Kinakansela rin ng pagdiskonekta ang update na naghihintay pa, sa loob ng ilang segundo. Kung aalisin mo ang machine sa website habang offline ito, mangyayari lang iyon kapag kumonekta ulit ito. Magpapatuloy ang update na nagsimula na. [Higit pa tungkol sa command na ito](#the-piremotecontrol-website)

## Ang access token

Nasa `~/.config/pi-web/env` ang token bilang `PI_WEB_TOKEN`.

| Sa pi | Ano ang ginagawa nito |
|---|---|
| `/pi-web token` | Ipinapakita ang token |
| `/pi-web set-token NEW` | Pinapalitan ito. Patakbuhin ang `/pi-web restart` pagkatapos |

Isang beses hinihingi ng browser ang token at tinatandaan ito nang 30 araw. Kapag pinalitan mo ito, kailangang ilagay ang bago sa bawat device. Ganito rin ang paraan para hindi na mabuksan ang pi-web mula sa nawalang phone.

**Kung walang token, sa sarili nitong computer lang sumasagot ang pi-web,** maliban kung gagamitin mo ang `--insecure`. Tinatanggihan nito ang lahat ng dumaraan sa Tailscale o sa isang proxy, gaya ng nginx o Caddy.

**Kung may sarili kang proxy,** dapat nitong ipasa ang address na ginamit sa pagtawag dito: ang `Host` header, kasama ang port. Kung hindi, maaaring bumukas ang pi-web, pero tatanggihan nito ang token na ilalagay mo, mga mensahe, mga `!` command, mga bagong session at mga binagong setting. Maaari ring pumalya ang listahan ng model at ang git.

Puwedeng ipadala ng mga script ang token bilang header, `Authorization: Bearer TOKEN` o `X-Pi-Token: TOKEN`. Para sa karamihan ng script, mas madali ang [pi-web-ctl](pi-web-ctl.md).
