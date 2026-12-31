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

  # "Done" is only for a pi-web of this version that answers.
  function Get-ServiceAgentDir { return $work }
  $script:said = ''
  function Info($text) { $script:said += "$text`n" }
  function Warn($text) { $script:said += "$text`n" }
  New-Item -ItemType Directory -Path (Join-Path $work 'pi-web') | Out-Null
  $server = [Net.HttpListener]::new()
  $port = Get-Random -Minimum 20000 -Maximum 40000
  $server.Prefixes.Add("http://127.0.0.1:$port/")
  $server.Start()
  $job = [PowerShell]::Create().AddScript({ param($server)
      while ($server.IsListening) { $context = $server.GetContext(); $context.Response.StatusCode = 401; $context.Response.Close() } }).AddArgument($server)
  $null = $job.BeginInvoke()
  function Test-Ready($name, $want, $version, $onPort) {
    $script:said = ''
    @{ host = '127.0.0.1'; port = "$onPort"; version = $version } | ConvertTo-Json | Set-Content (Join-Path $work 'pi-web\pi-web-state.json')
    Write-Result 'v1.2.3' 1
    if (($script:said -match 'Done!') -ne $want) { throw "[$name] said: $($script:said)" }
    Write-Host "ok: ready: $name"
  }
  Test-Ready 'it asks for a token' $true 'v1.2.3' $port
  Test-Ready 'only the old version answers' $false 'v1.2.2' $port
  $server.Stop()
  Test-Ready 'it does not answer' $false 'v1.2.3' $port
} finally {
  Remove-Item $work -Recurse -Force -ErrorAction SilentlyContinue
}
