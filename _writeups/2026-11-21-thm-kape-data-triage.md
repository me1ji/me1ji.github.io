---
id: 2026-11-21-thm-kape-data-triage
date: 2026-11-21
caseId: WU-2026-002
title: "THM: KAPE Data Triage (Practical)"
meta: "November · 2026"
summary: "Reconstructing an after-hours RDP intrusion from KAPE output: logon, first execution, and two persistence mechanisms."
tools: ["KAPE", "DFIR", "Windows", "Timeline Explorer"]
type: writeup
---

{% raw %}
![image](https://cdn-images-1.medium.com/max/800/0*7zZ3cMDc2TgLGsiP.png)

## The scenario

KAPE had already been run on the workstation, collecting raw artifacts and parsing them with EZParser. The job was to use that output, plus what I learned in the [Key Artifacts for DFIR](https://tryhackme.com/room/keyartifactsfordfir) room, to work out what happened.

Sarah Walker (`s.walker`) normally logs in between 08:45 and 09:15 and works until about 17:30. IT flagged activity on her host outside those hours.

The questions follow an attacker's timeline, so I treated it as one investigation: **how did they get in → what did they run → how did they stay?**

> I've left out the exact answers, since TryHackMe asks people not to publish them. Each step shows where the evidence lives and how to read it.

## 1. Initial access: the out-of-hours RDP logon

**Hypothesis:** if someone used Sarah's account remotely, the Security log will show a successful logon (Event ID **4624**) with **Logon Type 10** (RemoteInteractive / RDP) outside her working hours.

![image](https://cdn-images-1.medium.com/max/800/1*TMzOEr6skaBK9hVylp-FzA.png)

First I confirmed her exact account name in the logs: `s.walker`, on host `OPENDOOR-WKS03`.

![image](https://cdn-images-1.medium.com/max/800/1*FW4om9XlWKKzMq9btYHoqw.png)

In Timeline Explorer I filtered the parsed event logs for **4624 + s.walker**, then sorted by time.

![image](https://cdn-images-1.medium.com/max/800/1*NdhpG3XbEDsEro6ULdChMQ.png)

One logon stands out: late in the evening, hours after she'd normally have left. Two 4624 events appear a few seconds apart. The one with **Logon Type 10** is the RDP session, so that's the timestamp that matters.

## 2. Execution: a binary the host had never seen

**Hypothesis:** an attacker's first move after logging in is usually running a tool. **Prefetch** (`C:\Windows\Prefetch\*.pf`) proves a program ran, and records its run count and first/last run times.

![image](https://cdn-images-1.medium.com/max/800/1*uYy80xyBYsebyEE7u2aEZA.png)

Sorting the Prefetch output by *first run* time and lining it up with the RDP logon left one executable that first appeared minutes after the logon. It had a name built to look like a routine maintenance tool.

![image](https://cdn-images-1.medium.com/max/800/1*KLQZz-CfENFWHTm3WfuL3A.png)

A "never seen before" binary running right after an unusual logon is the strongest lead in the whole case.

## 3. Same file, two names: Amcache

The question says the executable persisted under **two names and locations**. Renaming a file doesn't change its contents, so the **SHA-1 hash** links the copies.

**Amcache** (`Amcache.hve`) records the full path and SHA-1 of executables. Filtering it for the suspicious name, then pivoting on its SHA-1, showed the same hash under a second, different path.

![image](https://cdn-images-1.medium.com/max/800/1*x-iTMsjUU-gUyks2O0T8lg.png)

## 4–5. Persistence #1: a scheduled task

The parsed scheduled-task output had a task whose name imitated a Windows maintenance job. Its **action** pointed at a copy of the binary from step 2, hidden in a folder under `C:\ProgramData`.

![image](https://cdn-images-1.medium.com/max/800/1*SieVfxrrZBBEo2aX7YZ-8Q.png)

![image](https://cdn-images-1.medium.com/max/800/1*az9vnQACqnYUp6y_NO2ifA.png)

![image](https://cdn-images-1.medium.com/max/800/1*x4DTlbR6-hrCDo9rmEkkWw.png)

## 6. Persistence #2: a registry Run key

The second mechanism sat in the registry. The parsed Run/RunOnce keys showed an autostart entry pointing at the *other* copy, the one found through the SHA-1 pivot in step 3, again under `C:\ProgramData`.

![image](https://cdn-images-1.medium.com/max/800/1*joqy1Pked953AyL_5oQH7Q.png)

![image](https://cdn-images-1.medium.com/max/800/1*ieItlBtZo6jIelA9IxhFpg.png)

Two persistence methods using two copies of one binary means removing only one wouldn't have evicted the attacker.

## Timeline

| Step | Evidence | What it shows |
|:--|:--|:--|
| Initial access | Security.evtx: 4624, Logon Type 10 | RDP logon as s.walker outside working hours |
| Execution | Prefetch | A never-before-seen binary runs minutes later |
| Defense evasion | Amcache SHA-1 | Same binary copied under a second name and path |
| Persistence | Scheduled task | Task with a Windows-like name runs copy #1 |
| Persistence | Registry Run key | Autostart entry runs copy #2 |

## MITRE ATT&CK mapping

| Tactic | Technique | Seen as |
|:--|:--|:--|
| Initial Access / Lateral Movement | T1078 Valid Accounts · T1021.001 Remote Desktop Protocol | RDP with Sarah's credentials |
| Execution | T1204 / T1059 | New binary executed after logon |
| Defense Evasion | T1036 Masquerading | Tool and task named to look like Windows maintenance |
| Persistence | T1053.005 Scheduled Task | Task launching copy #1 |
| Persistence | T1547.001 Registry Run Keys | Run key launching copy #2 |

## How I'd detect this in a SOC

- **Off-hours RDP:** alert on 4624 Logon Type 10 for a user outside their baseline hours, especially from a new source IP. That alone would have caught this early.
- **New binaries in odd places:** watch process creation (Sysmon Event ID 1 / Security 4688) for executables running from `C:\ProgramData\` or other user-writable folders.
- **Scheduled task creation:** Security Event **4698** (task created). A new task running something outside `System32` is worth a look.
- **Run key changes:** Sysmon Event ID **13** on `...\CurrentVersion\Run` values.
- **Hash pivoting:** once you have one malicious SHA-1, search every endpoint for it. Renamed copies still match.

## What I learned

- Asking "how did they get in, what did they run, how did they stay?" made a pile of KAPE output manageable. Each question pointed to a specific artifact.
- Prefetch proves *execution* and Amcache gives *hashes*. Together they catch renamed copies that a filename search would miss.
- Attackers name things to blend in ("health check", "update"), so I compare names against what *should* exist on the host instead of trusting them.
{% endraw %}
