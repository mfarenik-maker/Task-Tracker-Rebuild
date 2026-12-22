# Removes the daily reminder job and its settings from this computer.
# Your task tracker data is not touched.
$TaskName  = 'Task Tracker Email Reminders'
$AppFolder = Join-Path $env:LOCALAPPDATA 'TaskTrackerReminders'
try { Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false -ErrorAction Stop; Write-Host 'Daily reminder job removed.' -ForegroundColor Green }
catch { Write-Host 'No reminder job was set up (nothing to remove).' }
if (Test-Path $AppFolder) { Remove-Item -Path $AppFolder -Recurse -Force; Write-Host 'Reminder settings (and any saved passphrase) removed.' -ForegroundColor Green }
Write-Host 'Your task tracker data was not changed.'
