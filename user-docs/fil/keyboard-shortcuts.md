# Mga Keyboard Shortcut

## Pahina ng session (`/session?id=...`)

Ang pagbukas ng pi-web (`/`) ay dumidiretso sa pinakahuli mong session, kaya ito ang mga shortcut na gagamitin mo kahit saan.

### Pag-scroll ng pahina (estilong vim)

Gumagana ang mga ito kapag ang focus ay **wala** sa input, textarea, o contenteditable na elemento.

| Shortcut | Aksyon |
|----------|--------|
| `j` | Mag-scroll pababa ng 300px |
| `k` | Mag-scroll pataas ng 300px |
| `g g` | Mag-scroll sa itaas ng pahina |
| `G` (Shift+G) | Mag-scroll sa ibaba ng pahina |
| `I` (Shift+I) | I-focus ang textarea ng chat composer |
| `Escape` | Alisin ang focus sa aktibong input para gumana ang j/k na nabigasyon |

### Sidebar at nabigasyon

| Shortcut | Konteksto | Aksyon |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Antas ng pahina | Ipakita o itago ang sidebar |
| `⌘K` / `Ctrl+K` | Antas ng pahina | Buksan ang palette ng listahan ng session |
| `⌘T` / `Ctrl+T` | Antas ng pahina | Bagong session |
| `⌘/` / `Ctrl+/` | Antas ng pahina | Ipakita ang modal ng mga keyboard shortcut |
| `⌘,` / `Ctrl+,` | Antas ng pahina | Buksan ang mga setting |
| `⌘⇧L` / `Ctrl+Shift+L` | Antas ng pahina | Lumipat sa susunod na tema (Dark → Light → Nord → Dracula → Custom → sarili mong mga tema) |
| `⌘⇧N` / `Ctrl+Shift+N` | Antas ng pahina | Ipakita o itago ang kanang sidebar (scratchpad, mga anotasyon, mga artifact) |

> Ang `⌘K` at `⌘T` ay mga shortcut din ng browser (focus sa address bar / bagong tab). Maaaring saluhin ng browser ang mga ito maliban kung ang focus ay nasa loob ng text input.

### Chat composer

| Shortcut | Konteksto | Aksyon |
|----------|---------|--------|
| `Enter` | Chat textarea | Ipadala ang mensahe (ginagabayan ang kasalukuyang sagot kung gumagana pa ang pi) |
| `Shift+Enter` | Chat textarea | Magsingit ng bagong linya |
| `Shift+Tab` | Chat textarea | Lumipat sa susunod na antas ng pag-iisip (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` / `Ctrl+L` | Chat textarea | Buksan ang popup ng pagpili ng modelo (mag-type para mag-filter, Enter para pumili, babalik ang focus sa textarea) |

### Mga popup ng slash-command at @mention

| Shortcut | Konteksto | Aksyon |
|----------|---------|--------|
| `/` | Simula ng mensahe | Buksan ang palette ng prompt template / skill |
| `@` | Kahit saan sa mensahe | Buksan ang autocomplete ng file at folder |
| `ArrowUp` / `ArrowDown` | Bukas ang popup | Mag-navigate sa listahan |
| `Enter` / `Tab` | Bukas ang popup | Isingit ang naka-highlight na item |
| `Escape` | Bukas ang popup | Isara ang popup |

### Mga nakapilang mensahe

Gumagana ang mga ito habang nakikita ang panel ng pila at walang laman ang chat textarea (o ang focus ay nasa labas ng anumang input).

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
| `t` | Kapag ang focus ay **wala** sa input/textarea | Ipakita o itago ang pag-iisip |
| `o` | Kapag ang focus ay **wala** sa input/textarea | Ipakita o itago ang mga tool |
| `p` | Kapag ang focus ay **wala** sa input/textarea | Ipakita o itago ang mga output ng tool |

### Mga palette, menu at sheet

| Shortcut | Konteksto | Aksyon |
|----------|---------|--------|
| `Escape` | Antas ng pahina | Isara ang anumang bukas na palette, menu, o sheet; burahin ang paghahanap sa outline |
| `⌘K` / `Ctrl+K` | Antas ng pahina | Buksan ang palette ng listahan ng session |
| `ArrowUp` / `ArrowDown` | Palette ng listahan ng session | Mag-navigate sa mga resulta ng session |
| `Enter` | Palette ng listahan ng session | Buksan ang napiling (o unang) session |
| `ArrowUp` / `ArrowDown` | Popup ng pagpili ng modelo | Mag-navigate sa listahan ng modelo |
| `Enter` | Popup ng pagpili ng modelo | Piliin ang naka-highlight na modelo |
| `ArrowUp` / `ArrowDown` | Fork modal | Mag-navigate sa mga mensahe |
| `Enter` | Fork modal | Mag-fork mula sa naka-highlight na mensahe |
| `Tab` | Full-screen na sheet | Ilipat-lipat ang focus sa loob ng sheet |
| `Escape` | Full-screen na sheet | Isara ang sheet |
