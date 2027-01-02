# Hayaang pamahalaan ng isang session ang iba

Ang isang session ng pi ay puwedeng magsimula ng ibang mga session, magbigay sa kanila ng trabaho, basahin ang ginawa nila at magpadala sa kanila ng mga mensahe. Kaya isang session lang ang kailangan mong kausapin, at siya na ang bahala sa iba.

[![Isang session ang nagsisimula ng dalawa pa sa sarili nilang mga folder. Parehong nag-uulat pabalik, at sinusuri ng unang session ang gawa nila](../assets/media/sessions-poster-dark.webp)](../assets/media/sessions-dark.mp4)

Normal na session ang bawat sinisimulan nito. Puwede mo itong buksan sa sidebar, subaybayan ang trabaho at sulatan mismo.

**Mula beta.64, magkakasama na ang mga session na ito.** Sa tab na **Mga Proyekto**, nasa ilalim ng isang session ang mga session na sinimulan nito. Ang mga walang ginagawa ay nasa likod ng isang linya, gaya ng **3 walang ginagawa**. Swarm ang tawag ng pi-web sa ganitong grupo, at ang session sa itaas ang nangungunang session nito. Nakasaad sa ibaba kung alin ang nangangailangan ng mas bagong bersyon.

## Hilingin ito

Sabihin kung ano ang gusto mong ipagawa, at kung ano ang gusto mong ibalik sa iyo:

> Dalawang trabaho para sa susunod na release: ayusin ang mga kulay-abong tile ng mapa, at sumulat ng pahina ng tulong tungkol sa mga offline na mapa. Magsimula ng isang session para sa bawat isa, sa sarili nitong git worktree. Suriin ang gawa nila at mag-ulat sa akin. Huwag mag-merge ng kahit ano.

Iba pang halimbawa:

- "Magsimula ng session sa ~/code/recipe-box na mag-a-update ng mga package. Sabihan mo ako kapag pumasa na ang mga test nito."
- "Ano ang tumatakbo ngayon, at may natigil ba?"
- "Tanungin mo ang session tungkol sa mga tile ng mapa kung bakit nito binago ang cache."
- "Ipa-review sa ibang session ang pagbabagong ito. Wala itong dapat i-edit."
- "I-arkibo ang mga session na na-merge na ang gawa. Ipakita mo muna sa akin ang listahan."

Gumagana ito sa bawat session, sa pamamagitan ng skill na kasama ng [pi package](install.md). Kung hindi ito maisip ng pi, simulan ang mensahe mo sa `/skill:pi-web`.

### Magsimula sa isang swarm

Mula beta.65, puwede mo ring piliin ang **Bagong swarm** sa menu sa tabi ng isang proyekto sa sidebar. Magbubukas ito ng session na mamumuno sa isang swarm, na wala pang ibang kasama. Isulat kung ano ang gusto mong ipagawa. Ang pi ang magpapasya kung paano hahatiin ang trabaho.

Naglalagay ang pi-web ng mga patakaran bago ang una mong mensahe, halimbawa na maghati lang kapag makakatulong, at magtanong muna sa iyo bago mag-publish o magbura ng kahit ano. Nakatiklop ang mga ito sa chat, bilang **Mga patakaran ng swarm**. May sariling mga patakaran ang mga session na sinisimulan nito. Puwede mong baguhin ang dalawang teksto sa **Mga Setting → Swarm**, nang hiwalay sa bawat computer. Nananatili sa isang swarm ang mga patakarang sinimulan nito. Teksto ang mga ito para sa model, hindi kandado.

## Magbigay ng malinaw na utos

Walang alam ang bagong session tungkol sa usapan ninyo. Laman ng isang mahusay na utos ang:

- **Ang gawain,** at kung bakit ito mahalaga
- **Ang lugar:** ang folder, ang branch, ang mga file na mahalaga
- **Ang mga limitasyon:** kung ano ang hindi nito dapat galawin, at kung ano ang nangangailangan ng pahintulot mo
- **Ang dulo:** kung aling mga test ang dapat pumasa
- **Ang ulat:** kung ano ang dapat sabihin ng huli nitong sagot. Mula beta.64, kusang ipinapadala ng pi-web ang sagot na iyon sa namamahalang session, kaya huwag nang humingi ng hiwalay na mensahe

Hindi mo kailangang isulat ito nang mag-isa. Ipasama ito sa namamahalang session.

## Sagutin ang mga tanong nila

Mula beta.64, kapag may tinanong sa iyo ang isa sa mga session na ito, lumalabas ang tanong bilang card sa itaas ng message box ng session na nagsimula rito, at ng nangungunang session. Pumili ng sagot o sumulat ng sarili mo. Hindi mo kailangang buksan ang kabilang session. Minamarkahan ng **Inirerekomenda ng pi** ang opsyong pipiliin ng pi.

## Tingnan ang swarm bilang larawan

Mula beta.65, may button sa itaas ng nangungunang session na nagpapakita ng swarm kapalit ng chat: ang mga tanong para sa iyo, ang nangungunang session, at bawat session na sinimulan nito, kasama ang kalagayan at ginagawa nito. I-click ang isang session para buksan ito. Puwede kang sumagot ng mga tanong, mag-pause at huminto mula roon.

## I-pause o ihinto silang lahat

Mula beta.65, ang menu sa tabi ng nangungunang session sa tab na **Mga Proyekto** ng sidebar ay may:

| | Ano ang mangyayari |
|---|---|
| **I-pause ang swarm** | Tinatapos ng bawat session ang hakbang na ginagawa nito, kaya walang command na napuputol. Hintayin ang **Naka-pause. Ligtas nang umalis.** |
| **Ihinto ang lahat ng session…** | Sabay-sabay na humihinto ang lahat, kahit nasa gitna ng command. Magtatanong muna ito |
| **Ipagpatuloy ang swarm** | Nagpapatuloy sila. Ikaw lang ang puwedeng gumawa nito, hindi ang pi |

Habang naka-pause ang swarm, walang magsisimula rito, at maghihintay ang mga mensahe, pati ang sa iyo. Walang nabubura. Tuloy pa rin ang mga program na iniwan ng isang session na tumatakbo sa background; sinasabi ng pahina kung ilan ang alam ng pi-web.

## Paano bumabalik ang mga ulat

- **Kusa, mula beta.64.** Kapag natapos ng isang session ang run nito, napupunta ang huli nitong sagot sa session na nagsimula rito, kahit pumalya ang run. Puwedeng tapusin ng namamahalang session ang turn nito habang naghihintay; magsisimula ng bagong turn ang ulat.
- **Naghihintay ang namamahalang session.** Nagpapadala ito ng mensahe at nananatiling abala hanggang dumating ang sagot. Mainam ito para sa maikling tanong.
- **Ang session mismo ang nagpapadala ng mensahe.** Ganito ang paraan sa mas lumang pi-web, para sa session na tumatakbo sa terminal, at sa pagitan ng mga session na hindi nagsimula sa isa't isa. Kailangan nito ang ID ng kabilang session.

May mga run na hindi iniuulat: ang run na nagtatapos sa tanong, dahil ikaw ang tinatanong, ang run na ikaw mismo ang nagsimula sa session na iyon, at ang run na hinintay na ng namamahalang session ang sagot.

Sa bawat ulat, isang beses na tumatakbo ang namamahalang session, at gumagastos iyon ng mga token. Para i-off ang mga ulat para sa isang swarm, buksan ang menu sa tabi ng nangungunang session nito sa tab na **Mga Proyekto** at piliin ang **Mga ulat sa nangungunang session…**.

**Pagkatapos ng 30 run na sinimulan ng mga ulat, maghihintay na sila sa iyo.** Sasabihin ito ng chat ng nangungunang session. Pindutin ang **Magpatuloy**, o sumulat ng mensahe sa alinmang session ng swarm.

**Ang mga mensaheng ang session mismo ang nagpapadala** ay dumarating sa abalang session sa isa sa dalawang paraan. Ang mga awtomatikong ulat ay laging naghihintay na matapos ang run nito.

| Paano ipinadala | Ano ang ginagawa rito ng abalang session |
|---|---|
| Normal | Natatanggap ito sa kasalukuyang run, pagkatapos ng mga command na pinapatakbo nito ngayon. Puwede nitong baguhin ang susunod na gagawin ng session |
| May `--queue` | Natatanggap ito kapag natapos na ang kasalukuyang run |

Ang ulat na ipinapadala sa ganitong paraan ay dapat gumamit ng `--queue`, para hindi ito makaabala. Kung tumatakbo sa terminal ang abalang session, o kino-compact nito ang context nito, parehong maghihintay ang dalawang uri. Ang session na walang ginagawa ay agad na magsisimulang magtrabaho sa alinman sa dalawa.

## Kung ano ang ipinapaalam sa iyo

Tahimik ang mga session ng swarm: walang tunog at walang notification sa tuwing may matatapos sa kanila. Ipapaalam sa iyo ng pi-web kapag

- may tinatanong sa iyo ang isa sa kanila
- naghihintay na sa iyo ang mga ulat, pagkatapos ng 30 run
- tapos na ang buong swarm
- huminto ito dahil sa error

Ang session na ikaw mismo ang sumulat ay magpapaalam sa iyo gaya ng dati. Sa [website ng piremotecontrol](remote-access.md#the-piremotecontrol-website), **Handa na ang tugon** muna ang sinasabi ng lahat ng notification na ito sa ngayon.

## Sa iba mo pang mga machine

Kapag may [ilang machine](machines.md), puwedeng magsimula at mamahala ng mga session ang isang session sa lahat ng ito:

> Magsimula ng session sa homelab na aalamin kung bakit mabagal ang backup.

**Mula beta.65, kasama sa swarm ang ganoong session.** Bilang ito sa limitasyong 20, kusang bumabalik ang ulat nito, at umaabot sa iyo ang mga tanong nito sa chat ng nangungunang session. Kung naka-off ang machine, darating ang ulat kapag bumalik na ito. Makikita mo ang session sa [larawan](#see-the-swarm-as-a-picture), hindi sa ilalim ng nangungunang session sa sidebar.

- **Naaabot din ito ng pag-pause at paghinto sa lahat.** Ang machine na naka-off ay makakatanggap ng utos kapag bumalik na ito. Para mag-pause, kailangan din ng machine na iyon ang beta.65 o mas bago; para huminto, hindi na kailangan.
- Para ito sa mga machine na [idinagdag mo sa pi-web na ito](machines.md). Kung binubuksan mo ang pi-web na ito sa pamamagitan ng iba pang pi-web o ng website, hindi ipinapakita roon ang tanong mula sa ikatlong machine.
- Hindi sinusuri ng kabilang machine kung [may puwang pa ito](#before-you-start-ten-of-them), at walang nakukuhang patakaran ng swarm ang mga session nito. Ang mga sisimulan ng mga iyon ay hindi kasama sa swarm mo.
- Nasubukan na namin ito gamit ang dalawang pi-web sa isang computer, pero hindi pa sa dalawang computer.

Sa mas lumang bersyon, hindi makakapag-ulat pabalik ang session na nasa ibang machine. Ang namamahalang session ang kailangang tumingin doon, o maghintay ng sagot.

## Bago ka magsimula ng sampu

- **Gastos:** ginagamit ng bawat session ang model mo at ang mga limitasyon nito, at bawat ulat ay nagsisimula ng panibagong turn sa namamahalang session. Gamitin ito para sa mga trabahong sulit.
- **Load:** hiwalay na process ang bawat session na nagtatrabaho, na may sariling mga test at build. Sapat na ang dalawa o tatlo nang sabay para sa karamihan ng laptop.
- **Puwang:** mula beta.65, naghihintay ang session na sinisimulan ng ibang session habang abala ang computer na ito: kapag 4 na session ng mga swarm ang nagtatrabaho, kapag wala pang 2 GB ng memory o 5 GB ng disk space ang bakante, o kapag punong-puno ang load ng processor. Kusa itong magsisimula kapag may puwang na. Sinasabi ng chat ng nangungunang session kung bakit ito naghihintay, kasama ang **Simulan pa rin**. Baguhin ang mga numero sa **Mga Setting → Swarm**; ang 0 ay nag-o-off ng isang pagsusuri.
- **Mga limitasyon:** mula beta.64, hanggang 20 session lang ang isang swarm, kasama na ang nangungunang session, at dalawang antas sa ilalim nito. Hindi binibilang ang mga naka-arkibong session. Pinipigilan nito ang isang session na aksidenteng magsimula ng napakarami. Hindi ito kandado.
- **Mga file:** kapag dalawang session ang nagbabago ng code sa iisang folder, napapatungan nila ang gawa ng isa't isa. Humingi ng git worktree at branch para sa bawat isa. Puwedeng magsalo sa isang folder ang mga session na nagbabasa lang.
- **Walang katapusang usapan:** puwedeng magtagal nang husto ang dalawang session na nagpapadalahan ng mensahe. Ang limitasyong 30 run ay para lang sa mga ulat na kusang dumarating.

## Ang ulat ay hindi pahintulot mo

Ang mensaheng ipinapadala ng isang session sa iba ay nagsisimula sa linyang nagsasabi kung sino ang nagpadala, at ipinapakita ng chat ang **Ipinadala ng session na** kasama ang pangalan nito. Hindi patunay na ikaw ang sumulat ng isang mensahe dahil lang wala ang linyang iyon: puwedeng hindi ito isama ng isang program. Kaya:

- Sabihin sa utos mo kung ano ang nangangailangan ng oo mula sa iyo: pag-merge, pag-publish, pagbura, paggastos ng pera.
- Ipasuri sa namamahalang session ang resulta. Pahayag lang ang "Pumasa ang lahat ng test" sa isang ulat.

Kasunduan ito, hindi kandado. May parehong mga karapatan sa computer mo ang bawat session gaya mo. [Seguridad](security.md)

## Ang mga command sa likod nito

Ginagamit ng pi ang [`pi-web-ctl`](pi-web-ctl.md) para sa lahat ng ito. Puwede mong patakbuhin ang parehong mga command sa terminal o sa script.

Magsimula ng session. Isasagot nito ang ID ng bago:

```bash
git worktree add -b retry-tiles ../trail-map-tiles main
pi-web-ctl session new --project ../trail-map-tiles --name "Map tiles" --message-file order.md
```

Pinipili ng `--model` at `--thinking` ang model. Kinukuha ng `--like current` ang mga ginagamit ng session na nagpapatakbo ng command.

Magpadala ng mensahe, o maghintay ng sagot. Ang huling command ay nag-iiwan ng mensahe para sa oras na tapos na ang run:

```bash
pi-web-ctl session send "Map tiles" --message "Also cover slow connections."
pi-web-ctl session send "Map tiles" --message "Which files did you change?" --wait
pi-web-ctl session send "Map tiles" --queue --message "Then write the release note."
```

- Kung walang `--wait`, matatapos ang command sa sandaling matanggap ng pi-web ang mensahe. Hindi ibig sabihin noon na natapos na ang trabaho.
- Sumusuko ang `--wait` pagkalipas ng 10 minuto. Patuloy na nagtatrabaho ang session. Nagtatakda ang `--timeout` ng ibang bilang ng segundo.

Tingnan kung ano ang ginagawa ng iba, at maglinis:

```bash
pi-web-ctl project list
pi-web-ctl session status "Map tiles"
pi-web-ctl session read "Map tiles" --last 10
pi-web-ctl session cancel "Map tiles"
pi-web-ctl session archive "Map tiles"
```

Ipinapakita ng `pi-web-ctl swarm status` ang mga session ng isang swarm at kung ilan ang puwede nitong magkaroon. Ino-off ng `pi-web-ctl swarm reports off` ang mga ulat nito. Mula beta.65, ginagawa ng `pi-web-ctl swarm pause` at `pi-web-ctl swarm stop` ang ginagawa ng menu. Sa pahina lang ito maipagpapatuloy.

Pinapangalanan ng `project list` ang mga tumatakbong session ng bawat proyekto sa ilalim ng `runningSessionIds`. Hindi puwedeng i-arkibo ang tumatakbong session. Kailangan ng `--yes` sa pagbura, at tatanungin ka muna ng pi.

### Mga pangalan at ID

- Ang `current` ay ang session na nagpapatakbo ng command. Sinasabi ng pi sa mga command nito kung alin iyon, sa variable na `PI_SESSION_FILE`. Sa ordinaryong terminal, walang kasalukuyang session.
- Para sa ibang session, ang `current` ay tutukoy sa ibang iyon. Kung ang isang session mismo ang kailangang magpadala ng ulat nito, gaya sa mas lumang pi-web, kailangan ng utos nito ang ID ng namamahalang session: ipi-print ito ng `basename "$PI_SESSION_FILE"`.
- Gumagana rin ang pangalan o bahagi nito, basta iisang session lang ang tumutugma. Laging gumagana ang buong ID, na nagtatapos sa `.jsonl`. Para sa session sa proyektong itinago mo sa sidebar, ito lang ang paraan.

### Sa ibang machine

Idagdag ang `--machine`, at ibigay ang buong path ng folder doon:

```bash
pi-web-ctl session new --machine homelab --project /home/alex/code/backups --name "Slow backup" --message-file order.md
pi-web-ctl session read "Slow backup" --machine homelab
pi-web-ctl session list --machine all
```
