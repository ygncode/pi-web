# Ligtas bang gamitin ang pi-web?

Tumatakbo ang pi-web sa iyong computer at, bilang default, doon lang ito mabubuksan. Ang panganib ay nasa kinokontrol nito: **sinumang makakapagbukas ng iyong pi-web ay makakapag-utos sa pi na magpatakbo ng mga command at magbasa ng mga file gamit ang iyong mga karapatan.** Ituring ang address at token nito na parang SSH key.

## Sino ang makakapagbukas nito

- Nakikinig ang pi-web sa `127.0.0.1`, na naaabot lang ng mga program sa mismong computer na iyon.
- Kapag may Tailscale at token, mabubuksan din ito ng mga device sa iyong Tailscale network, sa pamamagitan ng HTTPS. Kung walang token, hindi naglalathala ang pi-web ng address doon. Kung nasa Tailscale pa ang address mula sa naunang pagsisimula, tinatanggihan ng pi-web ang lahat ng nanggagaling doon.
- Sa likod ng sarili mong proxy, kailangan ng pi-web ng token.
- Sa anumang ibang address, tumatanggi itong magsimula nang walang token, maliban kung pipilitin mo gamit ang `--insecure`.

Ang token ang tanging kandado. Walang magkakahiwalay na user: lahat ng may token ay nakakakita ng lahat ng session at magagawa ang lahat. Ang mga taong naghahati sa isang pi-web ay naghahati sa computer.

Kung walang token, ang bawat user ng computer ding iyon ay makakapagbukas ng pi-web at makakapagpatakbo ng mga command bilang ikaw. Nagtatakda ng token ang installer. Kung inalis mo ito at may ibang gumagamit ng computer, magtakda ulit ng token.

## Ang terminal at mga command

Naka-on ang [terminal](browser-terminal.md) bilang default, at nagpapatakbo ng command ang [`!` sa kahon ng mensahe](chat.md#run-a-command-yourself). Walang binibigyan ng bagong access ang dalawang ito: sinumang makakapagbukas ng iyong pi-web ay dati nang makakapag-utos sa pi na magpatakbo ng kahit ano. Pero may mga pagkakaiba:

- **Hindi saklaw ng mga limitasyong itinakda mo sa loob ng pi ang terminal,** gaya ng extension na humaharang sa ilang command. Para sa `!`, kailangang suriin ng extension ang mga command na ikaw mismo ang nag-type, hindi lang ang mga tool ng pi.
- **Walang session na nagtatala ng nangyayari sa terminal.** Sine-save sa file ng session ang output ng `!` at `!!`.
- Hindi nakikita ng pi at ng model ang terminal. Natatanggap ng model ang output ng `!` kasama ng susunod mong mensahe, pero hindi ang sa `!!`.

Maaari mong i-off ang terminal sa **Mga Setting → Terminal**. Maaari itong i-on ulit ng sinumang makakagamit ng pi-web.

## Paano ito panatilihing ligtas

- Huwag ilagay ang pi-web sa pampublikong internet: walang port forwarding, walang Tailscale Funnel, walang pampublikong proxy. Hindi ito ginawa para doon.
- Huwag ibahagi ang code o ang link na ipinapakita ng `/remote`. Nasa mga iyon ang token.
- Nawalan ng device? Palitan ang token gamit ang `/pi-web set-token`, i-restart ang pi-web, at alisin ang device sa Tailscale.
- Ang mga hindi pa naipadalang text at larawan ay naka-store nang hindi naka-encrypt sa browser kung saan mo na-type ang mga ito, nang hanggang 30 araw. Mababasa ang mga iyon ng sinumang makakagamit ng browser profile na iyon. Alisan ng laman ang kahon ng mensahe kapag nasa computer kang may kahati.
- Sinumang makakagamit ng iyong account sa [website ng piremotecontrol](remote-access.md#the-piremotecontrol-website) ay may mga karapatan mo sa bawat computer na ikinonekta mo rito, at makakapag-[umpisa ng update ng pi-web](remote-access.md#update-pi-web-from-the-website) doon. Protektahan ang account na iyon na parang SSH key.
- Magdagdag lang ng machine sa [Maraming machine](machines.md) kung pag-aari mo ito.
- Ang isang session ay makakapagsimula at makakapagmando ng iba, at mukhang galing sa iyo ang mga mensahe nito. Sabihin kung ano ang nangangailangan ng pahintulot mo. [Session na namamahala ng iba](manage-sessions.md#a-report-is-not-your-approval)
- Para limitahan ang naaabot ng pi, patakbuhin ito gamit ang sarili nitong user, o sa loob ng container o virtual machine. May [page tungkol diyan](https://pi.dev/docs/latest/security) ang pi.

## Ano ang lumalabas sa iyong computer

Walang account, walang analytics at walang sariling server ang pi-web, maliban kung ikokonekta mo ang computer na ito sa [website ng piremotecontrol](remote-access.md#the-piremotecontrol-website). Ito ang mga koneksyong mayroon:

| Papunta sa | Para saan |
|---|---|
| Ang provider ng iyong model | Ipinapadala ng pi ang iyong mga mensahe, ang binabasa nito para sa mga iyon, at ang output ng mga `!` command. Kung pipili ka ng model para sa mga pamagat ng session, natatanggap nito ang mensaheng pinagbabatayan ng pangalan ng session. Ipinapadala ng [Explain](review-changes.md#ask-for-an-explanation) sa diff ang pagbabago o ang mga minarkahang linya at ang pangalan ng file, kapag pinindot mo lang ito |
| npm, at GitHub para sa mga release note | Tinitingnan ng pi-web kung ano ang pinakabagong bersyon tuwing anim na oras |
| GitHub | Hinahanap ng `gh` ang pull request ng branch na kinaroroonan mo |
| Ang push service ng iyong browser | Kapag naka-on lang ang mga notification: isang maikling "Response ready", ang pangalan ng machine o iskedyul, at kung aling session ito. Naka-encrypt ang lahat ng ito habang papunta sa iyong device |
| Ang iba mong machine | Ang mga idinagdag mo lang |
| Ang website ng piremotecontrol | Kung ikinonekta mo lang ang computer na ito: lahat ng nakikita at ginagawa mo roon |

Kapag tumatakbo ang model sa sarili mong computer, hindi lumalabas dito ang iyong mga mensahe.

**Nababasa ng website ng piremotecontrol ang dumadaan dito:** mga chat, sagot, file at output ng command. Sinasabi nitong wala itong sino-store sa mga iyon. Hindi ito masusuri ng pi-web, kaya magkonekta lang ng computer kung pinagkakatiwalaan mo ang website. Nasa [page nito tungkol sa privacy](https://app.piremotecontrol.com/privacy) kung ano ang talagang sino-store nito.

**Hindi naghahanap ang Explain ng mga sikreto sa loob ng file.** Tinatanggihan nito ang mga file na may kilalang pangalan, gaya ng `.env` o `id_rsa`. Ang password o key na nasa ordinaryong file ay ipinapadala kasama ng iba pa.

## Ano ang ginagawa ng pi-web para protektahan ka

- Sinusuri nito ang token sa constant time. Hindi naglalaman ng token ang cookie na nagpapanatiling naka-sign in ang iyong browser, at hindi ito mababasa ng mga script sa page.
- Limitado ang access sa terminal sa sariling mga page ng pi-web, pati na sa [website ng piremotecontrol](remote-access.md#open-a-terminal-through-the-website) para sa mga computer na ikinonekta mo rito. Ipinapakita lang ng terminal ng website ang mga shell na sinimulan sa pamamagitan ng website. Hindi nito pinoprotektahan ang iba mong shell laban sa taong makakagamit ng iyong account: nagpapatakbo ang chat ng mga command gamit ang mga karapatan ng iyong user.
- Naka-off bilang default ang mga [preview](preview.md). Inaalis ng pi-web ang token at cookie nito sa lahat ng ipinapadala sa app. Maaari ka pa ring ma-sign out sa pi-web ng masamang page sa isang app kapag nasa Firefox ka.
- Tinatanggihan nito ang ipinapadala ng ibang website, kahit walang token: mga pagbabago, at pagbasa ng mga session, file at live na update. Maaari pa ring magbukas ng page ng pi-web ang isang link sa ibang website.
- Kapag walang token, mga pangalang kilala lang nito ang tinatanggap nito, kahit may `--insecure`. Kung hindi, maaaring ituro ng isang website ang sarili nitong pangalan sa iyong computer.
- Ipinapakita ng chat ang mga larawan, video, web page at Markdown na dokumento mula saanman sa computer kapag ginawa o binanggit ng pi ang mga ito, dahil nababasa rin naman ng pi ang mga iyon. Hindi ipinapakita ang mga file na may mga key at data sa pag-sign in. Hindi kusang naglo-load ang mga larawan mula sa web.
- Ang mga HTML file mula sa session ay pini-preview bilang hiwalay na mga page. Hindi nila mababasa ang pi-web o ang iyong token. Tumatakbo ang mga script nila, makakapag-load ng mga bagay mula sa web, at makakabasa ng mga file sa folder ng page at sa mga nasa ilalim nito, maliban sa mga nakatagong file at mga file na may data sa pag-sign in. Sa iyong home folder, wala silang nakukuhang anumang data file. Maaaring ipadala ng ganoong page sa web ang nababasa nito. I-preview lang ang mga page na pinagkakatiwalaan mo.
- Ang pagtingin sa isang proyekto ay hindi nagsisimula ng mga program na nakapangalan sa mga git setting nito. Ang pi mismo at ang terminal ay gumagamit ng git gaya ng dati.
- Hindi ipinapakita ng tab na Mga File at ng diff ang mga file kung saan itinatago ng pi at pi-web ang sarili nilang data sa pag-sign in, gaya ng `auth.json` at ang access token. Hindi ito kandado: sinumang makakagamit ng iyong pi-web ay makakabasa pa rin ng mga iyon sa pamamagitan ng pi, ng command o ng terminal.
- Hindi isinasama sa log nito ang sinasabi ng pi at ng mga extension tungkol sa isang error, dahil maaaring may key iyon. Ipinapakita iyon sa iyo ng browser. Maaaring may ganoong mga mensahe pa ang mga log mula sa beta.49 at mas luma.
- Maaari itong padalhan ng data ng ibang machine, pero hindi ng mga page o script.

**Isang bagay na dapat malaman:** ipinapadala ng mga browser ang cookie na iyon sa bawat program sa parehong hostname, anuman ang port nito. Magagamit iyon ng masamang program doon para makapasok sa pi-web. Kaya buksan lang ang mga program na pinagkakatiwalaan mo sa ilalim ng hostname ng pi-web. Protektado ang mga preview laban dito.

## Mag-ulat ng problema

Pakiusap, huwag mag-post sa publiko ng mga problema sa seguridad. Gamitin ang [pribadong ulat ng GitHub](https://github.com/ygncode/pi-web/security/advisories/new).

Bukas ang code sa ilalim ng lisensyang MIT, kaya masusuri mo [mismo](https://github.com/ygncode/pi-web) ang lahat ng ito.
