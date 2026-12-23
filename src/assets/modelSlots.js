/* Model slots: every procedural stand-in that a real model can replace is a Group named "slot:<id>".
   Drop an optimized GLB into public/models, list it in public/models/manifest.json, and it replaces the
   stand-in at load time. Effects (RF cones, waves, fields) are kept. Missing or failed models leave the stand-in. */
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { flattenModel } from '../render/staticBatch.js';

function assetBase() {
  const c = window.S2S_CONFIG || {};
  if (c.assetBase) return c.assetBase.replace(/\/?$/, '/');
  return new URL('./', import.meta.env.DEV ? location.href : import.meta.url).href;
}

export async function loadModelSlots(THREE, scene, renderer) {
  const base = assetBase();
  let manifest;
  try { const r = await fetch(base + 'models/manifest.json', { cache: 'no-cache' }); if (!r.ok) return; manifest = await r.json(); }
  catch (e) { return; }
  const entries = Object.entries(manifest.slots || {}).filter(([, v]) => v && v.file);
  if (!entries.length) return;
  const loader = new GLTFLoader();
  loader.setDRACOLoader(new DRACOLoader().setDecoderPath(base + 'decoders/draco/'));
  loader.setKTX2Loader(new KTX2Loader().setTranscoderPath(base + 'decoders/basis/').detectSupport(renderer));
  loader.setMeshoptDecoder(MeshoptDecoder);
  /* all models load at once; each is placed as soon as it arrives */
  await Promise.all(entries.map(async ([id, cfg]) => {
    try {
      const gltf = await loader.loadAsync(base + 'models/' + cfg.file);
      /* one mesh per surface finish instead of one per part: far fewer draw calls for the same model */
      const rc = (window.S2S_CONFIG && window.S2S_CONFIG.render) || {};
      if (rc.batch !== false && cfg.flatten !== false) flattenModel(THREE, gltf.scene);
      const slots = []; scene.traverse((o) => { if (o.name === 'slot:' + id) slots.push(o); });
      slots.forEach((slot) => {
        slot.traverse((o) => { if (o.isMesh && o.material && (o.material.isMeshStandardMaterial || o.userData.standin) && !o.userData.keep) o.visible = false; });
        const m = gltf.scene.clone(true);
        /* tint < 1 darkens a model's base colour: the scene is lit high-key and light cloth washes out */
        if (cfg.tint) m.traverse((o) => { if (o.isMesh && o.material && o.material.color) { o.material = o.material.clone(); o.material.color.multiplyScalar(cfg.tint); } });
        m.scale.setScalar(cfg.scale || 1);
        if (cfg.rotation) m.rotation.set(...cfg.rotation);
        if (cfg.offset) m.position.set(...cfg.offset);
        m.traverse((o) => { if (o.isMesh) { o.userData.keep = true; o.castShadow = cfg.shadow !== false; o.receiveShadow = true; if (o.material) { o.material.envMapIntensity = cfg.envIntensity ?? .8;
          /* see-through parts go on the effects layer, the same as the scene's own transparent meshes */
          if (o.material.transparent) { o.layers.set(1); o.castShadow = false; } } } });
        slot.add(m);
      });
    } catch (e) { console.warn('[s2s] model slot failed:', id, e); }
  }));
}
