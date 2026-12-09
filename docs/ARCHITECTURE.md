# Architecture

## Decision summary

| Question | Decision | Why |
|---|---|---|
| Where does the public page live? | Eloqua, `lp.levata.com/stuck-to-scaled` (unchanged) | Keeps the URL, Eloqua forms, page tracking, visitor GUID and campaign attribution first-party. |
| Where does the 3D app live? | A static host with CORS (Cloudflare Pages recommended, Vercel acceptable) | Eloqua's image and File Storage CDNs send no CORS headers (tested 2026-11-17), so WebGL cannot load models or textures from them. |
| How does Eloqua load it? | **Direct integration**: the Eloqua page is a thin shell that loads `app.js` + `app.css` as a cross-origin ES module | Tested: lp.levata.com sends no Content-Security-Policy and no X-Frame-Options, so external modules run. Tracking stays first-party. |
| Iframe? | Fallback only (`eloqua/eloqua-iframe-shell.html`) | Inside an iframe Eloqua cookies are third-party, so visitor GUID and page-view attribution weaken. |
| Source control | GitHub, private repo, **in a Levata-owned organization** | Production must not depend on a personal account. Use a personal account only for a short-lived prototype fork. |
| Rendering engine | Three.js r160 (vanilla, ES modules) | 3,000+ lines of working scene, story and UI logic already in Three.js. Smallest port, smallest bundle, no React runtime on an Eloqua page. |

## Engine evaluation

| Option | Fit | Notes |
|---|---|---|
| **Three.js (chosen)** | High | Existing code, mature glTF/KTX2/Draco/Meshopt support, GTAO/SSAO post-processing, tiny integration surface. |
| React Three Fiber | Medium | Good for large component-based teams. Adds React (~45 KB gz) and a rewrite of the UI layer for no visual gain. Revisit if a second experience reuses components. |
| Babylon.js | Low for this project | Excellent built-in PBR, IBL and inspector, but a full rewrite and a larger runtime (~1 MB+). Worth it only for a ground-up rebuild. |
| Blender-authored GLB/glTF | **Required for photorealism** | The engine is not the bottleneck; authored models with baked lighting and real PBR textures are. See `ASSETS.md`. |

## Request flow (production)

```
Visitor -> lp.levata.com/stuck-to-scaled (Eloqua LP: shell HTML, tracking, S2S_CONFIG)
            |-- app.css, app.js (ES module, CORS)  -> static host (e.g. 3d.levata.com)
            |-- assets/*.exr, models/*.glb, decoders -> same static host (CORS, long cache)
            |-- zone photos, logos, product images  -> Eloqua image CDN (<img>, no CORS needed)
            |-- Zebra videos                         -> Eloqua File Storage (<video>, no CORS needed)
            '-- form POST                            -> s365128.t.eloqua.com/e/f2 (hidden iframe, stays on page)
```

## Render pipeline (by tier)

| Tier | Who gets it | Lighting | Shadows | AO | AA |
|---|---|---|---|---|---|
| high | Desktop, 8+ cores | Warehouse HDRI (photographed) + sun | 4096 PCF soft | GTAO, opaque pass; effects drawn after over a depth pre-pass | MSAA x4 |
| med | Phones, 4-core laptops | Warehouse HDRI + sun | 2048 | none | native |
| low | `?q=low`, weak GPUs | Hemisphere + sun | 1024 | none | native |

The loop steps down automatically after two consecutive slow 2.5 s windows (ignoring the first 5 s): drop AO, then pixel ratio,
then shadow resolution. `?q=` pins a tier.

## How GitHub changes reach the production page

1. Commit to a branch, open a pull request. Cloudflare Pages builds a **preview URL** for every PR.
2. Review the preview (add `?debug=1`). Merge to `main`.
3. Cloudflare Pages builds `main` and publishes to the production host. `app.js` and `app.css` are cached 5 minutes,
   fingerprinted assets for a year, so visitors get the update within minutes.
4. **Eloqua is not touched** unless `S2S_CONFIG` values change (form name, URLs) or the host name changes.
5. Rollback: Cloudflare Pages > Deployments > previous build > "Rollback to this deployment". Takes effect immediately.
