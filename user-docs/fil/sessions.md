# Hanapin at pamahalaan ang iyong mga session sa pi

Inililista ng pi-web ang bawat session na na-save ng pi sa iyong computer, pati ang mga galing sa terminal. Nakagrupo ang mga ito ayon sa proyekto, ang folder kung saan sinimulan ang session.

## Maghanap ng session

- Ipinapakita ng **Mga Proyekto** sa sidebar ang bawat proyekto kasama ang mga pinakabagong session nito.
- Inililista ng **Mga Session** ang mga session ng isang proyekto ayon sa petsa, at may field para sa paghahanap.
- Sa **`⌘K` o `Ctrl+K`**, makakapaghanap ka mula saanman sa page.

Kung makitid ang sidebar, ang nakabukas na tab lang ang nagpapakita ng pangalan. Icon ang ipinapakita ng iba.

Tinitingnan ng paghahanap ang mga pangalan, proyekto, model at session ID. Hindi nito tinitingnan ang laman ng mga mensahe.

Kapag may gumagalaw na pusa sa tabi ng isang session, ibig sabihin ay may ginagawa roon ang pi. Kapag natapos na ito, may markang mananatili hanggang buksan mo ang session.

## Magsimula ng session

- **Sa proyektong kinaroroonan mo:** **Bago** sa itaas, o `⌘T` / `Ctrl+T`. Ginagamit nito ang model ng nakabukas na session. Sa ilang browser, nakalaan ang `⌘T` sa pagbubukas ng bagong tab.
- **Sa ibang proyekto:** piliin ang **Bago** sa menu sa tabi ng proyekto sa sidebar.
- **Sa bagong folder:** buksan ang **Pamahalaan ang mga Proyekto**, ilagay ang path sa ilalim ng **Magrehistro ng folder** at piliin ang **Idagdag**. Nasa sidebar na ang folder, at puwede ka nang magsimula ng session doon.
- **Ipaubaya sa pi:** puwedeng magsimula ang isang session ng iba pang session at magpasa ng trabaho sa mga ito. [Session na namamahala ng iba](manage-sessions.md)

## Piliin kung aling mga proyekto ang makikita mo

Buksan ang **Pamahalaan ang mga Proyekto** (`⌘P` / `Ctrl+P`), i-on ang filter at lagyan ng check ang mga proyektong gusto mo. Hindi nabubura ang mga nakatagong proyekto.

## Mga pangalan

Kusang nagkakapangalan ang mga session. Bilang default, kinukuha ng pi-web ang mahahalagang salita sa iyong mga mensahe. Hindi nito kailangan ng AI at wala itong gastos. Sa **Mga Setting → Mga Pamagat ng Session**, puwede kang pumili ng model para sa mas magagandang pangalan, pangalanan nang isang beses lang ang bawat session, o i-off ito.

Kapag may model, isang beses itong tinatanong ng pi-web para sa **bawat mensaheng** ipinapadala mo, at gumagamit ng kaunting token ang bawat pagtatanong. Piliin ang **Isang beses bawat session** para isang beses lang magtanong, at pumili ng maliit at mabilis na model. Kung pumalya ang model o tumagal nang higit sa 25 segundo, ang simpleng pangalan ang gagamitin sa session.

Hindi kailanman pinapalitan ang pangalang ikaw mismo ang nagbigay: gamitin ang **Palitan ang pangalan** sa menu sa tabi ng session.

## Lumipat-lipat sa mahabang session

Bumubukas ang mahabang session sa mga pinakabagong mensahe nito. Sumusunod makalipas ang ilang sandali ang mga naunang mensahe at ang balangkas. Hangga't wala pa ang mga ito, **…** ang ipinapakita ng mga kabuuan sa itaas ng chat at **Naglo-load…** ang nakasulat sa tab na **Balangkas**.

Ipinapakita ng tab na **Balangkas** sa sidebar ang buong pag-uusap, kasama ang mga hakbang ng agent at ang lahat ng branch. Mag-click ng linya para pumunta roon.

![Ang balangkas ng isang session: mga mensahe at tool call na nakaayos bilang tree, na may mga filter sa itaas](../assets/media/outline-dark.webp)

Sa mga filter, puwedeng ang sarili mong mga mensahe lang ang ipakita, o ang mga nilagyan mo lang ng label. Para lagyan ng label ang isang mensahe, gamitin ang button na tag na lumalabas kapag itinapat mo rito ang pointer.

Kinokopya ng button na link sa tabi nito ang link sa mismong mensaheng iyon. Kung magbubukas ka ng link sa mas lumang mensahe, mananatili roon ang chat kahit may dumating na mga bagong sagot. Para masundan ulit ang mga bagong mensahe, mag-scroll sa pinakabagong mensahe, i-click ang arrow sa ibaba, o magpadala ng mensahe.

## Sumubok ng ibang direksyon

- Gumagawa ang **Fork** ng bagong session na nagtatapos sa mensaheng pinili mo. Gamitin ito para sumubok ng pangalawang ideya mula sa parehong panimulang punto.
- Kinokopya ng **I-clone** ang session ayon sa nakikita mo. Hindi kinokopya ang ibang mga branch sa balangkas.

Parehong nasa menu ng session (**⋯**) ang mga ito, at hindi nila binabago ang orihinal.

## I-archive o burahin

Nasa menu sa tabi ng session o proyekto ang dalawang ito:

- Itinatabi ito ng **I-archive** para hindi makasagabal. Nananatili ito sa seksyong **Arkibo** sa ibaba ng sidebar, at puwede mo itong ibalik.
- Permanenteng binubura ng **Burahin** ang mga file.

## Mag-download ng session

Dina-download ng button na **JSONL** sa itaas ng session ang file ng session ayon sa pagkakasulat ng pi: isang JSON object bawat linya. Nasa `~/.pi/agent/sessions` ang mga file sa iyong computer.

Ang isang session ay puwedeng maglaman ng nilalaman ng mga file, output ng mga command at mga sikretong lumabas sa mga ito, pati ang output ng [mga command na `!!`](chat.md#run-a-command-yourself). Suriin muna ito bago mo ibahagi.

## Tingnan ang mga token at gastos

Ipinapakita ng **Paggamit ng Model** sa menu ng session ang mga token at ang gastos ng session para sa bawat model. Galing ang mga numero sa itinala ng pi.
