# Hanapin at pamahalaan ang mga pi session mo

Inililista ng pi-web ang bawat session na na-save ng pi sa computer mo, kasama ang mga galing sa terminal. Naka-grupo ang mga ito ayon sa proyekto, na siyang folder kung saan sinimulan ang session.

## Maghanap ng session

- Ipinapakita ng **Mga Proyekto** sa sidebar ang bawat proyekto at ang pinakahuli nitong mga session.
- Inililista ng **Mga Session** ang mga session ng isang proyekto ayon sa petsa, at may search field.
- Hinahanap ng **`⌘K` o `Ctrl+K`** ang bawat proyektong hindi [nakatago](#choose-which-projects-you-see), mula saanman sa page. Hangga't wala ka pang tina-type, ang nakabukas na proyekto ang nakalista. Bago ang beta.65, ang nakabukas na proyekto lang ang hinahanap nito kung wala kang ibang machine.

Kung makitid ang sidebar, ang nakabukas na tab lang ang nagpapakita ng pangalan nito. Icon ang ipinapakita ng iba.

Tumitingin ang paghahanap sa mga pangalan, proyekto, model at session ID. Hindi nito tinitingnan ang laman ng mga mensahe.

Kapag may gumagalaw na pusa sa tabi ng isang session, ibig sabihin ay may ginagawa ang pi roon. Kapag tapos na ito, may maiiwang marka hanggang buksan mo ang session.

## Magsimula ng session

- **Sa proyektong kinaroroonan mo:** **Bago** sa itaas, o `⌘T` / `Ctrl+T`. Ginagamit nito ang model ng nakabukas na session. Sa ilang browser, para sa bagong tab pa rin ang `⌘T`.
- **Sa ibang proyekto:** piliin ang **Bago** sa menu sa tabi ng proyekto sa sidebar.
- **Sa bagong folder:** buksan ang **Pamahalaan ang mga Proyekto**, ilagay ang path sa ilalim ng **Magrehistro ng folder** at piliin ang **Idagdag**. Nasa sidebar na ang folder, at puwede ka nang magsimula ng session doon.
- **Ipagawa sa pi:** puwedeng magsimula ang isang session ng iba pang session at bigyan sila ng trabaho. [Session na namamahala ng iba](manage-sessions.md)

## Piliin kung aling mga proyekto ang makikita mo

Para itago ang isang proyekto, piliin ang **Itago** (mula beta.65) sa menu sa tabi nito. Walang nabubura, at tuloy pa rin ang anumang tumatakbo roon. Mananatili ang proyektong kinaroroonan mo hanggang magbukas ka ng iba. Para makita ulit ang itinago, piliin ang **I-undo**, o piliin ang **1 nakatagong proyekto** sa ibaba ng listahan at lagyan ito ng check doon.

Para pumili mula sa marami, buksan ang **Pamahalaan ang mga Proyekto** (`⌘P` / `Ctrl+P`), i-on ang filter at lagyan ng check ang mga proyektong gusto mo. Kung ikaw mismo ang nag-on ng filter, mananatiling nakatago ang mga bagong proyekto hanggang lagyan mo sila ng check. Kung **Itago** ang nag-on nito, lalabas pa rin ang mga bagong proyekto.

## Mga pangalan

Kusang pinapangalanan ang mga session. Bilang default, kinukuha ng pi-web ang mahahalagang salita sa mga mensahe mo, na hindi nangangailangan ng AI at walang bayad. Sa **Mga Setting → Mga Pamagat ng Session**, puwede kang pumili ng model para sa mas magagandang pangalan, pangalanan ang bawat session nang isang beses lang, o i-off ito.

Kapag may model, tinatanong ito ng pi-web nang isang beses sa **bawat mensaheng** ipinapadala mo, at gumagamit ito ng ilang token sa bawat pagkakataon. Piliin ang **Isang beses bawat session** para isang beses lang magtanong, at pumili ng maliit at mabilis na model. Kung pumalya ang model o lumampas sa 25 segundo, ang simpleng pangalan ang makukuha ng session.

Hindi kailanman pinapalitan ang pangalang ikaw mismo ang nagbigay: gamitin ang **Palitan ang pangalan** sa menu sa tabi ng session.

## Gumalaw sa mahabang session

Nagbubukas ang mahabang session sa pinakabago nitong mga mensahe. Susunod pagkaraan ng ilang saglit ang mga naunang mensahe at ang balangkas. Hangga't wala pa ang mga ito, **…** ang ipinapakita ng mga total sa itaas ng chat at **Naglo-load…** ang nakasulat sa tab na **Balangkas**.

Ipinapakita ng tab na **Balangkas** sa sidebar ang buong usapan, kasama ang mga hakbang ng agent at lahat ng branch. Mag-click ng linya para pumunta roon.

![Ang balangkas ng isang session: mga mensahe at tool call na nakaayos na parang puno, na may mga filter sa itaas](../assets/media/outline-dark.webp)

Puwedeng ipakita ng mga filter ang sarili mong mga mensahe lang, o ang mga nilagyan mo lang ng label. Para lagyan ng label ang isang mensahe, gamitin ang tag button na lumalabas kapag itinapat mo rito ang pointer.

Kinokopya ng link button sa tabi nito ang link papunta mismo sa mensaheng iyon. Kung magbubukas ka ng link sa mas lumang mensahe, mananatili roon ang chat kahit may dumating na mga bagong sagot. Para masundan ulit ang mga bagong mensahe, mag-scroll sa pinakabagong mensahe, i-click ang arrow sa ibaba, o magpadala ng mensahe.

## Sumubok ng ibang direksiyon

- Gumagawa ang **Fork** ng bagong session na nagtatapos sa mensaheng pipiliin mo. Gamitin ito para sumubok ng ikalawang ideya mula sa parehong simula.
- Kinokopya ng **I-clone** ang session ayon sa nakikita mo. Hindi kinokopya ang ibang mga branch sa balangkas.

Parehong nasa session menu (**⋯**) ang dalawa, at hindi nila binabago ang orihinal.

## I-archive o burahin

Parehong nasa menu sa tabi ng session o proyekto ang mga ito:

- **I-archive**: inaalis ito sa daraanan mo. Itinatabi ito sa seksiyong **Arkibo** sa ibaba ng sidebar, at puwede mo itong ibalik.
- **Burahin**: tuluyang tinatanggal ang mga file.

## Mag-download ng session

Dina-download ng button na **JSONL** sa itaas ng session ang session file kung paano ito isinulat ng pi: isang JSON object bawat linya. Nasa `~/.pi/agent/sessions` ang mga file sa computer mo.

Puwedeng maglaman ang isang session ng mga laman ng file, output ng command at mga secret na lumabas sa mga iyon, pati ang output ng [mga `!!` command](chat.md#run-a-command-yourself). Suriin muna ito bago mo i-share.

## Tingnan ang mga token at gastos

Ipinapakita ng **Paggamit ng Model** sa session menu ang mga token at gastos ng session para sa bawat model. Galing ang mga numero sa naitala ng pi.

Ang **Mga Insight** sa parehong menu, mula beta.65, ay pinagsasama ang lahat ng session sa computer na ito, pati ang mga naka-archive: mga token, tinatayang gastos at oras ng paggawa sa nakaraang 7, 30 o 90 araw o sa buong panahon, kasama ang mga model, proyekto at oras sa likod ng mga ito. Medyo matagal sa unang beses kung marami kang session.

- Ang gastos ay ang halaga ng paggamit sa mga model batay sa kanilang API list price. Kung may subscription ka, hindi mo binabayaran ang halagang ito.
- Ang oras ng paggawa ay kung gaano katagal sumagot at nagpatakbo ng mga tool ang pi. Pinagsasama ang oras ng mga session na sabay na tumakbo.
- Hindi binibilang ang mga na-delete na session.
- Kapag nagdagdag ka ng [ibang mga machine](machines.md), pinagsasama sila ng **Lahat ng machine** at ipinapakita ang bawat isa. Ang machine na naka-off o may mas lumang pi-web ay pinapangalanan, at hindi kasama sa mga total.
- Mga numero at pangalan ng mga model lang ang ipinapadala ng iba mong mga machine, hindi kailanman mga session o proyekto.
