# Eloqua compatibility: results and test plan

## Tested 2026-11-17 against the live page (Chrome, Windows 11)

| Check | Result | Meaning |
|---|---|---|
| Content-Security-Policy on lp.levata.com | **None sent** | External scripts, ES modules, workers and WASM are allowed. |
| X-Frame-Options / frame-ancestors | **None sent** | The page can embed iframes and could itself be framed. |
| External iframe from the LP | Loaded | Iframe fallback is technically possible. |
| CORS from Eloqua image CDN (images.go.levata.com) | **Blocked** (no Access-Control-Allow-Origin) | Fine for `<img>`, unusable for WebGL textures or models. |
| CORS from Eloqua File Storage (images.aidc.barcodesinc.com) | **Blocked** | Fine for `<video>`, unusable for GLB/HDR/textures. |
| CORS from jsDelivr / Poly Haven CDNs | Allowed | Confirms the browser side works when the host sends CORS. |
| Three.js loaded from external CDN on the LP | Working (current v4 page) | External script execution confirmed in production. |
| `_elqQ` tracking present on the LP | Yes | Eloqua tracking initializes alongside the app. |
| WebGL2 | Available | GTAO and MSAA path supported on this machine. |
| v5 build (Vite, three r160, HDRI, GTAO) | Rendered in a sandboxed host, all three systems active (`?debug=1`) | Pipeline verified end to end, including effects over AO. |

## Not yet tested (needs the production host and a real form)

- [ ] `app.js` loaded cross-origin **from the production host** into the Eloqua page (needs CORS headers live).
- [ ] Form submission to Eloqua with the real `formName`: contact created, hidden fields populated, campaign association,
      confirmation email, `elqCustomerGUID` passed. Submit one test with a test address and check Eloqua > Form > Submission data.
- [ ] UTM carry-through: open `...?utm_source=test&utm_campaign=rfid-stuck-to-scaled` and confirm the values land in the submission.
- [ ] Deep links from an Eloqua email (`?stage=walk`, `?view=quiz`) after Eloqua link rewriting.
- [ ] Fallback: temporarily point `S2S_HOST` at a wrong host on a test page and confirm redirect to the lite page in 12 s.
- [ ] Browsers: Chrome, Edge, Safari (macOS + iOS 16+), Firefox, Samsung Internet. Older Safari (<15) gets the lite page.
- [ ] Devices: 1280x720 laptop, 1920x1080, iPhone, Android mid-range, booth screen in kiosk mode (`?kiosk=1`).
