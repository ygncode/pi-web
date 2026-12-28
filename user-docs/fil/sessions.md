# Hanapin at pamahalaan ang iyong mga session sa pi

Inililista ng pi-web ang lahat ng session na na-save ng pi sa iyong computer, pati ang mga galing sa terminal. Nakagrupo ang mga ito ayon sa proyekto, ibig sabihin, sa folder kung saan sinimulan ang session.

## Maghanap ng session

- Ipinapakita ng **Mga Proyekto** sa sidebar ang bawat proyekto kasama ang mga pinakahuling session nito.
- Inililista ng **Mga Session** ang mga session ng isang proyekto ayon sa petsa, at may field para sa paghahanap.
- Sa **`⌘K` o `Ctrl+K`**, makakapaghanap ka mula saanman sa page.

Tinitingnan ng paghahanap ang mga pangalan, proyekto, model at session ID. Hindi nito hinahanap ang laman ng mga mensahe.

Kapag may gumagalaw na pusa sa tabi ng session, ibig sabihin ay nagtatrabaho roon ang pi. Kapag tapos na ito, may mananatiling marka hanggang buksan mo ang session.

## Magsimula ng session

- **Sa proyektong kinaroroonan mo:** **Bago** sa itaas, o `⌘T` / `Ctrl+T`. Gagamitin nito ang model ng nakabukas na session. Sa ilang browser, para pa rin sa bagong tab ang `⌘T`.
- **Sa ibang proyekto:** piliin ang **Bago** sa menu sa tabi ng proyekto sa sidebar.
- **Sa bagong folder:** buksan ang **Pamahalaan ang mga Proyekto**, ilagay ang path sa ilalim ng **Magrehistro ng folder** at piliin ang **Idagdag**. Nasa sidebar na ang folder, at makakapagsimula ka na roon ng session.
- **Ipagawa sa pi:** puwedeng magsimula ang isang session ng iba pang session at bigyan sila ng trabaho. [Isang session, namamahala sa iba](manage-sessions.md)

## Piliin kung aling mga proyekto ang makikita mo

Buksan ang **Pamahalaan ang mga Proyekto** (`⌘P` / `Ctrl+P`), i-on ang filter at lagyan ng check ang mga proyektong gusto mo. Hindi binubura ang mga nakatagong proyekto.

## Mga pangalan

Kusang pinapangalanan ng mga session ang sarili nila. Bilang default, kinukuha ng pi-web ang mahahalagang salita sa iyong mga mensahe, kaya hindi nito kailangan ng AI at wala itong gastos. Sa **Mga Setting → Mga Pamagat ng Session**, puwede kang pumili ng model para sa mas magagandang pangalan, itakdang isang beses lang pangalanan ang bawat session, o i-off ito.

Hindi kailanman pinapalitan ang pangalang ikaw mismo ang nagbigay: gamitin ang **Palitan ang pangalan** sa menu sa tabi ng session.

## Mag-navigate sa mahabang session

Ipinapakita ng tab na **Balangkas** ang buong usapan, kasama ang mga hakbang ng agent at lahat ng branch. Mag-click ng linya para pumunta roon.

![Ang balangkas ng isang session: mga mensahe at tool call na nakaayos na parang puno, na may mga filter sa itaas](../assets/media/outline-dark.webp)

Sa mga filter, puwedeng sarili mong mga mensahe lang ang ipakita, o ang mga nilagyan mo lang ng label. Para lagyan ng label ang isang mensahe, gamitin ang button na tag na lumalabas kapag itinapat mo ang pointer dito.

Kinokopya ng button na link sa tabi nito ang isang link na tumutukoy mismo sa mensaheng iyon.

## Sumubok ng ibang direksyon

- Gumagawa ang **Fork** ng bagong session na nagtatapos sa mensaheng pipiliin mo. Gamitin ito para sumubok ng pangalawang ideya mula sa parehong panimulang punto.
- Kinokopya ng **I-clone** ang session ayon sa nakikita mo. Hindi kinokopya ang ibang mga branch sa balangkas.

Pareho itong nasa menu ng session (**⋯**), at hindi nila binabago ang orihinal.

## I-archive o burahin

Parehong nasa menu sa tabi ng session o proyekto ang mga ito:

- Itinatabi ito ng **I-archive**. Mapupunta ito sa seksyong **Arkibo** sa ibaba ng sidebar, at puwede mo itong ibalik.
- Permanenteng inaalis ng **Burahin** ang mga file.

## Mag-download ng session

Dina-download ng button na **JSONL** sa itaas ng session ang file ng session ayon sa pagkakasulat ng pi: isang JSON object bawat linya. Nasa `~/.pi/agent/sessions` ang mga file sa iyong computer.

Puwedeng maglaman ang isang session ng mga nilalaman ng file, output ng mga command at mga secret na lumabas sa mga ito. Suriin muna ito bago mo ibahagi.

## Tingnan ang mga token at gastos

Ipinapakita ng **Paggamit ng Model** sa menu ng session ang mga token at gastos ng session para sa bawat model. Galing ang mga numero sa naitala ng pi.
