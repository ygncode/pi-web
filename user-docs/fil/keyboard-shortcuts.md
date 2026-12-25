# Mga Keyboard Shortcut

## Pahina ng Session (`/session?id=...`)

Kapag binuksan ang pi-web (`/`), direkta itong pupunta sa pinakabago mong session, kaya magagamit mo ang mga shortcut na ito saanman.

### Pag-scroll sa pahina (estilong vim)

Gumagana ang mga ito kapag **wala** sa input, textarea, o contenteditable element ang focus.

| Shortcut | Aksyon |
|----------|--------|
| `j` | Mag-scroll pababa nang 300px |
| `k` | Mag-scroll pataas nang 300px |
| `g g` | Mag-scroll sa pinakataas ng pahina |
| `G` (Shift+G) | Mag-scroll sa pinakailalim ng pahina |
| `I` (Shift+I) | Ilipat ang focus sa textarea ng chat composer |
| `Escape` | Alisin ang focus sa aktibong input para gumana ang j/k navigation |

### Sidebar at navigation

| Shortcut | Konteksto | Aksyon |
|---------|---------|--------|
| `⌘B` / `Ctrl+B` | Antas ng pahina | Ipakita o itago ang sidebar |
| `⌘K` / `Ctrl+K` | Antas ng pahina | Buksan ang palette ng listahan ng session |
| `⌘T` / `Ctrl+T` | Antas ng pahina | Bagong session |
| `⌘P` / `Ctrl+P` | Antas ng pahina | Buksan o isara ang dialog ng pamamahala ng mga proyekto |
| `⌘/` / `Ctrl+/` | Antas ng pahina | Ipakita ang modal ng mga keyboard shortcut |
| `⌘,` / `Ctrl+,` | Antas ng pahina | Buksan ang mga setting |
| `⌘⇧L` / `Ctrl+Shift+L` | Antas ng pahina | Lumipat sa susunod na tema (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → sarili mong mga tema) |
| `⌘⇧N` / `Ctrl+Shift+N` | Antas ng pahina | Ipakita o itago ang kanang sidebar (scratchpad, mga anotasyon, artifact) |

> Shortcut din sa browser ang `⌘K` at `⌘T` (pag-focus sa address bar / bagong tab). Maaaring saluhin ng browser ang mga ito maliban kung nasa loob ng text input ang focus.

### Chat composer

| Shortcut | Konteksto | Aksyon |
|---------|---------|--------|
| `Enter` | Chat textarea | Isumite ang mensahe (ilalagay ito sa pila kung gumagana pa si pi) |
| `Ctrl+Enter` / `⌘Enter` | Chat textarea | Gabayan ang kasalukuyang tugon gamit ang mensaheng ito |
| `Shift+Enter` | Chat textarea | Maglagay ng bagong linya |
| `Shift+Tab` | Chat textarea | Lumipat sa susunod na antas ng pag-iisip (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` | Chat textarea | Buksan ang popup ng pagpili ng modelo (mag-type para mag-filter, Enter para pumili, babalik ang focus sa textarea) |
| `Ctrl+L` | Chat textarea | Buksan ang context popover na napili ang **Compact context**. Pindutin ang `Enter` para i-compact, o `Escape` para bumalik sa textarea |

> `Ctrl` pa rin ang `Ctrl+L` sa macOS; mananatiling para sa address bar ng browser ang `⌘L`. Bago dumating ang compaction, pangalawang shortcut para sa pagpili ng modelo ang `Ctrl+L`.

### Mga popup ng slash command at @mention

| Shortcut | Konteksto | Aksyon |
|---------|---------|--------|
| `/` | Simula ng mensahe | Buksan ang palette ng prompt template / skill. Kino-compact ng `/compact` ang context; sinasabi ng kasunod na teksto kay pi kung ano ang dapat panatilihin sa buod |
| `@` | Kahit saan sa mensahe | Buksan ang autocomplete ng mga file at folder |
| `ArrowUp` / `ArrowDown` | Bukas ang popup | Mag-navigate sa listahan |
| `Enter` / `Tab` | Bukas ang popup | Ipasok ang naka-highlight na item |
| `Escape` | Bukas ang popup | Isara ang popup |

### Mga nakapilang mensahe

Gumagana ang mga ito habang ipinapakita ang panel ng pila at walang laman ang chat textarea (o nasa labas ng anumang input ang focus).

| Shortcut | Aksyon |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Lumipat sa pagitan ng mga nakapilang mensahe |
| `Enter` | Ipadala agad ang naka-highlight na nakapilang mensahe |
| `E` | I-edit ang naka-highlight na nakapilang mensahe |
| `Backspace` / `Delete` | Alisin ang naka-highlight na mensahe |
| `Escape` | Umalis sa pila at bumalik sa textarea |

### Mga toggle ng visibility ng entry

| Shortcut | Konteksto | Aksyon |
|---------|---------|--------|
| `t` | Kapag **wala** sa input/textarea ang focus | Ipakita o itago ang pag-iisip |
| `o` | Kapag **wala** sa input/textarea ang focus | Ipakita o itago ang mga tool |
| `p` | Kapag **wala** sa input/textarea ang focus | Ipakita o itago ang mga output ng tool |

### Mga palette, menu at sheet

| Shortcut | Konteksto | Aksyon |
|---------|---------|--------|
| `Escape` | Antas ng pahina | Isara ang anumang bukas na palette, menu, o sheet; burahin ang paghahanap sa outline |
| `⌘K` / `Ctrl+K` | Antas ng pahina | Buksan ang palette ng listahan ng session |
| `ArrowUp` / `ArrowDown` | Palette ng listahan ng session | Mag-navigate sa mga resulta ng session |
| `Enter` | Palette ng listahan ng session | Buksan ang napili (o unang) session |
| `ArrowUp` / `ArrowDown` | Popup ng pagpili ng modelo | Mag-navigate sa listahan ng mga modelo |
| `Enter` | Popup ng pagpili ng modelo | Piliin ang naka-highlight na modelo |
| `ArrowUp` / `ArrowDown` | Modal ng fork | Mag-navigate sa mga mensahe |
| `Enter` | Modal ng fork | Mag-fork mula sa naka-highlight na mensahe |
| `Tab` | Full-screen sheet | Ilipat ang focus sa loob ng sheet |
| `Escape` | Full-screen sheet | Isara ang sheet |
