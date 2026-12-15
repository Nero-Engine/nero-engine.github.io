// Lex's Landing Marina and RV Park life layer (lexlanding1, 15th December 2026). life1 underneath (the Sunset switch, the backdrop, tap a thing
// to open its card, lamp pools), with this place's own pieces, all from the film:
// - the land for sale: a soft ribbon of light round the two tax lots as the county draws them, always on, stronger at sunset
// - the Patterson Bridge: cars of light cross it both ways all the time (US 101, 7,818 vehicles a day, ODOT 2025), headlights warm white,
//   tail lights red, small by day and bright at sunset; at sunset the seven arches glow and the deck lamps come on (scene.life.duskGlows)
// - the boats rock gently in their slips
// - Room to grow (the film's idea, the seller's own list): a small lodge and cabins, then the restaurant and brewery with its river deck,
//   each GROWS UP OUT OF THE GROUND on a pool of white light that warms; one tag at a time, the film's own words
// - the hidden touch (the film's own): a great blue heron standing on the fish cleaning table, right under the NO FISHING sign. It is in the
//   model itself; no card, tour stop or camera move points at it.
// It moves in the web viewer only. The AR file stays a still model.
let THREE;

export async function init(X) {
  THREE = X.THREE;
  const v = new URL(import.meta.url).searchParams.get('l1');
  const SC = X.SC, INFO = X.INFO;
  const base = await (await import('./life1.js' + (v ? '?v=' + v : ''))).init(X);
  const { model, part, NV } = X;
  const reduced = !!NV.reduced, L = INFO.life || {};
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
  const back = (k) => { if (k <= 0) return 0; if (k >= 1) return 1; const c = 1.2, x = k - 1; return 1 + (c + 1) * x * x * x + c * x * x; };
  const root = new THREE.Group(); root.name = 'lexlanding_life'; model.add(root);
  const dusk = () => (base.dusk ? base.dusk() : 0);
  let clock = 0;

  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const sprite = (col, size, op = 0) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(col), toneMapped: false, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending }));
    s.scale.setScalar(size); s.renderOrder = 7; root.add(s); return s; };

  // ---------- the land for sale: a ribbon of light round the lots ----------
  const ribU = { uK: { value: 1 }, uT: { value: 0 }, uC: { value: new THREE.Vector3(1.0, 0.74, 0.40) } };
  const BP = INFO.border || [];
  if (BP.length > 2) {
    const W2 = 2.6, pos = [], uv = [], idx = [], n = BP.length;
    for (let i = 0; i < n; i++) { const a = BP[(i - 1 + n) % n], b = BP[(i + 1) % n], p = BP[i]; let dx = b[0] - a[0], dz = b[2] - a[2]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
      pos.push(p[0] - dz * W2, p[1] + 0.25, p[2] + dx * W2, p[0] + dz * W2, p[1] + 0.25, p[2] - dx * W2); uv.push(0, i, 1, i); if (i) { const k = (i - 1) * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
    { const k = (n - 1) * 2; idx.push(k, k + 1, 0, k + 1, 1, 0); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    const m = new THREE.ShaderMaterial({ uniforms: ribU, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
      vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform float uK, uT; uniform vec3 uC; varying vec2 vU; void main(){ float d = abs(vU.x - 0.5) * 2.0; float a = exp(-d * d * 5.0) * 0.45 + exp(-d * d * 40.0) * 0.55; float run = 0.85 + 0.15 * sin(vU.y * 0.25 - uT * 2.0); gl_FragColor = vec4(uC * (0.75 + 0.25 * uK), clamp(a * run * (0.55 + 0.25 * uK), 0.0, 1.0)); }' });
    const mesh = new THREE.Mesh(g, m); mesh.renderOrder = 6; mesh.frustumCulled = false; root.add(mesh);
  }

  // ---------- cars of light over the Patterson Bridge and along North Bank Rogue River Road ----------
  const CP = (L.bridgePath || []).map(p => new THREE.Vector3(p[0], p[1], p[2]));
  const cars = [];
  if (CP.length > 2) {
    const S = [0]; for (let i = 1; i < CP.length; i++) S.push(S[i - 1] + CP[i].distanceTo(CP[i - 1])); const LEN = S[S.length - 1];
    const at = (s, out) => { s = ((s % LEN) + LEN) % LEN; let i = 1; while (i < S.length - 1 && S[i] < s) i++; const u = (s - S[i - 1]) / Math.max(1e-6, S[i] - S[i - 1]);
      out.p.copy(CP[i - 1]).lerp(CP[i], u); out.d.copy(CP[i]).sub(CP[i - 1]).normalize(); return out; };
    const N = L.bridgeCars || 9, SPEED = L.bridgeSpeed || 15;
    for (let dir = -1; dir <= 1; dir += 2) for (let k = 0; k < N; k++) {
      const c = { s: LEN * (k + Math.random() * 0.6) / N, dir, v: SPEED * (0.85 + 0.3 * Math.random()), h: [sprite('#fff0d2', 3), sprite('#fff0d2', 3)], t: [sprite('#ff2a12', 2), sprite('#ff2a12', 2)], q: { p: new THREE.Vector3(), d: new THREE.Vector3() } };
      cars.push(c); }
    var tickCars = (dt) => { const dk = dusk(), hop = 0.25 + 0.75 * dk, size = 1 + 0.6 * dk;
      for (const c of cars) { if (!reduced) c.s += c.dir * c.v * dt; at(c.s, c.q); const d = c.q.d.clone().multiplyScalar(c.dir), r = new THREE.Vector3(-d.z, 0, d.x);
        const ctr = c.q.p.clone().addScaledVector(r, 1.9).add(new THREE.Vector3(0, 0.75, 0));
        for (let j = 0; j < 2; j++) { const o = (j ? 0.75 : -0.75);
          c.h[j].position.copy(ctr).addScaledVector(r, o).addScaledVector(d, 2.1); c.t[j].position.copy(ctr).addScaledVector(r, o).addScaledVector(d, -2.1);
          c.h[j].material.opacity = 0.95 * hop; c.t[j].material.opacity = 0.9 * hop; c.h[j].scale.setScalar(3.0 * size); c.t[j].scale.setScalar(2.0 * size); } } };
  }

  // ---------- the boats rock in their slips ----------
  const boats = part.boats, b0 = boats ? boats.position.clone() : null;
  const rock = (t) => { if (!boats || reduced) return; boats.position.y = b0.y + 0.05 * Math.sin(t * 1.3); boats.rotation.z = 0.004 * Math.sin(t * 0.9); };

  // ---------- Room to grow: the seller's own ideas grow up out of the ground ----------
  const GU = (INFO.grow && INFO.grow.units) || [];
  const gparts = Object.keys(part).filter(n => n.startsWith('grow_')); gparts.forEach(n => { part[n].visible = false; });
  const pools = GU.map(u => { const s = sprite('#ffffff', u.pool || 30); s.position.set(u.at[0], u.at[1] + 1.5, u.at[2]); s.visible = false; return s; });
  const warm = GU.map(u => { const s = sprite('#ffc890', (u.pool || 30) * 1.1); s.position.set(u.at[0], u.at[1] + 3, u.at[2]); return s; });
  const TAGS = (SC.life && SC.life.growTags) || [];
  const tagSet = (txt) => { if (txt && X.GROW && X.GROW.tag) X.GROW.tag.text = txt; };
  let growT = 0, wasGrow = false;
  function tickGrow(dt, on) { if (on && !wasGrow) growT = 0; wasGrow = on;
    if (!on) { gparts.forEach(n => { part[n].visible = false; }); pools.forEach(p => { p.visible = false; }); warm.forEach(s => { s.material.opacity = 0; }); return; }
    growT += reduced ? 99 : dt; const t = growT;
    GU.forEach((u, i) => { const pt = part[u.part]; if (!pt) return; const a = t - 0.6 - u.t, k = cl(a / 2.2); pt.visible = k > 0; pt.position.y = -(u.h + 0.5) * (1 - back(k));
      const p = pools[i]; p.visible = a > -0.4 && a < 4.5; p.material.opacity = 0.55 * sm((a + 0.4) / 0.4) * (1 - sm((a - 2.2) / 2.2)); warm[i].material.opacity = (0.22 + 0.2 * dusk()) * sm((a - 2.0) / 1.5); });
    const tg = (INFO.grow && INFO.grow.tagAt) || []; let i = 0; for (let j = 0; j < tg.length; j++) if (t >= tg[j]) i = j; tagSet(TAGS[i]); }

  // ---------- every frame ----------
  function tick(dt, state = {}) { base.tick(dt, state); clock += dt;
    if (tickCars) tickCars(dt); rock(clock); tickGrow(dt, !!state.growOn);
    ribU.uT.value = clock; ribU.uK.value = 1.0 + 0.6 * dusk(); }
  window.__lex = { part, root, cars, look: (vw) => X.goView && X.goView(vw, 0.01) };
  return { fx: base.fx, tick, dusk: base.dusk, groundY: base.groundY };
}
