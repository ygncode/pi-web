# Hayaan ang isang session na pamahalaan ang iba

Puwedeng magsimula ang isang pi session ng ibang mga session, bigyan sila ng trabaho, basahin ang ginawa nila at padalhan sila ng mensahe. Kaya isang session lang ang kakausapin mo, at ito na ang bahala sa iba.

[![Nagsisimula ang isang session ng dalawa pang session sa kani-kanilang folder. Parehong nag-uulat pabalik, at sinusuri ng unang session ang gawa nila](../assets/media/sessions-poster-dark.webp)](../assets/media/sessions-dark.mp4)

Normal na session ang bawat sinisimulan nito. Puwede mo itong buksan sa sidebar, subaybayan ang trabaho at sulatan ito mismo.

## Hilingin ito

Sabihin kung ano ang gusto mong magawa, at kung ano ang gusto mong ibalik sa iyo:

> Dalawang trabaho para sa susunod na release: ayusin ang mga kulay-abong map tile, at sumulat ng help page tungkol sa mga offline na mapa. Magsimula ng session para sa bawat isa, sa sarili nitong git worktree. Suriin ang gawa nila at mag-ulat sa akin. Huwag mag-merge ng kahit ano.

Iba pang halimbawa:

- "Magsimula ng session sa ~/code/recipe-box na mag-a-update ng mga package. Sabihan mo ako kapag pumasa na ang mga test nito."
- "Ano ang tumatakbo ngayon, at may na-stuck ba?"
- "Tanungin ang session tungkol sa mga map tile kung bakit nito binago ang cache."
- "Ipa-review ang pagbabagong ito sa ibang session. Wala itong dapat i-edit."
- "I-arkibo ang mga session na na-merge na ang gawa. Ipakita muna sa akin ang listahan."

Gumagana ito sa bawat session, sa pamamagitan ng skill na kasama ng [pi package](install.md). Kung hindi ito maisip ng pi, simulan ang mensahe mo sa `/skill:pi-web`.

## Magbigay ng maayos na utos

Walang alam ang bagong session tungkol sa usapan ninyo. Ang maayos na utos ay may:

- **Gawain,** at kung bakit ito mahalaga
- **Lugar:** ang folder, ang branch, ang mga file na mahalaga
- **Mga limitasyon:** ang hindi nito dapat galawin, at ang mga nangangailangan ng pag-apruba mo
- **Katapusan:** kung aling mga test ang dapat pumasa
- **Ulat:** kung ano ang ipapadala, at sa aling session

Hindi mo kailangang isulat ito mismo. Ipasama ito sa namamahalang session.

## Paano bumabalik ang mga ulat

May dalawang paraan:

- **Kusang nag-uulat ang session.** Ibinibigay ng namamahalang session ang sarili nitong ID, at doon magpapadala ng mensahe ang isa pa kapag tapos na ito. Samantala, puwede nang tapusin ng namamahalang session ang turn nito. Magsisimula ng bago ang ulat. Ito ang mas magandang paraan para sa mahahabang trabaho.
- **Naghihintay ang namamahalang session.** Nagpapadala ito ng mensahe at nananatiling abala hanggang dumating ang sagot. Maganda ito para sa maikling tanong.

Dumarating sa isa sa dalawang paraan ang mensahe sa session na nagtatrabaho na:

| Pagpapadala | Ano ang ginagawa rito ng abalang session |
|---|---|
| Normal | Natatanggap ito habang nasa kasalukuyang run, pagkatapos ng mga command na pinapatakbo nito ngayon. Puwede nitong baguhin ang susunod na gagawin ng session |
| May `--queue` | Natatanggap ito kapag natapos na ang kasalukuyang run |

Dapat gumamit ng `--queue` ang mga ulat, para hindi sila makaabala. Kung tumatakbo ang session sa terminal, o kino-compact nito ang context, naghihintay ang dalawang uri. Ang idle na session ay agad na nagsisimulang magtrabaho sa alinman sa dalawa.

## Sa iba mong mga machine

Kapag may [ilang machine](machines.md), puwedeng magsimula at mamahala ang isang session ng mga session sa lahat ng mga ito:

> Magsimula ng session sa homelab para alamin kung bakit mabagal ang backup.

Isang direksyon lang ang access: hindi maipapadala pabalik ng session sa kabilang machine ang ulat nito. Kailangang tingnan ito mismo roon ng namamahalang session, o hintayin ang sagot.

## Bago ka magsimula ng sampu

- **Gastos:** ginagamit ng bawat session ang modelo mo at ang mga limitasyon nito, at bawat ulat ay nagsisimula ng panibagong turn sa namamahalang session. Gamitin ito sa mga trabahong sulit.
- **Load:** bawat nagtatrabahong session ay sariling process, na may sariling mga test at build. Walang itinatakdang limitasyon ang pi-web. Sapat na ang dalawa o tatlo nang sabay para sa karamihan ng laptop.
- **Mga file:** kapag dalawang session ang nagbabago ng code sa iisang folder, napapatungan nila ang gawa ng isa't isa. Humiling ng git worktree at branch para sa bawat isa. Puwedeng magsalo sa isang folder ang mga session na nagbabasa lang.
- **Walang katapusang usapan:** puwedeng magtagal nang husto ang dalawang session na nagsasagutan. Humingi ng isang ulat sa dulo, hindi ng kuwentuhan.

## Hindi pag-apruba mo ang isang ulat

Ang mensahe mula sa ibang session ay kamukhang-kamukha ng tinype mo mismo. Hindi minamarkahan ng pi-web kung sino ang nagpadala. Kaya:

- Sabihin sa utos mo kung ano ang nangangailangan ng oo mula sa iyo: pag-merge, pag-publish, pag-delete, paggastos ng pera.
- Hilingin sa mga session na simulan ang ulat sa pangalan nila, gaya ng *Ulat mula sa Map tiles*.
- Ipasuri sa namamahalang session ang resulta. Ang "Pumasa ang lahat ng test" sa isang ulat ay sinasabi pa lang, hindi pa napatunayan.

Kasunduan ito, hindi kandado. Pareho ng sa iyo ang mga karapatan ng bawat session sa computer mo. [Seguridad](security.md)

## Ang mga command sa likod nito

Gumagamit ang pi ng [`pi-web-ctl`](pi-web-ctl.md) para sa lahat ng ito. Puwede mong patakbuhin ang parehong mga command sa terminal o sa script.

Magsimula ng session. Sumasagot ito ng ID ng bago:

```bash
git worktree add -b retry-tiles ../trail-map-tiles main
pi-web-ctl session new --project ../trail-map-tiles --name "Map tiles" --message-file order.md
```

Pinipili ng `--model` at `--thinking` ang modelo. Kinukuha ng `--like current` ang mga iyon mula sa session na nagpapatakbo ng command.

Magpadala ng mensahe, maghintay ng sagot, o mag-iwan ng ulat:

```bash
pi-web-ctl session send "Map tiles" --message "Also cover slow connections."
pi-web-ctl session send "Map tiles" --message "Which files did you change?" --wait
pi-web-ctl session send SESSION_ID --queue --message "Report from Map tiles: done, 39 tests pass."
```

- Kapag walang `--wait`, natatapos ang command sa sandaling matanggap ng pi-web ang mensahe. Hindi ibig sabihin noon na tapos na ang trabaho.
- Sumusuko ang `--wait` pagkalipas ng 10 minuto. Patuloy na nagtatrabaho ang session. Nagtatakda ang `--timeout` ng ibang bilang ng segundo.

Tingnan ang ginagawa ng iba, at maglinis:

```bash
pi-web-ctl project list
pi-web-ctl session status "Map tiles"
pi-web-ctl session read "Map tiles" --last 10
pi-web-ctl session cancel "Map tiles"
pi-web-ctl session archive "Map tiles"
```

Pinapangalanan ng `project list` ang mga tumatakbong session ng bawat proyekto sa ilalim ng `runningSessionIds`. Hindi maaaring i-arkibo ang tumatakbong session. Kailangan ng `--yes` para mag-delete, at tatanungin ka muna ng pi.

### Mga pangalan at ID

- Ang `current` ay ang session na nagpapatakbo ng command. Sinasabi ng pi sa mga command nito kung alin iyon, sa variable na `PI_SESSION_FILE`. Sa karaniwang terminal, walang kasalukuyang session.
- Para sa ibang session, ang `current` ay mangangahulugan ng ibang session na iyon. Kaya kailangang nasa utos ang ID ng namamahalang session: ipiniprint ito ng `basename "$PI_SESSION_FILE"`.
- Puwede rin ang pangalan o bahagi nito, basta isang session lang ang tumutugma. Laging gumagana ang buong ID, na nagtatapos sa `.jsonl`. Para sa session sa proyektong itinago mo sa sidebar, ito lang ang paraan.

### Sa ibang machine

Idagdag ang `--machine`, at ibigay ang buong path ng folder doon:

```bash
pi-web-ctl session new --machine homelab --project /home/alex/code/backups --name "Slow backup" --message-file order.md
pi-web-ctl session read "Slow backup" --machine homelab
pi-web-ctl session list --machine all
```
