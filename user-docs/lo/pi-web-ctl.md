# ໃຫ້ pi ຄວບຄຸມ pi-web

pi ສາມາດໃຊ້ pi-web ແທນເຈົ້າໄດ້. ໃນເຊດຊັນໃດກໍໄດ້, ບອກສິ່ງທີ່ເຈົ້າຕ້ອງການ:

- "ເລີ່ມເຊດຊັນໃນ ~/blog ແລ້ວບອກໃຫ້ມັນຮ່າງໂພສຂອງອາທິດນີ້."
- "ເພີ່ມຕາຕະລາງເວລາຕອນ 2 ໂມງເຊົ້າ ຕາມເວລາສິງກະໂປ ເພື່ອກວດການສຳຮອງຂໍ້ມູນ."
- "ປ່ຽນຊື່ເຊດຊັນນີ້ເປັນ inbox triage."
- "ຕອນນີ້ມີຫຍັງກຳລັງແລ່ນຢູ່ໃນທຸກເຄື່ອງຂອງຂ້ອຍ?"
- "ຂຽນອັນນີ້ໄວ້ໃນບັນທຶກ."

ອັນນີ້ເຮັດວຽກຜ່ານ skill ທີ່ມາພ້ອມກັບ[ແພັກເກດຂອງ pi](install.md). ຖ້າ pi ບໍ່ໄດ້ນຶກເຖິງມັນເອງ, ໃຫ້ຂຶ້ນຕົ້ນຂໍ້ຄວາມຂອງເຈົ້າດ້ວຍ `/skill:pi-web`.

## ເຄື່ອງມືແບບຄຳສັ່ງ (command line)

skill ນີ້ໃຊ້ `pi-web-ctl`, ແລະ ສະຄຣິບຂອງເຈົ້າເອງກໍໃຊ້ມັນໄດ້ຄືກັນ. ມັນຕ້ອງການ Python 3 ແລະ pi-web ທີ່ກຳລັງແລ່ນຢູ່. ມັນຢູ່ໃນ `~/.pi/agent/bin`, ເຊິ່ງ pi ຮູ້ຈັກ ແຕ່ terminal ຂອງເຈົ້າອາດຈະບໍ່ຮູ້ຈັກ. ເພີ່ມໂຟນເດີນີ້ສຳລັບ terminal ນີ້, ຫຼື ໃສ່ແຖວນີ້ໄວ້ໃນ `~/.bashrc` ຫຼື `~/.zshrc`:

```bash
export PATH="$HOME/.pi/agent/bin:$PATH"
```

ຈາກນັ້ນ:

```bash
pi-web-ctl --help
pi-web-ctl session --help
pi-web-ctl session send --help
```

ຜົນລັບທີ່ອອກມາເປັນ JSON, ຍົກເວັ້ນບ່ອນທີ່ help ບອກເປັນຢ່າງອື່ນ.

### ເຊດຊັນ

```bash
pi-web-ctl session list --limit 5
pi-web-ctl session new --project ~/code/blog --message "Draft this week's post"
pi-web-ctl session send "blog post" --message "Make it shorter" --wait
pi-web-ctl session read "blog post" --last 4
```

ເຈົ້າສາມາດລະບຸເຊດຊັນດ້ວຍຊື່ ຫຼື ບາງສ່ວນຂອງຊື່, ດ້ວຍ ID ຫຼື ຕົວອັກສອນທຳອິດຂອງ ID, ຫຼື ໃຊ້ `current` ຈາກພາຍໃນ pi. ຖ້າກົງກັນຫຼາຍອັນ, ເຈົ້າຈະໄດ້ລາຍການໃຫ້ເລືອກ.

ວິທີທີ່ເຊດຊັນຕ່າງໆເຮັດວຽກຮ່ວມກັນ ແລະ ວິທີທີ່ເຊດຊັນໜຶ່ງຈັດການເຊດຊັນອື່ນ ມີໜ້າຂອງມັນເອງ: [ເຊດຊັນດຽວຈັດການເຊດຊັນອື່ນ](manage-sessions.md).

`--wait` ຈະລໍຖ້າຄຳຕອບ ແລ້ວພິມອອກມາ. `--queue` ຈະສົ່ງຂໍ້ຄວາມເມື່ອການແລ່ນປັດຈຸບັນຈົບແລ້ວ.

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

ເພີ່ມ `--machine NAME` ເພື່ອແລ່ນຄຳສັ່ງໃນໜຶ່ງໃນ[ເຄື່ອງອື່ນຂອງເຈົ້າ](machines.md). `--machine all` ໃຊ້ໄດ້ກັບ `session list` ແລະ `project list`.

```bash
pi-web-ctl machine list
pi-web-ctl session list --machine homelab
pi-web-ctl project list --machine all
```

## ສິ່ງທີ່ມັນຖາມກ່ອນເຮັດ

ການລຶບເຊດຊັນ, ໂຄງການ ຫຼື ຮູບແບບ, ການເອົາເຄື່ອງອອກຈາກລາຍການ, ແລະ ການອັບເດດ ຫຼື ຣີສະຕາດ pi-web ຕ້ອງໃຊ້ `--yes`. ການລຶບຕາຕະລາງເວລາ ຫຼື ຄອມເມັນບໍ່ຕ້ອງໃຊ້. skill ບອກ pi ໃຫ້ໃຊ້ມັນໄດ້ກໍຕໍ່ເມື່ອເຈົ້າຕົກລົງກັບການກະທຳນັ້ນໂດຍສະເພາະແລ້ວເທົ່ານັ້ນ.

pi ຍັງສາມາດເຮັດທຸກຢ່າງທີ່ເຄື່ອງມືຂອງມັນອະນຸຍາດ. `--yes` ປ້ອງກັນຄວາມຜິດພາດ, ບໍ່ໄດ້ປ້ອງກັນຄົນທີ່ເຂົ້າເຖິງຄອມພິວເຕີຂອງເຈົ້າໄດ້.

## endpoint ອື່ນໆ

`pi-web-ctl api` ເອີ້ນ HTTP API ໂດຍກົງ, ດ້ວຍໂທເຄັນຂອງເຈົ້າ:

```bash
pi-web-ctl api GET /api/version
```

[ລາຍການ endpoint](https://github.com/ygncode/pi-web/blob/main/docs/architecture/backend.md#http-handler-map) ເປັນສ່ວນໜຶ່ງຂອງເອກະສານສຳລັບນັກພັດທະນາ. ມັນອາດປ່ຽນແປງລະຫວ່າງເວີຊັນຕ່າງໆ.
