// ===== Klangsplitter 2 extras: save import, menus, map, ship, fishing, cooking, minigames, trophies =====

// ---------- state ----------
function norm(s) {
  const d = { inv: {}, flags: {}, gold: 0, tides: {}, seen: {}, best: {}, fishd: {}, bottles: {}, troph: {}, charms: [], mel: [], ports: {}, har: 0, clock: .05, diff: 1, pipsLv: 1, pipsXp: 0, goal: null, encSteps: 15, time: 0 };
  for (const k in d) if (s[k] === undefined) s[k] = d[k];
  s.ship = Object.assign({ name: 'Kleine Welle', x: 14, y: 30, rumpf: 0, segel: 0, glocke: 0 }, s.ship || {});
  s.st = Object.assign({ win: 0, chest: 0, mel: 0, perf: 0, fish: 0, dig: 0, maxDmg: 0, cook: 0, rhythm: 0, race: 0, shell: 0, tide: 0 }, s.st || {});
  return s;
}
const crew = id => !!flag('crew_' + id);
const isNight = () => S && S.clock > .62 && S.clock < .92;

// ---------- import from part 1 ----------
function ks1Code(s) { const lv = s.party[0].lv, n = Object.keys(s.flags).filter(k => k.startsWith('nb_')).length, e = s.flags.end ? 1 : 0; return `KS1-${lv}-${n}-${e}-${(lv * 7 + n * 13 + e * 31) % 97}`; }
function parseKs1(c) { const m = /^KS1-(\d{1,2})-([0-8])-([01])-(\d{1,2})$/.exec(String(c).trim().toUpperCase()); if (!m) return null; const [lv, n, e, k] = m.slice(1).map(Number); return (lv * 7 + n * 13 + e * 31) % 97 === k && lv >= 1 && lv <= 99 ? { lv, n, e } : null; }
function findKs1() {
  let best = null;
  for (const i of [1, 2, 3]) try { const s = JSON.parse(localStorage.getItem('klangsplitter_slot_' + i)); if (s && s.party) { const r = parseKs1(ks1Code(s)); r.name = s.pname; if (!best || r.e * 100 + r.lv > best.e * 100 + best.lv) best = r; } } catch (e) { }
  return best;
}
async function newGame() {
  const nm = await nameEntry(); if (nm == null) return;
  const df = await pick([{ label: 'Geschichte', right: 'leichte Kämpfe' }, { label: 'Normal', right: 'empfohlen' }, { label: 'Stürmisch', right: 'fordernd' }], { cls: 'pos-title wide', title: 'Schwierigkeit (jederzeit änderbar)', index: 1 }); if (df < 0) return;
  let ks = findKs1();
  if (ks) { const c = await pick([`Ja – ${ks.name}, Level ${ks.lv}${ks.e ? ', durchgespielt' : ''}`, 'Nein, ohne Bonus'], { cls: 'pos-title wide', title: 'Spielstand aus Teil 1 übernehmen?' }); if (c < 0) return; if (c === 1) ks = null; }
  else {
    const c = await pick(['Nein, direkt los', 'Ja, Code eingeben'], { cls: 'pos-title wide', title: 'Hast du Teil 1 gespielt?' }); if (c < 0) return;
    while (c === 1 && !ks) { const t = await nameEntry('Code aus Teil 1 (Optionen → Code für Teil 2)', 'KS1-', 20); if (t == null) break; ks = parseKs1(t); if (!ks) toast('Dieser Code stimmt nicht ganz.'); }
  }
  S = norm({ pname: nm, map: 'leucht_stube', x: 5, y: 4, party: [], gold: 50, diff: df, obj: 'Sprich mit Ada.', ks1: ks }); S.party = [newMember('mika', 1)]; S.inv = { trank: 3 };
  hideTitle(); mode = 'field'; await fade(1, 10);
  loadMap('leucht_stube', { x: 5, y: 4, dir: 'd' }); snapshot = JSON.stringify(S);
  await run(INTRO);
}

// ---------- small field helpers ----------
function bubble(x, y, ch) { x = Math.round(x); y = Math.round(y); cx.fillStyle = '#1a1020'; cx.fillRect(x - 5, y - 9, 10, 10); cx.fillStyle = '#fff8e0'; cx.fillRect(x - 4, y - 8, 8, 8); cx.fillRect(x - 1, y, 2, 2); cx.fillStyle = '#c83838'; if (ch === '!') { cx.fillRect(x - 1, y - 7, 2, 4); cx.fillRect(x - 1, y - 2, 2, 1); } else { cx.fillRect(x, y - 7, 1, 5); cx.fillRect(x, y - 7, 3, 1); cx.fillRect(x - 2, y - 3, 3, 2); } }
function digNear() { return MAP.ents.some(e => e.def.t === 'dig' && visible(e) && !flag('c_' + e.def.id) && Math.abs(e.x - S.x) + Math.abs(e.y - S.y) <= 3); }
async function digUp(e) {
  const d = e.def; AU.sfx('pips'); await say('Pips', 'Quiek! *buddel buddel buddel*'); AU.sfx('push'); shake(.2); setf('c_' + d.id); S.st.dig++;
  if (d.run) await d.run(); else if (d.charm) await giveCharm(d.charm); else if (d.bottle) await getBottle(d.bottle); else await give(d.item, d.n || 1); checkTrophies();
}
async function giveCharm(id) { if (!S.charms.includes(id)) S.charms.push(id); AU.sfx('chest'); await say(null, `Du erhältst den Talisman »${CHARMS[id].name}«! (${CHARMS[id].desc})|Anlegen kannst du ihn im Menü unter »Ausrüstung«.`); }
function explore() { const o = S.seen[MAP.id] = S.seen[MAP.id] || {}; const rx = MAP.d.sea ? 7 : 8, ry = 6; for (let y = Math.floor((S.y - ry) / 3); y <= (S.y + ry) / 3; y++) for (let x = Math.floor((S.x - rx) / 3); x <= (S.x + rx) / 3; x++) if (x >= 0 && y >= 0) o[x + '_' + y] = 1; }
const seenAt = (id, x, y) => S.seen[id] && S.seen[id][Math.floor(x / 3) + '_' + Math.floor(y / 3)];
async function blowTide() {
  if (!has('horn')) { await say(null, 'Eine riesige Muschel, in Stein gefasst. Sie wartet auf einen Ton.'); return; }
  AU.sfx('horn'); await sleep(350); MAP.tide = !MAP.tide; S.tides[MAP.id] = MAP.tide; S.st.tide++; AU.sfx(MAP.tide ? 'tideup' : 'tidedown'); shake(.7); flash(MAP.tide ? '#6ac0ff' : '#ffe0a0', .4); await sleep(700);
  toast(MAP.d.theme === 'lava' ? (MAP.tide ? 'Die Lava steigt!' : 'Die Lava sinkt!') : MAP.tide ? 'Flut!' : 'Ebbe!');
}
// guards with a cone of vision
function patrol(e, dt) {
  if (busy || MINI || !visible(e)) return;
  const [dx, dy] = DIRS[e.dir]; for (let i = 0; i <= 4; i++) { const x = e.x + dx * i, y = e.y + dy * i; if (i && SOLID.has(tileAt(x, y))) break; if (S.x === x && S.y === y) { held.clear(); run(() => caught(e)); return; } }
  if (e.pw > 0) { e.pw -= dt; return; }
  const p = e.def.patrol; e.pi = (e.pi || 0) % p.length; const c = p[e.pi];
  if (c === '.') { e.pw = .55; e.pi++; return; }
  if ('UDLR'.includes(c)) { e.dir = c.toLowerCase(); e.pw = .3; e.pi++; return; }
  const [mx, my] = DIRS[c], nx = e.x + mx, ny = e.y + my; e.dir = c; if (nx === S.x && ny === S.y) return;
  e.fx = e.x; e.fy = e.y; e.x = nx; e.y = ny; e.prog = 0; e.spd = .34; e.pi++;
}
function drawCone(e, x, y) { const [dx, dy] = DIRS[e.dir]; cx.fillStyle = `rgba(255,220,110,${.22 + Math.sin(T * 5) * .05})`; for (let i = 1; i <= 4; i++) { if (SOLID.has(tileAt(e.x + dx * i, e.y + dy * i))) break; cx.fillRect(x + dx * i * 16, y + dy * i * 16, 16, 16); } }

// ---------- sky, weather, light ----------
function drawSky(ox, oy) {
  const th = MAP.d.theme, inside = ['interior', 'cave', 'temple', 'deep', 'ship', 'dark', 'storm'].includes(th) || MAP.d.sky === false;
  if (!inside) {
    const c = S.clock; let a = 0, col = '18,20,70';
    if (c > .5 && c < .62) { a = (c - .5) / .12 * .3; col = '240,110,40'; } if (c >= .62 && c < .68) { a = .3 + (c - .62) / .06 * .18; col = '60,30,90'; } if (c >= .68 && c < .92) a = .48; if (c >= .92) { a = .48 * (1 - (c - .92) / .08); col = '80,50,110'; }
    if (a > 0) { cx.fillStyle = `rgba(${col},${a})`; cx.fillRect(0, 0, W, H); }
    if (c > .62 && c < .95) { const x0 = Math.floor(ox / 16), y0 = Math.floor(oy / 16); cx.globalCompositeOperation = 'lighter'; for (let y = y0; y <= y0 + 15; y++) for (let x = x0; x <= x0 + 20; x++) if ((MAP.tiles[y] || [])[x] === 'w') { cx.fillStyle = 'rgba(255,190,80,.5)'; cx.fillRect(x * 16 - ox + 5, y * 16 - oy + 5, 6, 5); cx.fillStyle = 'rgba(255,170,60,.12)'; cx.fillRect(x * 16 - ox - 6, y * 16 - oy + 2, 28, 24); } cx.globalCompositeOperation = 'source-over'; }
  }
  if (th === 'jungle') { for (let i = 0; i < 12; i++) { const x = ((i * 71 + T * 9) % 350) - 15 - (ox % 7), y = (i * 43 + T * 13 + Math.sin(T + i) * 8) % 250; cx.fillStyle = isNight() ? `rgba(220,255,120,${.4 + .5 * Math.sin(T * 3 + i)})` : i % 2 ? '#8ad06a' : '#e8d060'; cx.fillRect(x, y, 2, isNight() ? 2 : 1); } }
  if (th === 'moor') { const a = MAP.d.fog || (flag('v2') ? .06 : .16); cx.fillStyle = `rgba(226,234,238,${a * 1.2})`; cx.fillRect(0, 0, W, H); cx.fillStyle = `rgba(240,246,250,${a})`; for (let i = 0; i < 10; i++) { const x = ((i * 57 + T * 7) % 440) - 90 - (ox * .3 % 40), y = (i * 29) % 240; cx.fillRect(x, y, 84, 14); cx.fillRect(x + 12, y - 6, 48, 6); cx.fillRect(x + 20, y + 14, 50, 5); } }
  if (th === 'lava') { for (let i = 0; i < 18; i++) { const y = 240 - (i * 53 + T * (16 + i % 5 * 5)) % 250; cx.fillStyle = ['#ffb040', '#ff7030', '#ffe080'][i % 3]; cx.fillRect(((i * 67 - ox * .5) % 330 + 330) % 330 + Math.sin(T * 2 + i) * 5, y, 1 + i % 2, 1 + i % 2); } }
  if (th === 'ice' && MAP.d.sky !== false) { cx.fillStyle = '#ffffff'; for (let i = 0; i < 40; i++) cx.fillRect(((i * 61 + Math.sin(T + i) * 10 - ox * .6) % 330 + 330) % 330, (i * 37 + T * (18 + i % 4 * 7) - oy * .3 % 240 + 480) % 245, 1 + i % 2, 1 + i % 2); }
  if (th === 'deep') { cx.fillStyle = 'rgba(10,40,100,.2)'; cx.fillRect(0, 0, W, H); cx.fillStyle = 'rgba(190,240,255,.55)'; for (let i = 0; i < 16; i++) { const y = 240 - (i * 47 + T * (12 + i % 4 * 6)) % 250; cx.fillRect(((i * 73 - ox * .7) % 330 + 330) % 330 + Math.sin(T * 1.6 + i) * 4, y, 2, 2); } cx.fillStyle = 'rgba(160,220,255,.05)'; for (let i = 0; i < 5; i++) { cx.beginPath(); const x = i * 80 + Math.sin(T * .4 + i) * 20; cx.moveTo(x, 0); cx.lineTo(x + 24, 0); cx.lineTo(x - 30, 240); cx.lineTo(x - 80, 240); cx.fill(); } }
  if (th === 'storm' || (MAP.d.sea && stormy(S.x, S.y))) { cx.fillStyle = 'rgba(16,22,60,.28)'; cx.fillRect(0, 0, W, H); cx.fillStyle = 'rgba(190,210,255,.5)'; for (let i = 0; i < 46; i++) { const y = (i * 41 + T * 420) % 260 - 10; cx.fillRect((((i * 59 - T * 90) % 340) + 340) % 340, y, 1, 7); } if (Math.sin(T * 1.3) * Math.sin(T * 7.1) > .93) { cx.fillStyle = 'rgba(255,255,255,.35)'; cx.fillRect(0, 0, W, H); } }
  if (MAP.d.sea && flag('still') && !flag('end')) { cx.fillStyle = 'rgba(120,130,150,.10)'; cx.fillRect(0, 0, W, H); }
}
const stormy = (x, y) => { let n = 0; for (const [a, b] of [[0, 0], [5, 0], [-5, 0], [0, 5], [0, -5]]) if ((MAP.tiles[y + b] || [])[x + a] === '!') n++; return n > 1; };

// ---------- main menu ----------
async function openMenu() {
  AU.sfx('ok'); let idx = 0;
  const ACT = [['Karte', openMap], ['Team', teamPanel], ['Ausrüstung', gearMenu], ['Gegenstände', itemMenu], ['Fähigkeiten', skillMenu], ['Melodien', melPanel], ['Aufgaben', questMenu], ['Logbuch', logMenu], ['Speichern', saveMenu], ['Optionen', optionsMenu], ['Zum Titel', null]];
  while (true) {
    const h = S.clock * 24 + 6, hh = Math.floor(h) % 24;
    const info = panel(`<div class="mi"><b>${esc(MAP.d.name || '')}</b><span>Gold: ${S.gold}</span><span>Spielzeit: ${fmtTime(S.time)}</span><span>Uhrzeit: ${String(hh).padStart(2, '0')}:${String(Math.floor(h % 1 * 6) * 10).padStart(2, '0')} ${isNight() ? '☾' : '☀'}</span><span>Meeresstimmen: ${voices()}/5</span><span>Schiff: ${esc(S.ship.name)}</span>${S.meal ? `<span>Satt: ${esc(S.meal.name)} (${S.meal.n})</span>` : ''}</div><div class="mo">Ziel: ${esc(S.obj || '')}</div>`, 'pos-minfo');
    const i = await pick(ACT.map(a => a[0]), { cls: 'pos-menu', index: idx });
    info.remove(); if (i < 0) break; idx = i;
    if (ACT[i][1]) await ACT[i][1](); else { const c = await pick(['Abbrechen', 'Zum Titel (Ungespeichertes geht verloren)'], { cls: 'pos-sub wide' }); if (c === 1) { toTitle(); return; } }
  }
}
async function teamPanel() { const p = panel(`<div class="cards">${S.party.map(memberCard).join('')}</div>${flag('pips') ? `<div class="hint">Pips der Otter · Freundschaft ${S.pipsLv}/6 ${S.pipsLv < 6 ? `· noch ${pipsNeed() - S.pipsXp} Futterpunkte` : '· beste Freunde!'} ${flag('pips_weg') ? '· vermisst' : ''}</div>` : ''}`); await waitKey(); p.remove(); }
async function gearMenu() {
  while (true) {
    const m = S.party.length > 1 ? await pickMember(S.party, 'Talisman für …') : S.party[0]; if (!m) return;
    if (!S.charms.length) { toast('Du hast noch keine Talismane gefunden.'); return; }
    const d = panel('', 'pos-desc'), own = id => S.party.find(x => x.acc === id), list = [null, ...S.charms];
    const i = await pick(list.map(id => id ? { label: CHARMS[id].name, right: own(id) ? hname(own(id)) : '' } : { label: '– ablegen –' }), { cls: 'pos-sub tall', title: hname(m) + ': ' + (m.acc ? CHARMS[m.acc].name : 'kein Talisman'), onMove: j => d.textContent = list[j] ? CHARMS[list[j]].desc : 'Den Talisman abnehmen.' });
    d.remove(); if (i >= 0) { const id = list[i]; if (id && own(id)) own(id).acc = null; m.acc = id; for (const x of S.party) { x.hp = Math.min(x.hp, stat(x, 'hp')); x.mp = Math.min(x.mp, stat(x, 'mp')); } AU.sfx('ok'); toast(id ? `${hname(m)} trägt ${CHARMS[id].name}.` : 'Abgelegt.'); }
    if (S.party.length === 1) return;
  }
}
async function melPanel() {
  if (!flag('mel')) { toast('Du kennst noch keine Melodien.'); return; }
  const p = panel(`<div class="ltitle">Melodien ${S.mel.length}/${MELODIES.length}</div><div class="mlist big2">${MELODIES.map(x => S.mel.includes(x.id) ? `<div>${seqHtml(x.seq)}<em>${esc(x.name)}</em><small>${esc(x.desc)}</small></div>` : `<div class="off">${'<i class="nt">?</i>'.repeat(4)}<em>???</em><small>${x.secret ? 'Geheim. Man hört nur Gerüchte.' : 'Noch nicht gelernt.'}</small></div>`).join('')}</div><div class="hint">Im Kampf kostet eine Melodie 50 Harmonie. Triff den Takt für mehr Kraft.</div>`); await waitKey(); p.remove();
}
async function questMenu() {
  const qs = QUESTS.filter(q => q.show()).sort((a, b) => !!a.done() - !!b.done()).map(q => `<li class="${q.done() ? 'dn' : ''}"><b>${esc(q.name)}</b> – ${esc(q.done() ? 'Erledigt!' : q.desc())}</li>`).join('') || '<li>Noch keine Nebenaufgaben.</li>';
  const p = panel(`<div class="ltitle">Hauptziel</div><p>${esc(S.obj || '')}</p><div class="ltitle">Nebenaufgaben</div><ul class="ql">${qs}</ul>`); await waitScroll(p); p.remove();
}
function waitScroll(p) { return new Promise(res => { const pop = pushUI(k => { if (k === 'down') p.scrollTop += 60; else if (k === 'up') p.scrollTop -= 60; else if (k === 'ok' || k === 'cancel' || k === 'menu') { pop(); AU.sfx('back'); res(); } }); }); }
async function logMenu() {
  let idx = 0;
  while (true) {
    const i = await pick([{ label: 'Bestiarium', right: `${Object.keys(S.best).length}/${Object.keys(EN).length}` }, { label: 'Fischalbum', right: `${Object.keys(S.fishd).length}/${FISH.length}` }, { label: 'Flaschenpost', right: `${Object.keys(S.bottles).length}/${BOTTLES.length}` }, { label: 'Mannschaft', right: `${CREW.filter(c => crew(c.id)).length}/${CREW.length}` }, { label: 'Trophäen', right: `${Object.keys(S.troph).length}/${TROPHIES.length}` }], { cls: 'pos-sub wide', title: 'Logbuch', index: idx });
    if (i < 0) return; idx = i; let h = '';
    if (i === 0) h = `<div class="ltitle">Bestiarium</div><div class="grid">${Object.values(EN).map(e => S.best[e.id] ? `<div class="gi2"><canvas width="18" height="18" data-e="${e.id}"></canvas><b>${esc(e.name)}</b><small>×${S.best[e.id]} · schwach: ${ELN[e.weak] || '–'}</small></div>` : '<div class="gi2 off"><b>???</b></div>').join('')}</div>`;
    if (i === 1) h = `<div class="ltitle">Fischalbum</div><div class="grid">${FISH.map(f => S.fishd[f.id] ? `<div class="gi2"><i class="fi" style="background:${f.col}"></i><b>${esc(f.name)}</b><small>Rekord: ${S.fishd[f.id]} cm</small></div>` : `<div class="gi2 off"><b>???</b><small>${esc(POOLN[f.pool])}${f.night ? ' · nachts' : ''}</small></div>`).join('')}</div>`;
    if (i === 2) h = `<div class="ltitle">Flaschenpost</div>${BOTTLES.map((b, n) => S.bottles[n + 1] ? `<p><b class="br">${n + 1}.</b> ${esc(b)}</p>` : `<p class="off">${n + 1}. – noch auf See –</p>`).join('')}`;
    if (i === 3) h = `<div class="ltitle">Mannschaft der ${esc(S.ship.name)}</div>${CREW.map(c => crew(c.id) ? `<p><b class="br">${esc(c.name)}</b> – ${esc(c.job)}</p>` : `<p class="off">??? – ${esc(c.hint)}</p>`).join('')}`;
    if (i === 4) h = `<div class="ltitle">Trophäen</div>${TROPHIES.map(t => `<p class="${S.troph[t.id] ? '' : 'off'}">${S.troph[t.id] ? '★' : '☆'} <b class="br">${esc(t.name)}</b> – ${esc(t.desc)}</p>`).join('')}`;
    const p = panel(h); for (const c of p.querySelectorAll('canvas')) { const e = EN[c.dataset.e], im = eImg(e); c.getContext('2d').drawImage(im, (18 - im.width) / 2, (18 - im.height) / 2); } await waitScroll(p); p.remove();
  }
}

// ---------- map screen ----------
const MCOL = { '~': 0, ';': '#8a86a0', '!': '#1a2850', '&': '#d8ecf8', '.': 1, ',': 2, 't': 2, 'f': 1, '"': 2, 's': 's', '/': '#eef4fa', ':': '#c8a878', '#': 3, 'h': '#e8dcc0', 'w': '#e8dcc0', 'r': 4, 'd': '#5a3a20', 'b': '#8a6238', 'e': '#c8a870', 'l': '#8a6238', '(': '#4a4a58', '*': '#a8dcf4', ' ': '#0c1024', 'o': '#7a7488', 'x': '#8a6238', '_': '#b08a5a', '+': 1, 'g': 1, 'm': 1, 'c': '#d4e2f4' };
function mapCanvas(id) {
  const p = parseMap(id), d = M[id], th = THEMES[d.theme] || THEMES.village, sc = Math.max(3, Math.min(14, Math.floor(Math.min(600 / p.w, 372 / p.h)))), c = cnv(p.w * sc, p.h * sc), x = c.getContext('2d');
  x.fillStyle = '#d8c090'; x.fillRect(0, 0, c.width, c.height);
  const full = !d.sea && (p.w * p.h < 420);
  for (let y = 0; y < p.h; y++) for (let i = 0; i < p.w; i++) {
    if (!full && !seenAt(id, i, y)) { x.fillStyle = (i + y) % 2 ? '#d4bc8c' : '#d8c090'; x.fillRect(i * sc, y * sc, sc, sc); continue; }
    let t = p.tiles[y][i], k = MCOL[t]; if (t === 'e' && S.tides[id]) k = 0;
    x.fillStyle = k === 0 ? (th.liq ? th.liq[0] : '#3a7ab8') : k === 1 ? th.g[0] : k === 2 ? th.g[1] : k === 3 ? th.w[1] : k === 4 ? (th.roof || ['#b84a3a'])[0] : k === 's' ? (th.sand || ['#e0c07a'])[0] : k || th.g[0]; x.fillRect(i * sc, y * sc, sc, sc);
  }
  const dot = (px, py, col, r = 3) => { x.fillStyle = '#1a1020'; x.fillRect(px * sc + sc / 2 - r - 1, py * sc + sc / 2 - r - 1, r * 2 + 2, r * 2 + 2); x.fillStyle = col; x.fillRect(px * sc + sc / 2 - r, py * sc + sc / 2 - r, r * 2, r * 2); };
  x.font = "bold 15px VT323, monospace"; x.textAlign = 'center';
  const label = (t, px, py, col) => { px = Math.max(40, Math.min(c.width - 40, px)); x.lineWidth = 4; x.strokeStyle = '#1a1020'; x.strokeText(t, px, py); x.fillStyle = col || '#fff4d0'; x.fillText(t, px, py); };
  for (const e of p.ents) {
    const df = d.ents[e.key], s = full || seenAt(id, e.x, e.y);
    if (df.t === 'port') { const g = S.goal === df.id; if (g || (s && (!df.cond || df.cond()))) { dot(e.x, e.y, g ? '#ff5040' : S.ports[df.id] ? '#ffe9a8' : '#a0a0b0', g ? 5 : 3); label((g ? '★ ' : '') + (S.ports[df.id] || g || df.known ? df.name : '???'), e.x * sc, e.y * sc - 7, g ? '#ffb0a0' : undefined); } }
    if (df.t === 'save' && s) dot(e.x, e.y, '#ffe060'); if (df.t === 'tide' && s) dot(e.x, e.y, '#6ac8ff');
    if ((df.t === 'chest') && s && !flag('c_' + df.id)) dot(e.x, e.y, '#c07830', 2); if (df.t === 'fish' && s) dot(e.x, e.y, '#ffffff', 2);
    if (df.t === 'dig' && crew('tilda') && !flag('c_' + df.id)) { x.strokeStyle = '#d02828'; x.lineWidth = 3; x.beginPath(); const X = (e.x + .5) * sc, Y = (e.y + .5) * sc; x.moveTo(X - 4, Y - 4); x.lineTo(X + 4, Y + 4); x.moveTo(X + 4, Y - 4); x.lineTo(X - 4, Y + 4); x.stroke(); }
  }
  for (const k in p.links) { const [a, b] = k.split(',').map(Number); if (full || seenAt(id, a, b)) { x.fillStyle = '#fff'; x.fillRect(a * sc + 1, b * sc + 1, sc - 2, sc - 2); } }
  c.sc = sc; return c;
}
function openMap() {
  return new Promise(res => {
    if (!flag('karte')) { toast('Du hast noch keine Karte.'); res(); return; }
    const views = MAP.d.sea ? ['meer'] : MAP.id === 'schiff' || M[MAP.id].noBanner ? ['meer'] : [MAP.id, 'meer']; let v = 0, iv;
    const p = panel('', 'pos-full mapv');
    const show = () => {
      clearInterval(iv); const id = views[v]; const c = mapCanvas(id), sc = c.sc; p.innerHTML = `<div class="ltitle">${id === 'meer' ? 'Seekarte' : esc(M[id].name)}</div>`; const w = document.createElement('div'); w.className = 'mapw'; w.appendChild(c); const me = document.createElement('i'); me.className = 'me'; w.appendChild(me); p.appendChild(w);
      const X = id === MAP.id ? S.x : S.ship.x, Y = id === MAP.id ? S.y : S.ship.y; me.style.left = ((X + .5) * sc / c.width * 100) + '%'; me.style.top = ((Y + .5) * sc / c.height * 100) + '%';
      const h = document.createElement('div'); h.className = 'hint'; h.innerHTML = (views.length > 1 ? '◀ ▶ Ansicht wechseln · ' : '') + `<b style="color:#ff7060">★</b> Ziel · <b style="color:#ffe060">■</b> Kristall · <b style="color:#c07830">■</b> Truhe · <b style="color:#fff">■</b> Angeln/Ausgang`; p.appendChild(h);
    };
    show(); AU.sfx('ok');
    const pop = pushUI(k => { if ((k === 'left' || k === 'right') && views.length > 1) { v = 1 - v; AU.sfx('move'); show(); } else if (['ok', 'cancel', 'menu', 'map'].includes(k)) { pop(); p.remove(); AU.sfx('back'); res(); } });
  });
}

// ---------- ship & sailing ----------
function seaBlocked(t) { const m = t === ';' ? 'Riffe! Dafür braucht die {S} einen härteren Rumpf.' : t === '!' ? 'Zu viel Sturm für dieses Segel!' : t === '&' ? 'Packeis. Ohne Eisbrecher-Bug kein Durchkommen.' : null; if (m && !busy) { held.clear(); run(() => say(null, m)); } }
async function dock(e) {
  const d = e.def; if (d.lock) { const m = d.lock(); if (m) { await say(null, m); return; } }
  S.ship.x = S.x; S.ship.y = S.y; S.ship.dir = P.dir; S.ports[d.id] = 1; AU.sfx('splash');
  if (d.run) { await d.run(); return; }
  await warp(d.to, { x: d.x, y: d.y, dir: d.dir || 'u' }); checkTrophies();
}
async function setSail() { AU.sfx('splash'); await warp('meer', { x: S.ship.x, y: S.ship.y, dir: S.ship.dir ? { u: 'd', d: 'u', l: 'r', r: 'l' }[S.ship.dir] : 'd' }); }
async function boatMenu() {
  if (flag('noship')) return say(null, flag('noship') === true ? 'Die {S} schaukelt am Steg.' : flag('noship'));
  await say(null, 'Die {S} schaukelt am Steg. Bereit zum Auslaufen?', true);
  const c = await ask(['Segel setzen', 'Unter Deck gehen', 'Hierbleiben']);
  if (c === 0) await setSail(); if (c === 1) await belowDeck();
}
async function belowDeck() { S.deck = { map: S.map, x: S.x, y: S.y, dir: P.dir }; await warp('schiff', { x: 9, y: 10, dir: 'u' }); }
async function leaveDeck() { const b = S.deck || { map: 'hafen', x: 17, y: 25, dir: 'u' }; await warp(b.map, b); }
async function seaMenu() {
  const c = await pick(['Unter Deck gehen', 'Angeln', 'Karte', 'Weitersegeln'], { cls: 'pos-choice', title: S.ship.name });
  if (c === 0) await belowDeck(); if (c === 1) await fishing(M.meer.pool(S.x, S.y)); if (c === 2) await openMap();
}
const BOAT = (x = {}) => Object.assign({ t: 'boat', use: boatMenu }, x);
async function voice(n, name, text) {
  music(null); AU.sfx('shard'); flash('#ffffff', 1.2); shake(.6); setf('v' + n); await sleep(1300); updateSat();
  await say(null, `Die Meeresstimme »${name}« ist frei! (${n}/5)|${text}`); if (MAP.d.music) music(MAP.d.music); checkTrophies();
}
async function learn(id) { setf('mel'); if (!S.mel.includes(id)) S.mel.push(id); const x = MELODIES.find(q => q.id === id); AU.sfx('trophy'); await say(null, `Neue Melodie: »${x.name}« ${[...x.seq].map(c => ARR[c]).join(' ')}|${x.desc}`); checkTrophies(); }

// ---------- crew ----------
const CREW = [
  { id: 'bratt', name: 'Smutje Bratt', job: 'Koch. Macht aus Fisch stärkende Gerichte.', hint: 'Ein Koch ohne Küche, irgendwo im Hafen von Salzbrise.', look: { hair: '#c86a3a', shirt: '#f4f4f4', pants: '#4a5a7a', hat: '#ffffff', beard: '#c86a3a' }, spot: [4, 4], say: 'In meiner Kombüse riecht alles nach Zukunft!' },
  { id: 'tilda', name: 'Tilda', job: 'Ausguck. Vergrabene Schätze erscheinen auf der Karte.', hint: 'Ein Kind mit sehr scharfen Augen.', look: { hair: '#2a1a0a', shirt: '#f0a040', pants: '#4a3a6a', style: 'long' }, spot: [14, 3], say: 'Land in Sicht! … Ach nee, das ist Bratts Eintopf.' },
  { id: 'fiete', name: 'Fiete Fidel', job: 'Bordmusiker. Spielt jedes Lied, das du willst.', hint: 'Ein Straßenmusiker auf dem Basar-Atoll.', look: { hair: '#8a5a3a', shirt: '#3a8a6a', pants: '#2a2a3a', hat: '#e8c040' }, spot: [12, 7], say: 'Was darf\'s sein, Käpt\'n?' },
  { id: 'flora', name: 'Doktor Flora', job: 'Ärztin. Heilt das Team jederzeit unter Deck.', hint: 'Eine Ärztin auf Flautenfels, der die Medizin ausging.', look: { hair: '#5a8a4a', shirt: '#f0f4f0', pants: '#5a7a6a', style: 'long' }, spot: [4, 7], say: 'Zunge raus. Sehr schön. Noch dran.' },
  { id: 'esme', name: 'Schmiedin Esme', job: 'Bordschmiede. Verbessert Ausrüstung an Bord.', hint: 'Eine Schmiedin in Esse, die weg will.', look: { hair: '#e04a2a', shirt: '#6a4a3a', pants: '#3a2a2a', style: 'spiky', belt: '#c8c8c8' }, spot: [15, 7], say: 'Ein Schiff aus Holz und ich mit Feuer. Vertrau mir einfach.' },
  { id: 'berta', name: 'Bumm-Berta', job: 'Kanonierin. Eröffnet Seekämpfe mit einem Schuss.', hint: 'Sie liebt Feuerwerk. In Klirr ist es ihr zu leise.', look: { hair: '#d8d8d8', shirt: '#8a3a4a', pants: '#3a3a4a', hat: '#3a3a3a' }, spot: [16, 4], say: 'WAS? Ach so. JA, HERRLICHES WETTER!' },
  { id: 'nino', name: 'Händler Nino', job: 'Bordladen mit fairen Preisen.', hint: 'Ein glückloser Händler, der dauernd beim Muschelspiel verliert.', look: { hair: '#1a1a1a', shirt: '#7a3a9a', pants: '#3a2a3a', hat: '#e8c040' }, spot: [3, 9], say: 'Alles muss raus! Also, aus meiner Kiste in deine Tasche.' },
  { id: 'echo', name: 'Papagei Echo', job: 'Kräht vor jedem Kampf: Harmonie beginnt bei mindestens 30.', hint: 'Ein Papagei auf Bomba, der jedes Geräusch nachmacht.', look: null, spot: [10, 3], say: 'Kraaah! Schwäche! Schwäche! Kekse!' },
];
const CREWN = () => CREW.filter(c => crew(c.id)).length;
async function recruit(id) { const c = CREW.find(x => x.id === id); setf('crew_' + id); AU.sfx('lvl'); await say(null, `${c.name} gehört jetzt zur Mannschaft der {S}!|${c.job}`); checkTrophies(); }

// ---------- fishing ----------
const POOLN = { hafen: 'Salzbrise', bomba: 'Bomba', meer: 'Auf offener See', moor: 'Flautenfels', basar: 'Basar-Atoll', esse: 'Glutorgel', klirr: 'Klirr', tiefe: 'Tiefe See' };
const FISH = [
  { id: 'sprotte', name: 'Silbersprotte', pool: 'hafen', w: 10, d: .7, p: 8, s: [8, 16], col: '#c8d4e0' }, { id: 'dorsch', name: 'Dösdorsch', pool: 'hafen', w: 6, d: .9, p: 16, s: [30, 70], col: '#a89868' }, { id: 'mond', name: 'Mondflunder', pool: 'hafen', w: 5, d: 1.2, p: 45, s: [20, 45], col: '#f0ecc0', night: 1 },
  { id: 'papagei', name: 'Papageifisch', pool: 'bomba', w: 8, d: .9, p: 22, s: [18, 40], col: '#40c8a0' }, { id: 'trommel', name: 'Trommelfisch', pool: 'bomba', w: 4, d: 1.3, p: 48, s: [30, 80], col: '#e07040' },
  { id: 'makrele', name: 'Marschmakrele', pool: 'meer', w: 9, d: 1, p: 24, s: [25, 50], col: '#5a90c0' }, { id: 'schwert', name: 'Taktstockfisch', pool: 'meer', w: 3, d: 1.7, p: 110, s: [120, 260], col: '#4a5a9a' }, { id: 'stern', name: 'Sternenrochen', pool: 'meer', w: 4, d: 1.5, p: 90, s: [60, 140], col: '#6a4aa0', night: 1 },
  { id: 'nebelaal', name: 'Nebelaal', pool: 'moor', w: 8, d: 1.1, p: 34, s: [50, 110], col: '#90a8a8' }, { id: 'fluester', name: 'Flüsterwels', pool: 'moor', w: 4, d: 1.5, p: 75, s: [70, 160], col: '#5a6a5a', night: 1 },
  { id: 'prinz', name: 'Prinzenbarsch', pool: 'basar', w: 7, d: 1.2, p: 42, s: [25, 50], col: '#d060c0' }, { id: 'gold', name: 'Goldmaul', pool: 'basar', w: 2, d: 1.8, p: 260, s: [15, 30], col: '#f0c030' },
  { id: 'glutgr', name: 'Glutgrundel', pool: 'esse', w: 8, d: 1.3, p: 55, s: [12, 30], col: '#f06030' }, { id: 'kohle', name: 'Kohlenkarpfen', pool: 'esse', w: 4, d: 1.6, p: 95, s: [40, 90], col: '#3a3438' },
  { id: 'eisl', name: 'Eislachs', pool: 'klirr', w: 8, d: 1.4, p: 70, s: [50, 100], col: '#a8e0f8' }, { id: 'glas', name: 'Glasfisch', pool: 'klirr', w: 3, d: 1.8, p: 150, s: [10, 24], col: '#e8f8ff', night: 1 },
  { id: 'latern', name: 'Laternchen', pool: 'tiefe', w: 7, d: 1.6, p: 100, s: [15, 40], col: '#80ffd0' }, { id: 'uralt', name: 'Uralter Quasti', pool: 'tiefe', w: 2, d: 2.1, p: 300, s: [150, 220], col: '#2a4a8a' },
];
for (const f of FISH) ITEMS['f_' + f.id] = { fish: 1, name: f.name, price: 0, desc: `Fisch (${POOLN[f.pool]}). Verkaufswert ${f.p} G. Zum Kochen oder für Pips.` };
async function fishing(pool) {
  if (!has('angel')) { await say(null, 'Ringe auf dem Wasser. Hier beißt bestimmt etwas – mit einer Angel.'); return; }
  while (true) {
    const f = rollFish(pool), ok = await fishGame(f);
    if (ok) { const cm = Math.round(f.s[0] + Math.pow(Math.random(), 1.3) * (f.s[1] - f.s[0])), rec = cm > (S.fishd[f.id] || 0), neu = !S.fishd[f.id]; if (rec) S.fishd[f.id] = cm; S.st.fish++; addItem('f_' + f.id); AU.sfx('chest'); await say(null, `${f.name}, ${cm} cm!${neu ? ' Neu im Fischalbum!' : rec ? ' Neuer Rekord!' : ''}`, true); checkTrophies(); }
    else await say(null, ok === null ? 'Du holst die Angel ein.' : 'Weg ist er …', true);
    if (ok === null) { hideDlg(); return; }
    const c = await ask(['Nochmal auswerfen', 'Genug geangelt']); if (c !== 0) return;
  }
}
function rollFish(pool) { const l = FISH.filter(f => f.pool === pool && (!f.night || isNight())); let r = Math.random() * l.reduce((s, f) => s + f.w, 0); for (const f of l) if ((r -= f.w) <= 0) return f; return l[0]; }
function fishGame(f) {
  return new Promise(res => {
    let ph = 0, t = 0, wt = .9 + Math.random() * 2.4, bar = .2, bv = 0, fp = .4, ft = .5, fw = 0, prog = .3; const ZONE = .3 + S.pipsLv * .012;
    AU.sfx('splash');
    const fin = v => { MINI = null; pop(); res(v); };
    const pop = pushUI((k, rep) => {
      if (rep) return; if (k === 'cancel' && ph < 2) { fin(null); return; }
      if (k !== 'ok' && k !== 'up') return;
      if (ph === 0) { t = 0; wt = 1 + Math.random() * 2; AU.sfx('miss'); toast('Zu früh! Warte auf das »!«', 900); }
      else if (ph === 1) { ph = 2; AU.sfx('reel'); } else { bv = Math.min(bv, 0) * .3 + .92; AU.sfx('reel'); }
    });
    MINI = {
      auto: () => ph === 1 || (ph === 2 && bar + ZONE / 2 < fp + .03), draw(c, dt) {
        t += dt; const X = W / 2 - 62, Y = 56;
        if (ph < 2) {
          if (ph === 0 && t > wt) { ph = 1; t = 0; AU.sfx('bite'); } if (ph === 1 && t > 1.1) { fin(false); return; }
          const [dx, dy] = DIRS[P.dir], [ox, oy, px, py] = camera(), bx = px - ox + 8 + dx * 26, by = py - oy + 8 + dy * 22; c.strokeStyle = '#f4f4f4'; c.lineWidth = 1; c.beginPath(); c.moveTo(px - ox + 8 + dx * 8, py - oy); c.lineTo(bx, by); c.stroke(); c.fillStyle = '#e84a3a'; c.fillRect(bx - 2, by - 2 + (ph ? 3 : Math.sin(T * 4)), 4, 4); if (ph) bubble(px - ox + 8, py - oy - 6, '!');
          return;
        }
        fw -= dt; if (fw <= 0) { fw = .5 + Math.random() * 1.1 / f.d; ft = .08 + Math.random() * .84; } fp += clamp(ft - fp, -dt * .55 * f.d, dt * .55 * f.d);
        bv -= 2.5 * dt; bar += bv * dt; if (bar < 0) { bar = 0; bv = 0; } if (bar > 1 - ZONE) { bar = 1 - ZONE; bv = 0; }
        const on = fp > bar - .02 && fp < bar + ZONE + .02; prog = clamp(prog + dt * (on ? .3 : -.17 * Math.min(1.3, f.d)), 0, 1);
        c.fillStyle = '#1c1436f0'; c.fillRect(X, Y, 124, 136); c.strokeStyle = '#f4ecd8'; c.lineWidth = 2; c.strokeRect(X + 1, Y + 1, 122, 134);
        c.fillStyle = '#2a78b8'; c.fillRect(X + 12, Y + 10, 26, 116); c.fillStyle = on ? '#6ae08a' : '#c8d8a0'; c.fillRect(X + 13, Y + 126 - (bar + ZONE) * 116, 24, ZONE * 116);
        const fy = Y + 126 - fp * 116; c.fillStyle = f.col; c.fillRect(X + 18, fy - 3, 12, 6); c.fillRect(X + 15, fy - 4, 4, 8); c.fillStyle = '#1a1020'; c.fillRect(X + 27, fy - 1, 1, 1);
        c.fillStyle = '#0a0614'; c.fillRect(X + 46, Y + 10, 8, 116); c.fillStyle = prog > .6 ? '#6ae08a' : prog > .25 ? '#f0c040' : '#f06a4a'; c.fillRect(X + 47, Y + 126 - prog * 116, 6, prog * 116);
        c.fillStyle = '#f4ecd8'; c.font = '10px VT323, monospace'; c.textAlign = 'left'; ['OK antippen:', 'Netz steigt.', 'Halte den', 'Fisch im', 'grünen Feld!'].forEach((l, i) => c.fillText(l, X + 60, Y + 24 + i * 12));
        if (prog >= 1) fin(true); else if (prog <= 0) fin(false);
      }
    };
  });
}
function sellFish() { let g = 0, n = 0; for (const f of FISH) { const k = 'f_' + f.id; if (S.inv[k]) { g += f.p * S.inv[k]; n += S.inv[k]; delete S.inv[k]; } } S.gold += g; return [n, g]; }
const pipsNeed = () => [0, 3, 8, 16, 28, 45][S.pipsLv] || 999;
async function feedPips() {
  if (S.pipsLv >= 6) { AU.sfx('pips'); await say('Pips', 'Quiek! *rollt glücklich auf den Rücken*'); return; }
  const l = FISH.filter(f => S.inv['f_' + f.id]); if (!l.length) { await say('Pips', '*schaut dich an. Dann deine leeren Hände. Dann wieder dich.*'); return; }
  const i = await pick(l.map(f => ({ label: f.name, right: '×' + S.inv['f_' + f.id] })), { cls: 'pos-sub tall', title: 'Womit füttern?' }); if (i < 0) return;
  take('f_' + l[i].id); S.pipsXp += Math.max(1, Math.round(l[i].d * 2 + l[i].p / 60)); AU.sfx('pips'); await say('Pips', 'Quiek quiek! *schmatz*');
  if (S.pipsXp >= pipsNeed()) { S.pipsLv++; AU.sfx('lvl'); await say(null, `Eure Freundschaft wächst! Pips hat jetzt Stufe ${S.pipsLv} und hilft öfter im Kampf.`); checkTrophies(); }
}

// ---------- cooking ----------
const FOOD = [
  { id: 'suppe', name: 'Sprottensuppe', need: { sprotte: 2 }, k: 'hp', v: 1.12, eff: '+12% KP' }, { id: 'broetchen', name: 'Dorschbrötchen', need: { dorsch: 1, sprotte: 1 }, k: 'atk', v: 1.1, eff: '+10% Angriff' },
  { id: 'curry', name: 'Bomba-Curry', need: { papagei: 2 }, k: 'spd', v: 1.18, eff: '+18% Tempo' }, { id: 'steak', name: 'Trommelsteak', need: { trommel: 1, makrele: 1 }, k: 'atk', v: 1.18, eff: '+18% Angriff' },
  { id: 'aal', name: 'Aal in Dill', need: { nebelaal: 2 }, k: 'mag', v: 1.18, eff: '+18% Magie' }, { id: 'platte', name: 'Prinzenplatte', need: { prinz: 1, mond: 1 }, k: 'def', v: 1.22, eff: '+22% Verteidigung' },
  { id: 'chili', name: 'Glutpfanne', need: { glutgr: 2 }, k: 'atk', v: 1.25, eff: '+25% Angriff' }, { id: 'carp', name: 'Eislachs-Carpaccio', need: { eisl: 2 }, k: 'mag', v: 1.25, eff: '+25% Magie' },
  { id: 'stern', name: 'Sternenbouillon', need: { stern: 1, latern: 1 }, k: 'hp', v: 1.3, eff: '+30% KP' },
];
for (const f of FOOD) ITEMS['e_' + f.id] = { food: f.k, val: f.v, eff: f.eff, heal: .6, n: 10, name: f.name, price: 0, desc: `${f.eff} für 10 Kämpfe. Heilt außerdem 60% KP.` };
async function cookMenu() {
  while (true) {
    const d = panel('', 'pos-desc'), can = f => Object.entries(f.need).every(([k, n]) => (S.inv['f_' + k] || 0) >= n), txt = f => Object.entries(f.need).map(([k, n]) => `${FISH.find(x => x.id === k).name} ${S.inv['f_' + k] || 0}/${n}`).join(' · ');
    const known = FOOD.filter(f => Object.keys(f.need).some(k => S.fishd[k])); if (!known.length) { d.remove(); await say('Smutje Bratt', 'Ohne Fisch keine Küche! Geh angeln.'); return; }
    const i = await pick(known.map(f => ({ label: f.name, right: f.eff, disabled: !can(f) })), { cls: 'pos-sub tall wide', title: 'Kombüse', onMove: j => d.textContent = 'Zutaten: ' + txt(known[j]) }); d.remove(); if (i < 0) return;
    for (const [k, n] of Object.entries(known[i].need)) take('f_' + k, n); addItem('e_' + known[i].id); S.st.cook++; AU.sfx('chest'); toast(known[i].name + ' ist fertig! (Im Menü unter Gegenstände essen)', 2600); checkTrophies();
  }
}

// ---------- rhythm game: notes come from the song's own lead voice ----------
function rhythm(song, o = {}) {
  return new Promise(res => {
    const prev = AU.songName; music(null); AU.play(song); if (AU.song) AU.song.full = true; const sg = buildSong(song), sd = 60 / sg.bpm / 4, bars = o.bars || 12, total = bars * sg.q;
    const clk = () => AU.ctx ? AU.ctx.currentTime : performance.now() / 1000, t0 = AU.ctx ? AU.next : performance.now() / 1000 + .1, gap = o.gap || 3, chart = []; let lastS = -9, lastL = -1, r = rng(77 + song.length);
    for (let s = sg.q; s < total; s++) { const ev = (sg.ch[0][s % sg.len] || [])[0]; if (!ev || s - lastS < gap) continue; let l = ev[0] % 4; if (l === lastL && r() < .5) l = (l + 1) % 4; chart.push({ t: s * sd, l, h: 0 }); lastS = s; lastL = l; }
    let pts = 0, combo = 0, best = 0, txt = '', tt = 0, tc = '#fff'; const LN = ['left', 'down', 'up', 'right'], CH = ['l', 'd', 'u', 'r'], keyt = [0, 0, 0, 0], SPD = o.spd || 110;
    const say2 = (a, c) => { txt = a; tc = c; tt = .45; };
    const fin = () => { MINI = null; pop(); music(prev); const sc = pts / chart.length; S.st.rhythm = Math.max(S.st.rhythm, Math.round(sc * 100)); res({ score: sc, best, n: chart.length }); };
    const pop = pushUI((k, rep) => { if (rep) return; const l = LN.indexOf(k); if (l < 0) return; keyt[l] = .12; const now = clk() - t0; const n = chart.find(n => !n.h && n.l === l && Math.abs(n.t - now) < .17); if (!n) { AU.sfx('miss'); combo = 0; return; } const d = Math.abs(n.t - now); n.h = 1; combo++; best = Math.max(best, combo); if (d < .075) { pts++; say2('Perfekt!', '#ffe060'); AU.sfx('dr' + l); } else { pts += .65; say2('Gut', '#8af0a0'); AU.sfx('dr' + l); } });
    MINI = {
      chart, clk: () => clk() - t0, LN, draw(c, dt) {
        const now = clk() - t0, X = W / 2 - 58, HY = 196; c.fillStyle = '#120c2ae8'; c.fillRect(X - 8, 14, 132, 206); c.strokeStyle = '#e0b860'; c.lineWidth = 2; c.strokeRect(X - 8, 14, 132, 206);
        for (let l = 0; l < 4; l++) { keyt[l] -= dt; c.fillStyle = keyt[l] > 0 ? ACOL[CH[l]] + '66' : '#ffffff10'; c.fillRect(X + l * 29, 16, 28, 202); c.strokeStyle = ACOL[CH[l]]; c.strokeRect(X + l * 29 + 4, HY - 10, 20, 20); c.fillStyle = ACOL[CH[l]]; c.font = 'bold 13px monospace'; c.textAlign = 'center'; c.fillText(ARR[CH[l]], X + l * 29 + 14, HY + 5); }
        for (const n of chart) { if (n.h === 1) continue; const y = HY - (n.t - now) * SPD; if (y < 18) continue; if (now - n.t > .17 && !n.h) { n.h = 2; combo = 0; say2('Daneben', '#f06a6a'); } if (y > 214) continue; c.globalAlpha = n.h === 2 ? .3 : 1; c.fillStyle = ACOL[CH[n.l]]; c.fillRect(X + n.l * 29 + 5, y - 6, 18, 12); c.fillStyle = '#ffffffa0'; c.fillRect(X + n.l * 29 + 6, y - 5, 16, 2); c.globalAlpha = 1; }
        c.font = '14px VT323, monospace'; c.fillStyle = '#fff'; c.textAlign = 'left'; c.fillText('Kombo ' + combo, 8, 26); c.fillText(Math.round(pts / chart.length * 100) + '%', 8, 42); if (now < sg.q * sd) { c.textAlign = 'center'; c.fillStyle = '#ffe060'; c.fillText('Bereit …', W / 2, 90); }
        if (tt > 0) { tt -= dt; c.textAlign = 'center'; c.fillStyle = tc; c.fillText(txt, W / 2, 166); }
        if (now > total * sd + .5) fin();
      }
    };
  });
}
const grade = s => s >= .9 ? 'Meisterhaft' : s >= .7 ? 'Sehr gut' : s >= .45 ? 'Ordentlich' : 'Übungssache';

// ---------- shell game & crab race ----------
function shellGame(lvl) {
  return new Promise(res => {
    const pos = [0, 1, 2]; let pearl = Math.floor(Math.random() * 3), t = 0, st = 0, sw = null, n = 4 + lvl * 2, sp = .42 - lvl * .05, sel = 1, done = null; const Xs = [96, 160, 224], xof = [0, 0, 0], yof = [0, 0, 0];
    const pop = pushUI((k, rep) => { if (st !== 2 || rep) return; if (k === 'left') sel = Math.max(0, sel - 1); if (k === 'right') sel = Math.min(2, sel + 1); AU.sfx('move'); if (k === 'ok') { st = 3; t = 0; done = pos.indexOf(sel) === pearl; AU.sfx(done ? 'chest' : 'miss'); } });
    MINI = {
      peek: () => ({ st, at: pos[pearl], sel }), draw(c, dt) {
        t += dt; c.fillStyle = '#1c1436f0'; c.fillRect(48, 60, 224, 110); c.strokeStyle = '#e0b860'; c.lineWidth = 2; c.strokeRect(48, 60, 224, 110);
        if (st === 0 && t > 1.3) { st = 1; t = 0; } if (st === 1 && !sw) { if (n-- <= 0) { st = 2; } else { const a = Math.floor(Math.random() * 3), b = (a + 1 + Math.floor(Math.random() * 2)) % 3; sw = { a, b, t: 0 }; AU.sfx('step'); } }
        xof.fill(0); yof.fill(0); if (sw) { sw.t += dt / sp; const q = Math.min(1, sw.t), i = pos.indexOf(sw.a), j = pos.indexOf(sw.b), D = Xs[sw.b] - Xs[sw.a]; xof[i] = D * q; xof[j] = -D * q; yof[i] = -Math.sin(q * Math.PI) * 16; yof[j] = Math.sin(q * Math.PI) * 16; if (q >= 1) { pos[i] = sw.b; pos[j] = sw.a; xof.fill(0); yof.fill(0); sw = null; } }
        for (let i = 0; i < 3; i++) { const x = Xs[pos[i]] + xof[i], up = (st === 0 || (st === 3)) && i === pearl ? 16 : st === 3 && pos[i] === sel ? 16 : 0, y = 122 + yof[i]; if (i === pearl && up) { c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y + 10, 5, 0, 7); c.fill(); } c.fillStyle = '#c86a7a'; c.beginPath(); c.arc(x, y + 8 - up, 20, Math.PI, 0); c.fill(); c.fillStyle = '#f4c0c8'; for (let k = -1; k <= 1; k++) c.fillRect(x + k * 9 - 1, y - 8 - up + Math.abs(k) * 3, 2, 14); }
        if (st === 2) { c.fillStyle = '#ffe060'; c.beginPath(); c.moveTo(Xs[sel] - 6, 146); c.lineTo(Xs[sel] + 6, 146); c.lineTo(Xs[sel], 138); c.fill(); } c.fillStyle = '#f4ecd8'; c.font = '13px VT323, monospace'; c.textAlign = 'center'; c.fillText(['Merk dir die Perle!', 'Augen auf …', '◀ ▶ wählen, OK aufdecken', done ? 'Gefunden!' : 'Leider nein …'][st], 160, 78); if (st === 3 && t > 1.4) { MINI = null; pop(); res(done); }
      }
    };
  });
}
const CRABS = ['Kneifer', 'Blitzpanzer', 'Tante Schere', 'Seitwärts-Sven'];
function crabRace(bet) {
  return new Promise(res => {
    const x = [0, 0, 0, 0], v = [0, 0, 0, 0], pals = ['red', 'cyan', 'gold', 'purple']; let t = -1, boost = 0, w = -1, wt = 0;
    const pop = pushUI((k, rep) => { if (!rep && k === 'ok' && t > 0 && w < 0) { boost = Math.min(.34, boost + .11); AU.sfx('step'); } });
    MINI = {
      draw(c, dt) {
        t += dt; c.fillStyle = '#e0c07a'; c.fillRect(20, 50, 280, 130); c.strokeStyle = '#6a4424'; c.lineWidth = 3; c.strokeRect(20, 50, 280, 130); for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#fff' : '#1a1020'; c.fillRect(276, 52 + i * 10.6, 5, 10.6); } boost = Math.max(0, boost - dt * .5);
        for (let i = 0; i < 4; i++) { if (t > 0 && w < 0) { if (Math.random() < dt * 3) v[i] = .05 + Math.random() * .16; x[i] += (v[i] + (i === bet ? boost * .16 : .012)) * dt; if (x[i] >= 1) { w = i; AU.sfx('trophy'); } } const X = 30 + x[i] * 236, Y = 56 + i * 31; if (i === bet) { c.fillStyle = '#ffffff50'; c.fillRect(22, Y - 2, 276, 26); } c.drawImage(monSprite('crab', pals[i]), X, Y + Math.sin(t * 16 + i) * 1.5, 22, 22); }
        c.font = '14px VT323, monospace'; c.textAlign = 'center'; c.fillStyle = '#1c1436'; c.fillRect(60, 30, 200, 18); c.fillStyle = '#ffe9a8'; c.fillText(w >= 0 ? CRABS[w] + ' gewinnt!' : t < 0 ? 'Auf die Scheren …' : 'OK hämmern = anfeuern!', 160, 43); if (w >= 0 && (wt += dt) > 1.6) { MINI = null; pop(); res(w); }
      }
    };
  });
}

// ---------- message bottles ----------
const BOTTLES = [
  'An das Meer. Ich bin sechs und kann schon schreiben. Papa sagt, wer dir schreibt, kriegt Antwort. Magst du Pfannkuchen? – O.',
  'An das Meer. Du hast nicht geantwortet, aber heute lag eine rosa Muschel vor unserer Tür. Ich glaube, das heißt Ja. – O.',
  'Papa baut ein Tor für ganz Thalis. Ein Tor gegen das Wasser! Er sagt, dann muss niemand mehr Angst haben. Ich hab gar keine Angst. – O.',
  'Papa ist jeden Tag am Tor. Ich hab ihm Suppe gebracht. Er hat sie kalt gegessen und gelacht. Er riecht nach Eisen. – O.',
  'Das Tor ist fertig! Es ist so groß wie der Himmel. Aber seit es zu ist, singst du nicht mehr, Meer. Bist du böse? – O.',
  'Heute Nacht hat etwas gegen das Tor gestoßen. Bumm. Bumm. Wie ein Herz. Papa sagt, das ist nur der Wind. – O.',
  'Ich hab einen kleinen Otter gefunden, draußen vor dem Tor. Er findet nicht mehr heim. Ich hab ihm meinen halben Fisch gegeben. – O.',
  'Der kleine Otter weint nachts. Ich glaube, jemand wartet auf ihn. Morgen mach ich das Tor einen Spalt auf. Nur einen kleinen. – O.',
  'Logbuch der Tacet. Zwanzig Jahre. Ich höre das Wasser noch jede Nacht. Wenn das Meer schweigt, kann es niemanden mehr rufen. – M.',
  'Logbuch der Tacet. Die Mannschaft fragt, warum wir den Leuchtturm von Flautenfels meiden. Ich sage: Riffe. – M.',
  'Logbuch der Tacet. Ich habe ihre Stimme vergessen. Alles andere weiß ich noch. Nur ihre Stimme nicht. – M.',
  'Die Schrift ist frisch und kein bisschen nass: Lieber Papa. Ich bin gar nicht weg. Ich hab nur auf dich aufgepasst. – O.',
];
async function getBottle(n) { S.bottles[n] = 1; setf('bo_' + n); AU.sfx('chest'); await say(null, `Eine Flaschenpost! (${Object.keys(S.bottles).length}/${BOTTLES.length})`); await say(null, `»${BOTTLES[n - 1]}«`); checkTrophies(); }
const BO = n => ({ t: 'bottle', n, cond: () => !flag('bo_' + n) });

// ---------- trophies ----------
const allQ = () => QUESTS.filter(q => q.done()).length;
const TROPHIES = [
  { id: 'start', name: 'Leinen los', desc: 'Stich zum ersten Mal in See.', c: () => flag('see') }, { id: 'v1', name: 'Im Takt', desc: 'Befreie den Puls.', c: () => flag('v1') }, { id: 'v2', name: 'Langer Atem', desc: 'Befreie den Atem.', c: () => flag('v2') }, { id: 'v3', name: 'Voller Klang', desc: 'Befreie die Glut.', c: () => flag('v3') }, { id: 'v4', name: 'Glasklar', desc: 'Befreie den Glanz.', c: () => flag('v4') }, { id: 'v5', name: 'Aus der Tiefe', desc: 'Befreie den Choral.', c: () => flag('v5') }, { id: 'end', name: 'Das Lied der Gezeiten', desc: 'Beende die Geschichte.', c: () => flag('end') },
  { id: 'mel', name: 'Maestro', desc: 'Kenne alle Melodien.', c: () => S.mel.length >= MELODIES.length }, { id: 'perf', name: 'Menschliches Metronom', desc: 'Spiele 15 Melodien perfekt im Takt.', c: () => S.st.perf >= 15 }, { id: 'rhy', name: 'Tanzfieber', desc: 'Erreiche 90 % bei einem Rhythmusspiel.', c: () => S.st.rhythm >= 90 },
  { id: 'crew', name: 'Volle Koje', desc: 'Finde die ganze Mannschaft.', c: () => CREWN() >= CREW.length }, { id: 'fish1', name: 'Petri Heil', desc: 'Fange 10 Fische.', c: () => S.st.fish >= 10 }, { id: 'fish', name: 'Fischflüsterer', desc: 'Fülle das Fischalbum.', c: () => Object.keys(S.fishd).length >= FISH.length }, { id: 'gourmet', name: 'Kombüsenkönig', desc: 'Koche 8 Gerichte.', c: () => S.st.cook >= 8 },
  { id: 'pips', name: 'Beste Freunde', desc: 'Erreiche Freundschaft 6 mit Pips.', c: () => S.pipsLv >= 6 }, { id: 'dig', name: 'Goldnase', desc: 'Lass Pips 10 Schätze ausgraben.', c: () => S.st.dig >= 10 }, { id: 'bottle', name: 'Liebes Meer', desc: 'Finde alle 12 Flaschenposten.', c: () => Object.keys(S.bottles).length >= 12 }, { id: 'quest', name: 'Gute Seele', desc: 'Erledige alle Nebenaufgaben.', c: () => allQ() >= QUESTS.length },
  { id: 'port', name: 'Weltumsegler', desc: 'Lege an jeder Insel an.', c: () => Object.keys(S.ports).length >= Object.values(M.meer.ents).filter(e => e.t === 'port' && !e.nocount).length }, { id: 'best', name: 'Bestienkenner', desc: 'Besiege 40 verschiedene Gegner.', c: () => Object.keys(S.best).length >= 40 }, { id: 'charm', name: 'Behängt', desc: 'Besitze 12 Talismane.', c: () => S.charms.length >= 12 }, { id: 'krabbe', name: 'Glückskrebs', desc: 'Gewinne 3 Krabbenrennen.', c: () => S.st.race >= 3 }, { id: 'basso', name: 'Basso Profondo', desc: 'Besiege den Urkraken.', c: () => S.best.basso }, { id: 'rich', name: 'Schwere Taschen', desc: 'Besitze 10.000 Gold.', c: () => S.gold >= 10000 },
];
let trQ = Promise.resolve();
function checkTrophies() { if (!S) return; for (const t of TROPHIES) if (!S.troph[t.id] && t.c()) { S.troph[t.id] = 1; trQ = trQ.then(async () => { const e = $('#troph'); e.innerHTML = `★ Trophäe: <b>${esc(t.name)}</b>`; e.classList.add('on'); AU.sfx('trophy'); await sleep(2600); e.classList.remove('on'); await sleep(400); }); } }
function trophy() { checkTrophies(); }

// ---------- credits ----------
async function credits(ending) {
  const prev = mode, hud = S; mode = 'credits'; cv.style.filter = ''; music('credits'); const P1 = t => `<p>${t}</p>`, H1 = t => `<p class="cr-h">${t}</p>`;
  const roll = document.createElement('div'); roll.id = 'roll';
  roll.innerHTML = `<div class="rin">${ending ? '<div class="big">Ende</div><p>Und das Meer singt weiter.</p>' : ''}<div class="logo sm">KLANGSPLITTER 2</div><p>Das Lied der Gezeiten</p>
  ${H1('Ein Spiel von')}<div class="studio">M1000 Games</div>
  <div class="ded"><small>Für</small>Lasse</div>
  ${H1('Story, Welt & Figuren')}${P1('M1000 Games')}${H1('Pixelgrafik')}${P1('M1000 Games')}${H1('Musik & Klang')}${P1('M1000 Games')}${H1('Programmierung')}${P1('M1000 Games')}
  ${H1('An Bord')}${P1(`${esc(S ? S.pname : 'Mika')} · Suri · Orla · Basalt<br>und Pips der Otter`)}${H1('Mannschaft')}${P1(CREW.map(c => c.name).join(' · '))}${H1('Wiedersehen mit')}${P1('Lio · Mara · Brix · Vael · Edo<br>Kapitän Rokko · Leuchtturmwärterin Ada')}${H1('In Erinnerung an')}${P1('die Insel Thalis')}
  ${ending && S ? H1('Deine Reise') + P1(`Spielzeit ${fmtTime(S.time)} · Trophäen ${Object.keys(S.troph).length}/${TROPHIES.length}<br>Mannschaft ${CREWN()}/${CREW.length} · Fische ${Object.keys(S.fishd).length}/${FISH.length} · Flaschenpost ${Object.keys(S.bottles).length}/12`) : ''}
  <div class="ded"><small>Danke fürs Spielen,</small>Lasse!</div><div class="studio" style="margin-top:2em">M1000 Games</div><p>© 2027</p></div>`;
  $('#ui').appendChild(roll);
  await new Promise(res => { const t = performance.now(); const pop = pushUI(k => { if ((k === 'ok' || k === 'cancel') && performance.now() - t > 600) { pop(); res(); } }); roll.onclick = () => { pop(); res(); }; setTimeout(() => { if (roll.isConnected) { pop(); res(); } }, 56000); });
  roll.remove(); if (ending) toTitle(); else { mode = prev; music('title'); }
}
