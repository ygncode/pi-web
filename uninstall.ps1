# pi-web uninstaller for Windows — removes binary, auto-start, and runtime
# state. Run by `/pi-web uninstall` in pi, which removes the pi package afterwards,
# or by hand. `pi remove` alone does not run it: npm 7 and later have no uninstall
# scripts.
#
# The key for the piremotecontrol website goes too: with it, a later install would
# connect again without anybody asking for it.
#
# Kept intact (survives uninstall — preserves data for reinstall):
#   - ~/.pi/agent/pi-web.sqlite          (settings, scratchpads, project prefs)
#   - ~/.config/pi-web/env               (PI_WEB_TOKEN, PATH, etc.)
#   - ~/.pi/agent/sessions/              (session files)

$ErrorActionPreference = 'Continue'

if ($env:PI_WEB_INSTALL_DIR) {
  $Binary = Join-Path $env:PI_WEB_INSTALL_DIR 'pi-web.exe'
} else {
  $Binary = Join-Path $HOME '.pi\agent\bin\pi-web.exe'
}
$ConfigDir = Join-Path $HOME '.config\pi-web'
$RunKey = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run'

function Info($msg) { Write-Host "-> $msg" }
function Skip($msg) { Write-Host "   (skipped) $msg" }

Write-Host ''
Info 'pi-web uninstaller (Windows)'
Write-Host ''

# Stop running instance. A development build elsewhere keeps running. After an
# in-place update the old process runs from the renamed file.
$proc = Get-Process -Name 'pi-web*' -ErrorAction SilentlyContinue |
  Where-Object { $_.Path -eq $Binary -or $_.Path -eq "$Binary.old" }
if ($proc) {
  Info 'Stopping running pi-web instance...'
  $proc | Stop-Process -Force -ErrorAction SilentlyContinue
  Start-Sleep -Seconds 1
}

# Remove the website's key, if it is certainly the one of the pi-web that goes. One
# that may belong to another pi-web stays, but never without a word:
# /pi-web uninstall shows every line about the piremotecontrol website.
$defaultDir = Join-Path $HOME '.pi\agent'
$envFile = Join-Path $ConfigDir 'env'
$launcher = Join-Path $ConfigDir 'pi-web-start.ps1'
$serviceDir = $null
if (Test-Path -LiteralPath $envFile) {
  $serviceDir = Get-Content -LiteralPath $envFile | Where-Object { $_ -match '^PI_CODING_AGENT_DIR=' } |
    ForEach-Object { ($_ -replace '^PI_CODING_AGENT_DIR=', '').Trim() } | Select-Object -Last 1
}
if (-not $serviceDir) { $serviceDir = $defaultDir }
$serviceIsOurs = (Test-Path -LiteralPath $launcher) -and
  (Get-Content -LiteralPath $launcher -Raw).Contains("'$($Binary -replace "'", "''")'")
$onPath = Get-Command 'pi-web' -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
$anotherIsInstalled = ((Test-Path -LiteralPath $launcher) -and -not $serviceIsOurs) -or
  [bool](@((Join-Path $defaultDir 'bin\pi-web.exe'), $onPath.Source) |
    Where-Object { $_ -and $_ -ne $Binary -and (Test-Path -LiteralPath $_) })

# Whether a program other than $Binary runs on this agent dir, or may do so.
function Test-UsedByAnother($dir) {
  foreach ($name in @('pi-web-state.json', 'pi-web-state-dev.json')) {
    $state = Join-Path $dir "pi-web\$name"
    if (-not (Test-Path -LiteralPath $state)) { continue }
    try { $statePid = [int](Get-Content -LiteralPath $state -Raw -ErrorAction Stop | ConvertFrom-Json).pid } catch { return $true }
    if (-not $statePid) { return $true }
    $running = Get-Process -Id $statePid -ErrorAction SilentlyContinue
    if ($running -and $running.Path -ne $Binary -and $running.Path -ne "$Binary.old") { return $true }
  }
  return $false
}

foreach ($dir in @(@($serviceDir, $env:PI_CODING_AGENT_DIR, $defaultDir) | Where-Object { $_ } | Select-Object -Unique)) {
  $key = Join-Path $dir 'pi-web\remote.json'
  if (-not (Test-Path -LiteralPath $key)) { continue }
  $selected = $dir -eq $serviceDir -or $dir -eq $env:PI_CODING_AGENT_DIR
  $certain = ($dir -eq $serviceDir -and $serviceIsOurs) -or -not $anotherIsInstalled
  if (-not $selected -or -not $certain -or (Test-UsedByAnother $dir)) {
    $quoted = $key -replace "'", "''"
    Info "Kept a key for the piremotecontrol website, because another pi-web may use it: $key. A pi-web that uses this folder connects with it. To remove it: Remove-Item -LiteralPath '$quoted'"
    continue
  }
  Remove-Item -LiteralPath $key -Force -ErrorAction SilentlyContinue
  if (Test-Path -LiteralPath $key) {
    Write-Error "could not remove $key"
    exit 1
  }
  Info "Removed the key for the piremotecontrol website: $key. The website still lists this computer until you remove it there, in Settings > Machines."
}

# The token of the Telegram bot, by the same rules: with it, a pi-web installed here later
# would listen to the bot by itself.
foreach ($dir in @(@($serviceDir, $env:PI_CODING_AGENT_DIR, $defaultDir) | Where-Object { $_ } | Select-Object -Unique)) {
  $bot = Join-Path $dir 'pi-web\telegram.json'
  if (-not (Test-Path -LiteralPath $bot)) { continue }
  $selected = $dir -eq $serviceDir -or $dir -eq $env:PI_CODING_AGENT_DIR
  $certain = ($dir -eq $serviceDir -and $serviceIsOurs) -or -not $anotherIsInstalled
  if (-not $selected -or -not $certain -or (Test-UsedByAnother $dir)) {
    $quoted = $bot -replace "'", "''"
    Info "Kept the token of the Telegram bot, because another pi-web may use it: $bot. To remove it: Remove-Item -LiteralPath '$quoted'"
    continue
  }
  Remove-Item -LiteralPath $bot -Force -ErrorAction SilentlyContinue
  if (Test-Path -LiteralPath $bot) {
    Write-Error "could not remove $bot"
    exit 1
  }
  Info "Removed the token of the Telegram bot: $bot. The bot itself stays until you delete it with @BotFather in Telegram."
}

# Remove binary (and any leftover from a previous swap)
if (Test-Path $Binary) {
  Info "Removing binary: $Binary"
  Remove-Item $Binary -Force -ErrorAction SilentlyContinue
  if (Test-Path $Binary) {
    Write-Error "could not remove $Binary. If pi-web still runs, stop it, then run this again."
    exit 1
  }
} else {
  Skip "binary not found at $Binary"
}
Remove-Item "$Binary.old" -Force -ErrorAction SilentlyContinue
$ctlDir = Split-Path $Binary
foreach ($name in @('pi-web-ctl', 'pi-web-ctl.py', 'pi-web-ctl.cmd')) {
  $ctl = Join-Path $ctlDir $name
  if (Test-Path $ctl) {
    Info "Removing skill CLI: $ctl"
    Remove-Item $ctl -Force -ErrorAction SilentlyContinue
  }
}

# Remove version file
$versionFile = Join-Path $HOME '.pi\agent\pi-web-version'
if (Test-Path $versionFile) {
  Info "Removing version file: $versionFile"
  Remove-Item $versionFile -Force
} else {
  Skip 'version file not found'
}

# Remove runtime state
$stateFile = Join-Path $HOME '.pi\agent\pi-web\pi-web-state.json'
if (Test-Path $stateFile) {
  Info "Removing state file: $stateFile"
  Remove-Item $stateFile -Force
} else {
  Skip 'state file not found'
}
$stateDir = Join-Path $HOME '.pi\agent\pi-web'
if ((Test-Path $stateDir) -and -not (Get-ChildItem $stateDir)) {
  Remove-Item $stateDir -Force
}

# Clean up stale npm temp dirs
$scope = Join-Path $HOME '.pi\agent\npm\node_modules\@ygncode'
$temps = @(Get-Item (Join-Path $scope '.pi-web-*'), (Join-Path $scope '.pi-remote-*') -ErrorAction SilentlyContinue)
foreach ($t in $temps) { Remove-Item $t.FullName -Recurse -Force -ErrorAction SilentlyContinue }
if ($temps.Count -gt 0) { Info "Cleaned up $($temps.Count) stale npm temp dir(s)" }

# Remove auto-start (Run key + hidden launcher; the env file is kept)
Remove-ItemProperty -Path $RunKey -Name 'pi-web' -ErrorAction SilentlyContinue
Remove-Item (Join-Path $ConfigDir 'pi-web-start.ps1') -Force -ErrorAction SilentlyContinue
Remove-Item (Join-Path $ConfigDir 'pi-web-start.vbs') -Force -ErrorAction SilentlyContinue
Info 'Removed Windows auto-start (Run key + launcher)'

Info 'pi-web service and binary removed.'
Info 'Data preserved: ~/.pi/agent/pi-web.sqlite, ~/.config/pi-web/env'
Write-Host ''
