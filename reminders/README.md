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
- **Passphrase lock:** works with the app's passphrase lock. See the next section.

## If you use the passphrase lock

1. Turn on the passphrase lock in the app first.
2. Then run `Install Reminders.cmd` (or run it again if you set it up before). When it sees the
   file is locked, it asks for your passphrase and checks that it opens the file.
3. The passphrase is saved in `%LOCALAPPDATA%\TaskTrackerReminders\passphrase.dat`, scrambled by
   Windows (DPAPI) so it can only be read back by your Windows account on this computer. It is never
   stored in the app, in your data folder, in OneDrive, or anywhere online, and it is never written
   to the log.

Good to know:

- **If you change the passphrase in the app**, run setup again and type the new one. Until you do,
  you'll get a short email saying the saved passphrase no longer opens the file.
- **The trade-off:** anyone who can sign in to your Windows account on this computer could, with
  some effort, get the saved passphrase back. That is the same protection Windows gives your saved
  Wi-Fi and browser passwords.
- **To remove the saved passphrase**, run `Uninstall Reminders.cmd`.

- **No pop-up windows.** On current Windows it runs completely in the background. (Older
  versions used to flash a PowerShell window for a moment each hour. If you set it up before
  this fix, run `Install Reminders.cmd` again to get the silent version.)

## Moving to a new computer

The reminder job lives on the computer where you ran setup, so it does not move with you.

1. On the new computer, make sure Outlook (classic) is set up and OneDrive has synced your data folder.
2. Download the latest `reminders` folder and run `Install Reminders.cmd` there. If you use the
   passphrase lock, you'll be asked for it again: the saved copy only works on the computer it was
   saved on.
3. On the old computer, if you still have it, run `Uninstall Reminders.cmd` so you don't get two emails.

## Handy extras

- **See today's email without sending it:** double-click `Preview Today's Email.cmd`.
- **Change your answers:** run `Install Reminders.cmd` again.
- **Turn it off completely:** double-click `Uninstall Reminders.cmd`. Your data is not touched.
- **Check what it did:** open `%LOCALAPPDATA%\TaskTrackerReminders\log.txt`
  (paste that path into the File Explorer address bar).

## For the technically curious

- `ReminderCrypto.ps1` unlocks a passphrase-locked file. The app uses PBKDF2-SHA256 (100,000
  rounds) and AES-256-GCM. Windows PowerShell 5.1 has no AES-GCM, so this decrypts with AES in
  counter mode (what GCM uses underneath) and then checks the app's stored SHA-256 checksum, so a
  wrong passphrase or damaged file is always caught. Needs .NET Framework 4.7.2 or newer.
- `Send-TaskReminders.ps1` does the work (PowerShell 5.1, which comes with Windows). Options:
  `-Test` (sample email), `-Preview` (save as HTML, don't send), `-Force` (ignore the time and
  once-a-day checks).
- `Install-Reminders.ps1` copies it to `%LOCALAPPDATA%\TaskTrackerReminders\`, saves your answers in
  `config.json` there, and creates a Windows scheduled task named "Task Tracker Email Reminders"
  that runs as you, only while you are signed in (Outlook needs that).
- Email is sent with Outlook's own automation interface (COM), so it uses your existing
  Outlook account. No passwords are stored anywhere.
