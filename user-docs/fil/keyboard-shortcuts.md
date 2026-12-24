# Mga Keyboard Shortcut

## Pahina ng session (`/session?id=...`)

Kapag binuksan ang pi-web (`/`), diretso ka sa pinakahuli mong session, kaya ito ang mga shortcut na gagamitin mo kahit saan.

### Pag-scroll ng pahina (istilong vim)

Gumagana ang mga ito kapag ang focus ay **wala** sa isang input, textarea, o contenteditable na element.

| Shortcut | Aksyon |
|----------|--------|
| `j` | Mag-scroll pababa nang 300px |
| `k` | Mag-scroll pataas nang 300px |
| `g g` | Mag-scroll sa pinakaitaas ng pahina |
| `G` (Shift+G) | Mag-scroll sa pinakaibaba ng pahina |
| `I` (Shift+I) | I-focus ang textarea ng chat composer |
| `Escape` | Alisin ang focus sa aktibong input para gumana ang pag-navigate gamit ang j/k |

### Sidebar at navigation

| Shortcut | Konteksto | Aksyon |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Buong pahina | Ipakita o itago ang sidebar |
| `⌘K` / `Ctrl+K` | Buong pahina | Buksan ang palette ng listahan ng session |
| `⌘T` / `Ctrl+T` | Buong pahina | Bagong session |
| `⌘/` / `Ctrl+/` | Buong pahina | Ipakita ang modal ng mga keyboard shortcut |
| `⌘,` / `Ctrl+,` | Buong pahina | Buksan ang settings |
| `⌘⇧L` / `Ctrl+Shift+L` | Buong pahina | Lumipat sa susunod na theme (Dark → Light → Nord → Dracula → Custom) |
| `⌘⇧N` / `Ctrl+Shift+N` | Buong pahina | Ipakita o itago ang kanang sidebar (scratchpad, mga annotation, mga artifact) |

> Ang `⌘K` at `⌘T` ay mga shortcut din ng browser (i-focus ang address bar / bagong tab). Maaaring harangin ng browser ang mga ito maliban kung ang focus ay nasa loob ng isang text input.

### Chat composer

| Shortcut | Konteksto | Aksyon |
|----------|---------|--------|
| `Enter` | Chat textarea | Ipadala ang mensahe (ipipila ito kung gumagana pa ang pi) |
| `Ctrl+Enter` / `⌘Enter` | Chat textarea | Gabayan ang kasalukuyang tugon gamit ang mensaheng ito |
| `Shift+Enter` | Chat textarea | Maglagay ng bagong linya |
| `Shift+Tab` | Chat textarea | Lumipat sa susunod na antas ng thinking (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` / `Ctrl+L` | Chat textarea | Buksan ang popup ng pagpili ng model (mag-type para mag-filter, Enter para pumili, babalik ang focus sa textarea) |

### Mga popup ng slash-command at @mention

| Shortcut | Konteksto | Aksyon |
|----------|---------|--------|
| `/` | Simula ng mensahe | Buksan ang palette ng prompt template / skill |
| `@` | Kahit saan sa mensahe | Buksan ang autocomplete ng file at folder |
| `ArrowUp` / `ArrowDown` | Bukas ang popup | Mag-navigate sa listahan |
| `Enter` / `Tab` | Bukas ang popup | Ilagay ang naka-highlight na item |
| `Escape` | Bukas ang popup | Isara ang popup |

### Mga nakapilang mensahe

Gumagana ang mga ito habang nakikita ang panel ng pila at walang laman ang chat textarea (o nasa labas ng anumang input ang focus).

| Shortcut | Aksyon |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Lumipat sa pagitan ng mga nakapilang mensahe |
| `Enter` | Ipadala na ang naka-highlight na nakapilang mensahe |
| `E` | I-edit ang naka-highlight na nakapilang mensahe |
| `Backspace` / `Delete` | Alisin ang naka-highlight na mensahe |
| `Escape` | Umalis sa pila at bumalik sa textarea |

### Mga toggle ng visibility ng entry

| Shortcut | Konteksto | Aksyon |
|----------|---------|--------|
| `t` | Kapag ang focus ay **wala** sa isang input/textarea | Ipakita o itago ang thinking |
| `o` | Kapag ang focus ay **wala** sa isang input/textarea | Ipakita o itago ang mga tool |
| `p` | Kapag ang focus ay **wala** sa isang input/textarea | Ipakita o itago ang mga output ng tool |

### Mga palette, menu at sheet

| Shortcut | Konteksto | Aksyon |
|----------|---------|--------|
| `Escape` | Buong pahina | Isara ang anumang bukas na palette, menu, o sheet; i-clear ang paghahanap sa outline |
| `⌘K` / `Ctrl+K` | Buong pahina | Buksan ang palette ng listahan ng session |
| `ArrowUp` / `ArrowDown` | Palette ng listahan ng session | Mag-navigate sa mga resulta ng session |
| `Enter` | Palette ng listahan ng session | Buksan ang napiling (o unang) session |
| `ArrowUp` / `ArrowDown` | Popup ng pagpili ng model | Mag-navigate sa listahan ng model |
| `Enter` | Popup ng pagpili ng model | Piliin ang naka-highlight na model |
| `ArrowUp` / `ArrowDown` | Fork modal | Mag-navigate sa mga mensahe |
| `Enter` | Fork modal | Mag-fork mula sa naka-highlight na mensahe |
| `Tab` | Full-screen na sheet | Paikutin ang focus sa loob ng sheet |
| `Escape` | Full-screen na sheet | Isara ang sheet |
