# ឱ្យ pi បញ្ជា pi-web

pi អាចប្រើ pi-web ជំនួសអ្នកបាន។ ក្នុងវគ្គណាក៏បាន គ្រាន់តែប្រាប់អ្វីដែលអ្នកចង់បាន៖

- "បើកវគ្គថ្មីមួយក្នុង ~/blog ហើយឱ្យវាព្រាងអត្ថបទសម្រាប់សប្តាហ៍នេះ។"
- "បន្ថែមកាលវិភាគមួយនៅម៉ោង 2 យប់ ម៉ោងសិង្ហបុរី ដើម្បីពិនិត្យការបម្រុងទុក។"
- "ប្តូរឈ្មោះវគ្គនេះទៅជា ការតម្រៀបប្រអប់សំបុត្រ។"
- "មានអ្វីកំពុងដំណើរការលើម៉ាស៊ីនទាំងអស់របស់ខ្ញុំ?"
- "ម៉ាស៊ីនរបស់ខ្ញុំរវល់កម្រិតណា?"
- "សរសេរចំណុចនេះក្នុងកំណត់ចំណាំ។"

ការងារនេះដំណើរការតាមរយៈ skill មួយដែលភ្ជាប់មកជាមួយ[កញ្ចប់ pi](install.md)។ បើ pi មិននឹកឃើញប្រើវាដោយខ្លួនឯងទេ សូមចាប់ផ្តើមសាររបស់អ្នកដោយ `/skill:pi-web`។

## ឧបករណ៍បន្ទាត់ពាក្យបញ្ជា

skill នេះប្រើ `pi-web-ctl` ហើយស្គ្រីបផ្ទាល់ខ្លួនរបស់អ្នកក៏អាចប្រើវាបានដែរ។ វាត្រូវការ Python 3 និង pi-web ដែលកំពុងដំណើរការ។ វាស្ថិតក្នុង `~/.pi/agent/bin` ដែល pi ស្គាល់ ប៉ុន្តែ terminal របស់អ្នកប្រហែលជាមិនស្គាល់ទេ។ សូមបន្ថែមថតនេះសម្រាប់ terminal នេះ ឬដាក់បន្ទាត់នេះក្នុង `~/.bashrc` ឬ `~/.zshrc`៖

```bash
export PATH="$HOME/.pi/agent/bin:$PATH"
```

បន្ទាប់មក៖

```bash
pi-web-ctl --help
pi-web-ctl session --help
pi-web-ctl session send --help
```

លទ្ធផលគឺជា JSON លើកលែងតែកន្លែងដែលជំនួយបញ្ជាក់ផ្សេងពីនេះ។

### វគ្គ

```bash
pi-web-ctl session list --limit 5
pi-web-ctl session new --project ~/code/blog --message "Draft this week's post"
pi-web-ctl session send "blog post" --message "Make it shorter" --wait
pi-web-ctl session read "blog post" --last 4
```

អ្នកអាចបញ្ជាក់វគ្គមួយតាមចំណងជើងរបស់វា ឬផ្នែកណាមួយនៃចំណងជើង តាម ID ឬតួអក្សរដំបូងៗនៃ ID ឬដោយប្រើ `current` ពីក្នុង pi។ បើមានវគ្គច្រើនត្រូវគ្នា អ្នកនឹងទទួលបានបញ្ជីមួយសម្រាប់ជ្រើសរើស។

របៀបដែលវគ្គធ្វើការជាមួយគ្នា និងរបៀបដែលវគ្គមួយគ្រប់គ្រងវគ្គផ្សេង មានទំព័រដោយឡែក៖ [វគ្គមួយគ្រប់គ្រងវគ្គផ្សេង](manage-sessions.md)។

`--wait` រង់ចាំចម្លើយ រួចបង្ហាញវា។ `--queue` ផ្ញើសារនៅពេលការដំណើរការបច្ចុប្បន្នបានបញ្ចប់។

### កាលវិភាគ

```bash
pi-web-ctl schedule create --name "Morning brief" --daily --hour 7 --timezone Europe/Berlin \
  --project ~/assistant --instructions "Read tasks.md and tell me what matters today."
pi-web-ctl schedule run "Morning brief"
pi-web-ctl schedule runs "Morning brief"
```

### ការកំណត់ ស្បែក និងកំណត់ចំណាំ

```bash
pi-web-ctl settings get
pi-web-ctl settings set theme nord
pi-web-ctl theme add forest --file forest.css --use
pi-web-ctl notes append --text "Ask Sam about the logo"
```

### ម៉ាស៊ីនផ្សេងទៀត

បន្ថែម `--machine NAME` ដើម្បីដំណើរការពាក្យបញ្ជាលើ[ម៉ាស៊ីនផ្សេងទៀតរបស់អ្នក](machines.md)ណាមួយ។ `--machine all` ប្រើបានជាមួយ `session list` និង `project list`។

```bash
pi-web-ctl machine list
pi-web-ctl session list --machine homelab
pi-web-ctl project list --machine all
pi-web-ctl machine usage all
```

`machine usage` បង្ហាញ CPU អង្គចងចាំ និងទំហំថាសដែលនៅទំនេរ។ សូមដាក់ឈ្មោះម៉ាស៊ីន ឬ `all` ឱ្យវា។ បើគ្មានឈ្មោះទេ វាបង្ហាញកុំព្យូទ័រនេះ។

## អ្វីដែលវាសួរមុនពេលធ្វើ

ការលុបវគ្គ គម្រោង ឬស្បែក ការដកម៉ាស៊ីនចេញពីបញ្ជី និងការធ្វើបច្ចុប្បន្នភាព ឬចាប់ផ្តើម pi-web ឡើងវិញ ត្រូវតែមាន `--yes`។ ការលុបកាលវិភាគ ឬមតិយោបល់ មិនត្រូវការវាទេ។ ពេលប្រើ `--machine` ការធ្វើបច្ចុប្បន្នភាពនឹងត្រូវបដិសេធ ដរាបណានៅមានវគ្គកំពុងដំណើរការ ឬ terminal កំពុងបើកនៅលើម៉ាស៊ីននោះ។ វាបង្ហាញបញ្ជីវគ្គ និង terminal ទាំងនោះ ហើយអ្នកយល់ព្រមចំពោះប្រភេទនីមួយៗដោយប្រើ `--stop-sessions` និង `--end-terminals`។ skill នេះប្រាប់ pi ឱ្យប្រើវាបានតែក្រោយពេលអ្នកបានយល់ព្រមចំពោះសកម្មភាពនោះពិតប្រាកដប៉ុណ្ណោះ។

pi នៅតែអាចធ្វើអ្វីៗទាំងអស់ដែលឧបករណ៍របស់វាអនុញ្ញាត។ `--yes` ការពារពីកំហុស មិនមែនការពារពីអ្នកដែលអាចចូលប្រើកុំព្យូទ័ររបស់អ្នកទេ។

## endpoint ផ្សេងទៀត

`pi-web-ctl api` ហៅ HTTP API ដោយផ្ទាល់ ដោយប្រើថូខឹនរបស់អ្នក៖

```bash
pi-web-ctl api GET /api/version
```

[បញ្ជី endpoint](https://github.com/ygncode/pi-web/blob/main/docs/architecture/backend.md#http-handler-map) គឺជាផ្នែកមួយនៃឯកសារសម្រាប់អ្នកអភិវឌ្ឍន៍។ វាអាចផ្លាស់ប្តូរពីកំណែមួយទៅកំណែមួយ។
