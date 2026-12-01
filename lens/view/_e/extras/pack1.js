// Nero Lens extras layer, pack1. First made 01-12-2026 for All Seasons, after John Powers (NAI Black) asked for three things; V2 the same evening
// after Adam's notes ("1 out of 10... make it user friendly, wow").
// 1. Photos: the listing photos float over the place each one shows (tap one for the photos), and a "Photos" sheet holds every photo and a
//    printable one page flyer made from the listing's own published facts.
// 2. Satellite: ONE toggle. The plate grows into a wide public aerial (USDA NAIP, 3.2 km sharp in the middle, 16 km round it) with the land for sale
//    in red, places named, a north arrow and a scale; nothing else on screen changes. Tap again to go back. Google Maps, Street View and
//    Google Earth 3D open from the same spot for anything further out.
// 3. Build: put typical buildings on the land. Each type button is a switch (tap to add, tap again to take it away); every building carries an x to
//    remove it; drag to move; turn, floors, stack, copy; undo; bare land; the zoning height limit as a glass ceiling; typical parking drawn for each
//    building and counted; shadows through a June day; save a picture; share as a link. Always labelled as an idea, never a plan or a forecast.
// Loaded only when listing.json has "extras" (tools/lens.py passes it with each file's fingerprinted address). Everything else in the engine is untouched.
let THREE;

export async function init(X) {
  THREE = X.THREE;
  const { model, part, INFO, D, camera, controls, canvas, NV } = X;
  const E = D.extras, A = INFO.anchors || {}, reduced = !!NV.reduced;
  const mobile = !!NV.mobile || matchMedia('(max-width: 760px)').matches;
  const hero = D.theme.hero;
  const $ = (id) => document.getElementById(id);
  const el = (tag, props = {}, kids = []) => { const e = Object.assign(document.createElement(tag), props); for (const k of [].concat(kids)) if (k != null) e.append(k); return e; };
  const ws = () => { const v = new THREE.Vector3(); model.getWorldScale(v); return v.x; };
  const BC = Object.assign({ acres: '', lot_sqft: 0, limit_ft: 0, zone: '', city: '' }, E.build || {});
  const M2FT = 3.28084, SQFT = 10.7639, LOT_SQFT = BC.lot_sqft, LIMIT_FT = BC.limit_ft;
  const fmt = (n) => Math.round(n).toLocaleString('en-US');
  let mode = '';   // '' | 'build'
  const T = (a, b) => { try { X.T(a, b); } catch (e) {} };

  // ---------- look ----------
  document.head.append(el('style', { textContent: `
  #xrow { margin-bottom:8px; }
  .xb { flex:1 1 0; min-width:0; display:flex; align-items:center; justify-content:center; gap:6px; border:1px solid rgba(var(--lc),.3); background:rgba(var(--bgc),.66);
    backdrop-filter:blur(12px) saturate(1.3); -webkit-backdrop-filter:blur(12px) saturate(1.3); box-shadow:0 2px 10px rgba(0,0,0,.28); color:var(--ink);
    font:700 13.5px var(--font), sans-serif; padding:9px 6px; border-radius:12px; white-space:nowrap; cursor:pointer; }
  .xb svg { width:17px; height:17px; flex:0 0 auto; } .xb.hot { border-color:var(--hero); } .xb.on { background:var(--hero); border-color:var(--hero); color:var(--onhero); }
  body.xmode #bottom, body.xmode #tourbtn, body.xmode #sunbtn, body.xmode #wfbtn, body.xmode #tourhint, body.xmode #hint, body.xmode #reset, body.xmode #qrbox { display:none !important; }
  body.xsat #qrbox { display:none !important; }
  .xpanel { position:fixed; left:0; right:0; bottom:0; z-index:7; padding:8px 0 calc(env(safe-area-inset-bottom) + 6px); display:none; }
  .xpanel .in { margin:0 8px; background:rgba(var(--bgc),.9); border:1px solid rgba(var(--lc),.16); border-radius:16px; padding:9px 10px 8px; backdrop-filter:blur(14px); -webkit-backdrop-filter:blur(14px); box-shadow:0 6px 30px rgba(0,0,0,.35); }
  @media (min-width:760px) { .xpanel { left:50%; right:auto; width:640px; transform:translateX(-50%); } }
  .xhd { display:flex; align-items:center; gap:8px; }
  .xhd .k { font-size:11px; letter-spacing:.12em; text-transform:uppercase; color:var(--hero); font-weight:800; white-space:nowrap; }
  .xstat { flex:1; min-width:0; display:flex; flex-wrap:wrap; gap:0 10px; font-size:12px; line-height:1.45; color:var(--text2); } .xstat b { color:var(--ink); font-weight:800; } .xstat .bad, .xstat .bad b { color:#ff8a80; }
  .xic { flex:0 0 auto; width:38px; height:38px; border-radius:50%; border:1px solid rgba(var(--lc),.25); background:rgba(var(--lc),.06); color:var(--ink); display:grid; place-items:center; cursor:pointer; padding:0; }
  .xic svg { width:19px; height:19px; } .xic:disabled { opacity:.35; cursor:default; } .xic.go { background:var(--hero); border-color:var(--hero); color:var(--onhero); width:auto; padding:0 14px; border-radius:20px; font:800 13px var(--font), sans-serif; }
  .xbtn { border:1px solid rgba(var(--lc),.25); background:rgba(var(--lc),.06); color:var(--ink); font:700 12.5px var(--font), sans-serif; padding:7px 11px; border-radius:20px; white-space:nowrap; cursor:pointer; display:inline-flex; align-items:center; gap:6px; min-height:34px; flex:0 0 auto; }
  .xbtn.go { background:var(--hero); border-color:var(--hero); color:var(--onhero); } .xbtn:disabled { opacity:.35; cursor:default; } .xbtn.on { border-color:var(--hero); }
  .xbtn svg { width:16px; height:16px; } .xbtn .sw { width:28px; height:17px; border-radius:9px; } .xbtn .sw::after { width:11px; height:11px; } .xbtn.on .sw { background:var(--swon); } .xbtn.on .sw::after { left:14px; }
  .xrowb { display:flex; gap:6px; overflow-x:auto; scrollbar-width:none; padding:2px 0 3px; align-items:center; } .xrowb::-webkit-scrollbar { display:none; }
  .pal { display:flex; gap:6px; overflow-x:auto; scrollbar-width:none; padding:7px 0 3px; } .pal::-webkit-scrollbar { display:none; }
  .pal button { position:relative; flex:0 0 auto; display:flex; align-items:center; gap:7px; border:1px solid rgba(var(--lc),.22); background:rgba(var(--lc),.05); color:var(--ink); border-radius:20px; padding:7px 12px 7px 9px; font:700 12.5px var(--font), sans-serif; cursor:pointer; white-space:nowrap; }
  .pal button i { display:block; width:12px; height:12px; border-radius:4px; flex:0 0 auto; } .pal button.on { border-color:var(--hero); background:rgba(var(--lc),.12); }
  .pal button.on::after { content:'✓'; font-size:11px; color:var(--hero); } .pal button[data-n]::after { content:'×' attr(data-n); font-size:11px; color:var(--hero); font-weight:800; }
  .pal button:disabled { opacity:.35; cursor:default; }
  .selbar { display:none; align-items:center; gap:6px; padding:6px 0 2px; overflow-x:auto; scrollbar-width:none; } .selbar::-webkit-scrollbar { display:none; } .selbar.on { display:flex; }
  .selbar b { font-size:12.5px; white-space:nowrap; margin-right:2px; color:var(--hero); }
  .xmore { display:none; } .xpanel.open .xmore { display:block; }
  .xsun { display:none; align-items:center; gap:8px; font-size:12px; color:var(--text2); padding:3px 2px; } .xsun.on { display:flex; } .xsun input { flex:1; accent-color:var(--hero); } .xsun b { color:var(--ink); min-width:62px; }
  .xnote { font-size:11px; color:var(--muted); line-height:1.35; margin-top:5px; }
  .xtag { position:fixed; left:0; top:0; pointer-events:none; white-space:nowrap; font-size:12px; font-weight:700; color:#fff; background:rgba(var(--bgc),.82); border:1px solid rgba(255,255,255,.45);
    padding:3px 8px; border-radius:7px; display:none; z-index:3; } .xtag.h { border-color:var(--hero); background:var(--hero); color:var(--onhero); } .xtag.bad { border-color:#ff6b6b; color:#ffd2cf; }
  .xbt { position:fixed; left:0; top:0; z-index:4; display:none; align-items:center; gap:0; white-space:nowrap; font:700 12px var(--font), sans-serif; color:#fff; background:rgba(var(--bgc),.85);
    border:1px solid rgba(255,255,255,.45); border-radius:9px; box-shadow:0 2px 8px rgba(0,0,0,.35); }
  .xbt span { padding:4px 4px 4px 9px; cursor:pointer; } .xbt button { border:0; background:none; color:#fff; font:700 17px/1 sans-serif; width:28px; height:26px; cursor:pointer; padding:0; opacity:.85; }
  .xbt button:hover { opacity:1; color:#ff8a80; } .xbt.sel { border-color:var(--hero); background:var(--hero); color:var(--onhero); } .xbt.sel button { color:var(--onhero); } .xbt.bad { border-color:#ff6b6b; }
  .xbt.bad span { color:#ffd2cf; } .xbt.sel.bad span { color:var(--onhero); }
  #xsatui { position:fixed; right:12px; top:calc(env(safe-area-inset-top) + 158px); z-index:4; display:none; flex-direction:column; align-items:flex-end; gap:7px; }
  body.xsat #xsatui { display:flex; }
  #xnorth { width:38px; height:38px; border-radius:50%; background:rgba(var(--bgc),.72); border:1px solid rgba(var(--lc),.3); position:relative; } #xnorth svg { width:38px; height:38px; }
  #xscale { font:700 12px var(--font), sans-serif; color:#fff; text-shadow:0 1px 3px #000; text-align:right; } #xscale i { display:block; height:6px; border:2px solid #fff; border-top:0; margin:3px 0 0 auto; box-shadow:0 1px 3px rgba(0,0,0,.6); }
  #xsatui a { display:flex; align-items:center; gap:6px; text-decoration:none; color:var(--ink); background:rgba(var(--bgc),.8); border:1px solid rgba(var(--lc),.3); border-radius:18px; padding:7px 11px; font:700 12px var(--font), sans-serif; backdrop-filter:blur(10px); -webkit-backdrop-filter:blur(10px); }
  #xsatui a svg { width:14px; height:14px; } #xsatui .src { max-width:190px; font:500 10.5px/1.3 var(--font), sans-serif; color:#fff; text-shadow:0 1px 3px #000; text-align:right; }
  @media (max-width:760px) { .xhd .k { display:none; } .xstat { font-size:11.5px; gap:0 8px; } }
  #xsatui .gm { display:none; flex-direction:column; align-items:flex-end; gap:6px; } #xsatui.open .gm { display:flex; }
  #xsatui .gb { display:flex; align-items:center; gap:5px; border:1px solid rgba(var(--lc),.3); background:rgba(var(--bgc),.8); color:var(--ink); border-radius:18px; padding:7px 11px; font:700 12px var(--font), sans-serif; cursor:pointer; backdrop-filter:blur(10px); -webkit-backdrop-filter:blur(10px); }
  #xsatui .gb svg { width:13px; height:13px; transition:transform .2s; } #xsatui.open .gb svg { transform:rotate(180deg); }
  @media (max-width:760px) { #xsatui .src { display:none; } }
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

  // ---------- the three buttons, in a row above the existing ones (short words, so they fit a phone) ----------
  const ICON = {
    pics: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-8 8"/></svg>',
    sat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 9l5-5 4 4-5 5zM11 16l5-5 4 4-5 5zM10.5 10.5l3 3"/><path d="M3 21a6 6 0 0 0 6-6"/></svg>',
    build: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M3 21h18M5 21V10l5-3v14M10 21V4l9 4v13M14 10h2M14 14h2M14 18h2"/></svg>',
    out: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    turn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/></svg>',
    up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="1"/><path d="M12 2v6M9 5h6"/></svg>',
    dn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="1"/><path d="M9 5h6"/></svg>',
    stack: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="13" width="14" height="7" rx="1"/><rect x="7" y="4" width="10" height="6" rx="1" stroke-dasharray="2 2"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
    bin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
    undo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>',
    more: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>',
    less: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
    cam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 14v6h14v-6"/></svg>' };
  const bottom = $('bottom'), row0 = bottom.querySelector('.row');
  const xrow = el('div', { className: 'row', id: 'xrow' });
  const bPics = el('button', { className: 'xb', type: 'button', innerHTML: ICON.pics + '<span>Photos</span>', ariaLabel: 'Photos and flyer' });
  const bSat = el('button', { className: 'xb', type: 'button', innerHTML: ICON.sat + '<span>Satellite</span>', ariaLabel: 'Satellite view, on or off' });
  const bBuild = el('button', { className: 'xb hot', type: 'button', innerHTML: ICON.build + '<span>Build</span>', ariaLabel: 'Build your own concept on the land' });
  bSat.setAttribute('aria-pressed', 'false');
  xrow.append(bPics, bSat, bBuild); bottom.insertBefore(xrow, row0);
  const tagBox = $('tags');
  const tagPool = []; let tagN = 0;
  const tagNext = () => tagPool[tagN] || (tagPool[tagN] = tagBox.appendChild(el('div', { className: 'xtag' })));
  const V3 = new THREE.Vector3();
  function tagAt(x, y, z, text, cls) { V3.set(x, y, z); model.localToWorld(V3); V3.project(camera); const t = tagNext(); tagN++;
    if (V3.z > 1) { t.style.display = 'none'; return; } if (t.textContent !== text) { t.textContent = text; t._w = 0; } const c = 'xtag' + (cls ? ' ' + cls : ''); if (t.className !== c) t.className = c;
    if (t.style.display !== 'block') t.style.display = 'block'; if (!t._w) t._w = t.offsetWidth;
    const hw = t._w / 2 + 6, px = Math.min(innerWidth - hw, Math.max(hw, (V3.x * 0.5 + 0.5) * innerWidth)), py = (-V3.y * 0.5 + 0.5) * innerHeight;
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

  // ================= 2. SATELLITE: one switch, nothing else on screen changes =================
  const WD = E.wide, FAR = E.far, GEO = E.geo || null, sat = { on: false };
  const LAND = INFO.land ?? 0.5;
  function renderMax() { try { return X.renderer.capabilities.getMaxAnisotropy(); } catch (e) { return 4; } }
  const fade = (inner) => { const ac = document.createElement('canvas'); ac.width = ac.height = 256; const ag = ac.getContext('2d'), gr = ag.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, '#fff'); gr.addColorStop(inner, '#fff'); gr.addColorStop(1, '#000'); ag.fillStyle = gr; ag.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(ac); };
  const loadTex = (u) => new Promise((ok) => new THREE.TextureLoader().load(u, ok, undefined, () => ok(null)));
  async function groundPlane(W, y, name, inner, order) { const tex = await loadTex(mobile && W.um ? W.um : W.u); if (!tex) return null;
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = renderMax();
    const m = new THREE.Mesh(new THREE.PlaneGeometry(W.half * 2, W.half * 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: tex, alphaMap: fade(inner), transparent: true, depthWrite: false, toneMapped: false }));
    m.position.y = y; m.visible = false; m.name = name; m.renderOrder = order; model.add(m); return m; }
  // the sharp 3.2 km photo sits just under the plate's own ground; the 16 km one under that, fading out at its edge
  const near = WD ? await groundPlane(WD, LAND - 0.9, 'x_wide', 0.93, -1) : null;
  let far = null; const farLoad = () => (FAR && !far) ? groundPlane(FAR, LAND - 1.8, 'x_far', 0.8, -2).then(m => { far = m; if (far) far.visible = sat.on; }) : null;
  const baseParts = (X.BASEP || ['ground', 'plinth']).map(n => part[n]).filter(Boolean);   // the plate's own ground and edge give way to the wide photo
  const plinth = baseParts.length ? { set visible(v) { baseParts.forEach(p => { p.visible = v; }); } } : null;
  const satUI = el('div', { id: 'xsatui' });
  const north = el('div', { id: 'xnorth', innerHTML: '<svg viewBox="0 0 46 46" aria-hidden="true"><g id="xnr"><path d="M23 6l6 17h-12z" fill="' + hero + '"/><path d="M23 40l6-17h-12z" fill="#fff" opacity=".85"/></g></svg><span style="position:absolute;left:0;right:0;top:-16px;text-align:center;font:800 12px sans-serif;color:#fff;text-shadow:0 1px 3px #000">N</span>' });
  const scaleEl = el('div', { id: 'xscale' }, [el('span'), el('i')]);
  const glink = (txt, url, why) => { const a = el('a', { href: url, target: '_blank', rel: 'noopener', innerHTML: '<span>' + txt + '</span>' + ICON.out }); a.onclick = () => T('tap', 'satellite ' + why); return a; };
  satUI.append(north, scaleEl);
  if (GEO) { const ll = GEO.lat + ',' + GEO.lon;
    satUI.append(glink('Google Maps', 'https://www.google.com/maps/@?api=1&map_action=map&center=' + ll + '&zoom=18&basemap=satellite', 'google maps'),
      glink('Street View', 'https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=' + ll, 'street view'),
      glink('Google Earth 3D', 'https://earth.google.com/web/@' + ll + ',700a,900d,35y,0h,55t,0r', 'google earth')); }
  // the Google links fold into one small button, so the aerial keeps the screen (Adam 01-12-2026: "they take up all the screen")
  { const gm = el('div', { className: 'gm' }); [...satUI.querySelectorAll('a')].forEach(a => gm.append(a)); if (gm.children.length) { const gb = el('button', { className: 'gb', type: 'button', innerHTML: '<span>Open in Google</span>' + ICON.less });
      gb.onclick = (e) => { e.stopPropagation(); satUI.classList.toggle('open'); T('tap', 'satellite google menu'); }; satUI.append(gb, gm); } }
  satUI.append(el('div', { className: 'src', textContent: WD ? 'Aerial: USDA NAIP, July 2017, public domain. Red line: the land for sale, not a survey.' : '' }));
  document.body.append(satUI);
  let maxD0 = controls.maxDistance;
  function setSat(on) { if (on === sat.on || !near) return; sat.on = on; bSat.classList.toggle('on', on); bSat.setAttribute('aria-pressed', String(on)); document.body.classList.toggle('xsat', on);
    near.visible = on; if (far) far.visible = on; else if (on) farLoad(); if (plinth) plinth.visible = !on; if (bare) bare.visible = clearOn && !on;
    if (on) { T('tap', 'satellite on'); X.stopTour(); maxD0 = controls.maxDistance; controls.maxDistance = Math.max(maxD0, (FAR ? FAR.half * 1.6 : WD.half * 2.6) * ws());
      if (mode !== 'build') X.goView({ at: [0, 0, 0], dist: WD.half * 0.75, el: 1.05, az: 0 }, reduced ? 0 : 1.4); }
    else { T('tap', 'satellite off'); controls.maxDistance = maxD0; if (mode !== 'build') X.goView({ at: [0, 0, 0], dist: 420, el: 0.75, az: 0.5, fit: 12 }, reduced ? 0 : 1.2); } }
  bSat.onclick = () => { setSat(!sat.on); satUI.classList.remove('open'); };
  const nr = north.querySelector('#xnr');
  let satK = 0;
  function tickSat() { if (!sat.on) return;
    if (plinth) plinth.visible = false;
    if ((satK++ & 1) === 0) {   // compass and scale every other frame is plenty
      const a = toScreen([0, 0, 0]), b = toScreen([0, 0, -200]); if (a && b) nr.setAttribute('transform', `rotate(${Math.atan2(b[0] - a[0], -(b[1] - a[1])) * 180 / Math.PI} 23 23)`);
      const t = model.worldToLocal(controls.target.clone()), right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0).normalize();
      const tw = model.localToWorld(t.clone()), t2 = model.worldToLocal(tw.clone().add(right.multiplyScalar(0.1)));
      const pa = toScreen([t.x, t.y, t.z]), pb = toScreen([t2.x, t2.y, t2.z]);
      if (pa && pb) { const mPer = Math.hypot(t2.x - t.x, t2.z - t.z) / Math.max(1, Math.hypot(pb[0] - pa[0], pb[1] - pa[1]));
        const want = 90 * mPer, nice = [10, 20, 50, 100, 200, 250, 500, 1000, 2000, 5000].reduce((p, c) => Math.abs(c - want) < Math.abs(p - want) ? c : p);
        scaleEl.firstChild.textContent = (nice >= 1000 ? nice / 1000 + ' km' : nice + ' m') + ' · ' + (nice * M2FT >= 1500 ? (nice * M2FT / 5280).toFixed(nice >= 1000 ? 1 : 2) + ' mi' : fmt(nice * M2FT) + ' ft'); scaleEl.lastChild.style.width = (nice / mPer) + 'px'; } }
    if (mode !== 'build' && !mobile) for (const L of (WD.labels || [])) if (!L.hero) tagAt(L.at[0], LAND + 6, L.at[1], L.t, ''); }   // place names only where there is room

  // ================= 3. BUILD YOUR OWN CONCEPT =================
  // typical sizes in metres (footprint w x d, height h or floor height fh); an idea of scale only, not a design.
  // park: typical parking spaces (pk per 1,000 sq ft of floor, pkn a fixed number, pkr per room or home); typical suburban rates, labelled as typical
  const TY = {
    gas:        { n: 'Gas station',       w: 34, d: 28, h: 5.5, c: '#d8483b', k: 'gas',     gfa: 180, top: false, pkn: 10 },
    coffee:     { n: 'Drive-thru coffee', w: 10, d: 7,  h: 5,   c: '#6e4a33', k: 'box',     top: false, pkn: 8 },
    fastfood:   { n: 'Fast food',         w: 22, d: 15, h: 6.5, c: '#e3a72a', k: 'box',     top: false, pk: 10 },
    restaurant: { n: 'Restaurant',        w: 26, d: 18, h: 7,   c: '#9c3b36', k: 'pitched', top: false, pk: 10 },
    retail:     { n: 'Retail',            w: 56, d: 18, h: 6.5, c: '#d6cdbb', k: 'retail',  top: true,  pk: 4 },
    office:     { n: 'Office',            w: 32, d: 20, fh: 4,  c: '#86a2bc', k: 'floors',  top: true,  f: 2, pk: 3 },
    hotel:      { n: 'Hotel',             w: 52, d: 17, fh: 3.3, c: '#ebe2d2', k: 'floors', top: true,  f: 3, room: 40, pkr: 1 },
    apartments: { n: 'Apartments',        w: 42, d: 18, fh: 3.1, c: '#cdb99b', k: 'floors', top: true,  f: 3, room: 85, pkr: 1.5 },
    auto:       { n: 'Auto center',       w: 30, d: 20, h: 7,   c: '#9aa3ad', k: 'bays',    top: false, pk: 3 },
    carwash:    { n: 'Car wash',          w: 32, d: 9,  h: 5,   c: '#3b8bd0', k: 'box',     top: false, pkn: 4 },
    storage:    { n: 'Self storage',      w: 46, d: 10, h: 3.5, c: '#e8843a', k: 'storage', top: false, pkn: 4 },
    ev:         { n: 'EV charging',       w: 20, d: 10, h: 4.5, c: '#38b36a', k: 'canopy',  gfa: 0, top: false, pkn: 0 },
    rv:         { n: 'RV pads',           w: 48, d: 18, h: 0.3, c: '#8d8f91', k: 'pads',    gfa: 0, top: false, pkn: 0 },
  };
  const ORDER = ['gas', 'restaurant', 'fastfood', 'coffee', 'hotel', 'retail', 'office', 'apartments', 'auto', 'carwash', 'storage', 'ev', 'rv'];
  const STACKS = new Set(['retail', 'office', 'hotel', 'apartments', 'restaurant', 'fastfood']);   // can carry another use on top
  const heightOf = (it) => { const t = TY[it.t]; return t.fh ? it.f * t.fh + 0.9 : t.h; };
  const gfaOf = (it) => { const t = TY[it.t]; return t.gfa != null ? t.gfa : t.w * t.d * (t.fh ? it.f : 1); };
  const spacesOf = (it) => { const t = TY[it.t]; if (t.pkn != null) return t.pkn; if (t.pkr) return Math.round(gfaOf(it) / t.room * t.pkr); return Math.round(gfaOf(it) * SQFT / 1000 * t.pk); };
  const unitsOf = (it) => { const t = TY[it.t]; return t.room ? Math.round(gfaOf(it) / t.room) : 0; };
  const SPACE_M2 = 30;   // one space with its share of the aisle, about 325 sq ft

  const BXG = {}; const boxGeo = (w, h, d) => { const k = w + ',' + h + ',' + d; return BXG[k] || (BXG[k] = new THREE.BoxGeometry(w, h, d)); };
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
  const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const b = new THREE.Mesh(boxGeo(w, h, d), m); b.position.set(x, y + h / 2, z); b.castShadow = true; b.receiveShadow = true; return b; };
  const FM = {}; const faceMat = (t, w, f, fr) => { const k = t.k + t.c + w + '|' + f + fr; return FM[k] || (FM[k] = new THREE.MeshStandardMaterial({ map: faceTex(t, w, f, fr), roughness: 0.85 })); };
  function bodyBox(t, w, h, d, floors) { const roof = mat('#55595e'), side = faceMat(t, d, floors, false), front = faceMat(t, w, floors, true), back = faceMat(t, w, floors, false);
    const b = new THREE.Mesh(boxGeo(w, h, d), [side, side, roof, roof, front, back]); b.position.y = h / 2; b.castShadow = b.receiveShadow = true; return b; }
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
  let items = [], sel = null, idN = 1, stackFor = null, clearOn = false, dirty = true, parkOn = true, limitOn = true;
  const parcel = INFO.parcel || [];
  const inPoly = (x, z) => { let c = false; for (let i = 0, j = parcel.length - 1; i < parcel.length; j = i++) { const [xi, zi] = parcel[i], [xj, zj] = parcel[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
  const corners = (it) => { const t = TY[it.t], c = Math.cos(it.r), s = Math.sin(it.r); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const x = a * t.w / 2, z = b * t.d / 2; return [it.x + x * c + z * s, it.z - x * s + z * c]; }); };
  const inside = (it) => !parcel.length || corners(it).every(([x, z]) => inPoly(x, z));
  const parentOf = (it) => items.find(o => o.id === it.on);
  const rootOf = (it) => { while (it && it.on) it = parentOf(it); return it; };
  const kidsOf = (it) => items.filter(o => o.on === it.id);
  // the ground height under each building is found once when it moves (a ray against the land is slow; doing it every frame made it crawl)
  const baseOf = (it) => { const p = parentOf(it); return p ? baseOf(p) + heightOf(p) : (it.gy ?? (it.gy = groundY(it.x, it.z))); };
  const stackTop = (it) => { let h = baseOf(it) + heightOf(it); for (const k of kidsOf(it)) h = Math.max(h, stackTop(k)); return h; };
  const stackOf = (it) => [it, ...kidsOf(it).flatMap(stackOf)];

  // parking: a striped lot in front of each building, sized from the typical spaces its whole stack needs
  const lotTex = (() => { const cv = document.createElement('canvas'); cv.width = 128; cv.height = 256; const g = cv.getContext('2d');
    g.fillStyle = '#4a4d50'; g.fillRect(0, 0, 128, 256); for (let i = 0; i < 700; i++) { const v = 60 + Math.random() * 30 | 0; g.fillStyle = `rgba(${v},${v},${v + 3},.5)`; g.fillRect(Math.random() * 128, Math.random() * 256, 2, 2); }
    g.fillStyle = '#e9e6dc'; g.fillRect(0, 0, 4, 92); g.fillRect(0, 164, 4, 92); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; })();
  const lotMat = new THREE.MeshStandardMaterial({ map: lotTex, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 });
  function lotFor(root) { if (root.lot) { root.g.remove(root.lot); root.lot.geometry.dispose(); root.lot = null; } if (!parkOn) return;
    const sp = stackOf(root).reduce((s, o) => s + spacesOf(o), 0); root.spaces = sp; if (!sp) return; const t = TY[root.t];
    const w = Math.max(t.w, 16), dep = Math.min(80, Math.max(6, sp * SPACE_M2 / w));
    const g = new THREE.PlaneGeometry(w, dep).rotateX(-Math.PI / 2); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 2.7, uv.getY(i) * dep / 16.5);
    const m = new THREE.Mesh(g, lotMat); m.position.set(0, 0.1, t.d / 2 + dep / 2 + 1); m.receiveShadow = true; m.userData.item = root; root.lot = m; root.lotA = w * dep; root.g.add(m); }

  function place(it) { if (it.on) { const p = parentOf(it); it.x = p.x; it.z = p.z; it.r = p.r; }
    it.g.position.set(it.x, baseOf(it), it.z); it.g.rotation.y = it.r; kidsOf(it).forEach(place); }
  function rebuild(it) { if (it.g) concept.remove(it.g); it.g = makeMesh(it); concept.add(it.g); place(it); const r = rootOf(it); if (r === it) { it.lot = null; lotFor(it); } else lotFor(r); dirty = true; }
  function add(t, x, z, r = 0, f, on = null) { const ty = TY[t]; const it = { id: idN++, t, x, z, r, f: f || ty.f || 1, on }; items.push(it); rebuild(it); makeTag(it); return it; }
  function remove(it) { kidsOf(it).forEach(remove); concept.remove(it.g); it.tag.remove(); items = items.filter(o => o !== it); if (it.on) { const r = rootOf(parentOf(it)); if (r) lotFor(r); }
    if (sel === it) select(null); dirty = true; palMark(); }
  function select(it) { sel = it; selG.visible = !!it; updSel(); dirty = true; }
  function updSel() { selBar.classList.toggle('on', !!sel); items.forEach(o => o.tag.classList.toggle('sel', o === sel)); if (!sel) return; const t = TY[sel.t];
    selName.textContent = t.n + (t.fh ? ' · ' + sel.f + (sel.f > 1 ? ' floors' : ' floor') : ''); bUp.style.display = bDn.style.display = t.fh ? '' : 'none'; bDn.disabled = sel.f <= 1; bUp.disabled = sel.f >= 8;
    bStack.disabled = !STACKS.has(sel.t); }
  // a new piece goes in the middle of the view, then steps aside until it is clear of the others and on the land
  const overlap = (a, b) => { const ta = TY[a.t], tb = TY[b.t], ra = Math.hypot(ta.w, ta.d) / 2 * 0.8, rb = Math.hypot(tb.w, tb.d) / 2 * 0.8; return Math.hypot(a.x - b.x, a.z - b.z) < ra + rb; };
  function freeSpot(t) { const tgt = model.worldToLocal(controls.target.clone()), probe = { t, x: 0, z: 0, r: 0 }; const cands = [];
    for (let rr = 0; rr <= 120; rr += 8) for (let a = 0; a < (rr ? 16 : 1); a++) cands.push([tgt.x + rr * Math.cos(a / 16 * Math.PI * 2), tgt.z + rr * Math.sin(a / 16 * Math.PI * 2)]);
    for (const [x, z] of cands) { probe.x = x; probe.z = z; if (inside(probe) && !items.some(o => !o.on && overlap(o, probe))) return [x, z]; } return [tgt.x, tgt.z]; }
  // the type buttons are switches: tap to put one on the land, tap again to take it away (Copy on a selected building adds more of the same)
  function tapType(k) { if (stackFor) { const p = stackFor; stackFor = null; palHead(''); snap(); const it = add(k, p.x, p.z, p.r, null, p.id); select(it); palMark(); T('tap', 'concept stack ' + k + ' on ' + p.t); return; }
    const mine = items.filter(o => o.t === k); snap();
    if (mine.length) { remove(mine[mine.length - 1]); T('tap', 'concept off ' + k); return; }
    if (!items.length && !clearOn && !autoCleared) { autoCleared = true; setClear(true); X.toast('Cleared the land so your building stands on its own. Bare land off shows it as it is today.'); }
    const [x, z] = freeSpot(k); const it = add(k, x, z, 0); select(it); palMark(); T('tap', 'concept add ' + k); }
  let autoCleared = false;

  // undo: a copy of the concept before every change
  const hist = [];
  const state = () => ({ c: clearOn ? 1 : 0, i: items.map(o => [o.t, Math.round(o.x * 10) / 10, Math.round(o.z * 10) / 10, Math.round(o.r * 1000) / 1000, o.f, o.on ? items.findIndex(p => p.id === o.on) : -1]) });
  function snap() { hist.push(JSON.stringify(state())); if (hist.length > 60) hist.shift(); bUndo.disabled = false; }
  function load(o) { items.slice().filter(x => !x.on).forEach(remove); const made = [];
    for (const [t, x, z, r, f, on] of o.i || []) { if (!TY[t]) { made.push(null); continue; } const p = on >= 0 ? made[on] : null; made.push(add(t, x, z, r, f, p ? p.id : null)); }
    setClear(!!o.c); select(null); palMark(); }
  function undo() { const s = hist.pop(); bUndo.disabled = !hist.length; if (s) { load(JSON.parse(s)); T('tap', 'concept undo'); } }

  // existing buildings off or on (the land as it is, or bare)
  const SITE_PARTS = E.site_parts || ['motel', 'office', 'office_roof', 'office_inside', 'homes', 'warehouse', 'rvs', 'cars', 'lotcars', 'sign', 'site', 'parktrees'];
  const SITE_GROUPS = E.site_groups || ['allseasons_life'];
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
  function setClear(on) { clearOn = on; bClear.classList.toggle('on', on); applyClear(); dirty = true; }

  // the zoning height limit as a glass ceiling over the land; anything poking through turns red
  let lid = null;
  if (parcel.length > 3 && LIMIT_FT) { const sh = new THREE.Shape(parcel.slice(0, -1).map(([x, z]) => new THREE.Vector2(x, -z))); const gg = new THREE.ShapeGeometry(sh); gg.rotateX(-Math.PI / 2);
    lid = new THREE.Group(); lid.name = 'x_limit';
    lid.add(new THREE.Mesh(gg, new THREE.MeshBasicMaterial({ color: new THREE.Color(hero).lerp(new THREE.Color('#ffffff'), 0.35), transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })));
    const pts = parcel.map(([x, z]) => new THREE.Vector3(x, 0, z)); lid.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineDashedMaterial({ color: new THREE.Color(hero).multiplyScalar(1.8), dashSize: 3, gapSize: 2, toneMapped: false, transparent: true, opacity: 0.9 })));
    lid.children[1].computeLineDistances();
    // glass walls from the ground up to the limit, clearest at the top, so the buildable box reads at a glance
    let gmin0 = 1e9; for (const [x, z] of parcel) gmin0 = Math.min(gmin0, groundY(x, z)); const Hm = LIMIT_FT / M2FT, pos = [], uvs = [];
    for (let i = 0; i < parcel.length - 1; i++) { const [x0, z0] = parcel[i], [x1, z1] = parcel[i + 1]; pos.push(x0, -Hm, z0, x1, -Hm, z1, x1, 0, z1, x0, -Hm, z0, x1, 0, z1, x0, 0, z0); uvs.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1); }
    const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); wg.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    const gc = document.createElement('canvas'); gc.width = 4; gc.height = 64; const gx = gc.getContext('2d'), gl = gx.createLinearGradient(0, 64, 0, 0); gl.addColorStop(0, '#000'); gl.addColorStop(1, '#bbb'); gx.fillStyle = gl; gx.fillRect(0, 0, 4, 64);
    lid.add(new THREE.Mesh(wg, new THREE.MeshBasicMaterial({ color: new THREE.Color(hero).lerp(new THREE.Color('#ffffff'), 0.25), alphaMap: new THREE.CanvasTexture(gc), transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })));
    lid.children[0].material.opacity = 0.16; lid.children[1].material.linewidth = 2;
    lid.children.forEach(c => { c.renderOrder = 20; });
    let gmin = 1e9; for (const [x, z] of parcel) gmin = Math.min(gmin, groundY(x, z)); lid.position.y = gmin + LIMIT_FT / M2FT; lid.visible = false; model.add(lid); }

  // shadows through a June day: the sun moves east to west; put back as it was on Done
  let sun = null; X.scene.traverse(o => { if (!sun && o.isDirectionalLight && o.castShadow) sun = o; });
  const sun0 = sun ? sun.position.clone() : null; let sunH = null;
  function setSun(h) { if (!sun) return; sunH = h; if (h == null) { sun.position.copy(sun0); return; }
    const lat = (GEO ? GEO.lat : 45) * Math.PI / 180, dec = 23.44 * Math.PI / 180, ha = (h - 13) * 15 * Math.PI / 180;   // local clock is about an hour ahead of the sun in summer
    const alt = Math.asin(Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(ha));
    const az = Math.atan2(Math.sin(ha), Math.cos(ha) * Math.sin(lat) - Math.tan(dec) * Math.cos(lat));   // from south, west positive
    const e = Math.max(0.06, alt), L = sun0.length(); sun.position.set(-Math.sin(az) * Math.cos(e) * L, Math.sin(e) * L, Math.cos(az) * Math.cos(e) * L); }

  // ---------- the panel: small, one row of buildings; the rest under More ----------
  const bp = el('div', { className: 'xpanel', id: 'xbld' }), bin = el('div', { className: 'in' }); bp.append(bin); document.body.append(bp);
  const IB = (icon, lab, fn, cls = '') => { const b = el('button', { className: 'xic ' + cls, type: 'button', innerHTML: icon, title: lab }); b.ariaLabel = lab; b.onclick = (e) => { e.stopPropagation(); fn(); }; return b; };
  const B = (txt, fn, lab, icon) => { const b = el('button', { className: 'xbtn', type: 'button', innerHTML: (icon || '') + '<span>' + txt + '</span>' }); if (lab) b.ariaLabel = lab; b.onclick = (e) => { e.stopPropagation(); fn(); }; return b; };
  const SW = (txt, fn) => { const b = el('button', { className: 'xbtn', type: 'button', innerHTML: '<span>' + txt + '</span><span class="sw"></span>' }); b.onclick = (e) => { e.stopPropagation(); fn(); }; return b; };
  const stat = el('div', { className: 'xstat' });
  const bUndo = IB(ICON.undo, 'Undo', undo); bUndo.disabled = true;
  const bMore = IB(ICON.more, 'More tools', () => { const o = bp.classList.toggle('open'); bMore.innerHTML = o ? ICON.less : ICON.more; bMore.title = bMore.ariaLabel = o ? 'Fewer tools' : 'More tools'; });
  const bDone = el('button', { className: 'xic go', type: 'button', textContent: 'Done' });
  const selBar = el('div', { className: 'selbar' }), selName = el('b');
  const bTurn = B('Turn', () => { if (!sel) return; snap(); const r = rootOf(sel); r.r = (r.r + Math.PI / 4) % (Math.PI * 2); place(r); dirty = true; }, 'Turn 45 degrees', ICON.turn);
  const bUp = B('Floor', () => { if (!sel) return; snap(); sel.f++; rebuild(sel); updSel(); T('tap', 'concept floor up'); }, 'Add a floor', ICON.up);
  const bDn = B('Floor', () => { if (!sel || sel.f <= 1) return; snap(); sel.f--; rebuild(sel); updSel(); }, 'Take a floor off', ICON.dn);
  const bStack = B('Stack', () => { if (!sel) return; stackFor = sel; palHead('Pick what goes on top of the ' + TY[sel.t].n.toLowerCase()); palFill(); pal.scrollLeft = 0; }, 'Stack another use on top', ICON.stack);
  const bCopy = B('Copy', () => { if (!sel) return; snap(); const r = rootOf(sel); const [x, z] = freeSpot(r.t); const it = add(r.t, x, z, r.r, r.f); select(it); palMark(); }, 'Add another the same', ICON.copy);
  const bDel = B('Remove', () => { if (!sel) return; snap(); remove(sel); }, 'Remove this building', ICON.bin);
  selBar.append(selName, bTurn, bUp, bDn, bStack, bCopy, bDel);
  const pal = el('div', { className: 'pal' }), head = el('div', { className: 'xnote', style: 'display:none;color:var(--hero);font-weight:700' });
  function palHead(t) { head.textContent = t; head.style.display = t ? 'block' : 'none'; }
  const palBtn = {};
  function palFill() { pal.textContent = ''; for (const k of ORDER) { const t = TY[k]; const b = el('button', { type: 'button', title: t.n }, [el('i', { style: 'background:' + t.c }), t.n]);
      b.disabled = !!stackFor && TY[k].top === false; b.onclick = (e) => { e.stopPropagation(); tapType(k); }; palBtn[k] = b; pal.append(b); } palMark(); }
  function palMark() { for (const k of ORDER) { const b = palBtn[k]; if (!b) continue; const n = items.filter(o => o.t === k).length; b.classList.toggle('on', n === 1); if (n > 1) b.dataset.n = n; else delete b.dataset.n;
      b.setAttribute('aria-pressed', String(n > 0)); } }
  palFill();
  const bClear = SW('Bare land', () => { snap(); setClear(!clearOn); T('tap', 'concept clear ' + clearOn); });
  const bPark = SW('Parking', () => { parkOn = !parkOn; bPark.classList.toggle('on', parkOn); items.filter(o => !o.on).forEach(lotFor); dirty = true; T('tap', 'concept parking ' + parkOn); }); bPark.classList.add('on');
  const bLim = SW((LIMIT_FT || 45) + ' ft limit', () => { limitOn = !limitOn; bLim.classList.toggle('on', limitOn); if (lid) lid.visible = limitOn && mode === 'build'; T('tap', 'concept limit ' + limitOn); }); bLim.classList.add('on');
  if (!lid) bLim.style.display = 'none';
  const sunRow = el('div', { className: 'xsun' }), sunIn = el('input', { type: 'range', min: '6', max: '20.5', step: '0.25', value: '15', ariaLabel: 'Time of day' }), sunT = el('b');
  const hh = (h) => { const H = Math.floor(h), m = Math.round((h - H) * 60); return ((H + 11) % 12 + 1) + ':' + String(m).padStart(2, '0') + (H < 12 ? ' am' : ' pm'); };
  sunIn.oninput = () => { setSun(+sunIn.value); sunT.textContent = hh(+sunIn.value); };
  sunRow.append(el('span', { textContent: 'Shadows, 21 June' }), sunIn, sunT);
  const bSun = SW('Shadows', () => { const on = !sunRow.classList.contains('on'); sunRow.classList.toggle('on', on); bSun.classList.toggle('on', on); if (on) sunIn.oninput(); else setSun(null); T('tap', 'concept shadows ' + on); });
  if (!sun) bSun.style.display = 'none';
  const PRE = E.presets || {
    'Highway stop': [['gas', -26, -58, 0], ['coffee', 18, -60, 0], ['fastfood', 30, -30, 0], ['ev', -40, -20, Math.PI / 2], ['retail', 0, 40, 0]],
    'Hotel and restaurant': [['hotel', -20, 10, Math.PI / 2, 3], ['restaurant', 20, -45, 0], ['coffee', -35, -62, 0], ['rv', 22, 55, 0]],
    'Mixed use': [['retail', -2, -55, 0], ['apartments', 0, 0, 0, 2, 0], ['office', 25, 15, 0, 2], ['apartments', -28, 30, Math.PI / 2, 3], ['auto', 30, 60, 0]] };
  function loadPreset(n) { snap(); load({ c: 1, i: PRE[n].map(([t, x, z, r, f, on]) => [t, x, z, r, f || TY[t].f || 1, on != null ? on : -1]) }); T('tap', 'concept preset ' + n); }
  const ideas = el('div', { className: 'xrowb' }, [el('span', { className: 'xnote', style: 'margin:0 2px 0 0;white-space:nowrap', textContent: 'Ideas:' }), ...Object.keys(PRE).map(n => B(n, () => loadPreset(n), 'Start from the ' + n + ' idea')),
    B('Clear all', () => { if (!items.length) return; snap(); items.slice().filter(o => !o.on).forEach(remove); palMark(); }, 'Take every building off')]);
  const tools = el('div', { className: 'xrowb' }, [bClear, bPark, bLim, bSun, B('Picture', () => savePic(), 'Save a picture of this view', ICON.cam), B('Share', () => shareConcept(), 'Share this concept as a link', ICON.share)]);
  const note = el('div', { className: 'xnote', textContent: 'An idea, not a plan. Typical sizes and typical parking, not designs.' + (BC.zone ? ' The zoning (' + BC.zone + (LIMIT_FT ? ', ' + LIMIT_FT + ' ft maximum height' : '') + ') is from the listing;' : '') + ' uses, sizes, parking and permits are for the buyer to check' + (BC.city ? ' with the ' + BC.city : '') + '.' });
  bin.append(el('div', { className: 'xhd' }, [el('span', { className: 'k', textContent: 'Concept' }), stat, bUndo, bMore, bDone]), selBar, head, pal,
    el('div', { className: 'xmore' }, [tools, sunRow, ideas, note]));

  function stats() { const ground = items.filter(o => !o.on), fp = ground.reduce((s, o) => s + TY[o.t].w * TY[o.t].d, 0), gfa = items.reduce((s, o) => s + gfaOf(o), 0);
    const tall = Math.max(0, ...ground.map(o => (stackTop(o) - baseOf(o)) * M2FT)), out = ground.filter(o => !inside(o)).length;
    const sp = parkOn ? ground.reduce((s, o) => s + (o.spaces || 0), 0) : 0, lot = parkOn ? ground.reduce((s, o) => s + (o.lot ? o.lotA : 0), 0) : 0;
    const units = items.reduce((s, o) => s + unitsOf(o), 0);
    stat.innerHTML = ''; if (!items.length) { stat.append(el('span', { textContent: mobile ? 'Tap a building to put it on the land' : 'Tap a building below to put it on the land, then drag it where you want it' })); return; }
    const s = (h, cls) => stat.append(el('span', { className: cls || '', innerHTML: h }));
    s(`<b>${fmt(gfa * SQFT)}</b> sq ft`); if (LOT_SQFT) s(`<b>${Math.round((fp + lot) * SQFT / LOT_SQFT * 100)}%</b> of the land` + (parkOn && lot ? ' with parking' : ''), (fp + lot) * SQFT > LOT_SQFT ? 'bad' : '');
    if (parkOn && sp) s(`<b>${fmt(sp)}</b> parking`); if (units) s(`<b>${fmt(units)}</b> rooms or homes`);
    s(`<b>${Math.round(tall)}</b>${LIMIT_FT ? ' of ' + LIMIT_FT : ''} ft tall`, LIMIT_FT && tall > LIMIT_FT + 0.5 ? 'bad' : ''); if (out) s(`<b>${out}</b> over the line`, 'bad'); }

  function setBuild(on) { if (on === (mode === 'build')) return;
    mode = on ? 'build' : ''; bBuild.classList.toggle('on', on);
    if (on) { T('tap', 'concept'); X.stopTour(); X.stopSpin(); X.choose(null); X.hideCard(); document.body.classList.add('xmode'); bp.style.display = 'block'; pinG.visible = false; if (lid) lid.visible = limitOn;
      if (!mobile) bp.classList.add('open'), bMore.innerHTML = ICON.less;
      // on a phone the land sits in the top part of the screen, above the panel
      X.goView(mobile ? { at: [0, 0, 70], dist: 360, el: 0.92, az: 0.25 } : { at: [0, 0, 22], dist: 270, el: 0.95, az: 0.35 }, reduced ? 0 : 1.3); dirty = true; }
    else { bp.style.display = 'none'; document.body.classList.remove('xmode'); select(null); stackFor = null; palHead(''); palFill(); pinG.visible = true; if (lid) lid.visible = false;
      items.forEach(o => { o.tag.style.display = 'none'; }); tagsDone(); if (sunH != null) { sunRow.classList.remove('on'); bSun.classList.remove('on'); setSun(null); }
      bBuild.querySelector('span').textContent = items.length ? 'Your concept' : 'Build'; } }
  bBuild.onclick = () => setBuild(mode !== 'build'); bDone.onclick = () => setBuild(false);

  // each building's name tag, with an x to take it away and a tap on the name to pick it
  function makeTag(it) { const s = el('span'), x = el('button', { type: 'button', textContent: '×', title: 'Remove', ariaLabel: 'Remove this building' }); const t = el('div', { className: 'xbt' }, [s, x]);
    t.addEventListener('pointerdown', (e) => e.stopPropagation()); s.onclick = (e) => { e.stopPropagation(); select(it); }; x.onclick = (e) => { e.stopPropagation(); snap(); remove(it); T('tap', 'concept x ' + it.t); };
    it.tag = t; it.tagS = s; tagBox.append(t); }

  // drag a building: pressing on one picks it up (the camera stays still); pressing anywhere else turns the view as before
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(), hitP = new THREE.Vector3();
  let drag = null;
  const pickAt = (x, y) => { if (!items.length) return null; const r = canvas.getBoundingClientRect(); ndc.set((x - r.left) / r.width * 2 - 1, -((y - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera);
    const h = ray.intersectObjects(items.map(o => o.g), true)[0]; return h ? h.object.userData.item : null; };
  const groundAt = (x, y, yb) => { const r = canvas.getBoundingClientRect(); ndc.set((x - r.left) / r.width * 2 - 1, -((y - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera);
    const o = model.localToWorld(new THREE.Vector3(0, yb, 0)), n = model.localToWorld(new THREE.Vector3(0, yb + 1, 0)).sub(o).normalize(); plane.setFromNormalAndCoplanarPoint(n, o);
    return ray.ray.intersectPlane(plane, hitP) ? model.worldToLocal(hitP.clone()) : null; };
  let down = null;
  addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY, e.target]; if (e.target !== canvas || !e.isPrimary) return;
    if (mode !== 'build') { const p = pinUnder(e.clientX, e.clientY); if (p) { e.stopPropagation(); e.preventDefault(); down.pin = p; } return; }
    const hit = pickAt(e.clientX, e.clientY); if (!hit) return; const it = rootOf(hit);
    const p = groundAt(e.clientX, e.clientY, baseOf(it)); if (!p) return; e.stopPropagation(); e.preventDefault();
    select(hit); drag = { it, dx: it.x - p.x, dz: it.z - p.z, yb: baseOf(it), id: e.pointerId, moved: false, s: JSON.stringify(state()) }; X.stopSpin(); }, { capture: true });
  addEventListener('pointermove', (e) => { if (!drag || e.pointerId !== drag.id) return; const p = groundAt(e.clientX, e.clientY, drag.yb); if (!p) return;
    const lim = (INFO.R || 260) * 0.92, nx = p.x + drag.dx, nz = p.z + drag.dz; if (Math.hypot(nx, nz) > lim) return; drag.it.x = nx; drag.it.z = nz; drag.moved = true; place(drag.it); dirty = true; e.stopPropagation(); }, { capture: true });
  addEventListener('pointerup', (e) => { if (drag && e.pointerId === drag.id) { const d = drag; drag = null; e.stopPropagation();
      if (d.moved) { d.it.gy = groundY(d.it.x, d.it.z); place(d.it); hist.push(d.s); bUndo.disabled = false; T('tap', 'concept move'); } return; }
    if (down && down.pin) { const p = down.pin; down = null; e.stopPropagation(); e.preventDefault(); openPhotos(p.list, 0, 'pin ' + p.at); return; }
    if (mode === 'build' && down && down[2] === canvas && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 8 && !pickAt(e.clientX, e.clientY)) select(null); down = null; }, { capture: true });
  addEventListener('keydown', (e) => { if (mode !== 'build' || /INPUT|TEXTAREA/.test((e.target || {}).tagName || '')) return;
    if ((e.key === 'Delete' || e.key === 'Backspace') && sel) { snap(); remove(sel); e.preventDefault(); }
    else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') { undo(); e.preventDefault(); }
    else if (e.key.toLowerCase() === 'r' && sel) bTurn.click(); });

  // save a picture of the view as it is now
  function savePic() { try { (X.composer || X.renderer).render(X.scene, camera); const u = canvas.toDataURL('image/jpeg', 0.92);
      const a = el('a', { href: u, download: (D.name || 'Concept') + ' Concept.jpg' }); document.body.append(a); a.click(); a.remove(); T('tap', 'concept picture'); X.toast('Picture saved.'); }
    catch (e) { X.toast('Could not save the picture on this device.'); } }
  // share: the concept rides in the link (#c=...), so whoever opens it sees the same buildings
  const enc = () => btoa(JSON.stringify(Object.assign({ v: 2 }, state())));
  async function shareConcept() { if (!items.length) { X.toast('Add a building first.'); return; } const u = new URL(location.href); u.hash = 'c=' + enc(); T('share', 'concept');
    if (navigator.share && mobile) { try { await navigator.share({ title: 'My concept for ' + D.name, url: u.toString() }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(u.toString()); X.toast('Link to your concept copied.'); } catch (e) { prompt('Copy this link', u.toString()); } }
  function loadFromHash() { const m = /[#&]c=([^&]+)/.exec(location.hash); if (!m) return false;
    try { load(JSON.parse(atob(decodeURIComponent(m[1])))); return true; } catch (e) { console.warn('concept link', e); return false; } }
  if (loadFromHash()) setTimeout(() => setBuild(true), 400);

  // ---------- every frame (kept light: no rays here, tags only move) ----------
  let pinT = 0;
  function tick(dt) {
    sizePins(); pinT += dt;
    const st = X.state(); pinG.visible = mode !== 'build' && !st.growOn && lb.style.display !== 'flex';
    if (clearOn) { SITE_PARTS.forEach(n => { if (part[n] && part[n].visible) part[n].visible = false; }); }   // the life layer turns the car lot back on each frame
    tickSat();
    if (mode === 'build') {
      if (dirty) { stats(); dirty = false; }
      if (sel) { const t = TY[sel.t], h = heightOf(sel), y0 = baseOf(sel); selLine.scale.set(t.w + 0.8, h + 0.8, t.d + 0.8); selLine.position.set(0, h / 2, 0);
        selG.position.set(sel.x, y0, sel.z); selG.rotation.y = sel.r; ring.scale.set(t.w + 6, 1, t.d + 6); ring.position.y = 0.3; ring.visible = !sel.on;
        ring.material.opacity = reduced ? 0.35 : 0.25 + 0.12 * Math.sin(pinT * 4); }
      for (const o of items) { const tg = o.tag; if (kidsOf(o).length) { tg.style.display = 'none'; continue; }   // a stack shows one tag, at its top
        const top = stackTop(o), ft = Math.round((top - baseOf(rootOf(o))) * M2FT), bad = (LIMIT_FT && ft > LIMIT_FT + 0.5) || !inside(rootOf(o));
        const txt = TY[o.t].n + ' · ' + ft + ' ft'; if (o.tagS.textContent !== txt) o.tagS.textContent = txt; const c = 'xbt' + (bad ? ' bad' : '') + (sel === o ? ' sel' : ''); if (tg.className !== c) tg.className = c;
        V3.set(o.x, top + 2, o.z); model.localToWorld(V3); V3.project(camera); if (V3.z > 1) { tg.style.display = 'none'; continue; }
        if (tg.style.display !== 'flex') tg.style.display = 'flex';
        tg.style.transform = `translate(${(V3.x * 0.5 + 0.5) * innerWidth}px, ${(-V3.y * 0.5 + 0.5) * innerHeight - 6}px) translate(-50%, -100%)`; }
    }
    tagsDone();
  }
  window.__x = { add, items: () => items, setSat, setBuild, openPack, loadPreset, select, tapType, undo, setSun };
  return { tick };
}
