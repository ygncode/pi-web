# Gumamit ng terminal sa browser

May totoong terminal ang pi-web, sa ibaba ng chat. Gamitin ito para ikaw mismo ang tumingin sa isang bagay, magpatakbo ng dev server o mag-type ng password, nang hindi umaalis sa page.

> **Lahat ng makakagamit ng iyong pi-web ay makakagamit ng terminal,** taglay ang mga karapatan mo sa computer na iyon. Hindi sakop nito ang mga limitasyong na-set up mo sa loob ng pi. [Higit pa tungkol diyan](security.md#the-terminal-and-commands)

## Buksan ito

- **Sa computer o tablet na naka-landscape:** i-click ang button na **>_** sa itaas, o pindutin ang `` Ctrl+` ``, sa Mac din.
- **Sa phone o tablet na naka-portrait:** piliin ang **Terminal** sa menu ng session (**⋯**). Sasakupin nito ang buong screen.

Magsisimula ang unang shell pagbukas mo ng terminal, sa folder ng session. Ito ang shell na karaniwan mong ginagamit, o PowerShell sa Windows.

| Para | Gawin ito |
|---|---|
| Magbukas ng isa pang shell | I-click ang **+**. Hanggang 8 ang puwedeng tumakbo nang sabay |
| Pataasin ang panel | I-drag ang itaas na gilid nito, o i-click ang **Buong laki** |
| Itago ang panel | I-click ang arrow sa kanan, sa phone ang **✕**. Patuloy na tatakbo ang mga shell |
| Tapusin ang isang shell | I-click ang basurahan, o i-type ang `exit`. Sa phone, nasa menu na **⋯** ang **Tapusin ang terminal** |

Gumagana ang copy at paste gaya sa ibang terminal. Sa Linux at Windows, nagko-copy ang `Ctrl+C` kung may napiling text, at pinapahinto ang program kung wala.

Sa touch screen, may mga dagdag na key para sa Esc, Tab, Ctrl, Alt at mga arrow, at mga button para mag-copy at mag-paste. Ipinapakita ng button na pang-copy ang output bilang text, para makapili ka ng bahagi nito.

## Magpakita ng isang bagay kay pi

Hindi nakikita ni pi ang terminal. Para may maipakita sa kanya, piliin ang text at piliin ang **Idagdag sa chat**. Mapupunta ito sa message box bilang quote, at maisusulat mo ang tanong mo sa ibaba nito.

Kung gusto mong magpatakbo ng isang command at lumabas ang output sa chat, i-type na lang ang [`!` at ang command](chat.md#run-a-command-yourself) sa message box.

## Gaano katagal tumatakbo ang shell

Patuloy na tumatakbo ang shell kapag itinago mo ang panel, isinara ang page o naputol ang koneksyon. Bumalik ka mamaya, kahit mula sa ibang device, at nandoon pa rin ito kasama ang pinakabagong output nito. Pinaghahatian ng lahat ng session sa iisang folder ang mga shell nila.

Natatapos ang shell kapag

- tinapos mo ito, o nag-type ka ng `exit`
- in-off mo ang terminal
- huminto, nag-restart o nag-update ang pi-web, maliban kung napapanatili ito gaya ng nakasaad sa ibaba

### Sa Linux, tuloy ang mga shell habang nagre-restart ang pi-web

Simula sa beta.63, patuloy na tumatakbo ang iyong mga shell at ang mga program sa loob nito habang nagre-restart, nag-a-update o nagka-crash ang pi-web. Kumokonekta ulit sa kanila ang page. Kailangan nito ng pi-web na tumatakbo bilang systemd service, gaya ng pagka-set up ng installer.

- Ang shell na binuksan mo sa mas lumang bersyon ay matatapos pa rin sa pag-update sa beta.63.
- Tinatapos ng `/pi-web stop` at ng pag-uninstall ang lahat ng shell. Natatapos din ang mga ito kung 10 minutong wala ang pi-web, at kapag nag-restart ang computer.
- Sa beta.63, binibilang din ng [window ng update](install.md#update) ang mga shell na magpapatuloy. Simula sa beta.64, ang mga matatapos lang ang binibilang nito.

Sa macOS, sa Windows at sa pi-web na ikaw mismo ang nagpatakbo, natatapos ang lahat ng shell kasabay ng pi-web.

## I-off ito

Naka-on ang terminal bilang default. Walang shell na magsisimula hangga't walang nagbubukas nito. Para i-off ito, buksan ang **Mga Setting → Terminal**. Tatapusin din nito ang lahat ng bukas na shell.

Hindi ito lock: ang sinumang makakagamit ng iyong pi-web ay maaaring mag-on nito ulit.

## Mabuting malaman

- Sa pi-web, tumatakbo lang ang terminal sa computer na ang pi-web ang binuksan mo. Walang button ng terminal doon ang session na nasa [ibang machine](machines.md). May sariling mga terminal ang [website ng piremotecontrol](remote-access.md#open-a-terminal-through-the-website) para sa mga nakakonektang computer.
- Hindi nase-save sa session ang ginagawa mo sa terminal.
- Gumagana ang pi sa terminal na ito gaya sa kahit anong terminal. [Magpalipat-lipat sa terminal at browser](terminal.md)
