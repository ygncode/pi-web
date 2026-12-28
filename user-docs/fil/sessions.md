# Hanapin at pamahalaan ang iyong mga pi session

Inililista ng pi-web ang bawat session na na-save ng pi sa iyong computer, pati ang mga galing sa terminal. Naka-grupo ang mga ito ayon sa proyekto, ibig sabihin, ang folder kung saan sinimulan ang session.

## Maghanap ng session

- Ipinapakita ng **Mga Proyekto** sa sidebar ang bawat proyekto kasama ang mga pinakahuling session nito.
- Inililista ng **Mga Session** ang mga session ng isang proyekto ayon sa petsa, na may search field.
- Gamit ang **`⌘K` o `Ctrl+K`**, makakapaghanap ka mula saanman sa page.

Tinitingnan ng search ang mga pangalan, proyekto, model at session ID. Hindi nito hinahanap ang laman ng mga mensahe.

Kapag may gumagalaw na pusa sa tabi ng session, nagtatrabaho roon ang pi. Pagkatapos nito, may mananatiling marka hanggang buksan mo ang session.

## Magsimula ng session

- **Sa proyektong kinaroroonan mo:** **Bago** sa itaas, o `⌘T` / `Ctrl+T`. Gagamitin nito ang model ng bukas na session. Sa ilang browser, pang-bagong tab pa rin ang `⌘T`.
- **Sa ibang proyekto:** piliin ang **Bago** sa menu sa tabi ng proyekto sa sidebar.
- **Sa bagong folder:** buksan ang **Pamahalaan ang mga Proyekto**, ilagay ang path sa ilalim ng **Magrehistro ng folder** at piliin ang **Idagdag**. Nasa sidebar na ang folder, at puwede ka nang magsimula ng session doon.
- **Ipagawa sa pi:** puwedeng magsimula ang isang session ng iba pang session at bigyan sila ng trabaho. [Isang session ang namamahala sa iba](manage-sessions.md)

## Piliin kung aling mga proyekto ang makikita mo

Buksan ang **Pamahalaan ang mga Proyekto** (`⌘P` / `Ctrl+P`), i-on ang filter at i-check ang mga proyektong gusto mo. Hindi nabubura ang mga nakatagong proyekto.

## Mga pangalan

Kusang pinapangalanan ng mga session ang sarili nila. Bilang default, kinukuha ng pi-web ang mahahalagang salita sa iyong mga mensahe, kaya hindi kailangan ng AI at wala itong gastos. Sa **Mga Setting → Mga Pamagat ng Session**, puwede kang pumili ng model para sa mas magagandang pangalan, isang beses lang pangalanan ang bawat session, o i-off ito.

Hindi kailanman pinapalitan ang pangalang ikaw mismo ang nagbigay: gamitin ang **Palitan ang pangalan** sa menu sa tabi ng session.

## Mag-navigate sa mahabang session

Ipinapakita ng tab na **Balangkas** ang buong usapan, kasama ang mga hakbang ng agent at lahat ng branch. I-click ang isang linya para pumunta roon.

![Ang balangkas ng isang session: mga mensahe at tool call na nakaayos bilang tree, na may mga filter sa itaas](../assets/media/outline-dark.webp)

Sa mga filter, puwedeng sarili mong mga mensahe lang ang ipakita, o ang mga nilagyan mo lang ng label. Para maglagay ng label sa mensahe, gamitin ang tag button na lumalabas kapag itinapat mo ang pointer dito.

Ang link button sa tabi nito ay kumokopya ng link papunta mismo sa mensaheng iyon.

## Sumubok ng ibang direksyon

- Gumagawa ang **Fork** ng bagong session na nagtatapos sa mensaheng pipiliin mo. Gamitin ito para sumubok ng pangalawang ideya mula sa parehong simula.
- Kinokopya ng **I-clone** ang session ayon sa nakikita mo. Hindi kasama ang ibang branch sa balangkas.

Parehong nasa menu ng session (**⋯**) ang mga ito, at hindi nila binabago ang orihinal.

## I-arkibo o burahin

Parehong nasa menu sa tabi ng session o proyekto ang mga ito:

- Itinatabi ito ng **Arkibo**. Nananatili ito sa seksyong **Arkibo** sa ibaba ng sidebar, at puwede mo itong i-restore.
- Tuluyang inaalis ng **Burahin** ang mga file.

## Mag-download ng session

Dina-download ng button na **JSONL** sa itaas ng session ang session file kung paano ito isinulat ng pi: isang JSON object bawat linya. Ang mga file sa iyong computer ay nasa `~/.pi/agent/sessions`.

Puwedeng may laman ang session na mga nilalaman ng file, output ng command at mga secret na lumabas sa mga ito. Suriin muna ito bago mo i-share.

## Tingnan ang mga token at gastos

Ipinapakita ng **Paggamit ng Model** sa menu ng session ang mga token at gastos ng session para sa bawat model. Galing ang mga numero sa itinala ng pi.
