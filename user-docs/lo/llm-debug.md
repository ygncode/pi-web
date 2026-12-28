# ໃຫ້ AI ຊ່ວຍແກ້ໄຂການຕິດຕັ້ງຂອງເຈົ້າ

ຖ້າ pi-web ບໍ່ເຮັດວຽກ, pi ຫຼື ຕົວແທນຂຽນໂຄ້ດອື່ນໃນຄອມພິວເຕີເຄື່ອງນັ້ນມັກຈະຊອກຫາສາເຫດໄດ້. ສົ່ງຂໍ້ຄວາມນີ້ໃຫ້ມັນ:

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

ຕ້ອງເປັນຕົວແທນທີ່ສາມາດແລ່ນຄຳສັ່ງໃນເຄື່ອງນັ້ນໄດ້ ເຊັ່ນ pi ເອງ. ເວັບໄຊແຊັດທົ່ວໄປເຮັດໄດ້ພຽງແຕ່ຄາດເດົາເທົ່ານັ້ນ.

## ບັນທຶກສຳລັບຕົວແທນ

ຜູ້ໃຊ້ໄດ້ຕິດຕັ້ງ pi-web ດ້ວຍ `pi install npm:@ygncode/pi-web@beta`. ຄຳສັ່ງນັ້ນຈະແລ່ນ [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh), ຫຼື [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1) ໃນ Windows, ແຕ່ **ບໍ່ແມ່ນກັບ npm 12**, ເບິ່ງລາຍລະອຽດດ້ານລຸ່ມ. ບອກຜູ້ໃຊ້ວ່າມີຫຍັງຜິດປົກກະຕິ ແລະ ເຈົ້າຕ້ອງການແກ້ໄຂແນວໃດ, ແລ້ວລໍຖ້າໃຫ້ເຂົາເຈົ້າຕົກລົງກ່ອນຈະປ່ຽນແປງຫຍັງ. ຫ້າມພິມຄ່າຂອງ `PI_WEB_TOKEN` ຫຼື ຕົວແປອື່ນໆ ໃນໄຟລ໌ສະພາບແວດລ້ອມອອກມາເດັດຂາດ.

**ສິ່ງທີ່ການຕິດຕັ້ງທີ່ໃຊ້ງານໄດ້ຕ້ອງມີ**

- ໂປຣແກຣມ: `~/.pi/agent/bin/pi-web`, ຫຼື `/usr/local/bin/pi-web` ສຳລັບການຕິດຕັ້ງທີ່ບໍ່ມີ pi. `pi-web -version` ຈະສະແດງເວີຊັນຂອງມັນ.
- ໄຟລ໌ສະຖານະໃນຂະນະທີ່ມັນກຳລັງເຮັດວຽກ: `~/.pi/agent/pi-web/pi-web-state.json`, ເຊິ່ງມີພອດ, ລະຫັດໂປຣເຊສ ແລະ ທີ່ຢູ່ Tailscale.
- ການຕອບກັບທີ່ `http://127.0.0.1:31415`. HTTP 401 ຖືວ່າປົກກະຕິ: ມັນໝາຍຄວາມວ່າມີການຕັ້ງຄ່າໂທເຄັນໄວ້ແລ້ວ.
- ໂຟນເດີ `~/.pi/agent/sessions`. pi-web ຈະຢຸດເຮັດວຽກພ້ອມຂໍ້ຜິດພາດຈົນກວ່າ pi ຈະສ້າງໂຟນເດີນີ້ຂຶ້ນມາ.
- ໄຟລ໌ສະພາບແວດລ້ອມ `~/.config/pi-web/env`, ທີ່ມີ `PI_WEB_TOKEN` ແລະ `PATH` ເຊິ່ງລວມມີ `pi`.

**ສຳລັບ npm 12, ໂປຣແກຣມອາດຈະຫາຍໄປ ຫຼື ເປັນເວີຊັນເກົ່າ**

ກວດເບິ່ງ `npm -v`. npm 12 ຈະບໍ່ແລ່ນຕົວຕິດຕັ້ງຂອງແພັກເກັດຈົນກວ່າຜູ້ໃຊ້ຈະອະນຸມັດ, ເຖິງແມ່ນວ່າ pi ຈະບອກວ່າ "Installed" ກໍຕາມ. ໃຫ້ຜູ້ໃຊ້ພິມ `/pi-web install` ໃນ pi ຜ່ານເທິມີນັນ. ມັນໃຊ້ໄດ້ຕັ້ງແຕ່ beta.49 ເປັນຕົ້ນໄປ, ຈະບໍ່ເຮັດຫຍັງໃນເຊດຊັນຂອງບຣາວເຊີ, ແລະ ຈະຖາມກ່ອນທີ່ຈະແທນທີ່ໂປຣແກຣມເວີຊັນເກົ່າ.

ສຳລັບແພັກເກັດ beta.48 ຫຼື ເກົ່າກວ່ານັ້ນ, ຄຳສັ່ງເຫຼົ່ານີ້ຈະອະນຸມັດເວີຊັນນັ້ນ ແລະ ແລ່ນຕົວຕິດຕັ້ງຂອງມັນ:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

ຄຳສັ່ງເຫຼົ່ານີ້ຈະຣີສະຕາດ pi-web ຖ້າມັນກຳລັງເຮັດວຽກຢູ່. ສຳລັບການຕິດຕັ້ງດ້ວຍ `pi install -l`, ໃຫ້ໃຊ້ໂຟນເດີ `.pi/npm` ຂອງໂຄງການ. ທັງໝົດນີ້ໄດ້ຮັບການທົດສອບໃນ Linux ເທົ່ານັ້ນ.

**ວິທີການເລີ່ມຕົ້ນເຮັດວຽກ**

| ລະບົບ | ເລີ່ມຕົ້ນໂດຍ | ບັນທຶກ |
|---|---|---|
| macOS | launchd, [com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | ບໍລິການຜູ້ໃຊ້ systemd, [pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | ຄີ Run ໃນ Windows Registry, `~/.config/pi-web/pi-web-start.vbs` | ບໍ່ມີ |

**ກວດສອບຕາມລຳດັບນີ້**

1. ມີໂປຣແກຣມຢູ່ບໍ່, ແລະ ມັນແມ່ນເວີຊັນດຽວກັບແພັກເກັດບໍ່? ຖ້າບໍ່, ໃຫ້ກວດເບິ່ງ npm 12.
2. ໂປຣເຊສກຳລັງເຮັດວຽກຢູ່ບໍ່, ແລະ ແຖວສຸດທ້າຍຂອງບັນທຶກຂຽນວ່າແນວໃດ?
3. ພອດນັ້ນເປັນຂອງ pi-web ຫຼື ຂອງໂປຣແກຣມອື່ນ?
4. ບໍລິການສາມາດຊອກຫາ `pi` ພົບບໍ່? ປຽບທຽບ `PATH` ໃນໄຟລ໌ສະພາບແວດລ້ອມກັບ `command -v pi`.
5. ຖ້າມີພຽງອຸປະກອນອື່ນເທົ່ານັ້ນທີ່ເຊື່ອມຕໍ່ບໍ່ໄດ້: `tailscale status` ເຮັດວຽກບໍ່, `tailscale serve status` ມີລາຍຊື່ພອດນັ້ນບໍ່, ແລະ ໄດ້ເປີດໃຊ້ງານ MagicDNS ແລະ HTTPS ທີ່ `https://login.tailscale.com/admin/dns` ແລ້ວບໍ່? ໃນ Linux, `tailscale serve` ອາດຈະຕ້ອງໃຊ້ `sudo tailscale set --operator=$USER`.
6. ຖ້າໂມເດວໃດໜຶ່ງຫາຍໄປ: ຂໍ້ມູນຢືນຢັນຕົວຕົນຂອງມັນ (ເຊັ່ນ ຄີ ຫຼື ໂທເຄັນ) ເປັນຕົວແປທີ່ຢູ່ໃນໄຟລ໌ຂອງ shell ເທົ່ານັ້ນບໍ່? ຖ້າແມ່ນ, ມັນຕ້ອງຢູ່ໃນໄຟລ໌ສະພາບແວດລ້ອມນຳ.

ການຣີສະຕາດ pi-web ຈະຢຸດການເຮັດວຽກທັງໝົດທີ່ມັນໄດ້ເລີ່ມໄວ້. ຖ້າເຈົ້າແມ່ນໜຶ່ງໃນນັ້ນ, ໃຫ້ບອກຜູ້ໃຊ້ຣີສະຕາດມັນດ້ວຍ `/pi-web restart` ແທນ.

[ແກ້ໄຂບັນຫາທົ່ວໄປ](troubleshooting.md) ມີວິທີແກ້ໄຂ, ແລະ [ຕົວເລືອກ, ຕົວແປ ແລະ ໄຟລ໌](configuration.md) ມີເສັ້ນທາງໄຟລ໌ທັງໝົດ.
