# Run once. Checks for a new release every hour, under your own account.
#   powershell -ExecutionPolicy Bypass -File install-auto-update.ps1
# Remove with: Unregister-ScheduledTask -TaskName AdTrackerBlockerExtensionUpdate

$ErrorActionPreference = "Stop"
$Script = Join-Path (Split-Path -Parent $MyInvocation.MyCommand.Path) "update-extension.ps1"
$TaskName = "AdTrackerBlockerExtensionUpdate"

$action = New-ScheduledTaskAction -Execute "powershell.exe" `
    -Argument "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$Script`""
$trigger = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(1) `
    -RepetitionInterval (New-TimeSpan -Hours 1) -RepetitionDuration (New-TimeSpan -Days 3650)
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries `
    -DontStopIfGoingOnBatteries -ExecutionTimeLimit (New-TimeSpan -Minutes 10)

Register-ScheduledTask -TaskName $TaskName -Action $action -Trigger $trigger `
    -Settings $settings -Force | Out-Null
Write-Host "Installed '$TaskName'. Log: updater\logs\extension-update.log"
