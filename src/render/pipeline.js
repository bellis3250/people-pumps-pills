/* Render pipeline (S2S_CONFIG.render options: hdri, ao, samples, backdrop, lock, debug).
   Render pipeline: real photographed warehouse lighting (HDRI), ground-truth ambient occlusion (GTAO),
   multisampled anti-aliasing, and graceful step-down. Tier comes from the app: high | med | low. */
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { EXRLoader } from 'three/addons/loaders/EXRLoader.js';
import { loadModelSlots } from '../assets/modelSlots.js';
import { applyCharacters } from './characters.js';

/* CC0 HDRI from Poly Haven (via @pmndrs/assets). Vite fingerprints it and resolves it relative to the bundle. */
const HDRI_URL = new URL('../assets/hdri/warehouse.exr', import.meta.url).href;

function backdrop(THREE) {
  /* the composer path is opaque, so paint the page's radial backdrop into the scene */
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d'); const gr = g.createRadialGradient(256, 150, 0, 256, 220, 380);
  gr.addColorStop(0, '#10124a'); gr.addColorStop(.5, '#05062e'); gr.addColorStop(1, '#000021');
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function createRenderHooks(THREE) {
  const cfg = (window.S2S_CONFIG && window.S2S_CONFIG.render) || {};
  let ctx = null, composer = null, aoOn = false, depthOnly = null, charTick = null, lastT = 0;
  /* Transparent effects (RF fields, read dots, zone tints, shrink wrap) live on layer 1 and are drawn straight to the
     canvas after the AO pass, over a depth pre-pass, so they keep their exact look and still sit behind shelving. */
  const FX = 1;
  function tagLayers(scene) { scene.traverse((o) => { const m = o.material; if (!m) return; const tr = Array.isArray(m) ? m.some((x) => x.transparent) : m.transparent; if (tr) o.layers.set(FX); }); }
  const status = { tier: '', hdri: 'off', ao: 'off', real: '' };
  const debug = cfg.debug === true || /[?&]debug=1/.test(location.search);
  let badge = null;
  function show() { if (!debug) return; if (!badge) { badge = document.createElement('div'); badge.className = 'qbadge'; (document.getElementById('stage') || document.body).appendChild(badge); }
    badge.textContent = 'tier ' + status.tier + ' | HDRI ' + status.hdri + ' | AO ' + status.ao + (status.real ? ' | ' + status.real : '') + ' | ' + (ctx ? ctx.renderer.getPixelRatio().toFixed(2) + 'x' : ''); }
  return {
    init(c) {
      ctx = c;
      const { renderer, scene, camera, tier } = c;
      status.tier = tier; show();
      if (tier === 'low' || cfg.hdri === false) return;
      new EXRLoader().load(HDRI_URL, (tex) => {
        tex.mapping = THREE.EquirectangularReflectionMapping;
        const pm = new THREE.PMREMGenerator(renderer);
        const env = pm.fromEquirectangular(tex).texture; pm.dispose(); tex.dispose();
        const old = scene.environment; scene.environment = env; if (old && old.dispose) old.dispose(); status.hdri = 'warehouse'; show();
      }, undefined, () => { status.hdri = 'failed'; show(); /* keep the procedural RoomEnvironment if the HDRI fails */ });
      const wantAO = tier === 'high' && cfg.ao !== false && renderer.capabilities.isWebGL2;
      if (!wantAO) return;
      const size = renderer.getDrawingBufferSize(new THREE.Vector2());
      /* 32-bit float depth: off-screen targets default to 16-bit depth, which cannot separate the floor decals
         (zone tints, tape, light pools) that sit 1 to 3 cm above the floor at this camera distance */
      const depth = new THREE.DepthTexture(size.x, size.y); depth.type = THREE.FloatType;
      const rt = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: cfg.samples ?? 4, depthTexture: depth });
      composer = new EffectComposer(renderer, rt);
      composer.addPass(new RenderPass(scene, camera));
      const gtao = new GTAOPass(scene, camera, size.x, size.y);
      gtao.updateGtaoMaterial({ radius: .55, distanceExponent: 1.4, thickness: 1.2, scale: 1.1, samples: 16 });
      gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16 });
      gtao.blendIntensity = .9;
      /* compute AO at half resolution: near-identical look, about a quarter of the cost */
      const gtaoSetSize = gtao.setSize.bind(gtao); gtao.setSize = (w, h) => gtaoSetSize(Math.ceil(w / 2), Math.ceil(h / 2)); gtao.setSize(size.x, size.y);
      /* three draws a textured scene.background as a 2 x 2 plane. In the AO pass's normal render that plane is drawn with the
         override material at the world origin, which left a dark rectangle standing in the corridor. Take the backdrop out for that render. */
      const aoOverride = gtao.renderOverride.bind(gtao);
      gtao.renderOverride = (...a) => { const bg = scene.background; scene.background = null; try { aoOverride(...a); } finally { scene.background = bg; } };
      composer.addPass(gtao);
      composer.addPass(new OutputPass());
      if (cfg.backdrop !== false) scene.background = backdrop(THREE);
      depthOnly = new THREE.MeshBasicMaterial({ colorWrite: false });
      aoOn = true; status.ao = 'GTAO + MSAA'; show();
    },
    render() {
      const { renderer, scene, camera } = ctx;
      const now = performance.now(); if (charTick) charTick(Math.min(.05, lastT ? (now - lastT) / 1000 : 0)); lastT = now;
      if (!aoOn) { camera.layers.enableAll(); renderer.render(scene, camera); return; }
      camera.layers.set(0); composer.render();
      const ac = renderer.autoClear, bg = scene.background; renderer.autoClear = false; scene.background = null;
      renderer.setRenderTarget(null); renderer.clearDepth();
      scene.overrideMaterial = depthOnly; renderer.render(scene, camera); scene.overrideMaterial = null;
      camera.layers.set(FX); renderer.render(scene, camera);
      camera.layers.enableAll(); scene.background = bg; renderer.autoClear = ac;
    },
    resize(w, h) { if (composer) composer.setSize(w, h); },
    degrade() { if (cfg.lock) return true; if (aoOn) { aoOn = false; ctx.scene.background = null; status.ao = 'dropped (slow frames)'; show(); return true; } show(); return false; },
    ready(c) {
      tagLayers(c.scene); c.camera.layers.enableAll();
      loadModelSlots(THREE, c.scene, c.renderer).catch(() => {});
      if (c.tier !== 'low') {
        const assetBase = (window.S2S_CONFIG && window.S2S_CONFIG.assetBase) || new URL('./', import.meta.env.DEV ? location.href : import.meta.url).href;
        if (cfg.characters !== false) applyCharacters(THREE, c.scene, { assetBase }).then((f) => { charTick = f; }).catch((e) => console.warn('[s2s] characters', e));
      }
    }
  };
}
