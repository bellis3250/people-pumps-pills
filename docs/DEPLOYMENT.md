# Deployment

## One-time setup (about 1 hour, needs IT/web owner for steps 1 and 4)

1. **Repository.** Create a private repo `stuck-to-scaled-3d` in a Levata-owned GitHub organization (ask IT if one exists;
   if not, a free GitHub organization owned by a Levata admin email works). Push this folder:
   ```powershell
   cd "stuck-to-scaled-3d"
   git init; git add .; git commit -m "v5: Vite + Three.js build"
   git branch -M main
   git remote add origin https://github.com/<levata-org>/stuck-to-scaled-3d.git
   git push -u origin main
   ```
   If you prototype on your personal account first, transfer the repo to the Levata org before go-live
   (Settings > Danger zone > Transfer ownership). Production hosting must be connected to the org repo.
2. **Hosting (Cloudflare Pages, recommended).** Cloudflare dashboard > Workers & Pages > Create > Pages > Connect to Git >
   pick the repo. Build command `npm run build`, output directory `dist`, Node 20. Use a Levata-owned Cloudflare account.
   *Vercel alternative:* import the repo, framework "Vite", output `dist`. `vercel.json` already sets headers.
3. **CORS.** `public/_headers` (Cloudflare/Netlify) and `vercel.json` allow `https://lp.levata.com`. If you also test from another
   origin (for example a staging Eloqua page), add it.
4. **Custom domain (recommended).** Add `3d.levata.com` (or similar) to the Pages project and create the CNAME in Levata DNS.
   A Levata subdomain survives a host change and avoids an unfamiliar domain in the page source.
5. **Eloqua.**
   - Create a second landing page `stuck-to-scaled-lite` and paste the current single-file build (`stuck-to-scaled-eloqua.html`).
     This is the automatic fallback if the host is ever unreachable.
   - Open `eloqua/eloqua-shell.html`, replace every `S2S_HOST` with the production host (for example `3d.levata.com`),
     fill `S2S_CONFIG`, and paste it as the source of `stuck-to-scaled`.
6. **Verify** with the checklist in `ELOQUA-TESTS.md`.

## Every update after that

`git push` to `main` (or merge a PR). Live in about 2 minutes. No Eloqua edit.

## Booth / offline build

`npm run build`, then copy `dist/` to the booth machine and serve it with any static server
(`npx vite preview --host` or `npx serve dist`). `index.html` uses the local media in `media/`. Only the web fonts need internet;
without it the page falls back to Arial with no layout breakage.
