# The Windows counterpart of other_pi_web_test.sh, with a stand-in for pi.
$ErrorActionPreference = 'Stop'
$work = Join-Path ([IO.Path]::GetTempPath()) ('pi-web-test-' + [char]0xEB + [IO.Path]::GetRandomFileName())
foreach ($folder in 'clone\.pi\extensions', 'npm', 'other') { New-Item -ItemType Directory -Path (Join-Path $work $folder) | Out-Null }
$plain = New-Object Text.UTF8Encoding $false
foreach ($folder in 'clone', 'npm') { [IO.File]::WriteAllText("$work\$folder\package.json", "{`n  `"name`": `"@ygncode/pi-web`",`n  `"version`": `"1`"`n}`n") }
[IO.File]::WriteAllText("$work\other\package.json", "{`n  `"name`": `"other`"`n}`n")

# Without the last line, which starts the installation.
$source = [IO.File]::ReadAllText((Join-Path $PSScriptRoot '..\..\install.ps1')).TrimEnd()
if (-not $source.EndsWith("`nMain")) { throw 'install.ps1 does not end with Main' }
[IO.File]::WriteAllText("$work\install.ps1", $source.Substring(0, $source.Length - 4), (New-Object Text.UTF8Encoding $true))
. "$work\install.ps1"

# The package is only for a program in this folder; nothing is written there.
$InstallDir = Join-Path $HOME '.pi\agent\bin'
New-Item -ItemType Directory -Force -Path $InstallDir | Out-Null
[IO.File]::WriteAllText("$work\pi.cmd", "@echo off`r`nif %1==list (type `"%~dp0listed`" & exit /b %LIST_STATUS%)`r`n>`"%~dp0added`" echo %2`r`n")
function Find-Pi { return "$work\pi.cmd" }
function Info($text) { $script:said += "$text`n" }
function Warn($text) { $script:said += "$text`n" }

function Test-Case($name, $want, $says, $listed) {
  $script:said = ''
  Remove-Item "$work\added" -ErrorAction SilentlyContinue
  [IO.File]::WriteAllText("$work\listed", ($listed -join "`n") + "`n", $plain)
  Add-PiPackage
  $added = if (Test-Path "$work\added") { "$(Get-Content "$work\added")".Trim() } else { '' }
  if ($added -ne $want -or -not $said.Contains($says)) { throw "[$name] added '$added' and said: $said" }
  Write-Host "ok: $name"
}

$beta = 'npm:@ygncode/pi-web@beta'
try {
  $env:LIST_STATUS = '0'
  Test-Case 'no packages' $beta 'Adding' @('No packages installed.')
  Test-Case 'npm' $beta 'Adding' @('User packages:', "  $beta", "    $work\npm", '  git:github.com/ygncode/pi-automation', "    $work\other")
  Test-Case 'npm without a channel stays so' 'npm:@ygncode/pi-web' 'Adding' @('  npm:@ygncode/pi-web', "    $work\npm")
  Test-Case 'a fixed version stays' '' 'from npm:@ygncode/pi-web@0.0.1-beta.60,' @('  npm:@ygncode/pi-web@0.0.1-beta.60', "    $work\npm")
  Test-Case 'pi-remote' '' 'from npm:@ygncode/pi-remote@beta,' @('  npm:@ygncode/pi-remote@beta')
  Test-Case 'git' '' 'from git:github.com/ygncode/pi-web,' @('  git:github.com/ygncode/pi-web')
  Test-Case 'a folder' '' 'from ..\mine,' @("  $beta", "    $work\npm", '  ..\mine', "    $work\clone")
  Test-Case 'one file of a clone' '' 'from ..\ask.ts,' @('  ..\ask.ts', "    $work\clone\.pi\extensions\pi-ask.ts")
  $env:LIST_STATUS = '1'
  Test-Case 'pi does not tell' '' 'Only if that shows no pi-web' @('')
  Write-Host 'PASS: no second pi-web'
} finally { Remove-Item $work -Recurse -Force -ErrorAction SilentlyContinue }
# The last program was the stand-in that fails.
$global:LASTEXITCODE = 0
