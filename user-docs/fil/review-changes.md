# I-review ang code ng agent bago ka mag-commit

Ipinapakita ng pi-web kung ano ang nagbago sa proyekto mula noong huling commit. Puwede kang magkomento sa mga linya, gaya ng sa pull request, at ipadala ang mga komento sa pi.

## I-review ang mga pagbabago

1. Buksan ang menu ng session (**⋯**) at piliin ang **Diff**.
2. Basahin ang isang file. Minamarkahan ito ng button na **Susunod na file** bilang nakita na at lumilipat sa kasunod. Sa huling file, **Tapos na** ang pangalan nito.
3. Itapat ang pointer sa isang linya at i-click ang **+** sa tabi nito. Sa touch screen, i-tap muna ang numero ng linya. Isulat ang komento mo at i-save ito.
4. Kapag tapos ka na, piliin ang **Send comments**. Nakasulat sa button kung ilan ang mga komento. Nasa kahon ng mensahe na ngayon ang lahat ng komento, nakaayos ayon sa file at linya.
5. Magdagdag ng pangungusap kung gusto mo, at ipadala ito.

- Lumilipat ang mga arrow mula sa isang pagbabago papunta sa kasunod. Sa keyboard, pindutin ang `N` at `P` para sa mga pagbabago, `J` at `K` para sa mga file, at `S` para markahang nakita na. Hindi minamarkahan ng `J` at `K` ang file bilang nakita na.
- Nakatiklop ang mga linyang hindi nagbago, halimbawa **17 unchanged lines**. Mag-click doon para makita ang mga ito. Puwede ka ring magkomento sa mga linyang ito at ipaliwanag ang mga ito sa model. Titiklop ulit ang mga ito kapag binuksan mong muli ang file.
- Sinasabi ng titik sa tabi ng file kung ano ang nangyari dito: **M** binago, **A** bago, **D** binura, **R** pinalitan ang pangalan. I-click ito para markahan ang file bilang nakita na. Sa phone o tablet, ipinapakita rin ng listahan kung ilang linya ang idinagdag at inalis.
- Nauuna sa listahan ang mga source file. Nakatiklop sa ilalim ng **Malamang na hindi gaanong mahalaga** ang mga test, dokumento, at mga generated at binurang file. Nakabatay ito sa mga pangalan at folder nila, walang model na tinatanong.
- Kapag nagbago ang isang file matapos mo itong markahan bilang nakita na, ituturing ulit itong hindi pa nakikita. Nakatago ang mga marka sa browser na ito.
- Nasa menu na **⋯** ang **Lahat ng file sa isang page**.
- Ang button na may dalawang column ay nagpapalit sa pagitan ng magkatabing luma at bago, at ng iisang column. Sa phone, palaging iisa ang column. Napuputol papunta sa susunod na linya ang mahahabang linya.
- Nananatili sa session ang mga na-save na komento hanggang sa burahin mo ang mga ito, kaya puwede mong isara ang page at magpatuloy mamaya. Nakalista rin sa itaas ng button sa pagpapadala, sa ilalim ng **Comments outside the changes**, ang mga komento sa mga linyang hindi bahagi ng isang pagbabago. Kapag na-commit na ang lahat, inililista ng window ang lahat ng na-save na komento. Mawawala ang komentong hindi mo na-save kapag isinara mo ang diff.
- Ipinapakita ng view ang bawat pagbabago sa repository na hindi pa na-commit, kasama ang mga bagong file at ang mga pagbabagong ikaw mismo ang gumawa, kahit tumatakbo ang session sa isang folder sa loob nito. Mula sa humigit-kumulang 2 MB, hindi na nito isinasama ang iba pang bagong file at sinasabi nito iyon. Pangalan lang ang ipinapakita para sa mga bagong file na lampas sa 256 KB.
- Hindi maipapakita ang mga nakatiklop na linya para sa mga file na karaniwang may lamang sikreto, gaya ng `.env`, para sa mga file sa pag-sign in ng pi at pi-web, o kung lampas sa 2 MiB ang diff kasama ang lahat ng linya. Kung na-edit ang isang file matapos mong buksan ang diff, isara ang diff at buksan itong muli para makita ang mga ito.

Kailangang git repository ang proyekto, at kailangan ng computer ang git 2.26 o mas bago. Hindi ginagamit ang git filter na sa proyekto lang naka-set up, kaya puwedeng lumabas na binago ang mga file nito. Kung kailangan mo ang filter, i-set up ito gamit ang `git config --global`. Para basahin ang isang file na hindi nagbago, gamitin ang [tab na Mga File](follow-work.md#look-through-the-files-of-a-project).

## Humingi ng paliwanag

Kung mahirap intindihin ang isang pagbabago, ipaliwanag ito sa isang model:

- Ang **Ipaliwanag ang file**, sa menu na **⋯**, ay nagpapaliwanag sa mga pagbabago sa file na tinitingnan mo. Kapag nasa isang page ang lahat ng file, nasa tabi ito ng pangalan ng bawat file.
- Lumalabas ang **Ipaliwanag ang mga minarkahang linya** kapag nag-click ka ng numero ng linya, o nag-drag sa ilang linya. Ang mga linyang iyon lang ang ipinapaliwanag nito.

Walang ipinapadala hangga't hindi mo pinipindot ang isa sa mga ito. Saka lang matatanggap ng model ang pagbabago o ang mga minarkahang linya, at ang pangalan ng file. Hindi nito natatanggap ang chat mo o ang ibang file.

> **Ipinapadala rin ang password o key na nasa isang ordinaryong file.** Tinatanggihan ng pi-web ang mga file na karaniwang may lamang sikreto, gaya ng `.env`, `.npmrc` o `id_rsa`. Sa pangalan lang ito bumabatay at hindi nito tinitingnan ang laman ng file.

- Isang request sa model ang bawat pindot at gumagamit ito ng mga token, gaya ng isang mensahe.
- Nananatili ang paliwanag hanggang sa isara mo ang tab. Kung isinara mo ang paliwanag, ibinabalik ito ng **Ipakita ang paliwanag** sa menu na **⋯** nang walang bagong request. Kapag nagbago ang file, may tala na nagsasabing mas luma ang paliwanag.
- Humigit-kumulang 24 KB ang kasya sa isang request. Kung sobra, magmarka ng mas kaunting linya.
- Ginagamit ng pi-web ang model ng session. Pumili ng iba sa **Mga Setting → Review ng diff**, para sa bawat machine.

## Mag-commit, mag-push at magbukas ng pull request

Ipinapakita ng bar sa ibaba ng kahon ng mensahe ang branch, at isang button para sa susunod na hakbang:

| Sitwasyon | Button |
|---|---|
| Nasa main branch, may mga pagbabago | **Commit at push** |
| Nasa ibang branch, wala pang pull request | **Gumawa ng PR** |
| May bukas na pull request, at may mga bagong pagbabago | **Commit at push**, na may **Tingnan ang PR** at **I-merge ang PR** sa menu sa tabi nito |
| May bukas na pull request, walang bago | **Tingnan ang PR**, na may **I-merge ang PR** sa menu sa tabi nito |

Ang **Commit at push**, **Gumawa ng PR** at **I-merge ang PR** ay nagsusulat ng prompt sa kahon ng mensahe. Walang mangyayari hangga't hindi mo ito ipinapadala, kaya mababasa at mababago mo muna ito. Pagkatapos, ang pi ang gagawa ng trabaho, gamit ang `git` at `gh` na nasa computer na iyon.

I-click ang lapis sa tabi ng pangalan ng branch para palitan ang pangalan nito. Hindi mapapalitan dito ang pangalan ng main branch.

Hinahanap ng pi-web ang mga pull request gamit ang [GitHub CLI](https://cli.github.com). I-install ang `gh` at mag-sign in gamit ang `gh auth login`.

## Magkomento sa isang bagay na hindi code

Para magkomento sa isang plano o teksto, piliin ito sa chat o sa tab na **Mga Artifact** at piliin ang **Mag-annotate**. [Higit pa tungkol sa mga anotasyon](follow-work.md#write-things-down)
