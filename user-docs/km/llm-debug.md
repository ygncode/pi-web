# ឱ្យ AI ជួសជុលការដំឡើងរបស់អ្នក

ប្រសិនបើ pi-web មិនដំណើរការ pi ឬភ្នាក់ងារសរសេរកូដផ្សេងទៀតនៅលើកុំព្យូទ័រនោះ ជារឿយៗអាចរកមូលហេតុឃើញ។ សូមផ្ញើសារនេះទៅវា៖

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

វាត្រូវតែជាភ្នាក់ងារដែលអាចដំណើរការពាក្យបញ្ជានៅលើកុំព្យូទ័រនោះបាន ដូចជា pi ផ្ទាល់ជាដើម។ គេហទំព័រជជែកអាចត្រឹមតែទាយប៉ុណ្ណោះ។

## កំណត់ចំណាំសម្រាប់ភ្នាក់ងារ

អ្នកប្រើបានដំឡើង pi-web ដោយប្រើ `pi install npm:@ygncode/pi-web@beta`។ ពាក្យបញ្ជានោះដំណើរការ [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh) ឬ [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1) នៅលើ Windows។ សូមប្រាប់អ្នកប្រើថាមានបញ្ហាអ្វី និងអ្នកចង់ធ្វើអ្វីចំពោះវា ហើយរង់ចាំការយល់ព្រមពីពួកគេ មុនពេលអ្នកផ្លាស់ប្តូរអ្វីមួយ។ ហាមបង្ហាញតម្លៃរបស់ `PI_WEB_TOKEN` ឬអថេរផ្សេងទៀតក្នុងឯកសារបរិស្ថានជាដាច់ខាត។

**អ្វីដែលការដំឡើងដែលដំណើរការល្អត្រូវមាន**

- កម្មវិធី៖ `~/.pi/agent/bin/pi-web` ឬ `/usr/local/bin/pi-web` សម្រាប់ការដំឡើងដោយគ្មាន pi។ `pi-web -version` បង្ហាញកំណែរបស់វា។
- ឯកសារស្ថានភាពពេលវាកំពុងដំណើរការ៖ `~/.pi/agent/pi-web/pi-web-state.json` ដែលមានច្រក លេខសម្គាល់ដំណើរការ (process ID) និងអាសយដ្ឋាន Tailscale។
- ការឆ្លើយតបនៅ `http://127.0.0.1:31415`។ HTTP 401 មិនមែនជាបញ្ហាទេ៖ វាមានន័យថាថូខឹនត្រូវបានកំណត់។
- ថត `~/.pi/agent/sessions`។ pi-web បិទដោយមានកំហុស រហូតដល់ pi បានបង្កើតវា។
- ឯកសារបរិស្ថាន `~/.config/pi-web/env` ដែលមាន `PI_WEB_TOKEN` និង `PATH` ដែលរួមបញ្ចូល `pi`។

**របៀបដែលវាត្រូវបានចាប់ផ្តើម**

| ប្រព័ន្ធ | ចាប់ផ្តើមដោយ | កំណត់ហេតុ |
|---|---|---|
| macOS | launchd, [com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | សេវាអ្នកប្រើរបស់ systemd, [pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | Run key, `~/.config/pi-web/pi-web-start.vbs` | គ្មាន |

**ការពិនិត្យ តាមលំដាប់នេះ**

1. តើដំណើរការ (process) កំពុងរត់ឬទេ ហើយបន្ទាត់ចុងក្រោយនៃកំណត់ហេតុសរសេរអ្វី?
2. តើច្រកនោះជារបស់ pi-web ឬរបស់កម្មវិធីផ្សេង?
3. តើសេវាអាចរក `pi` ឃើញឬទេ? ប្រៀបធៀប `PATH` ក្នុងឯកសារបរិស្ថានជាមួយ `command -v pi`។
4. ប្រសិនបើមានតែឧបករណ៍ផ្សេងទៀតដែលភ្ជាប់មិនបាន៖ តើ `tailscale status` ដំណើរការឬទេ តើ `tailscale serve status` មានរាយច្រកនោះឬទេ ហើយតើ MagicDNS និង HTTPS ត្រូវបានបើកនៅ `https://login.tailscale.com/admin/dns` ឬទេ? នៅលើ Linux `tailscale serve` អាចត្រូវការ `sudo tailscale set --operator=$USER`។
5. ប្រសិនបើបាត់ម៉ូឌែលណាមួយ៖ តើការចូលគណនីរបស់វាជាអថេរដែលមានតែក្នុងឯកសារផ្ទាល់របស់ shell ឬទេ? បើដូច្នោះ វាត្រូវតែមានក្នុងឯកសារបរិស្ថានផងដែរ។

ការចាប់ផ្តើម pi-web ឡើងវិញនឹងបញ្ឈប់ការដំណើរការរបស់ pi ដែលវាបានចាប់ផ្តើម។ ប្រសិនបើអ្នកជាការដំណើរការមួយក្នុងចំណោមនោះ សូមប្រាប់អ្នកប្រើឱ្យចាប់ផ្តើមវាឡើងវិញដោយប្រើ `/pi-web restart` ជំនួសវិញ។

[ដោះស្រាយបញ្ហាទូទៅ](troubleshooting.md) មានដំណោះស្រាយ ហើយ [ជម្រើស អថេរ និងឯកសារ](configuration.md) មានផ្លូវឯកសារទាំងអស់។
