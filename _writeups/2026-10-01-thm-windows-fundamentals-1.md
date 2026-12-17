---
id: 2026-10-01-thm-windows-fundamentals-1
date: 2026-10-01
caseId: WT-2026-003
title: "THM Walkthrough: Windows Fundamentals 1"
meta: "October · 2026"
summary: "NTFS, alternate data streams, user accounts and UAC, and why each one matters to a defender."
tools: ["Windows", "NTFS", "UAC"]
type: walkthrough
---

{% raw %}
In part 1 of the Windows Fundamentals module: the desktop, the NTFS file system, user accounts, UAC, the Control Panel and Task Manager. I skipped the first three tasks (basic desktop navigation) and focused on what matters for security.

> My notes from the room. I've left out the answers, since TryHackMe asks people not to publish them.

![image](/assets/images/writeups/2026-10-01-thm-windows-fundamentals-1/01.jpg)

## The file system: NTFS

**NTFS (New Technology File System)** is a *journaling* file system: after a failure it can repair files and folders using a log. FAT16/FAT32 and HPFS couldn't. NTFS also adds:

- files larger than 4 GB
- per-file and per-folder **permissions**
- compression
- encryption with **EFS** ([Encrypting File System](https://docs.microsoft.com/en-us/windows/win32/fileio/file-encryption))

![NTFS permissions and how each applies to files and folders. Credit: Microsoft](/assets/images/writeups/2026-10-01-thm-windows-fundamentals-1/02.png)
*NTFS permissions and how each applies to files and folders. Credit: Microsoft*

To view permissions: right-click → **Properties** → **Security** tab → select a user or group.

### Alternate Data Streams (ADS)

Every file has at least one data stream (`$DATA`). NTFS lets a file carry **extra hidden streams**, and Explorer doesn't show them. PowerShell can:

```
Get-Item .\file.txt -Stream *
```

## The Windows and System32 folders

`C:\Windows` holds the operating system. It doesn't have to be on `C:`, which is why scripts use the environment variable for it instead of a hard-coded path. **System32** holds the files the OS depends on. Deleting things there can make Windows unbootable.

## User accounts, profiles and permissions

Local accounts are either **Administrator** (can change the system: users, groups, software, settings) or **Standard User** (can only change their own files).

- Each account gets a profile folder at `C:\Users\<username>`, created by the User Profile Service the first time the user logs in.
- For more detail, use **Local Users and Groups**: Run → `lusrmgr.msc`. This is where you check an account's group memberships (for example *Remote Desktop Users*), the built-in Guest account, and account descriptions.

## User Account Control (UAC)

Introduced in Windows Vista. Even administrators run with a **standard-privilege token** by default. When something needs more, Windows shows a UAC prompt, and the action only goes ahead if it's approved.

1. Windows detects an action that needs elevation
2. A UAC prompt appears (a shield icon on a button means one will)
3. The user approves, or a Standard User enters admin credentials
4. Without approval, the action is blocked

This limits the damage when an admin user runs malware: the malware doesn't automatically get system-level rights. UAC doesn't apply to the built-in local Administrator account by default.

## Settings, Control Panel and Task Manager

- **Settings** (Windows 8+) is the modern UI for everyday configuration.
- **Control Panel** still has the advanced options. Switch the view to *Small icons* to see everything. *Programs and Features* lists installed software with publisher and version.
- **Task Manager** (right-click the taskbar, or the keyboard shortcut) shows running processes and CPU and memory use. Click *More details* for the full view.

## Why this matters for a SOC analyst

- **ADS hide payloads:** attackers stash scripts or executables in alternate streams (MITRE **T1564.004**). In an investigation, look for files with unexpected extra streams. Sysmon Event ID **15** logs stream creation.
- **Group membership changes are alerts:** a user added to *Administrators* or *Remote Desktop Users* is a classic privilege escalation or persistence step. Watch Security Events **4732** (added to a local group) and **4720** (account created).
- **UAC is not a security boundary:** malware uses UAC *bypass* techniques (T1548.002), such as auto-elevating binaries like `fodhelper.exe`, to elevate without a prompt. Registry changes under `HKCU\Software\Classes\ms-settings` are a known indicator.
- **Account descriptions leak secrets:** admins sometimes put passwords in the description field, and attackers enumerate it. It's worth auditing.
- **Installed-software inventory** is the first place to look for unauthorised remote-access tools like AnyDesk or TeamViewer.

## What I learned

- Most "basic" Windows features are also attacker techniques: ADS for hiding, groups for privilege escalation, UAC for elevation. Knowing the normal behaviour is what lets you spot the abuse.
- `lusrmgr.msc` gives a quick picture of who has what access on a host.
{% endraw %}
