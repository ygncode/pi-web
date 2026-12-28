# Mga keyboard shortcut

Ipinapakita ng `⌘/` o `Ctrl+/` ang pinakamahahalagang shortcut sa mismong pi-web. Nasa page na ito ang lahat ng shortcut. Hindi pa mababago ang mga ito; [nakaplano](roadmap.md) iyon.

## Pag-scroll ng page (estilong vim)

Gumagana ang mga ito kapag ang focus ay **wala** sa input, textarea, o contenteditable na elemento.

| Shortcut | Aksyon |
|----------|--------|
| `j` | Mag-scroll pababa nang 300px |
| `k` | Mag-scroll pataas nang 300px |
| `g g` | Mag-scroll sa itaas ng page |
| `G` (Shift+G) | Mag-scroll sa ibaba ng page |
| `I` (Shift+I) | I-focus ang textarea ng chat composer |
| `Escape` | Alisin ang focus sa aktibong input para gumana ang pag-navigate gamit ang j/k |

## Sidebar at pag-navigate

| Shortcut | Konteksto | Aksyon |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Buong page | Ipakita o itago ang sidebar |
| `⌘K` / `Ctrl+K` | Buong page | Buksan ang palette ng listahan ng session |
| `⌘T` / `Ctrl+T` | Buong page | Bagong session |
| `⌘P` / `Ctrl+P` | Buong page | Buksan o isara ang dialog para sa pamamahala ng mga proyekto |
| `⌘/` / `Ctrl+/` | Buong page | Ipakita ang modal ng mga keyboard shortcut |
| `⌘,` / `Ctrl+,` | Buong page | Buksan ang settings |
| `⌘⇧L` / `Ctrl+Shift+L` | Buong page | Lumipat sa susunod na theme (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → sarili mong mga theme) |
| `⌘⇧N` / `Ctrl+Shift+N` | Buong page | Ipakita o itago ang kanang sidebar (scratchpad, mga anotasyon, mga artifact) |

> May ilang browser na sinasarili ang `⌘T` at `⌘K`.

## Chat composer

| Shortcut | Konteksto | Aksyon |
|----------|---------|--------|
| `Enter` | Textarea ng chat | Ipadala ang mensahe (ipinipila ito kung nagtatrabaho pa ang pi). Sa phone o tablet, nagsisimula ito ng bagong linya |
| `Ctrl+Enter` / `⌘Enter` | Textarea ng chat | I-steer ang kasalukuyang sagot gamit ang mensaheng ito |
| `Shift+Enter` | Textarea ng chat | Maglagay ng bagong linya |
| `Shift+Tab` | Textarea ng chat | Lumipat sa susunod na antas ng pag-iisip (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` | Textarea ng chat | Buksan ang popup ng pagpili ng model (mag-type para mag-filter, Enter para pumili, babalik ang focus sa textarea) |
| `Ctrl+L` | Textarea ng chat | Buksan ang popover ng konteksto na nakapili ang **I-compact ang konteksto**. Nagko-compact ang `Enter`, bumabalik sa textarea ang `Escape` |

> `Ctrl` din ang `Ctrl+L` sa macOS; para pa rin sa address bar ng browser ang `⌘L`.

## Mga popup ng slash command at @mention

| Shortcut | Konteksto | Aksyon |
|----------|---------|--------|
| `/` | Simula ng mensahe | Buksan ang palette ng prompt template / skill. Kino-compact ng `/compact` ang konteksto; ang text pagkatapos nito ang nagsasabi sa pi kung ano ang dapat manatili sa buod |
| `@` | Kahit saan sa mensahe | Buksan ang autocomplete ng file at folder |
| `ArrowUp` / `ArrowDown` | Bukas ang popup | Mag-navigate sa listahan |
| `Enter` / `Tab` | Bukas ang popup | Ilagay ang naka-highlight na item |
| `Escape` | Bukas ang popup | Isara ang popup |

## Mga nakapilang mensahe

Gumagana ang mga ito habang nakikita ang panel ng pila at walang laman ang textarea ng chat (o wala sa anumang input ang focus).

| Shortcut | Aksyon |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Lumipat sa pagitan ng mga nakapilang mensahe |
| `Enter` | Ipadala na ang naka-highlight na nakapilang mensahe |
| `E` | I-edit ang naka-highlight na nakapilang mensahe |
| `Backspace` / `Delete` | Alisin ang naka-highlight na mensahe |
| `Escape` | Umalis sa pila at bumalik sa textarea |

## Pagpapakita at pagtatago ng mga entry

Gumagana ang mga ito kapag ang focus ay **wala** sa input o text field. Gumagana lang ang `t`, `o` at `p` habang naka-off ang [view ng aktibidad](follow-work.md).

| Shortcut | Aksyon |
|----------|--------|
| `a` | I-on o i-off ang view ng aktibidad |
| `t` | Ipakita o itago ang pag-iisip |
| `o` | Ipakita o itago ang mga tool |
| `p` | Ipakita o itago ang output ng mga tool |

## Mga palette, menu at sheet

| Shortcut | Konteksto | Aksyon |
|----------|---------|--------|
| `Escape` | Buong page | Isara ang anumang bukas na palette, menu, o sheet; burahin ang hinahanap sa balangkas |
| `⌘K` / `Ctrl+K` | Buong page | Buksan ang palette ng listahan ng session |
| `ArrowUp` / `ArrowDown` | Palette ng listahan ng session | Mag-navigate sa mga resultang session |
| `Enter` | Palette ng listahan ng session | Buksan ang napiling (o unang) session |
| `ArrowUp` / `ArrowDown` | Popup ng pagpili ng model | Mag-navigate sa listahan ng model |
| `Enter` | Popup ng pagpili ng model | Piliin ang naka-highlight na model |
| `ArrowUp` / `ArrowDown` | Modal ng fork | Mag-navigate sa mga mensahe |
| `Enter` | Modal ng fork | Mag-fork mula sa naka-highlight na mensahe |
| `Tab` | Full-screen na sheet | Ilipat-lipat ang focus sa loob ng sheet |
| `Escape` | Full-screen na sheet | Isara ang sheet |
