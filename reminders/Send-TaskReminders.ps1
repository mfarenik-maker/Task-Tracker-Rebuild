<#
.SYNOPSIS
  Reads the task tracker's data file and emails a reminder digest through Outlook.

.DESCRIPTION
  Runs once a day from Windows Task Scheduler (see Install-Reminders.ps1).
  - Reads sem-coach-data.json from the folder you picked in the app. It only READS the file;
    it never changes it.
  - Picks open tasks whose reminder setting says they should be mentioned today, plus any
    overdue task that has a reminder set.
  - Sends one email through Outlook (desktop) and remembers that it sent today, so you never
    get two in one day.

  Privacy: the email only contains task title, due date, priority, status and (only if you
  turned on "include customer names" in the app) the customer name. Never notes, account
  numbers, usage numbers, addresses or contacts.

.PARAMETER Test
  Send a sample email with made-up content right now, to check Outlook works.
.PARAMETER Preview
  Build today's email but do not send it. Saves it as an .html file and opens it.
.PARAMETER Force
  Send even if the send time has not been reached or an email was already sent today.
#>
[CmdletBinding()]
param(
    [switch]$Test,
    [switch]$Preview,
    [switch]$Force,
    [string]$ConfigPath,
    # The options below are for testing only.
    [string]$DataFile,
    [string]$StatePath,
    [string]$PreviewPath,
    [string]$PassphrasePath,
    [datetime]$Now = (Get-Date)
)

$ErrorActionPreference = 'Stop'
Set-StrictMode -Version 2.0

$AppFolder = Join-Path $env:LOCALAPPDATA 'TaskTrackerReminders'
if (-not $env:LOCALAPPDATA) { $AppFolder = Join-Path ([IO.Path]::GetTempPath()) 'TaskTrackerReminders' }
if (-not $ConfigPath) { $ConfigPath = Join-Path $AppFolder 'config.json' }
if (-not $StatePath)  { $StatePath  = Join-Path $AppFolder 'state.json' }
if (-not $PassphrasePath) { $PassphrasePath = Join-Path $AppFolder 'passphrase.dat' }
$LogPath = Join-Path $AppFolder 'log.txt'
. (Join-Path $PSScriptRoot 'ReminderCrypto.ps1')
$DataFileName = 'sem-coach-data.json'

# ----------------------------------------------------------------- helpers

function Write-Log([string]$Message) {
    $line = '{0}  {1}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $Message
    Write-Host $Message
    try {
        if (-not (Test-Path $AppFolder)) { New-Item -ItemType Directory -Path $AppFolder -Force | Out-Null }
        Add-Content -Path $LogPath -Value $line -Encoding UTF8
        # Keep the log small: last 500 lines.
        $all = @(Get-Content -Path $LogPath -Encoding UTF8)
        if ($all.Count -gt 600) { $all[-500..-1] | Set-Content -Path $LogPath -Encoding UTF8 }
    } catch { }
}

function Get-Prop($Object, [string]$Name, $Default = $null) {
    if ($null -eq $Object) { return $Default }
    $p = $Object.PSObject.Properties[$Name]
    if ($null -eq $p -or $null -eq $p.Value) { return $Default }
    return $p.Value
}

function ConvertTo-HtmlText([string]$Text) {
    if ($null -eq $Text) { return '' }
    return $Text.Replace('&', '&amp;').Replace('<', '&lt;').Replace('>', '&gt;').Replace('"', '&quot;').Replace("'", '&#39;')
}

# Same date formats the app accepts: YYYY-MM-DD, MM-DD-YYYY, MM/DD/YYYY, or a full date string.
function ConvertTo-DueDate($Value) {
    if ($Value -is [datetime]) { return $Value.Date }   # newer PowerShell turns ISO text into dates
    $Text = [string]$Value
    if ([string]::IsNullOrWhiteSpace($Text)) { return $null }
    $t = $Text.Trim()
    $parts = $t -split '[-/]'
    try {
        if ($t.Length -gt 10 -and $t.Substring(0, 10) -match '^\d{4}-\d{2}-\d{2}$') {
            $y = [int]$t.Substring(0, 4); $m = [int]$t.Substring(5, 2); $dd = [int]$t.Substring(8, 2)
            return (Get-Date -Year $y -Month $m -Day $dd).Date
        }
        if ($parts.Count -eq 3) {
            if ($parts[0].Length -eq 4) {
                $d = Get-Date -Year ([int]$parts[0]) -Month ([int]$parts[1]) -Day ([int]$parts[2])
            } else {
                $d = Get-Date -Year ([int]$parts[2]) -Month ([int]$parts[0]) -Day ([int]$parts[1])
            }
            return $d.Date
        }
        return ([datetime]::Parse($t, [Globalization.CultureInfo]::InvariantCulture)).Date
    } catch {
        return $null
    }
}

function Read-JsonFile([string]$Path) {
    $raw = [IO.File]::ReadAllText($Path, [Text.Encoding]::UTF8)
    return $raw | ConvertFrom-Json
}

function Save-State([string]$Date, [string]$What) {
    $dir = Split-Path -Parent $StatePath
    if ($dir -and -not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir -Force | Out-Null }
    $obj = [ordered]@{ lastSentDate = $Date; lastSentWhat = $What; lastSentAt = (Get-Date).ToString('o') }
    ($obj | ConvertTo-Json) | Set-Content -Path $StatePath -Encoding UTF8
}

function Get-LastSentDate {
    if (-not (Test-Path $StatePath)) { return $null }
    try { return (Get-Prop (Read-JsonFile $StatePath) 'lastSentDate') } catch { return $null }
}

# Decides which tasks go in today's email. Mirrors the original app's rules:
#   on_due_date     -> the day it is due
#   1_day_before    -> 1 day before
#   3_days_before   -> 3 days before
#   1_week_before   -> 7 days before
#   daily           -> every day until it is due
#   any of the above and overdue -> every day until it is completed
#   none / completed -> never
function Get-TasksDueForReminder($Tasks, [datetime]$Today) {
    $today = $Today.Date
    $todayKey = $today.ToString('yyyy-MM-dd')
    $result = @()
    foreach ($task in @($Tasks)) {
        if ($null -eq $task) { continue }
        if ((Get-Prop $task 'status') -eq 'completed') { continue }
        $interval = Get-Prop $task 'emailReminderInterval' 'none'
        if (-not $interval -or $interval -eq 'none') { continue }
        # The old app marked tasks it had already emailed today; respect that too.
        $lastKey = Get-Prop $task 'lastReminderKey'
        if ($lastKey -and $lastKey -eq ('{0}:{1}' -f (Get-Prop $task 'id'), $todayKey)) { continue }

        $due = ConvertTo-DueDate (Get-Prop $task 'dueDate')
        if ($null -eq $due) { continue }
        $days = [int][math]::Round(($due - $today).TotalDays)

        $include = $false
        if ($days -lt 0) { $include = $true }
        else {
            switch ($interval) {
                'on_due_date'   { $include = ($days -eq 0) }
                '1_day_before'  { $include = ($days -eq 1) }
                '3_days_before' { $include = ($days -eq 3) }
                '1_week_before' { $include = ($days -eq 7) }
                'daily'         { $include = ($days -ge 0) }
                default         { $include = $false }
            }
        }
        if ($include) {
            $result += [pscustomobject]@{ Task = $task; Due = $due; DaysUntilDue = $days }
        }
    }
    return @($result | Sort-Object DaysUntilDue, @{ Expression = { [string](Get-Prop $_.Task 'title') } })
}

function Get-WhenText([int]$Days) {
    if ($Days -lt -1) { return ('Overdue by {0} days' -f (-$Days)) }
    if ($Days -eq -1) { return 'Overdue by 1 day' }
    if ($Days -eq 0)  { return 'Due today' }
    if ($Days -eq 1)  { return 'Due tomorrow' }
    return ('Due in {0} days' -f $Days)
}

$StatusLabels = @{ todo = 'To do'; in_progress = 'In progress'; completed = 'Completed' }
$PriorityLabels = @{ low = 'Low'; medium = 'Medium'; high = 'High'; urgent = 'Urgent' }

function Build-DigestEmail($Items, $CustomerNames, [bool]$IncludeCustomers, [datetime]$Today) {
    $count = @($Items).Count
    $overdue = @($Items | Where-Object { $_.DaysUntilDue -lt 0 }).Count
    $subject = 'Task reminders: {0} {1}' -f $count, $(if ($count -eq 1) { 'task needs attention' } else { 'tasks need attention' })
    if ($overdue -gt 0) { $subject += (' ({0} overdue)' -f $overdue) }

    $rows = New-Object System.Text.StringBuilder
    foreach ($item in $Items) {
        $t = $item.Task
        $title = ConvertTo-HtmlText ([string](Get-Prop $t 'title' '(untitled task)'))
        $when = Get-WhenText $item.DaysUntilDue
        $whenColor = $(if ($item.DaysUntilDue -lt 0) { '#b42318' } elseif ($item.DaysUntilDue -eq 0) { '#b54708' } else { '#344054' })
        $dueText = $item.Due.ToString('ddd, MMM d, yyyy', [Globalization.CultureInfo]::InvariantCulture)
        $pRaw = [string](Get-Prop $t 'priority' '')
        $sRaw = [string](Get-Prop $t 'status' '')
        $priority = $(if ($PriorityLabels.ContainsKey($pRaw)) { $PriorityLabels[$pRaw] } else { $pRaw })
        $status = $(if ($StatusLabels.ContainsKey($sRaw)) { $StatusLabels[$sRaw] } else { $sRaw })
        $bits = @()
        if ($priority) { $bits += 'Priority: ' + (ConvertTo-HtmlText $priority) }
        if ($status)   { $bits += 'Status: ' + (ConvertTo-HtmlText $status) }
        if ($IncludeCustomers) {
            $cid = [string](Get-Prop $t 'customerId' '')
            if ($cid -and $CustomerNames.ContainsKey($cid)) {
                $bits += 'Customer: ' + (ConvertTo-HtmlText $CustomerNames[$cid])
            }
        }
        $details = $bits -join ' &middot; '
        [void]$rows.Append(@"
<tr>
  <td style="padding:12px 14px;border-bottom:1px solid #e4e7ec;">
    <div style="font-size:14px;font-weight:600;color:#101828;">$title</div>
    <div style="font-size:12px;color:#667085;margin-top:3px;">$details</div>
  </td>
  <td style="padding:12px 14px;border-bottom:1px solid #e4e7ec;white-space:nowrap;text-align:right;">
    <div style="font-size:13px;font-weight:600;color:$whenColor;">$when</div>
    <div style="font-size:12px;color:#667085;margin-top:3px;">$dueText</div>
  </td>
</tr>
"@)
    }

    $dateText = $Today.ToString('dddd, MMMM d', [Globalization.CultureInfo]::InvariantCulture)
    $html = @"
<div style="font-family:Segoe UI,Arial,sans-serif;max-width:640px;margin:0 auto;color:#101828;">
  <div style="background:#1f4d3a;color:#ffffff;padding:18px 22px;border-radius:10px 10px 0 0;">
    <div style="font-size:12px;letter-spacing:.06em;text-transform:uppercase;opacity:.8;">Daily task reminders</div>
    <div style="font-size:20px;font-weight:600;margin-top:4px;">$dateText</div>
  </div>
  <table role="presentation" cellspacing="0" cellpadding="0" style="width:100%;border:1px solid #e4e7ec;border-top:none;border-collapse:collapse;">
$($rows.ToString())
  </table>
  <div style="font-size:11px;color:#98a2b3;padding:12px 4px;">Sent automatically from your computer by the task tracker reminder tool. Change which tasks get reminders in the app.</div>
</div>
"@
    return [pscustomobject]@{ Subject = $subject; Html = $html }
}

function Build-ProblemEmail([string]$What, [string]$Fix) {
    $w = ConvertTo-HtmlText $What
    $f = ConvertTo-HtmlText $Fix
    $html = @"
<div style="font-family:Segoe UI,Arial,sans-serif;max-width:640px;margin:0 auto;color:#101828;">
  <div style="background:#b54708;color:#ffffff;padding:18px 22px;border-radius:10px 10px 0 0;font-size:18px;font-weight:600;">Task reminders could not run today</div>
  <div style="border:1px solid #e4e7ec;border-top:none;padding:18px 22px;font-size:14px;line-height:1.5;">
    <p style="margin:0 0 10px;"><b>What happened:</b> $w</p>
    <p style="margin:0;"><b>How to fix it:</b> $f</p>
  </div>
</div>
"@
    return [pscustomobject]@{ Subject = 'Task reminders could not run today'; Html = $html }
}

function Send-OutlookEmail([string]$To, [string]$Subject, [string]$Html) {
    $wasRunning = $null -ne (Get-Process -Name OUTLOOK -ErrorAction SilentlyContinue)
    try {
        $outlook = New-Object -ComObject Outlook.Application
    } catch {
        throw "Could not open Outlook. Is Outlook (classic, desktop) installed? Details: $($_.Exception.Message)"
    }
    $mail = $outlook.CreateItem(0)   # 0 = mail item
    $mail.To = $To
    $mail.Subject = $Subject
    $mail.HTMLBody = $Html
    $mail.Send()
    if (-not $wasRunning) {
        # Outlook was started just for this email. Give it time to push the email out
        # of the Outbox before this script ends.
        try { $outlook.Session.SendAndReceive($false) } catch { }
        Start-Sleep -Seconds 30
    }
    [void][Runtime.InteropServices.Marshal]::ReleaseComObject($mail)
    [void][Runtime.InteropServices.Marshal]::ReleaseComObject($outlook)
}

function Deliver($Email, [string]$To, [string]$StateNote) {
    if ($Preview) {
        $path = $PreviewPath
        if (-not $path) { $path = Join-Path ([IO.Path]::GetTempPath()) 'task-reminder-preview.html' }
        $doc = "<html><head><meta charset=`"utf-8`"><title>$(ConvertTo-HtmlText $Email.Subject)</title></head><body style=`"background:#f2f4f7;padding:24px;`"><p style=`"font-family:Segoe UI,Arial;color:#667085;`">Subject: <b>$(ConvertTo-HtmlText $Email.Subject)</b><br>To: $(ConvertTo-HtmlText $To)</p>$($Email.Html)</body></html>"
        [IO.File]::WriteAllText($path, $doc, [Text.Encoding]::UTF8)
        Write-Log "Preview saved (not sent): $path"
        if ($env:OS -eq 'Windows_NT') { Start-Process $path }
        return
    }
    Send-OutlookEmail -To $To -Subject $Email.Subject -Html $Email.Html
    Write-Log "Email sent to $To : $($Email.Subject)"
    if ($StateNote) { Save-State $Now.Date.ToString('yyyy-MM-dd') $StateNote }
}

# ----------------------------------------------------------------- main

try {
    if (-not (Test-Path $ConfigPath)) {
        throw "Setup has not been run yet (no settings file at $ConfigPath). Double-click 'Install Reminders.cmd' first."
    }
    $config = Read-JsonFile $ConfigPath
    $to = [string](Get-Prop $config 'recipient' '')
    if (-not $to) { throw "No email address is set. Run setup again." }
    $sendTime = [string](Get-Prop $config 'sendTime' '08:00')
    if (-not $DataFile) { $DataFile = Join-Path ([string](Get-Prop $config 'dataFolder' '')) $DataFileName }

    if ($Test) {
        $fake = @(
            [pscustomobject]@{ Task = [pscustomobject]@{ title = 'Sample task: send kickoff agenda (test)'; priority = 'high'; status = 'todo' }; Due = $Now.Date.AddDays(-2); DaysUntilDue = -2 },
            [pscustomobject]@{ Task = [pscustomobject]@{ title = 'Sample task: review meter readings (test)'; priority = 'medium'; status = 'in_progress' }; Due = $Now.Date; DaysUntilDue = 0 },
            [pscustomobject]@{ Task = [pscustomobject]@{ title = 'Sample task: book site visit (test)'; priority = 'low'; status = 'todo' }; Due = $Now.Date.AddDays(3); DaysUntilDue = 3 }
        )
        $email = Build-DigestEmail $fake @{} $false $Now
        $email.Subject = '[TEST] ' + $email.Subject
        Deliver $email $to $null
        exit 0
    }

    $today = $Now.Date.ToString('yyyy-MM-dd')
    $hm = $sendTime -split ':'
    $sendAt = $Now.Date.AddHours([int]$hm[0]).AddMinutes([int]$hm[1])
    $quickRun = ($Force -or $Preview)
    if (-not $quickRun) {
        if ((Get-LastSentDate) -eq $today) { Write-Log 'Already sent today. Nothing to do.'; exit 0 }
        if ($Now -lt $sendAt) { Write-Log "Too early (send time is $sendTime). Nothing to do yet."; exit 0 }
    }
    # Problems such as OneDrive not being ready yet often fix themselves. The scheduled task
    # tries again every hour, so only send a "could not run" email if it is still failing
    # 2 hours after the send time.
    $tooSoonToComplain = (-not $quickRun -and $Now -lt $sendAt.AddHours(2))

    if (-not (Test-Path -LiteralPath $DataFile)) {
        Write-Log "Data file not found: $DataFile"
        if ($tooSoonToComplain) { Write-Log 'Will try again next hour.'; exit 1 }
        $email = Build-ProblemEmail "The reminder tool could not find your data file at: $DataFile" "Make sure OneDrive is running and signed in, and that the folder still exists. If you moved the app's folder, run setup again and pick the new folder."
        Deliver $email $to 'problem: file not found'
        exit 1
    }

    $data = Read-JsonFile $DataFile

    if (Test-IsLockedDataFile $data) {
        $passphrase = $null
        try { $passphrase = Read-SavedPassphrase $PassphrasePath } catch { $passphrase = $null }
        $problem = $null
        if (-not $passphrase) {
            $problem = 'Your data file is locked with a passphrase, and the reminder tool does not have it yet.'
        } else {
            try {
                $data = (Unlock-DataFileText $data $passphrase) | ConvertFrom-Json
            } catch {
                if ($_.Exception.Message -eq 'WRONG_PASSPHRASE') {
                    $problem = 'Your data file is locked with a passphrase, and the passphrase the reminder tool has saved no longer opens it. (Did you change the passphrase in the app?)'
                } else {
                    $problem = 'Your data file is locked with a passphrase, and the reminder tool could not unlock it: ' + $_.Exception.Message
                }
            } finally {
                $passphrase = $null
            }
        }
        if ($problem) {
            Write-Log $problem
            if ($tooSoonToComplain) { Write-Log 'Will try again next hour.'; exit 1 }
            $email = Build-ProblemEmail $problem "Double-click 'Install Reminders.cmd' again and type your current passphrase when it asks. It is saved on this computer, protected by your Windows sign-in."
            Deliver $email $to 'problem: file locked'
            exit 1
        }
    }

    $settings = Get-Prop $data 'reminderSettings'
    if ($null -ne $settings) {
        if ((Get-Prop $settings 'enabled' $false) -ne $true) {
            Write-Log 'Email reminders are turned off in the app (Settings > Email Reminders). Nothing sent.'
            if (-not $Preview) { exit 0 }
        }
        if ((Get-Prop $settings 'sendDailyDigest' $true) -ne $true) {
            Write-Log 'The daily summary email is turned off in the app. Nothing sent.'
            if (-not $Preview) { exit 0 }
        }
    }
    $includeCustomers = ((Get-Prop $settings 'includeCustomerNames' $false) -eq $true)

    $customerNames = @{}
    foreach ($c in @(Get-Prop $data 'customers' @())) {
        $id = [string](Get-Prop $c 'id' ''); $name = [string](Get-Prop $c 'name' '')
        if ($id -and $name) { $customerNames[$id] = $name }
    }

    $items = Get-TasksDueForReminder (Get-Prop $data 'tasks' @()) $Now
    if (@($items).Count -eq 0) {
        Write-Log 'No tasks need a reminder today. Nothing sent.'
        exit 0
    }

    $email = Build-DigestEmail $items $customerNames $includeCustomers $Now
    Deliver $email $to ('digest: {0} tasks' -f @($items).Count)
    exit 0
}
catch {
    Write-Log ("ERROR: " + $_.Exception.Message)
    exit 2
}
