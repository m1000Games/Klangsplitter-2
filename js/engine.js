// ===== Core engine: state, input, UI, field, save =====
const W = 320, H = 240;
const cv = document.getElementById('cv'), cx = cv.getContext('2d');
cx.imageSmoothingEnabled = false;
const $ = s => document.querySelector(s);
const M = {};               // map definitions (filled by world files)
let S = null;               // save state
let MAP = null;             // current map runtime
let MINI = null; let mode = 'title', busy = 0, T = 0, snapshot = null;
const P = { x: 0, y: 0, fx: 0, fy: 0, prog: 1, dir: 'd', frame: 0, walkT: 0 };
let trail = [];
const OPT = { text: 28, music: .55, sfx: .7, enc: 1 };
try { Object.assign(OPT, JSON.parse(localStorage.getItem('klangsplitter2_opt') || '{}')); } catch (e) { }
AU.vol.music = OPT.music; AU.vol.sfx = OPT.sfx;
const DIRS = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] };

// ---------- helpers ----------
const sleep = ms => new Promise(r => setTimeout(r, ms));
const wait = sleep;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sub = t => String(t).replace(/\{P\}/g, S ? S.pname : 'Mika').replace(/\{S\}/g, S && S.ship ? S.ship.name : 'Kleine Welle');
function flag(k) { return S.flags[k]; }
function setf(k, v = true) { S.flags[k] = v; }
function has(it) { return (S.inv[it] || 0) > 0; }
function take(it, n = 1) { S.inv[it] = Math.max(0, (S.inv[it] || 0) - n); if (!S.inv[it]) delete S.inv[it]; }
function addItem(it, n = 1) { S.inv[it] = Math.min(99, (S.inv[it] || 0) + n); }
async function give(it, n = 1, silent) {
  if (it === 'gold') { S.gold += n; if (!silent) { AU.sfx('chest'); await say(null, `Du erhältst ${n} Gold.`); } return; }
  addItem(it, n); if (!silent) { AU.sfx('chest'); await say(null, `Du erhältst ${ITEMS[it].name}${n > 1 ? ' ×' + n : ''}!`); }
}
function obj(t, place) { S.obj = t; if (place !== undefined) S.goal = place; toast('Neues Ziel: ' + t, 2800); }
function music(n) { AU.play(n); }
function sfx(n) { AU.sfx(n); }
function inParty(id) { return S.party.some(m => m.id === id); }

// ---------- stats ----------
function need(lv) { return Math.round(14 * Math.pow(lv, 1.8)); }
function stat(m, k) {
  const b = HEROES[m.id][k]; let v = Math.floor(b[0] + b[1] * (m.lv - 1));
  if (k === 'atk') v += m.wpn * 6; if (k === 'mag') v += m.wpn * 3;
  if (k === 'def') v += m.arm * 4; if (k === 'hp') v += m.arm * 12;
  const c = m.acc && CHARMS[m.acc]; if (c && c.m && c.m[k]) v = Math.round(v * c.m[k]);
  if (S && S.meal && S.meal.k === k) v = Math.round(v * S.meal.v);
  if (m.buff && m.buff[k]) v = Math.round(v * 1.35);
  return v;
}
function charm(m, k) { const c = m.acc && CHARMS[m.acc]; return c ? c[k] : undefined; }
function newMember(id, lv) { const m = { id, lv, xp: 0, wpn: 0, arm: 0 }; m.hp = stat(m, 'hp'); m.mp = stat(m, 'mp'); return m; }
function healAll() { for (const m of S.party) { m.hp = stat(m, 'hp'); m.mp = stat(m, 'mp'); } }
function join(id) {
  if (inParty(id)) return;
  const m = newMember(id, S.party[0].lv); m.wpn = S.party[0].wpn; m.arm = S.party[0].arm; m.hp = stat(m, 'hp'); m.mp = stat(m, 'mp');
  S.party.push(m);
}
function skillsOf(m) { return SKILLS[m.id].filter(s => s.lv <= m.lv); }

// ---------- input ----------
const held = new Set(); const uiStack = [];
const KEYMAP = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Enter: 'ok', Space: 'ok', KeyZ: 'ok', KeyE: 'ok', Escape: 'cancel', KeyX: 'cancel', Backspace: 'cancel', KeyQ: 'cancel', KeyM: 'map', KeyK: 'map', Tab: 'menu', KeyC: 'menu' };
addEventListener('keydown', e => {
  if (e.target && e.target.tagName === 'INPUT') { if (e.key === 'Enter') press('ok'); return; }
  const k = KEYMAP[e.code]; if (!k) return; e.preventDefault();
  if (!e.repeat) press(k); else if (k === 'up' || k === 'down') press(k, true);
  held.add(k);
});
addEventListener('keyup', e => { const k = KEYMAP[e.code]; if (k) held.delete(k); });
addEventListener('blur', () => held.clear());
let firstGesture = false;
function press(k, rep) {
  if (!firstGesture) { firstGesture = true; AU.init(); }
  if (uiStack.length) { if (!rep || ['up', 'down'].includes(k)) uiStack[uiStack.length - 1](k, rep); return; }
  if (rep) return;
  if (mode === 'field' && !busy) {
    if (k === 'ok') interact();
    else if (k === 'menu' || k === 'cancel') run(openMenu);
    else if (k === 'map') run(openMap);
  }
}
function pushUI(h) { uiStack.push(h); return () => { const i = uiStack.lastIndexOf(h); if (i >= 0) uiStack.splice(i, 1); }; }

// ---------- UI: dialog / pick / toast ----------
const dlg = $('#dlg'), dname = $('#dname'), dtext = $('#dtext');
let dlgKeep = false;
function say(name, text, keep) {
  return new Promise(res => {
    const pages = sub(text).split('|'); let pi = 0, typing = false, timer = null, full = '';
    dlg.classList.remove('hidden');
    const show = () => {
      full = pages[pi].trim(); dname.textContent = name ? sub(name) : ''; dname.style.display = name ? '' : 'none';
      dlg.classList.toggle('narr', !name); drawFace(name);
      let i = 0; typing = true; dtext.textContent = ''; clearInterval(timer);
      const spd = OPT.text;
      timer = setInterval(() => {
        i += spd > 60 ? 4 : 1; dtext.textContent = full.slice(0, i); if (i % 3 === 0) AU.sfx('blip');
        if (i >= full.length) { clearInterval(timer); typing = false; dlg.classList.add('done'); }
      }, 1000 / Math.max(spd, 10));
      dlg.classList.remove('done');
    };
    const adv = k => {
      if (k !== 'ok' && k !== 'cancel') return;
      if (typing) { clearInterval(timer); dtext.textContent = full; typing = false; dlg.classList.add('done'); return; }
      pi++; if (pi < pages.length) { show(); return; }
      pop(); dlg.onclick = null;
      if (!keep) dlg.classList.add('hidden');
      res();
    };
    const pop = pushUI(adv); dlg.onclick = () => adv('ok');
    show();
  });
}
const LOOKS = {};
function lookOf(name) {
  if (!name) return null; if (name === '{P}') return HEROES.mika.look; if (LOOKS[name]) return LOOKS[name];
  const h = Object.values(HEROES).find(h => h.name === name); if (h) return h.look;
  for (const k in M) for (const e of Object.values(M[k].ents || {})) if (e.name === name && e.look) return LOOKS[name] = e.look;
  return null;
}
function drawFace(name) {
  const f = $('#dface'), lk = lookOf(name); const pips = name === 'Pips';
  f.style.display = lk || pips ? '' : 'none'; dlg.classList.toggle('face', !!(lk || pips)); if (!lk && !pips) return;
  const x = f.getContext('2d'); x.imageSmoothingEnabled = false; x.fillStyle = '#3a2a6a'; x.fillRect(0, 0, 48, 48); x.fillStyle = '#4e3c86'; x.fillRect(0, 30, 48, 18);
  if (pips) x.drawImage(pipsSprite('d', 0), 2, 3, 12, 12, 0, 2, 48, 48); else x.drawImage(personSprite(lk, 'd', 0), 2, 0, 12, 12, 0, 0, 48, 48);
}
function hideDlg() { dlg.classList.add('hidden'); }
function pick(items, o = {}) {
  return new Promise(res => {
    const box = document.createElement('div'); box.className = 'box list ' + (o.cls || 'pos-choice');
    if (o.title) { const h = document.createElement('div'); h.className = 'ltitle'; h.textContent = o.title; box.appendChild(h); }
    const rows = items.map((it, i) => {
      const r = document.createElement('div'); const lab = typeof it === 'string' ? it : it.label;
      r.className = 'row' + (it.disabled ? ' dis' : '');
      r.innerHTML = `<span>${esc(lab)}</span>${it.right != null ? `<span class="rt">${esc(it.right)}</span>` : ''}`;
      r.onclick = e => { e.stopPropagation(); sel = i; upd(); handle('ok'); };
      r.onmouseenter = () => { sel = i; upd(); };
      box.appendChild(r); return r;
    });
    $('#lists').appendChild(box);
    let sel = clamp(o.index || 0, 0, items.length - 1);
    const upd = () => { rows.forEach((r, i) => r.classList.toggle('sel', i === sel)); rows[sel] && rows[sel].scrollIntoView({ block: 'nearest' }); o.onMove && o.onMove(sel); };
    const done = v => { pop(); box.remove(); res(v); };
    const handle = k => {
      if (k === 'up') { sel = (sel - 1 + items.length) % items.length; AU.sfx('move'); upd(); }
      else if (k === 'down') { sel = (sel + 1) % items.length; AU.sfx('move'); upd(); }
      else if (k === 'ok') { if (items[sel] && items[sel].disabled) { AU.sfx('back'); return; } AU.sfx('ok'); if (o.keep) { o.keep(sel); return; } done(sel); }
      else if ((k === 'cancel' || k === 'menu') && o.cancel !== false) { AU.sfx('back'); done(-1); }
    };
    const pop = pushUI(handle); upd();
    if (o.cancel !== false) box.oncontextmenu = e => { e.preventDefault(); handle('cancel'); };
  });
}
async function ask(options, cancel = false) { const i = await pick(options, { cancel }); hideDlg(); return i; }
function panel(html, cls = 'pos-full') { const b = document.createElement('div'); b.className = 'box panel ' + cls; b.innerHTML = html; $('#lists').appendChild(b); return b; }
function waitKey() { return new Promise(res => { const pop = pushUI(k => { if (k === 'ok' || k === 'cancel' || k === 'menu') { pop(); AU.sfx('back'); res(); } }); }); }
let toastT = null;
function toast(t, ms = 1800) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), ms); }
function banner(t) { const e = $('#banner'); e.textContent = t; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
function fade(v, ms = 350) { const f = $('#fade'); f.style.transitionDuration = ms + 'ms'; f.style.opacity = v; return sleep(ms + 20); }
let shakeT = 0, flashC = null, flashT = 0;
function shake(t = .4) { shakeT = t; }
function flash(c = '#fff', t = .3) { flashC = c; flashT = t; }

// ---------- maps ----------
function parseMap(id) {
  const d = M[id]; if (d._p) return d._p;
  const rows = d.build ? d.build() : d.grid, h = rows.length, w = Math.max(...rows.map(r => r.length));
  const g = (THEMES[d.theme] || THEMES.village).ground, under = d.under || g;
  const tiles = [], links = {}, ents = [];
  for (let y = 0; y < h; y++) {
    tiles.push([]);
    for (let x = 0; x < w; x++) {
      let c = rows[y][x] || ' ';
      if (/[0-9]/.test(c) && d.links && d.links[c]) { links[x + ',' + y] = Object.assign({ key: c }, d.links[c]); c = d.links[c].look || under; }
      else if (/[A-Z]/.test(c) && d.ents && d.ents[c]) {
        ents.push({ key: c, x, y }); const df = d.ents[c];
        if (df.under || df.t === 'fish') c = df.under || '~';
        else { const nb = [[-1, 0], [1, 0], [0, 1], [0, -1], [-1, 1], [1, -1]].map(([a, b]) => (rows[y + b] || '')[x + a]).filter(q => q && !/[A-Z0-9@]/.test(q) && (!SOLID.has(q) || (d.sea && q === '~')) && !'el^v<>'.includes(q)); c = nb.sort((a, b) => nb.filter(q => q === b).length - nb.filter(q => q === a).length)[0] || under; }
      }
      else if (c === '@') { c = under; }
      tiles[y].push(c);
    }
  }
  return d._p = { w, h, tiles, links, ents };
}
function loadMap(id, arrive) {
  const d = M[id]; if (!d) { console.error('no map', id); return; }
  const p = parseMap(id);
  MAP = { id, d, w: p.w, h: p.h, tiles: p.tiles, links: p.links, ents: [] };
  for (const e of p.ents) {
    const def = d.ents[e.key];
    MAP.ents.push({ key: e.key, def, x: e.x, y: e.y, hx: e.x, hy: e.y, fx: e.x, fy: e.y, prog: 1, dir: def.dir || 'd', frame: 0, wt: 1 + Math.random() * 3, on: false });
  }
  S.map = id; MAP.tide = S.tides && S.tides[id] !== undefined ? S.tides[id] : !!d.tide0;
  if (arrive && arrive.id) {
    const k = Object.keys(p.links).find(k => p.links[k].key === arrive.id);
    if (k) {
      let [x, y] = k.split(',').map(Number); const L = p.links[k];
      const order = [L.step, 'd', 'u', 'r', 'l'].filter(Boolean);
      for (const dr of order) { const [dx, dy] = DIRS[dr]; if (walkable(x + dx, y + dy) && !MAP.links[(x + dx) + ',' + (y + dy)]) { x += dx; y += dy; P.dir = dr; break; } }
      S.x = x; S.y = y;
    }
  } else if (arrive) { S.x = arrive.x; S.y = arrive.y; if (arrive.dir) P.dir = arrive.dir; }
  P.x = P.fx = S.x; P.y = P.fy = S.y; P.prog = 1;
  trail = Array.from({ length: 6 }, () => ({ x: S.x, y: S.y, dir: P.dir }));
  if (d.music) music(d.music);
  S.encSteps = S.encSteps || 15;
  updateSat(); explore();
}
function updateSat() {
  let sat = 1, L = 5;
  if (S && MAP && flag('still')) {
    const r = MAP.d.region, n = voices();
    if (flag('end')) { /* everything is back */ }
    else if (flag('stolen') && !flag('v5')) { sat = .35; L = 2; }
    else if (r) { const ok = flag('v' + r); sat = ok ? 1 : .55; L = ok ? 5 : 3; }
    else { sat = Math.min(1, .55 + n * .1); L = Math.min(5, 1 + n); }
  }
  cv.style.filter = mode === 'title' || !S ? '' : `saturate(${sat})`; AU.layers = L;
}
function eff(c) { return c === 'e' ? (MAP.tide ? '~' : 'e') : c === 'l' ? (MAP.tide ? 'l' : '(') : c; }
function tileAt(x, y) { return eff((MAP.tiles[y] || [])[x]); }
function voices() { let n = 0; for (let i = 1; i <= 5; i++) if (flag('v' + i)) n++; return flag('stolen') && !flag('v5') ? 0 : n; }
function entAt(x, y, all) { return MAP.ents.find(e => e.x === x && e.y === y && visible(e) && (all || e.def.t !== 'trig')); }
function visible(e) { return !e.def.cond || e.def.cond(); }
function walkable(x, y, ignoreEnts) {
  if (x < 0 || y < 0 || x >= MAP.w || y >= MAP.h) return false;
  if (MAP.links[x + ',' + y]) return true;
  const t = tileAt(x, y);
  if (MAP.d.sea) { if (!(t === '~' || (t === ';' && S.ship.rumpf >= 1) || (t === '!' && S.ship.segel >= 1) || (t === '&' && S.ship.rumpf >= 2))) return false; }
  else if (t === undefined || SOLID.has(t)) return false;
  if (!ignoreEnts) { const e = entAt(x, y); if (e && !e.def.pass) return false; }
  return true;
}
async function warp(to, arrive, noFade) {
  busy++;
  if (!noFade) await fade(1, 250);
  loadMap(to, arrive);
  snapshot = JSON.stringify(S);
  await sleep(60);
  if (!noFade) fade(0, 250);
  busy--;
  if (M[to].name && !M[to].noBanner) banner(M[to].name);
  if (M[to].onEnter) await run(M[to].onEnter);
}
async function run(fn) { busy++; try { await fn(); } catch (e) { console.error(e); } finally { busy--; } }

// ---------- field update ----------
let STEP_T = .145;
function tryMove(dir) {
  P.dir = dir; const [dx, dy] = DIRS[dir], nx = S.x + dx, ny = S.y + dy;
  const L = MAP.links[nx + ',' + ny];
  if (L && L.lock) { const m = L.lock(); if (m) { run(() => say(null, m)); return false; } }
  const e = entAt(nx, ny);
  if (e && e.def.t === 'port') { held.clear(); run(() => dock(e)); return false; }
  if (e && e.def.t === 'block' && P.sliding) return false;
  if (e && e.def.t === 'block') {
    const bx = nx + dx, by = ny + dy;
    if (walkable(bx, by) && !MAP.links[bx + ',' + by] && !(bx === S.x && by === S.y)) {
      e.fx = e.x; e.fy = e.y; e.x = bx; e.y = by; e.prog = 0; AU.sfx('push');
      setTimeout(() => checkPlates(), 200);
    }
    return false;
  }
  if (!walkable(nx, ny)) { if (MAP.d.sea) seaBlocked(tileAt(nx, ny)); return false; }
  trail.unshift({ x: S.x, y: S.y, dir }); trail.length = 6;
  P.fx = S.x; P.fy = S.y; S.x = nx; S.y = ny; P.prog = 0; return true;
}
function checkPlates() {
  if (!MAP.d.onPlates) return;
  const plates = []; MAP.tiles.forEach((r, y) => r.forEach((c, x) => { if (c === 'p') plates.push([x, y]); }));
  const all = plates.length && plates.every(([x, y]) => MAP.ents.some(e => e.def.t === 'block' && e.x === x && e.y === y));
  if (all) run(MAP.d.onPlates);
}
async function onStep() {
  const k = S.x + ',' + S.y;
  if (MAP.links[k]) { const L = MAP.links[k]; AU.sfx('door'); await warp(L.to, { id: L.id || L.key }); return; }
  const tr = MAP.ents.find(e => e.def.t === 'trig' && e.x === S.x && e.y === S.y && visible(e));
  if (tr) { await run(() => tr.def.run(tr)); return; }
  explore();
  const t = tileAt(S.x, S.y);
  if (t === '*') { P.sliding = true; P.forced = true; if (tryMove(P.dir)) return; P.sliding = false; P.forced = false; AU.sfx('step'); return; }
  P.sliding = false;
  if ('^v<>'.includes(t) && t) {
    const d = { '^': 'u', 'v': 'd', '<': 'l', '>': 'r' }[t];
    AU.sfx('wind'); const sd = P.dir; if (tryMove(d)) { P.dir = sd; P.forced = true; return; }
  }
  P.forced = false;
  const en = MAP.d.enc;
  if (en && !S.flags.noenc && (en.all || t === ',') && !(en.cond && !en.cond())) {
    S.encSteps -= OPT.enc;
    if (S.encSteps <= 0) { S.encSteps = 10 + Math.floor(Math.random() * (en.gap || 18)); const gs = ENC[en.fn ? en.fn(S.x, S.y) : en.area]; await run(() => battle(gs[Math.floor(Math.random() * gs.length)], MAP.d.sea ? { music: 'seabattle', bg: 'sea', sea: 1 } : {})); }
  }
}
function interact() {
  const [dx, dy] = DIRS[P.dir]; let tx = S.x + dx, ty = S.y + dy;
  let e = MAP.ents.find(e => e.def.t === 'dig' && visible(e) && !flag('c_' + e.def.id) && flag('pips') && !flag('pips_weg') && ((e.x === S.x && e.y === S.y) || (e.x === tx && e.y === ty)));
  if (e) { run(() => digUp(e)); return; }
  e = entAt(tx, ty);
  if (!e && tileAt(tx, ty) === 'q') e = entAt(tx + dx, ty + dy);
  if (!e && MAP.d.sea) { run(seaMenu); return; }
  if (!e) { const t = tileAt(tx, ty); if (MAP.d.look && MAP.d.look[t]) run(() => say(null, MAP.d.look[t])); return; }
  const d = e.def;
  if (d.t === 'npc' || d.t === 'mon') { if (!d.noFace) e.dir = { u: 'd', d: 'u', l: 'r', r: 'l' }[P.dir]; }
  run(async () => {
    if (d.t === 'chest') {
      if (flag('c_' + d.id)) { await say(null, 'Die Truhe ist leer.'); return; }
      setf('c_' + d.id); S.st.chest++; if (d.charm) await giveCharm(d.charm); else await give(d.item, d.n || 1); if (d.after) await d.after(); return;
    }
    if (d.t === 'save') { await saveCrystal(); return; }
    if (d.t === 'fish') { await fishing(d.pool || 'hafen'); return; }
    if (d.t === 'bottle') { await getBottle(d.n); return; }
    if (d.t === 'tide') { await blowTide(); return; }
    if (d.t === 'sign') { await say(null, d.text); return; }
    if (d.talk) { if (typeof d.talk === 'string') await say(d.name, d.talk); else await d.talk(e); }
    else if (d.use) await d.use(e);
  });
}
function update(dt) {
  T += dt;
  if (S && (mode === 'field' || mode === 'battle')) { S.time += dt; if (!busy) S.clock = ((S.clock || 0) + dt / 600) % 1; }
  if (shakeT > 0) shakeT -= dt; if (flashT > 0) flashT -= dt;
  if (mode !== 'field' || !MAP) return;
  // player
  if (P.prog < 1) {
    P.prog = Math.min(1, P.prog + dt / (P.forced ? STEP_T * .6 : MAP.d.sea ? .125 - .02 * S.ship.segel : STEP_T)); P.walkT += dt;
    if (P.prog >= 1) { P.x = S.x; P.y = S.y; run(onStep); }
  }
  if (P.prog >= 1 && !busy && !uiStack.length) {
    const d = MINI ? null : held.has('up') ? 'u' : held.has('down') ? 'd' : held.has('left') ? 'l' : held.has('right') ? 'r' : null;
    if (d) { if (!tryMove(d)) P.walkT = 0; } else P.walkT = 0;
  }
  P.frame = P.prog < 1 ? Math.floor(P.walkT * 8) % 4 : 0;
  // ents
  for (const e of MAP.ents) {
    if (e.prog < 1) { e.prog = Math.min(1, e.prog + dt / (e.spd || STEP_T * 1.6)); e.frame = Math.floor(e.prog * 4) % 4; if (e.prog >= 1) e.frame = 0; continue; }
    if (e.def.patrol) { patrol(e, dt); continue; }
    if (e.def.wander && !busy && visible(e)) {
      e.wt -= dt;
      if (e.wt <= 0) {
        e.wt = 1.5 + Math.random() * 3; const ds = 'udlr'[Math.floor(Math.random() * 4)], [dx, dy] = DIRS[ds];
        const nx = e.x + dx, ny = e.y + dy; e.dir = ds;
        if (Math.abs(nx - e.hx) <= 2 && Math.abs(ny - e.hy) <= 2 && walkable(nx, ny) && !MAP.links[nx + ',' + ny] && !(nx === S.x && ny === S.y) && !(nx === P.fx && ny === P.fy)) { e.fx = e.x; e.fy = e.y; e.x = nx; e.y = ny; e.prog = 0; }
      }
    }
  }
}
function moveEnt(e, path, spd) {
  return new Promise(async res => {
    for (const ch of path) {
      if (ch === '.') { await sleep(200); continue; }
      const [dx, dy] = DIRS[ch]; e.dir = ch; e.fx = e.x; e.fy = e.y; e.x += dx; e.y += dy; e.prog = 0; e.spd = spd || STEP_T * 1.6;
      while (e.prog < 1) await sleep(16);
    }
    res();
  });
}
function ent(key) { return MAP.ents.find(e => e.key === key); }
async function walkTo(key, path, spd) { await moveEnt(ent(key), path, spd); }
async function walkP(path) {
  for (const ch of path) {
    const [dx, dy] = DIRS[ch]; P.dir = ch; trail.unshift({ x: S.x, y: S.y, dir: ch }); trail.length = 6;
    P.fx = S.x; P.fy = S.y; S.x += dx; S.y += dy; P.prog = 0;
    while (P.prog < 1) await sleep(16);
  }
}
function faceP(d) { P.dir = d; }
function hideEnt(key) { const e = ent(key); if (e) { e.x = -99; e.y = -99; } }

// ---------- draw ----------
function camera() {
  const px = (P.fx + (S.x - P.fx) * P.prog) * TS, py = (P.fy + (S.y - P.fy) * P.prog) * TS;
  const mw = MAP.w * TS, mh = MAP.h * TS;
  let cxp = mw <= W ? (mw - W) / 2 : clamp(px + 8 - W / 2, 0, mw - W);
  let cyp = mh <= H ? (mh - H) / 2 : clamp(py + 8 - H / 2, 0, mh - H);
  return [Math.round(cxp), Math.round(cyp), px, py];
}
function drawField() {
  const [cx0, cy0, px, py] = camera(); let ox = cx0, oy = cy0;
  if (shakeT > 0) { ox += Math.round((Math.random() - .5) * 6); oy += Math.round((Math.random() - .5) * 6); }
  cx.fillStyle = '#0a0814'; cx.fillRect(0, 0, W, H);
  const th = MAP.d.theme || 'village';
  const x0 = Math.floor(ox / TS), y0 = Math.floor(oy / TS);
  for (let y = y0; y <= y0 + H / TS + 1; y++) for (let x = x0; x <= x0 + W / TS + 1; x++) {
    if (x < 0 || y < 0 || x >= MAP.w || y >= MAP.h) continue;
    cx.drawImage(tileImg(eff(MAP.tiles[y][x]), th, x, y, T), x * TS - ox, y * TS - oy);
  }
  // sprites list
  const list = [];
  for (const e of MAP.ents) {
    if (!visible(e) || e.def.t === 'trig' || e.def.t === 'dig' || e.def.hidden) continue;
    const ex = (e.fx + (e.x - e.fx) * e.prog) * TS, ey = (e.fy + (e.y - e.fy) * e.prog) * TS;
    list.push({ y: ey, f: () => drawEnt(e, ex - ox, ey - oy) });
  }
  if (MAP.d.sea) {
    list.push({ y: py + 4, f: () => { const bob = Math.sin(T * 2.6) > 0 ? 1 : 0, X = Math.round(px - ox) - 4, Y = Math.round(py - oy) - 8 + bob; if (P.prog < 1) { cx.fillStyle = '#ffffff90'; const [dx, dy] = DIRS[P.dir]; for (let i = 1; i < 4; i++) cx.fillRect(px - ox + 5 - dx * (6 + i * 6) + (dy ? -i * 2 : 0), py - oy + 9 - dy * (6 + i * 6) + (dx ? -i : 0), dy ? 6 + i * 4 : 5, dx ? 2 + i * 2 : 2); } cx.drawImage(shipSprite(P.dir, Math.max(S.ship.rumpf, S.ship.segel)), X, Y); } });
  } else {
  // followers
  const fol = S.party.slice(1).map(m => m.id); if (flag('pips') && !flag('pips_weg')) fol.push('pips');
  for (let i = fol.length; i >= 1; i--) {
    const a = trail[i], b = trail[i - 1]; if (!a || !b) continue;
    const pr = P.prog, fx = (a.x + (b.x - a.x) * pr) * TS, fy = (a.y + (b.y - a.y) * pr) * TS;
    if (Math.abs(fx - px) < 1 && Math.abs(fy - py) < 1) continue;
    const id = fol[i - 1], dir = b.dir || 'd';
    list.push({ y: fy - .1 * i, f: () => {
      shadow(fx - ox, fy - oy); if (id === 'orla') cx.globalAlpha = .78 + Math.sin(T * 2) * .1;
      if (id === 'pips') { cx.drawImage(pipsSprite(dir, P.prog < 1 ? P.frame : 0), Math.round(fx - ox), Math.round(fy - oy) - 2); if (digNear()) bubble(fx - ox + 8, fy - oy - 6, '!'); }
      else cx.drawImage(personSprite(HEROES[id].look, dir, P.prog < 1 ? P.frame : 0), fx - ox, fy - oy - 4 + (id === 'orla' ? Math.round(Math.sin(T * 3)) - 1 : 0));
      cx.globalAlpha = 1;
    } });
  }
  list.push({ y: py, f: () => { shadow(px - ox, py - oy); cx.drawImage(personSprite(HEROES.mika.look, P.dir, P.frame), Math.round(px - ox), Math.round(py - oy) - 4); } });
  }
  list.sort((a, b) => a.y - b.y).forEach(s => s.f());
  if (MAP.d.overlay) MAP.d.overlay(cx, ox, oy);
  drawSky(ox, oy);
  if (flashT > 0) { cx.globalAlpha = Math.min(1, flashT * 3); cx.fillStyle = flashC; cx.fillRect(0, 0, W, H); cx.globalAlpha = 1; }
}
function shadow(x, y) { cx.fillStyle = 'rgba(0,0,0,.25)'; cx.fillRect(x + 3, y + 13, 10, 3); }
const objCache = {};
function drawEnt(e, x, y) {
  const d = e.def; x = Math.round(x); y = Math.round(y);
  let img;
  if (d.t === 'port') { cx.drawImage(objCache.port || (objCache.port = objSprite('port')), x, y); if (S.goal && S.goal === d.id && Math.sin(T * 5) > -.3) bubble(x + 8, y - 3, '!'); return; }
  if (d.t === 'tide') { const k = MAP.tide ? 'tide1' : 'tide0'; cx.drawImage(objCache[k] || (objCache[k] = objSprite(k)), x, y); return; }
  if (d.t === 'fish') { if (Math.sin(T * 3 + e.x) > -.6) cx.drawImage(objCache.fishspot || (objCache.fishspot = objSprite('fishspot')), x, y); return; }
  if (d.t === 'bottle') { cx.drawImage(objCache.bottle || (objCache.bottle = objSprite('bottle')), x, y + Math.round(Math.sin(T * 2))); return; }
  if (d.t === 'pipe') { const k = 'pipe' + d.val(); cx.drawImage(objCache[k] || (objCache[k] = objSprite(k)), x, y); return; }
  if (d.t === 'otter') { cx.drawImage(pipsSprite(e.dir, Math.floor(T * 2)), x, y); return; }
  if (d.t === 'boat') { cx.drawImage(shipSprite(d.dir || 'r', d.dark ? 0 : Math.max(S.ship ? S.ship.rumpf : 0, S.ship ? S.ship.segel : 0), d.dark), x - 12, y - 18 + (Math.sin(T * 2) > 0 ? 1 : 0), 40, 40); return; }
  if (d.t === 'npc') { if (d.ghost) cx.globalAlpha = .75; if (d.guard && !d.still) drawCone(e, x, y); shadow(x, y); img = personSprite(d.look, e.dir, e.frame); cx.drawImage(img, x, y - 4); cx.globalAlpha = 1; if (e.lit > T) bubble(x + 8, y - 6, '♪'); return; }
  if (d.t === 'mon') {
    const m = monSprite(d.spr, d.pal); const bob = Math.round(Math.sin(T * 3 + e.x) * 1);
    if (d.big) { cx.drawImage(m, x - 10, y - 22 + bob, 36, 36); } else cx.drawImage(m, x - 1, y - 3 + bob); return;
  }
  let k = d.t;
  if (d.t === 'chest') k = flag('c_' + d.id) ? 'chestopen' : 'chest';
  if (d.t === 'lever') k = (d.state ? d.state() : false) ? 'lever1' : 'lever0';
  if (d.t === 'stone') k = 'stone' + d.note + (e.lit > T ? 'x' : '');
  if (d.t === 'item') k = d.spr;
  if (d.t === 'save') { const ph = Math.floor(T * 8) % 16; k = 'save' + ph; img = objCache[k] || (objCache[k] = objSprite('save', ph / 8 * Math.PI / 3 * 2)); }
  img = img || objCache[k] || (objCache[k] = objSprite(k.startsWith('stone') ? k.replace('x', '') : k, k.endsWith('x')));
  cx.drawImage(img, x, y); if (e.lit > T && d.t !== 'stone') { bubble(x + 8, y - 4, '♪'); }
}

// ---------- main loop ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  try {
    update(dt);
    if (mode === 'field' && MAP) { drawField(); if (MINI) MINI.draw(cx, dt); }
    else if (mode === 'battle') drawBattle(dt);
    else if (mode === 'title' || mode === 'credits') drawTitleBg(dt);
  } catch (e) { console.error(e); }
  requestAnimationFrame(frame);
}

// ---------- title background: open sea at dusk ----------
const stars = Array.from({ length: 60 }, () => ({ x: Math.random() * W, y: Math.random() * 110, s: Math.random() }));
const notes = Array.from({ length: 12 }, () => ({ x: Math.random() * W, y: Math.random() * H, v: 8 + Math.random() * 14, c: ['#f4e04a', '#f06a8a', '#6ad0f0', '#60d080', '#c07af0'][Math.floor(Math.random() * 5)] }));
function drawTitleBg(dt) {
  const g = cx.createLinearGradient(0, 0, 0, 140); g.addColorStop(0, '#14123a'); g.addColorStop(.55, '#5a3a78'); g.addColorStop(1, '#f0906a');
  cx.fillStyle = g; cx.fillRect(0, 0, W, 142);
  for (const s of stars) { cx.fillStyle = `rgba(255,255,255,${(.3 + .6 * Math.abs(Math.sin(T * (1 + s.s * 2) + s.x))) * (1 - s.y / 120)})`; cx.fillRect(s.x | 0, s.y | 0, 1, 1); }
  cx.fillStyle = '#ffe0a0'; cx.beginPath(); cx.arc(232, 134, 18, Math.PI, 0); cx.fill();
  cx.fillStyle = '#3a2454'; for (let x = 0; x < 96; x += 2) { const h = 18 * Math.sin(x / 96 * Math.PI) + Math.sin(x / 7) * 2; cx.fillRect(x, 142 - h, 2, h); }
  cx.fillStyle = '#2a1840'; cx.fillRect(44, 92, 9, 36); cx.fillRect(41, 88, 15, 5); cx.fillRect(44, 80, 9, 8); const la = T * .7, lx = 48.5, ly = 84;
  cx.fillStyle = '#fff0b0'; cx.fillRect(45, 82, 7, 5); cx.fillStyle = 'rgba(255,240,176,.16)'; cx.beginPath(); cx.moveTo(lx, ly); cx.lineTo(lx + Math.cos(la) * 300, ly + Math.sin(la) * 40 - 16); cx.lineTo(lx + Math.cos(la) * 300, ly + Math.sin(la) * 40 + 16); cx.fill();
  for (let r = 0; r < 14; r++) { const y = 140 + r * r * .55, h = 9 + r; cx.fillStyle = `hsl(${232 - r * 1.5} ${46 + r}% ${30 - r * 1.3}%)`; cx.fillRect(0, y, W, h); cx.fillStyle = `rgba(255,190,140,${.35 - r * .02})`; for (let i = 0; i < 9; i++) { const x = ((i * 43 + r * 29 + Math.sin(T * .7 + r) * 14) % 340) - 10; cx.fillRect(x | 0, (y + Math.sin(T * 1.6 + i + r)) | 0, 8 + r, 1); } }
  const sy = 150 + Math.sin(T * 1.4) * 2; cx.drawImage(shipSprite('r', 1), 136, sy | 0, 48, 48);
  for (const n of notes) { n.y -= n.v * dt; n.x += Math.sin(T + n.v) * .2; if (n.y < -10) { n.y = H + 10; n.x = Math.random() * W; } cx.fillStyle = n.c; cx.fillRect(n.x | 0, n.y | 0, 3, 3); cx.fillRect((n.x | 0) + 2, (n.y | 0) - 6, 1, 6); cx.fillRect((n.x | 0) + 2, (n.y | 0) - 6, 3, 1); }
}

// ---------- menus ----------
function hpbar(v, m, cls = '') { return `<div class="bar ${cls}"><i style="width:${clamp(v / m * 100, 0, 100)}%"></i></div>`; }
function memberCard(m) {
  const h = HEROES[m.id];
  return `<div class="card"><div class="cn">${esc(m.id === 'mika' ? S.pname : h.name)} <small>Lv ${m.lv}</small></div>
  <div class="cr">KP ${m.hp}/${stat(m, 'hp')}</div>${hpbar(m.hp, stat(m, 'hp'))}
  <div class="cr">MP ${m.mp}/${stat(m, 'mp')}</div>${hpbar(m.mp, stat(m, 'mp'), 'mp')}
  <div class="cs">ANG ${stat(m, 'atk')} · VER ${stat(m, 'def')} · MAG ${stat(m, 'mag')} · TEM ${stat(m, 'spd')}</div>
  <div class="cs">EP bis Lv ${m.lv + 1}: ${Math.max(0, need(m.lv) - m.xp)}</div>
  <div class="cs">${GEAR.wpn[m.wpn]} · ${GEAR.arm[m.arm]}${m.acc ? ' · ' + CHARMS[m.acc].name : ''}</div></div>`;
}
function fmtTime(s) { s = Math.floor(s); return `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}`; }
function targetList(t) {
  if (t === 'dead') return S.party.filter(m => m.hp <= 0);
  return S.party.filter(m => m.hp > 0);
}
async function pickMember(list, title) {
  if (!list.length) { toast('Kein gültiges Ziel.'); return null; }
  const i = await pick(list.map(m => ({ label: (m.id === 'mika' ? S.pname : HEROES[m.id].name), right: `KP ${m.hp}/${stat(m, 'hp')} MP ${m.mp}` })), { cls: 'pos-sub', title });
  return i < 0 ? null : list[i];
}
function applyItem(id, m) {
  const it = ITEMS[id];
  if (it.use === 'heal') { const a = Math.min(it.val, stat(m, 'hp') - m.hp); m.hp += a; return a; }
  if (it.use === 'mp') { const a = Math.min(it.val, stat(m, 'mp') - m.mp); m.mp += a; return a; }
  if (it.use === 'revive') { m.hp = Math.max(1, Math.round(stat(m, 'hp') * it.val)); return m.hp; }
  return 0;
}
async function itemMenu() {
  let idx = 0;
  while (true) {
    const ids = Object.keys(S.inv).filter(k => S.inv[k] > 0 && ITEMS[k]).sort((a, b) => (ITEMS[a].key || 0) - (ITEMS[b].key || 0));
    if (!ids.length) { toast('Keine Gegenstände.'); return; }
    const d = panel('', 'pos-desc');
    const i = await pick(ids.map(k => ({ label: ITEMS[k].name, right: ITEMS[k].key ? '★' : '×' + S.inv[k] })), { cls: 'pos-sub tall', title: 'Gegenstände', index: idx, onMove: j => d.textContent = ITEMS[ids[j]].desc });
    d.remove(); if (i < 0) return; idx = i;
    const id = ids[i], it = ITEMS[id];
    if (it.fish) { toast('Roher Fisch. Smutje macht daraus etwas Gutes!'); continue; }
    if (it.food) { S.meal = { k: it.food, v: it.val, n: it.n || 8, name: it.name }; take(id); for (const m of S.party) if (m.hp > 0) m.hp = Math.min(stat(m, 'hp'), m.hp + Math.round(stat(m, 'hp') * (it.heal || .5))); AU.sfx('heal'); toast(`${it.name}: ${it.eff} für ${S.meal.n} Kämpfe!`, 2600); trophy('gourmet', 0); continue; }
    if (it.key || it.use === 'bomb' || it.use === 'har') { toast(it.key ? 'Ein wichtiger Gegenstand.' : 'Nur im Kampf.'); continue; }
    if (it.use === 'elixir') { for (const m of S.party) { m.hp = stat(m, 'hp'); m.mp = stat(m, 'mp'); } take(id); AU.sfx('heal'); toast('Alle vollständig geheilt!'); continue; }
    const m = await pickMember(it.t === 'dead' ? targetList('dead') : S.party.filter(x => x.hp > 0), it.name);
    if (!m) continue; const a = applyItem(id, m); take(id); AU.sfx('heal'); toast(`${it.name}: +${a}`);
  }
}
async function skillMenu() {
  const m = S.party.length > 1 ? await pickMember(S.party, 'Wessen Fähigkeiten?') : S.party[0]; if (!m) return;
  while (true) {
    const sk = skillsOf(m), d = panel('', 'pos-desc');
    const i = await pick(sk.map(s => ({ label: s.name, right: s.mp + ' MP', disabled: !(s.heal || s.revive) || m.mp < s.mp || m.hp <= 0 })), { cls: 'pos-sub tall', title: (m.id === 'mika' ? S.pname : HEROES[m.id].name) + ' · MP ' + m.mp, onMove: j => d.textContent = sk[j].desc });
    d.remove(); if (i < 0) return;
    const s = sk[i];
    if (s.t === 'party') { for (const x of S.party) if (x.hp > 0) x.hp = Math.min(stat(x, 'hp'), x.hp + Math.round(stat(m, 'mag') * s.heal * 2.2)); }
    else { const tg = await pickMember(s.revive ? targetList('dead') : targetList(), s.name); if (!tg) continue; if (s.revive) tg.hp = Math.round(stat(tg, 'hp') * s.revive); else tg.hp = Math.min(stat(tg, 'hp'), tg.hp + Math.round(stat(m, 'mag') * s.heal * 2.6)); }
    m.mp -= s.mp; AU.sfx('heal');
  }
}
function slotKey(i) { return 'klangsplitter2_slot_' + i; }
function readSlot(i) { try { return JSON.parse(localStorage.getItem(slotKey(i))); } catch (e) { return null; } }
function slotLabel(i) {
  const s = readSlot(i);
  if (!s) return { label: `Platz ${i}: – leer –` };
  return { label: `Platz ${i}: ${s.pname} Lv${s.party[0].lv} · ${(M[s.map] && M[s.map].name) || ''}`, right: fmtTime(s.time) };
}
async function saveMenu() {
  const i = await pick([1, 2, 3].map(slotLabel), { cls: 'pos-sub wide', title: 'Speichern auf…' });
  if (i < 0) return false;
  try { S.saved = Date.now(); localStorage.setItem(slotKey(i + 1), JSON.stringify(S)); localStorage.setItem('klangsplitter2_last', String(i + 1)); AU.sfx('save'); toast('Gespeichert auf Platz ' + (i + 1) + '!'); return true; }
  catch (e) { toast('Speichern nicht möglich (Browser-Speicher blockiert).', 3000); return false; }
}
async function loadMenu() {
  const i = await pick([1, 2, 3].map(slotLabel), { cls: 'pos-sub wide', title: 'Spielstand laden' });
  if (i < 0) return false; const s = readSlot(i + 1); if (!s) { toast('Dieser Platz ist leer.'); return false; }
  await startFromSave(s); return true;
}
async function optionsMenu() {
  let idx = 0;
  while (true) {
    const lv = v => '■'.repeat(Math.round(v * 10)) + '□'.repeat(10 - Math.round(v * 10));
    const i = await pick([{ label: 'Musik', right: lv(OPT.music) }, { label: 'Effekte', right: lv(OPT.sfx) }, { label: 'Textgeschwindigkeit', right: OPT.text > 60 ? 'Sofort' : OPT.text > 30 ? 'Schnell' : 'Normal' }, { label: 'Zufallskämpfe', right: OPT.enc < 1 ? 'Selten' : 'Normal' }, { label: 'Schwierigkeit', right: S ? DIFF[S.diff].n : '–', disabled: !S }, 'Fertig'], { cls: 'pos-sub wide', title: 'Optionen (OK = ändern)', index: idx });
    if (i < 0 || i === 5) break; idx = i;
    if (i === 0) { OPT.music = (Math.round(OPT.music * 10) + 1) % 11 / 10; AU.setVol('music', OPT.music); }
    if (i === 1) { OPT.sfx = (Math.round(OPT.sfx * 10) + 1) % 11 / 10; AU.setVol('sfx', OPT.sfx); AU.sfx('ok'); }
    if (i === 2) OPT.text = OPT.text > 60 ? 28 : OPT.text > 30 ? 200 : 50;
    if (i === 3) OPT.enc = OPT.enc < 1 ? 1 : .5;
    if (i === 4) S.diff = (S.diff + 1) % 3;
    try { localStorage.setItem('klangsplitter2_opt', JSON.stringify(OPT)); } catch (e) { }
  }
}
async function saveCrystal() {
  AU.sfx('heal'); healAll(); flash('#fff4c0', .3);
  await say(null, 'Der Klangkristall summt warm. Dein Team ist vollständig geheilt.', true);
  const c = await ask(['Spiel speichern', 'Weiter']);
  if (c === 0) await saveMenu();
}
async function shop(list, who = 'Händler') {
  let idx = 0;
  while (true) {
    const d = panel(`Gold: ${S.gold}`, 'pos-desc');
    const i = await pick(list.map(k => ({ label: ITEMS[k].name, right: ITEMS[k].price + 'G' + (S.inv[k] ? ` (${S.inv[k]})` : '') })), { cls: 'pos-sub tall', title: who + ' – Kaufen', index: idx, onMove: j => d.textContent = `Gold: ${S.gold} · ${ITEMS[list[j]].desc}` });
    d.remove(); if (i < 0) return; idx = i;
    const it = ITEMS[list[i]];
    if (S.gold < it.price) { AU.sfx('back'); toast('Nicht genug Gold.'); continue; }
    S.gold -= it.price; addItem(list[i]); AU.sfx('chest'); toast(`${it.name} gekauft!`);
  }
}
async function smith(maxT) {
  while (true) {
    const opts = []; const acts = [];
    for (const m of S.party) for (const k of ['wpn', 'arm']) {
      const t = m[k] + 1; const nm = (m.id === 'mika' ? S.pname : HEROES[m.id].name);
      if (t > 7) continue;
      opts.push({ label: `${nm}: ${GEAR[k][t]}`, right: t > maxT ? 'hier nicht' : GEARCOST[t] + 'G', disabled: t > maxT }); acts.push([m, k, t]);
    }
    if (!opts.length) { toast('Alles bestens ausgerüstet!'); return; }
    const d = panel(`Gold: ${S.gold}`, 'pos-desc');
    const i = await pick(opts, { cls: 'pos-sub tall wide', title: 'Schmiede – Verbessern', onMove: () => { } });
    d.remove(); if (i < 0) return;
    const [m, k, t] = acts[i];
    if (S.gold < GEARCOST[t]) { AU.sfx('back'); toast('Nicht genug Gold.'); continue; }
    S.gold -= GEARCOST[t]; m[k] = t; if (k === 'arm') m.hp = Math.min(stat(m, 'hp'), m.hp + 12); AU.sfx('lvl'); toast(`${GEAR[k][t]} geschmiedet!`);
  }
}
async function inn(cost, who) {
  await say(who, `Eine Nacht kostet ${cost} Gold. Möchtet ihr euch ausruhen?`, true);
  const c = await ask(['Ja, gern', 'Nein danke']);
  if (c !== 0) return;
  if (S.gold < cost) { await say(who, 'Oh je, da fehlt wohl etwas Gold.'); return; }
  S.gold -= cost; await fade(1, 500); healAll(); AU.sfx('save'); await sleep(800); await fade(0, 500);
  await say(who, 'Guten Morgen! Ihr seht erholt aus.');
}

// ---------- game flow ----------
async function startFromSave(s) {
  S = s; S.flags = S.flags || {}; norm(S); MINI = null;
  for (const m of S.party) { delete m.buff; delete m.st; }
  hideTitle(); mode = 'field'; busy = 0; uiStack.length = 0; $('#lists').innerHTML = ''; hideDlg(); $('#battle').classList.add('hidden'); await fade(1, 200);
  loadMap(S.map, { x: S.x, y: S.y }); snapshot = JSON.stringify(S);
  fade(0, 400); banner(M[S.map].name || '');
}
function nameEntry(title = 'Wie heißt du?', def = 'Mika', max = 10) {
  return new Promise(res => {
    const p = panel(`<div class="ltitle">${title}</div><input id="nm" maxlength="${max}" value="${esc(def)}" autocomplete="off"><div class="hint">Enter = Start · Esc = Zurück</div><div class="btns"><button id="nmok">Los geht's</button></div>`, 'pos-name');
    const inp = p.querySelector('#nm'); inp.focus(); inp.select();
    const fin = v => { pop(); p.remove(); res(v); };
    const go = () => fin((inp.value.trim() || def).slice(0, max));
    const pop = pushUI(k => { if (k === 'ok') go(); if (k === 'cancel') fin(null); });
    p.querySelector('#nmok').onclick = go;
    inp.addEventListener('keydown', e => { if (e.key === 'Escape') fin(null); });
  });
}
async function gameOver() {
  music('sad'); mode = 'over';
  cx.fillStyle = '#000'; cx.fillRect(0, 0, W, H);
  const p = panel(`<div class="big">Die Stille hat gesiegt…</div><p>Aber ein Echo verklingt nie ganz.</p>`, 'pos-over');
  const i = await pick(['Nochmal versuchen', 'Spielstand laden', 'Zum Titel'], { cls: 'pos-overmenu', cancel: false });
  p.remove();
  if (i === 0 && snapshot) { const s0 = JSON.parse(snapshot); await startFromSave(s0); healAll(); return; }
  if (i === 1) { if (await loadMenu()) return; }
  toTitle();
}
function hideTitle() { $('#title').classList.add('hidden'); }
function toTitle() {
  uiStack.length = 0; $('#lists').innerHTML = ''; hideDlg(); busy = 0;
  mode = 'title'; S = null; MINI = null; updateSat(); music('title'); $('#title').classList.remove('hidden'); fade(0, 300); titleMenu();
}
let titleBusy = false;
async function titleMenu() {
  if (titleBusy) return; titleBusy = true;
  while (mode === 'title') {
    const any = [1, 2, 3].some(i => readSlot(i));
    const opts = [{ label: 'Fortsetzen', disabled: !any }, 'Neues Spiel', 'Laden', 'Optionen', 'Credits'];
    const i = await pick(opts, { cls: 'pos-title', cancel: false, index: any ? 0 : 1 });
    if (i === 0) { let l = +(localStorage.getItem('klangsplitter2_last') || 0); const s = readSlot(l) || readSlot(1) || readSlot(2) || readSlot(3); if (s) { await startFromSave(s); break; } }
    if (i === 1) { await newGame(); if (mode !== 'title') break; }
    if (i === 2) { if (await loadMenu()) break; }
    if (i === 3) await optionsMenu();
    if (i === 4) await credits(false);
  }
  titleBusy = false;
}
