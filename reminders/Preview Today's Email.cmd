@echo off
rem Shows what today's reminder email would look like, without sending it.
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%LOCALAPPDATA%\TaskTrackerReminders\Send-TaskReminders.ps1" -Preview
echo.
pause
