# Hayaang pamahalaan ng isang session ang iba

Ang isang session ng pi ay puwedeng magsimula ng ibang mga session, magbigay sa kanila ng trabaho, basahin ang ginawa nila at magpadala sa kanila ng mga mensahe. Kaya puwede kang makipag-usap sa iisang session, at ito na ang bahala sa iba.

[![Isang session ang nagsisimula ng dalawa pa sa kani-kanilang folder. Parehong nag-uulat pabalik, at sinusuri ng unang session ang gawa nila](../assets/media/sessions-poster-dark.webp)](../assets/media/sessions-dark.mp4)

Karaniwang session ang bawat sinisimulan nito. Puwede mo itong buksan sa sidebar, subaybayan ang trabaho at sulatan nang ikaw mismo.

## Hilingin ito

Sabihin kung ano ang gusto mong ipagawa, at kung ano ang gusto mong ibalik sa iyo:

> Dalawang trabaho para sa susunod na release: ayusin ang mga kulay-abong tile ng mapa, at sumulat ng help page tungkol sa mga offline na mapa. Magsimula ng session para sa bawat isa, sa sarili nitong git worktree. Suriin ang gawa nila at mag-ulat sa akin. Huwag mag-merge ng kahit ano.

Iba pang mga halimbawa:

- "Magsimula ng session sa ~/code/recipe-box na mag-a-update ng mga package. Sabihan mo ako kapag pumasa na ang mga test nito."
- "Ano ang tumatakbo ngayon, at may na-stuck ba?"
- "Tanungin ang session tungkol sa mga tile ng mapa kung bakit nito binago ang cache."
- "Ipa-review ang pagbabagong ito sa ibang session. Wala itong dapat i-edit."
- "I-arkibo ang mga session na na-merge na ang gawa. Ipakita muna sa akin ang listahan."

Gumagana ito sa bawat session, sa pamamagitan ng skill na kasama ng [pi package](install.md). Kung hindi ito maisip ng pi, simulan ang mensahe mo sa `/skill:pi-web`.

## Magbigay ng malinaw na utos

Walang alam ang bagong session tungkol sa usapan ninyo. Ang mahusay na utos ay may:

- **Gawain,** at kung bakit ito mahalaga
- **Lugar:** ang folder, ang branch, ang mga file na mahalaga
- **Mga limitasyon:** kung ano ang hindi nito dapat galawin, at kung ano ang nangangailangan ng pahintulot mo
- **Katapusan:** kung aling mga test ang dapat pumasa
- **Ulat:** kung ano ang ipapadala, at sa aling session

Hindi mo kailangang isulat ito nang ikaw mismo. Hilingin sa namamahalang session na isama ito.

## Paano bumabalik ang mga ulat

May dalawang paraan:

- **Kusang nag-uulat ang session.** Ibinibigay ng namamahalang session ang sarili nitong ID, at nagpapadala roon ng mensahe ang isa kapag tapos na ito. Samantala, puwedeng tapusin ng namamahalang session ang turn nito. Magsisimula ng bago ang ulat. Ito ang mas mainam na paraan para sa mahabang trabaho.
- **Naghihintay ang namamahalang session.** Nagpapadala ito ng mensahe at nananatiling abala hanggang dumating ang sagot. Mainam ito para sa maikling tanong.

Ang mensahe sa session na nagtatrabaho na ay dumarating sa isa sa dalawang paraan:

| Ipinadala | Ano ang ginagawa rito ng abalang session |
|---|---|
| Nang normal | Natatanggap ito habang nasa kasalukuyang run, pagkatapos ng mga command na pinapatakbo nito ngayon. Puwede nitong baguhin ang susunod na gagawin ng session |
| Gamit ang `--queue` | Natatanggap ito kapag natapos na ang kasalukuyang run |

Dapat gumamit ng `--queue` ang mga ulat, para hindi sila makaistorbo. Kung tumatakbo ang session sa terminal, o kino-compact nito ang context niya, parehong naghihintay ang dalawang uri. Ang nakatenggang session ay agad na nagsisimulang magtrabaho sa alinman sa dalawa.

## Sa iba mo pang machine

Kapag may [ilang machine](machines.md), puwedeng magsimula at mamahala ang isang session ng mga session sa lahat ng ito:

> Magsimula ng session sa homelab na titingin kung bakit mabagal ang backup.

Isang direksyon lang ang access: hindi maipapadala pabalik ng session sa ibang machine ang ulat nito. Ang namamahalang session mismo ang kailangang tumingin doon, o maghintay ng sagot.

## Bago ka magsimula ng sampu

- **Gastos:** ginagamit ng bawat session ang model mo at ang mga limitasyon nito, at bawat ulat ay nagsisimula ng panibagong turn sa namamahalang session. Gamitin ito sa mga trabahong sulit.
- **Load:** bawat nagtatrabahong session ay sariling proseso, na may sariling mga test at build. Walang itinatakdang limitasyon ang pi-web. Sapat na ang dalawa o tatlo nang sabay para sa karamihan ng laptop.
- **Mga file:** ang dalawang session na nagbabago ng code sa iisang folder ay nag-o-overwrite ng gawa ng isa't isa. Humiling ng git worktree at branch para sa bawat isa. Puwedeng magsalo sa isang folder ang mga session na nagbabasa lang.
- **Walang katapusang usapan:** ang dalawang session na nagsasagutan ay puwedeng magtagal nang husto. Humiling ng isang ulat sa dulo, hindi ng pag-uusap.

## Ang ulat ay hindi pahintulot mo

Ang mensahe mula sa ibang session ay kamukhang-kamukha ng mensaheng ikaw ang nag-type. Hindi minamarkahan ng pi-web kung sino ang nagpadala nito. Kaya:

- Sabihin sa utos mo kung ano ang nangangailangan ng oo mula sa iyo: pag-merge, pag-publish, pagbura, paggastos ng pera.
- Hilingin sa mga session na simulan ang ulat gamit ang pangalan nila, gaya ng *Report from Map tiles*.
- Ipasuri sa namamahalang session ang resulta. Pahayag lang ang "Pumasa ang lahat ng test" sa isang ulat.

Kasunduan ito, hindi kandado. Ang bawat session ay may parehong mga karapatan sa computer mo gaya ng sa iyo. [Seguridad](security.md)

## Ang mga command sa likod nito

Gumagamit ang pi ng [`pi-web-ctl`](pi-web-ctl.md) para sa lahat ng ito. Puwede mong patakbuhin ang parehong mga command sa terminal o sa script.

Magsimula ng session. Sasagot ito ng ID ng bago:

```bash
git worktree add -b retry-tiles ../trail-map-tiles main
pi-web-ctl session new --project ../trail-map-tiles --name "Map tiles" --message-file order.md
```

`--model` at `--thinking` ang pumipili ng model. Kinukuha ng `--like current` ang mga gamit ng session na nagpapatakbo ng command.

Magpadala ng mensahe, maghintay ng sagot, o mag-iwan ng ulat:

```bash
pi-web-ctl session send "Map tiles" --message "Also cover slow connections."
pi-web-ctl session send "Map tiles" --message "Which files did you change?" --wait
pi-web-ctl session send SESSION_ID --queue --message "Report from Map tiles: done, 39 tests pass."
```

- Kung walang `--wait`, natatapos ang command pagkatanggap ng pi-web sa mensahe. Hindi ibig sabihin noon na tapos na ang trabaho.
- Sumusuko ang `--wait` pagkalipas ng 10 minuto. Patuloy na nagtatrabaho ang session. Nagtatakda ang `--timeout` ng ibang bilang ng segundo.

Tingnan ang ginagawa ng iba, at maglinis:

```bash
pi-web-ctl project list
pi-web-ctl session status "Map tiles"
pi-web-ctl session read "Map tiles" --last 10
pi-web-ctl session cancel "Map tiles"
pi-web-ctl session archive "Map tiles"
```

Pinapangalanan ng `project list` ang mga tumatakbong session ng bawat proyekto sa ilalim ng `runningSessionIds`. Hindi maaaring i-arkibo ang tumatakbong session. Kailangan ng `--yes` ang pagbura, at tatanungin ka muna ng pi.

### Mga pangalan at ID

- Ang `current` ay ang session na nagpapatakbo ng command. Sinasabi ng pi sa mga command nito kung alin iyon, sa variable na `PI_SESSION_FILE`. Sa simpleng terminal, walang kasalukuyang session.
- Para sa ibang session, ang `current` ay tutukoy sa ibang session na iyon. Kaya kailangan ng utos ang ID ng namamahalang session: ipi-print ito ng `basename "$PI_SESSION_FILE"`.
- Gumagana rin ang pangalan o bahagi nito, basta iisang session lang ang tumutugma. Palaging gumagana ang buong ID, na nagtatapos sa `.jsonl`. Para sa session sa proyektong itinago mo sa sidebar, ito lang ang paraan.

### Sa ibang machine

Idagdag ang `--machine`, at ibigay ang buong path ng folder doon:

```bash
pi-web-ctl session new --machine homelab --project /home/alex/code/backups --name "Slow backup" --message-file order.md
pi-web-ctl session read "Slow backup" --machine homelab
pi-web-ctl session list --machine all
```
