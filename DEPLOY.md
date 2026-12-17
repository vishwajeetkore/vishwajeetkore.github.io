# Deploy: GitHub Pages + vishwajeetkore.info (BigRock)

## 1. Files
`profile.jpg` (your photo) and `Vishwajeet_Kore_Resume.pdf` are already included. Replace them any time with the same file names.

## 2. Create the repo and push
Repo name `vishwajeetkore.github.io` is simplest (user site).

```bash
cd portfolio
git init
git add .
git commit -m "Initial portfolio"
git branch -M main
git remote add origin https://github.com/vishwajeetkore/vishwajeetkore.github.io.git
git push -u origin main
```

Alternative to the CLI: create the repo on github.com and use "uploading an existing file" to drag all files in.

## 3. Enable Pages
Repo -> Settings -> Pages -> Source: "Deploy from a branch" -> Branch: `main` / `/ (root)` -> Save.
Site is live at https://vishwajeetkore.github.io within 1-2 minutes.

## 4. DNS records in BigRock
Your name servers are already BigRock's (dns1-4.bigrock.in), so add records in the DNS Records tab.
First DELETE any existing A / AAAA / CNAME records for `@` and `www` (BigRock parking records).

| Type  | Host / Name | Value                  | TTL  |
|-------|-------------|------------------------|------|
| A     | @           | 185.199.108.153        | 3600 |
| A     | @           | 185.199.109.153        | 3600 |
| A     | @           | 185.199.110.153        | 3600 |
| A     | @           | 185.199.111.153        | 3600 |
| AAAA  | @           | 2606:50c0:8000::153    | 3600 |
| AAAA  | @           | 2606:50c0:8001::153    | 3600 |
| AAAA  | @           | 2606:50c0:8002::153    | 3600 |
| AAAA  | @           | 2606:50c0:8003::153    | 3600 |
| CNAME | www         | vishwajeetkore.github.io | 3600 |

(AAAA records are optional but recommended. Do not use a trailing dot unless BigRock asks for it.)
Keep any MX/TXT records if you use BigRock email.

## 5. Custom domain on GitHub
Repo -> Settings -> Pages -> Custom domain: `vishwajeetkore.info` -> Save.
(The `CNAME` file in this folder already does this.)
When DNS is verified (a few minutes to a few hours), tick **Enforce HTTPS**.

## 6. Verify
```bash
dig vishwajeetkore.info +short
dig www.vishwajeetkore.info +short
dig AAAA vishwajeetkore.info +short
nslookup vishwajeetkore.info 8.8.8.8
curl -I https://vishwajeetkore.info
```
Online alternative: dnschecker.org, or `Resolve-DnsName vishwajeetkore.info` in PowerShell.

## Troubleshooting
- "DNS check unsuccessful": old A/CNAME records still present. Remove them, wait, click "Check again".
- HTTPS checkbox greyed out: wait up to 24h for the certificate; re-save the custom domain if stuck.
- Site shows 404 after domain change: confirm `CNAME` file has exactly `vishwajeetkore.info`.
- Optional: verify the domain in GitHub profile Settings -> Pages to prevent takeover.

## Updating the site later
```bash
git add . && git commit -m "Update" && git push
```
