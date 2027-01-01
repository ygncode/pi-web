# The line for a new Windows computer, for real. ONLY on a computer that is thrown away,
# such as a GitHub runner: it removes Node.js and Git and installs pi and pi-web.
#   ./run.ps1 PYTHON.exe
param($python)
$ErrorActionPreference = 'Stop'
if (-not $env:GITHUB_ACTIONS) { throw 'Only on a GitHub runner.' }
$script:failures = 0
function Check($what, $ok) {
  if ($ok) { Write-Host "ok   $what" } else { Write-Host "!!   $what" -ForegroundColor Red; $script:failures++ }
}
function Test-Answers { try { (New-Object Net.Sockets.TcpClient).Connect('127.0.0.1', 31415); $true } catch { $false } }

Write-Host "$((Get-CimInstance Win32_OperatingSystem).Caption), $env:PROCESSOR_ARCHITECTURE"
# Git is uninstalled, or winget would find it.
if (Test-Path 'C:\Program Files\nodejs') { Rename-Item 'C:\Program Files\nodejs' 'nodejs-away' }
if (Test-Path 'C:\Program Files\Git\unins000.exe') {
  Start-Process 'C:\Program Files\Git\unins000.exe' '/VERYSILENT', '/NORESTART' -Wait
  for ($i = 0; $i -lt 60 -and (Test-Path 'C:\Program Files\Git\bin\bash.exe'); $i++) { Start-Sleep 1 }
}
$env:PSModulePath = $null
$env:Path = @([Environment]::GetEnvironmentVariable('Path', 'Machine'), [Environment]::GetEnvironmentVariable('Path', 'User')) -join ';'
Write-Host "FACT: node: $((Get-Command node -ErrorAction SilentlyContinue).Source) bash: $((Get-Command bash.exe -ErrorAction SilentlyContinue).Source)"

$env:INSTALLER = Resolve-Path "$PSScriptRoot\..\..\..\install.ps1"
# As from irm, which gives one text.
$env:TYPE_LINE = 'Get-Content $env:INSTALLER -Raw -Encoding UTF8 | iex'
& $python "$PSScriptRoot\type.py" 'Done! pi-web|does not answer yet|was not installed\.' `
  'Install pi now\? \[Y/n\]: ?=y' 'Node\.js now\? \[Y/n\]: ?=y' 'Choice \[Y(/w)?/n\]: ?=y' 'user PATH now\? \[Y/n\]: ?=y' `
  'Do nothing=y!' 'with winget now[^\r\n]*\[Y/n\]: ?=y' -- "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe" -NoLogo
Check 'the installer ends, with the window open' ($LASTEXITCODE -eq 0)
$env:Path = @([Environment]::GetEnvironmentVariable('Path', 'User'), [Environment]::GetEnvironmentVariable('Path', 'Machine')) -join ';'
$agent = "$HOME\.pi\agent"
Check 'pi runs' ([bool](& "$agent\bin\pi.cmd" --version))
# The ARM runner has no winget, and the bash.exe of WSL keeps pi's installer from bringing one.
if ($env:PROCESSOR_ARCHITECTURE -eq 'ARM64') { Write-Host 'FACT: no bash was installed; the installer said so' }
else { Check 'there is a bash' ((Test-Path 'C:\Program Files\Git\bin\bash.exe') -or (Test-Path "$agent\win-git-bash\bin\bash.exe")) }
$bytes = [IO.File]::ReadAllBytes("$agent\bin\pi-web.exe")
$machine = [BitConverter]::ToUInt16($bytes, [BitConverter]::ToInt32($bytes, 0x3c) + 4)
Check 'the program is for this processor' ($machine -eq $(if ($env:PROCESSOR_ARCHITECTURE -eq 'ARM64') { 0xAA64 } else { 0x8664 }))
Check 'pi-web answers' (Test-Answers)
Check 'pi has the package' ("$(Get-Content "$agent\settings.json" -ErrorAction SilentlyContinue)" -match 'npm:@ygncode/pi-web@beta')
Check 'pi-web-ctl is there' (Test-Path "$agent\bin\pi-web-ctl.cmd")
$entry = (Get-ItemProperty 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run').'pi-web'
Get-Process pi-web | Stop-Process -Force
Start-Sleep 2
cmd.exe /c $entry
for ($i = 0; $i -lt 40 -and -not (Test-Answers); $i++) { Start-Sleep 1 }
Check 'a login starts it' (Test-Answers)
& "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -ExecutionPolicy Bypass -File "$PSScriptRoot\..\..\..\uninstall.ps1" | Out-Host
Check 'the uninstaller removes it' (-not (Test-Path "$agent\bin\pi-web.exe") -and -not (Test-Answers))
Write-Host "$script:failures failed"
exit $script:failures
