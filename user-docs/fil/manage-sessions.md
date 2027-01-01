# Hayaang pamahalaan ng isang session ang iba

Ang isang session ng pi ay puwedeng magsimula ng ibang session, bigyan sila ng trabaho, basahin ang ginawa nila at padalhan sila ng mensahe. Kaya puwede kang makipag-usap sa iisang session, at ito na ang bahala sa iba.

[![Nagsimula ang isang session ng dalawa pa sa kani-kanilang folder. Nag-ulat pabalik ang dalawa, at sinuri ng unang session ang trabaho nila](../assets/media/sessions-poster-dark.webp)](../assets/media/sessions-dark.mp4)

Normal na session ang bawat sinisimulan nito. Puwede mo itong buksan sa sidebar, subaybayan ang trabaho at sulatan ito mismo.

**Mula sa beta.64, magkakasama na ang mga session na ito.** Sa tab na **Mga Proyekto**, nasa ilalim ng isang session ang mga session na sinimulan nito. Ang mga walang ginagawa ay nakatago sa iisang linya, gaya ng **3 walang ginagawa**. Swarm ang tawag ng pi-web sa ganitong grupo, at lead ang session na nasa tuktok.

## Hilingin ito

Sabihin kung ano ang gusto mong magawa, at kung ano ang gusto mong ibalik sa iyo:

> Dalawang trabaho para sa susunod na release: ayusin ang mga kulay-abong tile ng mapa, at magsulat ng help page tungkol sa mga offline na mapa. Magsimula ng session para sa bawat isa, sa sarili nitong git worktree. Suriin ang trabaho nila at mag-ulat sa akin. Huwag mag-merge ng kahit ano.

Iba pang halimbawa:

- "Magsimula ng session sa ~/code/recipe-box na mag-a-update ng mga package. Sabihan ako kapag pumasa na ang mga test nito."
- "Ano ang tumatakbo ngayon, at may na-stuck ba?"
- "Tanungin ang session tungkol sa mga tile ng mapa kung bakit nito binago ang cache."
- "Ipa-review sa ibang session ang pagbabagong ito. Hindi ito dapat mag-edit ng kahit ano."
- "I-archive ang mga session na na-merge na ang trabaho. Ipakita muna sa akin ang listahan."

Gumagana ito sa bawat session, sa pamamagitan ng skill na kasama ng [pi package](install.md). Kung hindi ito maisip ng pi, simulan ang mensahe mo sa `/skill:pi-web`.

## Magbigay ng malinaw na utos

Walang alam ang bagong session tungkol sa usapan ninyo. Ang isang mahusay na utos ay may:

- **Gawain,** at kung bakit ito mahalaga
- **Lugar:** ang folder, ang branch, ang mga file na mahalaga
- **Mga limitasyon:** kung ano ang hindi nito dapat galawin, at kung ano ang kailangan ng iyong pahintulot
- **Katapusan:** kung aling mga test ang dapat pumasa
- **Ulat:** kung ano ang dapat sabihin ng huling sagot nito. Mula sa beta.64, kusang ipinapadala ng pi-web ang sagot na iyon sa namamahalang session, kaya huwag nang humingi pa ng mensahe

Hindi mo kailangang isulat ito mismo. Hilingin sa namamahalang session na isama ito.

## Sagutin ang mga tanong nila

Mula sa beta.64, kapag may tanong sa iyo ang isa sa mga session na ito, lalabas ang tanong bilang card sa itaas ng message box ng session na nagsimula rito, at ng lead. Pumili ng sagot o isulat ang sarili mong sagot. Hindi mo kailangang buksan ang kabilang session. Minamarkahan ng **Inirerekomenda ng pi** ang opsyong pipiliin ng pi.

## Paano bumabalik ang mga ulat

- **Kusa, mula sa beta.64.** Kapag natapos ng isang session ang run nito, napupunta ang huling sagot nito sa session na nagsimula rito, kahit pumalya ang run. Puwedeng tapusin muna ng namamahalang session ang turn nito; magsisimula ng bagong turn ang ulat.
- **Naghihintay ang namamahalang session.** Nagpapadala ito ng mensahe at nananatiling abala hanggang dumating ang sagot. Mainam ito para sa maikling tanong.
- **Nagpapadala ng mensahe ang session.** Ganito ang paraan sa mas lumang pi-web, sa session na tumatakbo sa terminal, at sa pagitan ng mga session na hindi nagsimula sa isa't isa. Kailangan nito ang ID ng kabilang session.

May mga run na hindi iniuulat: ang run na nagtatapos sa tanong, dahil ikaw ang tinatanong; ang run na ikaw mismo ang nagsimula sa session na iyon; at ang run na hinintay na ng namamahalang session ang sagot.

Sa bawat ulat, nagkakaroon ng isang run ang namamahalang session, at gumagastos ito ng token. Para i-off ang mga ulat ng isang swarm, buksan ang menu sa tabi ng lead nito sa sidebar at piliin ang **Mga ulat sa nangungunang session…**.

**Pagkatapos ng 30 run na sinimulan ng mga ulat, hihintayin ka na nila.** Sasabihin iyon ng chat ng lead. Pindutin ang **Magpatuloy**, o magsulat ng mensahe sa alinmang session ng swarm.

**Ang mga mensaheng ipinapadala mismo ng session** ay dumarating sa abalang session sa isa sa dalawang paraan. Ang mga awtomatikong ulat ay laging naghihintay na matapos ang run nito.

| Paano ipinadala | Ano ang ginagawa rito ng abalang session |
|---|---|
| Normal | Natatanggap ito habang tumatakbo ang kasalukuyang run, pagkatapos ng mga command na pinapatakbo nito ngayon. Puwede nitong baguhin ang susunod na gagawin ng session |
| May `--queue` | Natatanggap ito kapag natapos na ang kasalukuyang run |

Dapat gumamit ng `--queue` ang ulat na ipinapadala sa ganitong paraan, para hindi ito makaabala. Kung tumatakbo sa terminal ang abalang session, o kino-compact nito ang context, parehong maghihintay ang dalawang uri. Ang session na walang ginagawa ay agad na nagsisimulang magtrabaho sa alinman sa dalawa.

## Ano ang ipinapaalam sa iyo

Tahimik ang mga session ng isang swarm: walang tunog at walang notification sa tuwing may matatapos na isa. Sasabihan ka ng pi-web kapag

- may tanong sa iyo ang isa sa kanila
- naghihintay na sa iyo ang mga ulat, pagkatapos ng 30 run
- tapos na ang buong swarm
- huminto ito dahil sa error

Ang session na ikaw mismo ang sumulat ay magsasabi sa iyo gaya ng dati. Sa [piremotecontrol website](remote-access.md#the-piremotecontrol-website), **Handa na ang tugon** muna ang nakasulat sa lahat ng notification na ito sa ngayon.

## Sa iba mo pang machine

Kung [maraming machine](machines.md), puwedeng magsimula at mamahala ng mga session ang isang session sa lahat ng ito:

> Magsimula ng session sa homelab na susuri kung bakit mabagal ang backup.

Isang direksyon lang ang access: hindi maipapadala pabalik ng session sa kabilang machine ang ulat nito, at hindi ito kasama sa swarm. Ang namamahalang session mismo ang kailangang tumingin doon, o maghintay ng sagot.

## Bago ka magsimula ng sampu

- **Gastos:** ginagamit ng bawat session ang model mo at ang mga limit nito, at ang bawat ulat ay nagsisimula ng panibagong turn sa namamahalang session. Gamitin ito sa mga trabahong sulit.
- **Bigat sa computer:** bawat nagtatrabahong session ay sariling proseso, na may sariling mga test at build. Sapat na ang dalawa o tatlo nang sabay para sa karamihan ng laptop.
- **Mga limitasyon:** mula sa beta.64, hanggang 20 session lang ang isang swarm, kasama ang lead, at hanggang dalawang antas sa ibaba ng lead. Hindi binibilang ang mga naka-archive na session. Pinipigilan nito ang isang session na magsimula nang sobrang dami dahil sa pagkakamali. Hindi ito lock.
- **Mga file:** kapag dalawang session ang nagbabago ng code sa iisang folder, mapapatungan nila ang trabaho ng isa't isa. Humiling ng git worktree at branch para sa bawat isa. Puwedeng magbahagi ng folder ang mga session na nagbabasa lang.
- **Walang katapusang usapan:** ang dalawang session na nagpapadalahan ng mensahe ay puwedeng magtuloy-tuloy nang matagal. Para lang sa mga ulat na kusang dumarating ang limit na 30 run.

## Ang ulat ay hindi mo pahintulot

Ang mensaheng ipinapadala ng isang session sa isa pa ay nagsisimula sa linyang nagsasabi kung sino ang nagpadala, at ipinapakita ng chat ang **Ipinadala ng session na** kasama ang pangalan nito. Hindi patunay na ikaw ang sumulat ng isang mensahe kahit wala ang linyang iyon: puwedeng hindi ito isama ng isang program. Kaya:

- Sabihin sa utos mo kung ano ang kailangan ng oo mo: pag-merge, pag-publish, pagbura, paggastos ng pera.
- Ipasuri sa namamahalang session ang resulta. Ang "Pumasa ang lahat ng test" sa isang ulat ay sinasabi pa lang.

Kasunduan ito, hindi lock. Ang bawat session ay may parehong mga karapatan sa computer mo gaya ng sa iyo. [Seguridad](security.md)

## Ang mga command sa likod nito

Ginagamit ng pi ang [`pi-web-ctl`](pi-web-ctl.md) para sa lahat ng ito. Puwede mong patakbuhin ang parehong mga command sa terminal o sa script.

Magsimula ng session. Isasagot nito ang ID ng bago:

```bash
git worktree add -b retry-tiles ../trail-map-tiles main
pi-web-ctl session new --project ../trail-map-tiles --name "Map tiles" --message-file order.md
```

Pinipili ng `--model` at `--thinking` ang model. Kinukuha ng `--like current` ang sa session na nagpapatakbo ng command.

Magpadala ng mensahe, o maghintay ng sagot. Ang huling command ay nag-iiwan ng mensahe para sa pagkatapos ng run:

```bash
pi-web-ctl session send "Map tiles" --message "Also cover slow connections."
pi-web-ctl session send "Map tiles" --message "Which files did you change?" --wait
pi-web-ctl session send "Map tiles" --queue --message "Then write the release note."
```

- Kung walang `--wait`, natatapos ang command sa sandaling matanggap ng pi-web ang mensahe. Hindi ibig sabihin nito na tapos na ang trabaho.
- Sumusuko ang `--wait` pagkalipas ng 10 minuto. Patuloy na nagtatrabaho ang session. Magtakda ng ibang bilang ng segundo gamit ang `--timeout`.

Tingnan ang ginagawa ng iba, at maglinis:

```bash
pi-web-ctl project list
pi-web-ctl session status "Map tiles"
pi-web-ctl session read "Map tiles" --last 10
pi-web-ctl session cancel "Map tiles"
pi-web-ctl session archive "Map tiles"
```

Ipinapakita ng `pi-web-ctl swarm status` ang mga session ng isang swarm at kung ilan ang puwede nitong magkaroon. Ino-off ng `pi-web-ctl swarm reports off` ang mga ulat nito.

Nakalista sa `project list` ang mga tumatakbong session ng bawat proyekto sa ilalim ng `runningSessionIds`. Hindi puwedeng i-archive ang tumatakbong session. Kailangan ng `--yes` sa pagbura, at tatanungin ka muna ng pi.

### Mga pangalan at ID

- Ang `current` ay ang session na nagpapatakbo ng command. Sinasabi ng pi sa mga command nito kung alin iyon, sa variable na `PI_SESSION_FILE`. Sa ordinaryong terminal, walang kasalukuyang session.
- Para sa ibang session, ang `current` ay mangangahulugang ang session na iyon mismo. Kung kailangang ipadala ng session ang ulat nito mismo, gaya sa mas lumang pi-web, kailangang nasa utos nito ang ID ng namamahalang session: ipi-print iyon ng `basename "$PI_SESSION_FILE"`.
- Gumagana rin ang pangalan o bahagi nito, basta isang session lang ang tumutugma. Laging gumagana ang buong ID, na nagtatapos sa `.jsonl`. Para sa session sa proyektong itinago mo sa sidebar, ito lang ang paraan.

### Sa ibang machine

Idagdag ang `--machine`, at ibigay ang buong path ng folder doon:

```bash
pi-web-ctl session new --machine homelab --project /home/alex/code/backups --name "Slow backup" --message-file order.md
pi-web-ctl session read "Slow backup" --machine homelab
pi-web-ctl session list --machine all
```
