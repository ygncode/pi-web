# Suriin ang code ng agent bago ka mag-commit

Ipinapakita ng pi-web kung ano ang nagbago sa proyekto mula noong huling commit. Puwede kang magkomento sa mga linya, gaya sa isang pull request, at ipadala ang mga komento sa pi.

[![Isinusulat ang isang komento sa binagong linya, ipinapadala ang review sa pi, at inaayos ng pi ang code](../assets/media/review-poster-dark.webp)](../assets/media/review-dark.mp4)

## Suriin ang mga pagbabago

1. Buksan ang menu ng session (**⋯**) at piliin ang **Diff**.
2. Itapat ang pointer sa isang linya at i-click ang **+** sa tabi nito. Isulat ang komento mo at i-save.
3. Kapag tapos ka na, piliin ang **Isumite ang review**. Nasa message box na ang lahat ng komento, nakaayos ayon sa file at linya.
4. Magdagdag ng pangungusap kung gusto mo, at ipadala.

![Dalawang binagong file na magkatabi, may komento sa linya 13](../assets/media/diff-dark.webp)

- Sa **Hati**, magkatabi ang luma at bago. Sa **Pinagsama**, nasa iisang column ang mga ito.
- Naka-save ang mga komento kasama ng session hanggang burahin mo, kaya puwede mong isara ang page at ituloy sa ibang pagkakataon.
- Ipinapakita ng view ang bawat hindi pa naka-commit na pagbabago sa folder, pati ang mga bagong file at mga binago mo mismo. Pinaiikli ang napakalalaki: humihinto ang view sa mga 2 MB, at pangalan lang ang ipinapakita ng mga bagong file na lampas 256 KB.

Dapat git repository ang proyekto.

## Mag-commit, mag-push at magbukas ng pull request

Ipinapakita ng bar sa ibaba ng message box ang branch, at isang button para sa susunod na hakbang:

| Sitwasyon | Button |
|---|---|
| Nasa main branch, may mga pagbabago | **Commit at push** |
| Nasa ibang branch, wala pang pull request | **Gumawa ng PR** |
| May bukas na pull request, at may mga bagong pagbabago | **Commit at push**, na may **Tingnan ang PR** at **I-merge ang PR** sa menu sa tabi nito |
| May bukas na pull request, walang bago | **Tingnan ang PR**, na may **I-merge ang PR** sa menu sa tabi nito |

Naglalagay ng prompt sa message box ang **Commit at push**, **Gumawa ng PR** at **I-merge ang PR**. Walang mangyayari hangga't hindi mo ito ipinapadala, kaya mababasa at mababago mo muna. Pagkatapos, si pi ang gagawa ng trabaho, gamit ang `git` at `gh` na nasa computer na iyon.

I-click ang lapis sa tabi ng pangalan ng branch para palitan ang pangalan nito. Hindi mapapalitan dito ang pangalan ng main branch.

Hinahanap ng pi-web ang mga pull request gamit ang [GitHub CLI](https://cli.github.com). I-install ang `gh` at mag-sign in gamit ang `gh auth login`.

## Magkomento sa isang bagay na hindi code

Para magkomento sa isang plano o teksto, piliin ito sa chat o sa tab na **Mga Artifact** at piliin ang **Mag-annotate**. [Iba pa tungkol sa mga anotasyon](follow-work.md#write-things-down)
