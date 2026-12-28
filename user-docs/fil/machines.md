# Gamitin ang pi sa ilang machine

Kayang ipakita at ituloy ng isang pi-web ang mga session ng pi sa iba mo pang computer, halimbawa sa isang desktop at sa isang home server. Bubuksan mo ang pi-web sa isang machine, at kokonekta ito sa iba sa pamamagitan ng Tailscale.

[![Sa iisang sidebar na may dalawang machine, binubuksan ang isang session sa pangalawang machine at sumasagot ito sa tanong](../assets/media/machines-poster-dark.webp)](../assets/media/machines-dark.mp4)

May sariling mga session, file, tool at login sa model ang bawat machine. Walang kinokopya sa pagitan nila.

> **Sinumang makakagamit sa pi-web na ito ay makakapagpatakbo ng mga command sa bawat machine na idaragdag mo rito.** Mga machine na pag-aari mo lang ang idagdag, at panatilihing lihim ang parehong token. Isang direksyon lang ang access: hindi magagamit ng machine na idinagdag mo ang machine na ito.

## Magdagdag ng machine

**Sa machine na gusto mong idagdag:**

1. I-install ang pi at mag-log in sa isang model provider.
2. I-install ang Tailscale at sumali sa parehong network.
3. [I-install ang pi-web](install.md).
4. Sa pi, i-type ang `/pi-web status` para makuha ang address nito at ang `/pi-web token` para sa token nito. Gamitin ang `remote:` na address, nang wala ang `?token=` at ang kasunod nito. Ganito ang itsura: `https://machine.tailnet.ts.net:31415`.

**Sa machine kung saan mo binubuksan ang pi-web:**

1. Buksan ang **Mga Setting → Mga Machine** at piliin ang **Magdagdag ng machine**.
2. Ilagay ang address at ang token ng isa pang machine.
3. Piliin ang **Subukan ang koneksyon**, pagkatapos ay i-save.

Kailangan ng pi-web na ito ng sarili nitong token. Gumagawa ng isa ang installer. Kung walang ipinapakita ang `/pi-web token`, itakda ito gamit ang `/pi-web set-token TOKEN` at saka patakbuhin ang `/pi-web restart`.

## Magpalipat-lipat sa mga machine

May button na ngayon para sa machine sa ibaba ng sidebar, katabi ng gear ng mga setting sa tab na Mga Proyekto. Kapag nakasara ang sidebar, nasa itaas ito ng page.

![Ang menu ng machine sa ibaba ng sidebar, na may "Lahat ng machine", ang machine na ito at isang nakakonektang machine](../assets/media/machines-dark.webp)

- Ipinapakita ng **Lahat ng machine** ang mga proyekto at session ng bawat machine sa iisang sidebar, at hinahanap ng `⌘K` ang lahat ng ito.
- Pumili ng isang machine para iyon lang ang makita. Tinatandaan ng browser ang pinili mo.

Sinasabi ng message box kung sa aling machine tumatakbo ang session. Ang mga file, git, note, model at MCP server nito ay ang sa machine na iyon.

Puwede kang magbukas ng mga session ng magkakaibang machine sa magkakaibang tab. Gamitin ang Tailscale address para dito: sa `http://127.0.0.1`, maaaring hindi na mag-load ang browser pagdating sa pangatlong tab.

Puwede ring magsimula at tumingin ng mga session sa iba mo pang machine ang isang session. [Isang session, namamahala sa iba](manage-sessions.md#on-your-other-machines)

## Mga Setting

Sakop ng **Mga Setting** sa pi-web na binuksan mo ang lahat ng machine:

- **Isang setting para sa lahat:** tema, mga font, wika, mga notification at kung ano ang ipinapakita ng mga session.
- **Isa sa bawat machine:** default na model, mga MCP server, mga iskedyul, mga pamagat ng session at ilan pa. Piliin ang machine sa itaas ng section.

Hindi mo mababago ang mga setting ng machine na offline.

## Katayuan ng machine

| Katayuan | Ang gagawin |
|---|---|
| Handa na | Wala |
| Offline | Tiyaking naka-on ang machine, nakakonekta sa Tailscale at pinapatakbo ang pi-web. Patuloy na gumagana ang iba |
| Tinanggihan ang token | Nagbago ang token nito. I-edit ang machine at ilagay ang bago |
| Kailangang i-update ang pi-web | I-update ito, tingnan sa ibaba |
| Walang magagamit na model ang pi | Mag-log in sa isang model provider sa pi sa machine na iyon |

## I-update ang pi-web sa iyong mga machine

Ipinapakita ng **Mga Setting → Mga Machine** ang bersyon ng bawat machine. Naghahanap ng bago ang **Maghanap ng update**, ina-update ng **I-update** ang isang machine, at ina-update ng **I-update lahat** ang bawat machine na nangangailangan nito. Puwede mong isara ang page habang ginagawa ito.

- Magre-restart ang pi-web sa bawat machine, na **magpapahinto sa mga run na sinimulan nito roon**. Makikita mo kung ilan bago ka mag-confirm.
- Kung may ibang session na magsimula sa pagitan, hindi magre-restart ang pi-web, para hindi ito mahinto. Mag-update ulit mamaya.
- Huling ina-update ng **I-update lahat** ang machine na kinaroroonan mo. Kapag may isang update na pumalya, hihinto ito roon at ipapakita kung bakit.
- Hindi isinasama ang mga machine na offline, tinatanggihan ang token o nagpapatakbo ng development build.
- Kung mano-mano mong sinimulan ang pi-web sa isang machine, simulan itong muli roon pagkatapos ng update.

## I-off ang mga page ng isang machine

Ang machine na ginagamit mo lang sa pamamagitan ng ibang pi-web ay hindi nangangailangan ng sariling mga page. Sa **headless** mode, patuloy itong gumagana para sa pangunahin mong pi-web, pero walang ipinapakitang page at login ang sarili nitong address.

1. Idagdag muna ang machine sa pangunahin mong pi-web, at tiyaking **Handa na** ito.
2. Sa machine na iyon, idagdag ang linyang ito sa `~/.config/pi-web/env`:

   ```text
   PI_WEB_HEADLESS=1
   ```

3. I-type ang `/pi-web restart` sa pi roon. Pahihintuin nito ang mga run na sinimulan ng pi-web sa machine na iyon.

Para bawiin ito, alisin ang linya at mag-restart ulit. Habang naka-off ang pangunahin mong pi-web, hindi mo maa-access mula sa browser ang isang headless na machine. Gumagana pa rin ang pi sa terminal nito.

## Alisin ang isang machine

Inaalis ng **Alisin ang** sa **Mga Setting → Mga Machine** ang isang machine sa listahan. Nananatili sa machine na iyon ang mga session nito.

Hindi alam ng isa pang machine na inalis na ito. Kung nawala ang computer kung saan mo ito idinagdag, palitan ang token sa mga machine na naaabot ng computer na iyon, at i-restart ang pi-web doon. Naka-store ang mga token na inilagay mo sa `~/.pi/agent/pi-web/machines.json`, na ang user mo lang ang makakabasa.
