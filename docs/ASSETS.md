# Assets and the path to photorealism

## Honest status

The v5 pipeline delivers real-photo warehouse lighting (HDRI), ground-truth ambient occlusion, anti-aliasing, perspective,
PBR materials and procedural textures. **The remaining gap to photorealism is authored 3D models and scanned textures.**
No engine choice closes that gap on its own. The model-slot system is built so models can drop in without code changes.

## Model slots (ready now)

| Slot | Replaces | Priority | Source options | Budget (after optimize) |
|---|---|---|---|---|
| `handheld` | TC22R in both associates' hands | 1 | Zebra product CAD/STEP from Zebra channel marketing, converted in Blender | 15k tris, 1K textures, < 400 KB |
| `dock-portal` | Dock door antennas + FX reader | 1 | Zebra (FX9600 + AN480 antennas), or modeled from product photos | 20k tris, < 600 KB |
| `overhead-reader` | 11 ceiling readers | 2 | Zebra ATR7000 CAD or modeled | 5k tris, < 200 KB (instanced) |
| `forklift` | Parked counterbalance forklift | 2 | Licensed stock model (Sketchfab, CGTrader, TurboSquid, commercial web license) | 40k tris, 2K textures, < 1.5 MB |
| `encoding-bench` | Bench + ZD611R printer | 3 | Zebra ZD611R CAD + simple bench | 15k tris, < 500 KB |

Not yet slotted (next code step): pallet racking, shelving units, carton and shoe-box instancing with real textures,
people (rigged, animated GLB with idle/walk/scan clips).

## Specs for a 3D artist or vendor

- Format glTF 2.0 binary (.glb), metres, Y-up, origin at floor contact point, faces +Z.
- PBR metal/rough. Textures power-of-two, max 2048 (1024 for small devices). Bake AO into the occlusion channel.
- Product models must match current Zebra industrial design; get Zebra brand approval before launch.
- Deliver source `.blend` plus `.glb`. Put `.glb` in `models-src/`, run `npm run optimize:models`, add the file to
  `public/models/manifest.json`.

## Texture and HDRI sources (commercial-safe)

- Poly Haven and ambientCG: CC0 PBR textures (concrete, painted metal, cardboard, wood) and HDRIs.
- Current HDRI: `warehouse.exr` (Poly Haven, CC0, via @pmndrs/assets).

## Performance budgets

| | Desktop high | Phone med |
|---|---|---|
| First render (JS + CSS + HDRI) | ~450 KB gz | same |
| Models (lazy, after first render) | < 4 MB | < 2 MB (serve 1K textures) |
| Draw calls | < 1,500 | < 900 |
| Target frame time | 16 ms | 33 ms |

## Third-party notices

- three.js, MIT. HDRI, CC0 (Poly Haven). Zebra videos and product images are Zebra Technologies property, used with
  co-marketing approval and hosted in Levata's Eloqua library.

## v5.1 realism proof of concept (2026-11-18)

`src/render/realism.js` loads CC0 photo-scanned assets from Poly Haven's CDN at runtime:
concrete_floor_worn_001 and laminate_floor_02 (floors), cardboard_box_01 (every carton), hand_truck,
plastic_crate_01, WetFloorSign_01, metal_trash_can, korean_fire_extinguisher_01, potted_plant_02.
The sales-floor lightbox shows a Zebra RFD40 retail photo from the Levata Eloqua library (`public/textures/`).

Before launch: download those files and serve them from `public/` instead of Poly Haven's CDN, so the
live page does not depend on a third-party server. Turn the layer off with `S2S_CONFIG.render.realism = false`.
