# Tingnan kung ano ang ginawa ng agent

Nagbabasa ng mga file, nagpapatakbo ng mga command at nag-e-edit ng code ang pi bago ito sumagot. Ipinapakita ng pi-web ang bawat run ng gawaing iyon bilang isang linya sa chat, kaya madali pa ring basahin ang usapan. I-click ang linya para makita ang bawat hakbang.

![Isang session sa pi-web: ang chat sa gitna na may isang linya para sa trabaho ng agent, at ang 13 hakbang nito sa panel sa kanan](../assets/media/session-dark.webp)

Ito ang **view ng aktibidad**. Naka-on ito bilang default.

## Basahin ang linya

Sinasabi ng linyang gaya ng *Ran 3 commands, read 2 files, edited 3 files · 13 steps · 1 failed* kung ano ang nangyari at gaano ito katagal. Habang gumagana ang pi, ipinapakita nito ang kasalukuyang hakbang, isang timer at ang pinakahuling thought. Ang maliit na icon ng larawan ay nangangahulugang may larawan ang kahit isang hakbang, gaya ng screenshot na tiningnan ng pi.

Ang *1 failed* ay nangangahulugang may hakbang na nagbalik ng error, halimbawa isang test run. Madalas ayusin ng mga agent ang sanhi sa mga sumunod na hakbang, kaya basahin muna ang sagot sa ibaba bago mag-alala.

## Buksan ang mga hakbang

Sa computer, bumubukas ang mga hakbang sa panel sa kanan. Sa phone, bumubukas ang mga ito sa isang sheet. I-click ang isang hakbang para makita ang mga detalye:

- **Mga command** kasama ang output at exit code
- **Mga edit** bilang diff
- **Mga file** na binasa o isinulat ng pi, kasama ang mga larawan. Sa mahabang session, naglo-load ang larawan kapag binuksan mo ang hakbang nito
- **Mga thought**, kung ibinabahagi ng model ang mga ito

![Ipinapakita ng binuksang hakbang ang command, ang output nito at ang exit code](../assets/media/steps-dark.webp)

Bawat hakbang ay may mga button para kopyahin ang link nito, lagyan ito ng label, at i-fork ang session mula roon.

## Sa chat na lang tingnan ang lahat

Pindutin ang `A`, o i-click ang **Aktibidad** sa itaas ng session, para i-off ang view ng aktibidad sa session na ito. Nasa chat na mismo ang mga thought, tool call at ang output ng mga ito. Ipinapakita at itinatago ang mga ito ng mga key na ito:

| Key | Ipinapakita o itinatago |
|---|---|
| `T` | Mga thought |
| `O` | Mga tool call |
| `P` | Output ng tool |

Para baguhin kung ano ang simulang ayos ng bawat session, buksan ang **Mga Setting → Display ng session**.

## Buksan ang mga file na ginawa ng pi

Lumalabas sa chat ang mga larawan, video at tunog na ginawa o binanggit ng pi, nasaan man ang mga ito sa computer. Pindutin ang larawan para palakihin, at lumipat sa susunod gamit ang mga button, arrow key o pag-swipe. Ang web page o Markdown na dokumento ay lumalabas bilang card na nagbubukas ng preview nito.

Hindi kusang naglo-load ang mga larawang galing sa web, dahil makikita ng server nila na binasa mo ang mensahe. Mga link ang mga ito.

Tinitipon ng tab na **Mga Artifact** sa kanan ang mga file na isinulat ng pi at ang mas mahahabang piraso ng code mula sa chat. May preview ang mga Markdown, HTML at SVG file, at puwede kang lumipat sa source. Tumatakbo ang HTML page kasama ang mga file sa tabi nito, gaya ng mga larawan, style at script nito. Hindi nito maaabot ang pi-web. Kapag matagal mong iniwang bukas ang isang page, halimbawa habang naka-sleep ang computer, puwedeng mawalan ito ng access sa mga file nito. Sasabihin iyon ng isang linya sa itaas nito, na may button para buksan itong muli.

Para sa session na nasa [ibang machine](machines.md), lalabas lang ang mga file sa chat kung beta.63 o mas bago ang nasa machine na iyon.

![Ipinapakita ng tab na Mga Artifact ang preview ng HTML page na ginawa ng pi](../assets/media/artifacts-dark.webp)

- Bilang default, mga Markdown at HTML file lang ang nasa listahan. Baguhin ang **Mga Setting → Mga Artifact → Include filter** para makita ang iba.
- Tumatakbo sa sandbox ang mga preview ng HTML at SVG at walang mai-load na anuman mula sa internet, kaya mukhang kulang ang ganoong page doon.
- Ang mga pagbabagong nakita lang ng pi-web sa usapan ang alam nito. Kung may command na nagbago sa file pagkatapos, mas bago ang file na nasa disk.

## Tingnan ang mga file ng proyekto

Ipinapakita ng tab na **Mga File** sa kanan ang mga file sa folder ng session, sa machine ng session. Puwede kang magbasa ng mga file at mag-edit ng mga umiiral nang text file doon.

- Binubuksan ng **Lahat ng file** ang mga folder nang paisa-isa. Sa mga pangalan at path naghahanap ang search, hindi sa loob ng mga file.
- Nakatago ang mga file na binabalewala ng git. I-on ang **Ipakita ang mga binabalewalang file** para makita ang mga ito.
- Inililista ng **Mga pagbabago** ang mga hindi pa naka-commit sa folder na ito. Binubuksan ng **Suriin ang diff** ang [diff](review-changes.md), na sumasaklaw sa buong repository.
- Text na hanggang 1 MB lang ang ipinapakita. Hindi mabubuksan ang mga link papunta sa ibang file o folder.
- Nakalista pero hindi ipinapakita ang mga file na karaniwang may mga sikreto, gaya ng `.env` o `id_rsa`. Sa pangalan ito nakabatay: ipinapakita ang password na nasa karaniwang file. Hindi itinatago ng [diff](review-changes.md) ang ganitong mga file: ipinapakita nito ang bagong `.env` na hindi binabalewala ng git.
- Ang mga file kung saan iniimbak ng pi at pi-web ang sarili nilang data sa pag-sign in ay hindi ipinapakita rito o sa diff. [Ano ang ibig sabihin nito](security.md#what-pi-web-does-to-protect-you)

Hindi kusang sumusunod sa mga pagbabago ang listahan. Gamitin ang refresh button. Para sa session na nasa [ibang machine](machines.md), kailangan ng machine na iyon ng beta.51 o mas bago para makapagpakita ng mga file, at beta.53 o mas bago para ma-edit ang mga ito.

### Mag-edit ng text file

Buksan ang file at piliin ang **I-edit**. Isinusulat ng **I-save** ang mga pagbabago mo sa disk. Naka-on ang pag-edit bilang default. Para i-off ito sa isang machine, buksan ang mga setting nito at i-off ang **Payagan ang pag-edit sa Mga File** sa ilalim ng **Iba pang opsyon sa machine**.

- Puwede kang mag-edit ng mga umiiral nang text file na hanggang 1 MiB sa loob ng folder ng session. Hindi ma-e-edit ang mga file na maaaring may mga sikreto, ang Git metadata, at ang mga link.
- Nananatili ang mga hindi na-save na draft sa parehong tab ng browser kahit mag-reload. Hanapin ang mga ito sa ilalim ng **Mga hindi na-save na draft**, kahit natanggal na ang file. Puwede mong kopyahin ang text mo kung hindi na mase-save ang file dito.
- Kung may nagbago sa file sa disk, itinatabi ng pi-web ang draft mo. Piliin ang **Tingnan ang bersyon sa disk** para makita kung ano ang nagbago. Pinapalitan ng **I-overwrite ang bersyon sa disk** ang bersyong iyon ng draft mo.

## Isulat ang mga bagay-bagay

May dalawa ring tab para sa mga nota ang panel sa kanan:

- Ang **Scratchpad** ay page ng mga nota para sa buong proyekto. Ipinapakita ng `Escape` ang preview, at ibinabalik ka sa text ng `i` habang nasa preview.
- Ang **Mga Anotasyon** ay mga komento sa isang piraso ng text. Pumili ng text sa mensahe o file at piliin ang **Mag-annotate**. Puwede mong ipadala sa pi ang lahat ng nota mo nang sabay-sabay. Kung hindi ma-save ang isang nota, mananatili ito sa listahan na may button na **Subukan muli** hanggang isara mo ang tab.

## Malaman kapag tapos na

Ino-on ng **Mga Setting → Mga Notification** ang isang tunog at notification kapag handa na ang sagot. Kung nakatingin ka sa session na natapos, maririnig mo ang tunog at walang darating na notification. [Mga notification sa phone](phone.md#get-a-message-when-pi-is-done)
