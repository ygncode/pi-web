# Releases

A tag `v*` starts `.github/workflows/release.yml`. Its jobs run one after another:

| Job | Does | If it stops here |
|---|---|---|
| `test`, `build` | `make check`, and the six programs | Only the tag exists |
| `package` | `scripts/write-checksums.sh` on the built programs: exactly the six files, and an npm package that contains `checksums.txt` | Only the tag exists |
| `release` | The GitHub release with the programs | The tag exists, and perhaps a release without all files |
| `npm` | The same script again, now also comparing with the files of the GitHub release, then `npm publish` | The tag and the GitHub release exist, the npm package does not |

The installers check their download with `checksums.txt`, see [server-startup.md](../sequence-flows/server-startup.md#install-and-update).

## After a release

Look whether the published package has the list. This has to print six lines, one for each program:

```bash
curl -fsSL "$(npm view @ygncode/pi-web@VERSION dist.tarball)" | tar -xzOf - package/checksums.txt
```

`VERSION` is without the `v`. "Not found in archive" means that the package has no list, as all up to beta.52. Its installer then uses GitHub's checksum.

## When the `npm` job stops

pi-web asks npm for updates, so nobody is offered the new version yet, and `pi install` still installs the old one. An installation without the npm package takes the new program from GitHub.

1. Read the message of the step. `write-checksums:` names what is wrong.
2. **A passing problem**, such as the network: choose "Re-run failed jobs" in the same run. It uses the programs that were already built, which GitHub keeps for 90 days. Do not re-run all jobs: that builds the programs again and replaces those of the release.
3. **The files of the release differ from the built ones:** find out who changed them before anything else. Do not publish.
4. **A mistake in the repository:** a re-run uses the same commit, so fix it and release the next version. Decide whether the GitHub release without a package stays.
5. If `npm publish` worked and only `npm dist-tag` failed, a re-run fails because the version exists. Set the tag by hand: `npm dist-tag add @ygncode/pi-web@VERSION latest`.

## Try the script without a release

It publishes nothing. In a folder with only the six files of a release:

```bash
gh release download TAG --dir /tmp/programs
scripts/write-checksums.sh /tmp/programs TAG
rm checksums.txt
```

## What installed versions expect of a release

An installed pi-web takes an update only when npm's provenance names this repository, `.github/workflows/release.yml` and the tag `v` + version (`internal/provenance`), and GitHub's numbers of the repository and its owner. So **renaming the repository, the workflow file, the tags or the npm package, or moving the repository to another owner, stops all updates**. Before such a change, release a version that accepts the old and the new name, and give people time to install it. Publish only through the workflow: a package published by hand has no provenance and nobody gets it.
