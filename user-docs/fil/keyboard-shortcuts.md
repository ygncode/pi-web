# Mga keyboard shortcut

Ipinapakita ng `⌘/` o `Ctrl+/` ang pinakamahahalagang shortcut sa mismong pi-web. Sa isang session sa malapad na screen, makikita rin ang mga ito sa menu ng session (**⋯**) sa ilalim ng **Mga keyboard shortcut**. Nasa page na ito ang lahat ng shortcut, kasama ang mga key na nakatakda sa mga ito sa simula.

## Palitan ang isang shortcut

1. Buksan ang **Mga Setting → Mga keyboard shortcut**.
2. Pumili ng shortcut at pindutin ang mga bagong key sa keyboard. `Escape` ang pangkansela.

Gumagana agad ang mga bagong key, sa bawat browser na gumagamit ng pi-web na ito. Ibinabalik ng button sa tabi ng pinalitang shortcut ang orihinal nitong mga key. Ginagawa iyon ng **I-reset ang lahat ng shortcut** para sa lahat ng shortcut.

- Kailangan ng `Ctrl` o `⌘` sa karamihan ng shortcut, dahil gumagana rin ang mga ito habang nagta-type ka. Iisang key lang ang gamit sa pag-scroll, pagpapakita at pagtatago, pag-edit ng scratchpad, at sa window ng Diff.
- Kung ginagamit na ang mga key, sasabihin ng pi-web kung aling aksyon ang may hawak sa mga ito. Para pagpalitin ang dalawang shortcut, bigyan muna ng ibang key ang isa sa mga ito.
- Hindi mo puwedeng gamitin ang `Alt`, mga arrow o function key, o mga key gaya ng para sa copy, paste, undo, save, find, reload at zoom.
- Hindi mapapalitan ang `g g`, `Enter`, `Escape` at ang mga key para sa [mga nakapilang mensahe](#queued-messages).
- May mga browser na sinasarili ang mga key gaya ng `Ctrl+T`. Kung walang nangyayari sa isang shortcut, pumili ng ibang key.

## Pag-scroll ng page (vim-style)

Gumagana ang mga ito kapag **wala** ang focus sa input, textarea, o contenteditable na element.

| Shortcut | Aksyon |
|----------|--------|
| `j` | Mag-scroll pababa nang 300px |
| `k` | Mag-scroll pataas nang 300px |
| `g g` | Mag-scroll sa itaas ng page |
| `G` (Shift+G) | Mag-scroll sa ibaba ng page |
| `I` (Shift+I) | Ilagay ang focus sa textarea ng chat composer |
| `Escape` | Alisin ang focus sa aktibong input para gumana ang pag-navigate gamit ang j/k |

## Sidebar at pag-navigate

| Shortcut | Konteksto | Aksyon |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Buong page | Ipakita o itago ang sidebar |
| `⌘K` / `Ctrl+K` | Buong page | Buksan ang palette ng listahan ng session |
| `⌘T` / `Ctrl+T` | Buong page | Bagong Session |
| `⌘P` / `Ctrl+P` | Buong page | Buksan o isara ang dialog sa pamamahala ng mga proyekto |
| `⌘/` / `Ctrl+/` | Buong page | Ipakita ang modal ng mga keyboard shortcut |
| `⌘,` / `Ctrl+,` | Buong page | Buksan ang mga setting |
| `⌘⇧L` / `Ctrl+Shift+L` | Buong page | Lumipat sa susunod na tema (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → sarili mong mga tema) |
| `⌘⇧N` / `Ctrl+Shift+N` | Buong page | Ipakita o itago ang kanang sidebar (mga file, scratchpad, mga anotasyon, mga artifact) |
| `` Ctrl+` `` | Buong page | Ipakita o itago ang [terminal](browser-terminal.md). `Ctrl` din ito sa macOS |

> May mga browser na sinasarili ang `⌘T` at `⌘K`.

## Kahon ng mensahe sa chat

| Shortcut | Konteksto | Aksyon |
|----------|---------|--------|
| `Enter` | Textarea ng chat | Ipadala ang mensahe (ipinipila ito kung nagtatrabaho pa ang pi). Sa telepono o tablet, nagsisimula ito ng bagong linya |
| `Ctrl+Enter` / `⌘Enter` | Textarea ng chat | Gamitin ang mensaheng ito para gabayan ang kasalukuyang sagot |
| `Shift+Enter` | Textarea ng chat | Maglagay ng bagong linya |
| `Shift+Tab` | Textarea ng chat | Lumipat sa susunod na antas ng pag-iisip (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` | Textarea ng chat | Buksan ang popup ng pagpili ng model (mag-type para mag-filter, Enter para pumili, babalik ang focus sa textarea) |
| `Ctrl+L` | Textarea ng chat | Buksan ang popover ng konteksto na nakapili ang **I-compact ang konteksto**. `Enter` para mag-compact, `Escape` para bumalik sa textarea |

> `Ctrl` din ang `Ctrl+L` sa macOS; ang `⌘L` ay para pa rin sa address bar ng browser.

## Mga slash command, @mention at shell command

| Shortcut | Konteksto | Aksyon |
|----------|---------|--------|
| `/` | Simula ng mensahe | Buksan ang palette ng prompt template / skill. Kino-compact ng `/compact` ang konteksto; ang text pagkatapos nito ang nagsasabi sa pi kung ano ang dapat manatili sa buod. Pinasisimula ulit ng `/reload` ang pi para sa session na ito |
| `@` | Kahit saan sa mensahe | Buksan ang autocomplete ng file at folder |
| `!` / `!!` | Simula ng mensahe | [Magpatakbo ng shell command](chat.md#run-a-command-yourself). Kapag `!!`, hindi nakikita ng pi ang output |
| `ArrowUp` / `ArrowDown` | Bukas ang popup | Mag-navigate sa listahan |
| `Enter` / `Tab` | Bukas ang popup | Ipasok ang naka-highlight na item |
| `Escape` | Bukas ang popup | Isara ang popup |

## Mga nakapilang mensahe

Gumagana ang mga ito habang nakikita ang panel ng pila at walang laman ang textarea ng chat (o wala sa anumang input ang focus).

| Shortcut | Aksyon |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Lumipat sa pagitan ng mga nakapilang mensahe |
| `Enter` | Ipadala na ngayon ang naka-highlight na nakapilang mensahe |
| `E` | I-edit ang naka-highlight na nakapilang mensahe |
| `Backspace` / `Delete` | Alisin ang naka-highlight na mensahe |
| `Escape` | Umalis sa pila at bumalik sa textarea |

## Pagpapakita at pagtatago ng mga entry

Gumagana ang mga ito kapag **wala** sa input o text field ang focus. Gumagana lang ang `t`, `o` at `p` habang naka-off ang [view ng aktibidad](follow-work.md).

| Shortcut | Aksyon |
|----------|--------|
| `a` | I-on o i-off ang view ng aktibidad |
| `t` | Ipakita o itago ang pag-iisip |
| `o` | Ipakita o itago ang mga tool |
| `p` | Ipakita o itago ang mga output ng tool |

## Scratchpad

Gumagana ang mga ito habang nasa [scratchpad](follow-work.md#write-things-down) ang focus, halimbawa pagkatapos mong mag-click dito.

| Shortcut | Aksyon |
|----------|--------|
| `i` | Sa preview: i-edit ang text, na nasa dating puwesto ang cursor |
| `Escape` | Habang nag-e-edit: ipakita ang preview. Kung walang laman ang scratchpad, aalis lang sa text field |

## Window ng Diff

Gumagana ang mga ito sa [Diff](review-changes.md) habang hindi ka nagta-type.

| Shortcut | Aksyon |
|----------|--------|
| `n` / `p` | Susunod o naunang pagbabago |
| `j` / `k` | Susunod o naunang file |
| `s` | Markahan ang file bilang nakita na, o hindi pa nakita |

## Mga palette, menu at sheet

| Shortcut | Konteksto | Aksyon |
|----------|---------|--------|
| `Escape` | Buong page | Isara ang anumang bukas na palette, menu, o sheet; burahin ang paghahanap sa balangkas |
| `⌘K` / `Ctrl+K` | Buong page | Buksan ang palette ng listahan ng session |
| `ArrowUp` / `ArrowDown` | Palette ng listahan ng session | Mag-navigate sa mga resultang session |
| `Enter` | Palette ng listahan ng session | Buksan ang napiling (o unang) session |
| `⌘1` hanggang `⌘9` / `Ctrl+1` hanggang `Ctrl+9` | Palette ng listahan ng session | Lumipat sa [machine](machines.md) na may ganoong numero. Pindutin nang matagal ang `⌘` o `Ctrl` para makita ang mga numero |
| `⌘⇧K` / `Ctrl+Shift+K` | Palette ng listahan ng session | Magdagdag ng machine, kapag naidagdag mo na ang una sa Mga Setting |
| `ArrowUp` / `ArrowDown` | Popup ng pagpili ng model | Mag-navigate sa listahan ng model |
| `Enter` | Popup ng pagpili ng model | Piliin ang naka-highlight na model |
| `ArrowUp` / `ArrowDown` | Modal ng Fork | Mag-navigate sa mga mensahe |
| `Enter` | Modal ng Fork | Mag-fork mula sa naka-highlight na mensahe |
| `Tab` | Full-screen na sheet | Ilipat-lipat ang focus sa loob ng sheet |
| `Escape` | Full-screen na sheet | Isara ang sheet |
