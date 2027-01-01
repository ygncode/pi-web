# ໃຫ້ AI ແກ້ໄຂການຕິດຕັ້ງຂອງເຈົ້າ

ຖ້າ pi-web ໃຊ້ງານບໍ່ໄດ້, pi ຫຼື coding agent ໂຕອື່ນໃນຄອມພິວເຕີເຄື່ອງນັ້ນມັກຈະຊອກຫາສາເຫດໄດ້. ສົ່ງຂໍ້ຄວາມນີ້ໃຫ້ມັນ:

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

ຕ້ອງເປັນ agent ທີ່ສາມາດແລ່ນຄຳສັ່ງຢູ່ເຄື່ອງນັ້ນໄດ້ ເຊັ່ນ ໂຕ pi ເອງ. ເວັບໄຊແຊັດເຮັດໄດ້ພຽງແຕ່ເດົາ.

## ບັນທຶກສຳລັບ agent

ຜູ້ໃຊ້ໄດ້ຕິດຕັ້ງ pi-web ດ້ວຍ `pi install npm:@ygncode/pi-web@beta`. ຄຳສັ່ງນັ້ນຈະແລ່ນ [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh) ຫຼື [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1) ໃນ Windows, ແຕ່ **ບໍ່ແລ່ນກັບ npm 12**, ເບິ່ງຂ້າງລຸ່ມ. ບອກຜູ້ໃຊ້ວ່າມີຫຍັງຜິດປົກກະຕິ ແລະ ເຈົ້າຢາກແກ້ໄຂແນວໃດ, ແລ້ວລໍຖ້າໃຫ້ເຂົາເຈົ້າເຫັນດີກ່ອນຈຶ່ງປ່ຽນແປງສິ່ງໃດໆ. ຫ້າມສະແດງຄ່າຂອງ `PI_WEB_TOKEN` ຫຼື ຕົວແປອື່ນໃນໄຟລ໌ environment ເດັດຂາດ.

**ສິ່ງທີ່ການຕິດຕັ້ງທີ່ໃຊ້ງານໄດ້ຕ້ອງມີ**

- ໂປຣແກຣມ: `~/.pi/agent/bin/pi-web`, ຫຼື `/usr/local/bin/pi-web` ສຳລັບການຕິດຕັ້ງທີ່ບໍ່ມີ pi. `pi-web -version` ຈະສະແດງເວີຊັນຂອງມັນ.
- ໄຟລ໌ສະຖານະໃນຂະນະທີ່ມັນແລ່ນຢູ່: `~/.pi/agent/pi-web/pi-web-state.json`, ເຊິ່ງມີພອດ, process ID ແລະ ທີ່ຢູ່ Tailscale.
- ການຕອບກັບຢູ່ `http://127.0.0.1:31415`. HTTP 401 ຖືວ່າປົກກະຕິ: ໝາຍຄວາມວ່າໄດ້ຕັ້ງໂທເຄັນໄວ້ແລ້ວ. HTTP 403 ທີ່ມີຂໍ້ຄວາມ "runs without a token" ຢູ່ທີ່ຢູ່ Tailscale ໝາຍຄວາມວ່າບໍ່ມີ `PI_WEB_TOKEN`.
- ໂຟນເດີ `~/.pi/agent/sessions`. ຕັ້ງແຕ່ beta.60 ເປັນຕົ້ນໄປ, pi-web ຈະສ້າງໃຫ້ຖ້າຍັງບໍ່ມີ; ເວີຊັນເກົ່າກວ່ານັ້ນຈະປິດໂຕລົງພ້ອມແຈ້ງຂໍ້ຜິດພາດ ຈົນກວ່າ pi ຈະສ້າງໂຟນເດີນັ້ນ. ຖ້າຕັ້ງ `PI_CODING_AGENT_DIR` ໄວ້, ໂຟນເດີນັ້ນຕ້ອງມີຢູ່ແລ້ວ: pi-web ບໍ່ສ້າງໃຫ້ ແລະ ຈະປິດໂຕລົງພ້ອມຂໍ້ຜິດພາດທີ່ບອກຊື່ໂຟນເດີ.
- ໄຟລ໌ environment `~/.config/pi-web/env`, ເຊິ່ງມີ `PI_WEB_TOKEN` ແລະ `PATH` ທີ່ມີ `pi` ຢູ່ໃນນັ້ນ.

**ເມື່ອໃຊ້ npm 12, ໂປຣແກຣມບໍ່ມີ ຫຼື ເປັນເວີຊັນເກົ່າ**

ກວດ `npm -v`. npm 12 ຈະບໍ່ແລ່ນໂຕຕິດຕັ້ງຂອງແພັກເກດຈົນກວ່າຜູ້ໃຊ້ຈະອະນຸມັດ, ເຖິງວ່າ pi ຈະບອກວ່າ "Installed" ກໍຕາມ. ຂໍໃຫ້ຜູ້ໃຊ້ພິມ `/pi-web install` ໃນ pi ຢູ່ເທີມິນອລ. ຄຳສັ່ງນີ້ໃຊ້ໄດ້ຕັ້ງແຕ່ beta.49 ເປັນຕົ້ນໄປ, ບໍ່ເຮັດຫຍັງເລີຍໃນເຊດຊັນຢູ່ບຣາວເຊີ, ແລະ ຈະຖາມກ່ອນແທນທີ່ໂປຣແກຣມເກົ່າ.

ຖ້າແພັກເກດເປັນ beta.48 ຫຼື ເກົ່າກວ່າ, ຄຳສັ່ງເຫຼົ່ານີ້ຈະອະນຸມັດເວີຊັນນັ້ນ ແລະ ແລ່ນໂຕຕິດຕັ້ງຂອງມັນ:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

ຄຳສັ່ງເຫຼົ່ານີ້ຈະຣີສະຕາດ pi-web ຖ້າມັນກຳລັງແລ່ນຢູ່. ສຳລັບການຕິດຕັ້ງດ້ວຍ `pi install -l`, ໃຫ້ໃຊ້ໂຟນເດີ `.pi/npm` ຂອງໂຄງການ. ທັງໝົດນີ້ໄດ້ທົດສອບໃນ Linux ເທົ່ານັ້ນ.

**ວິທີທີ່ມັນຖືກເປີດ**

| ລະບົບ | ເປີດໂດຍ | Log |
|---|---|---|
| macOS | launchd, [com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | systemd user service, [pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | Run key, `~/.config/pi-web/pi-web-start.vbs` | ບໍ່ມີ |

**ສິ່ງທີ່ຕ້ອງກວດ, ຕາມລຳດັບນີ້**

1. ມີໂປຣແກຣມຢູ່ບໍ່, ແລະ ເປັນເວີຊັນດຽວກັນກັບແພັກເກດບໍ່? ຖ້າບໍ່, ໃຫ້ກວດເບິ່ງວ່າໃຊ້ npm 12 ຫຼືບໍ່.
2. Process ກຳລັງແລ່ນຢູ່ບໍ່, ແລະ ແຖວສຸດທ້າຍຂອງ log ຂຽນວ່າແນວໃດ?
3. ພອດນັ້ນເປັນຂອງ pi-web ຫຼື ຂອງໂປຣແກຣມອື່ນ?
4. Service ຊອກຫາ `pi` ເຫັນບໍ່? ປຽບທຽບ `PATH` ໃນໄຟລ໌ environment ກັບ `command -v pi`.
5. ຖ້າມີແຕ່ອຸປະກອນອື່ນທີ່ເຊື່ອມຕໍ່ບໍ່ໄດ້: `tailscale status` ໃຊ້ງານໄດ້ບໍ່, `tailscale serve status` ສະແດງພອດນັ້ນບໍ່, ແລະ ໄດ້ເປີດໃຊ້ MagicDNS ກັບ HTTPS ຢູ່ `https://login.tailscale.com/admin/dns` ແລ້ວບໍ່? ໃນ Linux, `tailscale serve` ອາດຕ້ອງໃຊ້ `sudo tailscale set --operator=$USER`.
6. ຖ້າໂມເດວໃດໜຶ່ງບໍ່ປະກົດ: ຂໍ້ມູນເຂົ້າສູ່ລະບົບຂອງມັນເປັນຕົວແປທີ່ມີຢູ່ໃນໄຟລ໌ຂອງ shell ເອງເທົ່ານັ້ນບໍ່? ຖ້າແມ່ນ, ມັນຕ້ອງຢູ່ໃນໄຟລ໌ environment ນຳ.

ການຣີສະຕາດ pi-web ຈະຢຸດການເຮັດວຽກຂອງ pi ທຸກອັນທີ່ pi-web ເປັນຜູ້ເລີ່ມ. ຖ້າເຈົ້າເປັນໜຶ່ງໃນນັ້ນ, ໃຫ້ບອກຜູ້ໃຊ້ຣີສະຕາດມັນດ້ວຍ `/pi-web restart` ແທນ.

[ແກ້ໄຂບັນຫາທີ່ພົບເລື້ອຍ](troubleshooting.md) ມີວິທີແກ້ໄຂ, ແລະ [ຕົວເລືອກ, ຕົວແປ ແລະ ໄຟລ໌](configuration.md) ມີ path ທັງໝົດ.
