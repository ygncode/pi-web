# Tingnan ang ginawa ng agent

Nagbabasa ng mga file, nagpapatakbo ng mga command at nag-e-edit ng code ang pi bago ito sumagot. Ipinapakita ng pi-web ang bawat run ng trabahong iyon bilang isang linya sa chat, kaya madaling basahin ang usapan. I-click ang linya para makita ang bawat hakbang.

![Isang session sa pi-web: ang chat sa gitna na may isang linya para sa trabaho ng agent, at ang 13 hakbang nito sa isang panel sa kanan](../assets/media/session-dark.webp)

Ito ang **view ng aktibidad**. Naka-on ito bilang default.

## Basahin ang linya

Sinasabi ng linyang gaya ng *Ran 3 commands, read 2 files, edited 3 files · 13 steps · 1 failed* kung ano ang nangyari at gaano ito katagal. Habang nagtatrabaho ang pi, ipinapakita nito ang kasalukuyang hakbang, isang timer at ang pinakabagong pag-iisip.

Ang *1 failed* ay nangangahulugang may hakbang na nagbalik ng error, halimbawa isang test run. Madalas na inaayos ng mga agent ang sanhi sa mga susunod na hakbang, kaya basahin muna ang sagot sa ibaba bago ka mag-alala.

## Buksan ang mga hakbang

Sa computer, bumubukas ang mga hakbang sa isang panel sa kanan. Sa telepono, bumubukas ang mga ito sa isang sheet. I-click ang isang hakbang para sa mga detalye nito:

- **Mga command** kasama ang output at exit code ng mga ito
- **Mga edit** bilang diff
- **Mga file** na binasa o isinulat ng pi
- **Mga pag-iisip**, kung ibinabahagi ng model

![Ipinapakita ng nakabukas na hakbang ang command, ang output nito at ang exit code](../assets/media/steps-dark.webp)

May mga button ang bawat hakbang para kopyahin ang link nito, lagyan ito ng label, at i-fork ang session mula roon.

## Sa halip, tingnan ang lahat sa chat

Pindutin ang `A`, o i-click ang **Aktibidad** sa itaas ng session, para i-off ang view ng aktibidad sa session na ito. Makikita na sa mismong chat ang mga pag-iisip, tool call at output ng mga ito. Ipinapakita at itinatago ang mga ito ng mga key na ito:

| Key | Ipinapakita o itinatago |
|---|---|
| `T` | Mga pag-iisip |
| `O` | Mga tool call |
| `P` | Output ng tool |

Para baguhin kung paano nagsisimula ang bawat session, buksan ang **Mga Setting → Display ng session**.

## Buksan ang mga file na ginawa ng pi

Tinitipon ng tab na **Mga Artifact** sa kanan ang mga file na isinulat ng pi at ang mas mahahabang piraso ng code mula sa chat. May preview ang mga Markdown, HTML at SVG file.

![Ipinapakita ng tab na Mga Artifact ang preview ng isang HTML page na ginawa ng pi](../assets/media/artifacts-dark.webp)

- Bilang default, mga Markdown at HTML file lang ang ipinapakita ng listahan. Baguhin ang **Mga Setting → Mga Artifact → Include filter** para makita ang iba.
- Tumatakbo sa sandbox ang mga HTML at SVG preview at hindi makakapag-load ng kahit ano mula sa internet, kaya mukhang hindi kumpleto roon ang ganoong page.
- Ang mga pagbabago lang na nakita sa usapan ang alam ng pi-web. Kung may command na nagbago ng file pagkatapos, mas bago ang file na nasa disk.

## Magsulat ng mga tala

May dalawa pang tab ang panel sa kanan:

- Ang **Scratchpad** ay pahina ng mga tala para sa buong proyekto.
- Ang **Mga Anotasyon** ay mga komento sa isang bahagi ng teksto. Pumili ng teksto sa isang mensahe o file at piliin ang **Mag-annotate**. Puwede mong ipadala sa pi ang lahat ng tala mo nang sabay-sabay.

## Malaman kapag tapos na

Ino-on ng **Mga Setting → Mga Notification** ang tunog at notification kapag handa na ang sagot. [Mga notification sa telepono](phone.md#get-a-message-when-pi-is-done)
