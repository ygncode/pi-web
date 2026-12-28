# Mga shortcut sa keyboard

Ipinapakita ng `⌘/` o `Ctrl+/` ang pinakamahahalagang shortcut sa loob mismo ng pi-web. Narito sa pahinang ito ang lahat ng mga ito. Hindi pa ito mababago sa ngayon; [nakaplano](roadmap.md) na ito.

## Pag-scroll ng pahina (istilong Vim)

Gumagana ang mga ito kapag **wala** sa isang input, textarea, o contenteditable na elemento ang focus.

| Shortcut | Aksyon |
|----------|--------|
| `j` | Mag-scroll pababa ng 300px |
| `k` | Mag-scroll pataas ng 300px |
| `g g` | Mag-scroll sa itaas ng pahina |
| `G` (Shift+G) | Mag-scroll sa ibaba ng pahina |
| `I` (Shift+I) | Ilagay ang focus sa textarea ng chat |
| `Escape` | Alisin ang focus sa aktibong input para gumana ang j/k navigation |

## Sidebar at nabigasyon

| Shortcut | Konteksto | Aksyon |
|----------|-----------|--------|
| `⌘B` / `Ctrl+B` | Buong pahina | Ipakita o itago ang sidebar |
| `⌘K` / `Ctrl+K` | Buong pahina | Buksan ang palette ng listahan ng session |
| `⌘T` / `Ctrl+T` | Buong pahina | Bagong session |
| `⌘P` / `Ctrl+P` | Buong pahina | Buksan o isara ang dialog ng pamamahala ng proyekto |
| `⌘/` / `Ctrl+/` | Buong pahina | Ipakita ang modal ng mga shortcut sa keyboard |
| `⌘,` / `Ctrl+,` | Buong pahina | Buksan ang mga setting |
| `⌘⇧L` / `Ctrl+Shift+L` | Buong pahina | Lumipat sa susunod na tema (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → sarili mong mga tema) |
| `⌘⇧N` / `Ctrl+Shift+N` | Buong pahina | Ipakita o itago ang kanang sidebar (scratchpad, mga anotasyon, mga artifact) |

> Ginagamit ng ilang browser ang `⌘T` at `⌘K` para sa sarili nila.

## Pagsulat ng mensahe sa chat

| Shortcut | Konteksto | Aksyon |
|----------|-----------|--------|
| `Enter` | Textarea ng chat | Ipadala ang mensahe (ilalagay sa pila kung gumagawa pa ang pi). Sa telepono o tablet, magsisimula ito ng bagong linya |
| `Ctrl+Enter` / `⌘Enter` | Textarea ng chat | Gabayan ang kasalukuyang sagot gamit ang mensaheng ito |
| `Shift+Enter` | Textarea ng chat | Magdagdag ng bagong linya |
| `Shift+Tab` | Textarea ng chat | Lumipat sa susunod na antas ng pag-iisip (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` | Textarea ng chat | Buksan ang popup ng pagpili ng modelo (mag-type para mag-filter, Enter para pumili, babalik ang focus sa textarea) |
| `Ctrl+L` | Textarea ng chat | Buksan ang popover ng konteksto na nakapili ang **I-compact ang konteksto**. Pindutin ang `Enter` para mag-compact, `Escape` para bumalik sa textarea |

> `Ctrl` din ang `Ctrl+L` sa macOS; nananatiling para sa address bar ng browser ang `⌘L`.

## Mga popup ng slash-command at @mention

| Shortcut | Konteksto | Aksyon |
|----------|-----------|--------|
| `/` | Simula ng mensahe | Buksan ang palette ng prompt template / skill. Kino-compact ng `/compact` ang konteksto; ang tekstong kasunod nito ay nagsasabi sa pi kung ano ang dapat panatilihin sa buod. Sinasimulan muli ng `/reload` ang pi para sa session na ito |
| `@` | Kahit saan sa mensahe | Buksan ang autocomplete ng file at folder |
| `ArrowUp` / `ArrowDown` | Nakabukas ang popup | Mag-navigate sa listahan |
| `Enter` / `Tab` | Nakabukas ang popup | Ilagay ang naka-highlight na item |
| `Escape` | Nakabukas ang popup | Isara ang popup |

## Mga mensaheng nasa pila

Gumagana ang mga ito habang nakikita ang panel ng pila at walang laman ang textarea ng chat (o nasa labas ng anumang input ang focus).

| Shortcut | Aksyon |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Lumipat sa pagitan ng mga mensaheng nasa pila |
| `Enter` | Ipadala ngayon ang naka-highlight na mensaheng nasa pila |
| `E` | I-edit ang naka-highlight na mensaheng nasa pila |
| `Backspace` / `Delete` | Alisin ang naka-highlight na mensahe |
| `Escape` | Umalis sa pila at bumalik sa textarea |

## Pagpapakita at pagtatago ng mga entry

Gumagana ang mga ito kapag **wala** sa isang input o text field ang focus. Gumagana lang ang `t`, `o` at `p` kapag naka-off ang [view ng aktibidad](follow-work.md).

| Shortcut | Aksyon |
|----------|--------|
| `a` | I-on o i-off ang view ng aktibidad |
| `t` | Ipakita o itago ang pag-iisip |
| `o` | Ipakita o itago ang mga tool |
| `p` | Ipakita o itago ang mga output ng tool |

## Mga palette, menu at sheet

| Shortcut | Konteksto | Aksyon |
|----------|-----------|--------|
| `Escape` | Buong pahina | Isara ang anumang nakabukas na palette, menu, o sheet; i-clear ang paghahanap sa balangkas |
| `⌘K` / `Ctrl+K` | Buong pahina | Buksan ang palette ng listahan ng session |
| `ArrowUp` / `ArrowDown` | Palette ng listahan ng session | Mag-navigate sa mga resulta ng session |
| `Enter` | Palette ng listahan ng session | Buksan ang napiling (o unang) session |
| `ArrowUp` / `ArrowDown` | Popup ng pagpili ng modelo | Mag-navigate sa listahan ng modelo |
| `Enter` | Popup ng pagpili ng modelo | Piliin ang naka-highlight na modelo |
| `ArrowUp` / `ArrowDown` | Modal ng fork | Mag-navigate sa mga mensahe |
| `Enter` | Modal ng fork | Mag-fork mula sa naka-highlight na mensahe |
| `Tab` | Full-screen na sheet | Ilipat ang focus sa loob ng sheet |
| `Escape` | Full-screen na sheet | Isara ang sheet |
