# ឱ្យ AI ជួសជុលការដំឡើងរបស់អ្នក

ប្រសិនបើ pi-web មិនដំណើរការ pi ឬភ្នាក់ងារសរសេរកូដផ្សេងទៀតនៅលើកុំព្យូទ័រនោះ ជារឿយៗអាចរកឃើញមូលហេតុបាន។ ផ្ញើសារនេះទៅវា៖

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

វាត្រូវតែជាភ្នាក់ងារដែលអាចដំណើរការពាក្យបញ្ជានៅលើកុំព្យូទ័រនោះ ដូចជា pi ផ្ទាល់។ គេហទំព័រជជែកធម្មតាអាចត្រឹមតែទស្សន៍ទាយប៉ុណ្ណោះ។

## កំណត់ចំណាំសម្រាប់ភ្នាក់ងារ

អ្នកប្រើបានដំឡើង pi-web ដោយប្រើ `pi install npm:@ygncode/pi-web@beta`។ ពាក្យបញ្ជានេះដំណើរការ [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh) ឬ [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1) នៅលើ Windows ប៉ុន្តែ **មិនដំណើរការជាមួយ npm 12 ទេ** សូមមើលខាងក្រោម។ ប្រាប់អ្នកប្រើថាមានបញ្ហាអ្វី និងអ្នកចង់ធ្វើអ្វីដើម្បីដោះស្រាយ ហើយរង់ចាំការយល់ព្រមពីគាត់ មុននឹងអ្នកផ្លាស់ប្តូរអ្វីមួយ។ ហាមបង្ហាញតម្លៃរបស់ `PI_WEB_TOKEN` ឬអថេរផ្សេងទៀតក្នុងឯកសារ environment ជាដាច់ខាត។

**អ្វីដែលការដំឡើងដែលដំណើរការល្អត្រូវមាន**

- កម្មវិធី៖ `~/.pi/agent/bin/pi-web` ឬ `/usr/local/bin/pi-web` ប្រសិនបើស្គ្រីបដំឡើងបានដាក់វានៅទីនោះមុនខែមករា ឆ្នាំ 2027។ `pi-web -version` បង្ហាញកំណែរបស់វា។
- ឯកសារស្ថានភាពនៅពេលវាកំពុងដំណើរការ៖ `~/.pi/agent/pi-web/pi-web-state.json` ដែលមាន port, process ID និងអាសយដ្ឋាន Tailscale។
- ការឆ្លើយតបនៅ `http://127.0.0.1:31415`។ HTTP 401 គឺមិនមែនជាបញ្ហាទេ៖ វាមានន័យថាថូខឹនត្រូវបានកំណត់ហើយ។ HTTP 403 ដែលមាន "runs without a token" នៅលើអាសយដ្ឋាន Tailscale មានន័យថាខ្វះ `PI_WEB_TOKEN`។
- ថត `~/.pi/agent/sessions`។ ចាប់ពី beta.60 ឡើងទៅ pi-web បង្កើតថតនេះ ប្រសិនបើវាមិនទាន់មាន។ កំណែចាស់ជាងនេះបិទដោយមានកំហុស រហូតដល់ pi បានបង្កើតថតនោះ។ ប្រសិនបើ `PI_CODING_AGENT_DIR` ត្រូវបានកំណត់ ថតនោះត្រូវតែមានស្រាប់៖ pi-web មិនបង្កើតវាទេ ហើយបិទដោយមានកំហុសដែលបញ្ជាក់ឈ្មោះថតនោះ។
- ឯកសារ environment `~/.config/pi-web/env` ដែលមាន `PI_WEB_TOKEN` និង `PATH` ដែលរួមបញ្ចូល `pi`។

**ជាមួយ npm 12 កម្មវិធីបាត់ ឬជាកំណែចាស់**

ពិនិត្យ `npm -v`។ npm 12 មិនដំណើរការកម្មវិធីដំឡើងរបស់ package ទេ រហូតដល់អ្នកប្រើអនុញ្ញាត ទោះបីជា pi ប្រាប់ថា "Installed" ក៏ដោយ។ សុំឱ្យអ្នកប្រើវាយ `/pi-web install` ក្នុង pi នៅក្នុង terminal។ ពាក្យបញ្ជានេះប្រើបានចាប់ពី beta.49 ឡើងទៅ មិនធ្វើអ្វីទេនៅក្នុងវគ្គលើ browser ហើយសួរមុននឹងជំនួសកម្មវិធីចាស់ជាង។

ចំពោះ package កំណែ beta.48 ឬចាស់ជាងនេះ ពាក្យបញ្ជាខាងក្រោមអនុញ្ញាតកំណែនោះ ហើយដំណើរការកម្មវិធីដំឡើងរបស់វា៖

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

ពាក្យបញ្ជាទាំងនេះចាប់ផ្តើម pi-web ឡើងវិញ ប្រសិនបើវាកំពុងដំណើរការ។ ចំពោះការដំឡើងដោយប្រើ `pi install -l` សូមប្រើថត `.pi/npm` របស់គម្រោង។ ទាំងអស់នេះត្រូវបានសាកល្បងតែនៅលើ Linux ប៉ុណ្ណោះ។

**របៀបដែលវាត្រូវបានចាប់ផ្តើម**

| ប្រព័ន្ធ | ចាប់ផ្តើមដោយ | Log |
|---|---|---|
| macOS | launchd, [com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | systemd user service, [pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | Run key ក្នុង Windows registry, `~/.config/pi-web/pi-web-start.vbs` | គ្មាន |

**ការពិនិត្យ តាមលំដាប់នេះ**

1. តើមានកម្មវិធីនោះទេ ហើយតើវាជាកំណែដូច package ដែរឬទេ? បើមិនដូច្នោះទេ សូមពិនិត្យមើលបញ្ហា npm 12។
2. តើ process កំពុងដំណើរការទេ ហើយបន្ទាត់ចុងក្រោយនៃ log សរសេរថាអ្វី?
3. តើ port នោះជារបស់ pi-web ឬរបស់កម្មវិធីផ្សេង?
4. តើ service អាចរក `pi` ឃើញទេ? ប្រៀបធៀប `PATH` ក្នុងឯកសារ environment ជាមួយ `command -v pi`។
5. ប្រសិនបើមានតែឧបករណ៍ផ្សេងទេដែលភ្ជាប់មិនបាន៖ តើ `tailscale status` ដំណើរការទេ, តើ `tailscale serve status` បង្ហាញ port នោះទេ ហើយតើ MagicDNS និង HTTPS ត្រូវបានបើកនៅ `https://login.tailscale.com/admin/dns` ទេ? នៅលើ Linux `tailscale serve` អាចត្រូវការ `sudo tailscale set --operator=$USER`។
6. ប្រសិនបើបាត់ម៉ូដែលណាមួយ៖ តើ login របស់វា (key ឬថូខឹន) ជាអថេរដែលមានតែក្នុងឯកសាររបស់ shell ផ្ទាល់មែនទេ? បើដូច្នោះ វាត្រូវតែមានក្នុងឯកសារ environment ផងដែរ។

ការចាប់ផ្តើម pi-web ឡើងវិញ នឹងបញ្ឈប់ការដំណើរការទាំងអស់ដែលវាបានចាប់ផ្តើម។ ប្រសិនបើអ្នកជាការដំណើរការមួយក្នុងចំណោមនោះ សូមប្រាប់អ្នកប្រើឱ្យចាប់ផ្តើមវាឡើងវិញដោយប្រើ `/pi-web restart` ជំនួសវិញ។

[ដោះស្រាយបញ្ហាទូទៅ](troubleshooting.md) មានដំណោះស្រាយ ហើយ [ជម្រើស អថេរ និងឯកសារ](configuration.md) មានទីតាំងឯកសារទាំងអស់។
