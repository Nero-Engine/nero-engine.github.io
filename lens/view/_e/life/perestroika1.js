// Perestroika (Val-d'Or Mining, TSXV: VZZ) life layer, 07-12-2026 (Adam: "a daytime/nighttime switch, which makes it all nice and glowy and wintery").
// It reuses life1's Sunset switch (one button, the same place and look as every other model), set up in listing.json scene.life as a winter night:
// moonlit snow in the film's deep snow blue (#13508e), the glass lid glowing ice blue (scene.life.duskGlows), and on top of that, here:
//   - by day only the graded results glow (outer layers dimmed for good); at night a small lift everywhere, a strong glow only on the high grade results and PE-26-027 and PE-26-044
//   - light snow falls over the property, only at night, and stands still for people who ask for less motion
// No proto_* pieces: this model has no people or cars, so life1 only gives the switch, the light change and the tap helpers.
// It moves in the web viewer only. The AR file stays a still model.
let THREE;

export async function init(X) {
  THREE = X.THREE;
  const v = new URL(import.meta.url).searchParams.get('l1');
  const base = await (await import('./life1.js' + (v ? '?v=' + v : ''))).init(X);
  const { model, MATS, INFO, SC, NV } = X;
  const CFG = SC.life || {}, NIGHT = CFG.night || {}, reduced = !!NV.reduced, R = INFO.R || 2000;
  const ease = (k) => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k);
  const dusk01 = () => (base.dusk ? base.dusk() : 0);

  // ---------- glow (Adam 07-12-2026: "way too intense... the layers around the outside need to either be dimmed really down or not be glowing at all...
  // everything should glow a little bit, and then the important things should glow a lot") ----------
  // By day only the graded results glow. The depth rings, the cut wall, the rim and the pads are dimmed for good (their resting colour is changed, so the
  // engine's own reset keeps them dim). At night everything gets a small lift; only the high grade results and the two featured 2026 holes glow a lot.
  const DIM = Object.assign({ depth50: [0.05, 0.45], depth100: [0.07, 0.5], rim: [0.22, 0.7], pads: [0.25, 0.7], wall: [0.6, 1] }, NIGHT.dim || {});   // [glow kept, colour kept]
  for (const m of MATS) { const d = DIM[m.name]; if (!d) continue; m.userData.e0.multiplyScalar(d[0]); m.emissive.copy(m.userData.e0); m.userData.c0.multiplyScalar(d[1]); m.color.copy(m.userData.c0); m.emissiveIntensity = 1; }
  // the glass lid and the cut wall are both see-through: a fixed drawing order (wall first, lid last) so they never swap and flicker as the camera turns
  for (const m of MATS) { if (m.name === 'wall') { m.depthWrite = false; } }
  model.traverse(o => { if (!o.isMesh || !o.material) return; const n = o.material.name; if (n === 'wall') o.renderOrder = 1; if (n === 'glass') o.renderOrder = 2; });
  const HI = NIGHT.highGrade ?? 5, STAR = NIGHT.star || ['longest', 'best2026'], GOLDC = new THREE.Color('#f5bf4f');
  const gradeOf = (m) => { const r = /^grade_([\d.]+)_/.exec(m.name || ''); return r ? +r[1] : null; };
  // [material, extra strength at full night, colour it glows (null = its own)]
  const night = [];
  for (const m of MATS) { const gr = gradeOf(m), p = m.userData.p;
    if (gr != null) night.push([m, gr >= HI ? (NIGHT.hiBoost ?? 3.6) : (NIGHT.loBoost ?? 0.35), null]);
    else if (m.name === 'hole' && STAR.includes(p)) night.push([m, NIGHT.starBoost ?? 3.2, GOLDC]);
    else if (m.name === 'hole') night.push([m, 0.6, null]);
    else if (m.name === 'light') night.push([m, NIGHT.mooseBoost ?? 0.8, null]);
    else if (DIM[m.name]) night.push([m, NIGHT.edgeBoost ?? 0.25, null]); }
  const tc = new THREE.Color(), bloom = X.bloom, B0 = bloom ? bloom.strength : 0, BN = NIGHT.bloom ?? 1.0;   // the glow gets stronger only at night; only the bright pieces pass its threshold
  // ---------- falling snow ----------
  const N = NIGHT.flakes ?? (Math.min(innerWidth, innerHeight) < 600 ? 900 : 1400), TOP = NIGHT.top ?? 1100, FLOOR = NIGHT.floor ?? -60, RR = R * 1.02;
  const P = new Float32Array(N * 3), SP = new Float32Array(N), PH = new Float32Array(N);
  for (let i = 0; i < N; i++) { const a = Math.random() * Math.PI * 2, r = RR * Math.sqrt(Math.random());
    P[i * 3] = Math.cos(a) * r; P[i * 3 + 1] = FLOOR + Math.random() * (TOP - FLOOR); P[i * 3 + 2] = Math.sin(a) * r; SP[i] = 22 + Math.random() * 26; PH[i] = Math.random() * 6.3; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3));
  const dot = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 32; const x = cv.getContext('2d'), gr = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(235,243,255,0.75)'); gr.addColorStop(1, 'rgba(220,234,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(cv); })();
  const sm = new THREE.PointsMaterial({ map: dot, color: new THREE.Color(NIGHT.snow || '#f2f7ff'), size: NIGHT.size ?? (devicePixelRatio > 1.5 ? 3.2 : 2.4), sizeAttenuation: false,
    transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
  const snow = new THREE.Points(g, sm); snow.name = 'snow'; snow.frustumCulled = false; snow.visible = false; snow.renderOrder = 4; model.add(snow);

  let t = 0;
  function tick(dt, state = {}) {
    base.tick(dt, state);
    t += dt; const k = ease(dusk01()), sel = state.sel;
    // brighter gold at night; a chosen card's own glow is left to the engine
    for (const [m, b, c] of night) { if (sel && sel.parts && sel.parts.includes(m.userData.p)) continue;
      if (c) { m.emissive.copy(m.userData.e0).lerp(tc.copy(c), k); m.emissiveIntensity = 1 + (b - 1) * k; } else if (k > 0 || m.emissiveIntensity !== 1) m.emissiveIntensity = 1 + b * k; }
    if (bloom) bloom.strength = B0 + (BN - B0) * k;
    snow.visible = k > 0.01; sm.opacity = (NIGHT.snowO ?? 0.6) * k;
    if (snow.visible && !reduced) {
      for (let i = 0; i < N; i++) { const j = i * 3; P[j + 1] -= SP[i] * dt; P[j] += Math.sin(t * 0.7 + PH[i]) * 6 * dt; P[j + 2] += Math.cos(t * 0.5 + PH[i]) * 4 * dt;
        if (P[j + 1] < FLOOR) P[j + 1] += TOP - FLOOR; }
      g.attributes.position.needsUpdate = true;
    }
  }
  return { fx: base.fx, tick, dusk: base.dusk, groundY: base.groundY };
}
