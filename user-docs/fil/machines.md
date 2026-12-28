# Gamitin ang pi sa ilang machine

Kayang ipakita at ituloy ng isang pi-web ang mga session ng pi sa iba mo pang computer, halimbawa sa desktop at sa home server. Binubuksan mo ang pi-web sa isang machine, at kumokonekta ito sa iba gamit ang Tailscale.

[![Sa iisang sidebar na may dalawang machine, binubuksan ang isang session sa ikalawang machine at sumasagot ito ng tanong](../assets/media/machines-poster-dark.webp)](../assets/media/machines-dark.mp4)

May sariling mga session, file, tool at login sa model ang bawat machine. Walang kinokopya sa pagitan nila.

> **Sinumang makakagamit ng pi-web na ito ay makakapagpatakbo ng mga command sa bawat machine na idinagdag mo rito.** Magdagdag lang ng mga machine na pag-aari mo, at panatilihing lihim ang parehong token. Isang direksyon lang ang access: hindi magagamit ng idinagdag mong machine ang machine na ito.

## Magdagdag ng machine

**Sa machine na gusto mong idagdag:**

1. I-install ang pi at mag-log in sa isang model provider.
2. I-install ang Tailscale at sumali sa parehong network.
3. [I-install ang pi-web](install.md).
4. Sa pi, i-type ang `/pi-web status` para sa address nito at `/pi-web token` para sa token nito. Gamitin ang `remote:` na address, nang wala ang `?token=` at ang kasunod nito. Ganito ang itsura nito: `https://machine.tailnet.ts.net:31415`.

**Sa machine na pinagbubuksan mo ng pi-web:**

1. Buksan ang **Mga Setting → Mga Machine** at piliin ang **Magdagdag ng machine**.
2. Ilagay ang address at token ng isa pang machine.
3. Piliin ang **Subukan ang koneksyon**, saka i-save.

Kailangan ng pi-web na ito ng sarili nitong token. Gumagawa ang installer ng isa. Kung walang ipinapakita ang `/pi-web token`, itakda ito gamit ang `/pi-web set-token TOKEN` at saka patakbuhin ang `/pi-web restart`.

## Magpalipat-lipat sa mga machine

May button na ng machine sa ibaba ng sidebar, katabi ng gear ng mga setting sa tab na Mga Proyekto. Kapag nakasara ang sidebar, nasa itaas ito ng page.

![Ang menu ng machine sa ibaba ng sidebar, na may "Lahat ng machine", ang machine na ito at isang nakakonektang machine](../assets/media/machines-dark.webp)

- Ipinapakita ng **Lahat ng machine** ang mga proyekto at session ng bawat machine sa iisang sidebar, at hinahanap ng `⌘K` ang lahat ng ito.
- Pumili ng isang machine para iyon lang ang makita. Tatandaan ng browser ang pinili mo.

Sinasabi ng message box kung saang machine tumatakbo ang session. Sa machine na iyon galing ang mga file, git, tala, model at MCP server nito.

Puwede kang magbukas ng mga session ng iba't ibang machine sa magkakaibang tab. Gamitin ang Tailscale address para diyan: sa `http://127.0.0.1`, maaaring tumigil sa pag-load ang browser sa ikatlong tab.

Puwede ring magsimula at tumingin ang isang session ng mga session sa iba mo pang machine. [Isang session ang namamahala sa iba](manage-sessions.md#on-your-other-machines)

## Mga Setting

Saklaw ng **Mga Setting** sa binuksan mong pi-web ang lahat ng machine:

- **Iisang setting para sa lahat:** tema, mga font, wika, mga notification at kung ano ang ipinapakita ng mga session.
- **Tig-isa bawat machine:** default na model, mga MCP server, mga iskedyul, mga pamagat ng session at ilan pa. Piliin ang machine sa itaas ng seksyon.

Hindi mo mababago ang mga setting ng machine na offline.

## Status ng machine

| Status | Ang gagawin |
|---|---|
| Handa na | Wala |
| Offline | Tiyaking naka-on ang machine, nakakonekta sa Tailscale at pinapatakbo ang pi-web. Patuloy na gagana ang iba |
| Token rejected | Nagbago ang token nito. I-edit ang machine at ilagay ang bago |
| Needs a pi-web update | I-update ito, tingnan sa ibaba |
| pi has no usable model | Mag-log in sa isang model provider sa pi sa machine na iyon |

## I-update ang pi-web sa iyong mga machine

Ipinapakita ng **Mga Setting → Mga Machine** ang bersyon ng bawat machine. Ang **Maghanap ng update** ay naghahanap ng bago, ang **I-update** ay nag-a-update ng isang machine, at ang **I-update lahat** ay nag-a-update ng bawat machine na nangangailangan. Puwede mong isara ang page habang ginagawa ito.

- Nagre-restart ang pi-web sa bawat machine, kaya **titigil ang mga run na sinimulan nito roon**. Makikita mo kung ilan bago ka magkumpirma.
- Kung may ibang session na magsimula habang nangyayari ito, hindi magre-restart ang pi-web para hindi iyon matigil. Mag-update ulit mamaya.
- Huling ina-update ng **I-update lahat** ang machine na gamit mo. Kung pumalya ang isang update, titigil ito roon at ipapakita kung bakit.
- Hindi isinasama ang mga machine na offline, tumatanggi sa token nila o nagpapatakbo ng development build.
- Kung manu-mano mong sinimulan ang pi-web sa isang machine, simulan ulit ito roon pagkatapos ng update.

## I-off ang mga page ng isang machine

Ang machine na ginagamit mo lang sa pamamagitan ng ibang pi-web ay hindi kailangan ng sariling mga page. Sa **headless** mode, patuloy itong gumagana para sa pangunahin mong pi-web, pero walang page at walang login sa sarili nitong address.

1. Idagdag muna ang machine sa pangunahin mong pi-web, at tiyaking **Handa na** ito.
2. Sa machine na iyon, idagdag ang linyang ito sa `~/.config/pi-web/env`:

   ```text
   PI_WEB_HEADLESS=1
   ```

3. I-type ang `/pi-web restart` sa pi roon. Ititigil nito ang mga run na sinimulan ng pi-web doon.

Para ibalik sa dati, alisin ang linya at mag-restart ulit. Habang naka-off ang pangunahin mong pi-web, hindi mo maaabot mula sa browser ang isang headless na machine. Gagana pa rin ang pi sa terminal nito.

## Alisin ang isang machine

Tinatanggal ng **Alisin** sa **Mga Setting → Mga Machine** ang machine sa listahan. Mananatili roon ang mga session nito.

Hindi alam ng isa pang machine na inalis na ito. Kung nawala ang computer kung saan mo ito idinagdag, palitan ang token sa mga machine na naaabot nito, at i-restart ang pi-web sa mga iyon. Naka-store sa `~/.pi/agent/pi-web/machines.json` ang mga token na inilalagay mo, at ang user mo lang ang makakabasa nito.
