# Mga keyboard shortcut

Ipinapakita ng `⌘/` o `Ctrl+/` ang pinakamahahalagang shortcut sa mismong pi-web. Sa isang session sa malapad na screen, nasa menu rin ng session (**⋯**) ang mga ito, sa ilalim ng **Mga keyboard shortcut**. Nasa pahinang ito ang lahat ng shortcut, kasama ang mga orihinal na key ng mga ito.

## Magpalit ng shortcut

1. Buksan ang **Mga Setting → Mga keyboard shortcut**.
2. Pumili ng shortcut at pindutin ang mga bagong key sa isang keyboard. Nagkakansela ang `Escape`.

Gagana agad ang mga bagong key sa bawat browser na gumagamit ng pi-web na ito. Ibinabalik ng button sa tabi ng binagong shortcut ang mga orihinal na key nito. Ginagawa iyon ng **I-reset ang lahat ng shortcut** para sa lahat ng shortcut.

- Kailangan ng karamihan ng shortcut ang `Ctrl` o `⌘`, dahil gumagana rin ang mga ito habang nagta-type ka. Isang key lang ang gamit para sa pag-scroll, pagpapakita at pagtatago, at sa window ng Diff.
- Kung ginagamit na ang mga key, sasabihin ng pi-web kung aling aksyon ang may hawak sa mga ito. Para pagpalitin ang dalawang shortcut, bigyan muna ng ibang key ang isa sa mga ito.
- Hindi mo magagamit ang `Alt`, mga arrow key o function key, o mga key gaya ng para sa copy, paste, undo, save, find, reload at zoom.
- Hindi mababago ang `g g`, `Enter`, `Escape` at ang mga key para sa [mga nakapilang mensahe](#queued-messages).
- Inilalaan ng ilang browser sa sarili nila ang mga key gaya ng `Ctrl+T`. Kung walang nangyayari sa isang shortcut, pumili ng ibang key.

## Pag-scroll ng pahina (istilong Vim)

Gumagana ang mga ito kapag **wala** ang focus sa isang input, textarea, o contenteditable na element.

| Shortcut | Aksyon |
|----------|--------|
| `j` | Mag-scroll pababa nang 300px |
| `k` | Mag-scroll pataas nang 300px |
| `g g` | Mag-scroll sa pinakaitaas ng pahina |
| `G` (Shift+G) | Mag-scroll sa pinakaibaba ng pahina |
| `I` (Shift+I) | I-focus ang textarea ng chat |
| `Escape` | Alisin ang focus sa aktibong input para gumana ang pag-navigate gamit ang j/k |

## Sidebar at pag-navigate

| Shortcut | Konteksto | Aksyon |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Buong pahina | Ipakita o itago ang sidebar |
| `⌘K` / `Ctrl+K` | Buong pahina | Buksan ang palette ng listahan ng session |
| `⌘T` / `Ctrl+T` | Buong pahina | Bagong session |
| `⌘P` / `Ctrl+P` | Buong pahina | Buksan o isara ang dialog sa pamamahala ng mga proyekto |
| `⌘/` / `Ctrl+/` | Buong pahina | Ipakita ang modal ng mga keyboard shortcut |
| `⌘,` / `Ctrl+,` | Buong pahina | Buksan ang mga setting |
| `⌘⇧L` / `Ctrl+Shift+L` | Buong pahina | Lumipat sa susunod na tema (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → mga sarili mong tema) |
| `⌘⇧N` / `Ctrl+Shift+N` | Buong pahina | Ipakita o itago ang kanang sidebar (mga file, scratchpad, mga anotasyon, mga artifact) |
| `` Ctrl+` `` | Buong pahina | Ipakita o itago ang [terminal](browser-terminal.md). `Ctrl` din ito sa macOS |

> Inilalaan ng ilang browser sa sarili nila ang `⌘T` at `⌘K`.

## Sulatan ng mensahe sa chat

| Shortcut | Konteksto | Aksyon |
|----------|---------|--------|
| `Enter` | Textarea ng chat | Ipadala ang mensahe (ipinipila ito kung nagtatrabaho pa ang pi). Sa telepono o tablet, nagsisimula ito ng bagong linya |
| `Ctrl+Enter` / `⌘Enter` | Textarea ng chat | Gabayan ang kasalukuyang sagot gamit ang mensaheng ito |
| `Shift+Enter` | Textarea ng chat | Maglagay ng bagong linya |
| `Shift+Tab` | Textarea ng chat | Lumipat sa susunod na antas ng pag-iisip (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` | Textarea ng chat | Buksan ang popup sa pagpili ng model (mag-type para mag-filter, Enter para pumili, babalik ang focus sa textarea) |
| `Ctrl+L` | Textarea ng chat | Buksan ang popover ng konteksto nang nakapili ang **I-compact ang konteksto**. Nagko-compact ang `Enter`, bumabalik sa textarea ang `Escape` |

> `Ctrl` din ang gamit sa `Ctrl+L` sa macOS; para sa address bar pa rin ng browser ang `⌘L`.

## Mga slash command, @mention at shell command

| Shortcut | Konteksto | Aksyon |
|----------|---------|--------|
| `/` | Simula ng mensahe | Buksan ang palette ng mga prompt template / skill. Kino-compact ng `/compact` ang konteksto; sinasabi sa pi ng tekstong kasunod nito kung ano ang dapat manatili sa buod. Sinisimulan muli ng `/reload` ang pi para sa session na ito |
| `@` | Kahit saan sa mensahe | Buksan ang autocomplete ng mga file at folder |
| `!` / `!!` | Simula ng mensahe | [Magpatakbo ng shell command](chat.md#run-a-command-yourself). Sa `!!`, hindi nakikita ng pi ang output |
| `ArrowUp` / `ArrowDown` | Bukas ang popup | Mag-navigate sa listahan |
| `Enter` / `Tab` | Bukas ang popup | Ilagay ang naka-highlight na item |
| `Escape` | Bukas ang popup | Isara ang popup |

## Mga nakapilang mensahe

Gumagana ang mga ito habang nakikita ang panel ng pila at walang laman ang textarea ng chat (o nasa labas ng anumang input ang focus).

| Shortcut | Aksyon |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Magpalipat-lipat sa mga nakapilang mensahe |
| `Enter` | Ipadala na ngayon ang naka-highlight na nakapilang mensahe |
| `E` | I-edit ang naka-highlight na nakapilang mensahe |
| `Backspace` / `Delete` | Alisin ang naka-highlight na mensahe |
| `Escape` | Umalis sa pila at bumalik sa textarea |

## Pagpapakita at pagtatago ng mga entry

Gumagana ang mga ito kapag **wala** ang focus sa isang input o text field. Gumagana lang ang `t`, `o` at `p` habang naka-off ang [view ng aktibidad](follow-work.md).

| Shortcut | Aksyon |
|----------|--------|
| `a` | I-on o i-off ang view ng aktibidad |
| `t` | Ipakita o itago ang pag-iisip |
| `o` | Ipakita o itago ang mga tool |
| `p` | Ipakita o itago ang mga output ng tool |

## Window ng Diff

Gumagana ang mga ito sa [Diff](review-changes.md) habang hindi ka nagta-type.

| Shortcut | Aksyon |
|----------|--------|
| `n` / `p` | Susunod o nakaraang pagbabago |
| `j` / `k` | Susunod o nakaraang file |
| `s` | Markahan ang file bilang nakita na, o hindi pa nakikita |

## Mga palette, menu at sheet

| Shortcut | Konteksto | Aksyon |
|----------|---------|--------|
| `Escape` | Buong pahina | Isara ang anumang bukas na palette, menu, o sheet; i-clear ang paghahanap sa balangkas |
| `⌘K` / `Ctrl+K` | Buong pahina | Buksan ang palette ng listahan ng session |
| `ArrowUp` / `ArrowDown` | Palette ng listahan ng session | Mag-navigate sa mga resultang session |
| `Enter` | Palette ng listahan ng session | Buksan ang napiling (o unang) session |
| `⌘1` hanggang `⌘9` / `Ctrl+1` hanggang `Ctrl+9` | Palette ng listahan ng session | Lumipat sa [machine](machines.md) na may ganoong numero. Pindutin nang matagal ang `⌘` o `Ctrl` para makita ang mga numero |
| `⌘⇧K` / `Ctrl+Shift+K` | Palette ng listahan ng session | Magdagdag ng machine, kapag naidagdag mo na ang una sa Mga Setting |
| `ArrowUp` / `ArrowDown` | Popup sa pagpili ng model | Mag-navigate sa listahan ng model |
| `Enter` | Popup sa pagpili ng model | Piliin ang naka-highlight na model |
| `ArrowUp` / `ArrowDown` | Modal ng fork | Mag-navigate sa mga mensahe |
| `Enter` | Modal ng fork | Mag-fork mula sa naka-highlight na mensahe |
| `Tab` | Full-screen na sheet | Ilipat-lipat ang focus sa loob ng sheet |
| `Escape` | Full-screen na sheet | Isara ang sheet |
