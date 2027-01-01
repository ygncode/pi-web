# The PATH that install.ps1 saves must have the folders where Claude Code can be.
$ErrorActionPreference = 'Stop'

$work = Join-Path ([IO.Path]::GetTempPath()) ('pi-web-test-' + [IO.Path]::GetRandomFileName())
New-Item -ItemType Directory -Path $work | Out-Null
# Without the last line, which starts the installation.
$source = (Get-Content (Join-Path $PSScriptRoot '..\..\install.ps1') -Raw).TrimEnd()
if (-not $source.EndsWith("`nMain")) { throw 'install.ps1 does not end with Main' }
$script = Join-Path $work 'install.ps1'
Set-Content -Path $script -Value $source.Substring(0, $source.Length - 4)
. $script
$ConfigDir = $work
$EnvFile = Join-Path $work 'env'
$env:PI_WEB_TOKEN = 'made-up'

$localBin = Join-Path $HOME '.local\bin'
$npm = Join-Path $env:APPDATA 'npm'
$before = $env:Path
foreach ($case in @(
    @('C:\one;C:\two', "C:\one;C:\two;$localBin;$npm"),
    @("$($localBin.ToUpper())\;C:\one;$npm", "$($localBin.ToUpper())\;C:\one;$npm"))) {
  $env:Path = $case[0]
  Initialize-EnvFile
  $env:Path = $before
  $saved = @(Get-Content $EnvFile) -match '^PATH='
  if ("$saved" -cne "PATH=$($case[1])") { throw "With PATH=$($case[0]) the file has: $saved" }
}
Remove-Item $work -Recurse -Force
Write-Host 'install.ps1 PATH test passed'
