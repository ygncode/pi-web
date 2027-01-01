# Buksan ang pi-web mula sa ibang device

Nakikinig lang ang pi-web sa sarili mong computer. Para mabuksan ito mula sa ibang lugar, gamitin ang isa sa mga ito:

| Paraan | Bagay para sa | HTTPS | Mga notification sa phone |
|---|---|---|---|
| [Tailscale](#tailscale) (inirerekomenda) | Sarili mong mga device, kahit saan | Oo | Oo |
| [Network sa bahay o opisina](#your-local-network) | Mabilisang pagsilip mula sa kabilang kuwarto | Hindi | Hindi |
| [SSH tunnel](#ssh-tunnel) | Server na naaabot mo na gamit ang SSH | Hindi | Hindi |
| [Ang website ng piremotecontrol](#the-piremotecontrol-website) | Sarili mong mga device, nang walang Tailscale | Oo | Oo. Sa iPhone o iPad, [idagdag muna ang website sa home screen](phone.md#get-a-message-when-pi-is-done) |

> Kung sino man ang makapagbukas ng pi-web ay makakapagpatakbo ng mga command sa computer na iyon gamit ang pi. Panatilihing lihim ang token, at huwag ilagay ang pi-web sa pampublikong internet. [Higit pa tungkol sa seguridad](security.md)

## Tailscale

Ikinokonekta ng [Tailscale](https://tailscale.com) ang mga device mo sa isang pribadong network. Ginagamit ng pi-web ang **Tailscale Serve** para magkaroon doon ng HTTPS address, na mga device lang sa network mo ang makakapagbukas.

1. I-install ang Tailscale sa parehong device at mag-sign in.
2. Sa [mga DNS setting ng admin console](https://login.tailscale.com/admin/dns), i-enable ang MagicDNS at HTTPS Certificates.
3. Sa pi, i-type ang `/pi-web restart`.
4. I-type ang `/remote` para sa code na ii-scan, o ang `/pi-web status` para sa address.
5. Kung hindi bumubukas ang address, patakbuhin ang `tailscale serve status` sa terminal. Dapat nakalista roon ang port 31415. Kung wala, may nalaktawan sa mga hakbang sa itaas.

Ganito ang itsura ng address: `https://your-computer.your-network.ts.net:31415`. Sine-set up ito ng pi-web sa bawat pagsisimula, basta tumatakbo ang Tailscale at may nakatakdang token. Gumagawa ang installer ng token para sa iyo.

**Sa macOS**, buksan ang Tailscale app, aprubahan ang hinihingi nito at mag-sign in bago mo i-restart ang pi-web.

**Sa Linux**, maaaring mangailangan ng pahintulot ang `tailscale serve`. Ibigay ito sa user mo nang isang beses:

```bash
sudo tailscale set --operator=$USER
```

**Nananatili ang address sa Tailscale kapag huminto ang pi-web.** Para alisin ito, patakbuhin ang `tailscale serve --https=31415 off`. Idadagdag ito ulit ng pi-web sa susunod na pagsisimula na may token.

**Gamit na ang port?** Kung may iba nang sine-serve ang Tailscale sa port 31415, hindi ito gagalawin ng pi-web at sasabihin iyon sa log nito. [Palitan ang port ng pi-web](configuration.md#change-the-port).

## Ang lokal mong network

Simulan ang pi-web sa address ng computer mo sa network, na may token:

```bash
TOKEN=$(openssl rand -hex 16); echo "Token: $TOKEN"
PI_WEB_TOKEN=$TOKEN ~/.pi/agent/bin/pi-web --host 192.168.1.50
```

Pagkatapos, buksan ang `http://192.168.1.50:31415` sa kabilang device at ilagay ang token.

- Kung walang token, tumatangging magsimula ang pi-web sa ganitong address. Pinapatay ng `--insecure` ang pagsusuring iyon. Dahil dito, kahit sino sa network ay makakapagpatakbo ng mga command sa computer mo, kaya gamitin lang ito para sa mga test. Sa ganitong kaso, buksan ang pi-web gamit ang IP address, ang sariling pangalan ng computer o ang Tailscale name nito. Kung walang token, tinatanggihan nito ang ibang pangalan, gaya ng `mini.lan`.
- Hindi naka-encrypt ang koneksyon. Gawin lang ito sa network na pinagkakatiwalaan mo.
- Ihinto muna ang pi-web na tumatakbo sa background gamit ang `/pi-web stop`.

## SSH tunnel

Kung naaabot mo ang isang computer gamit ang SSH, wala ka nang ibang kailangan:

```bash
ssh -L 31415:127.0.0.1:31415 you@your-server
```

Habang bukas ang koneksyong iyon, ipinapakita ng `http://127.0.0.1:31415` sa computer mo ang pi-web ng server. Kung nagpapatakbo ka ng pi-web sa pareho, gumamit ng ibang unang port, gaya ng `-L 31500:127.0.0.1:31415`.

## Ang website ng piremotecontrol

Magagamit mo ang computer na ito mula sa [app.piremotecontrol.com](https://app.piremotecontrol.com), nang walang Tailscale at walang nakabukas na port. Ang pi-web mismo ang nagbubukas ng koneksyon papunta sa website. Kung hindi mo gagawin ang mga hakbang sa ibaba, hindi ito kailanman kokonekta roon.

**Kailangan mo ng account sa website. Sa ngayon, sa pamamagitan lang ng imbitasyon ka makakakuha nito.**

> **Kung sino man ang makagamit ng account mo roon ay makakagamit ng chat, mga shell command, mga iskedyul at mga file sa computer na ito, gamit ang mga karapatan mo.** Hindi ito sandbox. Maaari rin silang [magsimula ng update ng pi-web](#update-pi-web-from-the-website) dito.
>
> **Nababasa ng website ang dumadaan dito:** mga chat, sagot, file at output ng command. Sinasabi nitong wala itong iniimbak sa mga iyon, pero hindi iyon masusuri ng pi-web. Magkonekta lang ng computer kung pinagkakatiwalaan mo ang website. [Ang iniimbak nito](https://app.piremotecontrol.com/privacy)

1. Sa website, buksan ang **Settings → Machines** at magdagdag ng machine.
2. Patakbuhin sa terminal ng computer na ito ang command na ipinapakita nito.

Kaya rin ng website na [magbago ng mga file](#change-files-through-the-website), [magbukas ng terminal](#open-a-terminal-through-the-website) at [mag-update ng pi-web](#update-pi-web-from-the-website) sa computer na ito. Wala itong mga preview.

Ipinapakita ng mga command na ito kung aling website ang puwedeng gumamit sa computer na ito, at pinuputol ang koneksyon:

```bash
~/.pi/agent/bin/pi-web remote status
~/.pi/agent/bin/pi-web remote disconnect
```

Kung nasa `/usr/local/bin` ang pi-web mo, kung saan ito inilagay ng [install script](install.md#install-without-the-pi-package) bago ang Enero 2027, isulat ang `pi-web` sa halip na `~/.pi/agent/bin/pi-web`.

Pinapangalanan ng `disconnect` ang key na inalis nito. Kung wala itong makitang key, o may mga key ng ilang pi-web, wala itong aalisin at sasabihin iyon. Kung ganoon, idagdag ang `--agent-dir` at ang agent folder ng pi-web na tinutukoy mo, halimbawa `--agent-dir ~/.pi/agent`.

Pagkatapos mong mag-disconnect, alisin din ang machine sa website. Magsasara ang mga terminal na binuksan sa website, pero patuloy na tatakbo ang mga sagot, chat command at iskedyul. Ihinto ang mga iyon sa pi-web.

Sa Windows, wala pang nakasubok nito.

### Magbago ng mga file sa website

Sa tab na **Mga File** ng isang session, puwede kang mag-edit at mag-save ng mga text file, gumawa ng mga file at folder, palitan ang pangalan ng mga ito, at magbura ng isang file o isang folder na walang laman. **Nangyayari ito sa computer mo. Nagtatanong muna bago magbura, at permanente ang pagbura.** Sinasabi ito sa iyo ng website nang isang beses sa bawat browser bago nito ialok ang alinman dito.

Kailangan nito ng beta.59 o mas bago sa computer na iyon. Sa mas lumang pi-web, ipinapakita ng website ang mga file, pero walang **I-edit** o **Pamahalaan**, at hindi nito sinasabi kung bakit.

**Para patayin ito sa isang computer,** buksan ang pi-web sa computer na iyon mismo, hindi sa website. Patayin ang **Payagan ang pag-edit sa Mga File** sa **Mga Setting → Iba pang opsyon sa machine**. Pinapatay rin nito ang mga pagbabago sa tab na Mga File doon. Ipinapakita ng website kung naka-on ito, pero hindi ito mababago roon.

> **Aksidente lang ang pinipigilan ng switch na ito.** Kung sino man ang makagamit ng account mo ay puwede pa ring magpabago ng mga file sa pi sa pamamagitan ng chat.

- Ang mga file na karaniwang may mga key, gaya ng `.env`, ang folder na `.git`, at ang mga sign-in file ng pi at pi-web ay hindi mabubuksan o mababago sa Mga File.
- Kung nagbago ang file sa computer habang nag-e-edit ka, tatanungin ka muna bago ito palitan ng text mo.
- Kung maputol ang koneksyon habang nagse-save ka, sasabihin ng page na hindi makumpirma ang pag-save. Mananatili ang text mo bilang draft sa browser tab na iyon. Kung walang dumating na sagot pagkatapos mong gumawa, magpalit ng pangalan o magbura ng kahit ano, isang beses na ilo-load ulit ng page ang folder. Kung pumalya rin iyon, i-refresh ang listahan kapag bumalik na ang koneksyon.

### Magbukas ng terminal sa website

**Naka-on ang terminal bilang default sa bawat nakakonektang computer, pati sa mga ikinonekta mo bago ang update na ito.** Nagbubukas ito ng shell sa folder ng session gamit ang mga karapatan ng user mo. Hindi ito nilo-log ng pi at hindi inilalapat ang mga limitasyon nito. Dumadaan sa website ang lahat ng tina-type mo roon, pati mga password.

Binabalaan ka ng website sa unang beses na maging available ang terminal para sa isang computer sa browser na iyon. Ipinapakita ng command nito ang karaniwang lokasyon ng pi package sa macOS at Linux, `~/.pi/agent/bin/pi-web`, hindi ang path sa computer mo.

Pagkatapos mag-update, patakbuhin ang `pi-web remote terminal off` sa nakakonektang computer, gamit ang buong path ng na-update na program. Maaaring mauna sa path mo ang mas lumang kopya. Kapag kumonekta ang pi-web na naka-on ang terminal, ipini-print ng log nito sa computer na iyon ang eksaktong command. Ipini-print din ito ng `remote connect` bago kumonekta. Wala ang command na ito sa beta.52 o beta.53.

Nagsasara ang mga bukas na terminal ng website sa loob ng ilang segundo, kahit hindi maabot ng pi-web ang website. Nananatiling naka-off ang pinili mo pagkatapos ng update o kung kumonekta ka ulit gamit ang parehong agent folder. Hindi nito pinapatay ang mga terminal sa sarili mong pi-web. Ang pag-off ng **Mga Setting → Terminal** sa pi-web na iyon ay pumapatay rin sa mga terminal ng website habang naka-off ang setting.

Hindi napipigilan ng pag-off ng mga terminal ng website ang isang taong may access sa account mo na magpatakbo ng mga command sa pamamagitan ng chat. Hindi apektado ang mga computer na hindi mo ikinonekta.

### I-update ang pi-web mula sa website

Ipinapakita ng **Settings → Machines** sa website kung may mas bagong pi-web na puwedeng kunin ang isang nakakonektang computer, at may button ito para i-update iyon.

**Kung sino man ang naka-sign in sa account mo ay makakapagsimula ng update sa bawat nakakonektang computer,** pati sa mga ikinonekta mo noon pa. Walang setting na pumapatay nito. Kung ayaw mo nito, [idiskonekta ang computer](#disconnect-a-computer).

**Nire-restart ng update ang pi-web.** Maaari nitong ihinto ang mga sagot na kasalukuyang tumatakbo at isara ang lahat ng bukas na terminal, pati ang mga binuksan mo sa sarili mong pi-web. Maaari ring matapos ang mga program na sinimulan ng pi sa background, gaya ng dev server o mahabang build. Binabalaan ka ng page tungkol dito. Kung beta.60 o mas bago ang computer, hinihintay rin ng **Mag-update kapag tapos na ang mga ito** ang mga background job na gigising sa pi kapag natapos. Ang alam lang ng pi-web ay ang mga iniuulat ng isang extension ng pi, at habang bukas lang ang pi para sa mga ito, nang hanggang dalawang oras pagkatapos ng huli nitong sagot. Hindi nito hinihintay ang ibang program. [Sa Linux, maaaring magpatuloy ang mga session at terminal](install.md#on-linux-sessions-go-on-while-pi-web-restarts) habang nag-a-update.

Paghingi lang ng update ang kayang gawin ng website. Hindi ito makakapili ng bersyon o pinagmulan. Ang computer mo mismo ang kumukuha ng pinakabago naming na-publish na release, at sinusuri nitong ang sariling proseso ng release ng pi-web ang nag-build nito. Kung pumalya ang pagsusuring iyon o hindi ito magawa, walang mai-install. Hindi nito nililimitahan ang taong may hawak ng account mo: kaya pa rin nilang magpatakbo ng mga command doon sa pamamagitan ng chat.

Gumagana ito mula beta.58 pataas. I-update muna sa computer mismo ang mas lumang pi-web: [sa karaniwang paraan](install.md#update), o [gamit ang command na ito](#the-first-update-by-hand) kung sinet up mo ito gamit ang command ng website.

1. Sa website, buksan ang **Settings → Machines**. Sa unang beses sa bawat browser, basahin ang paunawa at kumpirmahin ito. Walang button bago iyon.
2. Piliin ang **I-update** sa tabi ng isang computer, o ang **I-update lahat**.
3. Kung may mga sagot na tumatakbo o bukas na terminal doon, papangalanan ng page ang mga ito. Piliin kung ano ang mangyayari sa mga ito:
   - **Mag-update kapag tapos na ang mga ito** ang nakapili sa simula. Naghihintay ito hanggang wala nang tumatakbo, nang hanggang 24 na oras. Tinatapos ng **Huwag i-update** ang paghihintay. Gayundin ang pag-restart ng pi-web, o ang update na sinimulan mo sa computer mismo.
   - **Ihinto ang mga ito at mag-update na ngayon** ay humihinto sa mga ito.

Ang pinapatakbo lang ng pi-web ang binibilang. Tuloy lang ang pi na nasa sarili nitong terminal, at hindi ito hinihintay ng update.

Lumalabas ang **I-update lahat** kapag higit sa isang computer ang may update. Isa-isa nitong ina-update ang mga ito. Kung may pumalya, o isinara mo ang page, hindi maa-update ang mga natitira.

**Kung hindi magsimula ang bagong bersyon,** kusang babalik ang computer sa luma pagkalipas ng mga dalawang minuto, at sasabihin iyon ng page. Hindi na masisimulan ulit ng website ang bersyong iyon doon. Hintayin ang susunod na release, o mag-update sa computer mismo.

- Hindi binabawi ang bersyong nakapagsimula at huminto kalaunan.
- Kung mamatay ang computer pagkatapos mismo ng restart at hindi magsimula ang bagong bersyon, walang magbabalik sa luma. [I-install ulit ang pi-web](install.md) doon.
- Kung pumalya ang pagbalik, mananatiling patay ang pi-web, at offline lang ang ipapakita ng website para sa computer.
- Wala pang nakasubok sa Mac ng update gamit ang button na ito.

Ang **Awtomatikong mag-update,** sa mga opsyon ng bawat computer sa **Settings → Machines** (ang arrow sa kanan), ay hinahayaan ang computer na iyon na i-update ang sarili nito sa gabi. Sa computer na may beta.64 o mas bago, naka-on ito maliban kung papatayin mo. May paunawa tungkol dito, sa website o sa pi-web sa computer na iyon, nang hindi bababa sa 24 na oras bago ang unang update. Sa beta.63, naka-off ito hanggang buksan mo. Kung [kailan ito nag-a-update, at ano ang sinasabi nito pagkatapos](install.md#update-automatically) ay kapareho ng sa pi-web mismo. Hindi namin ito mapapalitan para sa iyo, at ipinapakita ng rekord ng account mo ang bawat pagbabagong hiniling dito. Kung magdidiskonekta ka ng computer, mananatili ang switch sa dating ayos: patayin muna ito, o patayin sa pi-web sa computer na iyon. Walang ganitong switch ang mas lumang pi-web.

**Hindi ma-a-update ng website ang mga ito:**

| pi-web | Ang gagawin |
|---|---|
| Sa Windows, o may sarili mong `npmCommand` sa mga setting ng pi | Patakbuhin ang `/pi-web update` sa pi roon |
| Na-install gamit ang [script, nang walang pi package](install.md#install-without-the-pi-package) | Patakbuhin ulit ang script doon. Hindi binabago ng `/pi-web update` ang program na ito |
| Nasa ibang agent folder (`PI_CODING_AGENT_DIR`) | I-update ito [gamit ang command para roon](#the-first-update-by-hand) |
| Sinabihan ang npm na huwag patakbuhin ang installer ng pi-web (`allowScripts`) | Patakbuhin ang `/pi-web update` sa pi roon, saka ang `/pi-web install` |
| Hindi pinapatakbo ng service, halimbawa ay sinimulan nang mano-mano | I-update ito sa computer mismo |
| Nakapirmi sa isang bersyon sa mga setting ng pi | Patakbuhin nang isang beses ang `/pi-web update` sa pi roon. Pagkatapos noon, gagana na ito mula sa website |

Hanggang tatlong beses lang bawat oras puwedeng sumubok ang website sa bawat computer. Kasama sa bilang ang mga pumalyang pagsubok.

#### Ang unang update nang mano-mano

Nakadepende ang paraan ng pag-update sa kung paano na-install ang pi-web sa computer na iyon:

- **Gamit ang [install script](install.md#install-without-the-pi-package), nang walang pi package:** patakbuhin ulit ang script, sa sariling terminal ng computer o sa ssh. Hindi para sa iyo ang natitira sa bahaging ito.
- **Gamit ang pi package:** i-update ito [sa karaniwang paraan](install.md#update).
- **Gamit ang setup command ng website:** ituloy ang pagbasa.

Program lang, nang walang pi package, ang ini-install ng mga naunang bersyon ng setup command, kaya maaaring hindi kilala ng pi roon ang `/pi-web update`. Idinadagdag ng kasalukuyang command ang package. Maghintay hanggang walang sagot na tumatakbo at walang bukas na terminal: inihihinto ng update na ito ang mga iyon nang hindi nagtatanong. Pagkatapos, patakbuhin ito sa computer:

```bash
pi install npm:@ygncode/pi-web@beta
~/.pi/agent/bin/pi-web -version
```

- **Gamitin ang sariling terminal ng computer o ssh,** hindi terminal o session ng pi-web. Kung doon, ihihinto ng update ang sarili nito sa kalagitnaan. Kung nangyari iyon, patakbuhin ulit ang command sa karaniwang terminal.
- **Kung lumang bersyon pa rin ang ipinapakita ng pangalawang linya,** hindi pinatakbo ng npm 12 ang installer. Simulan ang pi sa terminal at i-type ang `/pi-web install`.
- **Mula beta.55 pataas,** puwede mong gamitin na lang ang update button sa sariling pi-web ng computer na iyon. Sa mas lumang bersyon, maaaring manatiling patay ang pi-web pagkatapos ng button na iyon. Sa Linux, pinapaandar ito ulit ng `systemctl --user start pi-remote-control.service`.
- **Kung pinatakbo mo ang setup command na may `PI_CODING_AGENT_DIR`,** nasa folder na `bin` ng folder na iyon ang program. Ang mga command na ito ang gamitin, kasama ang path ng folder na iyon, kung hindi ay magkakaroon ka ng pangalawang pi-web:

```bash
export PI_CODING_AGENT_DIR=/path/to/that/folder
export PI_WEB_INSTALL_DIR="$PI_CODING_AGENT_DIR/bin"
pi install npm:@ygncode/pi-web@beta
"$PI_CODING_AGENT_DIR/bin/pi-web" -version
```

Kung lumang bersyon pa rin ang ipinapakita, simulan ang pi sa parehong terminal at i-type ang `/pi-web install`. Kung walang `PI_WEB_INSTALL_DIR`, wala itong makikitang i-install.

Wala pang nakasubok sa Mac ng unang update na ito.

### Idiskonekta ang isang computer

Alisin ang machine sa **Settings → Machines** sa website. O patakbuhin ito sa computer, at alisin ito sa website pagkatapos:

```bash
~/.pi/agent/bin/pi-web remote disconnect
```

Kung nasa `/usr/local/bin` ang pi-web mo, isulat ang `pi-web` sa halip na `~/.pi/agent/bin/pi-web`.

Kinakansela rin ng pagdiskonekta, sa loob ng ilang segundo, ang update na naghihintay pa. Kung aalisin mo ang machine sa website habang offline ito, mangyayari lang iyon kapag kumonekta ito ulit. Tuloy ang update na nagsimula na. [Higit pa tungkol sa command na ito](#the-piremotecontrol-website)

## Ang access token

Nasa `~/.config/pi-web/env` ang token bilang `PI_WEB_TOKEN`.

| Sa pi | Ang ginagawa nito |
|---|---|
| `/pi-web token` | Ipinapakita ang token |
| `/pi-web set-token NEW` | Pinapalitan ito. Patakbuhin ang `/pi-web restart` pagkatapos |

Isang beses hinihingi ng browser ang token at tinatandaan ito nang 30 araw. Pagkatapos mo itong palitan, kailangang ilagay ng bawat device ang bago. Ganito mo rin haharangin ang nawalang phone para hindi na nito mabuksan ang pi-web.

**Kung walang token, sa sarili nitong computer lang sumasagot ang pi-web,** maliban kung gagamit ka ng `--insecure`. Tinatanggihan nito ang lahat ng dumadaan sa Tailscale o sa proxy, gaya ng nginx o Caddy.

**Dapat ipasa ng sarili mong proxy** ang address na ginamit sa pagtawag dito: ang `Host` header, kasama ang port. Kung hindi, maaaring bumukas ang pi-web, pero tatanggihan nito ang token na inilagay mo, mga mensahe, mga `!` command, mga bagong session at mga binagong setting. Maaari ring pumalya ang listahan ng model at ang git.

Puwedeng ipadala ng mga script ang token bilang header, `Authorization: Bearer TOKEN` o `X-Pi-Token: TOKEN`. Para sa karamihan ng script, mas madali ang [pi-web-ctl](pi-web-ctl.md).
