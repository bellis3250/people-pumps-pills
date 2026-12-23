# People, Pumps, Pills (Levata healthcare 3D experience)

Version 0.1, first build, 2026-12-09. Forked from the Stuck to Scaled engine (branch clarify-experience, Dec 8).

An explorable hospital unit that follows three workflows: People (patient ID and sign-on), Pumps (equipment
tracking with RFID) and Pills (medication verification). Vendor-neutral: Zebra and Honeywell devices from the
live healthcare landing page, generic RFID hardware.

## Edit the story
All copy lives in `build/partA.js` (SETTINGS, CONTENT, ZCOPY, TOUR, HW, PROD, BRK). The scene is in `build/partC.js`.
`python3 build/assemble.py` stitches them with shared engine code from `build/ref/legacy.js` into `src/app/hospital.js`.
Then `npm install` once and `npm run build`. Output is `dist/` (app.js, app.css, assets).

## Before launch
- Eloqua form: create a form with the field names in SETTINGS.eloqua.fields, then set `eloqua.formName`.
- Set `bookingUrl`, then `showPlaceholders: false`.
- Host `dist/` on a static host with CORS and paste `eloqua/eloqua-shell.html` into the Eloqua page (see docs/).
- Deep links: #people #pumps #pills #tour #brief #talk. UTM parameters on the link are passed to the form.
- Confirm statistics, product naming and RFID hardware with Jenn Gene and the partners.

docs/ still describes the retail build's hosting and Eloqua approach, which this build shares.


## Hosting (Cloudflare Pages, same setup as Stuck to Scaled)

1. Push this folder (source, not `dist`) to the GitHub repo.
2. Cloudflare dashboard > Workers & Pages > Create > Pages > Connect to Git > pick the repo.
3. Build command `npm run build`, output directory `dist`, environment variable `NODE_VERSION=20`.
4. Every push to `main` deploys production. Every other branch gets its own preview URL (`<branch>.<project>.pages.dev`).

`public/_headers` already allows `https://lp.levata.com` to load `app.js`, `app.css`, models and the HDRI cross-origin,
so the Eloqua page (`eloqua/eloqua-shell.html`) only needs its host set to the Pages URL.

`src/app/hospital.js` is generated. Edit `build/partA.js` (content, settings, UI) or `build/partC.js` (3D scene), then run
`python3 build/assemble.py` before `npm run build`. The generated file is committed, so Cloudflare only needs `npm run build`.

## Characters

`src/render/characters.js` swaps each stand-in figure for a rigged Mixamo character (`public/models/people`) and re-dresses it:
nurses in teal scrubs, a doctor in a white coat with a stethoscope, a pharmacist in a white coat, supply and transport staff in
navy and grey scrubs, a patient in a gown in the bed, and patients in their own clothes at admissions. Only five base characters
exist, so some faces repeat across zones. More Mixamo downloads (converted the same way) can be added to the roster.


## Branch `supply-to-bedside`: two-sided structure

This branch replaces the three People, Pumps, Pills workflows with two sides of one hospital unit:

- **Supply chain** (RFID): equipment room, doorway readers, supply bins, pharmacy tray check.
- **Clinical floor** (clinical mobility): admission wristband, badge sign-on, bedside patient and medication scans.

The intro asks which side the visitor works on and starts that side's 5-step tour. Each tour ends with "Cross the hall", which
runs the other side's tour. Deep links: `#supply`, `#clinical`, `#tour`, `#brief`, `#talk` (the old `#people`, `#pumps`, `#pills`
still resolve). Content lives in `CONTENT`, `TOURS`, `ZCOPY`, `ZPROD` and `BRK` in `build/partA.js`; the simulation is gated by
`SUP` and `CLIN` in `build/partC.js`.


## Realism pass (v0.13)

- **Floors.** Each room has the flooring that kind of room has, drawn on canvas in `build/partC.js` (`FLOORS`): wood-look plank in the
  patient room, carpet tile in admissions, large-format tile in the pharmacy and supply room, sheet vinyl with a border band in the corridor.
- **Light.** Softer key light with a wide shadow penumbra (`PCFShadowMap`, `sun.shadow.radius`), a daylight patch under the window and a
  reading light on the headwall.
- **Screens.** `SCRN` holds one canvas texture per device screen: tray check, registration, unit board, medication record, the shared
  workstation's lock and signed-on states, pump rate, and the two handheld results. The shared workstation swaps between lock and chart
  as the nurse signs on and walks away.
- **Built detail.** `det()` collects static dressing per material and `bakeDetail()` merges it into one mesh per material, so several
  hundred parts add about 40 draw calls. Use `B()`, `R()`, `Cy()` and `within()` to add more.
- **Characters.** The supply tech and the porter use the warehouse character, whose shirt has no torso under the vest. The vest is now
  painted as part of the scrubs instead of hidden (`scrubs()` in `src/render/characters.js`), and both wear a scrub cap (`cap`). The supply
  tech carries the pistol-grip RFID reader (`handheld()`), not the clinical handheld.
- **Zebra device models.** `public/models/` holds six GLBs listed in `manifest.json`: `zebra-tc22r.glb` (the supply tech's RFID handheld),
  `zebra-kc401.glb` (the room kiosk at the patient room door, portrait with the scanner module), `zebra-hc501.glb` (the bedside nurse's handheld),
  `zebra-ds8288-hc-upright.glb` (scanner in its cradle on the pharmacy bench and admissions desk), `zebra-ds8288-hc.glb` (scanner in the
  holster on each workstation cart) and `zebra-zd411-hc.glb` (pharmacy label printer). `src/assets/modelSlots.js` swaps each into the
  group named `slot:<id>`; if a file fails to load the built stand-in stays. They are visual reconstructions from product photos and
  video frames, not Zebra CAD, and the markings on them are redrawn. Check them against approved photography before publication.
  Each was reduced with `gltf-transform optimize --compress meshopt` (about 80 KB each).
- **Licensed props.** Six `prop-*.glb` files in `public/models/` come from Adobe Stock 3D models Brendan licensed: IV pole (every pump),
  patient monitor (bedside), privacy curtain (patient room), stool (patient room and pharmacy), pill bottle and glass vials (pharmacy bench).
  The originals were 14,000 to 182,000 triangles with 4K textures; these are 500 to 4,900 triangles with 256 or 512 px textures, about
  310 KB in total. The blood bag that came with the IV pole is left out. Do not redistribute these files on their own.
- **Fix.** The ambient occlusion pass drew the scene backdrop as a plane at the world origin, which showed as a dark rectangle standing
  in the corridor on high-tier machines. `src/render/pipeline.js` now removes the backdrop for that render.

## Scripted moments

Each scan point plays a staged sequence instead of an ambient loop (all in `build/partC.js`). `stepBedside`: the nurse charts at
the workstation, walks to the bed, scans the wristband, scans the medication and gives it. `stepStation`: a nurse walks up to the
shared workstation, taps her badge, works, and it locks when she leaves. `stepTray`: the pharmacist lowers a tray onto the reader
pad and every third tray shows a missing item. `stepAdmission`: the patient walks in,
the wristband feeds out of the printer, the clerk carries it across the desk, it closes round the patient's wrist, and the patient
walks off toward the room wearing it. The tour's admission step jumps straight to the print.

`pop(pos, text, kind)` shows a short caption at the spot where a scan happens. `emit()` raises it automatically: green when the
scan is recorded, amber (`MISSPOP`) when that scan point is switched off.

The scene drives characters through five properties on a person (`src/render/characters.js` reads them every frame):
`reach` (send a hand to a point in the world, two-bone IK), `lean` (bend forward at the spine), `fade` (0 to 1), `aimAt` (point the handheld's beam at a world position), and `expose`
(publish the hand and wrist positions back to the scene). Any new moment can be built from those plus a walking path.

## First view, frame rate and device cards (v0.18)

**First view.** The page opens straight on the Supply chain side with the scene running, the "What you are seeing" caption and
a "Take the guided tour" button. The tour starts only when a visitor asks. `SETTINGS.introOnLoad` (in `build/partA.js`) brings
the side chooser back; `?kiosk=1` always shows it. Send clinical audiences to `#clinical`; `#tour` still starts the tour.

**Frame rate.** A frame used to cost about 920 draw calls (about 2,550 with ambient occlusion). It now costs about 400
(about 840 with ambient occlusion), for the same picture:

- `src/render/staticBatch.js` merges the scene's opaque meshes that do not move into about 26 meshes, with each part's colour
  written per vertex. The originals stay in the scene on a hidden layer and are checked after every frame; one that moves, hides
  or changes material is taken back out of its batch before the next frame. `flattenModel()` does the same inside each loaded
  model. `S2S_CONFIG.render.batch = false` turns both off.
- Ambient occlusion starts off. The loop turns it on once a 2.5 second window averages 51 frames per second or better, gives it
  a trial of about a second, and drops it if it runs below 50 (measured on a Radeon 780M laptop: 60 without it, about 42 with it). The browser remembers the result (`localStorage` key `s2s-ao`),
  so a laptop that dropped it does not try again on the next visit. `?q=high` or `S2S_CONFIG.render.ao = true` turns it on
  from the first frame.
- Shadows are redrawn every other frame, and only once a frame (three redraws them on every pass by default).
- Supply bins and medication boxes use one bevel segment instead of three.
- Pill bottles and vials no longer cast shadows (`"shadow": false` in `public/models/manifest.json`).

`?debug=1` shows the quality badge and puts batch counts on `window.__hcBatch`.

**Device cards** now list the devices shown in the scene: the pharmacy label printer card lists the ZD411-HC, the tray station
and badge reader cards list the DS8288-HC. The admissions wristband printer is still a generic shape; its card lists the
ZQ610 Plus-HC and OmniBand from the healthcare landing page.
