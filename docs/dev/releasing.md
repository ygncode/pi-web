# Releases

A tag `v*` starts `.github/workflows/release.yml`. Its jobs run one after another:

| Job | Does | If it stops here |
|---|---|---|
| `test`, `build` | `make check`, and the six programs | Only the tag exists |
| `package` | `scripts/write-checksums.sh` on the built programs: exactly the six files, and an npm package that contains `checksums.txt` | Only the tag exists |
| `tested` | `scripts/check-tested.mjs`: a green full CI run on `main`, all seven browser setups, for this code | Only the tag exists |
| `release` | The GitHub release with the programs | The tag exists, and perhaps a release without all files |
| `npm` | The same script again, now also comparing with the files of the GitHub release, then `npm publish` | The tag and the GitHub release exist, the npm package does not |
| `npm-remote` | Builds `@ygncode/pi-remote` with `scripts/build-remote-package.mjs` and publishes it | `@ygncode/pi-web` is out, `@ygncode/pi-remote` is not |

**Two npm packages from one commit,** with the same version and checksums. `@ygncode/pi-remote` has only what a computer needs that is used through the website: extension, skill, installers. `NPM_TOKEN` has to be allowed to publish both, and to create the second one the first time. **From its first release on, publish it with every version:** a computer that has it gets its updates only from there.

**Nothing is published without a green full CI run.** The run of the commit's parent counts when the commit changes only the version in `package.json` and `package-lock.json`, as `npm version` does. So let the run of `main` get green first, then make the version commit on top of it. CI then does not run a second time. If the parent has no green run at that moment, or the commit changes more, the version commit gets a full run of its own.

A newer merge waits until the running CI run has ended. Before a release you can cancel an older run by hand.

## When the `tested` job stops

It does not wait. The message names the run it looked at, with a link:

- **"is not finished":** wait until it is green.
- **"is not green":** look why. For an unstable test, choose "Re-run failed jobs" in that CI run. For a real fault, fix it and release the next version.
- **"no CI run on main":** the commit was not pushed to `main`, or its run was dropped for a newer merge. Tag a commit that has one.

Then choose "Re-run failed jobs" in the release run. It goes on with the programs already built. There is no switch to leave the check out.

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

**When only `npm-remote` stops,** computers with `@ygncode/pi-web` have the new version, and those with `@ygncode/pi-remote` stay on theirs. Choose "Re-run failed jobs": it goes on with this job alone.

## Try the script without a release

It publishes nothing. In a folder with only the six files of a release:

```bash
gh release download TAG --dir /tmp/programs
scripts/write-checksums.sh /tmp/programs TAG
scripts/build-remote-package.mjs /tmp/pi-remote   # the package @ygncode/pi-remote
rm checksums.txt
```

## What installed versions expect of a release

The proof must name the package that was asked for, `@ygncode/pi-web` or `@ygncode/pi-remote` (`internal/provenance`). Versions up to beta.57 know only pi-web.

An installed pi-web takes an update only when npm's provenance names this repository, `.github/workflows/release.yml` and the tag `v` + version (`internal/provenance`), and GitHub's numbers of the repository and its owner. So **renaming the repository, the workflow file, the tags or the npm package, or moving the repository to another owner, stops all updates**. Before such a change, release a version that accepts the old and the new name, and give people time to install it. Publish only through the workflow: a package published by hand has no provenance and nobody gets it.

**A release must be able to go back to the one before it.** When it does not start, pi-web puts the old version back, and that then opens the database the new one had. So add tables and columns, but do not rename, remove or reinterpret what the version before uses; do that one release later. The new version also has to say that it runs: `ready.json` in the recovery folder with `pid` and `version` (`finishCommitted` in `internal/app/recover.go`), while it holds the lock of `pi-web-state.json` with the same `pid` and `version` in it. The old version waits for exactly that, so **keep these names and fields**.
