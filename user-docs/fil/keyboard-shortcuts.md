# Mga Keyboard Shortcut

## Pahina ng session (`/session?id=...`)

Kapag binuksan ang pi-web (`/`), diretso ka sa pinakabago mong session, kaya ito ang mga shortcut na magagamit mo saanman.

### Pag-scroll ng pahina (estilong vim)

Gumagana ang mga ito kapag ang focus ay **wala** sa input, textarea, o contenteditable element.

| Shortcut | Aksyon |
|----------|--------|
| `j` | Mag-scroll pababa nang 300px |
| `k` | Mag-scroll pataas nang 300px |
| `g g` | Mag-scroll sa itaas ng pahina |
| `G` (Shift+G) | Mag-scroll sa ibaba ng pahina |
| `I` (Shift+I) | I-focus ang textarea ng chat composer |
| `Escape` | Alisin ang focus sa aktibong input para gumana ang j/k navigation |

### Sidebar at nabigasyon

| Shortcut | Konteksto | Aksyon |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Buong pahina | Ipakita o itago ang sidebar |
| `⌘K` / `Ctrl+K` | Buong pahina | Buksan ang palette ng listahan ng session |
| `⌘T` / `Ctrl+T` | Buong pahina | Bagong session |
| `⌘P` / `Ctrl+P` | Buong pahina | Buksan o isara ang dialog sa pamamahala ng mga proyekto |
| `⌘/` / `Ctrl+/` | Buong pahina | Ipakita ang modal ng mga keyboard shortcut |
| `⌘,` / `Ctrl+,` | Buong pahina | Buksan ang mga setting |
| `⌘⇧L` / `Ctrl+Shift+L` | Buong pahina | Lumipat sa susunod na tema (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → sarili mong mga tema) |
| `⌘⇧N` / `Ctrl+Shift+N` | Buong pahina | Ipakita o itago ang kanang sidebar (scratchpad, mga anotasyon, mga artifact) |

> Ang `⌘K` at `⌘T` ay mga shortcut din ng browser (i-focus ang address bar / bagong tab). Maaaring unahan ng browser ang mga ito maliban kung ang focus ay nasa loob ng text input.

### Chat composer

| Shortcut | Konteksto | Aksyon |
|----------|---------|--------|
| `Enter` | Textarea ng chat | Ipadala ang mensahe (ipipila ito kung gumagana pa ang pi) |
| `Ctrl+Enter` / `⌘Enter` | Textarea ng chat | Gabayan ang kasalukuyang tugon gamit ang mensaheng ito |
| `Shift+Enter` | Textarea ng chat | Maglagay ng bagong linya |
| `Shift+Tab` | Textarea ng chat | Lumipat sa susunod na antas ng pag-iisip (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` | Textarea ng chat | Buksan ang popup ng pagpili ng modelo (mag-type para mag-filter, Enter para pumili, babalik ang focus sa textarea) |
| `Ctrl+L` | Textarea ng chat | Buksan ang context popover nang nakapili ang **Compact context**. Kino-compact ng `Enter`, at bumabalik sa textarea ang `Escape` |

> `Ctrl` din ang `Ctrl+L` sa macOS; nananatiling para sa address bar ng browser ang `⌘L`. Bago dumating ang compaction, pangalawang shortcut ang `Ctrl+L` para sa pagpili ng modelo.

### Mga popup ng slash command at @mention

| Shortcut | Konteksto | Aksyon |
|----------|---------|--------|
| `/` | Simula ng mensahe | Buksan ang palette ng prompt template / skill. Kino-compact ng `/compact` ang konteksto; ang teksto pagkatapos nito ang nagsasabi sa pi kung ano ang dapat manatili sa buod |
| `@` | Saanman sa mensahe | Buksan ang autocomplete ng file at folder |
| `ArrowUp` / `ArrowDown` | Nakabukas ang popup | Mag-navigate sa listahan |
| `Enter` / `Tab` | Nakabukas ang popup | Ipasok ang naka-highlight na item |
| `Escape` | Nakabukas ang popup | Isara ang popup |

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

Gumagana lang ang `t`, `o` at `p` habang naka-off ang activity view.

| Shortcut | Konteksto | Aksyon |
|----------|---------|--------|
| `a` | Kapag ang focus ay **wala** sa input/textarea | I-on o i-off ang activity view |
| `t` | Kapag ang focus ay **wala** sa input/textarea | Ipakita o itago ang pag-iisip |
| `o` | Kapag ang focus ay **wala** sa input/textarea | Ipakita o itago ang mga tool |
| `p` | Kapag ang focus ay **wala** sa input/textarea | Ipakita o itago ang mga output ng tool |

### Mga palette, menu at sheet

| Shortcut | Konteksto | Aksyon |
|----------|---------|--------|
| `Escape` | Buong pahina | Isara ang anumang nakabukas na palette, menu, o sheet; burahin ang paghahanap sa outline |
| `⌘K` / `Ctrl+K` | Buong pahina | Buksan ang palette ng listahan ng session |
| `ArrowUp` / `ArrowDown` | Palette ng listahan ng session | Mag-navigate sa mga resultang session |
| `Enter` | Palette ng listahan ng session | Buksan ang napiling (o unang) session |
| `ArrowUp` / `ArrowDown` | Popup ng pagpili ng modelo | Mag-navigate sa listahan ng modelo |
| `Enter` | Popup ng pagpili ng modelo | Piliin ang naka-highlight na modelo |
| `ArrowUp` / `ArrowDown` | Modal ng fork | Mag-navigate sa mga mensahe |
| `Enter` | Modal ng fork | Mag-fork mula sa naka-highlight na mensahe |
| `Tab` | Full-screen na sheet | Ilipat-lipat ang focus sa loob ng sheet |
| `Escape` | Full-screen na sheet | Isara ang sheet |
