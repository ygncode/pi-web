# pi-web installer for Windows — downloads the binary and sets up auto-start.
#
# On a new computer, in PowerShell. Asks to install pi (its installer brings Node.js) and
# Git for Windows if they are missing, and adds pi-web's pi package:
#   irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
#
# Via pi package (also registers /web, /remote commands):
#   pi install npm:@ygncode/pi-web@beta
#
# Updates are handled by re-running the same command.
#
# Auto-start model (the Windows counterpart of install.sh's launchd/systemd
# setup, kept admin-free): a HKCU Run-key entry launches pi-web-start.vbs at
# login, which runs pi-web-start.ps1 without a console window; the .ps1 loads
# ~/.config/pi-web/env (PI_WEB_TOKEN, PATH, ...) and starts the binary hidden.

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'

$Repo = 'ygncode/pi-web'
$NpmRegistry = 'https://registry.npmjs.org/@ygncode/pi-web'
if ($env:PI_WEB_INSTALL_DIR) {
  $InstallDir = $env:PI_WEB_INSTALL_DIR
} else {
  # No sudo-writable /usr/local/bin equivalent on Windows; the pi agent bin
  # dir works for both npm-lifecycle and standalone installs without elevation.
  $InstallDir = Join-Path $HOME '.pi\agent\bin'
}
$Binary = Join-Path $InstallDir 'pi-web.exe'
$VersionFile = Join-Path $HOME '.pi\agent\pi-web-version'
$ConfigDir = Join-Path $HOME '.config\pi-web'
$EnvFile = Join-Path $ConfigDir 'env'
$LauncherPs1 = Join-Path $ConfigDir 'pi-web-start.ps1'
$LauncherVbs = Join-Path $ConfigDir 'pi-web-start.vbs'
$RunKey = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run'

$Utf8 = New-Object Text.UTF8Encoding $false

function Info($msg) { Write-Host "-> $msg" }
function Warn($msg) { Write-Host "!  $msg" -ForegroundColor Yellow }

function Test-CanAsk { [Environment]::UserInteractive -and -not [Console]::IsInputRedirected }

# Only .cmd and .exe: PowerShell's default policy refuses to run pi.ps1.
function Find-Pi {
  $found = Get-Command pi.cmd, pi.exe -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
  if ($found) { return $found.Source }
  $agentDir = if ($env:PI_CODING_AGENT_DIR) { $env:PI_CODING_AGENT_DIR } else { Join-Path $HOME '.pi\agent' }
  foreach ($path in (Join-Path $agentDir 'bin\pi.cmd'), (Join-Path $env:APPDATA 'npm\pi.cmd')) {
    if (Test-Path -LiteralPath $path) { return $path }
  }
}

# An installer changes PATH for new windows; this one needs it too.
function Update-Path {
  $known = $env:Path -split ';'
  $new = foreach ($scope in 'User', 'Machine') { [Environment]::GetEnvironmentVariable('Path', $scope) -split ';' }
  $new = @($new | Where-Object { $_ -and $_ -notin $known } | Select-Object -Unique)
  if ($new) { $env:Path = ($new + $known) -join ';' }
}

# pi-web can be installed without pi, but does nothing useful then. Do not assign or pipe
# this: what pi's installer shows would come late.
function Install-Pi {
  $byHand = 'irm https://pi.dev/install.ps1 | iex'
  if (-not (Test-CanAsk)) {
    Warn "pi is not installed, and there is no terminal to ask. pi-web needs it: $byHand"
    return
  }
  Info "pi-web needs pi, which is not installed. pi's official installer, https://pi.dev/install.ps1, can"
  Info 'also bring Node.js and Git Bash, and asks before each.'
  if ((Read-Host 'Install pi now? [Y/n]') -match '^\s*n') {
    Warn "pi-web is installed without pi. To install pi later: $byHand"
    return
  }
  $work = Join-Path ([IO.Path]::GetTempPath()) ('pi-web-' + [IO.Path]::GetRandomFileName())
  New-Item -ItemType Directory -Path $work | Out-Null
  try {
    $installer = Join-Path $work 'pi-install.ps1'
    Invoke-WebRequest 'https://pi.dev/install.ps1' -OutFile $installer -UseBasicParsing
    # A process of its own, because it ends with "exit". The same PowerShell as this one.
    $shell = (Get-Process -Id $PID).Path
    if ($shell -notmatch '\\(powershell|pwsh)\.exe$') { $shell = Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe' }
    # Without the variable, it uses its own modules. Started from PowerShell 7, Windows
    # PowerShell otherwise looks in those of 7 and lacks commands the installer needs.
    $modules = $env:PSModulePath
    $env:PSModulePath = $null
    try { & $shell -NoProfile -ExecutionPolicy Bypass -File $installer } finally { $env:PSModulePath = $modules }
    $status = $LASTEXITCODE
  } finally { Remove-Item -LiteralPath $work -Recurse -Force -ErrorAction SilentlyContinue }
  Update-Path
  if ($status -ne 0) { throw "pi's installer stopped. Fix what it said, then run this again. pi-web was not installed." }
  if (-not (Find-Pi)) { throw 'pi was not installed, or is not found here. Open a new PowerShell and run this again. pi-web was not installed.' }
  $script:NewPi = $true
}

# The places where pi looks, see its docs/windows.md.
function Test-HasBash {
  $settings = Join-Path (Get-ServiceAgentDir) 'settings.json'
  if ((Test-Path -LiteralPath $settings) -and [IO.File]::ReadAllText($settings) -match '"shellPath"\s*:\s*"[^"]') { return $true }
  foreach ($base in $env:ProgramFiles, ${env:ProgramFiles(x86)}) {
    if ($base -and (Test-Path -LiteralPath (Join-Path $base 'Git\bin\bash.exe'))) { return $true }
  }
  [bool](Get-Command git.exe, bash.exe -CommandType Application -ErrorAction SilentlyContinue |
      # Windows has a bash.exe of its own, which only works with a Linux installed in WSL.
      Where-Object { $_.Source -notlike "$env:SystemRoot\*" -and $_.Source -notlike '*\WindowsApps\*' })
}

function Install-Bash {
  $byHand = 'Install Git for Windows, https://git-scm.com/download/win. Until then pi cannot run shell commands here.'
  if (-not (Get-Command winget.exe -ErrorAction SilentlyContinue) -or -not (Test-CanAsk)) {
    Warn "pi needs a bash. $byHand"
    return
  }
  if ((Read-Host 'pi needs a bash. Install Git for Windows with winget now? (Windows may ask for an administrator) [Y/n]') -notmatch '^\s*n') {
    & winget.exe install --id Git.Git -e --source winget --accept-source-agreements --accept-package-agreements
    Update-Path
    if ($LASTEXITCODE -eq 0) { return }
  }
  Warn "Git for Windows was not installed. $byHand"
}

# What pi's settings have of pi-web: the sources, also of a folder, of git and of a fork.
function Get-PiWebSources($pi) {
  $ErrorActionPreference = 'Continue'
  $encoding = [Console]::OutputEncoding
  # In a folder that is no project, whose packages pi would list too.
  Push-Location -LiteralPath $InstallDir
  try {
    # pi writes UTF-8, which matters for folders with letters beyond ASCII.
    [Console]::OutputEncoding = $Utf8
    $listed = @(& $pi list 2>$null)
    if ($LASTEXITCODE -ne 0) { throw 'pi list failed' }
  } finally {
    [Console]::OutputEncoding = $encoding
    Pop-Location
  }
  $source = ''
  $found = foreach ($line in $listed) {
    if ($line -match '^    (\S.*)$') {
      for ($folder = $Matches[1]; $folder; $folder = Split-Path $folder) {
        $manifest = Join-Path $folder 'package.json'
        if ((Test-Path -LiteralPath $manifest -PathType Leaf) -and
          [IO.File]::ReadAllText($manifest) -match '(?m)^\s*"name": *"@ygncode/pi-(web|remote)"') { $source; break }
      }
    } elseif ($line -match '^  (\S.*)$') {
      $source = $Matches[1]
      # Not downloaded yet: then it has no folder.
      if (($source -replace ' \(filtered\)$', '') -match '[/:\\]pi-(web|remote)(\.git)?([@#][^/\\]*)?$') { $source }
    }
  }
  $found | Select-Object -Unique
}

# pi-web's commands and skill in pi, and its updates. Its installer finds this version in
# place. Nothing is lost when it fails.
function Add-PiPackage {
  $pi = Find-Pi
  if (-not $pi -or $InstallDir -ne (Join-Path $HOME '.pi\agent\bin')) { return }
  $package = 'npm:@ygncode/pi-web@beta'
  try { $sources = @(Get-PiWebSources $pi) } catch {
    Warn "pi did not say which packages it has, so pi-web's package was not added. Once pi works, look at: pi list"
    Warn "Only if that shows no pi-web: pi install $package"
    return
  }
  # pi does not start with two packages that have the same tools. And an entry with a
  # version, for pi-remote or with a filter is the user's choice.
  $other = @($sources | Where-Object { $_ -notin 'npm:@ygncode/pi-web', $package })
  if ($other) {
    Info "pi has pi-web from $($other[0]), which stays as it is. The package $package is not added."
    return
  }
  if ($sources) { $package = $sources[0] }
  Info "Adding pi-web's package to pi. This can take some minutes."
  $ErrorActionPreference = 'Continue'
  # In a folder that is no project: in one, pi asks first whether to trust it.
  Push-Location -LiteralPath $InstallDir
  try { & $pi install $package } finally { Pop-Location }
  if ($LASTEXITCODE -ne 0) { Warn "pi-web works without it. To try again: pi install $package" }
}

function Get-Arch {
  # Of the computer. An x64 PowerShell on ARM64 gets AMD64 or X64 from everything else.
  $arch = (Get-ItemProperty 'HKLM:\SYSTEM\CurrentControlSet\Control\Session Manager\Environment').PROCESSOR_ARCHITECTURE
  switch -Regex ($arch) {
    '^(ARM64|Arm64)$' { return 'arm64' }
    '^(AMD64|X64|x64)$' { return 'amd64' }
    default { throw "Unsupported architecture: $arch" }
  }
}

function Get-PackageTag {
  # When running as an npm lifecycle script, install the binary that matches
  # the npm package version so pinned installs stay pinned (see install.sh).
  if ($env:npm_package_name -in '@ygncode/pi-web', '@ygncode/pi-remote' -and $env:npm_package_version) {
    return 'v' + $env:npm_package_version.TrimStart('v')
  }
  return $null
}

function Get-LatestTag {
  try {
    $rel = Invoke-RestMethod "https://api.github.com/repos/$Repo/releases/latest"
    if ($rel.tag_name) { return $rel.tag_name }
  } catch {}
  # /latest ignores prereleases. Fall back to the newest release of any type
  # (GitHub orders by creation date; install.sh sorts by semver instead).
  try {
    $rels = @(Invoke-RestMethod "https://api.github.com/repos/${Repo}/releases?per_page=1")
    if ($rels.Count -gt 0 -and $rels[0].tag_name) { return $rels[0].tag_name }
  } catch {}
  # GitHub answers only 60 questions an hour for each network address, which an office or
  # a VPN shares. npm has the same version, and its package the checksums.
  try { return 'v' + (Invoke-RestMethod "$NpmRegistry/beta").version } catch {}
  throw "Could not determine latest release tag from $Repo."
}

function Get-InstalledVersion {
  if (Test-Path $Binary) {
    try {
      $v = & $Binary -version 2>$null
      if ($v) { return "$v".Trim() }
    } catch {}
  }
  # Binary missing or not runnable (e.g. partial install); fall back to the
  # version file.
  if (Test-Path $VersionFile) { return (Get-Content $VersionFile -First 1) }
  return $null
}

function Get-Binary($arch, $tag) {
  $asset = "pi-web-windows-$arch.exe"
  $url = "https://github.com/$Repo/releases/download/$tag/$asset"
  Info "Downloading pi-web $tag (windows-$arch)..."
  Info "  $url"
  $tmpDir = Join-Path ([IO.Path]::GetTempPath()) ('pi-web-' + [IO.Path]::GetRandomFileName())
  New-Item -ItemType Directory -Path $tmpDir | Out-Null
  $dest = Join-Path $tmpDir 'pi-web.exe'
  Invoke-WebRequest -Uri $url -OutFile $dest -UseBasicParsing
  return $dest
}

# See expected_checksum in install.sh.
function Get-ExpectedChecksum($asset, $tag) {
  # $PSScriptRoot is empty when the script came through iex.
  if ((Get-PackageTag) -and $PSScriptRoot) {
    $list = Join-Path $PSScriptRoot 'checksums.txt'
    if (Test-Path $list) {
      foreach ($line in Get-Content $list) {
        $sum, $name = $line -split '\s+', 2
        if ($name -eq $asset) { return $sum }
      }
      return $null
    }
  }
  Info 'Asking GitHub for the checksum.'
  try {
    $rel = Invoke-RestMethod "https://api.github.com/repos/$Repo/releases/tags/$tag"
    foreach ($a in $rel.assets) {
      if ($a.name -eq $asset -and $a.digest) { return "$($a.digest)" -replace '^sha256:', '' }
    }
  } catch {}
  return Get-NpmChecksum $asset $tag
}

# See Get-LatestTag.
function Get-NpmChecksum($asset, $tag) {
  $file = Join-Path ([IO.Path]::GetTempPath()) ('pi-web-' + [IO.Path]::GetRandomFileName())
  $ErrorActionPreference = 'Continue'
  try {
    Invoke-WebRequest -Uri "$NpmRegistry/-/pi-web-$($tag.TrimStart('v')).tgz" -OutFile $file -UseBasicParsing -ErrorAction Stop
    foreach ($line in & "$env:SystemRoot\System32\tar.exe" -xzOf $file package/checksums.txt 2>$null) {
      $sum, $name = $line -split '\s+', 2
      if ($name -eq $asset) { return $sum }
    }
  } catch {} finally {
    Remove-Item -LiteralPath $file -Force -ErrorAction SilentlyContinue
    $global:LASTEXITCODE = 0 # That of tar, which must not end as that of the installer.
  }
  return $null
}

# Not Get-FileHash: Windows PowerShell does not find it when started from PowerShell 7.
function Get-Sha256($path) {
  $sha = [System.Security.Cryptography.SHA256]::Create()
  $stream = [IO.File]::OpenRead($path)
  try {
    return -join ($sha.ComputeHash($stream) | ForEach-Object { $_.ToString('x2') })
  } finally {
    $stream.Dispose()
    $sha.Dispose()
  }
}

function Assert-Download($path, $asset, $tag) {
  $expected = Get-ExpectedChecksum $asset $tag
  $problem = $null
  if ($expected -cnotmatch '^[0-9a-f]{64}$') {
    $problem = "Found no checksum for $asset $tag, so the download cannot be checked. Nothing was installed. Try again later."
  } elseif ((Get-Sha256 $path) -cne $expected) {
    $problem = 'The download is damaged or not the published program: its checksum is wrong. Nothing was installed. ' +
      "Try again. If it happens again, please report it: https://github.com/$Repo/issues"
  }
  if ($problem) {
    Remove-Item (Split-Path $path) -Recurse -Force -ErrorAction SilentlyContinue
    throw $problem
  }
  Info 'Checksum is right.'
}

function Stop-PiWeb {
  # Stop the running instance before swapping the binary. Skipped for in-place
  # self-updates: pi-web spawned this script (via `pi install`) and restarts
  # itself afterward (see internal/app/update.go).
  Get-Process -Name 'pi-web' -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
  Start-Sleep -Seconds 1
}

function Install-Binary($src, $tag) {
  New-Item -ItemType Directory -Force -Path $InstallDir | Out-Null
  # A running executable cannot be overwritten on Windows, but it can be
  # renamed: move the old binary aside, move the new one into place, then try
  # to delete the leftover (harmlessly fails while the old process still runs;
  # the next install removes it).
  $old = "$Binary.old"
  Remove-Item $old -Force -ErrorAction SilentlyContinue
  # Beside the old one first: a full disk is noticed before that is moved.
  $new = "$Binary.new"
  try {
    # An antivirus can still hold the download.
    for ($try = 0; Test-Path $src; $try++) {
      try { Move-Item $src $new -Force } catch { if ($try -ge 20) { throw } else { Start-Sleep -Milliseconds 500 } }
    }
    if (Test-Path $Binary) { Move-Item $Binary $old -Force }
    Move-Item $new $Binary -Force
  } catch {
    Remove-Item $new -Force -ErrorAction SilentlyContinue
    if (-not (Test-Path $Binary) -and (Test-Path $old)) { Move-Item $old $Binary -Force }
    throw "Could not write the new program to ${InstallDir}: $_ The old program was kept."
  }
  Remove-Item $old -Force -ErrorAction SilentlyContinue

  New-Item -ItemType Directory -Force -Path (Split-Path $VersionFile) | Out-Null
  Set-Content -Path $VersionFile -Value $tag
  Info "pi-web $tag installed to $Binary"
}

function Install-Ctl {
  if (-not $PSScriptRoot) { return }
  $src = Join-Path $PSScriptRoot '.pi\skills\pi-web\scripts\pi_web.py'
  if (-not (Test-Path $src)) { return }
  New-Item -ItemType Directory -Force -Path $InstallDir | Out-Null
  $py = Join-Path $InstallDir 'pi-web-ctl.py'
  Copy-Item $src $py -Force
  $cmdPath = Join-Path $InstallDir 'pi-web-ctl.cmd'
  @"
@echo off
setlocal
where python >nul 2>nul && (
  python "%~dp0pi-web-ctl.py" %*
  exit /b %ERRORLEVEL%
)
where py >nul 2>nul && (
  py -3 "%~dp0pi-web-ctl.py" %*
  exit /b %ERRORLEVEL%
)
echo pi-web-ctl requires Python 3 >&2
exit /b 1
"@ | Set-Content -Path $cmdPath -Encoding ASCII
  Info "pi-web-ctl installed to $cmdPath"
}

function Set-EnvFileVar($file, $key, $value) {
  $lines = @()
  if (Test-Path $file) { $lines = @(Read-EnvLines $file) }
  $found = $false
  $lines = @($lines | ForEach-Object {
    if ($_ -match ('^' + [regex]::Escape($key) + '=')) { $found = $true; "$key=$value" } else { $_ }
  })
  if (-not $found) { $lines += "$key=$value" }
  [IO.File]::WriteAllLines($file, [string[]]$lines, $Utf8)
}

# UTF-8, as pi-web reads it. Before, Windows PowerShell wrote this file in the code page
# of the computer, so a file that is not valid UTF-8 is read that way.
function Read-EnvLines($file) {
  try { [IO.File]::ReadAllLines($file, (New-Object Text.UTF8Encoding $false, $true)) } catch { [IO.File]::ReadAllLines($file, [Text.Encoding]::Default) }
}

function Initialize-EnvFile {
  New-Item -ItemType Directory -Force -Path $ConfigDir | Out-Null
  if (-not (Test-Path $EnvFile)) { New-Item -ItemType File -Path $EnvFile | Out-Null }

  $hasToken = Select-String -Path $EnvFile -Pattern '^PI_WEB_TOKEN=' -Quiet
  if (-not $env:PI_WEB_TOKEN -and -not $hasToken) {
    $bytes = New-Object byte[] 16
    [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
    $token = -join ($bytes | ForEach-Object { $_.ToString('x2') })
    Set-EnvFileVar $EnvFile 'PI_WEB_TOKEN' $token
    Info "Generated PI_WEB_TOKEN in $EnvFile"
    Warn "Use this token when opening pi-web from another device: $token"
  }

  # Persist PI_CODING_AGENT_DIR so auto-started pi-web finds the right sessions.
  if ($env:PI_CODING_AGENT_DIR) { Set-EnvFileVar $EnvFile 'PI_CODING_AGENT_DIR' $env:PI_CODING_AGENT_DIR }

  # The Run-key launcher starts with the login default environment. Preserve
  # the install-time PATH so pi-web can find `pi` for browser chat. The added folders
  # are where installers put programs that extensions of pi need, such as claude.
  $folders = @("$env:Path" -split ';' | Where-Object { $_ })
  $added = @(Join-Path $HOME '.local\bin')
  if ($env:APPDATA) { $added += Join-Path $env:APPDATA 'npm' }
  foreach ($folder in $added) {
    if (@($folders | ForEach-Object { $_.TrimEnd('\') }) -notcontains $folder) { $folders += $folder }
  }
  Set-EnvFileVar $EnvFile 'PATH' ($folders -join ';')
}

function Initialize-Autostart {
  New-Item -ItemType Directory -Force -Path $ConfigDir | Out-Null

  $ps1 = @"
# Generated by pi-web install.ps1 — starts pi-web hidden with the environment
# from the env file (PI_WEB_TOKEN, PATH, ...). Regenerated on every install.
`$envFile = '$($EnvFile -replace "'", "''")'
if (Test-Path `$envFile) {
  foreach (`$line in [IO.File]::ReadAllLines(`$envFile)) {
    if (`$line -match '^\s*#' -or `$line -notmatch '=') { continue }
    `$name, `$value = `$line -split '=', 2
    Set-Item -Path ('Env:' + `$name) -Value `$value
  }
}
Start-Process -FilePath '$($Binary -replace "'", "''")' -WindowStyle Hidden
"@
  # With a mark for UTF-8 and UTF-16: without, letters beyond ASCII in a user's name are
  # read wrong.
  [IO.File]::WriteAllText($LauncherPs1, "$ps1`r`n", (New-Object Text.UTF8Encoding $true))

  # wscript runs the PowerShell launcher with window style 0 so login does not
  # flash a console window.
  $vbs = 'CreateObject("WScript.Shell").Run "powershell.exe -NoProfile -NonInteractive -ExecutionPolicy Bypass -File ""' + $LauncherPs1 + '""", 0, False'
  [IO.File]::WriteAllText($LauncherVbs, "$vbs`r`n", [Text.Encoding]::Unicode)

  if (-not (Test-Path $RunKey)) { New-Item -Path $RunKey | Out-Null }
  Set-ItemProperty -Path $RunKey -Name 'pi-web' -Value ('wscript.exe "' + $LauncherVbs + '"')
  Info 'Windows auto-start configured (Run key + hidden launcher)'
}

function Get-ServiceAgentDir {
  $dir = $null
  if (Test-Path -LiteralPath $EnvFile) {
    $dir = Read-EnvLines $EnvFile | Where-Object { $_ -match '^PI_CODING_AGENT_DIR=' } |
      ForEach-Object { ($_ -replace '^PI_CODING_AGENT_DIR=', '').Trim() } | Select-Object -Last 1
  }
  if ($dir) { $dir } else { Join-Path $HOME '.pi\agent' }
}

# A key from an earlier pi-web makes this one connect: nobody should have to guess.
function Write-WebsiteKeys($previous) {
  $current = Get-ServiceAgentDir
  foreach ($dir in @(@($current, $previous, (Join-Path $HOME '.pi\agent')) | Select-Object -Unique)) {
    $key = Join-Path $dir 'pi-web\remote.json'
    if (-not (Test-Path -LiteralPath $key)) { continue }
    $remove = "Remove-Item -LiteralPath '$($key -replace "'", "''")'"
    if ($dir -eq $current) {
      Info "This pi-web connects to the piremotecontrol website, with the key in $key. To stop that: $remove"
    } else {
      Warn "Another folder has a key for the piremotecontrol website, which this pi-web does not use: $key. To remove it: $remove"
    }
  }
}

function Start-PiWeb {
  Start-Process -FilePath 'wscript.exe' -ArgumentList ('"' + $LauncherVbs + '"')
}

# Whether the version that was just installed answers. Asking for a token is an answer.
function Test-PiWebAnswers($tag) {
  try {
    # pi-web writes this file once it has its port.
    $file = Join-Path (Get-ServiceAgentDir) 'pi-web\pi-web-state.json'
    $state = Get-Content -LiteralPath $file -Raw -ErrorAction Stop | ConvertFrom-Json
  } catch { return $false }
  # Versions before beta.57 do not write theirs.
  if (-not $state.port -or ($state.version -and $state.version -ne $tag)) { return $false }
  $script:Port = $state.port
  $address = if ($state.host -and $state.host -notin '0.0.0.0', '::') { $state.host } else { '127.0.0.1' }
  if ($address -like '*:*') { $address = "[$address]" }
  try {
    $request = [Net.WebRequest]::Create("http://${address}:$($state.port)/")
    $request.Proxy = $null
    $request.Timeout = 3000
    $request.GetResponse().Close()
    return $true
  } catch {
    $problem = $_.Exception
    while ($problem -and $problem -isnot [Net.WebException]) { $problem = $problem.InnerException }
    return [bool]($problem -and $problem.Response)
  }
}

# Asking Tailscale can take pi-web 12 seconds before it has its port.
function Write-Result($tag, $seconds = 30) {
  Info 'Waiting for pi-web to answer...'
  for ($waited = 0; -not (Test-PiWebAnswers $tag); $waited++) {
    if ($waited -ge $seconds) {
      Warn "pi-web $tag is installed, but it does not answer yet. To see why, run it here: & '$Binary'"
      return
    }
    Start-Sleep -Seconds 1
  }
  Info "Done! pi-web $tag is ready: http://127.0.0.1:$script:Port"
  if ($script:NewPi) { Info 'pi needs a model once: open a new PowerShell, run pi, type /login and choose a provider.' }
}

function Main {
  Write-Host ''
  Info 'pi-web installer (Windows)'
  Write-Host ''

  # As in install.sh: pi-remote beside pi-web does nothing.
  if ($env:npm_package_name -eq '@ygncode/pi-remote' -and $PSScriptRoot -and
    (Test-Path (Join-Path $PSScriptRoot '..\pi-web\package.json'))) {
    Info 'The package @ygncode/pi-web is installed too, and has the program. Nothing to do.'
    return
  }

  $arch = Get-Arch

  $tag = Get-PackageTag
  if ($tag) { Info "Using pi-web package version $tag." } else { $tag = Get-LatestTag }

  # The package comes with pi, and an update must not ask anything.
  $standalone = -not (Get-PackageTag) -and -not $env:PI_WEB_INPLACE_UPDATE
  if ($standalone) {
    $identity = New-Object Security.Principal.WindowsPrincipal ([Security.Principal.WindowsIdentity]::GetCurrent())
    if ($identity.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
      Warn 'This PowerShell runs as administrator, so pi-web, and whoever can open it, gets those rights until you log out.'
      Warn 'Better: press Ctrl+C, open PowerShell normally and run the same line there.'
    }
    if (-not (Find-Pi)) { Install-Pi }
    if ((Find-Pi) -and -not (Test-HasBash)) { Install-Bash }
  }

  $installed = Get-InstalledVersion
  if ((Test-Path $Binary) -and $installed -eq $tag) {
    Install-Ctl
    if ($standalone) { Add-PiPackage }
    Info "Already up-to-date ($tag)."
    Write-Host ''
    return
  }
  if ($installed) { Info "Update available: $installed -> $tag" }

  $tmpBinary = Get-Binary $arch $tag
  # Before anything is stopped or replaced.
  Assert-Download $tmpBinary "pi-web-windows-$arch.exe" $tag

  $inplace = [bool]$env:PI_WEB_INPLACE_UPDATE
  $wasRunning = [bool](Get-Process -Name 'pi-web' -ErrorAction SilentlyContinue)
  if ((Test-Path $Binary) -and -not $inplace) { Stop-PiWeb }

  try {
    Install-Binary $tmpBinary $tag
    Install-Ctl
    if (-not $inplace) {
      $previousAgentDir = Get-ServiceAgentDir
      Initialize-EnvFile
      Initialize-Autostart
    }
  } catch {
    if ($wasRunning -and -not $inplace -and (Test-Path $LauncherVbs)) { Start-PiWeb }
    throw "$_ Fix this, then run the installer again. Installed is: $(Get-InstalledVersion)"
  }

  # In-place self-update: pi-web triggered this and restarts itself afterward.
  # Skip env/auto-start setup so we don't kill the npm process running this
  # script or clobber the launcher's PATH.
  if ($inplace) {
    Info "Binary updated to $tag; pi-web will restart to apply it."
    Write-Host ''
    return
  }

  Write-WebsiteKeys $previousAgentDir

  Info 'pi-web will listen on localhost; if Tailscale is running, it will publish HTTPS with Tailscale Serve.'
  Start-PiWeb
  if ($standalone) { Add-PiPackage }

  Write-Result $tag
  Write-Host ''
}

Main
