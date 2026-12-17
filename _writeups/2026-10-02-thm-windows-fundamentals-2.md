---
id: 2026-10-02-thm-windows-fundamentals-2
date: 2026-10-02
caseId: WT-2026-004
title: "THM Walkthrough: Windows Fundamentals 2"
meta: "October · 2026"
summary: "MSConfig, Computer Management, Event Viewer, Resource Monitor and the Registry, and where attackers hide in each."
tools: ["Windows", "Event Viewer", "Registry"]
type: walkthrough
---

{% raw %}
In part 2 of the Windows Fundamentals module: System Configuration, UAC settings, Computer Management, System Information, Resource Monitor, the command line and the Registry.

> My notes from the room. I've left out the answers, since TryHackMe asks people not to publish them. Most can be found by opening the tool the task describes.

![image](/assets/images/writeups/2026-10-02-thm-windows-fundamentals-2/01.jpg)

## System Configuration: `msconfig`

A troubleshooting tool for **startup and boot problems**. It needs local admin rights. Five tabs:

| Tab | What it does |
|:--|:--|
| General | Normal, Diagnostic or Selective startup |
| Boot | Boot options (safe mode, timeouts) |
| Services | All configured services, running or stopped, with their manufacturer |
| Startup | Startup items (now handed off to Task Manager) |
| Tools | Launcher for other admin tools, showing the **exact command** each runs |

The Tools tab is handy for finding the real command behind any admin utility.

## Advanced System Settings

Search *View advanced system settings*.

- **Virtual memory / page file:** disk space Windows uses when RAM runs out. *Advanced → Performance → Settings → Advanced.*
- **Startup and Recovery:** controls crash dumps after a BSOD. Dump types: Automatic, Kernel, Small (~256 KB), Complete (all physical memory), None.

## User Account Control settings

The UAC slider has four levels: **Always notify** (dims the desktop), **Notify for apps** (default), **Notify without dimming**, and **Never notify**. It can be opened directly with its own `.exe`.

## Computer Management: `compmgmt.msc`

Three sections:

**System Tools**
- **Task Scheduler:** runs programs at logon, logoff, a set time, or on a schedule.
- **Event Viewer:** the system's logs. Three panes: log tree, events, actions. Five event types: Information, Warning, Error, Success Audit, Failure Audit. Standard logs are under *Windows Logs*.
- **Shared Folders:** *Shares*, *Sessions* (who's connected) and *Open Files*. Shares ending in `$` are hidden from network browsing.
- **Local Users and Groups**, **Performance Monitor** (`perfmon`), **Device Manager**.

**Storage:** Disk Management: create, extend and shrink partitions, assign drive letters.

**Services and Applications:** services (name, status, startup type) and **WMI**, which lets scripts manage Windows locally or remotely.

## System Information: `msinfo32`

Three views: **Hardware Resources** (IRQs, memory addresses, conflicts), **Components** (devices), and **Software Environment**. Software Environment includes **environment variables**, such as `ComSpec`, which points to the command interpreter.

## Resource Monitor: `resmon`

Live CPU, memory, disk and network use per process. The Network tab shows which process is talking to which remote address, which is very useful for spotting suspicious connections.

## Command Prompt basics

| Command | Use |
|:--|:--|
| `hostname` | computer name |
| `whoami` | current user (`/priv` and `/groups` show more) |
| `ipconfig` | network config (`/all` for full details) |
| `netstat` | connections and listening ports (`-ano` adds PIDs) |
| `net` | users, groups, shares (`net user`, `net localgroup`) |
| `cls` | clear the screen |

## Registry Editor

The registry is Windows' central configuration database: user profiles, installed applications, file associations, hardware and ports in use. It opens with `regedit` or the older `regedt32`.

## Why this matters for a SOC analyst

Almost every tool in this room doubles as a place attackers hide or a source of evidence:

- **Scheduled tasks = persistence** (T1053.005). Security Event **4698** logs task creation. I used exactly this when tracing persistence in my [KAPE Data Triage writeup](/writeups/2026-11-21-thm-kape-data-triage/).
- **Services = persistence and privilege** (T1543.003). Event **7045** (System log) records a new service install. Attackers' services often have random names or binaries outside `System32`.
- **Event Viewer is the core SOC data source.** The IDs I watch most: **4624/4625** (logon success/failure), **4688** (process creation), **4720/4732** (account created / added to group), **1102** (Security log cleared, which almost always means trouble).
- **Hidden `$` shares and open sessions** show possible lateral movement or data staging.
- **`netstat -ano` + Resource Monitor** tie a suspicious connection to a process ID, then to a binary path.
- **Registry Run keys** (`HKCU/HKLM\Software\Microsoft\Windows\CurrentVersion\Run`) are the most common persistence location to check during triage.
- **WMI** is used for remote execution and fileless persistence (T1047, T1546.003). WMI event subscriptions are worth hunting for.

## What I learned

- Learn where Windows keeps things, because that's also where attackers hide things: tasks, services, Run keys and WMI.
- Event IDs are the language of Windows detection, so I'm building my own cheat sheet of the ones above.
{% endraw %}
