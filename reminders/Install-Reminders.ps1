<#
  Setup for the daily task reminder emails. Run it by double-clicking "Install Reminders.cmd".
  It asks three questions, then creates a Windows scheduled task that runs every morning.
  You can run it again at any time to change your answers.
#>
$ErrorActionPreference = 'Stop'

$TaskName   = 'Task Tracker Email Reminders'
$AppFolder  = Join-Path $env:LOCALAPPDATA 'TaskTrackerReminders'
$ConfigPath = Join-Path $AppFolder 'config.json'
$ScriptName = 'Send-TaskReminders.ps1'
$DataFileName = 'sem-coach-data.json'

# Returns $true if this Windows can run PowerShell with no window at all
# (conhost.exe --headless). Tries it once with a tiny command that writes a marker file.
function Test-HeadlessConsole {
    $marker = Join-Path ([IO.Path]::GetTempPath()) ('tt-headless-' + [guid]::NewGuid().ToString('N') + '.txt')
    try {
        $p = Start-Process -FilePath 'conhost.exe' -ArgumentList @('--headless', 'powershell.exe', '-NoProfile', '-NonInteractive', '-Command', "Set-Content -Path '$marker' -Value ok") -PassThru -WindowStyle Hidden
        if (-not $p.WaitForExit(30000)) { try { $p.Kill() } catch { }; return $false }
        return (Test-Path $marker)
    } catch {
        return $false
    } finally {
        if (Test-Path $marker) { Remove-Item $marker -Force -ErrorAction SilentlyContinue }
    }
}

function Say([string]$Text, [string]$Color = 'White') { Write-Host $Text -ForegroundColor $Color }
function Get-Prop($Object, [string]$Name) {
    if ($null -eq $Object) { return $null }
    $p = $Object.PSObject.Properties[$Name]
    if ($null -eq $p) { return $null }
    return $p.Value
}

try {
    Say ''
    Say '=== Task Tracker daily email reminders: setup ===' 'Cyan'
    Say 'This sets up a small job on this computer that checks your tasks every morning'
    Say 'and emails you, through Outlook, about tasks that are coming up or overdue.'
    Say ''

    # 1. Copy the reminder script to a fixed place so the job keeps working even if you
    #    delete the download.
    $source = Join-Path $PSScriptRoot $ScriptName
    if (-not (Test-Path $source)) { throw "Could not find $ScriptName next to this setup file. Keep all the files from the 'reminders' folder together." }
    if (-not (Test-Path $AppFolder)) { New-Item -ItemType Directory -Path $AppFolder -Force | Out-Null }
    $installed = Join-Path $AppFolder $ScriptName
    Copy-Item -Path $source -Destination $installed -Force
    try { Unblock-File -Path $installed } catch { }
    $cryptoSource = Join-Path $PSScriptRoot 'ReminderCrypto.ps1'
    if (-not (Test-Path $cryptoSource)) { throw "Could not find ReminderCrypto.ps1 next to this setup file. Keep all the files from the 'reminders' folder together." }
    $cryptoInstalled = Join-Path $AppFolder 'ReminderCrypto.ps1'
    Copy-Item -Path $cryptoSource -Destination $cryptoInstalled -Force
    try { Unblock-File -Path $cryptoInstalled } catch { }
    . $cryptoInstalled
    $PassphrasePath = Join-Path $AppFolder 'passphrase.dat'

    # Previous answers, if setup was run before.
    $old = $null
    if (Test-Path $ConfigPath) { try { $old = Get-Content $ConfigPath -Raw | ConvertFrom-Json } catch { } }

    # 2. Where is the data file?
    Say 'Step 1 of 3: Pick the folder where the task tracker saves your data.' 'Yellow'
    Say "  (It is the folder you chose in the app. It contains a file called $DataFileName.)"
    Add-Type -AssemblyName System.Windows.Forms
    $folder = $null
    while (-not $folder) {
        $dlg = New-Object System.Windows.Forms.FolderBrowserDialog
        $dlg.Description = "Pick the folder that contains $DataFileName"
        $dlg.ShowNewFolderButton = $false
        if ($old -and (Get-Prop $old 'dataFolder')) { $dlg.SelectedPath = (Get-Prop $old 'dataFolder') }
        $owner = New-Object System.Windows.Forms.Form -Property @{ TopMost = $true }
        $result = $dlg.ShowDialog($owner)
        $owner.Dispose()
        if ($result -ne [System.Windows.Forms.DialogResult]::OK) { throw 'Setup cancelled. Nothing was changed.' }
        if (Test-Path (Join-Path $dlg.SelectedPath $DataFileName)) {
            $folder = $dlg.SelectedPath
        } else {
            Say "  That folder does not contain $DataFileName. Please pick again." 'Red'
        }
    }
    Say "  Using: $folder" 'Green'

    # Read a few settings from the data file to suggest defaults.
    $data = $null
    try { $data = Get-Content (Join-Path $folder $DataFileName) -Raw -Encoding UTF8 | ConvertFrom-Json } catch { }
    $locked = Test-IsLockedDataFile $data
    $unlocked = $false
    if ($locked) {
        Say ''
        Say 'Your data file is locked with a passphrase.' 'Yellow'
        Say '  To read your tasks each morning, the tool needs that passphrase. It is saved on this'
        Say '  computer only, scrambled by Windows so that only your Windows sign-in can read it.'
        Say '  It is never put in the app, the data folder, or anywhere online.'
        for ($try = 1; $try -le 3 -and -not $unlocked; $try++) {
            $secure = Read-Host '  Type your passphrase (it will not show as you type)' -AsSecureString
            $plainPass = ConvertFrom-SecurePlain $secure
            try {
                $data = (Unlock-DataFileText $data $plainPass) | ConvertFrom-Json
                Save-Passphrase $secure $PassphrasePath
                $unlocked = $true
                Say '  Passphrase works. Saved.' 'Green'
            } catch {
                if ($_.Exception.Message -eq 'WRONG_PASSPHRASE') { Say '  That passphrase does not open the file. Try again.' 'Red' }
                else { Say ('  Could not unlock the file: ' + $_.Exception.Message) 'Red'; break }
            } finally {
                $plainPass = $null
            }
        }
        if (-not $unlocked) {
            Say '  Continuing without the passphrase. Reminders will not work until you run setup again.' 'Red'
            $data = $null
        }
    } elseif (Test-Path $PassphrasePath) {
        # The file is not locked any more, so the saved passphrase is not needed.
        Remove-Item -Path $PassphrasePath -Force
        Say '  Your data file is no longer locked, so the saved passphrase was deleted.'
    }
    $settings = Get-Prop $data 'reminderSettings'

    # 3. Who gets the email?
    Say ''
    Say 'Step 2 of 3: Which email address should the reminders go to?' 'Yellow'
    $suggest = $null
    if ($old) { $suggest = Get-Prop $old 'recipient' }
    if (-not $suggest) { $suggest = Get-Prop (Get-Prop $data 'coachProfile') 'email' }
    $to = $null
    while (-not $to) {
        if ($suggest) { $answer = Read-Host "  Email address [press Enter for $suggest]" } else { $answer = Read-Host '  Email address' }
        if (-not $answer) { $answer = $suggest }
        if ($answer -and $answer.Trim() -match '^[^@\s;,]+@[^@\s;,]+\.[^@\s;,]+$') { $to = $answer.Trim() }
        else { Say '  That does not look like an email address. Try again.' 'Red' }
    }

    # 4. What time?
    Say ''
    Say 'Step 3 of 3: What time each morning should it send? (24-hour clock, like 08:00)' 'Yellow'
    $suggestTime = $null
    if ($old) { $suggestTime = Get-Prop $old 'sendTime' }
    if (-not $suggestTime) { $suggestTime = Get-Prop $settings 'reminderSendTime' }
    if (-not $suggestTime) { $suggestTime = '08:00' }
    $time = $null
    while (-not $time) {
        $answer = Read-Host "  Time [press Enter for $suggestTime]"
        if (-not $answer) { $answer = $suggestTime }
        if ($answer.Trim() -match '^([01]?\d|2[0-3]):([0-5]\d)$') { $time = '{0:D2}:{1}' -f [int]$Matches[1], $Matches[2] }
        else { Say '  Please type a time like 07:30 or 16:00.' 'Red' }
    }

    # 5. Save answers (on this computer only, never in the app's data file).
    $config = [ordered]@{ dataFolder = $folder; recipient = $to; sendTime = $time }
    ($config | ConvertTo-Json) | Set-Content -Path $ConfigPath -Encoding UTF8

    # 6. Create (or replace) the scheduled task. It starts at the send time and checks again
    #    every hour for 12 hours, in case the computer was off, asleep, or offline. The script
    #    itself makes sure only one email goes out per day.
    $hh = [int]$time.Substring(0, 2); $mm = [int]$time.Substring(3, 2)
    $at = (Get-Date).Date.AddHours($hh).AddMinutes($mm)
    $psArgs = '-NoProfile -NonInteractive -ExecutionPolicy Bypass -WindowStyle Hidden -File "{0}"' -f $installed
    # "-WindowStyle Hidden" alone still flashes a window for a moment, because Windows opens
    # the window before PowerShell gets a chance to hide it. Starting PowerShell through
    # Windows' own console host in "headless" mode means no window is ever created.
    # That option is not on every version of Windows, so check that it works here first.
    $useHeadless = Test-HeadlessConsole
    if ($useHeadless) {
        $action = New-ScheduledTaskAction -Execute 'conhost.exe' -Argument ('--headless powershell.exe ' + $psArgs)
    } else {
        $action = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument $psArgs
    }
    $trigger = New-ScheduledTaskTrigger -Daily -At $at
    $repeat = New-ScheduledTaskTrigger -Once -At $at -RepetitionInterval (New-TimeSpan -Hours 1) -RepetitionDuration (New-TimeSpan -Hours 12)
    $trigger.Repetition = $repeat.Repetition
    $taskSettings = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit (New-TimeSpan -Minutes 10) -MultipleInstances IgnoreNew
    $user = [Security.Principal.WindowsIdentity]::GetCurrent().Name
    $principal = New-ScheduledTaskPrincipal -UserId $user -LogonType Interactive -RunLevel Limited
    Register-ScheduledTask -TaskName $TaskName -Action $action -Trigger $trigger -Settings $taskSettings -Principal $principal -Description 'Emails a daily summary of task tracker tasks that are due soon or overdue.' -Force | Out-Null

    Say ''
    Say "Done. Every day at $time (or as soon as your computer is on after that) you will get" 'Green'
    Say "an email at $to if any tasks need a reminder." 'Green'
    if ($useHeadless) {
        Say 'It runs silently in the background, with no window popping up.'
    } else {
        Say 'Note: this version of Windows may show a PowerShell window for a split second each time it checks.' 'Yellow'
    }

    # Warnings about app settings that would stop emails.
    if ($locked -and -not $unlocked) {
        Say ''
        Say 'WARNING: the tool does not have your passphrase, so it cannot read your tasks.' 'Red'
        Say 'Run setup again and type your passphrase when it asks.' 'Red'
    } elseif ($settings -and (Get-Prop $settings 'enabled') -ne $true) {
        Say ''
        Say 'NOTE: email reminders are switched OFF in the app (Settings > Email Reminders).' 'Red'
        Say 'Switch them on there, otherwise no reminder emails will be sent.' 'Red'
    } elseif ($settings -and (Get-Prop $settings 'sendDailyDigest') -eq $false) {
        Say ''
        Say 'NOTE: the daily summary email is switched OFF in the app (Settings > Email Reminders).' 'Red'
        Say 'Switch it on there, otherwise no reminder emails will be sent.' 'Red'
    }
    Say ''
    Say 'Only tasks that have a reminder chosen in the app (for example "1 day before") are included.'
    if (-not $locked) {
        Say 'If you turn on the passphrase lock in the app later, run this setup again so the tool can still read your tasks.'
    }

    # 7. Test email.
    Say ''
    $yn = Read-Host 'Send a test email now with made-up sample tasks? (Y/N)'
    if ($yn -match '^[Yy]') {
        & powershell.exe -NoProfile -ExecutionPolicy Bypass -File $installed -Test
        if ($LASTEXITCODE -eq 0) {
            Say 'Test email sent. Check your inbox (it can take a minute).' 'Green'
            Say 'If Outlook showed a security warning, choose Allow.'
        } else {
            Say 'The test email did not send. See the message above.' 'Red'
        }
    }
}
catch {
    Say ''
    Say ('Setup stopped: ' + $_.Exception.Message) 'Red'
}
