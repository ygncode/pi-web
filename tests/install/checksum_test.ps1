# The Windows counterpart of checksum_test.sh. Runs the in-place update of a copy of
# install.ps1 in a temporary folder, with stand-ins for the network. That way it
# neither stops a running pi-web nor touches the registry.
$ErrorActionPreference = 'Stop'

$work = Join-Path ([IO.Path]::GetTempPath()) ('pi-web-test-' + [IO.Path]::GetRandomFileName())
$package = Join-Path $work 'package'
New-Item -ItemType Directory -Path $package | Out-Null
$env:PI_WEB_INSTALL_DIR = Join-Path $work 'bin'
$env:PI_WEB_INPLACE_UPDATE = '1'
$env:npm_package_name = '@ygncode/pi-web'
$env:npm_package_version = '1.2.3'

# Without the last line, which starts the installation.
$source = (Get-Content (Join-Path $PSScriptRoot '..\..\install.ps1') -Raw).TrimEnd()
if (-not $source.EndsWith("`nMain")) { throw 'install.ps1 does not end with Main' }
$script = Join-Path $package 'install.ps1'
Set-Content -Path $script -Value $source.Substring(0, $source.Length - 4)
. $script
$VersionFile = Join-Path $work 'pi-web-version'

function Get-Arch { return 'amd64' }
function Get-InstalledVersion { return 'v0.0.0' }
function Invoke-WebRequest($Uri, $OutFile, [switch]$UseBasicParsing) {
  [IO.File]::WriteAllText($OutFile, $script:download)
}
function Invoke-RestMethod($Uri) {
  if ($script:github -eq 'offline') { throw 'offline' }
  $digest = if ($script:github) { "sha256:$($script:github)" } else { $null }
  return [pscustomobject]@{ assets = @(
      [pscustomobject]@{ name = 'pi-web-windows-arm64.exe'; digest = "sha256:$wrong" },
      [pscustomobject]@{ name = 'pi-web-windows-amd64.exe'; digest = $digest }) }
}

$wrong = '0' * 64
$plain = Join-Path $work 'plain'
[IO.File]::WriteAllText($plain, 'new program')
$right = Get-Sha256 $plain
# Known from sha256sum, so that Get-Sha256 is not only compared with itself.
if ($right -ne 'bed48b44066883c10714d14715a668ac482884f8aaf10d84bce58c6b88ffa8a9') { throw "Get-Sha256 returns $right" }

function Test-Case($name, $want, $downloaded, $list, $onGitHub) {
  $script:download = $downloaded
  $script:github = $onGitHub
  $sums = Join-Path $package 'checksums.txt'
  Remove-Item $sums -ErrorAction SilentlyContinue
  Remove-Item $VersionFile -ErrorAction SilentlyContinue
  # As sha256sum writes it.
  if ($list) { [IO.File]::WriteAllText($sums, "$wrong  pi-web-windows-arm64.exe`n$list`n") }
  New-Item -ItemType Directory -Force -Path $InstallDir | Out-Null
  [IO.File]::WriteAllText($Binary, 'old program')

  $message = ''
  try { Main } catch { $message = "$_" }
  $installed = [IO.File]::ReadAllText($Binary)
  if ($want -eq 'installed') {
    if ($message -or $installed -ne 'new program') { throw "[$name] not installed: $message" }
  } else {
    if ($message -notmatch 'checksum' -or $message -notmatch 'Nothing was installed') { throw "[$name] no clear message: $message" }
    if ($installed -ne 'old program') { throw "[$name] the installed program was changed" }
    if (Test-Path $VersionFile) { throw "[$name] the version was recorded" }
  }
  Write-Host "ok: $name"
}

$good = "$right  pi-web-windows-amd64.exe"
try {
  Test-Case 'package' installed 'new program' $good 'offline'
  Test-Case 'package, changed download' refused 'changed program' $good $right
  $env:npm_package_name = '@ygncode/pi-remote'
  Test-Case 'pi-remote package' installed 'new program' $good 'offline'
  $env:npm_package_name = '@ygncode/pi-web'
  Test-Case 'package, cut download' refused 'new prog' $good $right
  Test-Case 'package, list without this platform' refused 'new program' "$right  pi-web-linux-amd64" $right
  Test-Case 'package without a list' installed 'new program' $null $right
  Test-Case 'package without a list, changed download' refused 'changed program' $null $right
  Test-Case 'release without a checksum' refused 'new program' $null $null
  Test-Case 'checksum not reachable' refused 'new program' $null 'offline'
  Write-Host 'PASS: checksums'
} finally {
  Remove-Item $work -Recurse -Force -ErrorAction SilentlyContinue
}
