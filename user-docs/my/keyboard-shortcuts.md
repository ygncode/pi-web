# ကီးဘုတ် ဖြတ်လမ်းများ

## Session စာမျက်နှာ (`/session?id=...`)

pi-web (`/`) ကို ဖွင့်လိုက်လျှင် သင်၏ နောက်ဆုံး session သို့ တိုက်ရိုက် ရောက်သွားသောကြောင့် ဤဖြတ်လမ်းများကို နေရာတိုင်းတွင် အသုံးပြုရပါသည်။

### စာမျက်နှာ scroll လုပ်ခြင်း (vim ပုံစံ)

focus သည် input၊ textarea သို့မဟုတ် contenteditable element ထဲတွင် **မရှိ**သည့်အခါ ဤဖြတ်လမ်းများ အလုပ်လုပ်ပါသည်။

| ဖြတ်လမ်း | လုပ်ဆောင်ချက် |
|----------|--------|
| `j` | အောက်သို့ 300px scroll လုပ်ရန် |
| `k` | အပေါ်သို့ 300px scroll လုပ်ရန် |
| `g g` | စာမျက်နှာ ထိပ်ဆုံးသို့ scroll လုပ်ရန် |
| `G` (Shift+G) | စာမျက်နှာ အောက်ဆုံးသို့ scroll လုပ်ရန် |
| `I` (Shift+I) | chat composer textarea ကို focus လုပ်ရန် |
| `Escape` | j/k ဖြင့် လှုပ်ရှားနိုင်ရန် လက်ရှိ input မှ focus ဖယ်ရန် |

### Sidebar နှင့် လမ်းညွှန်ခြင်း

| ဖြတ်လမ်း | အခြေအနေ | လုပ်ဆောင်ချက် |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | စာမျက်နှာအဆင့် | sidebar ကို ဖော်ရန်/ဝှက်ရန် |
| `⌘K` / `Ctrl+K` | စာမျက်နှာအဆင့် | session စာရင်း palette ကို ဖွင့်ရန် |
| `⌘T` / `Ctrl+T` | စာမျက်နှာအဆင့် | session အသစ် |
| `⌘P` / `Ctrl+P` | စာမျက်နှာအဆင့် | project စီမံခန့်ခွဲမှု dialog ကို ဖွင့်/ပိတ်ရန် |
| `⌘/` / `Ctrl+/` | စာမျက်နှာအဆင့် | ကီးဘုတ် ဖြတ်လမ်းများ modal ကို ပြရန် |
| `⌘,` / `Ctrl+,` | စာမျက်နှာအဆင့် | ဆက်တင်များ ဖွင့်ရန် |
| `⌘⇧L` / `Ctrl+Shift+L` | စာမျက်နှာအဆင့် | နောက် theme သို့ ပြောင်းရန် (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → သင့်ကိုယ်ပိုင် theme များ) |
| `⌘⇧N` / `Ctrl+Shift+N` | စာမျက်နှာအဆင့် | ညာဘက် sidebar (scratchpad၊ annotations၊ artifacts) ကို ဖွင့်ရန်/ပိတ်ရန် |

> `⌘K` နှင့် `⌘T` တို့သည် browser ဖြတ်လမ်းများလည်း ဖြစ်ပါသည် (address bar ကို focus လုပ်ခြင်း / tab အသစ်)။ focus သည် text input ထဲတွင် မရှိပါက browser က ၎င်းတို့ကို ကြားဖြတ်ယူနိုင်ပါသည်။

### Chat composer

| ဖြတ်လမ်း | အခြေအနေ | လုပ်ဆောင်ချက် |
|----------|---------|--------|
| `Enter` | Chat textarea | message ပို့ရန် (pi အလုပ်လုပ်နေဆဲဖြစ်ပါက queue ထဲ ထည့်ထားမည်) |
| `Ctrl+Enter` / `⌘Enter` | Chat textarea | ဤ message ဖြင့် လက်ရှိ တုံ့ပြန်မှုကို လမ်းကြောင်းပြောင်းပေးရန် |
| `Shift+Enter` | Chat textarea | စာကြောင်းအသစ် ထည့်ရန် |
| `Shift+Tab` | Chat textarea | နောက် thinking level သို့ ပြောင်းရန် (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` / `Ctrl+L` | Chat textarea | model ရွေးချယ်ရေး popup ကို ဖွင့်ရန် (စာရိုက်၍ စစ်ထုတ်ပါ၊ Enter ဖြင့် ရွေးပါ၊ focus သည် textarea သို့ ပြန်ရောက်မည်) |

### Slash-command နှင့် @mention popup များ

| ဖြတ်လမ်း | အခြေအနေ | လုပ်ဆောင်ချက် |
|----------|---------|--------|
| `/` | message ၏ အစ | prompt template / skill palette ကို ဖွင့်ရန် |
| `@` | message အတွင်း မည်သည့်နေရာမဆို | ဖိုင်နှင့် folder autocomplete ကို ဖွင့်ရန် |
| `ArrowUp` / `ArrowDown` | Popup ပွင့်နေချိန် | စာရင်းအတွင်း ရွှေ့ရန် |
| `Enter` / `Tab` | Popup ပွင့်နေချိန် | highlight လုပ်ထားသော item ကို ထည့်ရန် |
| `Escape` | Popup ပွင့်နေချိန် | popup ကို ပိတ်ရန် |

### Queue ထဲရှိ message များ

queue panel ပေါ်နေပြီး chat textarea ဗလာဖြစ်နေသည့်အခါ (သို့မဟုတ် focus သည် input အားလုံး၏ အပြင်ဘက်တွင် ရှိသည့်အခါ) ဤဖြတ်လမ်းများ အလုပ်လုပ်ပါသည်။

| ဖြတ်လမ်း | လုပ်ဆောင်ချက် |
|----------|--------|
| `ArrowUp` / `ArrowDown` | queue ထဲရှိ message များအကြား ရွှေ့ရန် |
| `Enter` | highlight လုပ်ထားသော queue message ကို ယခုပင် ပို့ရန် |
| `E` | highlight လုပ်ထားသော queue message ကို ပြင်ဆင်ရန် |
| `Backspace` / `Delete` | highlight လုပ်ထားသော message ကို ဖယ်ရှားရန် |
| `Escape` | queue မှ ထွက်ပြီး textarea သို့ ပြန်သွားရန် |

### Entry ဖော်ပြမှု ဖွင့်/ပိတ်ခြင်း

| ဖြတ်လမ်း | အခြေအနေ | လုပ်ဆောင်ချက် |
|----------|---------|--------|
| `t` | focus သည် input/textarea ထဲတွင် **မရှိ**သည့်အခါ | thinking ဖော်ပြမှုကို ဖွင့်ရန်/ပိတ်ရန် |
| `o` | focus သည် input/textarea ထဲတွင် **မရှိ**သည့်အခါ | tools ဖော်ပြမှုကို ဖွင့်ရန်/ပိတ်ရန် |
| `p` | focus သည် input/textarea ထဲတွင် **မရှိ**သည့်အခါ | tool output များကို ဖွင့်ရန်/ပိတ်ရန် |

### Palette၊ menu နှင့် sheet များ

| ဖြတ်လမ်း | အခြေအနေ | လုပ်ဆောင်ချက် |
|----------|---------|--------|
| `Escape` | စာမျက်နှာအဆင့် | ဖွင့်ထားသော palette၊ menu သို့မဟုတ် sheet ကို ပိတ်ရန်၊ outline ရှာဖွေမှုကို ရှင်းရန် |
| `⌘K` / `Ctrl+K` | စာမျက်နှာအဆင့် | session စာရင်း palette ကို ဖွင့်ရန် |
| `ArrowUp` / `ArrowDown` | Session စာရင်း palette | session ရလဒ်များအတွင်း ရွှေ့ရန် |
| `Enter` | Session စာရင်း palette | ရွေးထားသော (သို့မဟုတ် ပထမဆုံး) session ကို ဖွင့်ရန် |
| `ArrowUp` / `ArrowDown` | Model ရွေးချယ်ရေး popup | model စာရင်းအတွင်း ရွှေ့ရန် |
| `Enter` | Model ရွေးချယ်ရေး popup | highlight လုပ်ထားသော model ကို ရွေးရန် |
| `ArrowUp` / `ArrowDown` | Fork modal | message များအတွင်း ရွှေ့ရန် |
| `Enter` | Fork modal | highlight လုပ်ထားသော message မှ fork လုပ်ရန် |
| `Tab` | မျက်နှာပြင်အပြည့် sheet | sheet အတွင်း focus ကို လှည့်ပတ်ရွှေ့ရန် |
| `Escape` | မျက်နှာပြင်အပြည့် sheet | sheet ကို ပိတ်ရန် |
