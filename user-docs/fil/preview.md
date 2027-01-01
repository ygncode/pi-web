# I-preview ang tumatakbong app

Gumagawa ang pi ng website, at gusto mo itong tingnan sa iyong telepono. Binubuksan ng **Preview** sa iyong browser ang isang app na tumatakbo sa parehong computer ng pi-web, gaya ng dev server.

## Magbukas ng app

1. I-on ang **Mga Setting → Preview**. Naka-off ito bilang default.
2. Simulan ang iyong app, halimbawa gamit ang `npm run dev` sa [terminal](browser-terminal.md), o ipagawa ito sa pi.
3. Ilagay ang port na ginagamit ng app, gaya ng `5173`, at piliin ang **Idagdag**.
4. Piliin ang **Buksan**. Magbubukas ang app sa bagong tab.

Ipinapakita ng listahan kung tumatakbo ang bawat app. Hindi nagsisimula o nagpapahinto ng mga app ang pi-web. Kung huminto ang isang app, simulan ito ulit at i-reload ang tab nito.

Tinatapos ng **Isara** ang isang preview, at tinatapos ng **Isara lahat** ang lahat ng ito. Patuloy na tatakbo ang mismong app.

## Tingnan ito sa tabi ng chat

Habang naka-on ang Preview, mayroon din nito ang bawat session sa computer na ito:

- **Sa computer o sa tablet na nakapahiga,** ito ang tab na **Preview** sa kanan. I-drag ang gilid para baguhin ang lapad. Kung masikip ang espasyo, nakatago ang listahan ng proyekto habang bukas ang tab.
- **Sa telepono o sa tablet na nakatayo,** piliin ang **Preview** sa menu ng session (**⋯**). Pupunuin nito ang screen.
- **Mag-click ng link** gaya ng `http://localhost:5173` sa chat para makita ang app na iyon sa Preview. Kung wala pa sa listahan ang app, idaragdag ito nito.

Kapag huminto ang app, sasabihin ito ng Preview, at ipapakita ulit ang app sa sandaling tumakbo ito. Ang **Ipasimula ito sa pi** ay nagsusulat ng mensahe para sa iyo, pero hindi nito ipinapadala iyon.

**Maaaring ang pi mismo ang magpakita sa iyo ng app** habang naka-on ang Preview. May lalabas na button na may pangalan ng app sa ilalim ng sagot nito. Sa computer o sa tablet na nakapahiga, kusa ring bubukas ang Preview kung tinitingnan mo ang session na iyon. Sa telepono, i-tap ang button.

Kung itinigil ng pi-web ang pagpapakita ng isang app dahil paulit-ulit nitong inaagaw ang keyboard, hindi ito maibabalik ng pi; ikaw ang makakapagbalik nito, gamit ang **Ipakita ulit** o ang button.

Kung ikaw o ang pi ay nagdagdag ng app sa isang session, magsasara ang preview nito kapag in-archive o binura mo ang session na iyon.

## Sino ang makakapagbukas nito

- **Kung may Tailscale at token,** makakapagbukas ng preview ang lahat ng device mo. Kailangang nasa Tailscale network mo ang mga ito at naka-sign in sa pi-web.
- **Kung wala ang mga ito,** sa mismong computer lang mabubuksan ang preview.

**Mga app na pinagkakatiwalaan mo lang ang i-preview.** Kung paulit-ulit na inaagaw ng app sa tabi ng chat ang keyboard habang nagta-type ka sa ibang lugar, ititigil ng pi-web ang pagpapakita nito at sasabihin ito sa iyo. Ibinabalik ito ng **Ipakita ulit**, pero mawawala na ang na-type mo sa app. Maaaring may isa o dalawang letrang makarating sa app bago iyon, at hindi napapansin ang app na dahan-dahang gumagawa nito.

Hindi kailanman pampubliko ang preview. Inilalayo ng pi-web sa app ang sarili nitong token at pag-sign in. [Higit pa tungkol sa seguridad](security.md)

## Ano ang hindi gumagana

- Mga app sa [iba mo pang machine](machines.md), at mga session doon. Buksan na lang ang pi-web ng machine na iyon.
- Mga page na may nilo-load mula sa pangalawang server sa `localhost`, halimbawa isang API sa ibang port.
- Mga serbisyo sa pag-sign in na sa `localhost` lang bumabalik.
- Live reload, kung nagtatakda ang app ng nakapirming port para dito. Kung hindi, gumagana ito.

May sariling address ang bawat app, na may port sa pagitan ng 31420 at 31519. Hindi nagbabago ang address na iyon, kaya natatandaan ng browser ang mga inimbak ng app.
