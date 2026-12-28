# ឱ្យ pi គ្រប់គ្រង pi-web

pi អាចប្រើ pi-web ជំនួសអ្នកបាន។ ក្នុងវគ្គណាមួយក៏បាន គ្រាន់តែប្រាប់ពីអ្វីដែលអ្នកចង់បាន៖

- "បើកវគ្គមួយក្នុង ~/blog ហើយប្រាប់វាឱ្យព្រាងអត្ថបទសម្រាប់សប្តាហ៍នេះ។"
- "បន្ថែមកាលវិភាគមួយនៅម៉ោង 2 ព្រឹក ម៉ោងសិង្ហបុរី ដើម្បីពិនិត្យការបម្រុងទុក។"
- "ប្តូរឈ្មោះវគ្គនេះទៅជា inbox triage។"
- "តើមានអ្វីកំពុងដំណើរការលើម៉ាស៊ីនទាំងអស់របស់ខ្ញុំ?"
- "សរសេរវាចូលក្នុងកំណត់ចំណាំ។"

វាដំណើរការតាមរយៈ skill មួយដែលភ្ជាប់មកជាមួយ[កញ្ចប់ pi](install.md)។ បើ pi មិននឹកដល់វាដោយខ្លួនឯងទេ សូមចាប់ផ្តើមសាររបស់អ្នកដោយ `/skill:pi-web`។

## ឧបករណ៍បន្ទាត់ពាក្យបញ្ជា

skill នេះប្រើ `pi-web-ctl` ហើយស្គ្រីបរបស់អ្នកក៏អាចប្រើវាបានដែរ។ វាត្រូវការ Python 3 និង pi-web ដែលកំពុងដំណើរការ។ វាស្ថិតនៅក្នុង `~/.pi/agent/bin` ដែល pi ស្គាល់ ប៉ុន្តែ terminal របស់អ្នកអាចមិនស្គាល់ទេ។ បន្ថែមថតនេះសម្រាប់ terminal បច្ចុប្បន្ន ឬដាក់បន្ទាត់នេះក្នុង `~/.bashrc` ឬ `~/.zshrc`៖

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

អ្នកអាចហៅវគ្គមួយតាមចំណងជើង ឬផ្នែកមួយនៃចំណងជើង តាម ID ឬតួអក្សរដំបូងៗនៃ ID ឬហៅថា `current` ពីខាងក្នុង pi។ បើមានវគ្គច្រើនត្រូវគ្នា អ្នកនឹងទទួលបានបញ្ជីមួយដើម្បីជ្រើសរើស។

របៀបដែលវគ្គធ្វើការជាមួយគ្នា និងរបៀបដែលវគ្គមួយគ្រប់គ្រងវគ្គផ្សេង មានទំព័រដាច់ដោយឡែក៖ [វគ្គមួយគ្រប់គ្រងវគ្គផ្សេង](manage-sessions.md)។

`--wait` រង់ចាំចម្លើយ ហើយបង្ហាញវា។ `--queue` ផ្ញើសារនៅពេលការដំណើរការបច្ចុប្បន្នបានចប់។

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

### ម៉ាស៊ីនផ្សេង

បន្ថែម `--machine NAME` ដើម្បីរត់ពាក្យបញ្ជាលើ[ម៉ាស៊ីនផ្សេងរបស់អ្នក](machines.md)ណាមួយ។ `--machine all` ប្រើបានជាមួយ `session list` និង `project list`។

```bash
pi-web-ctl machine list
pi-web-ctl session list --machine homelab
pi-web-ctl project list --machine all
```

## អ្វីដែលវាសួរមុនពេលធ្វើ

ការលុបវគ្គ គម្រោង ឬស្បែក ការដកម៉ាស៊ីនចេញ និងការអាប់ដេត ឬចាប់ផ្តើម pi-web ឡើងវិញ ត្រូវការ `--yes`។ ការលុបកាលវិភាគ ឬមតិយោបល់មិនត្រូវការទេ។ skill ប្រាប់ pi ឱ្យប្រើវាតែបន្ទាប់ពីអ្នកបានយល់ព្រមលើសកម្មភាពនោះឯងប៉ុណ្ណោះ។

pi នៅតែអាចធ្វើអ្វីៗដែលឧបករណ៍របស់វាអនុញ្ញាត។ `--yes` ការពារពីកំហុសឆ្គង មិនមែនពីនរណាម្នាក់ដែលអាចចូលប្រើកុំព្យូទ័ររបស់អ្នកទេ។

## Endpoint ផ្សេងទៀត

`pi-web-ctl api` ហៅ HTTP API ដោយផ្ទាល់ ដោយប្រើថូខឹនរបស់អ្នក៖

```bash
pi-web-ctl api GET /api/version
```

[បញ្ជី endpoint](https://github.com/ygncode/pi-web/blob/main/docs/architecture/backend.md#http-handler-map) ជាផ្នែកមួយនៃឯកសារសម្រាប់អ្នកអភិវឌ្ឍន៍។ វាអាចផ្លាស់ប្តូររវាងកំណែផ្សេងៗ។
