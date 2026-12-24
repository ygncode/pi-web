# Mga Keyboard Shortcut

## Pahina ng session (`/session?id=...`)

Ang pagbubukas ng pi-web (`/`) ay dumidiretso sa iyong pinakabagong session, kaya ito ang mga shortcut na ginagamit mo saanman.

### Pag-scroll sa pahina (vim-style)

Gumagana ang mga ito kapag ang focus ay **wala** sa input, textarea, o contenteditable na elemento.

| Shortcut | Aksyon |
|----------|--------|
| `j` | Mag-scroll pababa ng 300px |
| `k` | Mag-scroll pataas ng 300px |
| `g g` | Mag-scroll sa itaas ng pahina |
| `G` (Shift+G) | Mag-scroll sa ibaba ng pahina |
| `I` (Shift+I) | I-focus ang chat composer textarea |
| `Escape` | Alisin ang focus sa aktibong input para gumana ang j/k navigation |

### Sidebar at navigation

| Shortcut | Konteksto | Aksyon |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Page-level | I-toggle ang visibility ng sidebar |
| `⌘K` / `Ctrl+K` | Page-level | Buksan ang session list palette |
| `⌘T` / `Ctrl+T` | Page-level | Bagong session |
| `⌘/` / `Ctrl+/` | Page-level | Ipakita ang modal ng mga keyboard shortcut |
| `⌘,` / `Ctrl+,` | Page-level | Buksan ang settings |
| `⌘⇧L` / `Ctrl+Shift+L` | Page-level | Lumipat sa susunod na tema (Dark → Light → Nord → Dracula → Custom) |
| `⌘⇧N` / `Ctrl+Shift+N` | Page-level | I-toggle ang right sidebar (scratchpad, annotations, artifacts) |

> Ang `⌘K` at `⌘T` ay mga shortcut din ng browser (i-focus ang address bar / bagong tab). Maaaring harangin ng browser ang mga ito maliban kung nasa loob ng text input ang focus.

### Chat composer

| Shortcut | Konteksto | Aksyon |
|----------|---------|--------|
| `Enter` | Chat textarea | Ipadala ang mensahe (ini-steer ang kasalukuyang response kung gumagana pa ang pi) |
| `Shift+Enter` | Chat textarea | Magpasok ng newline |
| `Shift+Tab` | Chat textarea | Lumipat sa susunod na thinking level (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` / `Ctrl+L` | Chat textarea | Buksan ang model selector popup (mag-type para mag-filter, Enter para pumili, babalik ang focus sa textarea) |

### Mga slash-command at @mention popup

| Shortcut | Konteksto | Aksyon |
|----------|---------|--------|
| `/` | Simula ng mensahe | Buksan ang prompt template / skill palette |
| `@` | Kahit saan sa mensahe | Buksan ang file at folder autocomplete |
| `ArrowUp` / `ArrowDown` | Bukas ang popup | Mag-navigate sa listahan |
| `Enter` / `Tab` | Bukas ang popup | Ipasok ang naka-highlight na item |
| `Escape` | Bukas ang popup | Isara ang popup |

### Mga naka-queue na mensahe

Gumagana ang mga ito habang nakikita ang queue panel at walang laman ang chat textarea (o nasa labas ng anumang input ang focus).

| Shortcut | Aksyon |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Lumipat sa pagitan ng mga naka-queue na mensahe |
| `Enter` | Ipadala na ngayon ang naka-highlight na naka-queue na mensahe |
| `E` | I-edit ang naka-highlight na naka-queue na mensahe |
| `Backspace` / `Delete` | Alisin ang naka-highlight na mensahe |
| `Escape` | Umalis sa queue at bumalik sa textarea |

### Mga toggle sa visibility ng entry

| Shortcut | Konteksto | Aksyon |
|----------|---------|--------|
| `t` | Kapag ang focus ay **wala** sa input/textarea | I-toggle ang visibility ng thinking |
| `o` | Kapag ang focus ay **wala** sa input/textarea | I-toggle ang visibility ng tools |
| `p` | Kapag ang focus ay **wala** sa input/textarea | I-toggle ang tool outputs |

### Mga palette, menu at sheet

| Shortcut | Konteksto | Aksyon |
|----------|---------|--------|
| `Escape` | Page-level | Isara ang anumang bukas na palette, menu, o sheet; i-clear ang outline search |
| `⌘K` / `Ctrl+K` | Page-level | Buksan ang session list palette |
| `ArrowUp` / `ArrowDown` | Session list palette | Mag-navigate sa mga resulta ng session |
| `Enter` | Session list palette | Buksan ang napiling (o una) session |
| `ArrowUp` / `ArrowDown` | Model selector popup | Mag-navigate sa listahan ng model |
| `Enter` | Model selector popup | Piliin ang naka-highlight na model |
| `ArrowUp` / `ArrowDown` | Fork modal | Mag-navigate sa mga mensahe |
| `Enter` | Fork modal | Mag-fork mula sa naka-highlight na mensahe |
| `Tab` | Full-screen sheet | Iikot ang focus sa loob ng sheet |
| `Escape` | Full-screen sheet | Isara ang sheet |
