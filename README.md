# Meiji — Cybersecurity Portfolio

My portfolio and blog: projects, self-made CTF challenges, writeups and certificates.
Built with [Jekyll](https://jekyllrb.com/). Every page is generated from simple Markdown and YAML
files, so adding content never means touching HTML.

**Live site:** https://me1ji.github.io

---

## Contents

1. [Where everything lives](#where-everything-lives)
2. [Edit the homepage, contact page and links](#edit-the-homepage-contact-page-and-links)
3. [Add a project](#add-a-project)
4. [Add a writeup / blog post](#add-a-writeup--blog-post)
5. [Add a certificate](#add-a-certificate)
6. [Add a CTF challenge](#add-a-ctf-challenge)
7. [Images](#images)
8. [Preview the site on your computer](#preview-the-site-on-your-computer)
9. [Publish](#publish)
10. [Change the look](#change-the-look)
11. [Troubleshooting](#troubleshooting)
12. [Do not delete](#do-not-delete)

---

## Where everything lives

```
_data/
  profile.yml          ← homepage, about, highlights, platforms, nav, contact links
  collections.yml      ← titles, intros and filter tabs of the listing pages
_projects/             ← one .md file per project
_writeups/             ← one .md file per writeup / blog post
_certificates/         ← one .md file per certificate
_challenges/           ← one .md file per CTF challenge
assets/images/         ← all pictures (certificates/, projects/, writeups/, challenges/)
assets/css/site.css    ← all styling
assets/js/site.js      ← all interactive behaviour (filters, table of contents, flag checker…)
_layouts/, _includes/  ← page templates (you rarely need these)
_config.yml            ← site title, URL, build settings
scripts/               ← helper scripts (not part of the website)
```

**Things that update by themselves:** the homepage counts, the numbers on the "Where to start"
cards, the **Latest** row, the filter-tab counts and the newest-first ordering. Just add files.

---

## Edit the homepage, contact page and links

Everything is in **`_data/profile.yml`**. Open it, change the text, save, push.

| What you see on the site | Key in `profile.yml` |
|:--|:--|
| Name, alias, team, role | `name`, `alias`, `team`, `role` |
| Top-left logo text | `handle` |
| Big "Hi, I'm Meiji." line and the line under it | `headline`, `tagline` |
| Green availability line (homepage + contact page) | `availability` |
| Status pill / status on the contact page | `status`, `contact_status` |
| About me paragraphs (one list item = one paragraph) | `about` |
| `#Blue Team`-style tags | `tags` |
| Highlights tiles (best results) | `highlights` |
| TryHackMe badge / Hack The Box card | `platforms` |
| "Where to start" cards | `start` |
| Top navigation | `nav` |
| Contact page links and footer links | `links` |
| Turn the animated background on/off | `background_effects: true / false` |

**Highlights.** One line per tile. The first tile's number is shown in green.

```yaml
- { value: "#44", label: "Raijin CTF 2026", detail: "Neutron · 34 solves", url: "/certificates/2026-12-13-Raijin-CTF/" }
```

**Links.** Add `footer: false` to show a link on the contact page only.

```yaml
- { label: "Medium", value: "@markjamesgonzales99", url: "https://medium.com/@markjamesgonzales99", footer: false }
```

**Platforms.** Use `badge_script` for a platform that gives you an embed script (TryHackMe), or `url`
for a plain profile link (Hack The Box). Badges only load on the real site, not in local previews
that block outside scripts.

---

## Add a project

Create a file in `_projects/`, e.g. `_projects/sec-2027-001.md`:

```markdown
---
date: 2027-01-20
caseId: SEC-2027-001
title: "Detecting Kerberoasting with Wazuh"
summary: "One line shown on the project card."
tools: ["Wazuh", "Active Directory", "Sigma"]
---

## Overview
Write the project here in Markdown.

## Findings
...
```

- **`date` matters**: it decides the order and what shows as "Latest". Always include it.
- `##` headings automatically build the "On this page" sidebar.
- The file name becomes the URL: `/projects/sec-2027-001/`.

---

## Add a writeup / blog post

Create a file in `_writeups/` named `YYYY-MM-DD-short-title.md`:

```markdown
---
date: 2027-01-05
caseId: WU-2027-001
title: "THM: Some Room"
meta: "January · 2027"
summary: "One line shown on the card."
tools: ["DFIR", "Windows"]
type: writeup        # writeup, walkthrough or note (decides the filter tab)
---

Write the post here.

![Screenshot description](/assets/images/writeups/2027-01-05-some-room/01.png)

## How I'd detect this in a SOC
...

## What I learned
...
```

- **Link out instead of writing a body:** add `link: "https://..."` and the card opens that URL in a new tab.
- **TryHackMe rooms:** explain *how* you found an answer, don't post the answer itself. THM asks people not to publish answers.
- **Code blocks:** wrap code in triple backticks (```` ``` ````).
- **If the page breaks** and the post contains `{{` or `{%` (common in code), wrap the whole body in
  `{% raw %}` … `{% endraw %}`.

---

## Add a certificate

1. Put the image in `assets/images/certificates/`. Use **JPG or PNG**. If you only have a PDF,
   export or screenshot it as an image first.
2. Create a file in `_certificates/`, e.g. `_certificates/2027-02-10-HTB-Something.md`:

```markdown
---
date: 2027-02-10
caseId: CTF-xxxx-10
title: "Some CTF 2027"
meta: "Hack The Box · February 2027"
summary: "Ranked #50 of 2,000 teams with Neutron."
certImg: "assets/images/certificates/HTB-Something2027.jpg"
---
```

**The `caseId` prefix decides the filter tab:**

| Prefix | Tab |
|:--|:--|
| `CTF-` | CTF |
| `LP-` | Learning Path |
| `SM-` | Seminar |
| `EXM-` | Exams |

To add a new category, add it under `certificates.filters` in `_data/collections.yml`.

You can write text and add photos below the `---` too. See
`_certificates/2026-12-14-H4G5-NCR-Qualifiers.md` for an example with a results table and a
clickable photo grid.

---

## Add a CTF challenge

Create a file in `_challenges/`:

```markdown
---
date: 2027-03-01
caseId: OSINT-xxxx-003
title: "Challenge Name"
meta: "Author: Meiji · Category: OSINT · Difficulty: Medium"
summary: "Teaser shown on the card."
tools: ["OSINT", "Medium"]
flag_target: "<sha256 of the flag>"
---

## Challenge Description
...

Flag Format: PwnStar{}

### Files
- [file.txt](/assets/images/challenges/folder/file.txt)
```

**Get the `flag_target` hash.** The real flag is never put on the site, only its hash:

```bash
printf '%s' 'PwnStar{your_flag_here}' | sha256sum
```

On Windows PowerShell:

```powershell
$f='PwnStar{your_flag_here}'; [BitConverter]::ToString([Security.Cryptography.SHA256]::Create().ComputeHash([Text.Encoding]::UTF8.GetBytes($f))).Replace('-','').ToLower()
```

Copy the long hex string into `flag_target`.

---

## Images

- Put images under `assets/images/<section>/<post-or-project-name>/`.
- In Markdown: `![what the image shows](/assets/images/projects/my-project/01.png)`. Always start the path with `/assets/`.
- Keep images under ~1600 px wide so pages load fast.
- Clicking a certificate image opens it full size automatically.

**Imported Medium posts** still load their screenshots from Medium. Run this once from the repo
folder to download them into the repo, then commit:

```bash
python3 scripts/localize_images.py
```

Do this **before** you delete anything on Medium.

---

## Preview the site on your computer

You need **Ruby 3.3** ([rubyinstaller.org](https://rubyinstaller.org/) on Windows).

```bash
bundle install              # first time only
bundle exec jekyll serve    # then open http://localhost:4000
```

The preview reloads when you save a file. Changes to `_config.yml` need a restart (Ctrl+C, run again).

---

## Publish

### GitHub Pages (current)

Push or merge changes to `main`:

```bash
git add .
git commit -m "Add new writeup"
git push
```

The workflow in `.github/workflows/pages.yml` builds the site with Ruby 3.3, verifies pull
requests by building them, and deploys changes from `main` to GitHub Pages. In repository
**Settings → Pages**, set the build and deployment source to **GitHub Actions**. Check progress
in the repo's **Actions** tab.

### Cloudflare (optional)

1. Add `wrangler.jsonc` to the repo root:
   ```jsonc
   {
     "name": "meiji-portfolio",
     "compatibility_date": "2026-12-16",
     "assets": { "directory": "./_site" }
   }
   ```
2. Cloudflare dashboard → **Workers & Pages → Create → Import a repository** → pick this repo.
3. Build command: `bundle exec jekyll build`. Keep the default deploy command (`npx wrangler deploy`).
   Add the build variable `RUBY_VERSION` = `3.3.6`.
4. Save and Deploy. Every push to `main` now redeploys.
5. Afterwards: update `url:` in `_config.yml` to the new address, and remove the GitHub
   workflows if you no longer want GitHub Pages.

---

## Change the look

- **Colours, fonts, spacing:** CSS variables at the top of `assets/css/site.css` (`:root { … }`).
  For example `--accent` (blue) and `--ok` (green).
- **Background effects:** the "Background effects" section in `site.css`. Turn them off with
  `background_effects: false` in `profile.yml`.
- **Card design:** `_includes/card.html` (projects, challenges, writeups) and
  `_includes/card-certificate.html`.
- **Page layouts:** `_layouts/` (`home.html`, `collection.html` for listing pages,
  `collection-item.html` for detail pages, `challenge-item.html`, `contact.html`).

---

## Troubleshooting

| Problem | Fix |
|:--|:--|
| Push didn't change the site | Check the **Actions** tab for a red ✗ and open it to read the error. |
| `YAML Exception` / build fails after editing a file | A typo in the `---` block at the top. Check quotes and colons. Text containing `:` must be in quotes. |
| Page shows raw `{{ … }}` or breaks | Wrap the post body in `{% raw %}` … `{% endraw %}`. |
| Image doesn't show | Path must start with `/assets/…` and match the file name exactly (case-sensitive). |
| New item in the wrong place | Check its `date:` (format `YYYY-MM-DD`). |
| Certificate in the wrong tab | Check the `caseId` prefix (`CTF-`, `LP-`, `SM-`, `EXM-`). |
| A table looks broken | A stray `|` in normal text. Write it as `&#124;`. |
| Flag checker says wrong for the right flag | Re-make the hash with `printf '%s'` (no trailing newline). |

---

## Do not delete

- **`_p2Tr4ve1` in the About text** in `_data/profile.yml`. It's a fragment of the **Head Hunt**
  challenge flag. Removing it breaks the challenge.
- `assets/images/challenges/`: the challenge files players download.
