# Roadmap

Ginawa ang pi-web para sa dalawang uri ng user:

- **Para sa mga developer** — na palaging nasa terminal pero gustong ipagpatuloy ang mga session sa mobile, ipasa ang trabaho sa remote server, o subaybayan ang matagal matapos na mga gawain saanman.
- **Para sa mga hindi developer** — na gusto lang ng magandang AI app na gumagana. Buksan, mag-type, at simulan. Walang terminal, walang SSH, walang kalituhan. Gaya ng mga AI tool na pinakamadaling gamitin, pero may pagpipilian ng modelo at kalayaang open-source.

Narito ang mga paparating.

---

## Ngayon (naipadala na)

Live na ngayon ang lahat ng nakalista sa [talahanayan ng mga feature](README.md#what-you-can-do-with-pi-web).

Mga feature na dati ay nasa roadmap na ito at nailabas na:

| Feature | Ano ang ginagawa nito |
|---|---|
| **Steering / queue** ([#46](https://github.com/ygncode/pi-web/issues/46)) | Magpadala ng mga follow-up na tagubilin habang tumatakbo pa ang pi, o mag-queue ng mga mensahe para sa susunod na turn. |
| **Scheduler** ([#44](https://github.com/ygncode/pi-web/issues/44)) | Mag-iskedyul ng mga prompt na awtomatikong tatakbo — araw-araw na standup, buod sa umaga, paulit-ulit na gawain — mula sa pahina ng `/schedules`. |
| **Mga nako-configure na default sa display** ([#48](https://github.com/ygncode/pi-web/issues/48)) | Itakda ang gusto mong visibility para sa pag-iisip, mga tool, at mga output ng tool sa lahat ng session. |
| **Git diff** (bahagi ng [#47](https://github.com/ygncode/pi-web/issues/47)) | Tingnan ang mga hindi pa naka-commit na pagbabago sa working tree sa diff modal ng session, kasama ang mga komento sa review. |
| **`/compact`** ([#41](https://github.com/ygncode/pi-web/issues/41)) | Paikliin ang mahabang usapan mula sa context popover o sa pag-type ng `/compact`, nang hindi kailangan ng terminal. |

---

## Susunod

| # | Feature | Ano ang ginagawa nito |
|---|---|---|
| [#50](https://github.com/ygncode/pi-web/issues/50) | **Mga bot sa Telegram at Discord** | Makipag-chat sa pi sa pamamagitan ng Telegram o Discord — mainam para sa mga workflow ng personal assistant habang nasa biyahe. |
| [#49](https://github.com/ygncode/pi-web/issues/49) | **Mga insight sa paggamit** | Pagsubaybay sa token sa iba’t ibang session, pagtatantiya ng gastos, at analytics — lampas sa breakdown kada session sa menu ng session. |

---

## Nakaplano

| # | Feature | Ano ang ginagawa nito |
|---|---|---|
| [#47](https://github.com/ygncode/pi-web/issues/47) | **File Explorer** | Direktang mag-browse sa file tree ng proyekto sa pi-web. Opsyonal ito para hindi ito makasagabal. |
| [#43](https://github.com/ygncode/pi-web/issues/43) | **Mga napapasadyang shortcut** | I-remap ang bawat keyboard shortcut ayon sa nakasanayan mong galaw. |

---

## Bisyon

Pangmatagalang layunin: dapat maging **ang interface para sa pi** ang pi-web — para sa lahat.

- **Mga hindi developer** — buksan ito gaya ng alinmang app. Pumili ng modelo. Mag-type. Tapos na. Hindi na kailangang gumamit ng command line.
- **Mga developer** — makakakuha ng malalim na integration — remote handoff, mga dashboard para sa maraming session, pag-browse na may kamalayan sa git, at mga messaging bot.
- **Lahat** — magkakaroon ng kalayaang pumili ng modelo, transparency ng open-source, at UI na pinag-isipan sa bawat hakbang.

---

> 💡 May ideya ka ba? [Magbukas ng issue](https://github.com/ygncode/pi-web/issues/new) o sumali sa talakayan.
