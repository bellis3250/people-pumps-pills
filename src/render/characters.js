/* Real characters (Adobe Mixamo, converted with FBX2glTF and compressed with gltf-transform).
   Each procedural person is a Group named "person:<id>". A roster entry swaps its body for a rigged character
   and re-dresses it for the hospital: garment meshes are repainted as scrubs or a white coat, and retail or
   warehouse gear (hard hat, vest) is hidden. Devices, read beams and all story logic stay with the original person. */
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';

const TEAL = 0x2f9c9e, NAVY = 0x3a4a8c, GREY = 0x8c3f52, WHITE = 0xf2f3f5, SLATE = 0x39486b, CLOG = 0xe9e9ec;
/* Vest is painted, not hidden: on the warehouse character the shirt has no torso under the vest, so hiding it leaves holes you can see through */
const scrubs = (c) => [[/Shirt|Hoody|Suit|Vest/i, c], [/Pants/i, c], [/Sneakers|Boots|Shoes|Heels/i, CLOG]];
/* model files in public/models/people. move = clip while walking; stills = clips rotated through while stopped.
   paint = [mesh name pattern, color]; hide = mesh name pattern; cap = colour of a scrub cap
   (the warehouse character has no hair under the hard hat, so a cap covers the bare scalp). */
const GOWN = 0x9cc6cf, COAT = 0xffffff;
const ROSTER = [
  { person: 'nurse-bedside', model: 'associate', move: 'walk', stills: ['idle'], handheld: true, holdL: 'slot:med', paint: scrubs(TEAL) },
  { person: 'doctor',        model: 'shopper2',  stills: ['talk'], steth: true, tablet: true, paint: [[/Shirt/i, COAT], [/Pants/i, SLATE], [/Heels/i, 0x2a2d36]] },
  { person: 'nurse-station', model: 'shopper2',  stills: ['idle2', 'talk'], paint: scrubs(TEAL) },
  { person: 'pharmacist',    model: 'cartdance', stills: ['talk'], paint: [[/Suit/i, COAT], [/Shirt/i, 0x9fc3e8], [/Pants/i, SLATE]], hide: /Belt/i },
  { person: 'supply-tech',   model: 'ch17',      move: 'walk', stills: ['idle2'], handheld: true, reach: [[-.2, 1.2, .4], null], paint: scrubs(NAVY), hide: /Helmet/i, cap: 0x7f9bd6 },
  { person: 'transporter',   model: 'hardhat',   move: 'walk', stills: ['talk'], paint: scrubs(GREY), hide: /Helmet/i, cap: 0x7f9bd6 },
  { person: 'clerk',         model: 'associate', stills: ['idle2'], paint: [[/Shirt/i, 0x4a5a86], [/Pants/i, 0x23262e]] },
  { person: 'visitor',       model: 'shopper1',  move: 'walk', stills: ['stand'], stand: true },
  { person: 'patient-wait',  model: 'shopper2',  stills: ['sit'], seat: true }
];
/* the patient in the bed: same character who checks in at admissions, now in a gown, lying down */
const BEDPATIENT = { model: 'shopper1', paint: [[/Hoody|Pants/i, GOWN]], hide: /Sneakers/i };
const ANIMS = { walk: 'anim-walk.glb', idle: 'anim-idle.glb', scan: 'anim-scan.glb', idle2: 'anim-idle2.glb',
  look: 'anim-look.glb', talk: 'anim-talk.glb', push: 'anim-push.glb', sit: 'anim-sit.glb' };
/* typical forward speed (m/s) each walk clip was authored at, used to match leg speed to travel so feet do not slide */
const PACE = { walk: 1.25, push: .8 };

export async function applyCharacters(THREE, scene, opts = {}) {
  const base = (opts.assetBase || './') + 'models/people/';
  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  const clips = {};
  await Promise.all(Object.entries(ANIMS).map(async ([k, f]) => {
    try { const g = await loader.loadAsync(base + f); clips[k] = g.animations[0]; } catch (e) { /* missing clip */ } }));
  if (!clips.walk && !clips.idle) return () => {};
  const models = {};
  const getModel = (n) => (models[n] = models[n] || loader.loadAsync(base + n + '.glb'));
  const live = [];
  const people = {}; scene.traverse((o) => { if (o.name && o.name.startsWith('person:')) people[o.name.slice(7)] = o; });
  const lin = (c) => { const k = new THREE.Color(c); if (!THREE.ColorManagement.enabled) k.convertSRGBToLinear(); return k.multiplyScalar(.62); };  /* the scene is lit high-key; cloth needs headroom */
  const cloth = {};
  const fabric = (c) => (cloth[c] = cloth[c] || new THREE.MeshStandardMaterial({ color: lin(c), roughness: .82, metalness: 0, side: THREE.DoubleSide }));

  function dress(ch, r) { ch.traverse((o) => { if (!o.isMesh) return; o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false;
    if (r.hide && r.hide.test(o.name)) { o.visible = false; return; }
    const p = (r.paint || []).find((x) => x[0].test(o.name));
    if (p) { o.material = fabric(p[1]); return; }
    if (o.material) { o.material = o.material.clone(); const m = o.material; m.transparent = false; m.opacity = 1; m.alphaTest = /hair/i.test(m.name || '') ? .5 : 0; m.depthWrite = true; m.envMapIntensity = .6; } }); }
  function retarget(ch, src) { let prefix = null; ch.traverse((o) => { const m = !prefix && o.isBone && /^(mixamorig\d*)Hips$/.exec(o.name); if (m) prefix = m[1]; });
    const c = src.clone(); c.tracks = c.tracks.filter((tr) => !/Hips\.position$/.test(tr.name));
    if (prefix) c.tracks.forEach((tr) => { tr.name = tr.name.replace(/^mixamorig\d*/, prefix); }); return c; }
  const findBone = (ch, re) => { let b = null; ch.traverse((o) => { if (!b && o.isBone && re.test(o.name)) b = o; }); return b; };
  const extras = [], commit = [];
  await Promise.all([...new Set(ROSTER.map((r) => r.model).concat(BEDPATIENT.model))].map((n) => getModel(n).catch(() => null)));

  /* bed patient */
  let bedG = null, wb = null; scene.traverse((o) => { if (o.name === 'slot:wristband') { wb = o; bedG = o.parent; } });
  if (bedG && clips.idle) { try {
    const g = await getModel(BEDPATIENT.model), ch = cloneSkinned(g.scene); dress(ch, BEDPATIENT);
    ch.updateMatrixWorld(true); const bx = new THREE.Box3().setFromObject(ch), s = 1.7 / ((bx.max.y - bx.min.y) || 1);
    const holder = new THREE.Group(); holder.rotation.x = -Math.PI / 2; holder.position.set(0, .8, .86); ch.scale.setScalar(s); holder.add(ch); bedG.add(holder);
    holder.visible = false; commit.push(() => { holder.visible = true; bedG.traverse((o) => { if (o.name === 'proc:patient') o.visible = false; }); });
    const mixer = new THREE.AnimationMixer(ch); const a = mixer.clipAction(retarget(ch, clips.idle)); a.timeScale = .5; a.play();
    const hips = findBone(ch, /Hips$/); if (hips) { hips.position.x = 0; hips.position.z = 0; }
    const hand = findBone(ch, /RightForeArm$/), hand2 = findBone(ch, /RightHand$/), p1 = new THREE.Vector3(), p2 = new THREE.Vector3();
    extras.push((dt) => { mixer.update(dt); if (!hand || !hand2 || !wb) return; ch.updateMatrixWorld(true);
      hand.getWorldPosition(p1); hand2.getWorldPosition(p2); p1.lerp(p2, .82); bedG.worldToLocal(p1); wb.position.copy(p1); });
  } catch (e) { console.warn('[s2s] bed patient', e); } }

  for (const r of ROSTER) {
    const grp = people[r.person], P = grp && grp.userData.person; if (!P) continue;
    let gltf; try { gltf = await getModel(r.model); } catch (e) { continue; }
    const ch = cloneSkinned(gltf.scene);
    dress(ch, r);
    /* retarget clips: Mixamo names bones mixamorig, mixamorig1, mixamorig12 ... per download */
    let prefix = null; ch.traverse((o) => { const m = !prefix && o.isBone && /^(mixamorig\d*)Hips$/.exec(o.name); if (m) prefix = m[1]; });
    const rig = {};
    const make = (src) => { const c = src.clone();
      c.tracks.forEach((tr) => { if (/Hips\.position$/.test(tr.name)) { tr.values = tr.values.slice(); const x0 = tr.values[0], z0 = tr.values[2];
        for (let i = 0; i < tr.values.length; i += 3) { tr.values[i] = x0; tr.values[i + 2] = z0; } } });
      if (prefix) c.tracks.forEach((tr) => { tr.name = tr.name.replace(/^mixamorig\d*/, prefix); }); return c; };
    for (const k in clips) rig[k] = make(clips[k]);
    /* Some downloads are rigged with their bones rolled differently from the rig the shared clips were authored on, so the
       clips splay their legs and arms. Each model file carries its own T-pose: compare it with the reference model's T-pose,
       bone by bone, and carry that constant roll through every key of every clip. */
    const own = gltf.animations && gltf.animations[0];
    if (r.stand && own && own.duration < .05) {
      const refG = await getModel('associate').catch(() => null), ref = refG && refG.animations && refG.animations[0];
      if (ref) { const key = (n) => n.replace(/^mixamorig\d*/, ''), refQ = {}, ownQ = {}, qq = new THREE.Quaternion();
        ref.tracks.forEach((t) => { if (/\.quaternion$/.test(t.name)) refQ[key(t.name)] = new THREE.Quaternion().fromArray(t.values, 0); });
        own.tracks.forEach((t) => { if (/\.quaternion$/.test(t.name)) ownQ[key(t.name)] = new THREE.Quaternion().fromArray(t.values, 0); });
        for (const k in rig) { const c = rig[k].clone();
          c.tracks.forEach((t) => { const a = refQ[key(t.name)], b = ownQ[key(t.name)]; if (!a || !b) return; const Tq = a.clone().invert().multiply(b);
            t.values = t.values.slice(); for (let i = 0; i < t.values.length; i += 4) qq.fromArray(t.values, i).multiply(Tq).toArray(t.values, i); });
          rig[k] = c; }
        /* standing still: legs hold the model's own straight stance; spine, arms and head take the corrected idle */
        const LOWER = /(Hips|UpLeg|Leg|Foot|ToeBase|Toe_End)\./;
        if (rig.idle) rig.stand = new THREE.AnimationClip('stand', rig.idle.duration,
          rig.idle.tracks.filter((t) => !LOWER.test(t.name)).concat(own.tracks.filter((t) => LOWER.test(t.name) && !/Hips\.position$/.test(t.name)).map((t) => t.clone()))); } }
    if (r.seat && !clips.sit) continue;
    /* normalize to a 1.72 m person standing on the floor */
    ch.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(ch), h = box.max.y - box.min.y || 1, s = 1.72 / h;
    ch.scale.setScalar(s); ch.position.y = -box.min.y * s;
    /* hide the procedural body; keep anything in a named slot (handheld, medication) and its read beam */
    const keep = new Set(); grp.traverse((o) => { if (o.name && o.name.startsWith('slot:')) o.traverse((c) => keep.add(c)); });
    ch.visible = false; commit.push(() => { ch.visible = true; P.body.traverse((o) => { if (o.isMesh && o.material && o.material.isMeshStandardMaterial && !keep.has(o)) o.visible = false; }); });
    const bone = (re) => { let b = null; ch.traverse((o) => { if (!b && o.isBone && re.test(o.name)) b = o; }); return b; };
    const handR = bone(/RightHand$/), handL = bone(/LeftHand$/);
    const arms = { R: [bone(/RightArm$/), bone(/RightForeArm$/), handR, -1], L: [bone(/LeftArm$/), bone(/LeftForeArm$/), handL, 1] }, spine = bone(/Spine$/);
    const armsIK = r.reach ? [[bone(/RightArm$/), bone(/RightForeArm$/), handR, r.reach[0], -1], [bone(/LeftArm$/), bone(/LeftForeArm$/), handL, r.reach[1], 1]].filter((a) => a[0] && a[1] && a[2] && a[3]) : null;
    if (r.cap != null) { const hb = bone(/Head$/), top = bone(/HeadTop_End$/);
      if (hb && top) { const d = top.position.length(), cap = new THREE.Mesh(new THREE.SphereGeometry(1, 22, 12, 0, Math.PI * 2, 0, Math.PI * .56), new THREE.MeshStandardMaterial({ color: lin(r.cap), roughness: .9 }));
        cap.scale.set(d * .44, d * .46, d * .52); cap.position.copy(top.position).multiplyScalar(.6); cap.rotation.x = -.22; cap.castShadow = true; hb.add(cap); } }
    let handBone = null, heldL = null;
    if (r.handheld && P.armR && handR) {
      handBone = handR;
      P.armR.hand.position.y = -.05;   /* the arm pivot moves into the hand; device and beam start right there */
      P.armR.g.children.forEach((c) => { if (c.isMesh && c.material && c.material.isMeshBasicMaterial) c.position.y += .57; });
    }
    if (r.holdL && handL) { grp.traverse((o) => { if (o.name === r.holdL) heldL = o; }); if (heldL) P.body.add(heldL); }
    grp.add(ch);
    if (r.seat && P.seat) commit.push(() => { grp.position.set(P.seat[0], 0, P.seat[1]); grp.rotation.y = P.seat[2] || 0; ch.position.y += P.seat[3] || 0; });
    let tablet = null;
    if (r.tablet && handL) { tablet = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(.2, .012, .27), new THREE.MeshStandardMaterial({ color: lin(0x15171d), roughness: .4 }));
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(.175, .245), new THREE.MeshBasicMaterial({ color: 0x2a78ff, toneMapped: false })); scr.rotation.x = -Math.PI / 2; scr.position.y = .0065;
      const bar = new THREE.Mesh(new THREE.PlaneGeometry(.15, .03), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })); bar.rotation.x = -Math.PI / 2; bar.position.set(0, .007, -.08);
      tablet.add(body, scr, bar); tablet.visible = false; commit.push(() => { tablet.visible = true; }); grp.add(tablet); }
    let steth = null, neck = null;
    if (r.steth) { neck = findBone(ch, /Neck$/); steth = new THREE.Group();
      const dark = new THREE.MeshStandardMaterial({ color: lin(0x1c2233), roughness: .5 }), metal = new THREE.MeshStandardMaterial({ color: lin(0xc9ced8), roughness: .3, metalness: .8 });
      const loop = new THREE.Mesh(new THREE.TorusGeometry(.085, .011, 8, 24), dark); loop.rotation.x = 1.15; loop.position.set(0, -.045, .035); steth.add(loop);
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(.009, .009, .2, 8), dark); tube.position.set(.05, -.2, .125); steth.add(tube);
      const bell = new THREE.Mesh(new THREE.CylinderGeometry(.024, .024, .014, 16), metal); bell.rotation.x = Math.PI / 2; bell.position.set(.05, -.31, .132); steth.add(bell);
      steth.visible = false; commit.push(() => { steth.visible = true; }); grp.add(steth); }
    const mixer = new THREE.AnimationMixer(ch), act = {};
    for (const k in rig) act[k] = mixer.clipAction(rig[k]);
    const stills = (r.stills || []).filter((k) => act[k]).map((k) => [act[k]]);
    if (!stills.length) stills.push([act.idle2 || act.idle || act.walk]);
    const poseStill = stills[Math.floor(Math.random() * stills.length)];
    const poseMove = [act[r.move] || act.walk || poseStill[0]];
    poseStill[0].time = Math.random() * poseStill[0].getClip().duration;
    poseStill.forEach((a) => a.play());
    P.real = true;
    live.push({ r, P, grp, ch, mixer, steth, neck, tablet, armsIK, reachW: 0, arms, spine, fadeV: 1, stills, poseStill, poseMove, cur: poseStill, handBone, handL, heldL, stillT: 0,
      last: new THREE.Vector3().setFromMatrixPosition(grp.matrixWorld), vel: new THREE.Vector3(), yaw: 0, moving: false, hold: 0, t: Math.random() * 10 });
  }

  const wp = new THREE.Vector3(), hp = new THREE.Vector3(), aim = new THREE.Vector3(), fwd = new THREE.Vector3(), q = new THREE.Quaternion(), down = new THREE.Vector3(0, -1, 0);
  /* two-bone reach: after the clip is applied, bend shoulder and elbow so the hand lands on a target in front of the body.
     Used to hold a handheld out to scan instead of playing a typing clip. */
  const S = new THREE.Vector3(), E = new THREE.Vector3(), H = new THREE.Vector3(), T = new THREE.Vector3(), dir = new THREE.Vector3(), pole = new THREE.Vector3(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
  const dq = new THREE.Quaternion(), wq = new THREE.Quaternion(), pq = new THREE.Quaternion();
  function turn(b, from, to) { dq.setFromUnitVectors(v1.copy(from).normalize(), v2.copy(to).normalize()); b.getWorldQuaternion(wq); wq.premultiply(dq); b.parent.getWorldQuaternion(pq).invert(); b.quaternion.copy(pq.multiply(wq)); b.updateMatrixWorld(true); }
  function reachArm(L, arm, Tw, w) { const [up, lo, hand, side] = arm;
    L.ch.updateMatrixWorld(true); up.getWorldPosition(S); lo.getWorldPosition(E); hand.getWorldPosition(H);
    T.lerpVectors(H, Tw, w);
    const a = S.distanceTo(E), b = E.distanceTo(H), d = Math.min(a + b - .005, Math.max(Math.abs(a - b) + .005, S.distanceTo(T)));
    dir.copy(T).sub(S).normalize();
    pole.set(side * .35, -1, -.25).applyQuaternion(L.grp.getWorldQuaternion(wq)); pole.addScaledVector(dir, -pole.dot(dir)).normalize();
    const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x));
    T.copy(S).addScaledVector(dir, d);
    v2.copy(S).addScaledVector(dir, x).addScaledVector(pole, h);          /* where the elbow should be */
    turn(up, E.sub(S), pole.copy(v2).sub(S));
    lo.getWorldPosition(E); hand.getWorldPosition(H);
    turn(lo, H.sub(E), pole.copy(T).sub(E)); }
  const Tl = new THREE.Vector3(), yAxis = new THREE.Vector3(0, 1, 0), xAxis = new THREE.Vector3(1, 0, 0);
  function reach(L, w) { for (const [up, lo, hand, t, side] of L.armsIK) {
    Tl.set(t[0], t[1], t[2]).applyAxisAngle(yAxis, L.yaw); L.grp.localToWorld(Tl); reachArm(L, [up, lo, hand, side], Tl, w); } }
  function setPose(L, list) { if (list === L.cur) return;
    L.cur.forEach((a) => { if (!list.includes(a)) a.fadeOut(.35); });
    list.forEach((a) => { if (!L.cur.includes(a)) a.reset().setEffectiveWeight(1).fadeIn(.35).play(); });
    L.cur = list; }

  commit.forEach((f) => f());
  return function tick(dt) {
    for (const f of extras) f(dt);
    for (const L of live) {
      L.t += dt;
      wp.setFromMatrixPosition(L.grp.matrixWorld);
      L.vel.set(wp.x - L.last.x, 0, wp.z - L.last.z).divideScalar(Math.max(dt, 1e-3)); L.last.copy(wp);
      const sp = L.vel.length(), moving = sp > .15;
      if (moving !== L.moving) { L.hold += dt; if (L.hold > .15) { L.moving = moving; L.hold = 0; L.stillT = 0; setPose(L, moving ? L.poseMove : L.poseStill); } } else L.hold = 0;
      /* while stopped, rotate through the still poses so nobody loops one motion forever */
      if (!L.moving && L.stills.length > 1) { L.stillT += dt; const cur = L.cur[0], len = Math.max(4, cur.getClip().duration);
        if (L.stillT > len) { L.stillT = 0; const o2 = L.stills.filter((s) => s !== L.cur); L.poseStill = o2[Math.floor(Math.random() * o2.length)]; setPose(L, L.poseStill); } }
      /* face the direction of travel while walking; face the group's forward (shelf, bed, counter) while still */
      let want = 0; if (L.moving) want = Math.atan2(L.vel.x, L.vel.z) - L.grp.rotation.y;
      let d = want - L.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); L.yaw += d * Math.min(1, dt * 6); L.ch.rotation.y = L.yaw;
      if (L.moving) { const pace = PACE[L.r.move] || 1.2; L.poseMove.forEach((a) => { a.timeScale = Math.max(.45, Math.min(1.3, sp / pace)); }); }
      L.mixer.update(dt);
      /* scripted moments from the scene: a forward lean, a hand sent to a point in the world, a fade in or out */
      const SP = L.P;
      if (SP.lean && L.spine) L.spine.quaternion.multiply(dq.setFromAxisAngle(xAxis, SP.lean));
      if (SP.reach) { for (const k of ['R', 'L']) { const t = SP.reach[k], w = SP.reach['w' + k] || 0, arm = L.arms[k]; if (t && w > .01 && arm[0] && arm[1] && arm[2]) reachArm(L, arm, t, Math.min(1, w)); } }
      if (SP.expose && L.arms.R[1] && L.arms.R[2]) { L.ch.updateMatrixWorld(true);
        if (!SP.handR) { SP.handR = new THREE.Vector3(); SP.wristR = new THREE.Vector3(); SP.wristDir = new THREE.Vector3(); }
        L.arms.R[2].getWorldPosition(SP.handR); L.arms.R[1].getWorldPosition(v1); SP.wristDir.copy(SP.handR).sub(v1).normalize(); SP.wristR.lerpVectors(v1, SP.handR, .86); }
      if (SP.fade != null && SP.fade !== L.fadeV) { L.fadeV = SP.fade; const f = Math.max(0, Math.min(1, SP.fade));
        L.ch.visible = f > .02; L.ch.traverse((o) => { if (!o.isMesh || !o.material) return; const m = o.material; o.castShadow = f > .5;
          if (m.alphaTest > 0) { o.visible = f > .5; return; }          /* cut-out hair cards cannot fade; they switch */
          const tr = f < .999; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.opacity = f; }); }
      if (L.armsIK) { L.reachW += ((L.moving ? 0 : 1) - L.reachW) * Math.min(1, dt * 4); if (L.reachW > .02) reach(L, L.reachW); }
      if (L.tablet) { L.ch.updateMatrixWorld(true); L.handL.getWorldPosition(hp); L.grp.worldToLocal(hp); L.tablet.position.set(hp.x + .02, hp.y + .06, hp.z + .1); L.tablet.rotation.set(.7, L.yaw, 0); }
      if (L.steth && L.neck) { L.ch.updateMatrixWorld(true); L.neck.getWorldPosition(hp); L.grp.worldToLocal(hp); L.steth.position.copy(hp); L.steth.rotation.y = L.yaw; }
      if (L.heldL) { L.ch.updateMatrixWorld(true); L.handL.getWorldPosition(hp); L.P.body.worldToLocal(hp); L.heldL.position.copy(hp); L.heldL.position.y += .03; }
      if (L.handBone) {
        /* put the device in the right hand and aim its beam ahead and slightly down, with a small sweep */
        L.ch.updateMatrixWorld(true); L.handBone.getWorldPosition(hp);
        fwd.set(0, 0, 1).applyQuaternion(L.grp.getWorldQuaternion(q));
        if (L.P.aimAt) aim.copy(L.P.aimAt).sub(hp).normalize(); else { aim.copy(fwd); aim.y += -.45 + Math.sin(L.t * 1.3) * .1; aim.normalize(); }
        const arm = L.P.armR, body = L.P.body;
        body.worldToLocal(hp); arm.g.position.copy(hp);
        body.getWorldQuaternion(q).invert(); aim.applyQuaternion(q);
        arm.g.quaternion.setFromUnitVectors(down, aim);
      }
    }
  };
}
