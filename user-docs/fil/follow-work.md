# Tingnan kung ano ang ginawa ng agent

Bago sumagot, nagbabasa ng mga file, nagpapatakbo ng mga command at nag-e-edit ng code ang pi. Sa pi-web, isang linya lang sa chat ang bawat ganitong takbo ng trabaho, kaya madaling basahin ang usapan. I-click ang linya para makita ang bawat hakbang.

![Isang session sa pi-web: nasa gitna ang chat na may isang linya para sa trabaho ng agent, at nasa panel sa kanan ang 13 hakbang nito](../assets/media/session-dark.webp)

Ito ang **view ng aktibidad**. Naka-on ito bilang default.

## Basahin ang linya

Sinasabi ng linyang tulad ng *Ran 3 commands, read 2 files, edited 3 files · 13 steps · 1 failed* kung ano ang nangyari at gaano ito katagal. Habang nagtatrabaho ang pi, ipinapakita nito ang kasalukuyang hakbang, isang timer at ang pinakahuling naisip.

Ang ibig sabihin ng *1 failed* ay may hakbang na nagbalik ng error, halimbawa sa pagpapatakbo ng test. Madalas na inaayos ng mga agent ang sanhi sa mga sumunod na hakbang, kaya basahin muna ang sagot sa ibaba bago mag-alala.

## Buksan ang mga hakbang

Sa computer, bumubukas ang mga hakbang sa isang panel sa kanan. Sa phone, bumubukas ang mga ito sa isang sheet. I-click ang isang hakbang para sa mga detalye nito:

- **Mga command** kasama ang output at exit code
- **Mga edit** bilang diff
- **Mga file** na binasa o isinulat ng pi
- **Mga naisip**, kung ibinabahagi ng model ang mga ito

![Ipinapakita ng nakabukas na hakbang ang command, ang output nito at ang exit code](../assets/media/steps-dark.webp)

May mga button ang bawat hakbang para kopyahin ang link nito, lagyan ito ng label, at i-fork ang session mula roon.

## Sa chat na lang makita ang lahat

Pindutin ang `A`, o i-click ang **Aktibidad** sa itaas ng session, para i-off ang view ng aktibidad sa session na ito. Makikita na sa mismong chat ang mga naisip, tool call at output ng mga ito. Ipinapakita at itinatago ang mga ito ng mga key na ito:

| Key | Ipinapakita o itinatago |
|---|---|
| `T` | Mga naisip |
| `O` | Mga tool call |
| `P` | Output ng tool |

Para baguhin kung ano ang simula ng bawat session, buksan ang **Mga Setting → Display ng session**.

## Buksan ang mga file na ginawa ng pi

Tinitipon ng tab na **Mga Artifact** sa kanan ang mga file na isinulat ng pi at ang mahahabang piraso ng code mula sa chat. May preview ang mga Markdown, HTML at SVG na file.

![Ipinapakita ng tab na Mga Artifact ang preview ng isang HTML page na ginawa ng pi](../assets/media/artifacts-dark.webp)

- Bilang default, mga Markdown at HTML na file lang ang nasa listahan. Baguhin ang **Mga Setting → Mga Artifact → Include filter** para makita ang iba.
- Tumatakbo sa sandbox ang mga preview ng HTML at SVG at hindi makakapag-load ng anuman mula sa internet, kaya mukhang kulang ang ganitong page doon.
- Ang mga pagbabagong nakita lang sa usapan ang alam ng pi-web. Kung may command na nagbago sa file pagkatapos, mas bago ang file na nasa disk.

## Magtala

May dalawa pang tab ang panel sa kanan:

- Ang **Scratchpad** ay isang page ng mga tala para sa buong proyekto.
- Ang **Mga Anotasyon** ay mga komento sa isang piraso ng text. Pumili ng text sa isang mensahe o file at piliin ang **Mag-annotate**. Puwede mong ipadala sa pi ang lahat ng tala mo nang sabay-sabay.

## Malaman kapag tapos na

Ino-on ng **Mga Setting → Mga Notification** ang tunog at notification kapag handa na ang sagot. [Mga notification sa phone](phone.md#get-a-message-when-pi-is-done)
