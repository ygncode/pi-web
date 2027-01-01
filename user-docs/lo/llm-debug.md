# ໃຫ້ AI ແກ້ໄຂການຕິດຕັ້ງຂອງເຈົ້າ

ຖ້າ pi-web ໃຊ້ງານບໍ່ໄດ້, pi ຫຼື coding agent ໂຕອື່ນໃນຄອມພິວເຕີເຄື່ອງນັ້ນ ມັກຈະຊອກຫາສາເຫດໄດ້. ໃຫ້ສົ່ງຂໍ້ຄວາມນີ້ໃຫ້ມັນ:

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

ຕ້ອງເປັນ agent ທີ່ແລ່ນຄຳສັ່ງໃນເຄື່ອງນັ້ນໄດ້, ເຊັ່ນ pi ເອງ. ເວັບໄຊແຊັດເຮັດໄດ້ພຽງແຕ່ເດົາ.

## ໝາຍເຫດສຳລັບ agent

ຜູ້ໃຊ້ໄດ້ຕິດຕັ້ງ pi-web ດ້ວຍ `pi install npm:@ygncode/pi-web@beta`. ຄຳສັ່ງນີ້ຈະແລ່ນ [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh), ຫຼື [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1) ໃນ Windows, ແຕ່ **ບໍ່ແລ່ນກັບ npm 12**, ເບິ່ງຂ້າງລຸ່ມ. ບອກຜູ້ໃຊ້ວ່າມີຫຍັງຜິດພາດ ແລະ ເຈົ້າຕ້ອງການເຮັດຫຍັງເພື່ອແກ້ໄຂ, ແລ້ວລໍຖ້າໃຫ້ເຂົາເຫັນດີກ່ອນຈຶ່ງປ່ຽນແປງສິ່ງໃດກໍຕາມ. ຫ້າມສະແດງຄ່າຂອງ `PI_WEB_TOKEN` ຫຼື ຂອງຕົວແປອື່ນໃນໄຟລ໌ environment ເດັດຂາດ.

**ການຕິດຕັ້ງທີ່ໃຊ້ງານໄດ້ມີຫຍັງແດ່**

- ໂປຣແກຣມ: `~/.pi/agent/bin/pi-web`, ຫຼື `/usr/local/bin/pi-web` ຖ້າສະຄຣິບຕິດຕັ້ງໄດ້ວາງໄວ້ບ່ອນນັ້ນກ່ອນເດືອນມັງກອນ 2027. `pi-web -version` ຈະສະແດງເວີຊັນຂອງມັນ.
- ໄຟລ໌ສະຖານະໃນຂະນະທີ່ມັນແລ່ນຢູ່: `~/.pi/agent/pi-web/pi-web-state.json`, ເຊິ່ງມີພອດ, process ID ແລະ ທີ່ຢູ່ Tailscale.
- ມີການຕອບກັບຢູ່ `http://127.0.0.1:31415`. HTTP 401 ແມ່ນປົກກະຕິ: ໝາຍຄວາມວ່າໄດ້ຕັ້ງໂທເຄັນໄວ້ແລ້ວ. HTTP 403 ທີ່ມີຂໍ້ຄວາມ "runs without a token" ຢູ່ທີ່ຢູ່ Tailscale ໝາຍຄວາມວ່າຂາດ `PI_WEB_TOKEN`.
- ໂຟນເດີ `~/.pi/agent/sessions`. ຕັ້ງແຕ່ beta.60 ເປັນຕົ້ນໄປ, pi-web ຈະສ້າງໃຫ້ຖ້າຍັງບໍ່ມີ; ເວີຊັນເກົ່າກວ່ານັ້ນຈະປິດໂຕພ້ອມຂໍ້ຜິດພາດ ຈົນກວ່າ pi ຈະສ້າງໂຟນເດີນີ້. ຖ້າໄດ້ຕັ້ງ `PI_CODING_AGENT_DIR` ໄວ້, ໂຟນເດີນັ້ນຕ້ອງມີຢູ່ແລ້ວ: pi-web ຈະບໍ່ສ້າງໃຫ້ ແລະ ຈະປິດໂຕພ້ອມຂໍ້ຜິດພາດທີ່ບອກຊື່ໂຟນເດີນັ້ນ.
- ໄຟລ໌ environment `~/.config/pi-web/env`, ທີ່ມີ `PI_WEB_TOKEN` ແລະ `PATH` ທີ່ມີ `pi` ຢູ່ໃນນັ້ນ.

**ເມື່ອໃຊ້ npm 12, ໂປຣແກຣມຈະບໍ່ມີ ຫຼື ເປັນເວີຊັນເກົ່າ**

ກວດ `npm -v`. npm 12 ຈະບໍ່ແລ່ນຕົວຕິດຕັ້ງຂອງແພັກເກດຈົນກວ່າຜູ້ໃຊ້ຈະອະນຸມັດ, ເຖິງວ່າ pi ຈະບອກວ່າ "Installed" ກໍຕາມ. ຂໍໃຫ້ຜູ້ໃຊ້ພິມ `/pi-web install` ໃນ pi ຢູ່ເທີມິນອນ. ຄຳສັ່ງນີ້ໃຊ້ໄດ້ຕັ້ງແຕ່ beta.49 ເປັນຕົ້ນໄປ, ບໍ່ເຮັດຫຍັງໃນເຊສຊັນຜ່ານບຣາວເຊີ, ແລະ ຈະຖາມກ່ອນປ່ຽນແທນໂປຣແກຣມເກົ່າ.

ຖ້າເປັນແພັກເກດ beta.48 ຫຼື ເກົ່າກວ່າ, ຄຳສັ່ງເຫຼົ່ານີ້ຈະອະນຸມັດເວີຊັນນັ້ນ ແລະ ແລ່ນຕົວຕິດຕັ້ງຂອງມັນ:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

ຄຳສັ່ງເຫຼົ່ານີ້ຈະຣີສະຕາດ pi-web ຖ້າມັນກຳລັງແລ່ນຢູ່. ສຳລັບການຕິດຕັ້ງດ້ວຍ `pi install -l`, ໃຫ້ໃຊ້ໂຟນເດີ `.pi/npm` ຂອງໂຄງການ. ທັງໝົດນີ້ໄດ້ທົດສອບໃນ Linux ເທົ່ານັ້ນ.

**ມັນຖືກເປີດໃຊ້ແນວໃດ**

| ລະບົບ | ເປີດໂດຍ | Log |
|---|---|---|
| macOS | launchd, [com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | ເຊີວິດຜູ້ໃຊ້ຂອງ systemd, [pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | Run key, `~/.config/pi-web/pi-web-start.vbs` | ບໍ່ມີ |

**ການກວດສອບ, ຕາມລຳດັບນີ້**

1. ມີໂປຣແກຣມຢູ່ບໍ, ແລະ ເປັນເວີຊັນດຽວກັບແພັກເກດບໍ? ຖ້າບໍ່ແມ່ນ, ໃຫ້ກວດວ່າເປັນ npm 12 ຫຼື ບໍ່.
2. process ກຳລັງແລ່ນຢູ່ບໍ, ແລະ ແຖວສຸດທ້າຍຂອງ log ບອກຫຍັງ?
3. ພອດນັ້ນເປັນຂອງ pi-web ຫຼື ຂອງໂປຣແກຣມອື່ນ?
4. ເຊີວິດຊອກຫາ `pi` ເຫັນບໍ? ປຽບທຽບ `PATH` ໃນໄຟລ໌ environment ກັບ `command -v pi`.
5. ຖ້າມີແຕ່ອຸປະກອນອື່ນທີ່ເຊື່ອມຕໍ່ບໍ່ໄດ້: `tailscale status` ໃຊ້ໄດ້ບໍ, `tailscale serve status` ສະແດງພອດນັ້ນບໍ, ແລະ ໄດ້ເປີດໃຊ້ MagicDNS ກັບ HTTPS ຢູ່ `https://login.tailscale.com/admin/dns` ແລ້ວບໍ? ໃນ Linux, `tailscale serve` ອາດຕ້ອງໃຊ້ `sudo tailscale set --operator=$USER`.
6. ຖ້າມີໂມເດວຫາຍໄປ: ຂໍ້ມູນເຂົ້າສູ່ລະບົບຂອງມັນເປັນຕົວແປທີ່ມີຢູ່ສະເພາະໃນໄຟລ໌ຂອງ shell ເອງບໍ? ຖ້າແມ່ນ, ຕ້ອງໃສ່ໄວ້ໃນໄຟລ໌ environment ນຳ.

ການຣີສະຕາດ pi-web ຈະຢຸດຮອບການເຮັດວຽກທີ່ມັນໄດ້ເລີ່ມໄວ້. ຖ້າເຈົ້າກຳລັງເຮັດວຽກຢູ່ໃນຮອບໜຶ່ງໃນນັ້ນ, ໃຫ້ບອກຜູ້ໃຊ້ຣີສະຕາດດ້ວຍ `/pi-web restart` ແທນ.

[ແກ້ໄຂບັນຫາທີ່ພົບເລື້ອຍ](troubleshooting.md) ມີວິທີແກ້ໄຂ, ແລະ [ຕົວເລືອກ, ຕົວແປ ແລະ ໄຟລ໌](configuration.md) ມີພາດທັງໝົດ.
