# ໃຫ້ AI ແກ້ໄຂການຕິດຕັ້ງຂອງເຈົ້າ

ຖ້າ pi-web ໃຊ້ບໍ່ໄດ້, pi ຫຼື agent ຂຽນໂຄດໂຕອື່ນໃນຄອມພິວເຕີເຄື່ອງນັ້ນ ມັກຈະຫາສາເຫດໄດ້. ສົ່ງຂໍ້ຄວາມນີ້ໃຫ້ມັນ:

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

ມັນຕ້ອງເປັນ agent ທີ່ແລ່ນຄຳສັ່ງໃນເຄື່ອງນັ້ນໄດ້ ເຊັ່ນ pi ເອງ. ເວັບແຊັດເຮັດໄດ້ແຕ່ເດົາ.

## ບັນທຶກສຳລັບ agent

ຜູ້ໃຊ້ຕິດຕັ້ງ pi-web ດ້ວຍ `pi install npm:@ygncode/pi-web@beta`. ຄຳສັ່ງນັ້ນຈະແລ່ນ [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh) ຫຼື [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1) ໃນ Windows. ບອກຜູ້ໃຊ້ວ່າມີຫຍັງຜິດ ແລະ ເຈົ້າຢາກເຮັດຫຍັງກັບມັນ ແລ້ວລໍຖ້າໃຫ້ເຂົາຕົກລົງກ່ອນຈຶ່ງປ່ຽນແປງສິ່ງໃດ. ຢ່າພິມຄ່າຂອງ `PI_WEB_TOKEN` ຫຼື ຂອງຕົວແປອື່ນໃນໄຟລ໌ environment ອອກມາເດັດຂາດ.

**ການຕິດຕັ້ງທີ່ໃຊ້ງານໄດ້ຕ້ອງມີຫຍັງແດ່**

- ໂປຣແກຣມ: `~/.pi/agent/bin/pi-web` ຫຼື `/usr/local/bin/pi-web` ສຳລັບການຕິດຕັ້ງທີ່ບໍ່ມີ pi. `pi-web -version` ຈະສະແດງເວີຊັນຂອງມັນ.
- ໄຟລ໌ສະຖານະໃນຂະນະທີ່ມັນແລ່ນ: `~/.pi/agent/pi-web/pi-web-state.json` ເຊິ່ງມີພອດ, process ID ແລະ ທີ່ຢູ່ Tailscale.
- ມີການຕອບກັບຢູ່ `http://127.0.0.1:31415`. ໄດ້ HTTP 401 ກໍບໍ່ເປັນຫຍັງ: ມັນໝາຍຄວາມວ່າມີການຕັ້ງໂທເຄັນໄວ້.
- ໂຟນເດີ `~/.pi/agent/sessions`. pi-web ຈະປິດໂຕພ້ອມຂໍ້ຜິດພາດ ຈົນກວ່າ pi ຈະສ້າງໂຟນເດີນີ້.
- ໄຟລ໌ environment `~/.config/pi-web/env` ທີ່ມີ `PI_WEB_TOKEN` ແລະ `PATH` ທີ່ມີ `pi` ຢູ່.

**ມັນຖືກເປີດແນວໃດ**

| ລະບົບ | ເປີດໂດຍ | ລັອກ |
|---|---|---|
| macOS | launchd, [com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | systemd user service, [pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | Run key, `~/.config/pi-web/pi-web-start.vbs` | ບໍ່ມີ |

**ການກວດສອບ ຕາມລຳດັບນີ້**

1. process ກຳລັງແລ່ນຢູ່ບໍ່, ແລະ ແຖວທ້າຍໆຂອງລັອກຂຽນວ່າແນວໃດ?
2. ພອດນັ້ນເປັນຂອງ pi-web ຫຼື ຂອງໂປຣແກຣມອື່ນ?
3. service ຊອກຫາ `pi` ເຫັນບໍ່? ປຽບທຽບ `PATH` ໃນໄຟລ໌ environment ກັບ `command -v pi`.
4. ຖ້າມີແຕ່ອຸປະກອນອື່ນທີ່ເຊື່ອມຕໍ່ບໍ່ໄດ້: `tailscale status` ໃຊ້ໄດ້ບໍ່, `tailscale serve status` ມີພອດນັ້ນຢູ່ໃນລາຍການບໍ່, ແລະ MagicDNS ກັບ HTTPS ເປີດໃຊ້ຢູ່ `https://login.tailscale.com/admin/dns` ແລ້ວບໍ່? ໃນ Linux, `tailscale serve` ອາດຈະຕ້ອງການ `sudo tailscale set --operator=$USER`.
5. ຖ້າມີໂມເດລຫາຍໄປ: ການເຂົ້າສູ່ລະບົບຂອງມັນເປັນຕົວແປທີ່ມີຢູ່ແຕ່ໃນໄຟລ໌ຂອງ shell ເອງບໍ່? ຖ້າແມ່ນ ກໍຕ້ອງໃສ່ໄວ້ໃນໄຟລ໌ environment ນຳ.

ການຣີສະຕາດ pi-web ຈະຢຸດການແລ່ນທີ່ມັນເປີດໄວ້. ຖ້າເຈົ້າເປັນໜຶ່ງໃນນັ້ນ, ໃຫ້ບອກຜູ້ໃຊ້ຣີສະຕາດດ້ວຍ `/pi-web restart` ແທນ.

[ແກ້ໄຂບັນຫາທີ່ພົບເລື້ອຍ](troubleshooting.md) ມີວິທີແກ້ໄຂ, ແລະ [ຕົວເລືອກ, ຕົວແປ ແລະ ໄຟລ໌](configuration.md) ມີ path ທັງໝົດ.
