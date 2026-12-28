# ໃຫ້ pi ຄວບຄຸມ pi-web

pi ໃຊ້ pi-web ແທນເຈົ້າໄດ້. ໃນເຊສຊັນໃດກໍໄດ້, ພຽງແຕ່ບອກສິ່ງທີ່ເຈົ້າຕ້ອງການ:

- "ເລີ່ມເຊສຊັນໃນ ~/blog ແລ້ວໃຫ້ມັນຮ່າງໂພສຂອງອາທິດນີ້."
- "ເພີ່ມຕາຕະລາງເວລາຕອນ 2 ໂມງເຊົ້າມືດ ຕາມເວລາສິງກະໂປ ເພື່ອກວດການສຳຮອງຂໍ້ມູນ."
- "ປ່ຽນຊື່ເຊສຊັນນີ້ເປັນ inbox triage."
- "ມີຫຍັງກຳລັງແລ່ນຢູ່ໃນທຸກເຄື່ອງຂອງຂ້ອຍ?"
- "ຂຽນອັນນີ້ໄວ້ໃນບັນທຶກ."

ສິ່ງນີ້ເຮັດວຽກຜ່ານ skill ທີ່ມາພ້ອມກັບ[ແພັກເກດ pi](install.md). ຖ້າ pi ບໍ່ໄດ້ນຶກເຖິງມັນເອງ, ໃຫ້ຂຶ້ນຕົ້ນຂໍ້ຄວາມຂອງເຈົ້າດ້ວຍ `/skill:pi-web`.

## ເຄື່ອງມືແຖວຄຳສັ່ງ

skill ນີ້ໃຊ້ `pi-web-ctl`, ແລະ ສະຄຣິບຂອງເຈົ້າເອງກໍໃຊ້ໄດ້ຄືກັນ. ມັນຕ້ອງການ Python 3 ແລະ pi-web ທີ່ກຳລັງແລ່ນຢູ່. ມັນຢູ່ໃນ `~/.pi/agent/bin`, ເຊິ່ງ pi ຮູ້ຈັກ ແຕ່ເທີມິນອລຂອງເຈົ້າອາດບໍ່ຮູ້ຈັກ. ໃຫ້ເພີ່ມໂຟນເດີນີ້ສຳລັບເທີມິນອລນີ້, ຫຼື ໃສ່ແຖວນີ້ໃນ `~/.bashrc` ຫຼື `~/.zshrc`:

```bash
export PATH="$HOME/.pi/agent/bin:$PATH"
```

ຈາກນັ້ນ:

```bash
pi-web-ctl --help
pi-web-ctl session --help
pi-web-ctl session send --help
```

ຜົນທີ່ໄດ້ເປັນ JSON, ຍົກເວັ້ນບ່ອນທີ່ help ບອກໄວ້ເປັນຢ່າງອື່ນ.

### ເຊສຊັນ

```bash
pi-web-ctl session list --limit 5
pi-web-ctl session new --project ~/code/blog --message "Draft this week's post"
pi-web-ctl session send "blog post" --message "Make it shorter" --wait
pi-web-ctl session read "blog post" --last 4
```

ເຈົ້າລະບຸເຊສຊັນໄດ້ດ້ວຍຊື່ເລື່ອງ ຫຼື ບາງສ່ວນຂອງຊື່, ດ້ວຍ ID ຫຼື ຕົວອັກສອນຕົ້ນໆຂອງ ID, ຫຼື ໃຊ້ `current` ເມື່ອຢູ່ໃນ pi. ຖ້າກົງກັນຫຼາຍອັນ, ເຈົ້າຈະໄດ້ລາຍການໃຫ້ເລືອກ.

ວິທີທີ່ເຊສຊັນເຮັດວຽກຮ່ວມກັນ ແລະ ວິທີທີ່ເຊສຊັນໜຶ່ງຈັດການເຊສຊັນອື່ນ ມີໜ້າອະທິບາຍຕ່າງຫາກ: [ເຊສຊັນໜຶ່ງຈັດການເຊສຊັນອື່ນ](manage-sessions.md).

`--wait` ຈະລໍຖ້າຄຳຕອບ ແລ້ວພິມອອກມາ. `--queue` ຈະສົ່ງຂໍ້ຄວາມເມື່ອການແລ່ນປັດຈຸບັນສິ້ນສຸດແລ້ວ.

### ຕາຕະລາງເວລາ

```bash
pi-web-ctl schedule create --name "Morning brief" --daily --hour 7 --timezone Europe/Berlin \
  --project ~/assistant --instructions "Read tasks.md and tell me what matters today."
pi-web-ctl schedule run "Morning brief"
pi-web-ctl schedule runs "Morning brief"
```

### ການຕັ້ງຄ່າ, ທີມ ແລະ ບັນທຶກ

```bash
pi-web-ctl settings get
pi-web-ctl settings set theme nord
pi-web-ctl theme add forest --file forest.css --use
pi-web-ctl notes append --text "Ask Sam about the logo"
```

### ເຄື່ອງອື່ນ

ເພີ່ມ `--machine NAME` ເພື່ອແລ່ນຄຳສັ່ງໃນ[ເຄື່ອງອື່ນຂອງເຈົ້າ](machines.md). `--machine all` ໃຊ້ໄດ້ກັບ `session list` ແລະ `project list`.

```bash
pi-web-ctl machine list
pi-web-ctl session list --machine homelab
pi-web-ctl project list --machine all
```

## ສິ່ງທີ່ມັນຖາມກ່ອນເຮັດ

ການລຶບເຊສຊັນ, ໂຄງການ ຫຼື ທີມ, ການເອົາເຄື່ອງອອກ, ແລະ ການອັບເດດ ຫຼື ຣີສະຕາດ pi-web ຕ້ອງໃຊ້ `--yes`. ການລຶບຕາຕະລາງເວລາ ຫຼື ຄອມເມັນບໍ່ຕ້ອງໃຊ້. skill ນີ້ບອກ pi ໃຫ້ໃຊ້ມັນກໍຕໍ່ເມື່ອເຈົ້າໄດ້ຕົກລົງໃຫ້ເຮັດສິ່ງນັ້ນໂດຍສະເພາະແລ້ວເທົ່ານັ້ນ.

pi ຍັງເຮັດທຸກຢ່າງທີ່ເຄື່ອງມືຂອງມັນອະນຸຍາດໄດ້ຢູ່. `--yes` ປ້ອງກັນຄວາມຜິດພາດ, ບໍ່ໄດ້ປ້ອງກັນຄົນທີ່ເຂົ້າເຖິງຄອມພິວເຕີຂອງເຈົ້າໄດ້.

## endpoint ອື່ນໆ

`pi-web-ctl api` ຮຽກ HTTP API ໂດຍກົງ, ດ້ວຍໂທເຄັນຂອງເຈົ້າ:

```bash
pi-web-ctl api GET /api/version
```

[ລາຍການ endpoint](https://github.com/ygncode/pi-web/blob/main/docs/architecture/backend.md#http-handler-map) ເປັນສ່ວນໜຶ່ງຂອງເອກະສານສຳລັບນັກພັດທະນາ. ມັນອາດປ່ຽນແປງລະຫວ່າງເວີຊັນ.
