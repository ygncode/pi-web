# Pumili ng mga model at magdagdag ng mga MCP server

Ginagamit ng pi-web ang mga model at kredensyal sa pag-login na mayroon ka sa pi. Wala itong sariling mga account o key.

## Mag-login sa isang provider

Mag-login gamit ang pi sa terminal:

```bash
pi
```

I-type ang `/login` doon at pumili ng provider. Lalabas ang mga model sa pi-web pagkatapos. Kung hindi, i-reload ang listahan gamit ang button sa itaas ng menu ng model. Mayroon ang pi ng [listahan ng mga provider](https://pi.dev/docs/latest/providers), at ipinapaliwanag nito kung paano gumamit ng [model sa sarili mong computer](https://pi.dev/docs/latest/models).

## Piliin ang model para sa mga bagong session

Itinatakda ng **Mga Setting → Default na model** ang model at antas ng pag-iisip na gagamitin sa pagsisimula ng mga bagong session. Binabago nito ang sariling setting ng pi, kaya gumagana rin ito sa terminal.

Para palitan ang model sa isang session, i-click ang pangalan nito sa ibaba ng kahon ng mensahe. [Higit pa tungkol dito](chat.md#switch-the-model-or-the-thinking-level)

## Magdagdag ng MCP server

Nagbibigay ang mga [MCP](https://modelcontextprotocol.io) server ng mas maraming tool sa pi, halimbawa para sa kalendaryo, database, o issue tracker.

Kailangan nito ng pi 0.99 o mas bago.

1. Buksan ang **Mga Setting → Mga MCP Server** at piliin ang **Magdagdag ng server**.
2. Bigyan ito ng pangalan na binubuo ng mga titik, numero, `_`, at `-`.
3. Piliin ang uri:
   - Ang **Local command** ay nagpapatakbo ng programa sa computer na ito. Ilagay ang programa sa ilalim ng **Command**, at ang bawat argument sa sarili nitong linya.
   - Ang **Remote URL** ay kumokonekta sa isang server sa network. Madalas na nagtatapos ang address sa `/mcp`.
4. Sumulat ng isang pangungusap tungkol sa iniaalok ng server. Nakakatulong ito sa pi na mahanap ang mga tool.
5. I-save.

Agad na magagamit ng mga bagong session ang mga tool. Sa session na bukas na, magpadala ng `/reload`: magsisimula ulit ang pi para sa session na ito, gamit ang parehong model at antas ng pag-iisip.

Kung tumatakbo ang session sa [ibang machine](machines.md) na may pi-web beta.48 o mas luma, mapupunta ang `/reload` sa model bilang karaniwang mensahe. I-update muna ang pi-web doon.

Para sa mga key, gamitin ang `${NAME}` para magbasa ng environment variable, nang sa gayon ay wala sa file ang key. Ang mga key na ita-type mo ay ise-save, at ipapakita bilang `********` pagkatapos.

Magagamit ang mga server na ito sa bawat proyekto. Nakaimbak ang mga ito sa `~/.pi/agent/mcp.json`, na sariling file ng pi; maaari mo rin itong i-edit nang mano-mano. Ang server na nangangailangan ng pag-sign in ay isina-sign in gamit ang pi, sa terminal: tingnan ang [pahina ng pi tungkol sa MCP](https://pi.dev/docs/latest/mcp).

Hindi ipinapakita rito ang mga server na nasa `.pi/mcp.json` ng isang proyekto.
