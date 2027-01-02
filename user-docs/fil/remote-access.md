# Buksan ang pi-web mula sa ibang device

Sa sarili mong computer lang nakikinig ang pi-web. Para mabuksan ito mula sa ibang lugar, gamitin ang isa sa mga ito:

| Paraan | Bagay para sa | HTTPS | Mga notification sa phone |
|---|---|---|---|
| [Tailscale](#tailscale) (inirerekomenda) | Sarili mong mga device, kahit saan | Oo | Oo |
| [Network sa bahay o opisina](#your-local-network) | Mabilis na pagsilip mula sa kabilang kuwarto | Hindi | Hindi |
| [SSH tunnel](#ssh-tunnel) | Server na naaabot mo na gamit ang SSH | Hindi | Hindi |
| [Ang website na piremotecontrol](#the-piremotecontrol-website) | Sarili mong mga device, nang walang Tailscale | Oo | Oo. Sa iPhone o iPad, [idagdag muna ang website sa home screen](phone.md#get-a-message-when-pi-is-done) |

> Ang sinumang makapagbukas ng pi-web ay makapagpapatakbo ng mga command sa computer na iyon gamit ang pi. Panatilihing lihim ang token, at huwag ilagay ang pi-web sa pampublikong internet. [Iba pa tungkol sa seguridad](security.md)

## Tailscale

Pinagkokonekta ng [Tailscale](https://tailscale.com) ang mga device mo sa isang pribadong network. Ginagamit ng pi-web ang **Tailscale Serve** para magkaroon doon ng HTTPS address, na mga device lang sa network mo ang makapagbubukas.

1. I-install ang Tailscale sa dalawang device at mag-sign in.
2. Sa [mga setting ng DNS sa admin console](https://login.tailscale.com/admin/dns), i-enable ang MagicDNS at HTTPS Certificates.
3. Sa pi, i-type ang `/pi-web restart`.
4. I-type ang `/remote` para sa code na isa-scan, o `/pi-web status` para sa address.
5. Kung hindi bumukas ang address, patakbuhin ang `tailscale serve status` sa terminal. Dapat nakalista roon ang port 31415. Kung wala, may nalaktawan sa mga hakbang sa itaas.

Ganito ang itsura ng address: `https://your-computer.your-network.ts.net:31415`. Sine-set up ito ng pi-web tuwing magsisimula, basta tumatakbo ang Tailscale at may nakatakdang token. Gumagawa ang installer ng token para sa iyo.

**Sa macOS**, buksan ang Tailscale app, aprubahan ang hinihingi nito, at mag-sign in bago mo i-restart ang pi-web.

**Sa Linux**, maaaring mangailangan ng pahintulot ang `tailscale serve`. Ibigay ito sa user mo nang isang beses:

```bash
sudo tailscale set --operator=$USER
```

**Nananatili ang address sa Tailscale kahit huminto ang pi-web.** Para alisin ito, patakbuhin ang `tailscale serve --https=31415 off`. Idadagdag ulit ito ng pi-web sa susunod na pagsisimula nang may token.

**Gamit na ang port?** Kung may iba nang sine-serve ang Tailscale sa port 31415, hindi ito gagalawin ng pi-web at sasabihin iyon sa log nito. [Palitan ang port ng pi-web](configuration.md#change-the-port).

## Ang iyong local network

Simulan ang pi-web sa address ng computer mo sa network, nang may token:

```bash
TOKEN=$(openssl rand -hex 16); echo "Token: $TOKEN"
PI_WEB_TOKEN=$TOKEN ~/.pi/agent/bin/pi-web --host 192.168.1.50
```

Pagkatapos, buksan ang `http://192.168.1.50:31415` sa kabilang device at ilagay ang token.

- Kung walang token, ayaw magsimula ng pi-web sa ganoong address. Pinapatay ng `--insecure` ang pagsusuring iyon. Kapag ganoon, kahit sino sa network ay makapagpapatakbo ng mga command sa computer mo, kaya pang-test lang ito gamitin. Buksan ang pi-web gamit ang IP address, ang sariling pangalan ng computer, o ang pangalan nito sa Tailscale. Kung walang token, tinatanggihan nito ang ibang pangalan, gaya ng `mini.lan`.
- Hindi naka-encrypt ang koneksyon. Gawin lang ito sa network na pinagkakatiwalaan mo.
- Ihinto muna ang pi-web na tumatakbo sa background, gamit ang `/pi-web stop`.

## SSH tunnel

Kung naaabot mo ang isang computer gamit ang SSH, wala ka nang ibang kailangan:

```bash
ssh -L 31415:127.0.0.1:31415 you@your-server
```

Habang bukas ang koneksyong iyon, ipinapakita ng `http://127.0.0.1:31415` sa computer mo ang pi-web ng server. Kung may pi-web ka sa dalawa, gumamit ng ibang unang port, gaya ng `-L 31500:127.0.0.1:31415`.

## Ang website na piremotecontrol

Magagamit mo ang computer na ito mula sa [app.piremotecontrol.com](https://app.piremotecontrol.com), nang walang Tailscale at walang bukas na port. Ang pi-web mismo ang nagbubukas ng koneksyon sa website. Kung hindi mo gagawin ang mga hakbang sa ibaba, hindi ito kokonekta roon.

**Kailangan mo ng account sa website. Sa ngayon, sa imbitasyon lang makakakuha nito.**

> **Ang sinumang makagamit ng account mo roon ay makagagamit ng chat, mga shell command, Mga Iskedyul at mga file sa computer na ito, taglay ang mga karapatan mo.** Hindi ito sandbox. Maaari rin silang [magsimula ng update ng pi-web](#update-pi-web-from-the-website) dito.
>
> **Nababasa ng website ang lahat ng dumaraan dito:** mga chat, sagot, file at output ng command. Sinasabi nitong wala itong iniimbak sa mga iyon, pero hindi iyon masusuri ng pi-web. Magkonekta lang ng computer kung pinagkakatiwalaan mo ang website. [Kung ano ang iniimbak nito](https://app.piremotecontrol.com/privacy)

1. Sa website, buksan ang **Mga Setting → Mga Machine** at magdagdag ng machine.
2. Patakbuhin sa terminal ng computer na ito ang command na ipinapakita nito.

Maaari ring [magbago ng mga file](#change-files-through-the-website), [magbukas ng terminal](#open-a-terminal-through-the-website) at [mag-update ng pi-web](#update-pi-web-from-the-website) ang website sa computer na ito. Wala itong mga preview.

Ipinapakita ng mga command na ito kung aling website ang puwedeng gumamit sa computer na ito, at pinuputol ang koneksyon:

```bash
~/.pi/agent/bin/pi-web remote status
~/.pi/agent/bin/pi-web remote disconnect
```

Kung ang pi-web mo ay nasa `/usr/local/bin`, kung saan ito inilalagay ng [install script](install.md#install-without-the-pi-package) bago ang Enero 2027, isulat ang `pi-web` sa halip na `~/.pi/agent/bin/pi-web`.

Pinapangalanan ng `disconnect` ang key na inalis nito. Kung wala itong makitang key, o may mga key ng ilang pi-web, wala itong aalisin at sasabihin iyon. Kung ganoon, idagdag ang `--agent-dir` at ang agent folder ng pi-web na tinutukoy mo, halimbawa `--agent-dir ~/.pi/agent`.

Pagka-disconnect, alisin din ang machine sa website. Magsasara ang mga terminal na binuksan sa website, pero tuloy pa rin ang mga sagot, command sa chat at Mga Iskedyul. Ihinto ang mga iyon sa pi-web.

Sa Windows, wala pang nakasubok nito.

### Magbago ng mga file sa website

Sa tab na **Mga File** ng isang session, maaari kang mag-edit at mag-save ng mga text file, gumawa ng mga file at folder, palitan ang pangalan ng mga ito, at magbura ng isang file o isang folder na walang laman. **Sa computer mo mismo nangyayari ito. Nagtatanong muna bago magbura, at permanente ang pagbura.** Sinasabi ito sa iyo ng website nang isang beses sa bawat browser bago nito ialok ang alinman dito.

Kailangan nito ng beta.59 o mas bago sa computer na iyon. Sa mas lumang pi-web, ipinapakita ng website ang mga file, pero walang **I-edit** o **Pamahalaan**, at hindi sinasabi kung bakit.

**Para i-off ito sa isang computer,** buksan ang pi-web sa computer na iyon mismo, hindi ang website. I-off ang **Payagan ang pag-edit sa Mga File** sa **Mga Setting → Iba pang opsyon sa machine**. Ino-off din nito ang mga pagbabago sa tab na Mga File doon. Ipinapakita ng website kung naka-on ito, pero hindi ito mababago roon.

> **Pang-iwas lang sa aksidente ang switch na ito.** Ang sinumang makagamit ng account mo ay maaari pa ring magpabago ng mga file sa pi sa pamamagitan ng chat.

- Hindi mabubuksan o mababago sa Mga File ang mga file na karaniwang may lamang key, gaya ng `.env`, ang folder na `.git`, at ang mga sign-in file ng pi at pi-web.
- Kung nagbago pansamantala ang file sa computer, tatanungin ka muna bago ito palitan ng text mo.
- Kung maputol ang koneksyon habang nagse-save ka, sasabihin ng page na hindi makumpirma ang pag-save. Mananatili ang text mo bilang draft sa tab na iyon ng browser. Kung walang dumating na sagot pagkatapos mong gumawa, magpalit ng pangalan o magbura ng anuman, ilo-load ulit ng page ang folder nang isang beses. Kung pumalya rin iyon, i-refresh ang listahan kapag bumalik na ang koneksyon.

### Magbukas ng terminal sa website

**Naka-on bilang default ang terminal sa bawat nakakonektang computer, kahit sa ikinonekta mo bago ang update na ito.** Nagbubukas ito ng shell sa folder ng session taglay ang mga karapatan ng user mo. Hindi ito nilo-log ng Pi at hindi nito inilalapat ang mga limitasyon nito. Lahat ng tina-type mo roon, pati mga password, ay dumaraan sa website.

Binabalaan ka ng website sa unang beses na maging available ang terminal para sa isang computer sa browser na iyon. Ipinapakita ng command nito ang karaniwang lokasyon ng pi package sa macOS at Linux, `~/.pi/agent/bin/pi-web`, hindi ang path sa computer mo.

Pagkatapos mag-update, patakbuhin ang `pi-web remote terminal off` sa nakakonektang computer, gamit ang buong path ng na-update na program. Maaaring mauna sa path mo ang mas lumang kopya. Kapag kumonekta ang pi-web nang naka-on ang terminal, ipini-print ng log nito sa computer na iyon ang eksaktong command. Ipini-print din ito ng `remote connect` bago kumonekta. Wala ang command na ito sa beta.52 at beta.53.

Magsasara sa loob ng ilang segundo ang mga bukas na terminal ng website, kahit hindi maabot ng pi-web ang website. Mananatiling naka-off ito pagkatapos ng update o kapag kumonekta ka ulit gamit ang parehong agent folder. Hindi nito ino-off ang mga terminal sa sarili mong pi-web. Kapag in-off ang **Mga Setting → Terminal** sa pi-web na iyon, naka-off din ang mga terminal ng website habang naka-off ang setting.

Hindi napipigilan ng pag-off ng mga terminal ng website ang taong may access sa account mo na magpatakbo ng mga command sa chat. Hindi apektado ang mga computer na hindi mo ikinonekta.

### I-update ang pi-web mula sa website

Ipinapakita ng **Mga Setting → Mga Machine** sa website kung may mas bagong pi-web na makukuha ang isang nakakonektang computer, at may button ito para i-update iyon.

**Ang sinumang naka-sign in sa account mo ay makapagsisimula ng update sa bawat nakakonektang computer,** pati sa ikinonekta mo noon pa. Walang setting na nag-o-off nito. Kung ayaw mo nito, [i-disconnect ang computer](#disconnect-a-computer).

**Nire-restart ng update ang pi-web.** Maaari nitong ihinto ang mga sagot na kasalukuyang ginagawa at isara ang lahat ng bukas na terminal, pati ang mga binuksan mo sa sarili mong pi-web. Maaari ring matapos ang mga program na sinimulan ng pi sa background, gaya ng dev server o mahabang build. Binabalaan ka ng page tungkol doon. Kung beta.60 o mas bago ang nasa computer, hinihintay rin ng **Mag-update kapag tapos na ang mga ito** ang mga background job na gigising sa pi kapag natapos. Alam lang ng pi-web ang mga iniuulat ng isang extension ng pi, at habang bukas lang ang pi para sa mga ito, hanggang dalawang oras pagkatapos ng huling sagot nito. Hindi nito hinihintay ang ibang program. [Sa Linux](install.md#on-linux-sessions-go-on-while-pi-web-restarts), at [sa Mac](install.md#on-a-mac-they-go-on-too) mula beta.65, maaaring magpatuloy ang mga session at terminal habang may update.

Makahihiling lang ng update ang website. Hindi ito makapipili ng bersyon o pagkukunan. Ang computer mo mismo ang kumukuha ng pinakabagong release na na-publish namin, at sinusuri nitong ang sariling proseso ng pag-release ng pi-web ang nag-build nito. Kung pumalya ang pagsusuring iyon o hindi magawa, walang mai-install. Hindi nito nililimitahan ang taong may hawak ng account mo: maaari pa rin silang magpatakbo ng mga command doon sa chat.

Gumagana ito mula beta.58. I-update muna sa computer mismo ang mas lumang pi-web: sa [karaniwang paraan](install.md#update), o [gamit ang command na ito](#the-first-update-by-hand) kung sinet up mo ito gamit ang command ng website.

1. Sa website, buksan ang **Mga Setting → Mga Machine**. Sa unang beses sa bawat browser, basahin ang paunawa at kumpirmahin ito. Walang button hangga't hindi mo ito nagagawa.
2. Piliin ang **I-update** sa tabi ng isang computer, o **I-update lahat**.
3. Kung may mga sagot na ginagawa pa o mga bukas na terminal doon, papangalanan ang mga ito ng page. Piliin kung ano ang mangyayari sa mga ito:
   - Ang **Mag-update kapag tapos na ang mga ito** ang nakapili sa simula. Naghihintay ito hanggang wala nang gumagana, nang hanggang 24 na oras. Tinatapos ng **Huwag i-update** ang paghihintay. Gayundin ang pag-restart ng pi-web, o ang update na sinimulan mo sa computer mismo.
   - Tinatapos ng **Ihinto ang mga ito at mag-update na ngayon** ang mga ito.

Ang pinapatakbo lang ng pi-web ang binibilang. Tuloy ang pi na nasa sarili nitong terminal, at hindi ito hinihintay ng update.

Lumalabas ang **I-update lahat** kapag higit sa isang computer ang may update. Isa-isa nitong ina-update ang mga ito. Kung may pumalya, o isinara mo ang page, hindi na maa-update ang iba pa.

**Kung hindi magsimula ang bagong bersyon,** kusang babalik ang computer sa luma pagkalipas ng mga dalawang minuto, at sasabihin iyon ng page. Hindi na masisimulan ulit ng website ang bersyong iyon doon. Hintayin ang susunod na release, o mag-update sa computer mismo.

- Hindi binabawi ang bersyong nagsimula pero huminto kalaunan.
- Kung mamatay ang computer pagkatapos na pagkatapos ng restart at hindi magsimula ang bagong bersyon, walang babawi rito. [I-install ulit ang pi-web](install.md) doon.
- Kung pumalya ang pagbalik, mananatiling patay ang pi-web, at offline lang ang ipapakita ng website para sa computer.
- Wala pang nakasubok ng update gamit ang button na ito sa Mac.

Ang **Awtomatikong mag-update,** na nasa mga opsyon ng bawat computer sa **Mga Setting → Mga Machine** (ang arrow sa kanan), ay hinahayaan ang computer na iyon na mag-update nang kusa sa gabi. Sa computer na may beta.64 o mas bago, naka-on ito maliban kung i-off mo. May paunawang magsasabi nito, sa website o sa pi-web sa computer na iyon, nang hindi bababa sa 24 na oras bago ang unang update. Sa beta.63, naka-off ito hanggang i-on mo. [Kung kailan ito nag-a-update, at kung ano ang sinasabi nito pagkatapos](install.md#update-automatically) ay kapareho ng sa pi-web mismo. Hindi namin ito mapapalitan para sa iyo, at ipinapakita ng talaan ng account mo ang bawat pagbabagong hiniling dito. Kung magdi-disconnect ka ng computer, mananatili ang switch sa kasalukuyang ayos: i-off muna ito, o i-off sa pi-web sa computer na iyon. Walang ganitong switch ang mas lumang pi-web.

**Hindi ma-a-update ng website ang mga ito:**

| pi-web | Ang gagawin |
|---|---|
| Sa Windows, o may sarili kang `npmCommand` sa mga setting ng pi | Patakbuhin ang `/pi-web update` sa pi roon |
| Na-install gamit ang [script, nang walang pi package](install.md#install-without-the-pi-package) | Patakbuhin ulit ang script doon. Hindi binabago ng `/pi-web update` ang program na ito |
| Nasa ibang agent folder (`PI_CODING_AGENT_DIR`) | I-update ito [gamit ang command para roon](#the-first-update-by-hand) |
| Sinabihan ang npm na huwag patakbuhin ang installer ng pi-web (`allowScripts`) | Patakbuhin ang `/pi-web update` sa pi roon, pagkatapos ay `/pi-web install` |
| Hindi pinapatakbo ng isang service, halimbawa ay sinimulan nang mano-mano | I-update ito sa computer mismo |
| Naka-pin sa isang bersyon sa mga setting ng pi | Patakbuhin ang `/pi-web update` sa pi roon nang isang beses. Pagkatapos noon, gagana na ito mula sa website |

Hanggang tatlong beses lang kada oras makasusubok ang website sa bawat computer. Binibilang din ang mga pagsubok na pumalya.

#### Ang unang update nang mano-mano

Depende sa kung paano na-install ang pi-web sa computer na iyon ang paraan ng pag-update:

- **Gamit ang [install script](install.md#install-without-the-pi-package), nang walang pi package:** patakbuhin ulit ang script, sa sariling terminal ng computer o sa ssh. Hindi para sa iyo ang natitirang bahagi nito.
- **Gamit ang pi package:** i-update ito sa [karaniwang paraan](install.md#update).
- **Gamit ang setup command ng website:** ituloy ang pagbasa.

Program lang ang ini-install ng mga naunang bersyon ng setup command, nang walang pi package, kaya maaaring hindi kilala ng pi roon ang `/pi-web update`. Idinadagdag ng command ngayon ang package. Maghintay hanggang walang sagot na ginagawa at walang bukas na terminal: ihihinto ng update na ito ang mga iyon nang hindi nagtatanong. Pagkatapos, patakbuhin ito sa computer:

```bash
pi install npm:@ygncode/pi-web@beta
~/.pi/agent/bin/pi-web -version
```

- **Gamitin ang sariling terminal ng computer o ssh,** hindi ang terminal o session ng pi-web. Doon, ihihinto ng update ang sarili nito sa kalagitnaan. Kung nangyari iyon, patakbuhin ulit ang command sa karaniwang terminal.
- **Kung lumang bersyon pa rin ang ipinapakita ng ikalawang linya,** hindi pinatakbo ng npm 12 ang installer. Simulan ang pi sa terminal at i-type ang `/pi-web install`.
- **Mula beta.55,** maaari mo nang gamitin ang update button sa sariling pi-web ng computer na iyon. Sa mas lumang bersyon, maaaring manatiling patay ang pi-web pagkatapos ng button na iyon. Sa Linux, pinapaandar ulit ito ng `systemctl --user start pi-remote-control.service`.
- **Kung pinatakbo mo ang setup command nang may `PI_CODING_AGENT_DIR`,** nasa folder na `bin` ng folder na iyon ang program. Ito ang mga command na gamitin, kasama ang path ng folder na iyon, dahil kung hindi, magkakaroon ka ng ikalawang pi-web:

```bash
export PI_CODING_AGENT_DIR=/path/to/that/folder
export PI_WEB_INSTALL_DIR="$PI_CODING_AGENT_DIR/bin"
pi install npm:@ygncode/pi-web@beta
"$PI_CODING_AGENT_DIR/bin/pi-web" -version
```

Kung lumang bersyon pa rin ang ipinapakita, simulan ang pi sa parehong terminal at i-type ang `/pi-web install`. Kung wala ang `PI_WEB_INSTALL_DIR`, wala itong makikitang i-install.

Wala pang nakasubok ng unang update na ito sa Mac.

### Mag-disconnect ng computer

Alisin ang machine sa **Mga Setting → Mga Machine** sa website. O patakbuhin ito sa computer, at alisin ang machine sa website pagkatapos:

```bash
~/.pi/agent/bin/pi-web remote disconnect
```

Kung ang pi-web mo ay nasa `/usr/local/bin`, isulat ang `pi-web` sa halip na `~/.pi/agent/bin/pi-web`.

Kinakansela rin ng pag-disconnect, sa loob ng ilang segundo, ang update na naghihintay pa. Kung aalisin mo ang machine sa website habang offline ito, mangyayari lang iyon kapag kumonekta ulit ito. Tuloy ang update na nagsimula na. [Iba pa tungkol sa command na ito](#the-piremotecontrol-website)

## Ang access token

Ang token ay nasa `~/.config/pi-web/env` bilang `PI_WEB_TOKEN`.

| Sa pi | Ang ginagawa nito |
|---|---|
| `/pi-web token` | Ipinapakita ang token |
| `/pi-web set-token NEW` | Pinapalitan ito. Patakbuhin ang `/pi-web restart` pagkatapos |

Minsan lang hinihingi ng browser ang token at tinatandaan ito nang 30 araw. Kapag pinalitan mo ito, kailangang ilagay ng bawat device ang bago. Ganito mo rin haharangin ang nawalang phone para hindi na nito mabuksan ang pi-web.

**Kung walang token, sa sariling computer lang nito sumasagot ang pi-web,** maliban kung gagamit ka ng `--insecure`. Tinatanggihan nito ang lahat ng dumaraan sa Tailscale o sa proxy, gaya ng nginx o Caddy.

**Ang sarili mong proxy** ay kailangang magpasa ng address na ginamit sa pagtawag dito: ang header na `Host`, kasama ang port. Kung hindi, maaaring bumukas ang pi-web, pero tatanggihan nito ang token na ilalagay mo, mga mensahe, mga `!` command, mga bagong session at mga binagong setting. Maaari ring pumalya ang listahan ng model at ang git.

Maipapadala ng mga script ang token bilang header, `Authorization: Bearer TOKEN` o `X-Pi-Token: TOKEN`. Para sa karamihan ng script, mas madali ang [pi-web-ctl](pi-web-ctl.md).
