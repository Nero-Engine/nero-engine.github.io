// Perestroika (Val-d'Or Mining, TSXV: VZZ) life layer, 07-12-2026 (Adam: "a daytime/nighttime switch, which makes it all nice and glowy and wintery").
// It reuses life1's Sunset switch (one button, the same place and look as every other model), set up in listing.json scene.life as a winter night:
// moonlit snow in the film's deep snow blue (#13508e), the glass lid glowing ice blue (scene.life.duskGlows), and on top of that, here:
//   - every gold piece (graded results, holes, pads, the rim, the depth rings) and the moose of light glow brighter as night falls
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

  // ---------- gold glows brighter at night ----------
  // how much brighter each material gets at full night (extra emissive strength); graded results most, the depth rings least so they never drown the holes
  const BOOSTS = Object.assign({ grade: 2.4, hole: 1.6, pads: 1.6, light: 1.8, rim: 0.6, depth50: 0.15, depth100: 0.15 }, NIGHT.boosts || {});
  const boostOf = (m) => /^grade_/.test(m.name || '') ? BOOSTS.grade : BOOSTS[m.name];
  const gold = MATS.filter(m => boostOf(m) != null).map(m => [m, boostOf(m)]);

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
    for (const [m, b] of gold) { if (sel && sel.parts && sel.parts.includes(m.userData.p)) continue; m.emissiveIntensity = 1 + b * k; }
    snow.visible = k > 0.01; sm.opacity = (NIGHT.snowO ?? 0.7) * k;
    if (snow.visible && !reduced) {
      for (let i = 0; i < N; i++) { const j = i * 3; P[j + 1] -= SP[i] * dt; P[j] += Math.sin(t * 0.7 + PH[i]) * 6 * dt; P[j + 2] += Math.cos(t * 0.5 + PH[i]) * 4 * dt;
        if (P[j + 1] < FLOOR) P[j + 1] += TOP - FLOOR; }
      g.attributes.position.needsUpdate = true;
    }
  }
  return { fx: base.fx, tick, dusk: base.dusk, groundY: base.groundY };
}
