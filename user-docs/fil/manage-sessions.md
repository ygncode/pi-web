# Hayaang pamahalaan ng isang session ang iba

Puwedeng magsimula ang isang pi session ng ibang mga session, bigyan sila ng trabaho, basahin ang ginawa nila at padalhan sila ng mensahe. Kaya puwedeng isang session lang ang kausapin mo, at siya na ang bahala sa iba.

[![Nagsisimula ang isang session ng dalawa pa sa kani-kanilang folder. Nag-uulat pabalik ang dalawa, at tinitingnan ng unang session ang gawa nila](../assets/media/sessions-poster-dark.webp)](../assets/media/sessions-dark.mp4)

Normal na session ang bawat sinisimulan nito. Puwede mo itong buksan sa sidebar, subaybayan ang trabaho at sulatan mismo.

## Hilingin ito

Sabihin kung ano ang gusto mong magawa, at kung ano ang gusto mong ibalik sa iyo:

> Dalawang trabaho para sa susunod na release: ayusin ang mga kulay-abong map tile, at sumulat ng help page tungkol sa mga offline na mapa. Magsimula ng session para sa bawat isa, sa sarili nitong git worktree. Tingnan ang gawa nila at mag-ulat sa akin. Huwag mag-merge ng kahit ano.

Iba pang halimbawa:

- "Magsimula ng session sa ~/code/recipe-box na mag-a-update ng mga package. Sabihan mo ako kapag pumasa na ang mga test nito."
- "Ano ang tumatakbo ngayon, at may na-stuck ba?"
- "Tanungin ang session tungkol sa map tiles kung bakit nito binago ang cache."
- "Ipa-review ang pagbabagong ito sa ibang session. Wala itong dapat i-edit."
- "I-archive ang mga session na na-merge na ang gawa. Ipakita muna sa akin ang listahan."

Gumagana ito sa bawat session, sa pamamagitan ng skill na kasama ng [pi package](install.md). Kung hindi ito maisip ni pi, simulan ang mensahe mo sa `/skill:pi-web`.

## Magbigay ng malinaw na utos

Walang alam ang bagong session tungkol sa usapan ninyo. Ang mahusay na utos ay may:

- **Gawain,** at kung bakit ito mahalaga
- **Lugar:** ang folder, ang branch, ang mga file na kailangan
- **Hangganan:** ang hindi nito dapat galawin, at ang nangangailangan ng pag-apruba mo
- **Katapusan:** kung aling mga test ang kailangang pumasa
- **Ulat:** kung ano ang ipapadala, at sa aling session

Hindi mo kailangang isulat ito nang mag-isa. Ipasama ito sa session na namamahala.

## Paano bumabalik ang mga ulat

May dalawang paraan:

- **Kusang nag-uulat ang session.** Ibinibigay ng namamahalang session ang sarili nitong ID, at doon magpapadala ng mensahe ang isa kapag tapos na. Puwede namang tapusin muna ng namamahalang session ang turn nito. Magsisimula ng panibagong turn ang ulat. Ito ang mas mainam para sa mahabang trabaho.
- **Naghihintay ang namamahalang session.** Nagpapadala ito ng mensahe at nananatiling abala hanggang dumating ang sagot. Maganda ito para sa maikling tanong.

Sa dalawang paraan dumarating ang mensahe sa session na nagtatrabaho na:

| Paano ipinadala | Ano ang ginagawa rito ng abalang session |
|---|---|
| Normal | Natatanggap ito habang tumatakbo pa ang kasalukuyang run, pagkatapos ng mga command na pinapatakbo nito ngayon. Puwede nitong mabago ang susunod na gagawin ng session |
| May `--queue` | Natatanggap ito kapag tapos na ang kasalukuyang run |

Dapat gumamit ng `--queue` ang mga ulat, para hindi makaabala. Kung tumatakbo ang session sa terminal, o kinokompak nito ang context nito, naghihintay ang parehong uri. Ang session na walang ginagawa ay agad nagsisimula sa alinman.

## Sa iba mong mga machine

Kapag may [ilang machine](machines.md), puwedeng magsimula at mamahala ang isang session ng mga session sa lahat ng ito:

> Magsimula ng session sa homelab na titingin kung bakit mabagal ang backup.

Iisang direksiyon lang ang access: hindi makapagpapadala ng ulat pabalik ang session sa kabilang machine. Ang namamahalang session mismo ang kailangang tumingin doon, o maghintay ng sagot.

## Bago ka magsimula ng sampu

- **Gastos:** ginagamit ng bawat session ang model mo at ang mga limit nito, at ang bawat ulat ay nagsisimula ng panibagong turn sa namamahalang session. Gamitin ito sa mga trabahong sulit.
- **Load:** sariling proseso ang bawat nagtatrabahong session, na may sariling mga test at build. Walang itinatakdang limit ang pi-web. Sapat na ang dalawa o tatlo nang sabay para sa karamihan ng laptop.
- **Mga file:** kapag dalawang session ang nagbabago ng code sa iisang folder, napapatungan nila ang gawa ng isa't isa. Humingi ng git worktree at branch para sa bawat isa. Puwedeng magbahagi ng folder ang mga session na nagbabasa lang.
- **Walang katapusang usapan:** puwedeng tumagal nang husto ang dalawang session na sumasagot sa isa't isa. Humingi ng isang ulat sa dulo, hindi ng usapan.

## Hindi mo pag-apruba ang isang ulat

Ang mensahe mula sa ibang session ay kamukhang-kamukha ng mensaheng ikaw mismo ang nag-type. Hindi minamarkahan ng pi-web kung sino ang nagpadala. Kaya:

- Sabihin sa utos mo kung ano ang nangangailangan ng oo mo: pag-merge, pag-publish, pagbura, paggastos ng pera.
- Pasimulan sa mga session ang ulat nila gamit ang pangalan nila, gaya ng *Ulat mula sa Map tiles*.
- Ipasuri sa namamahalang session ang resulta. Ang "Pumasa ang lahat ng test" sa isang ulat ay sinasabi lang, hindi pa napapatunayan.

Kasunduan ito, hindi kandado. Pareho ang karapatan ng bawat session at ng sa iyo sa computer mo. [Seguridad](security.md)

## Ang mga command sa likod nito

Ginagamit ni pi ang [`pi-web-ctl`](pi-web-ctl.md) para sa lahat ng ito. Puwede mong patakbuhin ang parehong mga command sa terminal o sa script.

Magsimula ng session. Isasagot nito ang ID ng bago:

```bash
git worktree add -b retry-tiles ../trail-map-tiles main
pi-web-ctl session new --project ../trail-map-tiles --name "Map tiles" --message-file order.md
```

Pinipili ng `--model` at `--thinking` ang model. Kinukuha ng `--like current` ang mga ginagamit ng session na nagpapatakbo ng command.

Magpadala ng mensahe, maghintay ng sagot, o mag-iwan ng ulat:

```bash
pi-web-ctl session send "Map tiles" --message "Also cover slow connections."
pi-web-ctl session send "Map tiles" --message "Which files did you change?" --wait
pi-web-ctl session send SESSION_ID --queue --message "Report from Map tiles: done, 39 tests pass."
```

- Kapag walang `--wait`, natatapos ang command pagkakuha ng pi-web sa mensahe. Hindi ibig sabihing tapos na ang trabaho.
- Sumusuko ang `--wait` pagkalipas ng 10 minuto. Patuloy na nagtatrabaho ang session. Nagtatakda ang `--timeout` ng ibang bilang ng segundo.

Tingnan ang ginagawa ng iba, at maglinis:

```bash
pi-web-ctl project list
pi-web-ctl session status "Map tiles"
pi-web-ctl session read "Map tiles" --last 10
pi-web-ctl session cancel "Map tiles"
pi-web-ctl session archive "Map tiles"
```

Inililista ng `project list` ang mga tumatakbong session ng bawat proyekto sa ilalim ng `runningSessionIds`. Hindi puwedeng i-archive ang tumatakbong session. Kailangan ng `--yes` sa pagbura, at tatanungin ka muna ni pi.

### Mga pangalan at ID

- Ang `current` ay ang session na nagpapatakbo ng command. Sinasabi ni pi sa mga command nito kung alin iyon, sa variable na `PI_SESSION_FILE`. Sa simpleng terminal, walang kasalukuyang session.
- Para sa ibang session, ang `current` ay tutukoy sa session na iyon. Kaya kailangan ng utos ang ID ng namamahalang session: ipiniprint ito ng `basename "$PI_SESSION_FILE"`.
- Gumagana rin ang pangalan o bahagi nito, basta isang session lang ang tumutugma. Laging gumagana ang buong ID, na nagtatapos sa `.jsonl`. Para sa session sa proyektong itinago mo sa sidebar, ito lang ang paraan.

### Sa ibang machine

Idagdag ang `--machine`, at ibigay ang buong path ng folder doon:

```bash
pi-web-ctl session new --machine homelab --project /home/alex/code/backups --name "Slow backup" --message-file order.md
pi-web-ctl session read "Slow backup" --machine homelab
pi-web-ctl session list --machine all
```
