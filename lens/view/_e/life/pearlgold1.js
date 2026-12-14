// Pearl Gold (Nortec Minerals, TSXV: NVT) life layer, 14-12-2026: the model brought up to the V5 film.
// One switch only: life1's Sunset switch set in listing.json scene.life as a desert night ("Night"), the Perestroika pattern (perestroika1.js), no snow.
//   - glow rule (Adam 07-12-2026): by day only the graded results glow; depth rings, rim, wall, old workings and camp lanterns dimmed for good.
//     At night a small lift everywhere, a strong glow on the high grade results, YU-21-02 and YU-22-11, and the camp lanterns (the film's 1870 camps at night),
//     each throwing a soft warm pool of light on the ground (material lamp_pool), so the camps read from the usual viewing distance.
//   - the 42 Pearl zone soil samples (model_info.json "soil", Nortec's own data): small lights, brighter where there is more gold (log scale, the film's
//     pearlzone_life.py). With the Pearl zone card open they light one metal at a time, as in the film: gold, arsenic, bismuth, tellurium, then all four
//     together (the As, Bi, Te, Au signature), each on a log scale from the zone's lowest to highest value; the label names the metal shown.
//   - the gold field (part "goldfield") is an ILLUSTRATION of an undrilled target, not a resource: it is drawn only while its own card is open, whose
//     label and words say so, and fades away the moment another card is chosen or the card is closed.
// It moves in the web viewer only. The AR file has none of these pieces.
let THREE;

export async function init(X) {
  THREE = X.THREE;
  const v = new URL(import.meta.url).searchParams.get('l1');
  const base = await (await import('./life1.js' + (v ? '?v=' + v : ''))).init(X);
  const { model, part, MATS, INFO, SC, NV } = X;
  const CFG = SC.life || {}, NIGHT = CFG.night || {}, reduced = !!NV.reduced;
  const ease = (k) => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k);
  const dusk01 = () => (base.dusk ? base.dusk() : 0);

  // ---------- glow by day and night ----------
  const DIM = Object.assign({ depth50: [0.05, 0.45], depth100: [0.07, 0.5], rim: [0.22, 0.7], wall: [0.6, 1], old_workings: [0.35, 0.85], lantern: [0.3, 1], josie: [0.5, 1] }, NIGHT.dim || {});
  for (const m of MATS) { const d = DIM[m.name]; if (!d) continue; m.userData.e0.multiplyScalar(d[0]); m.emissive.copy(m.userData.e0); m.userData.c0.multiplyScalar(d[1]); m.color.copy(m.userData.c0); m.emissiveIntensity = 1; }
  for (const m of MATS) { if (m.name === 'wall') { m.depthWrite = false; } }
  model.traverse(o => { if (!o.isMesh || !o.material) return; const n = o.material.name; if (n === 'wall') o.renderOrder = 1; if (n === 'glass') o.renderOrder = 2; });
  const HI = NIGHT.highGrade ?? 5, STAR = NIGHT.star || ['h2102', 'h2211'], GOLDC = new THREE.Color('#fdbe29');
  const gradeOf = (m) => { const r = /^grade_([\d.]+)_/.exec(m.name || ''); return r ? +r[1] : null; };
  const night = [];
  for (const m of MATS) { const gr = gradeOf(m), p = m.userData.p;
    if (gr != null) night.push([m, gr >= HI ? (NIGHT.hiBoost ?? 3.4) : (NIGHT.loBoost ?? 0.35), null]);
    else if (m.name === 'hole' && STAR.includes(p)) night.push([m, NIGHT.starBoost ?? 3.0, GOLDC]);
    else if (m.name === 'hole') night.push([m, 0.6, null]);
    else if (m.name === 'lantern') night.push([m, NIGHT.lanternBoost ?? 5.0, null]);
    else if (m.name === 'josie') night.push([m, 1.6, null]);
    else if (m.name === 'trench') night.push([m, 0.8, null]);
    else if (DIM[m.name]) night.push([m, NIGHT.edgeBoost ?? 0.25, null]); }

  // ---------- lantern light on the ground round each camp: night only, added light so the black edges vanish ----------
  // the glTF material only carries the picture: it is drawn with a plain light-only material (no reflections, so the black edge of the disc never shows)
  const poolMesh = [], poolMats = [];
  model.traverse(o => { if (!o.isMesh || !o.material || o.material.name !== 'lamp_pool') return;
    const b = new THREE.MeshBasicMaterial({ map: o.material.emissiveMap, color: 0x000000, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: true });
    b.name = 'lamp_pool_glow'; o.material = b; o.renderOrder = 3; o.visible = false; poolMesh.push(o); poolMats.push(b); });
  function poolTick(k) { const on = k > 0.02; for (const o of poolMesh) o.visible = on; for (const b of poolMats) b.color.setScalar((NIGHT.poolGlow ?? 1.3) * k); }

  // ---------- the soil samples ----------
  const SOIL = INFO.soil || [];
  const soilM = MATS.filter(m => /^soil_\d+$/.test(m.name || '')).map(m => [m, SOIL[+m.name.slice(5)]]).filter(x => x[1]);
  const COL = { au: new THREE.Color(1.0, 0.70, 0.36), as: new THREE.Color(0.36, 0.56, 1.0), bi: new THREE.Color(1.0, 0.42, 0.40), te: new THREE.Color(0.38, 1.0, 0.70), all: new THREE.Color(1.0, 0.88, 0.66) };
  const PH = [['au', 'Gold'], ['as', 'Arsenic'], ['bi', 'Bismuth'], ['te', 'Tellurium'], ['all', 'All four together: the signature']], PHT = NIGHT.metalSecs ?? 3.2;
  const SOILCARD = NIGHT.soilCard || 'pearlzone';
  let soilT = 0; const ca = new THREE.Color(), cb = new THREE.Color();
  function soilTick(dt, sel, k) {
    const on = sel && sel.id === SOILCARD; soilT = on ? soilT + dt : 0;
    let ia = 0, ib = 0, w = 0;
    if (on) { const s = reduced ? Math.floor(soilT / PHT) : soilT / PHT; ia = Math.floor(s) % PH.length; ib = (ia + 1) % PH.length; w = reduced ? 0 : ease(((s % 1) - 0.82) / 0.18);
      if (!sel._tag0) sel._tag0 = sel.tag; sel.tag = 'Soil samples: ' + PH[w > 0.5 ? ib : ia][1]; }
    else if (sel && sel._tag0) { sel.tag = sel._tag0; }
    const lift = 0.45 + 0.75 * k;
    for (const [m, z] of soilM) {
      let c, lv;
      if (on) { const ka = z['k_' + PH[ia][0]], kb = z['k_' + PH[ib][0]];
        lv = (0.12 + 1.0 * Math.pow(ka, 1.2)) * (1 - w) + (0.12 + 1.0 * Math.pow(kb, 1.2)) * w; c = ca.copy(COL[PH[ia][0]]).lerp(cb.copy(COL[PH[ib][0]]), w); lv *= 1.6; }
      else { lv = (0.15 + 0.85 * Math.pow(z.k_au, 1.2)) * lift; c = ca.copy(COL.au); }
      m.userData.e0.copy(c).multiplyScalar(lv); m.emissive.copy(m.userData.e0); m.userData.c0.copy(c).multiplyScalar(0.35 + 0.4 * lv); m.color.copy(m.userData.c0); m.emissiveIntensity = 1;
    }
  }

  // ---------- the gold field: only on its own card ----------
  const GF = part.goldfield, GFC = NIGHT.goldCard || 'goldfield', gfM = [];
  if (GF) { GF.traverse(o => { if (o.isMesh) { o.material.transparent = true; o.material.opacity = 0; o.material.depthWrite = false; gfM.push(o.material); } }); GF.visible = false; }
  let gfO = 0;
  function goldTick(dt, sel) {
    if (!GF) return; const want = sel && sel.id === GFC ? 1 : 0;
    gfO = reduced ? want : gfO + (want - gfO) * Math.min(1, dt * (want ? 1.6 : 6)); if (Math.abs(want - gfO) < 0.004) gfO = want;
    GF.visible = gfO > 0.004; for (const m of gfM) m.opacity = gfO;
  }

  const tc = new THREE.Color(), bloom = X.bloom, B0 = bloom ? bloom.strength : 0, BN = NIGHT.bloom ?? 0.9;
  function tick(dt, state = {}) {
    base.tick(dt, state);
    const k = ease(dusk01()), sel = state.sel;
    for (const [m, b, c] of night) { if (sel && sel.parts && sel.parts.includes(m.userData.p)) continue;
      if (c) { m.emissive.copy(m.userData.e0).lerp(tc.copy(c), k); m.emissiveIntensity = 1 + (b - 1) * k; } else if (k > 0 || m.emissiveIntensity !== 1) m.emissiveIntensity = 1 + b * k; }
    soilTick(dt, sel, k); goldTick(dt, sel); poolTick(k);
    if (bloom) bloom.strength = B0 + (BN - B0) * k;
  }
  return { fx: base.fx, tick, dusk: base.dusk, groundY: base.groundY };
}
