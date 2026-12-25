# Mga Keyboard Shortcut

## Pahina ng session (`/session?id=...`)

Kapag binuksan mo ang pi-web (`/`), dederetso ito sa pinakabago mong session, kaya ito ang mga shortcut na gagamitin mo saanman.

### Pag-scroll ng pahina (istilong Vim)

Gumagana ang mga ito kapag ang focus ay **wala** sa isang input, textarea, o contenteditable na elemento.

| Shortcut | Aksyon |
|----------|--------|
| `j` | Mag-scroll pababa nang 300px |
| `k` | Mag-scroll pataas nang 300px |
| `g g` | Mag-scroll sa itaas ng pahina |
| `G` (Shift+G) | Mag-scroll sa ibaba ng pahina |
| `I` (Shift+I) | I-focus ang textarea ng chat composer |
| `Escape` | Alisin ang focus sa aktibong input para gumana ang pag-navigate gamit ang j/k |

### Sidebar at pag-navigate

| Shortcut | Konteksto | Aksyon |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Buong pahina | Ipakita o itago ang sidebar |
| `⌘K` / `Ctrl+K` | Buong pahina | Buksan ang palette ng listahan ng session |
| `⌘T` / `Ctrl+T` | Buong pahina | Bagong session |
| `⌘P` / `Ctrl+P` | Buong pahina | Buksan o isara ang dialog ng pamamahala ng mga proyekto |
| `⌘/` / `Ctrl+/` | Buong pahina | Ipakita ang modal ng mga keyboard shortcut |
| `⌘,` / `Ctrl+,` | Buong pahina | Buksan ang mga setting |
| `⌘⇧L` / `Ctrl+Shift+L` | Buong pahina | Lumipat sa susunod na tema (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → sarili mong mga tema) |
| `⌘⇧N` / `Ctrl+Shift+N` | Buong pahina | Ipakita o itago ang kanang sidebar (scratchpad, mga anotasyon, mga artifact) |

> Ang `⌘K` at `⌘T` ay mga shortcut din ng browser (i-focus ang address bar / bagong tab). Maaaring saluhin ng browser ang mga ito maliban kung ang focus ay nasa loob ng isang text input.

### Chat composer

| Shortcut | Konteksto | Aksyon |
|----------|---------|--------|
| `Enter` | Textarea ng chat | Ipadala ang mensahe (ipinipila ito kung nagtatrabaho pa ang pi) |
| `Ctrl+Enter` / `⌘Enter` | Textarea ng chat | Gabayan ang kasalukuyang tugon gamit ang mensaheng ito |
| `Shift+Enter` | Textarea ng chat | Maglagay ng bagong linya |
| `Shift+Tab` | Textarea ng chat | Lumipat sa susunod na antas ng pag-iisip (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` / `Ctrl+L` | Textarea ng chat | Buksan ang popup ng pagpili ng model (mag-type para mag-filter, Enter para pumili, babalik ang focus sa textarea) |

### Mga popup ng slash-command at @mention

| Shortcut | Konteksto | Aksyon |
|----------|---------|--------|
| `/` | Simula ng mensahe | Buksan ang palette ng prompt template / skill |
| `@` | Kahit saan sa mensahe | Buksan ang autocomplete ng file at folder |
| `ArrowUp` / `ArrowDown` | Bukas ang popup | Mag-navigate sa listahan |
| `Enter` / `Tab` | Bukas ang popup | Ipasok ang naka-highlight na item |
| `Escape` | Bukas ang popup | Isara ang popup |

### Mga nakapilang mensahe

Gumagana ang mga ito habang nakikita ang panel ng pila at walang laman ang textarea ng chat (o ang focus ay nasa labas ng anumang input).

| Shortcut | Aksyon |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Lumipat sa pagitan ng mga nakapilang mensahe |
| `Enter` | Ipadala na ngayon ang naka-highlight na nakapilang mensahe |
| `E` | I-edit ang naka-highlight na nakapilang mensahe |
| `Backspace` / `Delete` | Alisin ang naka-highlight na mensahe |
| `Escape` | Umalis sa pila at bumalik sa textarea |

### Mga toggle ng visibility ng entry

| Shortcut | Konteksto | Aksyon |
|----------|---------|--------|
| `t` | Kapag ang focus ay **wala** sa isang input/textarea | Ipakita o itago ang pag-iisip |
| `o` | Kapag ang focus ay **wala** sa isang input/textarea | Ipakita o itago ang mga tool |
| `p` | Kapag ang focus ay **wala** sa isang input/textarea | Ipakita o itago ang mga output ng tool |

### Mga palette, menu at sheet

| Shortcut | Konteksto | Aksyon |
|----------|---------|--------|
| `Escape` | Buong pahina | Isara ang anumang bukas na palette, menu, o sheet; burahin ang paghahanap sa outline |
| `⌘K` / `Ctrl+K` | Buong pahina | Buksan ang palette ng listahan ng session |
| `ArrowUp` / `ArrowDown` | Palette ng listahan ng session | Mag-navigate sa mga resultang session |
| `Enter` | Palette ng listahan ng session | Buksan ang napiling (o unang) session |
| `ArrowUp` / `ArrowDown` | Popup ng pagpili ng model | Mag-navigate sa listahan ng model |
| `Enter` | Popup ng pagpili ng model | Piliin ang naka-highlight na model |
| `ArrowUp` / `ArrowDown` | Modal ng fork | Mag-navigate sa mga mensahe |
| `Enter` | Modal ng fork | Mag-fork mula sa naka-highlight na mensahe |
| `Tab` | Full-screen na sheet | Paikutin ang focus sa loob ng sheet |
| `Escape` | Full-screen na sheet | Isara ang sheet |
