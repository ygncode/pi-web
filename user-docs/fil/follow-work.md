# Tingnan kung ano ang ginawa ng agent

Nagbabasa ang pi ng mga file, nagpapatakbo ng mga command at nag-e-edit ng code bago ito sumagot. Ipinapakita ng pi-web ang bawat run ng ganitong trabaho bilang isang linya sa chat, kaya madali pa ring basahin ang usapan. I-click ang linya para makita ang bawat hakbang.

![Isang session sa pi-web: nasa gitna ang chat na may isang linya para sa trabaho ng agent, at nasa panel sa kanan ang 13 hakbang nito](../assets/media/session-dark.webp)

Ito ang **view ng aktibidad**. Naka-on ito bilang default.

## Basahin ang linya

Sinasabi ng isang linyang gaya ng *Ran 3 commands, read 2 files, edited 3 files · 13 steps · 1 failed* kung ano ang nangyari at gaano ito katagal. Habang nagtatrabaho ang pi, ipinapakita nito ang kasalukuyang hakbang, isang timer at ang pinakahuling naisip. Ang maliit na icon ng larawan ay nangangahulugang may larawan ang kahit isang hakbang, gaya ng screenshot na tiningnan ng pi.

Ang *1 failed* ay nangangahulugang nagbalik ng error ang isang hakbang, halimbawa ang pagpapatakbo ng test. Madalas na naaayos ng mga agent ang sanhi sa mga susunod na hakbang, kaya basahin muna ang sagot sa ibaba bago mag-alala.

## Buksan ang mga hakbang

Sa computer, bumubukas ang mga hakbang sa isang panel sa kanan. Sa phone, bumubukas ang mga ito sa isang sheet. Mag-click ng hakbang para sa mga detalye nito:

- **Mga command** kasama ang output at exit code ng mga ito
- **Mga pag-edit** bilang diff
- **Mga file** na binasa o isinulat ng pi, kasama ang mga larawan. Sa mahabang session, naglo-load ang larawan kapag binuksan mo ang hakbang nito
- **Mga naisip**, kung ibinabahagi ng model ang mga ito

![Ipinapakita ng nakabukas na hakbang ang command, ang output nito at ang exit code](../assets/media/steps-dark.webp)

May mga button ang bawat hakbang para kopyahin ang link papunta rito, lagyan ito ng label, at i-fork ang session mula roon.

## Tingnan na lang ang lahat sa chat

Pindutin ang `A`, o i-click ang **Aktibidad** sa itaas ng session, para i-off ang view ng aktibidad sa session na ito. Makikita na sa mismong chat ang mga naisip, ang mga tool call at ang output ng mga ito. Ipinapakita at itinatago ang mga ito ng mga key na ito:

| Key | Ipinapakita o itinatago |
|---|---|
| `T` | Mga naisip |
| `O` | Mga tool call |
| `P` | Output ng tool |

Para baguhin kung paano nagsisimula ang bawat session, buksan ang **Mga Setting → Display ng session**.

## Buksan ang mga file na ginawa ng pi

Lumalabas sa chat ang mga larawan, video at tunog na ginagawa o binabanggit ng pi, saanman naroon ang mga ito sa computer. Pindutin ang isang larawan para palakihin ito, at pumunta sa susunod gamit ang mga button, ang mga arrow key o pag-swipe. Lumalabas ang isang web page o Markdown na dokumento bilang card na nagbubukas ng preview nito.

Hindi kusang naglo-load ang mga larawan mula sa web, dahil makikita ng server ng mga ito na binasa mo ang mensahe. Mga link ang mga ito.

Tinitipon ng tab na **Mga Artifact** sa kanan ang mga file na isinulat ng pi at ang mas mahahabang piraso ng code mula sa chat. May preview ang mga Markdown, HTML at SVG file, at puwede kang lumipat sa source. Tumatakbo ang isang HTML page kasama ang mga file na katabi nito, gaya ng mga larawan, style at script nito. Hindi nito maaabot ang pi-web.

![Ipinapakita ng tab na Mga Artifact ang preview ng isang HTML page na ginawa ng pi](../assets/media/artifacts-dark.webp)

- Bilang default, mga Markdown at HTML file lang ang ipinapakita ng listahan. Baguhin ang **Mga Setting → Mga Artifact → Include filter** para makita ang iba.
- Tumatakbo sa sandbox ang mga preview ng HTML at SVG at hindi makakapag-load ng kahit ano mula sa internet, kaya mukhang kulang doon ang ganoong page.
- Ang alam lang ng pi-web ay ang mga pagbabagong nakita nito sa usapan. Kung may command na nagbago ng file pagkatapos, mas bago ang file sa disk.

## Tingnan ang mga file ng isang proyekto

Ipinapakita ng tab na **Mga File** sa kanan ang mga file sa folder ng session, sa machine ng session. Puwede kang magbasa ng mga file at mag-edit ng mga umiiral na text file doon.

- Isa-isang binubuksan ang mga folder sa **Lahat ng file**. Mga pangalan at path ang tinitingnan ng paghahanap, hindi ang laman ng mga file.
- Nakatago ang mga file na binabalewala ng git. I-on ang **Ipakita ang mga binabalewalang file** para makita ang mga ito.
- Inililista ng **Mga Pagbabago** ang mga hindi pa naka-commit sa folder na ito. Binubuksan ng **Suriin ang diff** ang [diff](review-changes.md), na sumasaklaw sa buong repository.
- Text lang na hanggang 1 MB ang ipinapakita. Hindi mabubuksan ang mga link papunta sa ibang file o folder.
- Ang mga file na karaniwang may lamang lihim, gaya ng `.env` o `id_rsa`, ay nakalista pero hindi ipinapakita ang laman. Nakabatay ito sa pangalan: ipinapakita ang password na nasa ordinaryong file. Hindi itinatago ng [diff](review-changes.md) ang mga ganoong file: ipinapakita nito ang bagong `.env` na hindi binabalewala ng git.
- Ang mga file kung saan itinatago ng pi at pi-web ang sarili nilang data sa pag-sign in ay hindi ipinapakita rito o sa diff. [Ano ang ibig sabihin nito](security.md#what-pi-web-does-to-protect-you)

Hindi kusang sumusunod ang listahan sa mga pagbabago. Gamitin ang button na pang-refresh. Para sa session sa [ibang machine](machines.md), kailangan ng machine na iyon ang beta.51 o mas bago para magpakita ng mga file, at beta.53 o mas bago para i-edit ang mga ito.

### Mag-edit ng text file

Buksan ang file at piliin ang **I-edit**. Isinusulat ng **I-save** ang mga pagbabago mo sa disk. Naka-on ang pag-edit bilang default. Para i-off ito sa isang machine, buksan ang mga setting nito at i-off ang **Payagan ang pag-edit sa Mga File** sa ilalim ng **Iba pang opsyon sa machine**.

- Puwede mong i-edit ang mga umiiral na text file na hanggang 1 MiB sa loob ng folder ng session. Hindi mae-edit ang mga file na maaaring may lamang lihim, ang Git metadata, at ang mga link.
- Nananatili ang mga hindi na-save na draft sa parehong tab ng browser kahit mag-reload. Hanapin ang mga ito sa ilalim ng **Mga hindi na-save na draft**, kahit inalis na ang file. Puwede mong kopyahin ang text mo kung hindi na mase-save ang file dito.
- Kung may nagbago ng file sa disk, pinapanatili ng pi-web ang draft mo. Piliin ang **Tingnan ang bersyon sa disk** para makita kung ano ang nagbago. Pinapalitan ng **I-overwrite ang bersyon sa disk** ang bersyong iyon ng draft mo.

## Magsulat ng mga tala

May dalawang tab din para sa mga tala ang panel sa kanan:

- Ang **Scratchpad** ay isang pahina ng mga tala para sa buong proyekto.
- Ang **Mga Anotasyon** ay mga komento sa isang bahagi ng text. Pumili ng text sa isang mensahe o file at piliin ang **Mag-annotate**. Puwede mong ipadala sa pi nang sabay-sabay ang lahat ng tala mo. Kung hindi ma-save ang isang tala, mananatili ito sa listahan na may button na **Subukan muli** hanggang isara mo ang tab.

## Marinig kapag tapos na ito

Ino-on ng **Mga Setting → Mga Notification** ang isang tunog at isang notification kapag handa na ang sagot. Habang tinitingnan mo ang session na natapos, maririnig mo ang tunog at wala kang matatanggap na notification. [Mga notification sa phone](phone.md#get-a-message-when-pi-is-done)
