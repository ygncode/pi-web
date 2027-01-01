# Pumili ng mga model at magdagdag ng mga MCP server

Ginagamit ng pi-web ang mga model at login na mayroon ka sa pi. Wala itong sariling mga account o key.

## Mag-log in sa isang provider

Mag-log in gamit ang pi sa terminal:

```bash
pi
```

I-type doon ang `/login` at pumili ng provider. Lalabas pagkatapos ang mga model sa pi-web. Kung hindi, i-reload ang listahan gamit ang button sa itaas ng menu ng model. Nasa pi ang [listahan ng mga provider](https://pi.dev/docs/latest/providers), at ipinapaliwanag din nito kung paano gumamit ng [model sa sarili mong computer](https://pi.dev/docs/latest/models).

## Piliin ang model para sa mga bagong session

Itinatakda ng **Mga Setting → Default na model** ang model at ang antas ng pag-iisip na gagamitin sa simula ng mga bagong session. Binabago nito ang mismong setting ng pi, kaya nalalapat din ito sa terminal.

Para palitan ang model sa isang session, i-click ang pangalan nito sa ibaba ng kahon ng mensahe. [Higit pa tungkol dito](chat.md#switch-the-model-or-the-thinking-level)

Puwede kang pumili ng hiwalay na model para sa [mga pangalan ng session](sessions.md#names) at para sa [pagpapaliwanag ng diff](review-changes.md#ask-for-an-explanation).

## Magdagdag ng MCP server

Nagbibigay ang mga [MCP](https://modelcontextprotocol.io) server ng dagdag na tool sa pi, halimbawa para sa kalendaryo, database o issue tracker.

Kailangan nito ang pi 0.99 o mas bago.

1. Buksan ang **Mga Setting → Mga MCP Server** at piliin ang **Magdagdag ng server**.
2. Bigyan ito ng pangalang binubuo ng mga letra, numero, `_` at `-`.
3. Piliin ang uri:
   - Ang **Local command** ay nagpapatakbo ng program sa computer na ito. Ilagay ang program sa **Command**, at ang bawat argument sa sarili nitong linya.
   - Ang **Remote URL** ay kumokonekta sa isang server sa network. Madalas na nagtatapos sa `/mcp` ang address.
4. Sumulat ng isang pangungusap tungkol sa kung ano ang iniaalok ng server. Nakakatulong ito sa pi na mahanap ang mga tool.
5. I-save.

Magagamit agad ang mga tool sa mga bagong session. Sa session na bukas na, ipadala ang `/reload`: magsisimula ulit ang pi para sa session na ito, na may parehong model at antas ng pag-iisip.

Kung tumatakbo ang session sa [ibang machine](machines.md) na may pi-web beta.48 o mas luma, mapupunta sa model ang `/reload` bilang karaniwang mensahe. I-update muna ang pi-web doon.

Para sa mga key, gamitin ang `${NAME}` para magbasa ng environment variable, nang sa gayon ay wala sa file ang key. Ang mga key na tina-type mo ay iniimbak, at ipinapakita bilang `********` pagkatapos.

Magagamit ang mga server na ito sa bawat proyekto. Nakaimbak ang mga ito sa `~/.pi/agent/mcp.json`, na sariling file ng pi; puwede mo rin itong i-edit nang mano-mano. Kung kailangan ng server ng pag-sign in, gawin ito gamit ang pi, sa terminal: tingnan ang [page ng pi tungkol sa MCP](https://pi.dev/docs/latest/mcp).

Hindi ipinapakita rito ang mga server na nasa `.pi/mcp.json` ng isang proyekto.
