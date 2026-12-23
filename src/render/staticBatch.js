/* Static batching: fewer draw calls for the same picture.
   The scene is built from several hundred small meshes, and on a laptop the cost of a frame is mostly the number of
   draw calls, not the triangles. Two tools here:

   flattenModel(THREE, root)   merges the opaque parts of a loaded model that share a surface finish into one mesh,
                               with each part's colour baked into vertex colours. Used on every model slot.
   createStaticBatcher(...)    watches the scene's own opaque meshes for a moment, then merges the ones that have not
                               moved into a few world-space meshes. The originals stay in the scene on a hidden layer and
                               are checked every frame: if one ever moves, hides, or changes material it is taken back out
                               of its batch on that same frame, so animation never shows a stale copy.

   Turn it off with S2S_CONFIG.render.batch = false. */
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const HIDDEN_LAYER = 31;
/* the layers a camera should see: 0 (opaque) and 1 (transparent effects), never the hidden originals */
export const VISIBLE_MASK = 3;

const id = (t) => (t ? t.id : 0);

function eligible(o) {
  if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.userData.f !== undefined || o.userData.nobatch) return false;
  const m = o.material;
  if (!m || Array.isArray(m) || !m.isMeshStandardMaterial || m.visible === false || m.transparent || m.alphaTest > 0 || m.aoMap || m.lightMap || m.displacementMap || m.wireframe) return false;
  const g = o.geometry;
  if (!g || !g.attributes.position || !g.attributes.normal || (g.morphAttributes && Object.keys(g.morphAttributes).length)) return false;
  if (m.map && !g.attributes.uv) return false;
  return true;
}

/* everything about a surface that cannot be carried per vertex; colour is left out on purpose */
function finishKey(o, m) {
  return [m.type, m.roughness, m.metalness, id(m.map), id(m.normalMap), m.normalMap ? m.normalScale.x : 0, id(m.roughnessMap), id(m.metalnessMap),
    id(m.emissiveMap), id(m.alphaMap), id(m.envMap), m.emissive.getHex(), m.emissiveIntensity, m.envMapIntensity, m.side, m.flatShading ? 1 : 0,
    m.toneMapped ? 1 : 0, m.depthWrite ? 1 : 0, m.depthTest ? 1 : 0, m.polygonOffset ? m.polygonOffsetFactor + '/' + m.polygonOffsetUnits : 0,
    m.clearcoat || 0, m.transmission || 0, m.sheen || 0, o.castShadow ? 1 : 0, o.receiveShadow ? 1 : 0, o.renderOrder].join('|');
}

function floats(attr, size) {
  const n = attr.count, out = new Float32Array(n * size);
  for (let i = 0; i < n; i++) { out[i * size] = attr.getX(i); out[i * size + 1] = attr.getY(i); if (size > 2) out[i * size + 2] = attr.getZ(i); }
  return out;
}

/* one part, moved into the batch's space, with its material colour written per vertex */
function bakePart(THREE, o, matrix, needUv) {
  const src = o.geometry, m = o.material, n = src.attributes.position.count;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(floats(src.attributes.position, 3), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(floats(src.attributes.normal, 3), 3));
  if (needUv) g.setAttribute('uv', new THREE.BufferAttribute(src.attributes.uv ? floats(src.attributes.uv, 2) : new Float32Array(n * 2), 2));
  const col = new Float32Array(n * 3), vc = m.vertexColors && src.attributes.color ? src.attributes.color : null;
  for (let i = 0; i < n; i++) {
    col[i * 3] = m.color.r * (vc ? vc.getX(i) : 1); col[i * 3 + 1] = m.color.g * (vc ? vc.getY(i) : 1); col[i * 3 + 2] = m.color.b * (vc ? vc.getZ(i) : 1);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  let idx;
  if (src.index) { idx = Array.from(src.index.array); } else { idx = new Array(n); for (let i = 0; i < n; i++) idx[i] = i; }
  /* honour a draw range, so a part that only shows some of its triangles stays that way */
  const dr = src.drawRange; if (dr && (dr.start > 0 || dr.count < idx.length)) idx = idx.slice(dr.start, dr.start + Math.min(dr.count, idx.length - dr.start));
  if (matrix.determinant() < 0) for (let i = 0; i + 2 < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 2]; idx[i + 2] = t; }
  g.setIndex(idx);
  g.applyMatrix4(matrix);
  return g;
}

function batchMaterial(m) {
  const b = m.clone(); b.color.setRGB(1, 1, 1); b.vertexColors = true; b.name = 'batch'; return b;
}

function buildMesh(THREE, parts, matrices) {
  const first = parts[0], needUv = !!(first.material.map || first.material.normalMap || first.material.roughnessMap || first.material.metalnessMap || first.material.emissiveMap || first.material.alphaMap);
  const geos = parts.map((o, i) => bakePart(THREE, o, matrices[i], needUv));
  const merged = mergeGeometries(geos, false);
  geos.forEach((g) => g.dispose());
  if (!merged) return null;
  const mesh = new THREE.Mesh(merged, batchMaterial(first.material));
  mesh.castShadow = first.castShadow; mesh.receiveShadow = first.receiveShadow; mesh.renderOrder = first.renderOrder;
  mesh.name = 'batch'; mesh.userData.keep = true; mesh.userData.nobatch = true;
  return mesh;
}

/* Merge the opaque parts of a loaded model that share a finish. Call once on the loaded scene, before cloning it. */
export function flattenModel(THREE, root) {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), groups = new Map();
  root.traverse((o) => { if (o !== root && eligible(o)) { const k = finishKey(o, o.material); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(o); } });
  let saved = 0;
  groups.forEach((parts) => {
    if (parts.length < 2) return;
    try {
      const mesh = buildMesh(THREE, parts, parts.map((o) => new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld)));
      if (!mesh) return;
      /* children of a merged part keep their place in the tree: only childless parts are removed */
      parts.forEach((o) => { if (o.children.length) { o.material = o.material.clone(); o.material.visible = false; } else if (o.parent) o.parent.remove(o); });
      root.add(mesh); saved += parts.length - 1;
    } catch (e) { /* leave this group as separate parts */ }
  });
  return saved;
}

export function createStaticBatcher(THREE, scene, opts = {}) {
  const warmMs = opts.warmMs ?? 1600, warmFrames = opts.warmFrames ?? 24;
  const items = [], batches = new Map(), stats = { candidates: 0, merged: 0, batches: 0, released: 0, state: 'watch' };
  let started = 0, frames = 0, state = 'watch';

  function skipTree(o) { for (let p = o; p && p !== scene; p = p.parent) { if (p.userData.person || (p.name && (p.name.indexOf('person:') === 0 || p.name.indexOf('slot:') === 0))) return true; } return false; }
  function shown(o) { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; }
  function look(m) {
    return m.color.r * 3.1 + m.color.g * 5.7 + m.color.b * 7.3 + m.roughness * 11 + m.metalness * 13 + m.opacity * 17 + m.emissive.r * 19 + m.emissive.g * 23 + m.emissive.b * 29
      + m.emissiveIntensity * 31 + (m.transparent ? 37 : 0) + (m.visible ? 41 : 0) + id(m.map) * 43 + id(m.emissiveMap) * 47 + m.envMapIntensity * 53;
  }
  function snap(it) {
    const o = it.o; it.sig.set(o.matrixWorld.elements); it.vis = shown(o); it.mat = o.material; it.look = look(o.material);
    it.geo = o.geometry; it.gv = o.geometry.attributes.position.version; it.cs = o.castShadow;
  }
  function changed(it) {
    const o = it.o, e = o.matrixWorld.elements, s = it.sig;
    for (let i = 0; i < 16; i++) if (e[i] !== s[i]) return true;
    if (o.material !== it.mat || o.geometry !== it.geo || o.castShadow !== it.cs || o.parent === null) return true;
    if (Array.isArray(o.material) || look(o.material) !== it.look || o.geometry.attributes.position.version !== it.gv) return true;
    return shown(o) !== it.vis;
  }
  function why(it) { const o = it.o, e = o.matrixWorld.elements; for (let i = 0; i < 16; i++) if (e[i] !== it.sig[i]) return 'matrix' + i; if (o.material !== it.mat) return 'material'; if (look(o.material) !== it.look) return 'look'; if (shown(o) !== it.vis) return 'visible'; return 'other'; }
  function release(it) {
    const o = it.o; it.dyn = true;
    if (it.batch) { it.batch.items.delete(it); it.batch.dirty = true; it.batch = null; stats.released++; }
    const m = Array.isArray(o.material) ? null : o.material;
    o.layers.set(m && m.transparent ? 1 : 0);
  }
  function rebuild(b) {
    b.dirty = false;
    if (b.mesh) { scene.remove(b.mesh); b.mesh.geometry.dispose(); b.mesh.material.dispose(); b.mesh = null; }
    if (b.items.size < 2) { b.items.forEach((it) => { it.batch = null; it.o.layers.set(0); }); b.items.clear(); return; }
    const parts = Array.from(b.items, (it) => it.o);
    let mesh = null;
    try { mesh = buildMesh(THREE, parts, parts.map((o) => o.matrixWorld)); } catch (e) { mesh = null; }
    if (!mesh) { b.items.forEach((it) => { it.batch = null; it.dyn = true; it.o.layers.set(0); }); b.items.clear(); return; }
    mesh.matrixAutoUpdate = false; scene.add(mesh); b.mesh = mesh;
    b.items.forEach((it) => it.o.layers.set(HIDDEN_LAYER));
  }
  function collect() {
    scene.updateMatrixWorld();
    scene.traverse((o) => {
      if (!eligible(o) || o.layers.mask !== 1 || skipTree(o)) return;
      const it = { o, sig: new Float64Array(16), dyn: false, batch: null }; snap(it); items.push(it);
    });
    stats.candidates = items.length;
  }
  function merge() {
    items.forEach((it) => {
      if (it.dyn || !it.vis || !eligible(it.o)) return;
      const k = finishKey(it.o, it.o.material);
      if (!batches.has(k)) batches.set(k, { items: new Set(), mesh: null, dirty: true });
      const b = batches.get(k); b.items.add(it); it.batch = b;
    });
    stats.moving = items.filter((it) => it.dyn).length; stats.hidden = items.filter((it) => !it.dyn && !it.vis).length; stats.finishes = batches.size;
    if (opts.debug) stats.why = items.filter((it) => it.dyn).slice(0, 400).map((it) => it.why + ':' + (it.o.parent && it.o.parent !== scene ? 'g' : 's'));
    batches.forEach(rebuild);
    count();
  }
  function count() { let n = 0, nb = 0; batches.forEach((b) => { if (b.mesh) { nb++; n += b.items.size; } }); stats.merged = n; stats.batches = nb; stats.state = state; }

  return {
    stats,
    /* Call once per frame, after the scene is drawn: world matrices are current then, so the check costs no extra scene walk.
       A part that starts to move is released before the next frame, so a merged copy is at most one frame stale. */
    update() {
      if (state === 'off') return;
      const now = performance.now();
      if (!started) { started = now; collect(); return; }
      frames++;
      if (state === 'watch') {
        for (let i = 0; i < items.length; i++) { const it = items[i]; if (!it.dyn && changed(it)) { it.dyn = true; if (opts.debug) it.why = why(it); } }
        if (now - started >= warmMs && frames >= warmFrames) { state = 'on'; try { merge(); } catch (e) { state = 'off'; console.warn('[s2s] batching off', e); } }
        return;
      }
      let dirty = false;
      for (let i = 0; i < items.length; i++) { const it = items[i]; if (it.batch && changed(it)) { release(it); dirty = true; } }
      if (dirty) { batches.forEach((b) => { if (b.dirty) rebuild(b); }); count(); }
    }
  };
}
