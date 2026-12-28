# ໃຫ້ AI ແກ້ໄຂການຕິດຕັ້ງຂອງເຈົ້າ

ຖ້າ pi-web ໃຊ້ບໍ່ໄດ້, pi ຫຼື coding agent ໂຕອື່ນໃນຄອມພິວເຕີເຄື່ອງນັ້ນ ມັກຈະຊອກຫາສາເຫດໄດ້. ສົ່ງຂໍ້ຄວາມນີ້ໃຫ້ມັນ:

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

ຕ້ອງເປັນ agent ທີ່ແລ່ນຄຳສັ່ງຢູ່ເຄື່ອງນັ້ນໄດ້ ເຊັ່ນ pi ເອງ. ເວັບໄຊແຊັດເຮັດໄດ້ແຕ່ເດົາ.

## ບັນທຶກສຳລັບ agent

ຜູ້ໃຊ້ຕິດຕັ້ງ pi-web ດ້ວຍ `pi install npm:@ygncode/pi-web@beta`. ຄຳສັ່ງນັ້ນຈະແລ່ນ [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh), ຫຼື [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1) ໃນ Windows. ບອກຜູ້ໃຊ້ວ່າມີຫຍັງຜິດ ແລະ ເຈົ້າຢາກເຮັດຫຍັງກັບມັນ, ແລ້ວລໍຖ້າໃຫ້ເຂົາເຫັນດີກ່ອນຈຶ່ງປ່ຽນແປງສິ່ງໃດ. ຫ້າມສະແດງຄ່າຂອງ `PI_WEB_TOKEN` ຫຼື ຕົວແປອື່ນໃນໄຟລ໌ environment ເດັດຂາດ.

**ການຕິດຕັ້ງທີ່ໃຊ້ງານໄດ້ມີຫຍັງແດ່**

- ໂປຣແກຣມ: `~/.pi/agent/bin/pi-web`, ຫຼື `/usr/local/bin/pi-web` ສຳລັບການຕິດຕັ້ງທີ່ບໍ່ມີ pi. `pi-web -version` ຈະສະແດງເວີຊັນ.
- ໄຟລ໌ສະຖານະໃນຂະນະທີ່ມັນແລ່ນ: `~/.pi/agent/pi-web/pi-web-state.json`, ມີ port, process ID ແລະ ທີ່ຢູ່ Tailscale.
- ມີການຕອບກັບຢູ່ `http://127.0.0.1:31415`. HTTP 401 ຖືວ່າປົກກະຕິ: ໝາຍຄວາມວ່າມີການຕັ້ງໂທເຄັນໄວ້.
- ໂຟນເດີ `~/.pi/agent/sessions`. pi-web ຈະປິດໂຕພ້ອມ error ຈົນກວ່າ pi ຈະສ້າງໂຟນເດີນີ້.
- ໄຟລ໌ environment `~/.config/pi-web/env`, ມີ `PI_WEB_TOKEN` ແລະ `PATH` ທີ່ມີ `pi` ຢູ່ໃນນັ້ນ.

**ມັນຖືກເປີດແນວໃດ**

| ລະບົບ | ເປີດໂດຍ | Log |
|---|---|---|
| macOS | launchd, [com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | systemd user service, [pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | Run key, `~/.config/pi-web/pi-web-start.vbs` | ບໍ່ມີ |

**ສິ່ງທີ່ຕ້ອງກວດ ຕາມລຳດັບນີ້**

1. Process ກຳລັງແລ່ນຢູ່ບໍ, ແລະ ແຖວສຸດທ້າຍຂອງ log ຂຽນວ່າແນວໃດ?
2. Port ນັ້ນເປັນຂອງ pi-web, ຫຼື ຂອງໂປຣແກຣມອື່ນ?
3. Service ຊອກຫາ `pi` ພົບບໍ? ປຽບທຽບ `PATH` ໃນໄຟລ໌ environment ກັບ `command -v pi`.
4. ຖ້າມີແຕ່ອຸປະກອນອື່ນທີ່ເຊື່ອມຕໍ່ບໍ່ໄດ້: `tailscale status` ໃຊ້ໄດ້ບໍ, `tailscale serve status` ມີ port ນັ້ນຢູ່ບໍ, ແລະ MagicDNS ກັບ HTTPS ເປີດໃຊ້ຢູ່ `https://login.tailscale.com/admin/dns` ແລ້ວບໍ? ໃນ Linux, `tailscale serve` ອາດຕ້ອງໃຊ້ `sudo tailscale set --operator=$USER`.
5. ຖ້າບໍ່ເຫັນ model ໃດໜຶ່ງ: ການ login ຂອງມັນເປັນຕົວແປທີ່ມີຢູ່ແຕ່ໃນໄຟລ໌ຂອງ shell ເອງບໍ? ຖ້າແມ່ນ ກໍຕ້ອງໃສ່ໄວ້ໃນໄຟລ໌ environment ນຳ.

ການ restart pi-web ຈະຢຸດການແລ່ນຕ່າງໆທີ່ມັນໄດ້ເລີ່ມໄວ້. ຖ້າເຈົ້າເປັນໜຶ່ງໃນນັ້ນ, ໃຫ້ບອກຜູ້ໃຊ້ restart ດ້ວຍ `/pi-web restart` ແທນ.

[ການແກ້ໄຂບັນຫາ](troubleshooting.md) ມີວິທີແກ້ບັນຫາທີ່ພົບເລື້ອຍ, ແລະ [ການຕັ້ງຄ່າ](configuration.md) ມີ path ທັງໝົດ.
