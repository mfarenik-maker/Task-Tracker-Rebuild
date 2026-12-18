# Daily email reminders

A small tool that runs on your Windows computer every morning, looks at your task tracker
data, and emails you through Outlook about tasks that are coming up or overdue.
It replaces the old Power Automate setup. Nothing is sent to any outside service: the email
goes out from your own Outlook, the same as an email you write yourself.

## What you need

- A Windows computer with **Outlook (classic, desktop)** installed and signed in.
- The task tracker saving its data to a folder on that computer (for example a OneDrive folder).
- In the app, under **Settings > Email Reminders**, reminders switched **on**.
- On each task you want reminders for, a reminder choice such as "1 day before".

## Set it up (about 2 minutes)

1. Download this `reminders` folder to your computer (keep all the files together).
2. Double-click **`Install Reminders.cmd`**.
   - If Windows shows "Windows protected your PC", click **More info**, then **Run anyway**.
3. Answer three questions:
   1. Pick the folder where the app saves your data (the one with `sem-coach-data.json` in it).
   2. Type the email address the reminders should go to.
   3. Type the time to send each morning (for example `08:00`).
4. Say **Y** to send a test email. If Outlook asks whether to allow another program to send
   email, choose **Allow**.

That's it. You can delete the downloaded folder afterwards if you like: setup keeps its own copy.

## What the email contains

One email a day, only on days when something needs a reminder. It lists each task's title,
due date, priority and status, with overdue tasks at the top. The customer name is added only
if "include customer names" is switched on in the app. Notes, account numbers, usage numbers,
addresses and contacts are never included.

Which tasks are included, based on each task's reminder choice in the app:

| Reminder choice | Included on |
| --- | --- |
| On due date | the day it is due |
| 1 day before | the day before it is due |
| 3 days before | 3 days before it is due |
| 1 week before | 7 days before it is due |
| Daily | every day until it is due |
| Any of the above, once overdue | every day until you mark it complete |
| None, or completed tasks | never |

## Good to know

- **Computer off at send time?** It sends as soon as the computer is on and you are signed in
  (it checks every hour for 12 hours after the send time). It never sends more than one
  reminder email a day.
- **It only reads your data file.** It never changes it.
- **If something goes wrong** (for example the data file can't be found), it tries again each
  hour, and if it still fails 2 hours after the send time it emails you a short note saying what
  happened and how to fix it.
- **Passphrase lock:** if you turn on the app's passphrase lock, this tool can't read your tasks
  and will email you a note saying so. It never asks for or stores your passphrase.

## Handy extras

- **See today's email without sending it:** double-click `Preview Today's Email.cmd`.
- **Change your answers:** run `Install Reminders.cmd` again.
- **Turn it off completely:** double-click `Uninstall Reminders.cmd`. Your data is not touched.
- **Check what it did:** open `%LOCALAPPDATA%\TaskTrackerReminders\log.txt`
  (paste that path into the File Explorer address bar).

## For the technically curious

- `Send-TaskReminders.ps1` does the work (PowerShell 5.1, which comes with Windows). Options:
  `-Test` (sample email), `-Preview` (save as HTML, don't send), `-Force` (ignore the time and
  once-a-day checks).
- `Install-Reminders.ps1` copies it to `%LOCALAPPDATA%\TaskTrackerReminders\`, saves your answers in
  `config.json` there, and creates a Windows scheduled task named "Task Tracker Email Reminders"
  that runs as you, only while you are signed in (Outlook needs that).
- Email is sent with Outlook's own automation interface (COM), so it uses your existing
  Outlook account. No passwords are stored anywhere.
