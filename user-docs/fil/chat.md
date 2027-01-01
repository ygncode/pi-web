# Makipag-chat sa pi sa browser

Magbukas ng session, magsulat sa kahon sa ibaba at pindutin ang `Enter`. Sa telepono, i-tap ang arrow. Lumalabas ang sagot habang isinusulat ito ng pi. May sariling proseso ng pi ang bawat session, kaya puwedeng sabay-sabay na gumana ang ilang session.

Nagsisimula ng bagong linya ang `Shift+Enter`. Sa computer, inilalagay ng `Shift+I` ang cursor sa kahon mula saanman sa page.

Nananatili sa kahon ang text at mga larawang hindi mo pa naipapadala, kahit i-reload mo ang page o magsara ang app. Sa browser na ito lang nakatago ang mga ito, nang hanggang 30 araw.

Kung magsara ang app o maputol ang koneksyon habang ipinapadala ang isang mensahe, tinitingnan ng pi-web kung dumating ito. Kung makita nito ang mensahe, mananatiling walang laman ang kahon. Kung hindi, o kung hindi nito matiyak, babalik ang text na may kasamang paalala. Tingnan muna ang chat bago mo ito ipadala ulit: ang mensaheng nagsisimula ng skill, halimbawa, ay puwedeng bumalik kahit dumating na ito.

## Magbago ng direksyon habang gumagana ang pi

Hindi mo kailangang hintaying matapos ang pi:

- **Ipila** ang isang mensahe gamit ang `Enter`. Ipapadala ito kapag natapos ang kasalukuyang run.
- **Gabayan** ang pi gamit ang `Ctrl+Enter`, o `⌘Enter` sa Mac. Matatanggap ng pi ang mensahe habang tumatakbo ang kasalukuyang run at isasaalang-alang ito.
- **Ihinto** ang run gamit ang button na panghinto. Makikita ito habang walang laman ang kahon ng mensahe.

![Dalawang mensaheng naghihintay sa pila sa itaas ng kahon ng mensahe, may mga button para ipadala o alisin ang bawat isa](../assets/media/queue-dark.webp)

Nakaimbak sa computer mo ang mga nakapilang mensahe, hindi sa browser. Ipapadala ang mga ito kahit isara mo ang page. Pinipigilan muna ng **I-pause** ang pagpapadala sa mga ito hanggang sa ipagpatuloy mo.

Kapag walang laman ang kahon ng mensahe, gamitin ang mga arrow key para gumalaw sa pila: ine-edit ng `E` ang mensahe, inaalis ito ng `Backspace` at ipinapadala ito agad ng `Enter`.

## Magdagdag ng mga file at larawan

I-type ang `@` at bahagi ng pangalan para ituro sa pi ang isang file o folder ng proyekto:

![Kapag nag-type ng @tra, lumalabas ang mga tumutugmang file sa listahan sa itaas ng kahon ng mensahe](../assets/media/mentions-dark.webp)

Mag-paste ng larawan sa kahon, o pumili ng isa gamit ang paper clip. Hanggang 10 MB ang puwedeng laki ng isang larawan, at hanggang 32 MB ang isang mensahe.

## Gumamit ng mga command at skill

I-type ang `/` sa simula ng mensahe para makita ang iyong mga prompt template at skill:

![Kapag nag-type ng slash, inililista ang /compact, /reload, mga prompt template at mga skill kasama ang mga paglalarawan nito](../assets/media/commands-dark.webp)

Sinisimulan ulit ng `/reload` ang pi para sa session na ito, para magamit nito ang mga bagong MCP server, extension at skill.

Wala sa listahang ito ang mga command ng mga extension ng pi. Ginawa ang mga iyon para sa terminal, at marami ang nangangailangan ng screen nito.

## Ikaw mismo ang magpatakbo ng command

Simulan ang mensahe sa `!` para magpatakbo ng command sa folder ng session, sa machine ng session:

```text
!git status
```

Lumalabas ang output sa chat. Makikita ito ng pi kasama ng susunod mong mensahe, gaya sa sariling terminal ng pi. Kapag `!!` ang ginamit sa halip na `!`, hindi ito makikita ng pi.

- May linya sa itaas ng text na nagsasabing tatakbo ito bilang command. Kung mensahe ang ibig mong ipadala, piliin doon ang **Ipadala bilang mensahe**.
- Tumatakbo ito agad, kahit habang gumagana ang pi. Isang command lang ang puwedeng tumakbo sa bawat pagkakataon sa isang session.
- Hindi makakapagtanong sa iyo ang command, at wala itong limitasyon sa oras. Tapusin ito gamit ang **Ihinto**. Para sa anumang mas matagal, gamitin ang [terminal](browser-terminal.md).
- **Sine-save din sa file ng session ang output ng `!!`.** Hindi lang ito isinasama sa natatanggap ng model. Huwag itong gamitin para mag-print ng password.

## Sumagot sa mga tanong

Kapag may kailangang pagpasyahan, puwedeng magtanong ang pi na may kasamang listahan ng mga sagot. Mag-click ng isa, o isulat ang sarili mong sagot sa kahon ng mensahe.

![Isang tanong mula sa pi na may dalawang sagot na puwedeng i-click](../assets/media/question-dark.webp)

## Palitan ang model o ang antas ng pag-iisip

I-click ang pangalan ng model sa ibaba ng kahon ng mensahe, o pindutin ang `Ctrl+I` sa kahon, at mag-type para maghanap. Sa session na ito lang nalalapat ang pagbabago, simula sa susunod na mensahe.

![Ang listahan ng mga model, nakagrupo ayon sa provider, na may field sa paghahanap](../assets/media/models-dark.webp)

I-click ang antas ng pag-iisip sa tabi nito, o pindutin ang `Shift+Tab` sa kahon, para sa mas marami o mas kaunting pangangatwiran. Para piliin kung ano ang gagamitin ng mga bagong session sa simula, tingnan ang [Mga model at MCP server](models-and-mcp.md).

## Magbakante ng espasyo sa konteksto

Ipinapakita ng bilog sa tabi ng button sa pagpapadala kung gaano karami sa context window ng model ang nagagamit na. I-click ito para makita ang mga numero.

![Ang context window: 44.5k sa 1.0M token ang nagamit, at isang button para mag-compact](../assets/media/context-dark.webp)

Pinapalitan ng **I-compact ang konteksto** ng buod ang mga mas lumang mensahe, para magkaroon ulit ng espasyo. Kusa rin itong ginagawa ng pi kapag halos puno na ang konteksto.

Puwede mong sabihin kung ano ang dapat panatilihin sa buod:

```text
/compact keep the decisions about the database
```

Nananatili sa file ng session ang buong pag-uusap. Ang nakikita lang ng model ang umiikli.

## Magtanong ng iba pang bagay sa tabi

Nagbubukas ang **btw** sa kanang ibaba ng maliit na chat window para sa mabilis na tanong. Hiwalay itong session, kaya hindi nagbabago ang pangunahin mong pag-uusap at ang konteksto nito.
