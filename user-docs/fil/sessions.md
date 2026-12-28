# Hanapin at pamahalaan ang iyong mga pi session

Inililista ng pi-web ang lahat ng session na na-save ng pi sa iyong computer, pati ang mga galing sa terminal. Nakagrupo ang mga ito ayon sa proyekto, na siyang folder kung saan sinimulan ang session.

## Maghanap ng session

- Ipinapakita ng **Mga Proyekto** sa sidebar ang bawat proyekto kasama ang mga pinakabagong session nito.
- Inililista ng **Mga Session** ang mga session ng isang proyekto ayon sa petsa, at may search field.
- Gamit ang **`⌘K` o `Ctrl+K`**, makakapag-search ka mula saanman sa page.

Tinitingnan ng search ang mga pangalan, proyekto, model at session ID. Hindi nito hinahanap ang laman ng mga mensahe.

Kapag may gumagalaw na pusa sa tabi ng session, ibig sabihin ay may ginagawa ang pi roon. Kapag tapos na ito, may maiiwang marka hanggang buksan mo ang session.

## Magsimula ng session

- **Sa proyektong kinaroroonan mo:** **Bago** sa itaas, o `⌘T` / `Ctrl+T`. Ginagamit nito ang model ng nakabukas na session. Sa ilang browser, para pa rin sa bagong tab ang `⌘T`.
- **Sa ibang proyekto:** piliin ang **Bago** sa menu sa tabi ng proyekto sa sidebar.
- **Sa bagong folder:** buksan ang **Pamahalaan ang mga Proyekto**, ilagay ang path sa ilalim ng **Magrehistro ng folder** at piliin ang **Idagdag**. Nasa sidebar na ang folder, at makakapagsimula ka na ng session doon.
- **Ipagawa sa pi:** puwedeng magsimula ang isang session ng iba pang session at bigyan ang mga ito ng trabaho. [Session na namamahala ng iba](manage-sessions.md)

## Piliin kung aling mga proyekto ang makikita mo

Buksan ang **Pamahalaan ang mga Proyekto** (`⌘P` / `Ctrl+P`), i-on ang filter at lagyan ng check ang mga proyektong gusto mo. Hindi nabubura ang mga nakatagong proyekto.

## Mga pangalan

Kusang pinapangalanan ng mga session ang sarili nila. Bilang default, kinukuha ng pi-web ang mahahalagang salita sa iyong mga mensahe, kaya hindi kailangan ng AI at walang bayad. Sa **Mga Setting → Mga Pamagat ng Session**, puwede kang pumili ng model para sa mas magagandang pangalan, pangalanan ang bawat session nang isang beses lang, o i-off ito.

Hindi kailanman pinapalitan ang pangalang ikaw mismo ang nagbigay: gamitin ang **Palitan ang pangalan** sa menu sa tabi ng session.

## Mag-navigate sa mahabang session

Ipinapakita ng tab na **Balangkas** ang buong usapan, kasama ang mga hakbang ng agent at lahat ng branch. I-click ang isang linya para pumunta roon.

![Ang balangkas ng isang session: mga mensahe at tool call na nakaayos na parang puno, na may mga filter sa itaas](../assets/media/outline-dark.webp)

Sa mga filter, puwedeng ang sarili mong mga mensahe lang ang ipakita, o ang mga nilagyan mo lang ng label. Para lagyan ng label ang isang mensahe, gamitin ang tag button na lumalabas kapag itinapat mo ang pointer dito.

Ang link button sa tabi nito ay kumokopya ng link papunta mismo sa mensaheng iyon.

## Sumubok ng ibang direksyon

- Ang **Fork** ay gumagawa ng bagong session na nagtatapos sa mensaheng pipiliin mo. Gamitin ito para sumubok ng pangalawang ideya mula sa parehong simula.
- Ang **I-clone** ay kumokopya ng session ayon sa nakikita mo. Hindi kinokopya ang ibang branch sa balangkas.

Pareho itong nasa session menu (**⋯**), at hindi binabago ang orihinal.

## I-archive o burahin

Parehong nasa menu sa tabi ng session o proyekto ang mga ito:

- Ang **Arkibo** ay nagtatabi nito para hindi nakaharang. Nananatili ito sa seksyong **Arkibo** sa ibaba ng sidebar, at puwede mo itong i-restore.
- Ang **Burahin** ay tuluyang nag-aalis ng mga file.

## I-download ang session

Dina-download ng **JSONL** button sa itaas ng session ang session file ayon sa pagkakasulat ng pi: isang JSON object sa bawat linya. Ang mga file sa iyong computer ay nasa `~/.pi/agent/sessions`.

Puwedeng maglaman ang session ng laman ng mga file, output ng mga command at mga secret na lumabas sa mga iyon. Suriin muna ito bago mo ibahagi.

## Tingnan ang mga token at gastos

Ipinapakita ng **Paggamit ng Model** sa session menu ang mga token at gastos ng session para sa bawat model. Galing ang mga numero sa naitala ng pi.
