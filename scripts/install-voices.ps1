$ErrorActionPreference = 'Continue'
Start-Transcript -Path "$PSScriptRoot\install-voices.log" -Force

$capabilities = @(
  'Language.Speech~~~ms-MY~0.0.1.0',
  'Language.Speech~~~ta-IN~0.0.1.0',
  'Language.Speech~~~zh-CN~0.0.1.0'
)

foreach ($cap in $capabilities) {
  Write-Output "=== Installing $cap ==="
  try {
    $result = Add-WindowsCapability -Online -Name $cap -ErrorAction Stop
    Write-Output ("Result: " + $result.RestartNeeded + " / " + $result.State)
  } catch {
    Write-Output "FAILED: $($_.Exception.Message)"
  }
}

Write-Output "=== Installed speech capabilities now ==="
Get-WindowsCapability -Online -Name 'Language.Speech~~~*' |
  Where-Object { $_.State -eq 'Installed' } |
  ForEach-Object { Write-Output $_.Name }

Stop-Transcript
