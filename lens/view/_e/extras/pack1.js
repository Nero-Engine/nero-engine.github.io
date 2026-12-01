// Nero Lens extras layer, pack1 (01-12-2026). First made for All Seasons, after John Powers (NAI Black) asked for three things:
// 1. the listing flyer and photos inside the model: photo pins float over the place each photo shows (tap one for the photos), and a
//    "Photos and flyer" sheet holds every photo and a printable one page flyer made from the listing's own published facts;
// 2. satellite views: a wide public domain aerial (USDA NAIP) of the area round the site, top down, with the land for sale in red, places named,
//    a north arrow and a scale; the 3D buildings can be switched back on over it;
// 3. stack and build your own concept: put typical buildings (gas station, restaurant, hotel, retail, office...) on the land, drag them, turn them,
//    add floors or stack one use on another, clear the existing buildings, and see the footprint, share of the land and height against the zoning limit.
//    A concept can be shared as a link. Always labelled as an idea, never a plan or a forecast.
// Loaded only when listing.json has "extras" (tools/lens.py passes it with each file's fingerprinted address). Everything else in the engine is untouched.
let THREE;

export async function init(X) {
  THREE = X.THREE;
  const { model, part, INFO, D, camera, controls, canvas, NV } = X;
  const E = D.extras, A = INFO.anchors || {}, reduced = !!NV.reduced, mobile = !!NV.mobile;
  const hero = D.theme.hero;
  const $ = (id) => document.getElementById(id);
  const el = (tag, props = {}, kids = []) => { const e = Object.assign(document.createElement(tag), props); for (const k of [].concat(kids)) if (k != null) e.append(k); return e; };
  const ws = () => { const v = new THREE.Vector3(); model.getWorldScale(v); return v.x; };
  const M2FT = 3.28084, SQFT = 10.7639, LOT_SQFT = 181475, LIMIT_FT = 45;
  const fmt = (n) => Math.round(n).toLocaleString('en-US');
  let mode = '';   // '' | 'sat' | 'build'
  const T = (a, b) => { try { X.T(a, b); } catch (e) {} };

  // ---------- look ----------
  document.head.append(el('style', { textContent: `
  #xrow { margin-bottom:8px; }
  .xb { flex:1 1 0; min-width:0; display:flex; align-items:center; justify-content:center; gap:7px; border:1px solid rgba(var(--lc),.3); background:rgba(var(--bgc),.66);
    backdrop-filter:blur(12px) saturate(1.3); -webkit-backdrop-filter:blur(12px) saturate(1.3); box-shadow:0 2px 10px rgba(0,0,0,.28); color:var(--ink);
    font:700 13px var(--font), sans-serif; padding:9px 8px; border-radius:12px; white-space:nowrap; cursor:pointer; }
  .xb svg { width:17px; height:17px; flex:0 0 auto; } .xb.hot { border-color:var(--hero); } .xb.on { background:var(--hero); border-color:var(--hero); color:var(--onhero); }
  @media (max-width:380px) { .xb { font-size:12px; gap:5px; padding:9px 5px; } .xb svg { width:15px; height:15px; } }
  body.xmode #bottom, body.xmode #tourbtn, body.xmode #sunbtn, body.xmode #wfbtn, body.xmode #tourhint, body.xmode #hint, body.xmode #reset, body.xmode #qrbox { display:none !important; }
  .xpanel { position:fixed; left:0; right:0; bottom:0; z-index:7; padding:10px 0 calc(env(safe-area-inset-bottom) + 8px); background:linear-gradient(rgba(var(--bgc),0), rgba(var(--bgc),.94) 22%); display:none; }
  .xpanel .in { margin:0 12px; background:var(--panel); border:1px solid rgba(var(--lc),.14); border-radius:14px; padding:11px 12px 10px; backdrop-filter:blur(8px); -webkit-backdrop-filter:blur(8px); }
  @media (min-width:760px) { .xpanel { left:50%; right:auto; width:600px; transform:translateX(-50%); background:none; } }
  .xk { font-size:12px; letter-spacing:.12em; text-transform:uppercase; color:var(--hero); font-weight:800; }
  .xh { margin:2px 0 4px; font-size:19px; font-weight:800; letter-spacing:-.01em; } .xh em { font-style:normal; color:var(--hero); }
  .xp { margin:0 0 6px; font-size:13px; line-height:1.4; color:var(--text); }
  .xs { font-size:12px; line-height:1.35; color:var(--muted); } .xs button { background:none; border:0; padding:3px 0; font:inherit; color:var(--muted); text-decoration:underline; text-underline-offset:2px; cursor:pointer; }
  .xs .t { display:none; } .xs.open .t { display:block; max-height:22vh; overflow:auto; }
  .xtop { display:flex; align-items:flex-start; justify-content:space-between; gap:10px; }
  .xbtn { border:1px solid rgba(var(--lc),.25); background:rgba(var(--lc),.06); color:var(--ink); font:700 13px var(--font), sans-serif; padding:8px 12px; border-radius:20px; white-space:nowrap; cursor:pointer; display:inline-flex; align-items:center; gap:6px; min-height:36px; }
  .xbtn.go { background:var(--hero); border-color:var(--hero); color:var(--onhero); } .xbtn:disabled { opacity:.4; cursor:default; } .xbtn.on { border-color:var(--hero); color:var(--hero); }
  .xbtn .sw { width:30px; height:18px; border-radius:9px; } .xbtn .sw::after { width:12px; height:12px; } .xbtn.on .sw { background:var(--swon); } .xbtn.on .sw::after { left:15px; }
  .xrowb { display:flex; gap:6px; overflow-x:auto; scrollbar-width:none; padding:2px 0 4px; } .xrowb::-webkit-scrollbar { display:none; }
  .xstat { display:flex; flex-wrap:wrap; gap:4px 12px; font-size:12.5px; color:var(--text2); margin:4px 0 8px; } .xstat b { color:var(--ink); font-weight:800; } .xstat .bad b, .xstat .bad { color:#ff8a80; }
  .pal { display:flex; gap:6px; overflow-x:auto; scrollbar-width:none; padding:2px 0 6px; } .pal::-webkit-scrollbar { display:none; }
  .pal button { flex:0 0 auto; display:flex; flex-direction:column; align-items:flex-start; gap:1px; border:1px solid rgba(var(--lc),.22); background:rgba(var(--lc),.05); color:var(--ink); border-radius:11px; padding:7px 10px 6px; font:700 12.5px var(--font), sans-serif; cursor:pointer; }
  .pal button i { display:block; width:22px; height:5px; border-radius:3px; margin-bottom:3px; } .pal button small { font-weight:500; font-size:11.5px; color:var(--muted); }
  .pal button:disabled { opacity:.35; cursor:default; }
  .selbar { display:none; align-items:center; gap:6px; padding:7px 8px; margin:0 0 8px; border-radius:11px; background:rgba(var(--lc),.07); border:1px solid var(--hero); overflow-x:auto; scrollbar-width:none; }
  .selbar::-webkit-scrollbar { display:none; } .selbar.on { display:flex; } .selbar b { font-size:13px; white-space:nowrap; margin-right:4px; } .selbar .xbtn { padding:6px 10px; min-height:32px; font-size:12.5px; }
  .xnote { font-size:11.5px; color:var(--muted); line-height:1.35; margin-top:4px; }
  .xtag { position:fixed; left:0; top:0; pointer-events:none; white-space:nowrap; font-size:12px; font-weight:700; color:#fff; background:rgba(var(--bgc),.82); border:1px solid rgba(255,255,255,.45);
    padding:3px 8px; border-radius:7px; display:none; z-index:3; } .xtag.h { border-color:var(--hero); background:var(--hero); color:var(--onhero); } .xtag.bad { border-color:#ff6b6b; color:#ffd2cf; } .xtag.sel { border-color:var(--hero); }
  #xnorth { position:fixed; right:16px; top:calc(env(safe-area-inset-top) + 116px); width:46px; height:46px; border-radius:50%; background:rgba(var(--bgc),.72); border:1px solid rgba(var(--lc),.3); display:none; z-index:4; }
  #xnorth svg { width:46px; height:46px; } #xscale { position:fixed; left:16px; top:calc(env(safe-area-inset-top) + 124px); display:none; z-index:4; font:700 12px var(--font), sans-serif; color:#fff; text-shadow:0 1px 3px #000; }
  #xscale i { display:block; height:6px; border:2px solid #fff; border-top:0; margin-top:3px; box-shadow:0 1px 3px rgba(0,0,0,.6); }
  .xsheet { position:fixed; inset:0; z-index:12; background:var(--bg); display:none; flex-direction:column; }
  .xsheet .hd { display:flex; align-items:center; gap:10px; padding:calc(env(safe-area-inset-top) + 10px) 14px 8px; border-bottom:1px solid rgba(var(--lc),.1); }
  .xsheet .hd b { flex:1; font-size:15px; } .xsheet .hd .x { width:44px; height:44px; border:0; background:none; color:var(--ink); font-size:28px; line-height:1; cursor:pointer; }
  .xtabs { display:flex; gap:6px; padding:8px 14px; } .xtabs button { border:1px solid rgba(var(--lc),.22); background:none; color:var(--ink); font:700 13.5px var(--font), sans-serif; padding:8px 14px; border-radius:20px; cursor:pointer; }
  .xtabs button.on { background:var(--hero); border-color:var(--hero); color:var(--onhero); }
  .xbody { flex:1; overflow:auto; -webkit-overflow-scrolling:touch; padding:4px 14px calc(env(safe-area-inset-bottom) + 20px); }
  .xgrid { display:grid; grid-template-columns:repeat(auto-fill, minmax(150px, 1fr)); gap:8px; max-width:980px; margin:0 auto; }
  .xgrid button { position:relative; border:0; padding:0; background:#000; border-radius:10px; overflow:hidden; aspect-ratio:4/3; cursor:pointer; }
  .xgrid img { width:100%; height:100%; object-fit:cover; display:block; } .xgrid span { position:absolute; left:0; right:0; bottom:0; padding:14px 8px 6px; font:600 12px var(--font), sans-serif; color:#fff; text-align:left; background:linear-gradient(transparent, rgba(0,0,0,.75)); }
  .xfly { max-width:760px; margin:0 auto; background:#fff; color:#1b1b1b; border-radius:12px; padding:22px 22px 18px; font-family:var(--font), sans-serif; }
  .xfly .top { display:flex; align-items:center; justify-content:space-between; gap:12px; border-bottom:3px solid var(--hero); padding:14px 22px; margin:-22px -22px 0; background:var(--bg); border-radius:12px 12px 0 0; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  @media (max-width:560px) { .xfly .top { margin:-16px -14px 0; padding:12px 14px; } }
  .xfly .top img { height:34px; } .xfly h1 { font-size:22px; line-height:1.15; margin:12px 0 2px; } .xfly .ad { color:#555; font-size:13px; margin:0 0 10px; }
  .xfly .pr { font-size:26px; font-weight:800; color:var(--hero); }
  .xfly .st { display:grid; grid-template-columns:repeat(3, 1fr); gap:8px; margin:12px 0; } .xfly .st div { background:#f4f1ef; border-radius:9px; padding:8px 10px; }
  .xfly .st b { display:block; font-size:20px; color:#111; } .xfly .st span { font-size:12px; color:#555; }
  .xfly .ph { display:grid; grid-template-columns:2fr 1fr 1fr; gap:6px; margin:6px 0 10px; } .xfly .ph img { width:100%; height:120px; object-fit:cover; border-radius:7px; display:block; }
  .xfly h2 { font-size:14px; text-transform:uppercase; letter-spacing:.08em; color:var(--hero); margin:14px 0 4px; } .xfly ul { margin:0; padding-left:18px; font-size:13.5px; line-height:1.5; }
  .xfly .docs { display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-top:6px; } .xfly .docs img { width:100%; border-radius:7px; border:1px solid #ddd; display:block; }
  .xfly .ct { margin-top:14px; padding-top:10px; border-top:1px solid #ddd; font-size:13px; font-weight:700; } .xfly .sr { font-size:11.5px; color:#666; margin-top:6px; line-height:1.4; }
  .xfly .acts { display:flex; gap:8px; flex-wrap:wrap; margin-top:12px; } .xfly .acts button { border:0; border-radius:10px; background:var(--hero); color:var(--onhero); font:800 13.5px var(--font), sans-serif; padding:10px 14px; cursor:pointer; }
  .xfly .acts button.l { background:#eee; color:#222; }
  @media (max-width:560px) { .xfly { padding:16px 14px; } .xfly .st { grid-template-columns:repeat(2, 1fr); } .xfly .ph { grid-template-columns:1fr 1fr; } .xfly .ph img:first-child { grid-column:1 / 3; height:150px; } .xfly .docs { grid-template-columns:1fr; } }
  #xlb { position:fixed; inset:0; z-index:14; background:rgba(0,0,0,.94); display:none; flex-direction:column; align-items:center; justify-content:center; touch-action:pan-y; }
  #xlb img { max-width:100vw; max-height:calc(100dvh - 130px); object-fit:contain; user-select:none; -webkit-user-drag:none; }
  #xlb .cap { color:#fff; font:600 14px var(--font), sans-serif; padding:10px 60px 0; text-align:center; } #xlb .n { color:#bbb; font:500 12px var(--font), sans-serif; padding-top:3px; }
  #xlb .src { color:#999; font:500 11px var(--font), sans-serif; padding:6px 16px 0; text-align:center; }
  #xlb button { position:absolute; border:0; background:rgba(255,255,255,.12); color:#fff; width:48px; height:48px; border-radius:50%; font-size:28px; line-height:1; cursor:pointer; }
  #xlb .x { top:calc(env(safe-area-inset-top) + 12px); right:12px; } #xlb .p { left:10px; top:50%; } #xlb .q { right:10px; top:50%; }
  @media print { body * { visibility:hidden !important; } #xpack, #xpack .xfly, #xpack .xfly * { visibility:visible !important; } #xpack { position:absolute; inset:0; display:block !important; background:#fff; }
    #xpack .hd, #xpack .xtabs, #xpack .xgrid, .xfly .acts { display:none !important; } .xfly { max-width:none; border-radius:0; } html, body { overflow:visible !important; height:auto !important; } }
  ` }));

  // ---------- the three buttons, in a row above the existing ones ----------
  const ICON = {
    pics: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-8 8"/></svg>',
    sat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 9l5-5 4 4-5 5zM11 16l5-5 4 4-5 5zM10.5 10.5l3 3"/><path d="M3 21a6 6 0 0 0 6-6"/></svg>',
    build: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M3 21h18M5 21V10l5-3v14M10 21V4l9 4v13M14 10h2M14 14h2M14 18h2"/></svg>' };
  const bottom = $('bottom'), row0 = bottom.querySelector('.row');
  const xrow = el('div', { className: 'row', id: 'xrow' });
  const bPics = el('button', { className: 'xb', type: 'button', innerHTML: ICON.pics + '<span>Photos &amp; flyer</span>' });
  const bSat = el('button', { className: 'xb', type: 'button', innerHTML: ICON.sat + '<span>Satellite</span>' });
  const bBuild = el('button', { className: 'xb hot', type: 'button', innerHTML: ICON.build + '<span>Build a concept</span>' });
  xrow.append(bPics, bSat, bBuild); bottom.insertBefore(xrow, row0);
  const tagBox = $('tags');
  const tagPool = []; let tagN = 0;
  const tagNext = () => tagPool[tagN] || (tagPool[tagN] = tagBox.appendChild(el('div', { className: 'xtag' })));
  const V3 = new THREE.Vector3();
  function tagAt(x, y, z, text, cls) { V3.set(x, y, z); model.localToWorld(V3); V3.project(camera); const t = tagNext(); tagN++;
    if (V3.z > 1) { t.style.display = 'none'; return; } if (t.textContent !== text) t.textContent = text; t.className = 'xtag' + (cls ? ' ' + cls : ''); t.style.display = 'block';
    const hw = t.offsetWidth / 2 + 6, px = Math.min(innerWidth - hw, Math.max(hw, (V3.x * 0.5 + 0.5) * innerWidth)), py = (-V3.y * 0.5 + 0.5) * innerHeight;
    t.style.transform = `translate(${px}px, ${py - 6}px) translate(-50%, -100%)`; }
  const tagsDone = () => { for (let i = tagN; i < tagPool.length; i++) tagPool[i].style.display = 'none'; tagN = 0; };
  const toScreen = (p) => { V3.set(p[0], p[1], p[2]); model.localToWorld(V3); V3.project(camera); return V3.z > 1 ? null : [(V3.x * 0.5 + 0.5) * innerWidth, (-V3.y * 0.5 + 0.5) * innerHeight]; };

  // ---------- ground height (the plate's own ground mesh) ----------
  const groundMeshes = []; (X.BASEP || ['ground']).forEach(n => n !== 'plinth' && part[n] && part[n].traverse(o => { if (o.isMesh) groundMeshes.push(o); }));
  const rc = new THREE.Raycaster(), DOWN = new THREE.Vector3(0, -1, 0);
  function groundY(x, z) { const o = new THREE.Vector3(x, 400, z); model.localToWorld(o); rc.set(o, DOWN); const h = rc.intersectObjects(groundMeshes, false)[0];
    if (!h) return INFO.land ?? 0.5; const p = model.worldToLocal(h.point.clone()); return p.y; }

  // ================= 1. PHOTOS AND FLYER =================
  const PH = E.photos || [];
  const lb = el('div', { id: 'xlb', role: 'dialog', ariaModal: 'true' });
  const lbImg = el('img', { alt: '' }), lbCap = el('div', { className: 'cap' }), lbN = el('div', { className: 'n' }), lbSrc = el('div', { className: 'src', textContent: E.photo_src || '' });
  const lbX = el('button', { className: 'x', type: 'button', ariaLabel: 'Close', textContent: '×' }), lbP = el('button', { className: 'p', type: 'button', ariaLabel: 'Previous photo', textContent: '‹' }), lbQ = el('button', { className: 'q', type: 'button', ariaLabel: 'Next photo', textContent: '›' });
  lb.append(lbImg, lbCap, lbN, lbSrc, lbX, lbP, lbQ); document.body.append(lb);
  let lbList = [], lbI = 0;
  function lbShow(i) { lbI = (i + lbList.length) % lbList.length; const p = lbList[lbI]; lbImg.src = p.u; lbImg.alt = p.cap; lbCap.textContent = p.cap; lbN.textContent = (lbI + 1) + ' of ' + lbList.length;
    lbP.style.display = lbQ.style.display = lbList.length > 1 ? '' : 'none'; }
  function openPhotos(list, i = 0, why = '') { lbList = list; lb.style.display = 'flex'; lbShow(i); T('tap', 'photos ' + why); }
  const lbClose = () => { lb.style.display = 'none'; };
  lbX.onclick = lbClose; lbP.onclick = (e) => { e.stopPropagation(); lbShow(lbI - 1); }; lbQ.onclick = (e) => { e.stopPropagation(); lbShow(lbI + 1); };
  lb.addEventListener('click', (e) => { if (e.target === lb) lbClose(); });
  { let sx = 0; lb.addEventListener('pointerdown', (e) => { sx = e.clientX; }); lb.addEventListener('pointerup', (e) => { const d = e.clientX - sx; if (Math.abs(d) > 50 && e.target === lbImg) lbShow(lbI + (d < 0 ? 1 : -1)); }); }

  // the sheet: every photo, and the flyer
  const F = E.flyer || {};
  const pack = el('div', { className: 'xsheet', id: 'xpack', role: 'dialog', ariaModal: 'true' });
  const pX = el('button', { className: 'x', type: 'button', ariaLabel: 'Close', textContent: '×' });
  pack.append(el('div', { className: 'hd' }, [el('b', { textContent: (D.name || '') + ': the listing pack' }), pX]));
  const tPh = el('button', { type: 'button', textContent: 'Photos (' + PH.length + ')' }), tFl = el('button', { type: 'button', textContent: 'Flyer' });
  pack.append(el('div', { className: 'xtabs' }, [tFl, tPh]));
  const body = el('div', { className: 'xbody' }); pack.append(body); document.body.append(pack);
  const grid = el('div', { className: 'xgrid' });
  PH.forEach((p, i) => { const b = el('button', { type: 'button', ariaLabel: p.cap }, [el('img', { src: p.u, alt: '', loading: 'lazy' }), el('span', { textContent: p.cap })]); b.onclick = () => openPhotos(PH, i, 'grid'); grid.append(b); });
  const gridWrap = el('div', {}, [grid, el('p', { className: 'xs', style: 'max-width:980px;margin:10px auto 0', textContent: (E.photo_src || '') + ' Captions are ours.' })]);
  const logo = document.querySelector('#top img');
  const fly = el('div', { className: 'xfly' });
  { const top = el('div', { className: 'top' }, [logo ? el('img', { src: logo.src, alt: D.name }) : null, el('div', { className: 'pr', textContent: F.price || '' })]);
    fly.append(top, el('h1', { textContent: F.title || D.name }), el('p', { className: 'ad', textContent: F.addr || '' }));
    const st = el('div', { className: 'st' }); (F.stats || []).forEach(([a, b]) => st.append(el('div', {}, [el('b', { textContent: a }), el('span', { textContent: b })]))); fly.append(st);
    const pick = ['p04', 'p01', 'p11', 'p08', 'p10'].map(k => PH.find(p => p.f.includes(k))).filter(Boolean).slice(0, 3);
    const ph = el('div', { className: 'ph' }); pick.forEach(p => { const im = el('img', { src: p.u, alt: p.cap }); im.style.cursor = 'pointer'; im.onclick = () => openPhotos(PH, PH.indexOf(p), 'flyer'); ph.append(im); }); fly.append(ph);
    for (const [h, items] of F.sections || []) { fly.append(el('h2', { textContent: h })); const ul = el('ul'); items.forEach(t => ul.append(el('li', { textContent: t }))); fly.append(ul); }
    const docs = (F.docs || []).map(f => PH.find(p => p.f === f)).filter(Boolean);
    if (docs.length) { fly.append(el('h2', { textContent: 'Site plan and boundary' })); const d = el('div', { className: 'docs' }); docs.forEach(p => { const im = el('img', { src: p.u, alt: p.cap }); im.style.cursor = 'zoom-in'; im.onclick = () => openPhotos(docs, docs.indexOf(p), 'docs'); d.append(im); }); fly.append(d); }
    fly.append(el('div', { className: 'ct', textContent: F.contact || '' }), el('div', { className: 'sr', textContent: (F.src || '') + ' ' + (document.querySelector('#legal') ? 'Illustrative model made from public data. Not to scale, not a survey.' : '') }));
    const pr = el('button', { type: 'button', textContent: 'Print or save as PDF' }), ask = el('button', { className: 'l', type: 'button', textContent: 'Ask for the full flyer' });
    pr.onclick = () => { T('tap', 'flyer print'); window.print(); }; ask.onclick = () => { closePack(); T('tap', 'flyer ask'); const a = $('askbtn'); if (a) { a.click(); const m = $('qm'); if (m && !m.value) m.value = 'Please send me the full flyer with the list of permitted uses.'; } };
    fly.append(el('div', { className: 'acts' }, [pr, ask])); }
  function packTab(w) { tPh.classList.toggle('on', w === 'ph'); tFl.classList.toggle('on', w === 'fl'); body.textContent = ''; body.append(w === 'ph' ? gridWrap : fly); body.scrollTop = 0; }
  tPh.onclick = () => packTab('ph'); tFl.onclick = () => { packTab('fl'); T('tap', 'flyer'); };
  function openPack(w = 'fl') { X.stopTour(); pack.style.display = 'flex'; packTab(w); T('tap', 'pack'); }
  function closePack() { pack.style.display = 'none'; }
  pX.onclick = closePack; bPics.onclick = () => openPack('fl');
  addEventListener('keydown', (e) => { if (lb.style.display === 'flex') { if (e.key === 'Escape') lbClose(); else if (e.key === 'ArrowLeft') lbShow(lbI - 1); else if (e.key === 'ArrowRight') lbShow(lbI + 1); else return; e.stopPropagation(); e.preventDefault(); }
    else if (pack.style.display === 'flex' && e.key === 'Escape') { closePack(); e.stopPropagation(); } }, { capture: true });

  // photo pins: one framed photo floating over each place, with how many photos it holds; tap it for those photos
  const pinG = new THREE.Group(); pinG.name = 'x_pins'; model.add(pinG); const PINS = [];
  const groups = {}; PH.forEach(p => { if (p.at && p.at !== 'doc' && A[p.at]) (groups[p.at] = groups[p.at] || []).push(p); });
  const loadImg = (u) => new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = u; });
  for (const [at, list] of Object.entries(groups)) {
    const a = A[at], top = Array.isArray(a) ? a : (a.top || a.ctr), im = await loadImg(list[0].u);
    const cv = document.createElement('canvas'), W = 256, H = 214; cv.width = W; cv.height = H; const g = cv.getContext('2d');
    const r = (x, y, w, h, rr) => { g.beginPath(); g.moveTo(x + rr, y); g.arcTo(x + w, y, x + w, y + h, rr); g.arcTo(x + w, y + h, x, y + h, rr); g.arcTo(x, y + h, x, y, rr); g.arcTo(x, y, x + w, y, rr); g.closePath(); };
    g.fillStyle = '#ffffff'; r(6, 6, W - 12, 168, 16); g.fill(); g.beginPath(); g.moveTo(W / 2 - 16, 172); g.lineTo(W / 2 + 16, 172); g.lineTo(W / 2, 200); g.closePath(); g.fill();
    if (im) { g.save(); r(16, 16, W - 32, 148, 10); g.clip(); const s = Math.max((W - 32) / im.width, 148 / im.height), w = im.width * s, h = im.height * s; g.drawImage(im, 16 + (W - 32 - w) / 2, 16 + (148 - h) / 2, w, h); g.restore(); }
    if (list.length > 1) { g.fillStyle = hero; g.beginPath(); g.arc(W - 30, 30, 22, 0, Math.PI * 2); g.fill(); g.fillStyle = '#fff'; g.font = '800 26px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(list.length), W - 30, 31); }
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, sizeAttenuation: false, depthTest: false, depthWrite: false, transparent: true, toneMapped: false }));
    sp.center.set(0.5, 0.06); sp.renderOrder = 30; sp.position.set(top[0], top[1] + 3, top[2]); pinG.add(sp); PINS.push({ sp, list, at, pos: [top[0], top[1] + 3, top[2]] });
  }
  const PIN_PX = mobile ? 62 : 74;
  function sizePins() { const f = 1 / (ws() * 1.3737 * innerHeight); PINS.forEach(p => p.sp.scale.set(PIN_PX * f * 256 / 214, PIN_PX * f, 1)); }
  function pinUnder(x, y) { if (!pinG.visible) return null; let best = null, bd = PIN_PX * 0.75;
    for (const p of PINS) { const s = toScreen(p.pos); if (!s) continue; const d = Math.hypot(x - s[0], y - (s[1] - PIN_PX * 0.55)); if (d < bd) { bd = d; best = p; } } return best; }

  // ================= 2. SATELLITE =================
  const WD = E.wide, sat = { on: false, bld: false }; let maxD0 = controls.maxDistance;
  let disc = null;
  if (WD) { const tex = await new Promise((ok) => new THREE.TextureLoader().load(WD.u, ok, undefined, () => ok(null)));
    if (tex) { tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = renderMax(); const half = WD.half;
      const ac = document.createElement('canvas'); ac.width = ac.height = 256; const ag = ac.getContext('2d'), gr = ag.createRadialGradient(128, 128, 0, 128, 128, 128);
      gr.addColorStop(0, '#fff'); gr.addColorStop(0.9, '#fff'); gr.addColorStop(1, '#000'); ag.fillStyle = gr; ag.fillRect(0, 0, 256, 256);
      const geo = new THREE.PlaneGeometry(half * 2, half * 2).rotateX(-Math.PI / 2);
      disc = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, alphaMap: new THREE.CanvasTexture(ac), transparent: true, toneMapped: false }));
      disc.position.y = (INFO.land ?? 0.5); disc.visible = false; disc.name = 'x_wide'; disc.renderOrder = -1; model.add(disc); } }
  function renderMax() { try { return X.renderer.capabilities.getMaxAnisotropy(); } catch (e) { return 4; } }
  const north = el('div', { id: 'xnorth', innerHTML: '<svg viewBox="0 0 46 46" aria-hidden="true"><g id="xnr"><path d="M23 6l6 17h-12z" fill="' + hero + '"/><path d="M23 40l6-17h-12z" fill="#fff" opacity=".85"/><text x="23" y="16" font-size="0" fill="#fff">N</text></g></svg><span style="position:absolute;left:0;right:0;top:-17px;text-align:center;font:800 12px sans-serif;color:#fff;text-shadow:0 1px 3px #000">N</span>' });
  const scaleEl = el('div', { id: 'xscale' }, [el('span'), el('i')]); document.body.append(north, scaleEl);
  const KEEP_SAT = new Set(['border', 'borderGlow', 'x_wide', 'x_pins']);
  const satPanel = el('div', { className: 'xpanel', id: 'xsat' }); const satIn = el('div', { className: 'in' }); satPanel.append(satIn); document.body.append(satPanel);
  const sBld = el('button', { className: 'xbtn', type: 'button', innerHTML: '<span>3D buildings</span><span class="sw"></span>' }), sBack = el('button', { className: 'xbtn go', type: 'button', textContent: 'Back to 3D' });
  const sSrc = el('div', { className: 'xs' }), sSrcB = el('button', { type: 'button', textContent: 'Source' }); sSrc.append(sSrcB, el('span', { className: 't', textContent: WD ? WD.src : '' }));
  sSrcB.onclick = () => { const o = sSrc.classList.toggle('open'); sSrcB.textContent = o ? 'Hide source' : 'Source'; };
  satIn.append(el('div', { className: 'xtop' }, [el('div', {}, [el('div', { className: 'xk', textContent: 'Satellite · aerial photo' }), el('div', { className: 'xh', innerHTML: '<em>' + ((WD ? WD.half * 2 / 1000 : 3.2).toFixed(1)) + ' km</em> round the land, from above' })]), sBack]),
    el('p', { className: 'xp', textContent: 'The land for sale is the red line in the middle, on US Highway 2. Spin, pinch or scroll to look closer, and tap a photo to see that spot.' }),
    el('div', { className: 'xrowb' }, [sBld]), sSrc);
  const satHidden = [];
  function satApply() { satHidden.length = 0; model.children.forEach(c => { const keep = KEEP_SAT.has(c.name) || (sat.bld && !X.BASEP.includes(c.name)) || c.name === 'x_concept'; if (!keep && c.visible) { c.visible = false; satHidden.push(c); } }); }
  function setSat(on) { if (on === sat.on || !disc) return; if (on && mode === 'build') setBuild(false);
    sat.on = on; bSat.classList.toggle('on', on); mode = on ? 'sat' : '';
    if (on) { T('tap', 'satellite'); X.stopTour(); X.stopSpin(); X.choose(null); X.hideCard(); document.body.classList.add('xmode'); satPanel.style.display = 'block'; disc.visible = true; satApply();
      maxD0 = controls.maxDistance; controls.maxDistance = Math.max(controls.maxDistance, WD.half * 2.6 * ws()); X.goView({ at: [0, 0, 0], dist: WD.half * 1.7, el: 1.5, az: 0 }, reduced ? 0 : 1.6); north.style.display = scaleEl.style.display = 'block'; }
    else { satRestore(); disc.visible = false; controls.maxDistance = maxD0; satPanel.style.display = 'none'; document.body.classList.remove('xmode'); north.style.display = scaleEl.style.display = 'none'; X.choose(null); } }
  function satRestore() { model.children.forEach(c => { if (satHidden.includes(c)) c.visible = true; }); satHidden.length = 0; }
  sBld.onclick = () => { sat.bld = !sat.bld; sBld.classList.toggle('on', sat.bld); satRestore(); satApply(); T('tap', 'satellite buildings ' + (sat.bld ? 'on' : 'off')); };
  sBack.onclick = () => setSat(false); bSat.onclick = () => setSat(!sat.on);
  const nr = north.querySelector('#xnr');
  function tickSat() { if (!sat.on) return;
    // keep hidden things hidden (the life layer turns some back on each frame)
    satHidden.forEach(c => { c.visible = false; }); if (!sat.bld && part.lotcars) part.lotcars.visible = false;
    const a = toScreen([0, 0, 0]), b = toScreen([0, 0, -200]); if (a && b) nr.setAttribute('transform', `rotate(${Math.atan2(b[0] - a[0], -(b[1] - a[1])) * 180 / Math.PI} 23 23)`);
    // scale bar: how many pixels 200 m is at the middle of the view, across the screen
    const t = model.worldToLocal(controls.target.clone()), right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0).normalize();
    const tw = model.localToWorld(t.clone()), t2 = model.worldToLocal(tw.clone().add(right.multiplyScalar(0.1)));
    const pa = toScreen([t.x, t.y, t.z]), pb = toScreen([t2.x, t2.y, t2.z]);
    if (pa && pb) { const mPer = Math.hypot(t2.x - t.x, t2.z - t.z) / Math.max(1, Math.hypot(pb[0] - pa[0], pb[1] - pa[1]));
      const want = 110 * mPer, nice = [10, 20, 50, 100, 200, 250, 500, 1000, 2000].reduce((p, c) => Math.abs(c - want) < Math.abs(p - want) ? c : p);
      scaleEl.firstChild.textContent = (nice >= 1000 ? nice / 1000 + ' km' : nice + ' m') + ' · ' + (nice * M2FT >= 1500 ? (nice * M2FT / 5280).toFixed(nice >= 1000 ? 1 : 2) + ' mi' : fmt(nice * M2FT) + ' ft'); scaleEl.lastChild.style.width = (nice / mPer) + 'px'; }
    for (const L of (WD.labels || [])) tagAt(L.at[0], (INFO.land ?? 0.5) + 6, L.at[1], L.t, L.hero ? 'h' : ''); }

  // ================= 3. BUILD YOUR OWN CONCEPT =================
  // typical sizes in metres (footprint w x d, height h or floor height fh); an idea of scale only, not a design
  const TY = {
    gas:        { n: 'Gas station',          w: 34, d: 28, h: 5.5, c: '#d8483b', k: 'gas',     gfa: 180, top: false },
    coffee:     { n: 'Drive-thru coffee',    w: 10, d: 7,  h: 5,   c: '#6e4a33', k: 'box',     top: false },
    fastfood:   { n: 'Fast food',            w: 22, d: 15, h: 6.5, c: '#e3a72a', k: 'box',     top: false },
    restaurant: { n: 'Restaurant',           w: 26, d: 18, h: 7,   c: '#9c3b36', k: 'pitched', top: false },
    retail:     { n: 'Retail',               w: 56, d: 18, h: 6.5, c: '#d6cdbb', k: 'retail',  top: true },
    office:     { n: 'Office',               w: 32, d: 20, fh: 4,  c: '#86a2bc', k: 'floors',  top: true, f: 2 },
    hotel:      { n: 'Hotel',                w: 52, d: 17, fh: 3.3, c: '#ebe2d2', k: 'floors', top: true, f: 3 },
    apartments: { n: 'Apartments',           w: 42, d: 18, fh: 3.1, c: '#cdb99b', k: 'floors', top: true, f: 3 },
    auto:       { n: 'Automotive center',    w: 30, d: 20, h: 7,   c: '#9aa3ad', k: 'bays',    top: false },
    carwash:    { n: 'Car wash',             w: 32, d: 9,  h: 5,   c: '#3b8bd0', k: 'box',     top: false },
    storage:    { n: 'Self storage',         w: 46, d: 10, h: 3.5, c: '#e8843a', k: 'storage', top: false },
    ev:         { n: 'EV charging',          w: 20, d: 10, h: 4.5, c: '#38b36a', k: 'canopy',  gfa: 0, top: false },
    rv:         { n: 'RV pads, row of 5',    w: 48, d: 18, h: 0.3, c: '#8d8f91', k: 'pads',    gfa: 0, top: false },
  };
  const ORDER = ['gas', 'restaurant', 'fastfood', 'coffee', 'hotel', 'retail', 'office', 'apartments', 'auto', 'carwash', 'storage', 'ev', 'rv'];
  const STACKS = new Set(['retail', 'office', 'hotel', 'apartments', 'restaurant', 'fastfood']);   // can carry another use on top
  const heightOf = (it) => { const t = TY[it.t]; return t.fh ? it.f * t.fh + 0.9 : t.h; };
  const gfaOf = (it) => { const t = TY[it.t]; return t.gfa != null ? t.gfa : t.w * t.d * (t.fh ? it.f : 1); };

  // window and door pictures, drawn once per type
  const texCache = {};
  function faceTex(t, faceW, floors, front) { const key = t.k + faceW + floors + front + t.c; if (texCache[key]) return texCache[key];
    const cv = document.createElement('canvas'), pxm = 12, W = Math.max(64, Math.min(1024, Math.round(faceW * pxm))), fl = Math.max(1, floors), hM = t.fh ? fl * t.fh + 0.9 : t.h, H = Math.max(32, Math.round(hM * pxm));
    cv.width = W; cv.height = H; const g = cv.getContext('2d'); g.fillStyle = t.c; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, 0, W, Math.max(3, 0.6 * pxm));   // parapet shadow
    const glass = '#263544', lit = '#3a5570';
    if (t.k === 'floors') { for (let f = 0; f < fl; f++) { const y0 = H - (f + 1) * t.fh * pxm; for (let x = 0.8 * pxm; x < W - 1.6 * pxm; x += 2.6 * pxm) { g.fillStyle = (x + f) % 3 < 1 ? lit : glass; g.fillRect(x, y0 + 0.9 * pxm, 1.7 * pxm, 1.7 * pxm); } }
      if (front) { g.fillStyle = glass; g.fillRect(W / 2 - 2.5 * pxm, H - 2.8 * pxm, 5 * pxm, 2.8 * pxm); } }
    else if (t.k === 'retail' && front) { g.fillStyle = glass; for (let x = 1.2 * pxm; x < W - 3 * pxm; x += 9 * pxm) g.fillRect(x, H - 3.4 * pxm, 6.8 * pxm, 3.4 * pxm); g.fillStyle = '#7a1f1a'; g.fillRect(0, H - 4.4 * pxm, W, 0.7 * pxm); }
    else if (t.k === 'bays' && front) { for (let x = 1.5 * pxm; x < W - 4 * pxm; x += 6 * pxm) { g.fillStyle = '#d9dde1'; g.fillRect(x, H - 4.4 * pxm, 4.4 * pxm, 4.4 * pxm); g.fillStyle = 'rgba(0,0,0,.12)'; for (let y = H - 4.4 * pxm; y < H; y += 0.5 * pxm) g.fillRect(x, y, 4.4 * pxm, 1); } }
    else if (t.k === 'storage') { for (let x = 0.6 * pxm; x < W - 2.6 * pxm; x += 3.2 * pxm) { g.fillStyle = '#f4f1ea'; g.fillRect(x, H - 2.7 * pxm, 2.6 * pxm, 2.5 * pxm); g.fillStyle = 'rgba(0,0,0,.1)'; for (let y = H - 2.7 * pxm; y < H; y += 0.4 * pxm) g.fillRect(x, y, 2.6 * pxm, 1); } }
    else if (t.k !== 'pads') { const n = Math.max(1, Math.floor(faceW / 6)); for (let i = 0; i < n; i++) { g.fillStyle = glass; g.fillRect((i + 0.25) * W / n, H - 3.4 * pxm, W / n * 0.5, 2.2 * pxm); }
      if (front) { g.fillStyle = '#1d2a35'; g.fillRect(W / 2 - 1.3 * pxm, H - 2.6 * pxm, 2.6 * pxm, 2.6 * pxm); } }
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return (texCache[key] = tx); }
  const MAT = {}; const mat = (c, o = {}) => { const k = c + JSON.stringify(o); return MAT[k] || (MAT[k] = new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.85, metalness: 0.02 }, o))); };
  const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y + h / 2, z); b.castShadow = true; b.receiveShadow = true; return b; };
  function bodyBox(t, w, h, d, floors) { const roof = mat('#55595e'), side = new THREE.MeshStandardMaterial({ map: faceTex(t, d, floors, false), roughness: 0.85 }), front = new THREE.MeshStandardMaterial({ map: faceTex(t, w, floors, true), roughness: 0.85 }),
      back = new THREE.MeshStandardMaterial({ map: faceTex(t, w, floors, false), roughness: 0.85 });
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, roof, roof, front, back]); b.position.y = h / 2; b.castShadow = b.receiveShadow = true; return b; }
  const signCache = {};
  function signPlane(txt, w, h, bg, x, y, z) { const key = txt + bg + w + h; let m = signCache[key];
    if (!m) { const cv = document.createElement('canvas'), W = 512, H = Math.max(48, Math.round(512 * h / w)); cv.width = W; cv.height = H; const g = cv.getContext('2d');
      g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = '#ffffff'; let fs = Math.round(H * 0.62); g.font = `800 ${fs}px ${D.font || 'sans-serif'}, sans-serif`;
      while (g.measureText(txt).width > W * 0.9 && fs > 10) { fs -= 2; g.font = `800 ${fs}px ${D.font || 'sans-serif'}, sans-serif`; }
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W / 2, H / 2 + 2); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
      m = signCache[key] = new THREE.MeshBasicMaterial({ map: tx, toneMapped: true, color: new THREE.Color(0.86, 0.86, 0.86) }); }
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(x, y, z); return p; }
  function makeMesh(it) { const t = TY[it.t], g = new THREE.Group(), w = t.w, d = t.d;
    if (t.k === 'gas') { const cy = 5.5, cw = 24, cd = 14, cz = -d / 2 + cd / 2 + 1;
      g.add(box(cw, 1.1, cd, mat('#c9c9c3'), 0, cy - 1.1, cz)); g.add(box(cw + 0.2, 0.45, cd + 0.2, mat(t.c), 0, cy - 0.7, cz)); g.add(signPlane('FUEL', 7, 1.2, t.c, 0, cy - 0.55, cz + cd / 2 + 0.16));
      g.add(box(0.5, 7, 0.5, mat('#8e9196'), -w / 2 + 2, 0, -d / 2 + 1.5)); g.add(signPlane('GAS', 3.2, 2.6, t.c, -w / 2 + 2, 7.2, -d / 2 + 1.82));
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(box(0.6, cy - 1.1, 0.6, mat('#b8b8b2'), sx * cw * 0.32, 0, cz + sz * cd * 0.28));
      for (const px of [-7, 0, 7]) g.add(box(1.2, 1.7, 3.2, mat('#c4c4be'), px, 0, cz));
      g.add(bodyBox({ ...t, c: '#cfc8bb', k: 'box' }, 18, 4.8, 10, 1).translateZ(d / 2 - 5.5)); g.add(signPlane('MARKET', 8, 1.1, t.c, 0, 3.9, d / 2 - 0.45)); }
    else if (t.k === 'canopy') { g.add(box(w, 0.7, d, mat('#c6cbc6'), 0, t.h - 0.7, 0)); g.add(box(w + 0.1, 0.3, d + 0.1, mat(t.c), 0, t.h - 0.45, 0)); g.add(signPlane('EV CHARGING', 9, 0.9, t.c, 0, t.h - 0.5, d / 2 + 0.12));
      for (const sx of [-1, 1]) g.add(box(0.5, t.h - 0.7, 0.5, mat('#a9ada9'), sx * w * 0.4, 0, 0)); for (let i = 0; i < 4; i++) g.add(box(0.6, 1.5, 0.4, mat('#2b2f33'), -w * 0.36 + i * w * 0.24, 0, 0)); }
    else if (t.k === 'pads') { for (let i = 0; i < 5; i++) { const x = -w / 2 + w / 10 + i * w / 5; g.add(box(w / 5 - 2, 0.25, d, mat('#a3a19b'), x, 0, 0)); g.add(box(3.2, 3.4, 11, mat(i % 2 ? '#cfccc4' : '#c3bfb3'), x, 0.25, -1)); } }
    else if (t.k === 'pitched') { g.add(bodyBox(t, w, t.h - 2.2, d, 1)); const sh = new THREE.Shape([new THREE.Vector2(-d / 2 - 0.6, 0), new THREE.Vector2(d / 2 + 0.6, 0), new THREE.Vector2(0, 3)]);
      const rg = new THREE.ExtrudeGeometry(sh, { depth: w + 1.2, bevelEnabled: false }); rg.translate(0, 0, -(w + 1.2) / 2); rg.rotateY(Math.PI / 2); const r = new THREE.Mesh(rg, mat('#3b3633')); r.position.y = t.h - 2.2; r.castShadow = true; g.add(r); g.add(signPlane('RESTAURANT', 10, 1.2, '#2b211d', 0, t.h - 3.4, d / 2 + 0.06)); }
    else { const h = heightOf(it); g.add(bodyBox(t, w, h, d, it.f || 1)); g.add(box(w, 0.5, d, mat('#6a6e73'), 0, h - 0.05, 0));
      if (t.k === 'retail') g.add(box(w, 0.35, 2.4, mat('#7a1f1a'), 0, 3.6, d / 2 + 1.2));
      const label = { fastfood: 'BURGERS', coffee: 'COFFEE', retail: 'SHOPS', office: 'OFFICES', hotel: 'HOTEL', apartments: 'APARTMENTS', auto: 'AUTO CENTER', carwash: 'CAR WASH', storage: 'STORAGE' }[it.t];
      if (label && !it.on) g.add(signPlane(label, Math.min(w * 0.55, label.length * 1.15 + 2), t.fh ? 1.3 : 1.1, '#20262c', 0, Math.min(h - 1.2, t.fh ? t.fh - 0.9 : h - 1.2), d / 2 + 0.06)); }
    g.traverse(o => { if (o.isMesh) o.userData.item = it; }); return g; }

  const concept = new THREE.Group(); concept.name = 'x_concept'; model.add(concept);
  const selG = new THREE.Group(); concept.add(selG); selG.visible = false;
  const selLine = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: new THREE.Color(hero).multiplyScalar(2.2), toneMapped: false, depthTest: false, transparent: true }));
  selLine.renderOrder = 25; selG.add(selLine);
  const ring = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(hero).multiplyScalar(1.6), toneMapped: false, transparent: true, opacity: 0.35, depthWrite: false }));
  ring.renderOrder = 5; selG.add(ring);
  let items = [], sel = null, idN = 1, stackFor = null, clearOn = false, dirty = true;
  const parcel = INFO.parcel || [];
  const inPoly = (x, z) => { let c = false; for (let i = 0, j = parcel.length - 1; i < parcel.length; j = i++) { const [xi, zi] = parcel[i], [xj, zj] = parcel[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
  const corners = (it) => { const t = TY[it.t], c = Math.cos(it.r), s = Math.sin(it.r); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const x = a * t.w / 2, z = b * t.d / 2; return [it.x + x * c + z * s, it.z - x * s + z * c]; }); };
  const inside = (it) => !parcel.length || corners(it).every(([x, z]) => inPoly(x, z));
  const parentOf = (it) => items.find(o => o.id === it.on);
  const baseOf = (it) => { const p = parentOf(it); return p ? baseOf(p) + heightOf(p) : groundY(it.x, it.z); };
  const stackTop = (it) => { let h = baseOf(it) + heightOf(it); for (const k of items.filter(o => o.on === it.id)) h = Math.max(h, stackTop(k)); return h; };
  function place(it) { if (it.on) { const p = parentOf(it); it.x = p.x; it.z = p.z; it.r = p.r; }
    it.g.position.set(it.x, baseOf(it), it.z); it.g.rotation.y = it.r; items.filter(o => o.on === it.id).forEach(place); }
  function rebuild(it) { if (it.g) concept.remove(it.g); it.g = makeMesh(it); concept.add(it.g); place(it); dirty = true; }
  function add(t, x, z, r = 0, f, on = null) { const ty = TY[t]; const it = { id: idN++, t, x, z, r, f: f || ty.f || 1, on }; items.push(it); rebuild(it); return it; }
  function remove(it) { items.filter(o => o.on === it.id).forEach(remove); concept.remove(it.g); items = items.filter(o => o !== it); if (sel === it) select(null); dirty = true; }
  function select(it) { sel = it; selG.visible = !!it; updSel(); dirty = true; }
  function updSel() { selBar.classList.toggle('on', !!sel); if (!sel) return; const t = TY[sel.t];
    selName.textContent = t.n + (t.fh ? ' · ' + sel.f + (sel.f > 1 ? ' floors' : ' floor') : ''); bUp.style.display = bDn.style.display = t.fh ? '' : 'none'; bDn.disabled = sel.f <= 1; bUp.disabled = sel.f >= 8;
    bStack.disabled = !STACKS.has(sel.t); }
  // a new piece goes in the middle of the view, then steps aside until it is clear of the others and on the land
  const overlap = (a, b) => { const ta = TY[a.t], tb = TY[b.t], ra = Math.hypot(ta.w, ta.d) / 2 * 0.8, rb = Math.hypot(tb.w, tb.d) / 2 * 0.8; return Math.hypot(a.x - b.x, a.z - b.z) < ra + rb; };
  function freeSpot(t) { const tgt = model.worldToLocal(controls.target.clone()), probe = { t, x: 0, z: 0, r: 0 }; const cands = [];
    for (let rr = 0; rr <= 120; rr += 8) for (let a = 0; a < (rr ? 16 : 1); a++) cands.push([tgt.x + rr * Math.cos(a / 16 * Math.PI * 2), tgt.z + rr * Math.sin(a / 16 * Math.PI * 2)]);
    for (const [x, z] of cands) { probe.x = x; probe.z = z; if (inside(probe) && !items.some(o => !o.on && overlap(o, probe))) return [x, z]; } return [tgt.x, tgt.z]; }
  function addNew(t) { if (stackFor) { const p = stackFor; stackFor = null; palHead.textContent = 'Tap to add to the land'; const it = add(t, p.x, p.z, p.r, null, p.id); select(it); T('tap', 'concept stack ' + t + ' on ' + p.t); return; }
    const [x, z] = freeSpot(t); const it = add(t, x, z, 0); select(it); T('tap', 'concept add ' + t); }

  // existing buildings off or on (the land as it is, or bare)
  const SITE_PARTS = ['motel', 'office', 'office_roof', 'office_inside', 'homes', 'warehouse', 'rvs', 'cars', 'lotcars', 'sign', 'site', 'parktrees'];
  const SITE_GROUPS = ['allseasons_life'];
  // cleared land: a plain graded surface over the parcel, so the old roofs in the aerial photo do not show through
  let bare = null;
  if (parcel.length > 3) { const sh = new THREE.Shape(parcel.slice(0, -1).map(([x, z]) => new THREE.Vector2(x, -z))); const gg = new THREE.ShapeGeometry(sh); gg.rotateX(-Math.PI / 2);
    const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d'); g.fillStyle = '#a99f8c'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2600; i++) { const v = 140 + Math.random() * 60 | 0; g.fillStyle = `rgba(${v},${v - 8},${v - 22},0.35)`; g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2); }
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
    const uv = gg.attributes.uv, pos = gg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / 24, pos.getZ(i) / 24);
    let top = -1e9; for (let i = 0; i < pos.count; i++) top = Math.max(top, groundY(pos.getX(i), pos.getZ(i))); for (const [x, z] of [[0, 0], [-30, 30], [30, -30], [-30, -30], [30, 30]]) top = Math.max(top, groundY(x, z));
    bare = new THREE.Mesh(gg, new THREE.MeshStandardMaterial({ map: tx, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
    bare.position.y = top + 0.12; bare.receiveShadow = true; bare.visible = false; bare.name = 'x_bare'; model.add(bare); }
  function applyClear() { SITE_PARTS.forEach(n => { if (part[n]) part[n].visible = !clearOn; }); model.children.forEach(c => { if (SITE_GROUPS.includes(c.name)) c.visible = !clearOn; }); if (bare) bare.visible = clearOn && !sat.on; }

  // the panel
  const bp = el('div', { className: 'xpanel', id: 'xbld' }), bin = el('div', { className: 'in' }); bp.append(bin); document.body.append(bp);
  const bDone = el('button', { className: 'xbtn go', type: 'button', textContent: 'Done' });
  const stat = el('div', { className: 'xstat' });
  const selBar = el('div', { className: 'selbar' }), selName = el('b');
  const B = (txt, fn, lab) => { const b = el('button', { className: 'xbtn', type: 'button', textContent: txt }); if (lab) b.ariaLabel = lab; b.onclick = (e) => { e.stopPropagation(); fn(); }; return b; };
  const bTurn = B('⟳ Turn', () => { if (!sel) return; const r = sel.on ? parentOf(sel) : sel; r.r = (r.r + Math.PI / 4) % (Math.PI * 2); place(r); dirty = true; });
  const bUp = B('+ Floor', () => { if (!sel) return; sel.f++; rebuild(sel); updSel(); T('tap', 'concept floor up'); });
  const bDn = B('− Floor', () => { if (!sel || sel.f <= 1) return; sel.f--; rebuild(sel); updSel(); });
  const bStack = B('Stack on top', () => { if (!sel) return; stackFor = sel; palHead.textContent = 'Pick what goes on top of the ' + TY[sel.t].n.toLowerCase(); palFill(); pal.scrollLeft = 0; });
  const bCopy = B('Copy', () => { if (!sel || sel.on) return; const [x, z] = freeSpot(sel.t); const it = add(sel.t, x, z, sel.r, sel.f); select(it); });
  const bDel = B('Remove', () => { if (sel) remove(sel); });
  selBar.append(selName, bTurn, bUp, bDn, bStack, bCopy, bDel);
  const palHead = el('div', { className: 'xs', style: 'margin-bottom:4px', textContent: 'Tap to add to the land, then drag it where you want it' });
  const pal = el('div', { className: 'pal' });
  function palFill() { pal.textContent = ''; for (const k of ORDER) { const t = TY[k]; const sz = Math.round(t.w * t.d * SQFT / 100) * 100;
      const b = el('button', { type: 'button' }, [el('i', { style: 'background:' + t.c }), t.n, el('small', { textContent: (t.k === 'pads' ? '5 pads' : fmt(sz) + ' sq ft') + (t.fh ? ' a floor' : '') })]);
      b.disabled = !!stackFor && TY[k].top === false; b.onclick = () => addNew(k); pal.append(b); } }
  palFill();
  const bClear = el('button', { className: 'xbtn', type: 'button', innerHTML: '<span>Clear the site</span><span class="sw"></span>' });
  bClear.onclick = () => { clearOn = !clearOn; bClear.classList.toggle('on', clearOn); applyClear(); T('tap', 'concept clear ' + clearOn); dirty = true; };
  const PRE = {
    'Highway stop': [['gas', -26, -58, 0], ['coffee', 18, -60, 0], ['fastfood', 30, -30, 0], ['ev', -40, -20, Math.PI / 2], ['retail', 0, 40, 0]],
    'Hotel and restaurant': [['hotel', -20, 10, Math.PI / 2, 3], ['restaurant', 20, -45, 0], ['coffee', -35, -62, 0], ['rv', 22, 55, 0]],
    'Mixed use': [['retail', -2, -55, 0], ['apartments', 0, 0, 0, 2, 0], ['office', 25, 15, 0, 2], ['apartments', -28, 30, Math.PI / 2, 3], ['auto', 30, 60, 0]] };
  const presets = el('div', { className: 'xrowb' }, [bClear, ...Object.keys(PRE).map(n => B(n, () => loadPreset(n), 'Start from the ' + n + ' idea')), B('Start again', () => { items.slice().filter(o => !o.on).forEach(remove); }), B('Share', () => shareConcept())]);
  function loadPreset(n) { items.slice().filter(o => !o.on).forEach(remove); if (!clearOn) bClear.onclick(); const made = []; for (const [t, x, z, r, f, on] of PRE[n]) made.push(add(t, x, z, r, f, on != null ? made[on].id : null)); select(null); T('tap', 'concept preset ' + n); }
  bin.append(el('div', { className: 'xtop' }, [el('div', {}, [el('div', { className: 'xk', textContent: 'Your concept · an idea, not a plan' }), el('div', { className: 'xh', innerHTML: 'Build on the <em>4.17 acres</em>' })]), bDone]),
    stat, selBar, palHead, pal, presets,
    el('div', { className: 'xnote', textContent: 'Typical sizes, not designs. The zoning (C1-A, 45 ft maximum height) is from the listing; uses, sizes and permits are for the buyer to check with the City of Airway Heights.' }));
  function stats() { const ground = items.filter(o => !o.on), fp = ground.reduce((s, o) => s + TY[o.t].w * TY[o.t].d, 0), gfa = items.reduce((s, o) => s + gfaOf(o), 0);
    const tall = Math.max(0, ...ground.map(o => (stackTop(o) - groundY(o.x, o.z)) * M2FT)), out = ground.filter(o => !inside(o)).length;
    stat.innerHTML = ''; if (!items.length) { stat.append(el('span', { textContent: 'Nothing placed yet. Tap a building below, or start from an idea.' })); return; }
    const s = (h, cls) => stat.append(el('span', { className: cls || '', innerHTML: h }));
    s(`<b>${items.length}</b> ${items.length > 1 ? 'buildings' : 'building'}`); s(`<b>${fmt(fp * SQFT)}</b> sq ft on the ground`); s(`<b>${Math.round(fp * SQFT / LOT_SQFT * 100)}%</b> of the land`);
    s(`<b>${fmt(gfa * SQFT)}</b> sq ft of floors`); s(`tallest <b>${Math.round(tall)} ft</b> of ${LIMIT_FT}`, tall > LIMIT_FT + 0.5 ? 'bad' : ''); if (out) s(`<b>${out}</b> over the boundary`, 'bad'); }
  function setBuild(on) { if (on === (mode === 'build')) return; if (on && sat.on) setSat(false);
    mode = on ? 'build' : ''; bBuild.classList.toggle('on', on);
    if (on) { T('tap', 'concept'); X.stopTour(); X.stopSpin(); X.choose(null); X.hideCard(); document.body.classList.add('xmode'); bp.style.display = 'block'; pinG.visible = false;
      X.goView({ at: [0, 0, 8], dist: 290, el: 0.95, az: 0.35 }, reduced ? 0 : 1.3); dirty = true; }
    else { bp.style.display = 'none'; document.body.classList.remove('xmode'); select(null); stackFor = null; palFill(); pinG.visible = true; tagsDone();
      bBuild.querySelector('span').textContent = items.length ? 'Your concept' : 'Build a concept'; } }
  bBuild.onclick = () => setBuild(mode !== 'build'); bDone.onclick = () => setBuild(false);

  // drag a building: pressing on one picks it up (the camera stays still); pressing anywhere else turns the view as before
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(), hitP = new THREE.Vector3();
  let drag = null;
  const pickAt = (x, y) => { const r = canvas.getBoundingClientRect(); ndc.set((x - r.left) / r.width * 2 - 1, -((y - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera);
    const h = ray.intersectObjects(items.map(o => o.g), true)[0]; return h ? h.object.userData.item : null; };
  const groundAt = (x, y, yb) => { const r = canvas.getBoundingClientRect(); ndc.set((x - r.left) / r.width * 2 - 1, -((y - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera);
    const o = model.localToWorld(new THREE.Vector3(0, yb, 0)), n = model.localToWorld(new THREE.Vector3(0, yb + 1, 0)).sub(o).normalize(); plane.setFromNormalAndCoplanarPoint(n, o);
    return ray.ray.intersectPlane(plane, hitP) ? model.worldToLocal(hitP.clone()) : null; };
  let down = null;
  addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY, e.target]; if (e.target !== canvas || !e.isPrimary) return;
    if (mode !== 'build') { const p = pinUnder(e.clientX, e.clientY); if (p) { e.stopPropagation(); e.preventDefault(); down.pin = p; } return; }
    let it = pickAt(e.clientX, e.clientY); if (!it) return; while (it.on) it = parentOf(it);
    const p = groundAt(e.clientX, e.clientY, baseOf(it)); if (!p) return; e.stopPropagation(); e.preventDefault();
    select(pickAt(e.clientX, e.clientY)); drag = { it, dx: it.x - p.x, dz: it.z - p.z, yb: baseOf(it), id: e.pointerId }; X.stopSpin(); }, { capture: true });
  addEventListener('pointermove', (e) => { if (!drag || e.pointerId !== drag.id) return; const p = groundAt(e.clientX, e.clientY, drag.yb); if (!p) return;
    const lim = (INFO.R || 260) * 0.92, nx = p.x + drag.dx, nz = p.z + drag.dz; if (Math.hypot(nx, nz) > lim) return; drag.it.x = nx; drag.it.z = nz; place(drag.it); dirty = true; e.stopPropagation(); }, { capture: true });
  addEventListener('pointerup', (e) => { if (drag && e.pointerId === drag.id) { drag = null; e.stopPropagation(); T('tap', 'concept move'); return; }
    if (down && down.pin) { const p = down.pin; down = null; e.stopPropagation(); e.preventDefault(); openPhotos(p.list, 0, 'pin ' + p.at); return; }
    if (mode === 'build' && down && down[2] === canvas && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 8 && !pickAt(e.clientX, e.clientY)) select(null); down = null; }, { capture: true });

  // share: the concept rides in the link (#c=...), so whoever opens it sees the same buildings
  const enc = () => btoa(JSON.stringify({ v: 1, c: clearOn ? 1 : 0, i: items.map(o => [o.t, Math.round(o.x * 10) / 10, Math.round(o.z * 10) / 10, Math.round(o.r * 1000) / 1000, o.f, o.on ? items.findIndex(p => p.id === o.on) : -1]) }));
  async function shareConcept() { if (!items.length) { X.toast('Add a building first.'); return; } const u = new URL(location.href); u.hash = 'c=' + enc(); T('share', 'concept');
    if (navigator.share && mobile) { try { await navigator.share({ title: 'My concept for ' + D.name, url: u.toString() }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(u.toString()); X.toast('Link to your concept copied.'); } catch (e) { prompt('Copy this link', u.toString()); } }
  function loadFromHash() { const m = /[#&]c=([^&]+)/.exec(location.hash); if (!m) return false;
    try { const o = JSON.parse(atob(decodeURIComponent(m[1]))); const made = [];
      for (const [t, x, z, r, f, on] of o.i || []) { if (!TY[t]) { made.push(null); continue; } const p = on >= 0 ? made[on] : null; made.push(add(t, x, z, r, f, p ? p.id : null)); }
      if (o.c && !clearOn) { clearOn = true; bClear.classList.add('on'); applyClear(); } return true; } catch (e) { console.warn('concept link', e); return false; } }
  if (loadFromHash()) setTimeout(() => setBuild(true), 400);

  // ---------- every frame ----------
  let pinT = 0;
  function tick(dt) {
    sizePins(); pinT += dt;
    const st = X.state(); pinG.visible = mode !== 'build' && !st.growOn && lb.style.display !== 'flex';
    if (clearOn) { applyClear(); }   // the life layer turns the car lot back on each frame
    tickSat();
    if (mode === 'build') {
      if (dirty) { stats(); dirty = false; }
      if (sel) { const t = TY[sel.t], h = heightOf(sel), y0 = baseOf(sel); selLine.scale.set(t.w + 0.8, h + 0.8, t.d + 0.8); selLine.position.set(0, h / 2, 0);
        selG.position.set(sel.x, y0, sel.z); selG.rotation.y = sel.r; ring.scale.set(t.w + 6, 1, t.d + 6); ring.position.y = 0.3; ring.visible = !sel.on;
        ring.material.opacity = reduced ? 0.35 : 0.25 + 0.12 * Math.sin(pinT * 4); }
      for (const o of items) { if (o.on && items.some(p => p.on === o.id)) continue; const top = stackTop(o), t = TY[o.t];
        const ft = Math.round((top - groundY(o.x, o.z)) * M2FT), bad = ft > LIMIT_FT + 0.5 || (!o.on && !inside(o));
        if (o.on || !items.some(p => p.on === o.id)) tagAt(o.x, top + 2, o.z, t.n + ' · ' + ft + ' ft', bad ? 'bad' : (sel && (sel === o) ? 'sel' : '')); }
    }
    tagsDone();
  }
  window.__x = { add, items: () => items, setSat, setBuild, openPack, loadPreset, select };
  return { tick };
}
