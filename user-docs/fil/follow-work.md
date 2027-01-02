# Tingnan kung ano ang ginawa ng agent

Bago sumagot, nagbabasa muna ang pi ng mga file, nagpapatakbo ng mga command at nag-e-edit ng code. Sa pi-web, isang linya lang sa chat ang bawat run ng ganitong trabaho, kaya madaling basahin ang usapan. I-click ang linya para makita ang lahat ng hakbang.

![Isang session sa pi-web: nasa gitna ang chat na may isang linya para sa trabaho ng agent, at nasa panel sa kanan ang 13 hakbang nito](../assets/media/session-dark.webp)

Ito ang **view ng aktibidad**. Naka-on ito bilang default.

## Basahin ang linya

Sinasabi ng linyang gaya ng *Nagpatakbo ng 3 command, nagbasa ng 2 file, nag-edit ng 3 file · 13 hakbang · 1 ang pumalya* kung ano ang nangyari at gaano ito katagal. Habang nagtatrabaho ang pi, ipinapakita nito ang kasalukuyang hakbang, isang timer at ang pinakabagong thought. Ang maliit na icon ng larawan ay nangangahulugang may larawan ang kahit isang hakbang, gaya ng screenshot na tiningnan ng pi.

Ang *1 ang pumalya* ay nangangahulugang may hakbang na nagbalik ng error, halimbawa ay isang test run. Madalas na inaayos ng mga agent ang sanhi sa mga sumunod na hakbang, kaya basahin muna ang sagot sa ibaba bago mag-alala.

## Buksan ang mga hakbang

Sa computer, bumubukas ang mga hakbang sa isang panel sa kanan. Sa phone, bumubukas ang mga ito sa isang sheet. I-click ang isang hakbang para sa mga detalye nito:

- **Mga command** kasama ang output at exit code ng mga ito
- **Mga edit** bilang diff
- **Mga file** na binasa o isinulat ng pi, kasama ang mga larawan. Sa mahabang session, naglo-load ang larawan kapag binuksan mo ang hakbang nito
- **Mga thought**, kung ibinabahagi ng model ang mga ito

![Ipinapakita ng nakabukas na hakbang ang command, ang output nito at ang exit code](../assets/media/steps-dark.webp)

Bawat hakbang ay may mga button para kopyahin ang link nito, lagyan ito ng label, at i-fork ang session mula roon.

## Sa halip, tingnan ang lahat sa chat

Pindutin ang `A`, o i-click ang **Aktibidad** sa itaas ng session, para i-off ang view ng aktibidad sa session na ito. Makikita na sa mismong chat ang mga thought, tool call at ang output ng mga ito. Ipinapakita at itinatago ang mga ito ng mga key na ito:

| Key | Ipinapakita o itinatago |
|---|---|
| `T` | Mga thought |
| `O` | Mga tool call |
| `P` | Output ng tool |

Para baguhin kung ano ang simula ng bawat session, buksan ang **Mga Setting → Display ng session**.

## Buksan ang mga file na ginawa ng pi

Lumalabas sa chat ang mga larawan, video at tunog na ginagawa o binabanggit ng pi, nasaan man ang mga ito sa computer. I-click ang isang larawan para palakihin ito, at lumipat sa susunod gamit ang mga button, ang mga arrow key o pag-swipe. Ang web page o dokumentong Markdown ay lumalabas bilang card na nagbubukas ng preview nito.

Hindi kusang naglo-load ang mga larawang galing sa web, dahil makikita ng server ng mga ito na binasa mo ang mensahe. Mga link ang mga ito.

Tinitipon ng tab na **Mga Artifact** sa kanan ang mga file na isinulat ng pi at ang mas mahahabang piraso ng code mula sa chat. May preview ang mga file na Markdown, HTML at SVG, at puwede kang lumipat sa source. Tumatakbo ang isang HTML page kasama ang mga file na katabi nito, gaya ng mga larawan, style at script nito. Hindi nito maaabot ang pi-web. Kung matagal mong iiwang nakabukas ang isang page, halimbawa habang naka-sleep ang computer, maaari itong mawalan ng access sa mga file nito. May linya sa itaas nito na magsasabi niyon, na may button para buksan itong muli.

Para sa session sa [ibang machine](machines.md), lalabas lang ang mga file sa chat kung beta.63 o mas bago ang machine na iyon.

![Ipinapakita ng tab na Mga Artifact ang preview ng isang HTML page na ginawa ng pi](../assets/media/artifacts-dark.webp)

- Bilang default, mga Markdown at HTML file lang ang nasa listahan. Baguhin ang **Mga Setting → Mga Artifact → Include filter** para makita ang iba.
- Tumatakbo sa sandbox ang mga preview ng HTML at SVG at walang mailo-load na kahit ano mula sa internet, kaya mukhang hindi kumpleto roon ang ganoong page.
- Ang alam lang ng pi-web ay ang mga pagbabagong nakita nito sa usapan. Kung may command na nagbago sa file pagkatapos, mas bago ang file na nasa disk.

## Tingnan ang mga file ng isang proyekto

Ipinapakita ng tab na **Mga File** sa kanan ang mga file sa folder ng session, sa machine ng session. Doon ay puwede kang magbasa, mag-edit, gumawa, magpalit ng pangalan at mag-delete ng mga file.

- Ang **Lahat ng file** ay isang tree: sa isang click, bumubukas o nagsasara ang folder sa puwesto nito. Gumagana rin ang mga arrow key: ang kanan ay nagbubukas ng folder, ang kaliwa ay nagsasara nito. Sa mga pangalan at path naghahanap ang search, hindi sa loob ng mga file.
- Ang text file ay ipinapakita na may mga numero ng linya at kulay. Bumubukas ang Markdown bilang **Preview**; ipinapakita ng **Code** ang text nito.
- Nakatago ang mga file na binabalewala ng git. I-on ang **Ipakita ang mga binabalewalang file** para makita ang mga ito.
- Inililista ng **Mga Pagbabago** ang mga hindi pa naka-commit sa folder na ito, na magkahiwalay ang **Naka-stage** at **Hindi naka-stage**. Ang file na binago mo ulit pagkatapos i-stage ay nasa dalawa. Binubuksan ng **Suriin ang diff** ang [diff](review-changes.md), na sumasaklaw sa buong repository.
- Sa ilalim ng **Mga Pagbabago**, minamarkahan ng **In-edit sa session na ito** ang mga file na binago ng pi gamit ang mga tool nito sa pagsulat at pag-edit. Walang marka ang mga file na binago ng command.
- Text na hanggang 1 MB lang ang ipinapakita. Hindi mabubuksan ang mga link sa ibang file o folder.
- Ang mga file na karaniwang may mga lihim, gaya ng `.env` o `id_rsa`, ay nakalista pero hindi ipinapakita. Sa pangalan ito nakabatay: ipinapakita ang password na nasa ordinaryong file. Hindi itinatago ng [diff](review-changes.md) ang ganitong mga file: ipinapakita nito ang bagong `.env` na hindi binabalewala ng git.
- Hindi ipinapakita rito o sa diff ang mga file kung saan itinatago ng pi at pi-web ang sarili nilang data sa pag-sign in. [Ano ang ibig sabihin nito](security.md#what-pi-web-does-to-protect-you)

Hindi kusang nag-a-update ang listahan kapag may pagbabago. Gamitin ang refresh button. Para sa session sa [ibang machine](machines.md), kailangang beta.51 o mas bago ang machine na iyon para maipakita ang mga file, at beta.53 o mas bago para ma-edit ang mga ito. Dumating sa beta.65 ang tree, ang bagong editor, ang dalawang listahan sa ilalim ng **Mga Pagbabago** at ang marka.

### Mag-edit ng text file

Buksan ang file at piliin ang **I-edit**. Isinusulat ng **I-save**, o ng `⌘S` / `Ctrl+S`, ang mga pagbabago mo sa disk. Ipinapakita muna ng **Mga Pagbabago** kung ano ang binago mo, at para sa Markdown, ipinapakita ng **Preview** ang resulta. Naka-on ang pag-edit bilang default. Para i-off ito sa isang machine, buksan ang mga setting nito at i-off ang **Payagan ang pag-edit sa Mga File** sa ilalim ng **Iba pang opsyon sa machine**.

- Puwede mong i-edit ang mga umiiral na text file na hanggang 1 MiB sa loob ng folder ng session. Hindi mae-edit ang mga file na maaaring may mga lihim, ang Git metadata, at ang mga link.
- Nananatili ang mga hindi na-save na draft sa parehong tab ng browser kahit mag-reload. Makikita ang mga ito sa **Mga hindi na-save na draft**, kahit natanggal na ang file. Puwede mong kopyahin ang text mo kung hindi na mase-save dito ang file.
- Kung may nagbago sa file na nasa disk, itinatabi ng pi-web ang draft mo. Piliin ang **Tingnan ang bersyon sa disk** para makita kung ano ang nagbago. Pinapalitan ng **I-overwrite ang bersyon sa disk** ang bersyong iyon ng draft mo.
- Nag-i-indent ang `Tab`. Para makaalis sa text gamit ang keyboard, pindutin ang `Esc` at pagkatapos ay `Tab`. Ang dalawang beses na `Esc` ay nagsasara ng editor at itinatabi ang draft mo. Itinatapon naman ito ng **Kanselahin**, at nagtatanong muna.
- Sa itaas ng text, pipili ka ng space o tab, at kung iwa-wrap ang mahahabang linya. Tinatandaan ng browser ang dalawang ito.

### Gumawa, magpalit ng pangalan at mag-delete

Ang **Pamahalaan**, sa tabi ng pangalan ng folder o file, ay may **Bagong file**, **Bagong folder**, **Palitan ang pangalan** at **I-delete**. Sa listahan, para ito sa folder na huli mong binuksan.

- Permanente ang pag-delete at nagtatanong muna. Mga folder na walang laman lang ang puwedeng i-delete.
- Kailangang beta.56 o mas bago ang machine. Ino-off din ito ng **Payagan ang pag-edit sa Mga File**.

## Magsulat ng mga tala

May dalawa ring tab para sa mga tala ang panel sa kanan:

- Ang **Scratchpad** ay pahina ng mga tala para sa buong proyekto. Ipinapakita ng `Escape` ang preview, at ibinabalik ka sa text ng `i` habang nasa preview.
- Ang **Mga Anotasyon** ay mga komento sa isang piraso ng text. Pumili ng text sa isang mensahe o file at piliin ang **Mag-annotate**. Puwede mong ipadala sa pi nang sabay-sabay ang lahat ng tala mo. Kung hindi ma-save ang isang tala, mananatili ito sa listahan na may button na **Subukan muli** hanggang isara mo ang tab.

## Malaman kapag tapos na

Ino-on ng **Mga Setting → Mga Notification** ang isang tunog at notification kapag handa na ang sagot. Habang tinitingnan mo ang session na natapos, maririnig mo ang tunog at wala kang matatanggap na notification. [Mga notification sa phone](phone.md#get-a-message-when-pi-is-done)
