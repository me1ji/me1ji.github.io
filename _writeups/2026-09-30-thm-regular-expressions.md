---
id: 2026-09-30-thm-regular-expressions
date: 2026-09-30
caseId: WT-2026-002
title: "THM Walkthrough: Regular Expressions"
meta: "September · 2026"
summary: "Regex from charsets to groups, plus how I use it for log hunting and IOC extraction."
tools: ["Regex", "Log Analysis"]
type: walkthrough
---

{% raw %}
![image](/assets/images/writeups/2026-09-30-thm-regular-expressions/01.jpg)

> My notes from the room, with my own examples. I've left out the answers, since TryHackMe asks people not to publish them.

## Why regex?

Regular expressions are patterns that describe text, so you can find *exactly* what you're looking for instead of scrolling. For a SOC analyst that means pulling IPs out of logs, finding every failed login, or matching suspicious command lines.

To practise, either:

1. put test text in a file and run `egrep '<pattern>' file.txt`, or
2. use [regexr.com](https://regexr.com/): paste text into "Text" and type the pattern into "Expression".

## Charsets: `[ ]`

A charset matches **one character** from a set.

| Pattern | Matches | Doesn't match |
|:--|:--|:--|
| `[abc]` | `a`, `b`, `c` | `d` |
| `[a-c]zz` | `azz`, `bzz`, `czz` | `dzz` |
| `[a-cx-z]zz` | `azz` … `czz`, `xzz` … `zzz` | `mzz` |
| `[a-zA-Z]` | any single letter | `5`, `!` |
| `log[1-3]` | `log1`, `log2`, `log3` | `log4` |

A `^` **inside** the brackets negates the set:

- `[^k]ing` matches `ring`, `sing`, `$ing`, but not `king`
- `[^a-c]at` matches `fat`, `hat`, but not `bat`, `cat`

**Gotcha I hit:** to match "everything except one value", put the excluded value *inside* a negated charset. A positive charset like `[7]` matches *only* 7, the opposite of what you want.

## Wildcard and optional characters

- `.` matches any single character (except a newline): `a.c` → `abc`, `a0c`, `a!c`
- `?` makes the previous character optional: `colou?r` → `color`, `colour`
- Escape a literal dot with `\.`: `evil\.com` matches only `evil.com`, while `evil.com` would also match `evilxcom`

## Metacharacters and repetition

| Meta | Meaning | Example |
|:--|:--|:--|
| `\d` / `\D` | digit / non-digit | `9` / `A` |
| `\w` / `\W` | word char (letters, digits, `_`) / anything else | `a` / `!` |
| `\s` / `\S` | whitespace / non-whitespace | space, tab / `x` |

`\w` includes the underscore, so `\w+` matches all of `test_file`.

| Repetition | Meaning |
|:--|:--|
| `{3}` | exactly 3 times |
| `{1,5}` | 1 to 5 times |
| `{2,}` | 2 or more |
| `*` | 0 or more |
| `+` | 1 or more |

Examples: `br+` matches `br`, `brrrrr`. `user\d{1,3}` matches `user1` to `user999`. `\S{8}` matches any 8 non-space characters in a row.

**Where I got stuck:** matching a string with "any characters, then a space, then any characters". The trick is thinking in blocks: `\S*` (a run of non-spaces), `\s` (the space), `\S*` again.

## Anchors, groups and alternation

- `^` at the start of a pattern means *the line starts with*: `^ERROR`
- `$` means *the line ends with*: `\.exe$`
- Note: `^` inside `[ ]` means NOT, but at the start of a pattern it means "starts with".
- `( )` groups a sub-pattern, which you can then repeat: `(ab){3}` → `ababab`
- <code>&#124;</code> means OR: <code>(GET&#124;POST) /admin</code> matches both methods

To match a literal `$`, escape it: `\$`.

## How I'd use this in a SOC

These are the patterns I'd actually reach for in a SIEM search or with `grep -E`:

| Goal | Pattern |
|:--|:--|
| Any IPv4 address | `(\d{1,3}\.){3}\d{1,3}` |
| Failed SSH logins | `Failed password for (invalid user )?\w+` |
| Windows logon failures | `EventCode=4625` |
| PowerShell encoded commands | `-[Ee]nc(odedCommand)?\s+[A-Za-z0-9+/=]{20,}` |
| Executables in a user-writable path | <code>&#92;&#92;(Temp&#124;AppData&#124;ProgramData)&#92;&#92;.*&#92;.exe</code> |
| Email address with user and domain captured | `(\w+)@(\w+)\.com` |

Regex IP matching is deliberately loose (it would accept `999.1.1.1`). For hunting that's fine, since the aim is to pull candidates out of logs and validate them afterwards.

## What I learned

- Build patterns in small pieces and test each on sample text before combining them.
- Most real-world patterns are just charsets + repetition + anchors. That covers IOC extraction and log filtering.
- Escaping matters: an unescaped `.` in a domain pattern silently over-matches, which in a detection rule means false positives.
{% endraw %}
