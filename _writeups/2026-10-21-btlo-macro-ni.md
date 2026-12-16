---
id: 2026-10-21-btlo-macro-ni
date: 2026-10-21
caseId: WU-2026-003
title: "Blue Team Labs: Macro-ni"
meta: "October · 2026"
summary: "Peeling a malicious Word macro layer by layer (Base64, Gzip, XOR) to recover the C2 address."
tools: ["BTLO", "Malware Analysis", "olevba", "CyberChef"]
type: writeup
---

{% raw %}
## **Scenario:**

- A phishing email got past the filter this morning with a Word document attached. IR pulled it into the sandbox, saw it doing something on launch, and is convinced there’s shellcode or a downloader buried inside. Can you decode it layer by layer?

Points: **15 &#124;** Difficulty **Very Easy**

Link: <https://blueteamlabs.online/home/investigation/macro-ni-d1f3cb6483>

**Goals/Questions:**

1. The extracted powershell command contains what type of encryption? *(3 points)*

2. After decrypting first layer of encryption. We get another layer of encryption. If decrypted, what type of archive file data will it be? *(3 points)*

3. Upon saving the archive and extracting the content. We see third layer of encryption present. What byte array variable is having that data? *(3 points)*

4. The same byte array is getting XORed by a decimal value. What is it? *(3 points)*

5. Can you decrypt this layer of obfuscation and find the C2 IP? *(3 points)*

![image](https://cdn-images-1.medium.com/max/800/0*nb2Zl_uZd2eA31G9.png)

## Walkthrough:

![image](https://cdn-images-1.medium.com/max/800/1*cxeRJ4OExqoBQy83F1MFxg.png)

We are given a file named Macroni.docm to investigate. I tried upload the file to cyberchef which gave me nothing so then I used **olevba** which is a python script that parses Microsoft Office and OpenXML files, extract VBA macro source code, and detect malicious indicators.

if you try and run it with just olevba Macroni.docm it will give you a path error for the tool as seen below

![image](https://cdn-images-1.medium.com/max/800/1*26FVwVYtLJl0abItHJhQBQ.png)

So to use it: /usr/local/bin/olevba Maroni.docm

![image](https://cdn-images-1.medium.com/max/800/1*ya2DQakG6pCtvfdxiX6RpA.png)

![image](https://cdn-images-1.medium.com/max/800/1*eaqet0OsCGgsragNoEBkkg.png)

It looks like that its encoded in **Base64** so we have our answer for the first question. We can use CyberChef to decode the powershell command

![image](https://cdn-images-1.medium.com/max/800/1*quHWTrcQX27KtyOSvvaNOw.png)

We can see that it converts it from Base64 to H4sIAAAA so lets have a search

![image](https://cdn-images-1.medium.com/max/800/1*3CP_5PJE1dDqZ0l_KMonOQ.png)

So the second layer of encryption is **Gzip**

```
$.s.=.N.e.w.-.O.b.j.e.c.t. .I.O...M.e.m.o.r.y.S.t.r.e.a.m.(.,.[.C.o.n.v.e.r.t.].:.:.F.r.o.m.B.a.s.e.6.4.S.t.r.i.n.g.(.".H.4.s.I.A.A.A.A.A.A.A.A.A.K.1.X.b.X.O.i.y.h.L.+.H.H.8.F.H.1.K.l.l.s.a.g.q.I.l.7.a.6.s.O.K.C.g.q.+.I.J.v.M.S.e.V.G.m.B.Q.l.H.c.G.k.J.z.d./.3.4.a.1.J.z.s.3.e.y.9.W.3.W.v.V.Z.T.D.T.H.d.P.9.9.P.P.9.D.Q.K.J.n.c.K.C.U.y.N.S.K.6.O.q.b.s.V.D.k.L.T.d.a.h.G.o.X.D.b.c.0.V.C.f.a.X.+.K.B.a.M.y.N.F.I.N.p.0.N.X.n.e.Y.v.H.q.B.q.7.0.i.X.Q.9.w.G.F.J./.F.W.6.m.K.E.A.2.V.b.q.N.U.f.B.q.u.3.p.k
```

![image](https://cdn-images-1.medium.com/max/800/1*asH90kK_jPvMzJuA2Z9G3A.png)

We can use the Decode text and select UTF-16 to clean the command then use Gunzip to decompress it

![image](https://cdn-images-1.medium.com/max/800/1*WhLlOMwZPjM_B4Cv9UXwMQ.png)

Look at the **var_code** (which is our answer for №3 btw) it is encrypted from Base64 to xor luckily they left the key which is **35 (**answer for №4**)**

![image](https://cdn-images-1.medium.com/max/800/1*HigvsTkMqhMFU6MOQ7M1Nw.png)

Copy the encrypted string again and decode it using the found xor key **35**

![image](https://cdn-images-1.medium.com/max/800/1*4A0n8kYP4YxkqCFHIBHaoA.png)

After that we can see the C2 ip: **176.103.56.89**

## Decoding chain

| Layer | Technique | How I spotted it | Tool |
|:--|:--|:--|:--|
| 1 | Base64 PowerShell | `FromBase64String` in the macro | olevba, CyberChef |
| 2 | Gzip | Decoded data starts with `H4sI`, the Base64 form of the gzip header | CyberChef: Gunzip |
| 3 | UTF-16 text | Dots between every character | CyberChef: Decode text (UTF-16LE) |
| 4 | XOR byte array | `var_code` XORed with a hard-coded key | CyberChef: XOR |

## How I'd detect this in a SOC

- **Office spawning PowerShell:** Word or Excel launching `powershell.exe` or `cmd.exe` is almost never legitimate. Alert on Sysmon Event ID 1 / Security 4688 where the parent is `WINWORD.EXE`.
- **Encoded commands:** `-enc` / `-EncodedCommand`, `FromBase64String` and `IO.Compression.GzipStream` in PowerShell Script Block Logging (Event ID **4104**) are strong signals. 4104 logs the *decoded* script, so you skip most of the CyberChef work.
- **Prevention:** the Attack Surface Reduction rule *"Block all Office applications from creating child processes"* stops this exact technique, and blocking macros in files from the internet removes the entry point.
- **Network:** once you have the C2 IP, search proxy, firewall and DNS logs for every host that contacted it.

## What I learned

- **olevba** is the right first tool for any `.docm` / `.xlsm`. It pulls the VBA out and flags suspicious keywords before you read anything.
- Recognising magic values like `H4sI` (gzip) and `TVqQ` (a Base64 PE file) saves a lot of guessing.
- Malware stacks layers to beat static detection, but each layer is simple. Peel one at a time and check what you get.

## Feedback:

I got stuck in the powershell ‘cleaning’ part so my advice is dont forget about the “Decode Text” from cyberchef.

This was my first machine from Blue Team Labs which I thoroughly enjoyed! Will definitely do more of their labs.

Proof: <https://blueteamlabs.online/achievement/share/160359/301>
{% endraw %}
