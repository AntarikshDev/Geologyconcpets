# Going live on geologyconcepts.com

The site is a Cloudflare Worker that serves the built static site and handles both lead forms at `/api/demo`.

## 1. Connect this repo (one time)
1. Cloudflare dashboard → **Workers & Pages** → **Create** → **Import a repository** → pick `AntarikshDev/Geologyconcpets`.
2. Build command: `npm run build`. Deploy command: `npx wrangler deploy`. Root directory: `/`.
3. Every push to `main` now redeploys the site.

## 2. Point the domain at the new site
1. **DNS → Records**: delete the old `A`/`AAAA`/`CNAME` records for `geologyconcepts.com` and `www` (they point at the old, hacked WordPress host).
   Keep every `MX` and `TXT` record: those run the mailbox.
2. Worker → Settings → Domains & Routes → Add → Custom domain: add `geologyconcepts.com`, then `www.geologyconcepts.com`. Cloudflare issues the certificate.
3. Optional: **Rules → Redirect Rules** → redirect `www.geologyconcepts.com/*` to `https://geologyconcepts.com/${1}` (301).

## 3. Form leads in the Google Sheet
Both forms (the website form and the Google Ads page `/free-geology-demo/`) add a row to the sheet, each in its own tab.
1. Open the sheet as its owner → **Extensions → Apps Script**. Replace everything there with `google-sheets/leads.gs` and save.
2. Pick `setup` in the toolbar and press **Run**. Approve the access Google asks for. Two tabs appear in the sheet.
3. **Deploy → New deployment → Web app**. Execute as: **Me**. Who has access: **Anyone**. Copy the web app URL (it ends in `/exec`).
4. Cloudflare → the Worker → **Settings → Variables and Secrets** → add a **Secret** named `SHEET_WEBHOOK_URL` with that URL.

Anyone who has the URL can add rows, so don't share it or commit it. The sheet itself can stay private.
After changing the script, use **Deploy → Manage deployments → Edit → New version**, which keeps the same URL.

## 4. Lead emails (optional extra)
Onboard the domain in **Compute → Email Service** so the Worker can send from `website@geologyconcepts.com` to `admin@geologyconcepts.com`.
Optional spam check: add `TURNSTILE_SECRET` as a secret and the site key in `src/data/site.ts`.

## 5. After launch
- Search Console: add the domain property and submit `https://geologyconcepts.com/sitemap-index.xml`.
- Google Business Profile: set the website to `https://geologyconcepts.com/`.
