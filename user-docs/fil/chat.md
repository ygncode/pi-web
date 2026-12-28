# Makipag-chat sa pi sa browser

Magbukas ng session, magsulat sa kahon sa ibaba, at pindutin ang `Enter`. Sa telepono, i-tap ang arrow. Lumalabas ang sagot habang isinusulat ito ng pi. May sariling proseso ng pi ang bawat session, kaya maaaring magtrabaho nang sabay-sabay ang ilang session.

Nagsisimula ng bagong linya ang `Shift+Enter`. Sa computer, inilalagay ng `Shift+I` ang cursor sa kahon mula sa kahit saan sa page.

## Magbago ng direksyon habang gumagawa ang pi

Hindi mo kailangang maghintay na matapos ang pi:

- **Ilagay sa pila** ang mensahe gamit ang `Enter`. Ipinapadala ito kapag natapos ang kasalukuyang pagproseso.
- **Mag-steer** gamit ang `Ctrl+Enter`, o `⌘Enter` sa Mac. Matatanggap ito ng pi habang nasa kasalukuyang pagproseso at isasaalang-alang ito.
- **Itigil** ang pagproseso gamit ang button na Itigil. Makikita ito kapag walang laman ang kahon ng mensahe.

![Dalawang mensahe ang naghihintay sa pila sa itaas ng kahon ng mensahe, na may mga button para ipadala o alisin ang bawat isa](../assets/media/queue-dark.webp)

Naka-save sa iyong computer ang mga mensaheng nasa pila, hindi sa browser. Ipinapadala pa rin ang mga ito kahit isara mo ang page. Pinipigilan muna sila ng **I-pause** hanggang sa ituloy mo.

Kapag walang laman ang kahon ng mensahe, maaaring magpalipat-lipat sa pila gamit ang mga arrow key: ine-edit ng `E` ang mensahe, inaalis ito ng `Backspace`, at ipinapadala agad ito ng `Enter`.

## Magdagdag ng mga file at larawan

Mag-type ng `@` at bahagi ng pangalan para ituro ang pi sa isang file o folder ng proyekto:

![Ang pag-type ng @tra ay nagpapakita ng mga tugmang file sa isang listahan sa itaas ng kahon ng mensahe](../assets/media/mentions-dark.webp)

Mag-paste ng larawan sa kahon, o pumili gamit ang paper clip. Hanggang 10 MB ang maaaring laki ng isang larawan, at hanggang 32 MB naman ang isang mensahe.

## Gumamit ng mga command at skill

Mag-type ng `/` sa simula ng mensahe para makita ang iyong mga prompt template at skill:

![Ang pag-type ng slash ay naglilista ng /compact, /reload, mga prompt template, at mga skill kasama ang kanilang mga paglalarawan](../assets/media/commands-dark.webp)

Muling sinisimulan ng `/reload` ang pi para sa session na ito, para magamit nito ang mga bagong MCP server, extension, at skill.

Wala sa listahang ito ang mga command ng mga extension ng pi. Ginawa ang mga ito para sa terminal, at marami sa mga ito ang nangangailangan ng screen nito.

## Sumagot sa mga tanong

Kapag kailangan ng pi ng desisyon, maaari itong magtanong nang may listahan ng mga sagot. Mag-click ng isa, o isulat ang sarili mong sagot sa kahon ng mensahe.

![Isang tanong mula sa pi na may dalawang sagot na maaaring i-click](../assets/media/question-dark.webp)

## Magpalit ng model o antas ng pag-iisip

I-click ang pangalan ng model sa ibaba ng kahon ng mensahe, o pindutin ang `Ctrl+I` sa kahon, at mag-type para maghanap. Nalalapat ang pagbabago sa session na ito, simula sa susunod na mensahe.

![Ang listahan ng mga model, naka-grupo ayon sa provider, na may field para sa paghahanap](../assets/media/models-dark.webp)

I-click ang antas ng pag-iisip sa tabi nito, o pindutin ang `Shift+Tab` sa kahon, para sa mas malalim o mas mababaw na pangangatwiran. Para piliin kung ano ang gagamitin ng mga bagong session sa pagsisimula, tingnan ang [Mga model at MCP server](models-and-mcp.md).

## Magbakante ng konteksto

Ipinapakita ng bilog sa tabi ng button na ipadala kung gaano kalaki na ang nagagamit sa context window ng model. I-click ito para makita ang mga numero.

![Ang context window: 44.5k sa 1.0M token ang nagamit, at isang button para i-compact](../assets/media/context-dark.webp)

Pinapalitan ng **I-compact ang konteksto** ng buod ang mas lumang mga mensahe para magkaroon muli ng espasyo. Ginagawa rin ito ng pi nang kusa kapag halos puno na ang konteksto.

Maaari mong sabihin kung ano ang dapat panatilihin sa buod:

```text
/compact keep the decisions about the database
```

Nananatili ang buong pag-uusap sa file ng session. Ang nakikita lang ng model ang umiikli.

## Magtanong ng iba sa gilid

Binubuksan ng **btw** sa kanang ibaba ang isang maliit na chat window para sa mabilisang tanong. Hiwalay itong session, kaya nananatiling walang pagbabago ang iyong pangunahing pag-uusap at ang konteksto nito.
