# Buksan ang pi-web mula sa ibang device

Sa sarili mong computer lang nakikinig ang pi-web. Para mabuksan ito mula sa ibang lugar, gamitin ang isa sa mga ito:

| Paraan | Bagay para sa | HTTPS | Mga notification sa phone |
|---|---|---|---|
| [Tailscale](#tailscale) (inirerekomenda) | Sarili mong mga device, kahit saan | Oo | Oo |
| [Ang network mo sa bahay o opisina](#your-local-network) | Mabilisang pagsilip mula sa kabilang kuwarto | Hindi | Hindi |
| [SSH tunnel](#ssh-tunnel) | Server na naaabot mo na sa SSH | Hindi | Hindi |
| [Ang website na piremotecontrol](#the-piremotecontrol-website) | Sarili mong mga device, nang walang Tailscale | Oo | Oo. Sa iPhone o iPad, [idagdag muna ang website sa home screen](phone.md#get-a-message-when-pi-is-done) |

> Sinumang makakapagbukas ng pi-web ay puwedeng magpatakbo ng mga command sa computer na iyon sa pamamagitan ng pi. Panatilihing lihim ang token, at huwag ilagay ang pi-web sa pampublikong internet. [Higit pa tungkol sa seguridad](security.md)

## Tailscale

Pinagkokonekta ng [Tailscale](https://tailscale.com) ang mga device mo sa isang pribadong network. Ginagamit ng pi-web ang **Tailscale Serve** para makakuha roon ng HTTPS address na mga device lang sa network mo ang makakapagbukas.

1. I-install ang Tailscale sa parehong device at mag-sign in.
2. Sa [mga DNS setting ng admin console](https://login.tailscale.com/admin/dns), i-enable ang MagicDNS at HTTPS Certificates.
3. Sa pi, i-type ang `/pi-web restart`.
4. I-type ang `/remote` para sa code na isa-scan, o `/pi-web status` para sa address.
5. Kung hindi bumukas ang address, patakbuhin ang `tailscale serve status` sa terminal. Dapat nakalista roon ang port 31415. Kung wala, may kulang sa mga hakbang sa itaas.

Ganito ang hitsura ng address: `https://your-computer.your-network.ts.net:31415`. Sine-set up ito ng pi-web sa bawat pagsisimula, basta tumatakbo ang Tailscale at may nakatakdang token. Ang installer ang gumagawa ng token para sa iyo.

**Sa macOS**, buksan ang Tailscale app, aprubahan ang mga hinihingi nito at mag-sign in bago mo i-restart ang pi-web.

**Sa Linux**, maaaring mangailangan ng pahintulot ang `tailscale serve`. Ibigay ito sa user mo nang isang beses:

```bash
sudo tailscale set --operator=$USER
```

**Nananatili ang address sa Tailscale kapag huminto ang pi-web.** Para alisin ito, patakbuhin ang `tailscale serve --https=31415 off`. Idaragdag itong muli ng pi-web sa susunod na pagsisimula nang may token.

**May gumagamit na ng port?** Kung may iba nang sine-serve ang Tailscale sa port 31415, hindi ito gagalawin ng pi-web at sasabihin iyon sa log nito. [Palitan ang port ng pi-web](configuration.md#change-the-port).

## Ang lokal mong network

Simulan ang pi-web sa address ng computer mo sa network, nang may token:

```bash
TOKEN=$(openssl rand -hex 16); echo "Token: $TOKEN"
PI_WEB_TOKEN=$TOKEN ~/.pi/agent/bin/pi-web --host 192.168.1.50
```

Pagkatapos, buksan ang `http://192.168.1.50:31415` sa kabilang device at ilagay ang token.

- Kung walang token, tumatanggi ang pi-web na magsimula sa ganoong address. Pinapatay ng `--insecure` ang pagsusuring iyon. Kapag ganoon, sinuman sa network ay puwedeng magpatakbo ng mga command sa computer mo, kaya gamitin lang ito sa mga test. Buksan ang pi-web sa ganitong kaso gamit ang IP address, ang sariling pangalan ng computer o ang pangalan nito sa Tailscale. Kapag walang token, tinatanggihan nito ang ibang pangalan, gaya ng `mini.lan`.
- Hindi naka-encrypt ang koneksyon. Gawin lang ito sa network na pinagkakatiwalaan mo.
- Ihinto muna ang pi-web na tumatakbo sa background, gamit ang `/pi-web stop`.

## SSH tunnel

Kung naaabot mo ang isang computer sa SSH, wala ka nang ibang kailangan:

```bash
ssh -L 31415:127.0.0.1:31415 you@your-server
```

Habang bukas ang koneksyong iyon, ipinapakita ng `http://127.0.0.1:31415` sa computer mo ang pi-web ng server. Kung pinapatakbo mo ang pi-web sa pareho, gumamit ng ibang unang port, gaya ng `-L 31500:127.0.0.1:31415`.

## Ang website na piremotecontrol

Magagamit mo ang computer na ito mula sa [app.piremotecontrol.com](https://app.piremotecontrol.com), nang walang Tailscale at walang bukas na port. Ang pi-web mismo ang nagbubukas ng koneksyon papunta sa website. Kung hindi gagawin ang mga hakbang sa ibaba, hindi ito kailanman kumokonekta roon.

**Kailangan mo ng account sa website. Sa ngayon, sa imbitasyon lang makakakuha nito.**

> **Sinumang makakagamit ng account mo roon ay makakagamit ng chat, mga shell command, mga iskedyul at mga file sa computer na ito, nang may mga karapatan mo.** Hindi ito sandbox. Puwede rin silang [magsimula ng update ng pi-web](#update-pi-web-from-the-website) dito.
>
> **Nababasa ng website ang dumadaan dito:** mga chat, sagot, file at output ng command. Sinasabi nitong wala itong iniimbak sa mga iyon, pero hindi iyon matitiyak ng pi-web. Magkonekta lang ng computer kung pinagkakatiwalaan mo ang website. [Ano ang iniimbak nito](https://app.piremotecontrol.com/privacy)

1. Sa website, buksan ang **Mga Setting → Mga Machine** at magdagdag ng machine.
2. Patakbuhin ang command na ipinapakita nito sa terminal sa computer na ito.

Puwede ring [magbago ng mga file](#change-files-through-the-website), [magbukas ng terminal](#open-a-terminal-through-the-website) at [mag-update ng pi-web](#update-pi-web-from-the-website) ang website sa computer na ito. Wala itong mga preview.

Ipinapakita ng mga command na ito kung aling website ang puwedeng gumamit sa computer na ito, at tinatapos ang koneksyon:

```bash
~/.pi/agent/bin/pi-web remote status
~/.pi/agent/bin/pi-web remote disconnect
```

Kung in-install mo ang pi-web sa macOS o Linux [nang wala ang pi package](install.md#install-without-the-pi-package), isulat ang `pi-web` sa halip na `~/.pi/agent/bin/pi-web`.

Sinasabi ng `disconnect` kung aling key ang inalis nito. Kung wala itong mahanap na key, o kung mga key ng ilang pi-web ang mahanap nito, wala itong aalisin at sasabihin iyon. Kapag ganoon, idagdag ang `--agent-dir` at ang agent folder ng pi-web na tinutukoy mo, halimbawa `--agent-dir ~/.pi/agent`.

Pagkatapos mong magdiskonekta, alisin din ang machine sa website. Magsasara ang mga terminal na binuksan sa website, pero patuloy na tatakbo ang mga sagot, chat command at iskedyul. Ihinto ang mga iyon sa pi-web.

Sa Windows, wala pang sumusubok nito.

### Magbago ng mga file sa pamamagitan ng website

Sa tab na **Mga File** ng isang session, puwede kang mag-edit at mag-save ng mga text file, gumawa ng mga file at folder, palitan ang pangalan ng mga ito, at mag-delete ng isang file o isang walang-lamang folder. **Nangyayari ito sa computer mo. Nagtatanong muna bago mag-delete, at permanente ito.** Isang beses itong sinasabi sa iyo ng website sa bawat browser bago nito ialok ang alinman dito.

Kailangan nito ng beta.59 o mas bago sa computer na iyon. Kung mas luma ang pi-web, ipinapakita ng website ang mga file, pero walang **I-edit** o **Pamahalaan**, at hindi sinasabi kung bakit.

**Para patayin ito sa isang computer,** buksan ang pi-web sa computer na iyon mismo, hindi ang website. I-off ang **Payagan ang pag-edit sa Mga File** sa **Mga Setting → Iba pang opsyon sa machine**. Pinapatay rin nito ang mga pagbabago sa tab na Mga File doon. Ipinapakita ng website kung naka-on ito, pero hindi nito iyon mababago.

> **Mga aksidente lang ang pinipigilan ng switch na ito.** Sinumang makakagamit ng account mo ay puwede pa ring magpabago ng mga file sa pi sa pamamagitan ng chat.

- Hindi mabubuksan o mababago sa Mga File ang mga file na karaniwang may lamang mga key, gaya ng `.env`, ang folder na `.git`, at ang mga file sa pag-sign in ng pi at pi-web.
- Kung nagbago ang file sa computer habang nag-e-edit ka, tatanungin ka muna bago ito palitan ng text mo.
- Kung maputol ang koneksyon habang nagse-save ka, sasabihin ng page na hindi makumpirma ang pag-save. Mananatili ang text mo bilang draft sa tab na iyon ng browser. Kung walang dumating na sagot pagkatapos mong gumawa, magpalit ng pangalan o mag-delete ng anuman, isang beses na ilo-load muli ng page ang folder. Kung pumalya rin iyon, i-refresh ang listahan kapag bumalik na ang koneksyon.

### Magbukas ng terminal sa pamamagitan ng website

**Naka-on ang terminal bilang default sa bawat nakakonektang computer, kahit sa ikinonekta mo bago ang update na ito.** Nagbubukas ito ng shell sa folder ng session nang may mga karapatan ng user mo. Hindi ito inila-log ng pi at hindi inilalapat dito ang mga limitasyon ng pi. Dumadaan sa website ang lahat ng tina-type mo roon, pati mga password.

Binabalaan ka ng website sa unang pagkakataong magkaroon ng available na terminal para sa isang computer sa browser na iyon. Ipinapakita ng command nito ang karaniwang lokasyon ng pi package sa macOS at Linux, `~/.pi/agent/bin/pi-web`, hindi ang path sa computer mo.

Pagkatapos mag-update, patakbuhin ang `pi-web remote terminal off` sa nakakonektang computer, gamit ang buong path ng na-update na program. Maaaring may mas lumang kopya na nauuna sa path mo. Kapag kumonekta ang pi-web nang naka-on ang terminal, ipinapakita ng log nito sa computer na iyon ang eksaktong command. Ipinapakita rin ito ng `remote connect` bago kumonekta. Wala ang command na ito sa beta.52 o beta.53.

Nagsasara sa loob ng ilang segundo ang mga bukas na terminal ng website, kahit hindi maabot ng pi-web ang website. Mananatiling naka-off ang pinili mo pagkatapos ng update o kung kumonekta kang muli gamit ang parehong agent folder. Hindi nito pinapatay ang mga terminal sa sarili mong pi-web. Kapag in-off mo ang **Mga Setting → Terminal** sa pi-web na iyon, naka-off din ang mga terminal ng website habang naka-off ang setting.

Kahit naka-off ang mga terminal ng website, ang may access sa account mo ay makakapagpatakbo pa rin ng mga command sa pamamagitan ng chat. Hindi apektado ang mga computer na hindi mo ikinonekta.

### I-update ang pi-web mula sa website

Ipinapakita ng **Mga Setting → Mga Machine** sa website kung may makukuhang mas bagong pi-web ang isang nakakonektang computer, at may button doon para i-update ito.

**Sinumang naka-sign in sa account mo ay puwedeng magsimula ng update ng bawat nakakonektang computer,** pati ng ikinonekta mo noon pa. Walang setting na pumapatay nito. Kung ayaw mo nito, [idiskonekta ang computer](#disconnect-a-computer).

**Nire-restart ng update ang pi-web.** Maaari nitong ihinto ang mga sagot na tumatakbo at isara ang bawat bukas na terminal, pati ang mga binuksan mo sa sarili mong pi-web. Maaari ring matapos ang mga program na sinimulan ng pi sa background, gaya ng dev server o mahabang build. Binabalaan ka ng page tungkol dito. Kung beta.60 o mas bago ang nasa computer, hinihintay rin ng **Mag-update kapag tapos na ang mga ito** ang mga background job na gigising sa pi kapag natapos ang mga iyon. Ang alam lang ng pi-web ay ang mga iniuulat ng isang extension ng pi, at habang bukas lang ang pi para sa mga iyon, hanggang dalawang oras lang pagkatapos ng huling sagot nito. Hindi nito hinihintay ang ibang program.

Ang website ay puwede lang humiling ng update. Hindi ito makakapili ng bersyon o pagkukunan. Ang computer mo mismo ang kumukuha ng pinakabago naming inilabas na release, at sinusuri nito na ang sariling proseso ng pag-release ng pi-web ang nag-build nito. Kung pumalya o hindi magawa ang pagsusuring iyon, walang i-install. Hindi nito nililimitahan ang taong may hawak ng account mo: puwede pa rin naman siyang magpatakbo ng mga command doon sa pamamagitan ng chat.

Gumagana ito simula sa beta.58. I-update muna ang mas lumang pi-web sa computer mismo: [sa karaniwang paraan](install.md#update), o [gamit ang command na ito](#the-first-update-by-hand) kung na-set up mo ito gamit ang sariling command ng website.

1. Sa website, buksan ang **Mga Setting → Mga Machine**. Sa unang pagkakataon sa bawat browser, basahin ang abiso at kumpirmahin ito. Bago iyon, walang button.
2. Piliin ang **I-update** sa tabi ng isang computer, o ang **I-update lahat**.
3. Kung may mga sagot na tumatakbo o mga terminal na bukas doon, tutukuyin ng page ang mga iyon. Piliin kung ano ang mangyayari sa mga ito:
   - Ang **Mag-update kapag tapos na ang mga ito** ang nakapili sa simula. Naghihintay ito hanggang wala nang tumatakbo, nang hanggang 24 na oras. Tinatapos ng **Huwag i-update** ang paghihintay. Ganoon din ang pag-restart ng pi-web, o ang update na sinimulan mo sa computer mismo.
   - Tinatapos ng **Ihinto ang mga ito at mag-update na ngayon** ang mga ito.

Ang pinapatakbo lang ng pi-web ang binibilang. Nagpapatuloy ang pi na nasa sarili nitong terminal, at hindi ito hinihintay ng update.

Lumalabas ang **I-update lahat** kapag higit sa isang computer ang may update. Isa-isa nitong ina-update ang mga ito. Kung may pumalya, o kung isara mo ang page, hindi maa-update ang mga natitira.

**Kung hindi magsimula ang bagong bersyon,** kusang babalik ang computer sa luma pagkalipas ng mga dalawang minuto, at sasabihin iyon ng page. Hindi na masisimulan muli ng website ang bersyong iyon doon. Hintayin ang susunod na release, o mag-update sa computer mismo.

- Hindi ibinabalik sa luma ang bersyong nagsimula pero huminto kalaunan.
- Kung mamatay ang computer pagkatapos na pagkatapos ng restart at hindi magsimula ang bagong bersyon, walang magbabalik nito sa luma. [I-install muli ang pi-web](install.md) doon.
- Kung pumalya ang pagbalik sa luma, mananatiling patay ang pi-web, at offline lang ang ipapakita ng website para sa computer.
- Wala pang sumusubok ng update gamit ang button na ito sa Mac.

Ang **Update automatically,** sa mga opsyon ng bawat computer sa **Mga Setting → Mga Machine** (ang arrow sa kanan), ay hinahayaan ang computer na iyon na i-update ang sarili nito sa gabi. Naka-off ito hanggang i-on mo. [Kung kailan ito nag-a-update, at ano ang sinasabi nito pagkatapos](install.md#update-automatically) ay pareho ng sa pi-web mismo. Hindi namin ito mao-on para sa iyo, at ipinapakita ng record ng account mo ang bawat pagbabagong hiniling dito. Kung ididiskonekta mo ang isang computer, mananatili ang switch sa kung ano ito: i-off muna ito, o i-off ito sa pi-web sa computer na iyon. Walang ganitong switch ang mas lumang pi-web.

**Hindi maa-update ng website ang mga ito:**

| pi-web | Ano ang gagawin |
|---|---|
| Nasa Windows, o may sarili mong `npmCommand` sa mga setting ng pi | Patakbuhin ang `/pi-web update` sa pi doon |
| Na-install gamit ang [script, nang wala ang pi package](install.md#install-without-the-pi-package) | Patakbuhin muli ang script doon. Hindi binabago ng `/pi-web update` ang program na ito |
| Nasa ibang agent folder (`PI_CODING_AGENT_DIR`) | I-update ito [gamit ang command para doon](#the-first-update-by-hand) |
| Sinabihan ang npm na huwag patakbuhin ang installer ng pi-web (`allowScripts`) | Patakbuhin ang `/pi-web update` sa pi doon, pagkatapos ang `/pi-web install` |
| Hindi pinapatakbo ng isang service, halimbawa manu-manong sinimulan | I-update ito sa computer mismo |
| Pinananatili sa iisang bersyon sa mga setting ng pi | Patakbuhin ang `/pi-web update` sa pi doon nang isang beses. Pagkatapos niyon, gagana na ito mula sa website |

Hanggang tatlong beses lang kada oras puwedeng sumubok ang website sa bawat computer. Binibilang din ang mga pumalyang pagsubok.

#### Ang unang manu-manong update

Nakadepende ang paraan ng pag-update sa kung paano na-install ang pi-web sa computer na iyon:

- **Gamit ang [install script](install.md#install-without-the-pi-package), nang wala ang pi package:** patakbuhin muli ang script, sa sariling terminal ng computer o sa ssh. Hindi para sa iyo ang natitira sa bahaging ito.
- **Gamit ang pi package:** i-update ito [sa karaniwang paraan](install.md#update).
- **Gamit ang setup command ng website:** magpatuloy sa pagbabasa.

Ang program lang ang ini-install ng setup command, nang wala ang pi package, kaya maaaring hindi alam ng pi doon ang `/pi-web update`. Maghintay hanggang walang tumatakbong sagot at walang bukas na terminal: inihihinto ng update na ito ang mga iyon nang hindi nagtatanong. Pagkatapos, patakbuhin ito sa computer:

```bash
pi install npm:@ygncode/pi-web@beta
~/.pi/agent/bin/pi-web -version
```

- **Gamitin ang sariling terminal ng computer o ssh,** hindi ang terminal o session ng pi-web. Doon, ihihinto ng update ang sarili nito sa kalagitnaan. Kung nangyari iyon, patakbuhin muli ang command sa normal na terminal.
- **Kung lumang bersyon pa rin ang ipinapakita ng ikalawang linya,** hindi pinatakbo ng npm 12 ang installer. Simulan ang pi sa terminal at i-type ang `/pi-web install`.
- **Simula sa beta.55,** puwede mong gamitin na lang ang button na pang-update sa sariling pi-web ng computer na iyon. Sa mas lumang bersyon, maaaring manatiling patay ang pi-web pagkatapos gamitin ang button na iyon. Sa Linux, sinisimulan itong muli ng `systemctl --user start pi-remote-control.service`.
- **Kung pinatakbo mo ang setup command nang may `PI_CODING_AGENT_DIR`,** nasa folder na `bin` ng folder na iyon ang program. Gamitin na lang ang mga command na ito, gamit ang path ng folder na iyon, kung hindi ay magkakaroon ka ng ikalawang pi-web:

```bash
export PI_CODING_AGENT_DIR=/path/to/that/folder
export PI_WEB_INSTALL_DIR="$PI_CODING_AGENT_DIR/bin"
pi install npm:@ygncode/pi-web@beta
"$PI_CODING_AGENT_DIR/bin/pi-web" -version
```

Kung lumang bersyon pa rin ang ipinapakita niyon, simulan ang pi sa parehong terminal at i-type ang `/pi-web install`. Kung wala ang `PI_WEB_INSTALL_DIR`, wala itong mahahanap na i-install.

Wala pang sumusubok ng unang update na ito sa Mac.

### Magdiskonekta ng computer

Alisin ang machine sa **Mga Setting → Mga Machine** sa website. O patakbuhin ito sa computer, at alisin ang machine sa website pagkatapos:

```bash
~/.pi/agent/bin/pi-web remote disconnect
```

Kung in-install mo ang pi-web gamit ang script, isulat ang `pi-web` sa halip na `~/.pi/agent/bin/pi-web`.

Kinakansela rin ng pagdiskonekta ang update na naghihintay pa, sa loob ng ilang segundo. Kung aalisin mo ang machine sa website habang offline ito, mangyayari lang iyon kapag kumonekta itong muli. Magpapatuloy ang update na nagsimula na. [Higit pa tungkol sa command na ito](#the-piremotecontrol-website)

## Ang access token

Nasa `~/.config/pi-web/env` ang token bilang `PI_WEB_TOKEN`.

| Sa pi | Ano ang ginagawa nito |
|---|---|
| `/pi-web token` | Ipinapakita ang token |
| `/pi-web set-token NEW` | Pinapalitan ito. Patakbuhin ang `/pi-web restart` pagkatapos |

Isang beses hinihingi ng browser ang token at tinatandaan ito nang 30 araw. Pagkatapos mo itong palitan, kailangang ilagay ang bago sa bawat device. Ganito mo rin mapipigilan ang isang nawawalang phone na makapagbukas ng pi-web.

**Kung walang token, sa sarili lang nitong computer sumasagot ang pi-web,** maliban kung gagamitin mo ang `--insecure`. Tinatanggihan nito ang lahat ng dumarating sa pamamagitan ng Tailscale o ng proxy, gaya ng nginx o Caddy.

**Kung may sarili kang proxy,** kailangan nitong ipasa ang address na ginamit sa pagtawag dito: ang `Host` header, kasama ang port. Kung hindi, maaaring bumukas ang pi-web, pero tatanggihan nito ang token na inilalagay mo, mga mensahe, mga `!` command, mga bagong session at mga binagong setting. Maaari ring pumalya ang listahan ng mga model at ang git.

Puwedeng ipadala ng mga script ang token bilang header, `Authorization: Bearer TOKEN` o `X-Pi-Token: TOKEN`. Para sa karamihan ng mga script, mas madali ang [pi-web-ctl](pi-web-ctl.md).
