# ໃຫ້ pi ຄວບຄຸມ pi-web

pi ໃຊ້ pi-web ແທນເຈົ້າໄດ້. ໃນເຊດຊັນໃດກໍໄດ້, ພຽງແຕ່ບອກສິ່ງທີ່ເຈົ້າຕ້ອງການ:

- "ເລີ່ມເຊດຊັນໃໝ່ໃນ ~/blog ແລ້ວໃຫ້ມັນຮ່າງໂພສຂອງອາທິດນີ້."
- "ເພີ່ມຕາຕະລາງເວລາຕອນຕີ 2 ເວລາສິງກະໂປ ເພື່ອກວດເບິ່ງຂໍ້ມູນສຳຮອງ."
- "ປ່ຽນຊື່ເຊດຊັນນີ້ເປັນ ຄັດແຍກກ່ອງຈົດໝາຍ."
- "ມີຫຍັງກຳລັງແລ່ນຢູ່ໃນທຸກເຄື່ອງຂອງຂ້ອຍ?"
- "ເຄື່ອງຂອງຂ້ອຍເຮັດວຽກໜັກປານໃດ?"
- "ຂຽນອັນນີ້ໃສ່ບັນທຶກ."

ສິ່ງນີ້ເຮັດໄດ້ຍ້ອນ skill ທີ່ມາພ້ອມກັບ [ແພັກເກດ pi](install.md). ຖ້າ pi ບໍ່ໄດ້ນຶກເຖິງມັນເອງ, ໃຫ້ເລີ່ມຂໍ້ຄວາມຂອງເຈົ້າດ້ວຍ `/skill:pi-web`.

## ເຄື່ອງມືແຖວຄຳສັ່ງ

skill ນີ້ໃຊ້ `pi-web-ctl`, ແລະ ສະຄຣິບຂອງເຈົ້າເອງກໍໃຊ້ມັນໄດ້ຄືກັນ. ມັນຕ້ອງມີ Python 3 ແລະ pi-web ທີ່ກຳລັງແລ່ນຢູ່. ມັນຢູ່ໃນ `~/.pi/agent/bin`, ເຊິ່ງ pi ຮູ້ຈັກ ແຕ່ເທີມິນອນຂອງເຈົ້າອາດບໍ່ຮູ້ຈັກ. ເພີ່ມໂຟນເດີນີ້ສຳລັບເທີມິນອນປັດຈຸບັນ, ຫຼື ໃສ່ແຖວນີ້ໄວ້ໃນ `~/.bashrc` ຫຼື `~/.zshrc`:

```bash
export PATH="$HOME/.pi/agent/bin:$PATH"
```

ຈາກນັ້ນ:

```bash
pi-web-ctl --help
pi-web-ctl session --help
pi-web-ctl session send --help
```

ຜົນທີ່ໄດ້ເປັນ JSON, ຍົກເວັ້ນບ່ອນທີ່ຄຳແນະນຳຂອງຄຳສັ່ງບອກໄວ້ເປັນຢ່າງອື່ນ.

### ເຊດຊັນ

```bash
pi-web-ctl session list --limit 5
pi-web-ctl session new --project ~/code/blog --message "Draft this week's post"
pi-web-ctl session send "blog post" --message "Make it shorter" --wait
pi-web-ctl session read "blog post" --last 4
```

ເຈົ້າລະບຸເຊດຊັນໄດ້ດ້ວຍຊື່ຂອງມັນ ຫຼື ບາງສ່ວນຂອງຊື່, ດ້ວຍ ID ຫຼື ຕົວອັກສອນທຳອິດໆຂອງ ID, ຫຼື ໃຊ້ `current` ເມື່ອຢູ່ພາຍໃນ pi. ຖ້າມີຫຼາຍເຊດຊັນທີ່ກົງກັນ, ເຈົ້າຈະໄດ້ລາຍການໃຫ້ເລືອກ.

ວິທີທີ່ເຊດຊັນເຮັດວຽກຮ່ວມກັນ ແລະ ວິທີທີ່ເຊດຊັນໜຶ່ງຈັດການເຊດຊັນອື່ນ ມີໜ້າຂອງມັນເອງ: [ເຊດຊັນໜຶ່ງຈັດການເຊດຊັນອື່ນ](manage-sessions.md).

`--wait` ລໍຖ້າຄຳຕອບ ແລ້ວພິມມັນອອກມາ. `--queue` ສົ່ງຂໍ້ຄວາມເມື່ອການເຮັດວຽກຮອບປັດຈຸບັນຈົບລົງແລ້ວ.

### ຕາຕະລາງເວລາ

```bash
pi-web-ctl schedule create --name "Morning brief" --daily --hour 7 --timezone Europe/Berlin \
  --project ~/assistant --instructions "Read tasks.md and tell me what matters today."
pi-web-ctl schedule run "Morning brief"
pi-web-ctl schedule runs "Morning brief"
```

### ການຕັ້ງຄ່າ, ຮູບແບບ ແລະ ບັນທຶກ

```bash
pi-web-ctl settings get
pi-web-ctl settings set theme nord
pi-web-ctl theme add forest --file forest.css --use
pi-web-ctl notes append --text "Ask Sam about the logo"
```

### ເຄື່ອງອື່ນ

ເພີ່ມ `--machine NAME` ເພື່ອແລ່ນຄຳສັ່ງຢູ່ໃນ[ເຄື່ອງອື່ນຂອງເຈົ້າ](machines.md)ເຄື່ອງໃດໜຶ່ງ. `--machine all` ໃຊ້ໄດ້ກັບ `session list` ແລະ `project list`.

```bash
pi-web-ctl machine list
pi-web-ctl session list --machine homelab
pi-web-ctl project list --machine all
pi-web-ctl machine usage all
```

`machine usage` ສະແດງ CPU, ໜ່ວຍຄວາມຈຳ ແລະ ພື້ນທີ່ດິສກ໌ທີ່ຍັງວ່າງ. ໃສ່ຊື່ເຄື່ອງ ຫຼື `all` ໃຫ້ມັນ. ຖ້າບໍ່ໃສ່ຊື່, ມັນໝາຍເຖິງຄອມພິວເຕີເຄື່ອງນີ້.

## ສິ່ງທີ່ມັນຖາມກ່ອນລົງມືເຮັດ

ການລຶບເຊດຊັນ, ໂຄງການ ຫຼື ຮູບແບບ, ການເອົາເຄື່ອງອອກຈາກລາຍການ, ແລະ ການອັບເດດ ຫຼື ຣີສະຕາດ pi-web ຕ້ອງໃສ່ `--yes`. ການລຶບຕາຕະລາງເວລາ ຫຼື ຄຳເຫັນ ບໍ່ຕ້ອງໃສ່. ເມື່ອໃຊ້ `--machine`, ການອັບເດດຈະຖືກປະຕິເສດ ຖ້າຍັງມີເຊດຊັນກຳລັງແລ່ນ ຫຼື ເທີມິນອນເປີດຢູ່ໃນເຄື່ອງນັ້ນ. ມັນຈະສະແດງລາຍການເຫຼົ່ານັ້ນ, ແລະ ເຈົ້າຕົກລົງແຕ່ລະຢ່າງດ້ວຍ `--stop-sessions` ແລະ `--end-terminals`. skill ບອກ pi ໃຫ້ໃຊ້ມັນສະເພາະຫຼັງຈາກທີ່ເຈົ້າໄດ້ຕົກລົງກັບການກະທຳນັ້ນໂດຍກົງແລ້ວເທົ່ານັ້ນ.

pi ຍັງເຮັດໄດ້ທຸກຢ່າງທີ່ເຄື່ອງມືຂອງມັນອະນຸຍາດ. `--yes` ປ້ອງກັນຄວາມຜິດພາດ, ບໍ່ໄດ້ປ້ອງກັນຄົນທີ່ເຂົ້າເຖິງຄອມພິວເຕີຂອງເຈົ້າໄດ້.

## endpoint ອື່ນໆ

`pi-web-ctl api` ເອີ້ນໃຊ້ HTTP API ໂດຍກົງ, ດ້ວຍໂທເຄັນຂອງເຈົ້າ:

```bash
pi-web-ctl api GET /api/version
```

[ລາຍການ endpoint](https://github.com/ygncode/pi-web/blob/main/docs/architecture/backend.md#http-handler-map) ເປັນສ່ວນໜຶ່ງຂອງເອກະສານສຳລັບນັກພັດທະນາ. ມັນອາດປ່ຽນແປງລະຫວ່າງເວີຊັນ.
