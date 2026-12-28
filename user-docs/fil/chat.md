# Makipag-chat kay pi sa browser

Magbukas ng session, sumulat sa kahon sa ibaba, at pindutin ang `Enter`. Sa phone, i-tap ang arrow. Lumalabas ang sagot habang isinusulat ito ng pi. May sariling proseso ng pi ang bawat session, kaya puwedeng sabay-sabay na gumana ang ilang session.

Nagsisimula ng bagong linya ang `Shift+Enter`. Sa computer, inilalagay ng `Shift+I` ang cursor sa kahon mula saanman sa page.

## Baguhin ang direksyon habang nagtatrabaho ang pi

Hindi mo kailangang hintaying matapos ang pi:

- **Ipila** ang mensahe gamit ang `Enter`. Ipapadala ito kapag natapos ang kasalukuyang run.
- **Steer** gamit ang `Ctrl+Enter`, o `⌘Enter` sa Mac. Matatanggap ng pi ang mensahe habang tumatakbo ang kasalukuyang run at isasaalang-alang ito.
- **Itigil** ang run gamit ang button na itigil. Nandoon ito habang walang laman ang kahon ng mensahe.

![Dalawang mensaheng naghihintay sa pila sa itaas ng kahon ng mensahe, na may mga button para ipadala o alisin ang bawat isa](../assets/media/queue-dark.webp)

Naka-store sa computer mo ang mga nakapilang mensahe, hindi sa browser. Ipapadala ang mga ito kahit isara mo ang page. Pinipigilan ng **I-pause** ang pagpapadala hanggang ituloy mo.

Kapag walang laman ang kahon ng mensahe, ginagamit ang mga arrow key para lumipat-lipat sa pila: ine-edit ng `E` ang mensahe, inaalis ito ng `Backspace`, at ipinapadala na ito agad ng `Enter`.

## Magdagdag ng mga file at larawan

I-type ang `@` at bahagi ng pangalan para ituro sa pi ang isang file o folder ng proyekto:

![Kapag nag-type ng @tra, lumalabas ang mga tugmang file sa isang listahan sa itaas ng kahon ng mensahe](../assets/media/mentions-dark.webp)

Mag-paste ng larawan sa kahon, o pumili gamit ang paper clip. Hanggang 10 MB ang puwede sa isang larawan, at hanggang 32 MB sa isang mensahe.

## Gumamit ng mga command at skill

I-type ang `/` sa simula ng mensahe para makita ang iyong mga prompt template at skill:

![Kapag nag-type ng slash, nakalista ang /compact, mga prompt template, at mga skill kasama ang mga paglalarawan nila](../assets/media/commands-dark.webp)

Wala sa listahang ito ang mga command ng mga extension ng pi. Ginawa ang mga iyon para sa terminal, at marami sa mga iyon ang nangangailangan ng screen nito.

## Sumagot sa mga tanong

Kapag kailangan ng pi ng desisyon, puwede itong magtanong na may listahan ng mga sagot. Mag-click ng isa, o isulat ang sarili mong sagot sa kahon ng mensahe.

![Isang tanong mula sa pi na may dalawang sagot na puwedeng i-click](../assets/media/question-dark.webp)

## Palitan ang model o ang antas ng pag-iisip

I-click ang pangalan ng model sa ibaba ng kahon ng mensahe, o pindutin ang `Ctrl+I` sa kahon, at mag-type para maghanap. Sa session na ito lang ilalapat ang pagbabago, simula sa susunod na mensahe.

![Ang listahan ng mga model, nakapangkat ayon sa provider, na may search field](../assets/media/models-dark.webp)

I-click ang antas ng pag-iisip sa tabi nito, o pindutin ang `Shift+Tab` sa kahon, para dagdagan o bawasan ang pangangatwiran. Para piliin kung ano ang gagamitin ng mga bagong session sa simula, tingnan ang [Mga model at MCP server](models-and-mcp.md).

## Magbakante ng konteksto

Ipinapakita ng bilog sa tabi ng button na pang-send kung gaano na karami ang nagagamit sa context window ng model. I-click ito para makita ang mga numero.

![Ang context window: 44.5k sa 1.0M token ang nagamit, at may button para mag-compact](../assets/media/context-dark.webp)

Pinapalitan ng **I-compact ang konteksto** ng buod ang mga lumang mensahe, para magkaroon ulit ng espasyo. Kusa rin itong ginagawa ng pi kapag halos puno na ang konteksto.

Puwede mong sabihin kung ano ang dapat manatili sa buod:

```text
/compact keep the decisions about the database
```

Nananatili ang buong usapan sa session file. Ang nakikita lang ng model ang umiikli.

## Magtanong ng iba sa gilid

Nagbubukas ang **btw** sa kanang ibaba ng maliit na chat window para sa mabilis na tanong. Hiwalay na session ito, kaya hindi nagagalaw ang pangunahin mong usapan at ang konteksto nito.
