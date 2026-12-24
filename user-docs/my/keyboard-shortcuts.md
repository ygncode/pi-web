# ကီးဘုတ်ဖြတ်လမ်းများ

## Session စာမျက်နှာ (`/session?id=...`)

pi-web (`/`) ကို ဖွင့်လိုက်ပါက သင်၏ နောက်ဆုံးသုံးထားသော session သို့ တိုက်ရိုက်ရောက်သွားမည်ဖြစ်သောကြောင့် ဤဖြတ်လမ်းများကို နေရာတိုင်းတွင် အသုံးပြုနိုင်ပါသည်။

### စာမျက်နှာ scroll လုပ်ခြင်း (vim ပုံစံ)

focus သည် input, textarea သို့မဟုတ် contenteditable element အတွင်းတွင် **မရှိ**သည့်အခါ ဤဖြတ်လမ်းများ အလုပ်လုပ်ပါသည်။

| ဖြတ်လမ်း | လုပ်ဆောင်ချက် |
|----------|--------|
| `j` | အောက်သို့ 300px scroll လုပ်ရန် |
| `k` | အပေါ်သို့ 300px scroll လုပ်ရန် |
| `g g` | စာမျက်နှာ ထိပ်ဆုံးသို့ scroll လုပ်ရန် |
| `G` (Shift+G) | စာမျက်နှာ အောက်ဆုံးသို့ scroll လုပ်ရန် |
| `I` (Shift+I) | chat composer textarea ကို focus လုပ်ရန် |
| `Escape` | j/k ဖြင့် သွားလာနိုင်ရန် လက်ရှိ input မှ focus ကို ဖယ်ရှားရန် |

### Sidebar နှင့် သွားလာခြင်း

| ဖြတ်လမ်း | အခြေအနေ | လုပ်ဆောင်ချက် |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | စာမျက်နှာအဆင့် | sidebar ကို ပြရန်/ဖျောက်ရန် |
| `⌘K` / `Ctrl+K` | စာမျက်နှာအဆင့် | session စာရင်း palette ကို ဖွင့်ရန် |
| `⌘T` / `Ctrl+T` | စာမျက်နှာအဆင့် | session အသစ် |
| `⌘/` / `Ctrl+/` | စာမျက်နှာအဆင့် | ကီးဘုတ်ဖြတ်လမ်းများ modal ကို ပြရန် |
| `⌘,` / `Ctrl+,` | စာမျက်နှာအဆင့် | ဆက်တင်များကို ဖွင့်ရန် |
| `⌘⇧L` / `Ctrl+Shift+L` | စာမျက်နှာအဆင့် | နောက် theme သို့ ပြောင်းရန် (Dark → Light → Nord → Dracula → Custom → သင်၏ကိုယ်ပိုင် theme များ) |
| `⌘⇧N` / `Ctrl+Shift+N` | စာမျက်နှာအဆင့် | ညာဘက် sidebar (scratchpad, annotations, artifacts) ကို ဖွင့်ရန်/ပိတ်ရန် |

> `⌘K` နှင့် `⌘T` တို့သည် browser ဖြတ်လမ်းများလည်း ဖြစ်ပါသည် (address bar ကို focus လုပ်ခြင်း / tab အသစ်)။ focus သည် text input အတွင်း မရှိပါက browser က ၎င်းတို့ကို ကြားဖြတ်ယူနိုင်ပါသည်။

### Chat composer

| ဖြတ်လမ်း | အခြေအနေ | လုပ်ဆောင်ချက် |
|----------|---------|--------|
| `Enter` | Chat textarea | စာပို့ရန် (pi အလုပ်လုပ်နေဆဲဖြစ်ပါက လက်ရှိ response ကို လမ်းကြောင်းပြောင်းပေးသည်) |
| `Shift+Enter` | Chat textarea | စာကြောင်းအသစ် ထည့်ရန် |
| `Shift+Tab` | Chat textarea | နောက် thinking level သို့ ပြောင်းရန် (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` / `Ctrl+L` | Chat textarea | model ရွေးချယ်ရေး popup ကို ဖွင့်ရန် (စစ်ထုတ်ရန် စာရိုက်ပါ၊ ရွေးရန် Enter နှိပ်ပါ၊ focus သည် textarea သို့ ပြန်ရောက်မည်) |

### Slash-command နှင့် @mention popup များ

| ဖြတ်လမ်း | အခြေအနေ | လုပ်ဆောင်ချက် |
|----------|---------|--------|
| `/` | စာ၏ အစ | prompt template / skill palette ကို ဖွင့်ရန် |
| `@` | စာအတွင်း မည်သည့်နေရာမဆို | file နှင့် folder autocomplete ကို ဖွင့်ရန် |
| `ArrowUp` / `ArrowDown` | Popup ဖွင့်ထားစဉ် | စာရင်းအတွင်း ရွှေ့ရန် |
| `Enter` / `Tab` | Popup ဖွင့်ထားစဉ် | highlight ပြထားသော item ကို ထည့်ရန် |
| `Escape` | Popup ဖွင့်ထားစဉ် | popup ကို ပိတ်ရန် |

### တန်းစီထားသော စာများ

queue panel ပေါ်နေပြီး chat textarea ဗလာဖြစ်နေစဉ် (သို့မဟုတ် focus သည် မည်သည့် input အတွင်းမှ မရှိစဉ်) ဤဖြတ်လမ်းများ အလုပ်လုပ်ပါသည်။

| ဖြတ်လမ်း | လုပ်ဆောင်ချက် |
|----------|--------|
| `ArrowUp` / `ArrowDown` | တန်းစီထားသော စာများကြား ရွှေ့ရန် |
| `Enter` | highlight ပြထားသော တန်းစီစာကို ယခုပို့ရန် |
| `E` | highlight ပြထားသော တန်းစီစာကို ပြင်ရန် |
| `Backspace` / `Delete` | highlight ပြထားသော စာကို ဖယ်ရှားရန် |
| `Escape` | queue မှ ထွက်ပြီး textarea သို့ ပြန်ရန် |

### Entry များ ပြ/ဖျောက် ခလုတ်များ

| ဖြတ်လမ်း | အခြေအနေ | လုပ်ဆောင်ချက် |
|----------|---------|--------|
| `t` | focus သည် input/textarea အတွင်း **မရှိ**သည့်အခါ | thinking ကို ပြရန်/ဖျောက်ရန် |
| `o` | focus သည် input/textarea အတွင်း **မရှိ**သည့်အခါ | tools များကို ပြရန်/ဖျောက်ရန် |
| `p` | focus သည် input/textarea အတွင်း **မရှိ**သည့်အခါ | tool output များကို ပြရန်/ဖျောက်ရန် |

### Palette, menu နှင့် sheet များ

| ဖြတ်လမ်း | အခြေအနေ | လုပ်ဆောင်ချက် |
|----------|---------|--------|
| `Escape` | စာမျက်နှာအဆင့် | ဖွင့်ထားသော palette, menu သို့မဟုတ် sheet ကို ပိတ်ရန်၊ outline ရှာဖွေမှုကို ရှင်းရန် |
| `⌘K` / `Ctrl+K` | စာမျက်နှာအဆင့် | session စာရင်း palette ကို ဖွင့်ရန် |
| `ArrowUp` / `ArrowDown` | Session စာရင်း palette | session ရလဒ်များအတွင်း ရွှေ့ရန် |
| `Enter` | Session စာရင်း palette | ရွေးထားသော (သို့မဟုတ် ပထမဆုံး) session ကို ဖွင့်ရန် |
| `ArrowUp` / `ArrowDown` | Model ရွေးချယ်ရေး popup | model စာရင်းအတွင်း ရွှေ့ရန် |
| `Enter` | Model ရွေးချယ်ရေး popup | highlight ပြထားသော model ကို ရွေးရန် |
| `ArrowUp` / `ArrowDown` | Fork modal | စာများကြား ရွှေ့ရန် |
| `Enter` | Fork modal | highlight ပြထားသော စာမှ fork လုပ်ရန် |
| `Tab` | မျက်နှာပြင်အပြည့် sheet | sheet အတွင်း focus ကို လှည့်ပတ်ရွှေ့ရန် |
| `Escape` | မျက်နှာပြင်အပြည့် sheet | sheet ကို ပိတ်ရန် |
