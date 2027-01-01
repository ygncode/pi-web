# pi-web installer for Windows — downloads the binary and sets up auto-start.
#
# Standalone (no pi required):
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
# Requires the pi CLI plus a bash for pi's shell tool (Git Bash is enough —
# see pi's docs/windows.md).

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'

$Repo = 'ygncode/pi-web'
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

function Info($msg) { Write-Host "-> $msg" }
function Warn($msg) { Write-Host "!  $msg" -ForegroundColor Yellow }

function Get-Arch {
  $arch = "$env:PROCESSOR_ARCHITECTURE"
  # An x64 PowerShell on ARM64 reports AMD64; prefer the OS architecture.
  try { $arch = [System.Runtime.InteropServices.RuntimeInformation]::OSArchitecture.ToString() } catch {}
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
  $rels = @(Invoke-RestMethod "https://api.github.com/repos/${Repo}/releases?per_page=1")
  if ($rels.Count -gt 0 -and $rels[0].tag_name) { return $rels[0].tag_name }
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
  } catch { return $null }
  foreach ($a in $rel.assets) {
    if ($a.name -eq $asset) { return "$($a.digest)" -replace '^sha256:', '' }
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
    Move-Item $src $new -Force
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
  if (Test-Path $file) { $lines = @(Get-Content $file) }
  $found = $false
  $lines = @($lines | ForEach-Object {
    if ($_ -match ('^' + [regex]::Escape($key) + '=')) { $found = $true; "$key=$value" } else { $_ }
  })
  if (-not $found) { $lines += "$key=$value" }
  Set-Content -Path $file -Value $lines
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
`$envFile = '$EnvFile'
if (Test-Path `$envFile) {
  foreach (`$line in Get-Content `$envFile) {
    if (`$line -match '^\s*#' -or `$line -notmatch '=') { continue }
    `$name, `$value = `$line -split '=', 2
    Set-Item -Path ('Env:' + `$name) -Value `$value
  }
}
Start-Process -FilePath '$Binary' -WindowStyle Hidden
"@
  Set-Content -Path $LauncherPs1 -Value $ps1

  # wscript runs the PowerShell launcher with window style 0 so login does not
  # flash a console window.
  $vbs = 'CreateObject("WScript.Shell").Run "powershell.exe -NoProfile -NonInteractive -ExecutionPolicy Bypass -File ""' + $LauncherPs1 + '""", 0, False'
  Set-Content -Path $LauncherVbs -Value $vbs

  Set-ItemProperty -Path $RunKey -Name 'pi-web' -Value ('wscript.exe "' + $LauncherVbs + '"')
  Info 'Windows auto-start configured (Run key + hidden launcher)'
}

function Get-ServiceAgentDir {
  $dir = $null
  if (Test-Path -LiteralPath $EnvFile) {
    $dir = Get-Content -LiteralPath $EnvFile | Where-Object { $_ -match '^PI_CODING_AGENT_DIR=' } |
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
  Info "Done! pi-web $tag is ready."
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

  $installed = Get-InstalledVersion
  if ((Test-Path $Binary) -and $installed -eq $tag) {
    Install-Ctl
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

  Write-Result $tag
  Write-Host ''
}

Main
