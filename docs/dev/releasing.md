# Releases

A tag `v*` starts `.github/workflows/release.yml`. The tests run beside the builds; from `release` on, one job follows the other:

| Job | Does | If it stops here |
|---|---|---|
| `test`, `build` | `make check` in two halves, and the six programs | Only the tag exists |
| `package` | `scripts/write-checksums.sh` on the built programs: exactly the six files, and an npm package that contains `checksums.txt` | Only the tag exists |
| `tested` | `scripts/check-tested.mjs`: a green full CI run on `main`, all seven browser setups, for this code | Only the tag exists |
| `release` | The GitHub release with the programs | The tag exists, and perhaps a release without all files |
| `npm` | The same script again, now also comparing with the files of the GitHub release, then `npm publish` | The tag and the GitHub release exist, the npm package does not |
| `npm-remote` | Builds `@ygncode/pi-remote` with `scripts/build-remote-package.mjs` and publishes it | `@ygncode/pi-web` is out, `@ygncode/pi-remote` is not |
| `missing`, `how-published` | The notes name a package that is missing; the run says whether npm still needed the token, which npm can take minutes to tell | Everything is out |

**Two npm packages from one commit,** with the same version and checksums. `@ygncode/pi-remote` has only what a computer needs that is used through the website: extension, skill, installers. `NPM_TOKEN` has to be allowed to publish both, and to create the second one the first time. **From its first release on, publish it with every version:** a computer that has it gets its updates only from there.

**Nothing is published without a green full CI run.** The run of the commit's parent counts when the commit changes only the version in `package.json` and `package-lock.json`, as `npm version` does. So let the run of `main` get green first, then make the version commit on top of it. CI then does not run a second time. If the parent has no green run at that moment, or the commit changes more, the version commit gets a full run of its own.

A newer merge waits until the running CI run has ended. Before a release you can cancel an older run by hand.

## When the `tested` job stops

It does not wait. The message names the run it looked at, with a link:

- **"is not finished":** wait until it is green.
- **"is not green":** look why. For an unstable test, choose "Re-run failed jobs" in that CI run. For a real fault, fix it and release the next version.
- **"no CI run on main":** the commit was not pushed to `main`, or its run was dropped for a newer merge. Tag a commit that has one.

Then choose "Re-run failed jobs" in the release run. It goes on with the programs already built. There is no switch to leave the check out.

## Publishing without a token

npm plans to end tokens like our `NPM_TOKEN` on 28 February 2027 ([GitHub changelog](https://github.blog/changelog/2026-12-14-npm-ending-bypass-2fa-direct-publishing-feb-28-2027-whats-next-ga/)). In its place npmjs.com can trust `release.yml` of this repository for a package ("[trusted publishing](https://docs.npmjs.com/trusted-publishers)"). `scripts/publish-package.sh` works with both:

| On npmjs.com | What happens |
|---|---|
| No setting, or it expired | npm uses the token. The release run shows a warning |
| Setting that allows `npm publish` and `npm dist-tag` | No token is used, also when there is one |
| Setting that does not allow one of them | npm refuses that step, and the script does it again with the token |
| Neither setting nor token | The job fails. "Re-run failed jobs" goes on once the setting is there |

- **Whoever has `id-token: write` in `release.yml` can publish then,** and installed versions accept it. Only `npm` and `npm-remote` have it, and they run no code of our dependencies. `tests/release/permissions.test.mjs` keeps it so.
- **A new setting expires after 48 hours** unless a release goes out with it. So make it shortly before one.
- **A package has to exist on npm before it can have a setting.** So the first release of `@ygncode/pi-remote` needs the token.
- The settings name the file `release.yml`. Renaming it stops publishing, and also all updates, see below.
- Publishing this way needs npm 11.21 or later for the tag, so the workflow installs an exact version. Its signatures have a newer format than those of npm 10. The check of installed versions, from beta.56 on, accepts both.
- Once a release of both packages said "published without the token", take `NODE_AUTH_TOKEN` out of the workflow, and delete the token on npmjs.com and the secret on GitHub.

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
5. **If `npm publish` worked and only the tag `latest` failed,** a re-run sets it. `scripts/publish-package.sh` compares what npm has already with what was built, and publishes nothing twice. It stops when the files differ, and it never puts a tag of npm back to an older version.

## A half release: `@ygncode/pi-web` is out, `@ygncode/pi-remote` is not

The job `npm-remote` stopped. The notes of the GitHub release then begin with "Not on npm yet", which the job `missing` writes, and takes away once a re-run published it.

- **Nobody's update fails.** Each pi-web asks npm about its own package. A computer with pi-remote goes on with its version and is offered nothing. A hub offers its newest version only to machines with the same package. A hub from before pi-remote does offer it there; the update then says "up to date" and changes nothing.
- **Nobody changes to the other package.**
- Choose "Re-run failed jobs". It goes on with `npm-remote` alone.

pi-web goes first on purpose. Most computers have it, and the other way round a fault in the new job would keep the release from all of them.

## Stop a bad release

Computers update [by themselves at night](../architecture/auto-update.md), unless somebody switched that off there. They install a release only when it has been out for 12 hours, is the newest of the tag `beta`, and is not deprecated. **Within these 12 hours you can keep it from all of them.** Do it for **both** packages:

```bash
for package in @ygncode/pi-web @ygncode/pi-remote; do
  npm deprecate "$package@BAD" "Broken, use another version"
  npm dist-tag add "$package@GOOD" beta      # the release before it
  npm dist-tag add "$package@GOOD" latest
done
```

- Deprecating alone stops the automatic updates. The tags also take it away from the Update button and from `pi install`. No pi-web goes back to an older version by itself.
- After 12 hours, computers have it already. Release a fixed version; it also has to wait 12 hours, and people can install it at once by hand.
- This helps against our own mistakes, not against somebody who has the npm account: he can move the tag to any signed release of ours, also a bad one, and take the note away. He cannot publish a program of his own, because the proof needs our release workflow.
- To take the note back: `npm deprecate "$package@BAD" ""`.

## Try the scripts without a release

It publishes nothing. In a folder with only the six files of a release:

```bash
gh release download TAG --dir /tmp/programs
scripts/write-checksums.sh /tmp/programs TAG
scripts/build-remote-package.mjs /tmp/pi-remote   # the package @ygncode/pi-remote
scripts/publish-package.sh /tmp/pi-remote TAG --dry-run
rm checksums.txt
```

## What installed versions expect of a release

The proof must name the package that was asked for, `@ygncode/pi-web` or `@ygncode/pi-remote` (`internal/provenance`). Versions up to beta.57 know only pi-web.

An installed pi-web takes an update only when npm's provenance names this repository, `.github/workflows/release.yml` and the tag `v` + version (`internal/provenance`), and GitHub's numbers of the repository and its owner. So **renaming the repository, the workflow file, the tags or the npm package, or moving the repository to another owner, stops all updates**. Before such a change, release a version that accepts the old and the new name, and give people time to install it. Publish only through the workflow: a package published by hand has no provenance and nobody gets it.

**A release must be able to go back to the one before it.** When it does not start, pi-web puts the old version back, and that then opens the database the new one had. So add tables and columns, but do not rename, remove or reinterpret what the version before uses; do that one release later. The new version also has to say that it runs: `ready.json` in the recovery folder with `pid` and `version` (`finishCommitted` in `internal/app/recover.go`), while it holds the lock of `pi-web-state.json` with the same `pid` and `version` in it. The old version waits for exactly that, so **keep these names and fields**.
