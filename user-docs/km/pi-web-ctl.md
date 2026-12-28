# ឱ្យ pi គ្រប់គ្រង pi-web

pi អាចប្រើ pi-web ជំនួសអ្នកបាន។ ក្នុងវគ្គណាក៏បាន គ្រាន់តែប្រាប់ថាអ្នកចង់បានអ្វី៖

- "ចាប់ផ្តើមវគ្គមួយក្នុង ~/blog ហើយឱ្យវាសរសេរព្រាងអត្ថបទសប្តាហ៍នេះ។"
- "បន្ថែមកាលវិភាគនៅម៉ោង 2 ភ្លឺ ម៉ោងសិង្ហបុរី ដើម្បីពិនិត្យការបម្រុងទុក។"
- "ប្តូរឈ្មោះវគ្គនេះទៅជា inbox triage។"
- "មានអ្វីកំពុងដំណើរការលើម៉ាស៊ីនទាំងអស់របស់ខ្ញុំ?"
- "សរសេររឿងនេះក្នុងកំណត់ចំណាំ។"

វាដំណើរការតាមរយៈ skill មួយដែលភ្ជាប់មកជាមួយ[កញ្ចប់ pi](install.md)។ បើ pi មិននឹកឃើញប្រើវាដោយខ្លួនឯងទេ សូមចាប់ផ្តើមសាររបស់អ្នកដោយ `/skill:pi-web`។

## ឧបករណ៍បន្ទាត់ពាក្យបញ្ជា

skill នេះប្រើ `pi-web-ctl` ហើយស្គ្រីបផ្ទាល់ខ្លួនរបស់អ្នកក៏ប្រើវាបានដែរ។ វាត្រូវការ Python 3 និង pi-web ដែលកំពុងដំណើរការ។ វានៅក្នុង `~/.pi/agent/bin` ដែល pi ស្គាល់ ប៉ុន្តែ terminal របស់អ្នកប្រហែលជាមិនស្គាល់ទេ។ សូមបន្ថែមថតនេះសម្រាប់ terminal នេះ ឬដាក់បន្ទាត់នេះក្នុង `~/.bashrc` ឬ `~/.zshrc`៖

```bash
export PATH="$HOME/.pi/agent/bin:$PATH"
```

បន្ទាប់មក៖

```bash
pi-web-ctl --help
pi-web-ctl session --help
pi-web-ctl session send --help
```

លទ្ធផលចេញជា JSON លើកលែងតែកន្លែងដែលជំនួយ (help) ប្រាប់ផ្សេង។

### វគ្គ

```bash
pi-web-ctl session list --limit 5
pi-web-ctl session new --project ~/code/blog --message "Draft this week's post"
pi-web-ctl session send "blog post" --message "Make it shorter" --wait
pi-web-ctl session read "blog post" --last 4
```

អ្នកអាចបញ្ជាក់វគ្គណាមួយតាមចំណងជើង ឬផ្នែកណាមួយនៃចំណងជើង តាម ID ឬតួអក្សរដំបូងៗនៃ ID ឬសរសេរ `current` ពេលនៅក្នុង pi។ បើមានវគ្គច្រើនត្រូវគ្នា អ្នកនឹងទទួលបានបញ្ជីមួយដើម្បីជ្រើសរើស។

របៀបដែលវគ្គធ្វើការជាមួយគ្នា និងរបៀបដែលវគ្គមួយគ្រប់គ្រងវគ្គផ្សេង មានទំព័រដាច់ដោយឡែក៖ [វគ្គមួយគ្រប់គ្រងវគ្គផ្សេង](manage-sessions.md)។

`--wait` រង់ចាំចម្លើយ ហើយបង្ហាញវា។ `--queue` ផ្ញើសារនៅពេលដំណើរការបច្ចុប្បន្នបានបញ្ចប់។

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

បន្ថែម `--machine NAME` ដើម្បីដំណើរការពាក្យបញ្ជាលើម៉ាស៊ីនណាមួយក្នុងចំណោម[ម៉ាស៊ីនផ្សេងទៀតរបស់អ្នក](machines.md)។ `--machine all` ប្រើបានជាមួយ `session list` និង `project list`។

```bash
pi-web-ctl machine list
pi-web-ctl session list --machine homelab
pi-web-ctl project list --machine all
```

## អ្វីដែលវាសួរមុនពេលធ្វើ

ការលុបវគ្គ គម្រោង ឬស្បែក ការដកម៉ាស៊ីនចេញពីបញ្ជី និងការអាប់ដេត ឬចាប់ផ្តើម pi-web ឡើងវិញ ត្រូវការ `--yes`។ ការលុបកាលវិភាគ ឬមតិយោបល់ មិនត្រូវការទេ។ skill ប្រាប់ pi ឱ្យប្រើវាតែបន្ទាប់ពីអ្នកបានយល់ព្រមចំពោះសកម្មភាពនោះពិតប្រាកដប៉ុណ្ណោះ។

pi នៅតែអាចធ្វើអ្វីក៏បានដែលឧបករណ៍របស់វាអនុញ្ញាត។ `--yes` ការពារពីកំហុស មិនមែនការពារពីអ្នកដែលចូលប្រើកុំព្យូទ័ររបស់អ្នកបានទេ។

## endpoint ផ្សេងទៀត

`pi-web-ctl api` ហៅ HTTP API ដោយផ្ទាល់ ដោយប្រើថូខឹនរបស់អ្នក៖

```bash
pi-web-ctl api GET /api/version
```

[បញ្ជី endpoint](https://github.com/ygncode/pi-web/blob/main/docs/architecture/backend.md#http-handler-map) គឺជាផ្នែកមួយនៃឯកសារសម្រាប់អ្នកអភិវឌ្ឍន៍។ វាអាចផ្លាស់ប្តូរពីកំណែមួយទៅកំណែមួយ។
