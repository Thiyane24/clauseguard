$ErrorActionPreference = 'Continue'
Start-Transcript -Path "$PSScriptRoot\diagnose-voices.log" -Force

Write-Output "=== Available ms/ta/zh speech + basic capabilities ==="
Get-WindowsCapability -Online |
  Where-Object { $_.Name -match '^Language\.(Speech|Basic)~~~(ms-MY|ta-IN|zh-CN)~' } |
  ForEach-Object { Write-Output ("{0}  =>  {1}" -f $_.Name, $_.State) }

Write-Output "=== Re-attempting installs with dependencies ==="
$names = @(
  'Language.Basic~~~ms-MY~0.0.1.0',
  'Language.Speech~~~ms-MY~0.0.1.0',
  'Language.Basic~~~ta-IN~0.0.1.0',
  'Language.Speech~~~ta-IN~0.0.1.0'
)
foreach ($n in $names) {
  Write-Output "Installing $n"
  try {
    $r = Add-WindowsCapability -Online -Name $n -ErrorAction Stop
    Write-Output ("  OK, restart needed: " + $r.RestartNeeded)
  } catch {
    Write-Output ("  FAILED: " + $_.Exception.Message)
  }
}

Write-Output "=== States after install ==="
Get-WindowsCapability -Online |
  Where-Object { $_.Name -match '^Language\.(Speech|Basic)~~~(ms-MY|ta-IN|zh-CN)~' } |
  ForEach-Object { Write-Output ("{0}  =>  {1}" -f $_.Name, $_.State) }

Write-Output "=== OneCore voice tokens ==="
(Get-ChildItem 'HKLM:\SOFTWARE\Microsoft\Speech_OneCore\Voices\Tokens' -ErrorAction SilentlyContinue).PSChildName

Stop-Transcript
