---
id: 2026-10-02-thm-windows-fundamentals-3
date: 2026-10-02
caseId: WT-2026-005
title: "THM Walkthrough: Windows Fundamentals 3"
meta: "October · 2026"
summary: "Windows Update, Defender, Firewall, SmartScreen, TPM, BitLocker and VSS, and how attackers try to switch them off."
tools: ["Windows", "Defender", "BitLocker", "VSS"]
type: walkthrough
---

{% raw %}
In part 3 of the Windows Fundamentals module: the built-in Microsoft tools that keep a device secure. Windows Update, Windows Security, the firewall, BitLocker, Volume Shadow Copies and more. You can follow along on your own Windows machine as well as the room's VM.

> My notes from the room. I've left out the answers, since TryHackMe asks people not to publish them.

![image](/assets/images/writeups/2026-10-02-thm-windows-fundamentals-3/01.jpg)

## Windows Update

Microsoft's channel for security patches, feature updates and Defender definition updates. Regular patches ship on the **second Tuesday of each month (Patch Tuesday)**. Critical fixes can be pushed out-of-band at any time. *Update history* shows what was installed and when.

![image](/assets/images/writeups/2026-10-02-thm-windows-fundamentals-3/02.png)

## Windows Security

![The room's VM runs Windows Server 2019, so it looks a little different from Windows 10/11 Home or Pro.](/assets/images/writeups/2026-10-02-thm-windows-fundamentals-3/03.png)
*The room's VM runs Windows Server 2019, so it looks a little different from Windows 10/11 Home or Pro.*

Status colours: **green** = protected, **yellow** = recommendation, **red** = needs immediate attention.

## Virus & threat protection

**Scans:** Quick (common locations), Full (every file, can take over an hour), Custom.

**Threat history:** last scan, **quarantined** threats (isolated, removed later) and **allowed** threats (flagged but permitted to run).

**Settings:**
- **Real-time protection:** blocks malware as it installs or runs
- **Cloud-delivered protection** and **automatic sample submission**
- **Controlled folder access:** only trusted apps can modify protected folders. This is Defender's ransomware protection, and it needs real-time protection turned on.
- **Exclusions:** paths Defender won't scan
- **Notifications**

Only allow a flagged item, or add an exclusion, if you're 100% sure. Both create blind spots.

## Firewall & network protection

Windows Defender Firewall (`WF.msc`) controls which traffic passes through which ports. It has three profiles:

- **Domain:** networks where the host can reach a domain controller
- **Private:** home or trusted networks (user-assigned)
- **Public:** the default, for untrusted networks like airport or café Wi-Fi

## App & browser control

**Microsoft Defender SmartScreen** checks unrecognised apps, files and websites against reputation data to block phishing and malware downloads. **Exploit protection** applies mitigations against memory-corruption attacks.

## Device security

- **Core isolation / Memory integrity:** stops malicious code being injected into high-security processes.
- **Security processor / TPM (Trusted Platform Module):** a tamper-resistant crypto chip for hardware-backed security functions.

![image](/assets/images/writeups/2026-10-02-thm-windows-fundamentals-3/04.png)

## BitLocker

Full-disk encryption against data theft from lost or stolen devices. It works best with a **TPM 1.2+**. Without a TPM, the unlock material has to live on a removable USB drive inserted at boot.

## Volume Shadow Copy Service (VSS)

Creates point-in-time snapshots of data, stored in the *System Volume Information* folder of each protected drive. With **System Protection** on, you can create restore points, perform a system restore, configure settings, and delete restore points.

## Why this matters for a SOC analyst

This room is basically a list of what attackers try to switch off first:

- **Defender tampering** (T1562.001): watch Defender's operational log for **5001** (real-time protection disabled) and **5007** (configuration changed), and for PowerShell like `Set-MpPreference -DisableRealtimeMonitoring` or `Add-MpPreference -ExclusionPath`. A new exclusion for `C:\ProgramData` or a temp folder is a big red flag.
- **Allowed or ignored threats:** a detection someone *allowed* is worth checking. It could be a user overriding a real alert.
- **Shadow copy deletion = ransomware precursor** (T1490): `vssadmin delete shadows /all /quiet`, `wmic shadowcopy delete`, or `bcdedit /set {default} recoveryenabled no` should trigger a high-severity alert immediately.
- **Firewall changes:** `netsh advfirewall` commands, or rules opening RDP (3389) or SMB (445) on the Public profile.
- **Patch gaps:** Update history matters during triage. My [Kioptrix project](/projects/pen-2026-001/) shows how badly one unpatched service can go.

## What I learned

- Each security feature here has a matching attacker technique for disabling it, so I watch for the *disabling*, not just the malware.
- Defender's own event log is a detection source in its own right, not just a dashboard.
- VSS deletion is one of the clearest ransomware warning signs. Catching it can be the difference between restoring files and paying.
{% endraw %}
