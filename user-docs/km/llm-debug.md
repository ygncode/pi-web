# ឱ្យ AI ជួសជុលការដំឡើងរបស់អ្នក

ប្រសិនបើ pi-web មិនដំណើរការទេ pi ឬ coding agent ផ្សេងទៀតនៅលើកុំព្យូទ័រនោះ ជារឿយៗអាចរកឃើញមូលហេតុបាន។ សូមផ្ញើសារនេះទៅវា៖

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

វាត្រូវតែជា agent ដែលអាចដំណើរការពាក្យបញ្ជានៅទីនោះបាន ដូចជា pi ផ្ទាល់។ គេហទំព័រជជែកបានត្រឹមតែទាយប៉ុណ្ណោះ។

## កំណត់ចំណាំសម្រាប់ agent

អ្នកប្រើប្រាស់បានដំឡើង pi-web ដោយប្រើ `pi install npm:@ygncode/pi-web@beta`។ ពាក្យបញ្ជានេះដំណើរការ [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh) ឬ [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1) នៅលើ Windows ប៉ុន្តែ**មិនដំណើរការជាមួយ npm 12 ទេ** សូមមើលខាងក្រោម។ សូមប្រាប់អ្នកប្រើប្រាស់ពីបញ្ហា និងអ្វីដែលអ្នកចង់ធ្វើ ហើយរង់ចាំការយល់ព្រមពីពួកគេមុននឹងផ្លាស់ប្តូរអ្វីមួយ។ កុំបង្ហាញតម្លៃរបស់ `PI_WEB_TOKEN` ឬអថេរផ្សេងទៀតនៅក្នុងឯកសារបរិស្ថានជាដាច់ខាត។

**អ្វីដែលការដំឡើងដំណើរការល្អត្រូវមាន**

- កម្មវិធី៖ `~/.pi/agent/bin/pi-web` ឬ `/usr/local/bin/pi-web` សម្រាប់ការដំឡើងដោយគ្មាន pi។ `pi-web -version` បង្ហាញកំណែរបស់វា។
- ឯកសារស្ថានភាពពេលវាកំពុងដំណើរការ៖ `~/.pi/agent/pi-web/pi-web-state.json` ដែលមាន port, process ID និងអាសយដ្ឋាន Tailscale។
- ការឆ្លើយតបនៅលើ `http://127.0.0.1:31415`។ HTTP 401 គឺមិនអីទេ៖ វាមានន័យថាថូខឹនត្រូវបានកំណត់រួចហើយ។
- ថត `~/.pi/agent/sessions`។ pi-web នឹងបិទដោយមានកំហុស រហូតទាល់តែ pi បានបង្កើតវា។
- ឯកសារបរិស្ថាន `~/.config/pi-web/env` ដែលមាន `PI_WEB_TOKEN` និង `PATH` ដែលមាន `pi`។

**ជាមួយ npm 12 កម្មវិធីអាចបាត់ ឬជាកំណែចាស់**

ពិនិត្យ `npm -v`។ npm 12 មិនដំណើរការកម្មវិធីដំឡើងរបស់កញ្ចប់ទេ រហូតទាល់តែអ្នកប្រើប្រាស់អនុញ្ញាត ទោះបីជា pi បង្ហាញថា "Installed" ក៏ដោយ។ សូមឱ្យអ្នកប្រើប្រាស់វាយ `/pi-web install` ក្នុង pi នៅក្នុង terminal។ វាដំណើរការចាប់ពី beta.49 ឡើងទៅ មិនធ្វើអ្វីទេនៅក្នុងវគ្គកម្មវិធីរុករក ហើយនឹងសួរមុនពេលជំនួសកម្មវិធីកំណែចាស់។

សម្រាប់កញ្ចប់កំណែ beta.48 ឬចាស់ជាងនេះ ពាក្យបញ្ជាទាំងនេះនឹងអនុញ្ញាតកំណែនោះ និងដំណើរការកម្មវិធីដំឡើងរបស់វា៖

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

ពាក្យបញ្ជាទាំងនេះនឹងចាប់ផ្តើម pi-web ឡើងវិញ ប្រសិនបើវាកំពុងដំណើរការ។ សម្រាប់ការដំឡើងដោយប្រើ `pi install -l` សូមប្រើថត `.pi/npm` របស់គម្រោង។ ទាំងអស់នេះត្រូវបានសាកល្បងតែនៅលើ Linux ប៉ុណ្ណោះ។

**របៀបដែលវាត្រូវបានចាប់ផ្តើម**

| ប្រព័ន្ធ | ចាប់ផ្តើមដោយ | កំណត់ហេតុ |
|---|---|---|
| macOS | launchd, [com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | សេវាកម្មអ្នកប្រើប្រាស់ systemd, [pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | ឃី Run នៃ Windows registry, `~/.config/pi-web/pi-web-start.vbs` | គ្មាន |

**ការពិនិត្យតាមលំដាប់នេះ**

1. តើកម្មវិធីមាននៅទីនោះទេ ហើយតើវាជាកំណែរបស់កញ្ចប់ឬ? បើមិនមែនទេ សូមពិនិត្យមើល npm 12។
2. តើ process កំពុងដំណើរការទេ ហើយតើបន្ទាត់ចុងក្រោយនៃកំណត់ហេតុមានអ្វីខ្លះ?
3. តើ port នោះជារបស់ pi-web ឬជារបស់កម្មវិធីផ្សេង?
4. តើសេវាកម្មអាចរកឃើញ `pi` ទេ? ប្រៀបធៀប `PATH` នៅក្នុងឯកសារបរិស្ថានជាមួយ `command -v pi`។
5. ប្រសិនបើមានតែឧបករណ៍ផ្សេងទៀតដែលមិនអាចភ្ជាប់បាន៖ តើ `tailscale status` ដំណើរការទេ តើ `tailscale serve status` បង្ហាញ port នោះទេ ហើយតើ MagicDNS និង HTTPS ត្រូវបានបើកនៅ `https://login.tailscale.com/admin/dns` ឬ? នៅលើ Linux, `tailscale serve` អាចត្រូវការ `sudo tailscale set --operator=$USER`។
6. ប្រសិនបើបាត់ម៉ូដែល៖ តើព័ត៌មានចូលប្រើប្រាស់របស់វាជាអថេរដែលមានតែនៅក្នុងឯកសាររបស់ shell ផ្ទាល់ឬ? បើដូច្នេះ វាក៏ត្រូវតែមាននៅក្នុងឯកសារបរិស្ថានផងដែរ។

ការចាប់ផ្តើម pi-web ឡើងវិញនឹងបញ្ឈប់ការដំណើរការដែលវាបានចាប់ផ្តើម។ ប្រសិនបើអ្នកជាផ្នែកមួយនៃការដំណើរការទាំងនោះ សូមប្រាប់អ្នកប្រើប្រាស់ឱ្យចាប់ផ្តើមវាឡើងវិញដោយប្រើ `/pi-web restart` ជំនួសវិញ។

[ដោះស្រាយបញ្ហាទូទៅ](troubleshooting.md) មានដំណោះស្រាយ ហើយ [ជម្រើស អថេរ និងឯកសារ](configuration.md) មានទីតាំងឯកសារទាំងអស់។
