// ===== Map builder helpers =====
function grid(w, h, ch) { return Array.from({ length: h }, () => Array(w).fill(ch)); }
function rect(g, x, y, w, h, ch) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (g[j] && g[j][i] !== undefined) g[j][i] = ch; }
function frameG(g, ch, t = 1) { const h = g.length, w = g[0].length; rect(g, 0, 0, w, t, ch); rect(g, 0, h - t, w, t, ch); rect(g, 0, 0, t, h, ch); rect(g, w - t, 0, t, h, ch); }
function put(g, x, y, ch) { if (g[y] && g[y][x] !== undefined) g[y][x] = ch; }
function puts(g, o) { for (const k in o) { const v = o[k]; if (Array.isArray(v[0])) v.forEach(p => put(g, p[0], p[1], k)); else put(g, v[0], v[1], k); } }
function house(g, x, y, w, door) { rect(g, x, y, w, 2, 'r'); rect(g, x, y + 2, w, 2, 'h'); if (w >= 5) { put(g, x + 1, y + 2, 'w'); put(g, x + w - 2, y + 2, 'w'); } put(g, x + (w >> 1), y + 3, door); }
function scatter(g, ch, n, seed, on = '.') { const r = rng(seed), h = g.length, w = g[0].length; for (let k = 0; k < n; k++) { const x = r() * w | 0, y = r() * h | 0; if (g[y][x] === on) g[y][x] = ch; } }
function out(g) { return g.map(r => r.join('')); }
// organic blob: land with a beach around it
function blob(g, cx, cy, rx, ry, seed, land = '.', beach = 's', bw = 1.5) {
  const r = rng(seed), ph = [r() * 6, r() * 6, r() * 6];
  for (let y = 0; y < g.length; y++) for (let x = 0; x < g[0].length; x++) {
    const dx = (x - cx) / rx, dy = (y - cy) / ry, a = Math.atan2(dy, dx), d = Math.hypot(dx, dy) * (1 + .1 * Math.sin(a * 3 + ph[0]) + .07 * Math.sin(a * 5 + ph[1]) + .04 * Math.sin(a * 9 + ph[2])), m = Math.min(rx, ry);
    if (d < 1 - bw / m) g[y][x] = land; else if (d < 1 && g[y][x] !== land) g[y][x] = beach;
  }
}
// winding path through a list of points; guarantees connectivity
function carve(g, pts, ch = ':', w = 2, seed = 5, keep = '') {
  const r = rng(seed); const dot = (x, y) => { for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) if (g[y + j] && g[y + j][x + i] !== undefined && !keep.includes(g[y + j][x + i])) g[y + j][x + i] = ch; };
  for (let k = 0; k < pts.length - 1; k++) { let [x, y] = pts[k]; const [tx, ty] = pts[k + 1]; dot(x, y); let n = 0; while ((x !== tx || y !== ty) && n++ < 900) { const hx = Math.abs(tx - x), hy = Math.abs(ty - y); if (hx && (!hy || r() < hx / (hx + hy))) x += Math.sign(tx - x); else y += Math.sign(ty - y); dot(x, y); } }
}
function rooms(g, list, ch) { for (const [x, y, w, h] of list) rect(g, x, y, w, h, ch); }
const vc = () => [1, 2, 3, 4, 5].filter(i => flag('v' + i)).length;
const CH = (id, item, n = 1, x = {}) => Object.assign({ t: 'chest', id, item, n }, x);
const CC = (id, charm, x = {}) => Object.assign({ t: 'chest', id, charm }, x);
const DG = (id, x) => Object.assign({ t: 'dig', id }, x);
const SV = { t: 'save' }, TD = { t: 'tide' }, FS = pool => ({ t: 'fish', pool });
const N = (name, look, talk, x = {}) => Object.assign({ t: 'npc', name, look, talk: typeof talk === 'function' ? async e => { const r = await talk(e); if (typeof r === 'string') await say(name, r); } : talk }, x);
const LK = {
  ada: { hair: '#8a94a8', shirt: '#3a6a8a', pants: '#2a3a4a', style: 'long', robe: '#2a4a6a' }, rokko: { hair: '#8a3a1a', shirt: '#3a4a7a', pants: '#2a2a3a', hat: '#1a1a2a', beard: '#8a3a1a', belt: '#c8a040' },
  jolle: { hair: '#c8a060', shirt: '#4a8a8a', pants: '#3a3a3a', hat: '#e8d88a' }, sailor: { hair: '#2a2a2a', shirt: '#e8e8f0', pants: '#2a3a6a', hat: '#2a3a6a', beard: '#3a3a3a' }, hedda: { hair: '#d8a040', shirt: '#5a7a4a', pants: '#6a4a2a', style: 'long', belt: '#c8c8c8' },
  morrow: EN.morrow.look, vesper: EN.tacetoffizier.look, wache: EN.tacetwache.look,
  lio: { hair: '#c8582a', shirt: '#3a7ac0', pants: '#4a3a2a', style: 'spiky', belt: '#8a5a30' }, mara: { hair: '#e8d070', shirt: '#b84a7a', pants: '#5a2a4a', style: 'long', robe: '#8a2a5a' }, brix: { hair: '#7a7a8a', shirt: '#b08a3a', pants: '#5a5a6a', style: 'bald', skin: '#9aa0b0', eyes: '#40e0f0' },
  vael: { hair: '#1a1a2a', shirt: '#4a4a7a', pants: '#2a2a3a', style: 'long', cape: '#2a2a4a', eyes: '#c0a0ff' }, edo: { hair: '#8a5a3a', shirt: '#3a5aa0', pants: '#2a2a3a', hat: '#a03a3a' },
  krabbe: { hair: '#e8e8e8', shirt: '#7a5a8a', pants: '#4a3a5a', style: 'long' }, kid: { hair: '#6a3a1a', shirt: '#4aa06a', pants: '#3a3a5a', style: 'spiky' }, greta: { hair: '#a04a2a', shirt: '#c8a040', pants: '#5a3a2a', style: 'long' }, alt: { hair: '#c8c8c8', shirt: '#5a6a8a', pants: '#3a3a4a', style: 'bald', beard: '#e8e8e8' },
};
Object.assign(LOOKS, { 'Kapitän Morrow': LK.morrow, 'Vesper': LK.vesper, 'Lio': LK.lio, 'Mara': LK.mara, 'Brix': LK.brix, 'Vael': LK.vael, 'Edo': LK.edo, 'Ada': LK.ada, 'Kapitän Rokko': LK.rokko, 'Tacet-Wache': LK.wache });
for (const c of CREW) if (c.look) LOOKS[c.name] = c.look;

// ===== Side quests =====
const QUESTS = [
  { name: 'Koch ohne Küche', show: () => flag('q_bratt'), done: () => crew('bratt'), desc: () => `Bring Smutje Bratt in der »Möwe« 2 Silbersprotten (${S.inv.f_sprotte || 0}/2). Angeln kannst du am Hafen.` },
  { name: 'Adlerauge', show: () => flag('q_tilda'), done: () => crew('tilda'), desc: () => `Tilda spielt Verstecken in Salzbrise. Gefunden: ${S.tilda || 0}/3.` },
  { name: 'Tanzduell', show: () => flag('q_tanz'), done: () => flag('q_tanz_done'), desc: () => 'Schlage Oma Bum in Tamtam beim Rhythmus (70 % oder mehr).' },
  { name: 'Der Papagei im Kopf', show: () => flag('q_echo'), done: () => crew('echo'), desc: () => 'Pfeif dem Papagei im Dschungel von Bomba seine Töne nach.' },
  { name: 'Blaues Moos', show: () => flag('q_flora'), done: () => crew('flora'), desc: () => S.inv.medizin ? 'Bring Doktor Flora das Blaumoos.' : 'Finde Blaumoos im Nebelmoor von Flautenfels.' },
  { name: 'Die gerissene Saite', show: () => flag('q_fiete'), done: () => crew('fiete'), desc: () => 'Spiel mit Fiete Fidel auf dem Basar-Atoll (60 % oder mehr).' },
  { name: 'Ninos letzter Hut', show: () => flag('q_nino'), done: () => crew('nino'), desc: () => 'Gewinne beim Muschelspiel auf Stufe 3 Ninos Hut zurück.' },
  { name: 'Liebe, luftgetrocknet', show: () => flag('q_brief'), done: () => flag('q_brief_done'), desc: () => 'Bring den Liebesbrief zu Perla nach Klirr.' },
  { name: 'Hammerschlag', show: () => flag('q_esme'), done: () => crew('esme'), desc: () => 'Schmiede mit Esme in Esse im Takt (60 % oder mehr).' },
  { name: 'Bratts Feuertopf', show: () => flag('q_chili'), done: () => flag('q_chili_done'), desc: () => `Sammle 3 Feuerschoten auf Glutorgel (${S.inv.chilis || 0}/3) und bring sie Bratt.` },
  { name: 'Es soll knallen', show: () => flag('q_berta'), done: () => crew('berta'), desc: () => `Bring Bumm-Berta in Klirr 3 Donnerkörner (${S.inv.gbombe || 0}/3).` },
  { name: 'Die stumme Spieluhr', show: () => flag('q_nina'), done: () => flag('q_nina_done'), desc: () => S.inv.zahnrad ? 'Bring Nina in Klirr das kleine Zahnrad.' : 'Finde ein kleines Zahnrad. Auf dem Basar-Atoll gibt es alles.' },
  { name: 'Vaels Schule', show: () => flag('q_vael'), done: () => flag('q_vael_done'), desc: () => `Bestehe Vaels drei Prüfungen auf der Klause (${S.vael || 0}/3).` },
  { name: 'Der Goldrausch', show: () => flag('q_gold'), done: () => flag('q_gold_done'), desc: () => `Fange Goldkrabben auf den kleinen Eilanden (${[1, 2, 3].filter(i => flag('gk' + i)).length}/3).` },
];

// ===== Sea chart =====
M.meer = {
  name: 'Das Stille Meer', theme: 'sea', music: 'meer', sea: true, noBanner: true,
  build() {
    const g = grid(86, 60, '~');
    for (let y = 0; y < 60; y++) { const a = 40 + Math.round(Math.sin(y / 4) * 1.6); if (y > 12) rect(g, a - 1, y, 4, 1, ';'); const b = 61 + Math.round(Math.sin(y / 5 + 1) * 1.8); rect(g, b - 1, y, 5, 1, '!'); }
    for (let x = 0; x < 43; x++) rect(g, x, 12 + Math.round(Math.sin(x / 4) * 1.4), 1, 4, ';');
    for (let x = 63; x < 86; x++) rect(g, x, 21 + Math.round(Math.sin(x / 4) * 1.4), 1, 4, '&');
    const isl = (x, y, rx, ry, s, l, b) => blob(g, x, y, rx, ry, s, l, b, 1.2);
    isl(3, 31, 10, 9, 3); isl(28, 47, 7, 5.5, 14); isl(22, 22, 3, 2.6, 5); isl(50, 7, 6.5, 5, 21); isl(50, 37, 5.5, 4, 33, 's', 's'); isl(74, 46, 7, 6, 41, 'g', 'g'); isl(74, 8, 8, 6, 52, '/', '/');
    isl(9, 7, 2.6, 2.2, 61); isl(14, 53, 2.6, 2.2, 62); isl(33, 29, 2.5, 2.2, 63); isl(53, 53, 2.6, 2.2, 64); isl(82, 34, 2.5, 2.2, 65);
    scatter(g, 't', 70, 8, '.'); scatter(g, 'o', 14, 9, 'g'); scatter(g, 't', 24, 10, '/'); rect(g, 72, 43, 5, 4, '#'); rect(g, 73, 44, 3, 2, ' ');
    scatter(g, 'o', 26, 88, '~'); rect(g, 13, 27, 6, 8, '~');
    puts(g, { A: [12, 30], B: [28, 42], V: [22, 25], F: [44, 8], G: [31, 6], H: [44, 37], E: [67, 46], K: [66, 9], T: [71, 31], S: [54, 22], I: [11, 8], J: [14, 50], L: [33, 32], M: [53, 50], N: [79, 34], O: [83, 56], P: [27, 34], Q: [6, 47], R: [50, 18], U: [80, 40], W: [21, 38], X: [36, 54], Y: [57, 44], Z: [68, 15] });
    for (const [x, y] of [[12, 30], [28, 42], [22, 25], [44, 8], [31, 6], [44, 37], [67, 46], [66, 9], [71, 31], [54, 22], [11, 8], [14, 50], [33, 32], [53, 50], [79, 34], [83, 56], [27, 34], [6, 47], [50, 18], [80, 40], [21, 38], [36, 54], [57, 44], [68, 15]]) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = g[y + b] && g[y + b][x + a]; if (c === 'o' || c === 't') g[y + b][x + a] = '~'; }
    return out(g);
  },
  enc: { all: 1, gap: 34, cond: () => flag('still') && !flag('end'), fn: (x, y) => x > 63 && y < 23 ? 'meer4' : x > 61 ? 'meer3' : x > 41 || y < 13 ? 'meer2' : 'meer1' },
  pool: (x, y) => flag('v5') && x > 63 && y > 24 && y < 38 ? 'tiefe' : 'meer',
  links: {},
  ents: {
    A: { t: 'port', id: 'salz', name: 'Salzbrise', known: 1, to: 'hafen', x: 17, y: 24, dir: 'u' },
    B: { t: 'port', id: 'bomba', name: 'Bomba', known: 1, to: 'bomba_dorf', x: 17, y: 3, dir: 'd' },
    V: { t: 'port', id: 'klause', name: 'Vaels Klause', to: 'klause', x: 9, y: 12, dir: 'u' },
    F: { t: 'port', id: 'flauten', name: 'Flautenfels', to: 'flauten_dorf', x: 4, y: 14, dir: 'r' },
    G: { t: 'port', id: 'geist', name: 'Die Elegie', nocount: 1, cond: () => flag('geist'), to: 'geist1', x: 3, y: 6, dir: 'r' },
    H: { t: 'port', id: 'basar', name: 'Basar-Atoll', to: 'basar', x: 4, y: 12, dir: 'r' },
    E: { t: 'port', id: 'esse', name: 'Glutorgel', to: 'esse_stadt', x: 4, y: 17, dir: 'r' },
    K: { t: 'port', id: 'klirr', name: 'Klirr', to: 'klirr_dorf', x: 4, y: 15, dir: 'r' },
    T: { t: 'port', id: 'thalis', name: 'Thalis', cond: () => flag('v4'), lock: () => S.ship.glocke ? null : 'Tief unter dir schimmern Türme. Ohne Tauchglocke kommst du nicht hinunter.', to: 'tiefe1', x: 15, y: 3, dir: 'd' },
    S: { t: 'port', id: 'sturm', name: 'Auge des Sturms', cond: () => flag('sturm') && !flag('end'), to: 'sturm1', x: 12, y: 21, dir: 'u' },
    I: { t: 'port', id: 'e1', name: 'Kuckuckseiland', to: 'eil1', x: 8, y: 10, dir: 'u' }, J: { t: 'port', id: 'e2', name: 'Krümeleiland', to: 'eil2', x: 8, y: 10, dir: 'u' }, L: { t: 'port', id: 'e3', name: 'Muscheleiland', to: 'eil3', x: 8, y: 10, dir: 'u' }, M: { t: 'port', id: 'e4', name: 'Pfeifeneiland', to: 'eil4', x: 8, y: 10, dir: 'u' }, N: { t: 'port', id: 'e5', name: 'Letztes Eiland', to: 'eil5', x: 8, y: 10, dir: 'u' },
    O: { t: 'port', id: 'basso', name: 'Der tiefe Ton', nocount: 1, cond: () => flag('v5') && !S.best.basso, run: () => BASSO() },
    P: BO(1), Q: BO(2), R: BO(5), U: BO(8), W: CH('sea1', 'bombe', 3), X: CH('sea2', 'gtrank', 3), Y: CC('sea3', 'sanduhr'), Z: CH('sea4', 'elixier', 1),
  },
  onEnter: async () => {
    if (!flag('see')) { setf('see'); checkTrophies(); await say(null, 'Vor dir liegt das Meer. Spiegelglatt, bis zum Horizont.|(Steuere die {S} mit den Pfeiltasten. Fahr gegen einen Steg, um anzulegen. OK öffnet das Schiffsmenü, M die Seekarte. Dein Ziel ist dort mit ★ markiert.)'); await say('Pips', 'Quiek!'); }
    if (flag('v1') && !flag('morrow1')) { setf('morrow1'); await MORROW1(); }
    if (flag('v4') && !flag('stolen')) { await TACET_IN(); }
  },
};
async function BASSO() {
  music(null); await say(null, 'Das Wasser vibriert. Ein Ton, so tief, dass du ihn nicht hörst, sondern in den Zähnen spürst.', true);
  const c = await ask(['Dem Ton folgen (sehr schwer!)', 'Ganz schnell wegfahren']); if (c !== 0) { music('meer'); return; }
  await say('Basso Profondo', 'WER … SINGT … HIER … BARITON …?'); const ok = await battle(['basso'], { bg: 'deep', noFlee: true });
  if (ok) { await say('Basso Profondo', 'BRAVO … ENDLICH … MAL … JEMAND … MIT VOLUMEN …|NIMM. ICH HABE … NOCH SIEBEN … ANDERE.'); await giveCharm('krake'); await give('gold', 5000); checkTrophies(); }
}

// ===== Ship interior =====
M.schiff = {
  name: 'Unter Deck', theme: 'ship', music: 'hafen_still', noBanner: true,
  grid: ['####################', '#yy__)######)__yyyy#'.replace(/_/g, '+'), '#++++++++++++++++++#', '#++++++++++++++++++#', '#++++++++++++++++++#', '#+qq++++++++++++qq+#', '#++++++++++++++++++#', '#++++++++++++++++++#', '#++++++++++++++++++#', '#+)++++++++++++++)+#', '#++++++++++++++++++#', '########+11+########'],
  links: {}, ents: {},
  build() {
    const g = this.grid.map(r => [...r.replace(/1/g, 'X')]); puts(g, { S: [7, 6], P: [6, 9], T: [10, 6] }); CREW.forEach((c, i) => put(g, c.spot[0], c.spot[1], 'ABCDEFGH'[i])); g[11] = [...'#########XX#########']; return out(g);
  },
};
const CREWTALK = {
  bratt: async () => {
    if ((S.inv.chilis || 0) >= 3 && !flag('q_chili_done')) { take('chilis', 3); setf('q_chili_done'); await say('Smutje Bratt', 'Feuerschoten! DREI! Komm her, probier.|… Atmest du noch? Gut! Dann ist es mild geworden.'); await give('elixier', 2); await giveCharm('tigerzahn'); return; }
    if (flag('v2') && !flag('q_chili')) { setf('q_chili'); await say('Smutje Bratt', 'Käpt\'n, mir fehlt was. Schärfe! Auf der Vulkaninsel Glutorgel wachsen Feuerschoten. Drei Stück, und ich koche Geschichte.'); toast('Nebenaufgabe: Bratts Feuertopf'); }
    await say('Smutje Bratt', 'Was soll\'s geben?', true); const c = await ask(['Kochen', 'Plaudern', 'Nichts']); if (c === 0) await cookMenu(); if (c === 1) await say('Smutje Bratt', flag('stolen') && !flag('v5') ? 'Ohne Pips schmeckt mir nichts. Und ich schmecke BERUFLICH.' : ['Der Otter hat meine Suppe gegessen. Alle. Mit Topf.', 'Ein gutes Gericht ist wie ein Lied: am Anfang Salz.', 'Früher hab ich auf einem Dreimaster gekocht. Dann hatte er nur noch zwei. Lange Geschichte, viel Fett.'][Math.floor(Math.random() * 3)]);
  },
  tilda: async () => say('Tilda', flag('v3') ? 'Ich hab eine Wolke gesehen, die aussah wie Bratt. Dann hab ich Bratt gesehen, der aussah wie eine Wolke.' : 'Auf deiner Karte mach ich rote Kreuze, wo was vergraben ist. Ich seh so was. Frag nicht, wie.'),
  fiete: async () => { const L = [['Shanty', 'meer'], ['Hafenlied', 'hafen'], ['Bomba-Groove', 'bomba'], ['Nebelwalzer', 'flauten'], ['Basar-Swing', 'basar'], ['Esse-Marsch', 'esse'], ['Glasglocken', 'klirr'], ['Tiefenchor', 'tiefe'], ['Lied der Gezeiten', 'gezeiten'], ['Nells Wiegenlied', 'lullaby'], ['Kampfmusik', 'battle'], ['Rhythmusspiel!', null]]; const i = await pick(L.map(l => l[0]), { cls: 'pos-sub tall', title: 'Fietes Repertoire' }); if (i < 0) return; if (L[i][1]) { music(L[i][1]); toast('♪ ' + L[i][0]); } else { const r = await rhythm('fest2', { gap: 2, bars: 16 }); await say('Fiete Fidel', `${Math.round(r.score * 100)} %! ${grade(r.score)}! Längste Kombo: ${r.best}.`); checkTrophies(); } },
  flora: async () => { healAll(); AU.sfx('heal'); await say('Doktor Flora', 'So, alle wieder ganz. Und esst Obst. Irgendein Obst. Bitte.'); },
  esme: async () => { await say('Schmiedin Esme', 'Zeig her das Zeug. Ich mach\'s härter.'); await smith(Math.min(7, vc() + 2)); },
  berta: async () => say('Bumm-Berta', 'Ich schieß immer als Erste! Das nennt man HÖFLICHKEIT!'),
  nino: async () => { await say('Händler Nino', 'Freundschaftspreis! Also normaler Preis, aber ich lächle dabei.'); await shop(['trank', 'gtrank', 'mtrank', 'aether', 'gaether', 'feder', 'bombe', 'gbombe', 'stimm'].slice(0, 4 + vc()), 'Nino'); },
  echo: async () => { AU.sfx('mel3'); await say('Papagei Echo', ['Kraaah! Abwehr halbiert mehr als die Hälfte! Kraaah!', 'Wer im Takt spielt, trifft härter! Kraaah! Kekse!', 'Holt tief Luft? DUCKEN! DUCKEN!', 'Rlrl! Rlrl! Otter mag Rlrl! Rechts, links, rechts, links!'][Math.floor(Math.random() * 4)]); if (!flag('polkahint')) setf('polkahint'); },
};
CREW.forEach((c, i) => { M.schiff.ents['ABCDEFGH'[i]] = c.look ? { t: 'npc', name: c.name, look: c.look, cond: () => crew(c.id), wander: c.id === 'tilda' ? 1 : 0, talk: CREWTALK[c.id] } : { t: 'mon', spr: 'bird', pal: 'red', name: c.name, cond: () => crew(c.id), talk: CREWTALK[c.id] }; });
Object.assign(M.schiff.ents, {
  S: SV, X: { t: 'trig', run: leaveDeck },
  P: { t: 'otter', cond: () => flag('pips') && !flag('pips_weg'), use: async () => { await say(null, 'Pips hat sich in einem alten Netz zusammengerollt.', true); const c = await ask(['Füttern', 'Kraulen']); if (c === 0) { hideDlg(); await feedPips(); } else { AU.sfx('pips'); await say('Pips', '*wohliges Quieken*'); } } },
  T: { t: 'item', spr: 'page', use: async () => say(null, `Dein Logbuch. »${S.obj}«|(Mehr dazu im Menü unter »Logbuch«.)`) },
});

// ===== Prologue: Salzbrise =====
async function INTRO() {
  AU.layers = 5; music(null);
  await say(null, 'Ein Jahr ist vergangen, seit die Glocke Ewigklang wieder schlägt.|Die Welt hat ihre Farben zurück. Die Vögel singen, die Dünen summen, und in Moosbach wird jeden Abend gefiedelt.|Nur ein Lied hat nie jemand verlernt, weil es nie jemand lernen musste. Es war einfach immer da.|Das Rauschen des Meeres.');
  music('hafen'); await fade(0, 900);
  await say('Ada', '{P}! Die Sonne steht schon über der Mole! Willst du bis zur nächsten Ebbe schlafen?');
}
M.leucht_stube = {
  name: 'Leuchtturm', theme: 'interior', music: 'hafen', noBanner: true,
  grid: ['############', '#uu__qq__yy#', '#__________#', '#____A_____#', '#__________#', '#nnn_____B_#', '#nnn_______#', '#__________#', '#####1######'],
  links: { 1: { to: 'hafen', id: '2', look: 'n', lock: () => flag('ada1') ? null : 'Ada wollte noch etwas sagen.' } },
  look: { u: 'Leuchtturm-Tagebücher. Jeden Abend derselbe Satz: »Licht an. Meer da.«', y: 'Dein Bett. Es riecht nach Salz und Abenteuer. Vor allem nach Salz.', q: 'Der Frühstückstisch. Zwei Tassen, ein Kompass, ein Fischbrötchen.' },
  ents: {
    A: N('Ada', LK.ada, async () => {
      if (!flag('ada1')) {
        await say('Ada', 'Na endlich. Siebzehn Jahre bei mir im Leuchtturm und immer noch kein Frühaufsteher.|Weißt du noch, was ich dir immer sage?'); await say('{P}', '»Das Meer hat dich gebracht, also sei nett zu ihm.« Ja, Ada.');
        await say('Ada', 'Ein Weidenkorb, mitten im Sturm, und ein Baby darin, das LACHT. Vergess ich nie.|So. Jolle wartet am Steg. Er will dir das Angeln beibringen, bevor ihm die Geduld ausgeht. Nimm die hier mit.');
        setf('ada1'); await give('angel'); obj('Triff Fischer Jolle am großen Steg.'); return;
      }
      if (flag('end')) return 'Licht an. Meer da. Und du auch. Mehr brauch ich nicht im Tagebuch.';
      if (flag('stolen') && !flag('v5')) return 'Du hast Pips noch nicht verloren, {P}. Verloren ist nur, wen man nicht mehr sucht.';
      if (flag('v3')) return 'Ich seh dich nachts vom Turm aus. Ein kleiner Punkt mit Segel. Ich lass das Licht extra lang an.';
      if (flag('ship')) return 'Siebzehn Jahre hab ich gewartet, dass dich das Meer zurückruft. Fahr. Und iss was Warmes.';
      if (flag('still')) return 'Die Grotte unter dem Turm … der Eingang liegt am Strand, ganz im Westen. Sei vorsichtig.';
      return 'Jolle wartet am großen Steg, im Süden.';
    }),
    B: CH('l1', 'trank', 2),
  },
};
M.hafen = {
  name: 'Salzbrise', theme: 'town', music: 'hafen', enc: null,
  build() {
    const g = grid(40, 30, '.'); rect(g, 0, 0, 40, 1, 't'); rect(g, 0, 0, 1, 30, 't'); rect(g, 39, 0, 1, 14, 't'); scatter(g, 'f', 34, 71); scatter(g, 't', 14, 72);
    rect(g, 0, 23, 40, 7, '~'); rect(g, 30, 14, 10, 16, '~'); rect(g, 0, 20, 30, 3, 's'); rect(g, 28, 13, 2, 9, 's'); rect(g, 30, 13, 10, 1, 's');
    rect(g, 1, 10, 36, 2, ':'); rect(g, 16, 1, 2, 22, ':'); rect(g, 2, 18, 26, 1, ':');
    house(g, 3, 3, 7, '3'); rect(g, 6, 7, 1, 3, ':'); house(g, 20, 3, 6, '4'); rect(g, 23, 7, 1, 3, ':'); house(g, 20, 13, 6, '5'); rect(g, 23, 17, 1, 1, ':'); house(g, 6, 13, 5, '6'); rect(g, 8, 17, 1, 1, ':');
    rect(g, 33, 2, 4, 6, '#'); put(g, 35, 7, '2'); rect(g, 35, 8, 1, 2, ':'); rect(g, 1, 20, 3, 2, '#'); put(g, 2, 21, '7');
    rect(g, 16, 23, 3, 5, 'b'); rect(g, 19, 25, 4, 1, 'b'); rect(g, 11, 12, 4, 1, 'x'); rect(g, 27, 12, 4, 1, 'x');
    puts(g, { J: [17, 26], F: [15, 25], B: [22, 24], Q: [23, 25], S: [13, 9], H: [18, 9], K: [27, 9], L: [5, 11], T: [29, 5], U: [12, 14], W: [37, 12], R: [19, 20], Z: [10, 20], E: [15, 19], V: [36, 9], G: [16, 12], O: [17, 12], M: [16, 21], I: [17, 21], D: [31, 5], P: [25, 23], C: [12, 21], X: [9, 23], N: [20, 21], Y: [4, 8] });
    return out(g);
  },
  links: {
    2: { to: 'leucht_stube', id: '1', look: 'd' }, 3: { to: 'kneipe', id: '1', look: 'd' }, 4: { to: 'laden_salz', id: '1', look: 'd' }, 5: { to: 'werft', id: '1', look: 'd' }, 6: { to: 'albin', id: '1', look: 'd' },
    7: { to: 'grotte1', id: '1', look: 'd', lock: () => flag('grotte') ? null : 'Eine alte Holztür im Fels. Abgeschlossen. Dahinter gluckert es.' },
  },
  look: { '~': () => 0, '#': 'Der Leuchtturm. Dein Zuhause.' },
  ents: {
    J: N('Fischer Jolle', LK.jolle, async () => {
      if (!flag('jolle1')) {
        await say('Fischer Jolle', 'Da bist du ja! Pass auf, Angeln ist Philosophie:|Erst wartest du. Dann kommt das »!«. Dann drückst du OK. Und dann drückst du immer wieder kurz, damit dein Netz den Fisch im grünen Feld hält.|Siehst du die Ringe im Wasser, links vom Steg? Probier\'s. Ich schau zu und sag nichts. Fast nichts.');
        setf('jolle1'); obj('Fang einen Fisch an den Wasserringen neben dem Steg.'); return;
      }
      if (!flag('pips')) { if (S.st.fish > 0) return FIRSTFISH(); return 'Die Ringe sind links vom Steg. Stell dich an den Rand und drück OK.'; }
      await say('Fischer Jolle', flag('end') ? 'Das Meer rauscht so laut, ich versteh mein eigenes Schweigen nicht mehr. Herrlich! Fisch dabei?' : 'Ich kauf dir deinen Fang ab. Gute Preise, ehrlicher Händedruck, etwas glitschig.', true); const c = await ask(['Alle Fische verkaufen', 'Von der Goldkrabbe erzählen lassen', 'Behalten']);
      if (c === 0) { const [n, g] = sellFish(); if (n) { AU.sfx('chest'); await say('Fischer Jolle', `${n} Fische, macht ${g} Gold. Schönes Silber dabei!`); } else await say('Fischer Jolle', 'Dein Eimer ist leer, Kapitän.'); }
      if (c === 1) { if (flag('q_gold_done')) return 'Drei Stück! Du bist verrückt. Ich mag das.'; if ([1, 2, 3].every(i => flag('gk' + i))) { setf('q_gold_done'); await say('Fischer Jolle', 'Alle drei?! Die jag ich seit dreißig Jahren! Hier, mein Glücksbringer. Dir bringt er mehr.'); await giveCharm('lehrbuch'); await give('gold', 1200); checkTrophies(); return; } setf('q_gold'); return 'Goldkrabben! Drei soll es geben, jede auf einem anderen kleinen Eiland. Schnell wie der Blitz, hart wie Schiffszwieback.|Klang mögen sie nicht. Hab ich gehört. Fang alle drei, und du kriegst mein Logbuch.'; }
    }, { under: 'b', dir: 'u' }),
    F: FS('hafen'), P: FS('hafen'),
    Q: N('Kapitän Rokko', LK.rokko, async () => {
      if (flag('end')) return 'Wenn du mal \'nen Ersten Maat brauchst: Ich bin teuer, laut und verfügbar.';
      if (flag('ship')) return flag('v2') ? 'Morrow und ich, wir sind zusammen zur See gefahren. Bevor Thalis unterging. Danach hat er kein Wort mehr mit mir geredet.' : 'Die {S} ist klein, aber sie verzeiht viel. Fahr einfach gegen einen Steg, wenn du anlegen willst. Sanft wäre schön.';
      if (flag('horn_ok')) return SHIPGIFT();
      if (flag('still')) return 'Zwanzig Jahre zur See, und ich hab sie noch nie STEHEN sehen.';
      return 'Ahoi! Dreißig Jahre fahr ich, und noch jeden Morgen klingt das Meer anders. Hör mal hin!';
    }, { under: 'b', dir: 'l' }),
    B: BOAT({ under: '~', cond: () => flag('ship') }),
    S: SV,
    H: { t: 'sign', text: 'Salzbrise. Tor zum Meer.|Westen: Kneipe »Zur Möwe« · Albins Haus · Grotte. Osten: Hafenmarkt · Werft · Leuchtturm.' },
    K: N('Matrose Kurt', LK.sailor, () => flag('end') ? 'Ich dachte, ich vermisse die Stille. Zwei Minuten lang.' : flag('still') ? 'Mein Boot wackelt nicht. Weißt du, wie falsch sich ein Boot anfühlt, das nicht wackelt?' : 'Die Möwen haben mir mein Brötchen geklaut. Wie jeden Dienstag. Wir haben da inzwischen eine Beziehung.', { wander: 1 }),
    L: N('Mütterchen Wena', LK.krabbe, () => flag('v5') ? 'Thalis … ja. Ich hatte dort eine Schwester. Danke, dass du ihr Hallo gesagt hast. Auf deine Weise.' : flag('still') ? 'Vor zwanzig Jahren war es schon einmal so still. Eine Nacht lang. Am Morgen war die Insel Thalis weg.' : 'Früher gab es eine Insel mehr dort draußen, weißt du. Thalis. Aber davon redet man nicht beim Kaffee.', { wander: 1 }),
    T: { t: 'npc', name: 'Tilda', look: CREW[1].look, cond: () => flag('ship') && !crew('tilda') && (S.tilda || 0) === 0, talk: () => TILDA() }, U: { t: 'npc', name: 'Tilda', look: CREW[1].look, cond: () => flag('q_tilda') && S.tilda === 1, talk: () => TILDA() }, W: { t: 'npc', name: 'Tilda', look: CREW[1].look, cond: () => flag('q_tilda') && S.tilda === 2, talk: () => TILDA() },
    R: N('Mara', LK.mara, async () => {
      if (flag('end')) return 'Ich hab das Lied der Gezeiten aufgeschrieben. Zwölf Strophen. In der achten kommt nur Pips vor.';
      if (flag('sturm')) return 'Wenn du da oben stehst, {P}, sing. Egal, wie es klingt. Glaub mir, das ist der ganze Trick.';
      return flag('v2') ? 'Lio und ich halten hier die Stellung. Solange die Ewigklang schlägt, kommt die Stille nicht an Land.|Aber lange klappt das nicht mehr. Ihre Töne werden müde.' : 'Mein Wiegenlied hast du im Ohr? Links, hoch, links, rechts. Im Takt ist es doppelt so warm.';
    }, { cond: () => flag('still') }),
    Z: N('Lio', LK.lio, async () => {
      if (flag('end')) return 'Beim nächsten Mal bin ich wieder dran, ja? Du kannst ja die Karten zeichnen.';
      if (S.ks1 && !flag('ks1talk')) { setf('ks1talk'); return S.ks1.e ? `${S.ks1.name && S.ks1.name !== 'Lio' ? '(Er grinst.) Nenn mich ruhig ' + S.ks1.name + ', so hieß ich damals. ' : ''}Level ${S.ks1.lv} war ich, als wir die Kathedrale gestürmt haben. Man vergisst nie, wie sich der erste Splitter anfühlt.` : 'Unsere Reise damals … man lernt nie aus. Mach was draus!'; }
      return 'Als Kartograf sag ich dir: Auf See gibt\'s keine Wege. Nur Richtungen. Drück M, dann siehst du deine.';
    }, { cond: () => flag('still') }),
    E: N('Kind Bo', LK.kid, () => flag('end') ? 'Ich hab ne Sandburg gebaut und die Flut hat sie geholt! ENDLICH!' : flag('still') ? 'Meine Sandburg steht seit gestern. Die Flut holt sie nicht. Das ist total langweilig.' : 'Ich bau ne Sandburg! Und nachher holt sie die Flut! Das ist das Beste!', { wander: 1 }),
    V: N('Musikant Edo', LK.edo, async () => {
      if (flag('end')) { await say('Musikant Edo', 'Das ganze Meer ist mein Orchester! Bereit für den Abspann?', true); const c = await ask(['Ja – Abspann!', 'Noch nicht']); if (c === 0) { await say(null, 'Vorher speichern?', true); if (await ask(['Speichern', 'Nein']) === 0) await saveMenu(); await credits(true); } return; }
      return flag('still') ? 'Ich bin extra aus Moosbach gekommen, um am Meer zu spielen. Es spielt nicht mit.' : 'Eine Möwe hat in B-Dur gekreischt! Ich hab mitgeschrieben!';
    }, { wander: 1 }),
    G: { t: 'trig', cond: () => flag('ada1') && !flag('jolle1') && !flag('hin1'), run: async () => { setf('hin1'); await say(null, 'Salzwind, Möwengeschrei und das Rauschen der Wellen. Alles, wie es sein soll.'); } }, O: { t: 'trig', cond: () => false, run: async () => { } },
    M: { t: 'trig', cond: () => flag('horn_ok') && !flag('ship'), run: () => SHIPGIFT() }, I: { t: 'trig', cond: () => flag('horn_ok') && !flag('ship'), run: () => SHIPGIFT() },
    D: DG('hf1', { charm: 'muschelring' }), C: DG('hf2', { bottle: 3 }),
    X: Object.assign(BO(12), { cond: () => flag('end') && !flag('bo_12') }), Y: CH('hf3', 'bombe', 2),
  },
};
delete M.hafen.look['~'];
async function TILDA() {
  if (!flag('q_tilda')) { setf('q_tilda'); S.tilda = 0; await say('Tilda', 'Du hast ein SCHIFF?! Ich will mit! Ich kann super gucken!|Beweis? Okay. Ich versteck mich. Wenn du mich dreimal findest, bist du würdig. Nein, warte. Dann bin ICH … egal! Zähl bis zehn!'); toast('Nebenaufgabe: Adlerauge'); }
  S.tilda++; if (S.tilda < 3) { await say('Tilda', S.tilda === 1 ? '… acht, neun, ZEHN! Such mich!' : 'Menno! Das war mein zweitbestes Versteck! Nochmal!'); await fade(1, 250); await sleep(200); await fade(0, 250); return; }
  await say('Tilda', 'Beim Leuchtturm findet mich sonst NIEMAND! Na gut. Du bist würdig.|Oma hat Ja gesagt. Also, sie hat »Wie bitte?« gesagt, aber im richtigen Ton.'); await recruit('tilda');
}
// first catch → Pips → the sea falls silent
const _fishing0 = fishing;
fishing = async function (pool) { await _fishing0(pool); if (S.st.fish > 0 && flag('jolle1') && !flag('pips') && MAP.id === 'hafen') await FIRSTFISH(); };
async function FIRSTFISH() {
  if (flag('pips')) return;
  await say('Fischer Jolle', 'Ha! Naturtalent! Also, ich hätte das schneller … HE! Was ist das denn?!');
  AU.sfx('pips'); await say(null, 'Etwas Nasses, Braunes, sehr Zufriedenes sitzt plötzlich neben dir. Es kaut. Dein Fisch ist weg.');
  for (const f of FISH) if (S.inv['f_' + f.id]) { take('f_' + f.id); break; }
  await say('Pips', 'Quiek.'); await say('{P}', 'Hey! Das war mein erster Fisch!'); await say('Fischer Jolle', 'Ein Otter! Hab ich hier noch nie gesehen. Na, der hat sich wohl entschieden. Otter suchen sich ihre Leute aus, sagt man.');
  await say('{P}', 'Dann heißt du … Pips. Weil du so quiekst.'); setf('pips'); AU.sfx('lvl');
  await say(null, 'Pips der Otter folgt dir ab jetzt!|(Wenn ein »!« über ihm erscheint, riecht er etwas Vergrabenes. Such die Stelle und drück OK.)');
  await STILL();
}
async function STILL() {
  await sleep(500); music(null); await sleep(900);
  await say(null, 'Und dann hört es auf.|Kein Wind. Keine Welle. Das Meer liegt da wie ein Blatt Papier.');
  await say('Fischer Jolle', '… Hörst du das? Nein. Ich auch nicht. DAS ist es ja.');
  setf('still'); updateSat(); music('silence'); shake(.5); AU.sfx('horn');
  await say(null, 'Vor der Mole gleitet ein schwarzes Schiff aus dem Nichts. Kein Knarren, kein Plätschern. Am Bug steht ein Wort: TACET.');
  await say('Kapitän Morrow', 'Habt keine Angst. Es ist schon vorbei.|Heute Nacht habe ich dem Meer die Stimme genommen. Fünf Stimmen, um genau zu sein. Nie wieder wird es jemanden rufen. Nie wieder jemanden holen.');
  await say('Kapitän Rokko', 'Morrow?! Elias Morrow! Wir dachten, du bist tot!'); await say('Kapitän Morrow', 'Das dachte ich auch, Rokko. Zwanzig Jahre lang.|Bleibt an Land. Dort seid ihr sicher. Alles andere … wird jetzt still.');
  await say('Pips', '*knurrt. Du wusstest nicht, dass Otter knurren können.*'); AU.sfx('run');
  await say(null, 'Das schwarze Schiff verschwindet. Aus dem reglosen Wasser aber krabbeln graue Gestalten an den Steg!');
  await battle(['stillkrabbe'], { noFlee: true, intro: 'Stille Krabben klettern auf den Steg!', after: 'silence' });
  await fade(1, 400); S.x = P.x = P.fx = 17; S.y = P.y = P.fy = 20; P.dir = 'r'; trail.forEach((t, i) => Object.assign(t, { x: 17, y: 20 })); await fade(0, 400);
  await say('???', 'Alles in Ordnung bei euch?!'); await say('Lio', 'Lio aus Moosbach. Das ist Mara. Wir sind geritten wie der Teufel. Die Ewigklang hat heute Morgen geschrien.');
  await say('Mara', 'Wir kennen diese Stille. Vor einem Jahr hätte sie fast die ganze Welt verschluckt. Aber diesmal kommt sie vom Meer.');
  await say('Ada', 'Dann stimmt die alte Geschichte also. Das Meer singt mit fünf Stimmen: Puls, Atem, Glut, Glanz und Choral. Jede wohnt auf einer anderen Insel.|Und unter unserem Leuchtturm liegt etwas, das sie rufen kann. Das Gezeitenhorn.');
  await say('Lio', 'Wir müssen die Glocke schützen, sonst kommt die Stille an Land. Wir können hier nicht weg.'); await say('{P}', '…|Dann fahre ich.');
  await say('Ada', '{P} …'); await say('{P}', 'Das Meer hat mich gebracht. Jetzt braucht es selbst mal jemanden.');
  await say('Mara', 'Dann nimm etwas von mir mit. Ein Lied kann mehr als ein Schwert, wenn man es im Takt spielt.'); await learn('wiege'); S.har = 60;
  await say(null, '(Im Kampf füllt sich die Harmonie-Leiste durch Angriffe, Treffer und Abwehr. Ab 50 kannst du »Melodie« wählen und vier Töne spielen. Drückst du auf den Puls des Rings, wird sie stärker.)');
  if (S.ks1) { await say('Lio', 'Und das hier ist von uns. Aus unserem alten Reisegepäck.'); await give('gold', 100 + S.ks1.lv * 12); await give('gtrank', 2); if (S.ks1.n >= 4) await give('stimm', 2); if (S.ks1.e) await giveCharm('glockchen'); }
  await say('Ada', 'Der Eingang zur Grotte liegt am Strand, ganz im Westen. Hier ist der Schlüssel.'); setf('grotte'); obj('Finde das Gezeitenhorn in der Grotte am Weststrand.'); music('hafen'); updateSat();
}
async function SHIPGIFT() {
  if (flag('ship')) return; await say('Kapitän Rokko', '{P}! Bleib stehen! … Du hast es wirklich. Das Gezeitenhorn.|Ich hab gedacht: Entweder kommt das Kind nicht zurück, oder es braucht ein Schiff. Ich hab auf das Zweite gewettet.');
  await say('Kapitän Rokko', 'Mein allererstes. Sie ist alt, sie knarzt, und sie hat mich nie ersaufen lassen. Aber sie braucht einen neuen Namen. Das bringt Glück.');
  const nm = await nameEntry('Wie soll dein Schiff heißen?', 'Kleine Welle', 14); S.ship.name = nm || 'Kleine Welle'; setf('ship'); setf('karte'); AU.sfx('trophy');
  await say(null, 'Du bist jetzt Kapitän der {S}!'); await say('Lio', 'Und das ist eine Seekarte. Selbst gezeichnet! Die weißen Stellen sind keine Fehler. Die sind Einladungen.');
  await say(null, 'Du erhältst die Seekarte! (Taste M oder im Menü »Karte«)'); await say('Ada', 'Die nächste Insel ist Bomba, im Südosten. Dort wohnt der Puls, sagt man. Komm heim, wenn dir kalt ist. Auch wenn dir nicht kalt ist.');
  await say('Kapitän Rokko', 'Hier liegt sie, am Ende vom Seitensteg. Leinen los, Kapitän!'); obj('Segle nach Bomba im Südosten von Salzbrise.', 'bomba');
}
M.kneipe = {
  name: 'Kneipe »Zur Möwe«', theme: 'interior', music: 'hafen', noBanner: true,
  grid: ['##############', '#uuu_uuuu_uuu#', '#___A________#', '#qqqqqqq_____#', '#__________B_#', '#__q____q____#', '#_C____D_____#', '#__q____q__E_#', '#____________#', '######1#######'],
  links: { 1: { to: 'hafen', id: '3', look: 'n' } },
  ents: {
    A: N('Wirtin Gesa', LK.greta, () => inn(15, 'Wirtin Gesa')),
    B: N('Smutje Bratt', CREW[0].look, async () => {
      if (!flag('ship')) return 'Ich war Schiffskoch. Dann kein Schiff mehr. Jetzt bin ich nur noch Koch. Ohne Koch-Topf.';
      if (!flag('q_bratt')) { setf('q_bratt'); await say('Smutje Bratt', 'Ein eigenes Schiff?! Und wer KOCHT da?|Bring mir zwei Silbersprotten, frisch aus dem Hafen, und ich zeig dir, warum Matrosen meinetwegen geweint haben. Vor Glück! Meistens!'); toast('Nebenaufgabe: Koch ohne Küche'); return; }
      if ((S.inv.f_sprotte || 0) >= 2) { take('f_sprotte', 2); await say('Smutje Bratt', '*riecht* *nickt* *wischt sich eine Träne weg*|Ich pack meine Pfanne.'); await recruit('bratt'); addItem('e_suppe'); await say(null, 'Bratt drückt dir gleich eine Sprottensuppe in die Hand.|(Unter Deck kannst du aus Fischen Gerichte kochen. Sie stärken dein Team für 10 Kämpfe.)'); return; }
      return 'Zwei Silbersprotten. Aus dem Hafen. Glitzernd!';
    }, { cond: () => !crew('bratt') }),
    C: N('Alter Seebär', LK.alt, () => 'Wenn ein Gegner tief Luft holt, dann wehr ab. Alle. Sofort. Hat mir mein linkes Ohr gerettet. Das rechte war schneller.'),
    D: N('Matrosin Inken', { hair: '#e0c060', shirt: '#4a6a9a', pants: '#2a2a4a', style: 'long' }, () => flag('v2') ? 'Der Leuchtturm von Flautenfels brennt wieder? Und ein GEIST macht das Licht? … Noch ein Bier, Gesa.' : 'Gegner haben Schwächen. Feuerzeug mag kein Eis, Fische mögen keinen Sturm. Die orangen Zahlen lügen nicht.'),
    E: CH('kn1', 'aether', 1),
  },
};
M.laden_salz = {
  name: 'Hafenmarkt', theme: 'interior', music: 'hafen', noBanner: true,
  grid: ['############', '#uuu____uuu#', '#_A_____B__#', '#qqq____qqq#', '#__________#', '#____C_____#', '#__________#', '#####1######'], links: { 1: { to: 'hafen', id: '4', look: 'n' } },
  ents: {
    A: N('Händlerin Runa', LK.greta, async () => { await say('Händlerin Runa', 'Frisch, trocken, wasserdicht. Such dir zwei davon aus.'); await shop(['trank', 'aether', 'bombe', 'feder', 'stimm'].concat(vc() > 1 ? ['gtrank'] : [], vc() > 3 ? ['mtrank', 'gaether', 'gbombe'] : []), 'Runa'); }),
    B: N('Schmied Tjark', { hair: '#3a2a1a', shirt: '#6a6a6a', pants: '#3a2a1a', style: 'bald', beard: '#3a2a1a' }, async () => { await say('Schmied Tjark', flag('v5') ? 'Perlmutt und Gezeitenstahl. Für dich hol ich die gute Zange raus.' : 'Bootshaken anspitzen? Ölzeug flicken? Ich mach alles, was nicht tropft.'); await smith(flag('v5') ? 7 : 1); }),
    C: N('Kundin Lene', LK.krabbe, () => 'Talismane legst du im Menü unter »Ausrüstung« an. Jeder nur einen! Ich hab drei getragen und bin umgefallen.', { wander: 1 }),
  },
};
M.werft = {
  name: 'Heddas Werft', theme: 'interior', music: 'hafen', noBanner: true,
  grid: ['##############', '#))______uu))#', '#____________#', '#___qqqq_____#', '#_____A______#', '#)___________#', '#))_____B____#', '#____________#', '######1#######'], links: { 1: { to: 'hafen', id: '5', look: 'n' } },
  ents: {
    A: N('Schiffsbauerin Hedda', LK.hedda, async () => {
      if (!flag('ship')) return 'Vorsicht, frisch geteert. Ich auch.';
      const up = async (it, txt, after) => { take(it); await say('Schiffsbauerin Hedda', txt); await fade(1, 400); for (let i = 0; i < 5; i++) { AU.sfx('hit'); await sleep(230); } await fade(0, 400); AU.sfx('trophy'); await after(); };
      if (has('eisenholz')) return up('eisenholz', 'Ist das … EISENHOLZ?! Weißt du, was das ist? Das ist mein Geburtstag! Raus hier, in fünf Minuten hat dein Schiff eine neue Haut!', async () => { S.ship.rumpf = 1; await say(null, 'Die {S} hat jetzt einen Eisenholz-Rumpf! Sie kann Riffe überqueren.'); await say('Schiffsbauerin Hedda', 'Riffe? Pah. Fahr drüber wie über Butter. Harte, spitze Butter.|Im Nordosten hinter dem Riffgürtel liegt Flautenfels. Und genau östlich das Basar-Atoll, falls du dein Gold loswerden willst.'); obj('Überquere die Riffe und segle nach Flautenfels im Nordosten.', 'flauten'); });
      if (has('nebeltuch')) return up('nebeltuch', 'Gewebter Wind … den kann man nicht nähen. Den muss man überreden. Ich bin sehr überzeugend.', async () => { S.ship.segel = 1; await say(null, 'Die {S} hat jetzt ein Sturmsegel! Sie ist schneller und trotzt jedem Sturm.'); obj('Durchquere den Sturmgürtel im Osten nach Glutorgel.', 'esse'); });
      if (has('glutstahl')) return up('glutstahl', 'Noch WARM! Halt mal. Nein, halt nicht! Gib her!', async () => { S.ship.rumpf = 2; await say(null, 'Die {S} hat jetzt einen Glutstahl-Bug! Packeis schmilzt vor ihr.'); obj('Brich durch das Packeis im Nordosten nach Klirr.', 'klirr'); });
      if (has('tiefenglas')) return up('tiefenglas', 'Du willst mit einem Schiff nach UNTEN? Freiwillig? … Endlich mal eine interessante Bestellung.', async () => { S.ship.glocke = 1; await say(null, 'Die {S} hat jetzt eine Tauchglocke aus Tiefenglas!'); obj('Tauche hinab nach Thalis, südlich des Packeises.', 'thalis'); });
      if (flag('end')) return 'Bring sie heil zurück, hab ich gesagt. Und was machst du? Bringst sie heil zurück! Unglaublich!';
      return S.ship.rumpf ? 'Die {S} hält. Bring mir mehr verrücktes Material, dann hält sie noch mehr aus.' : 'Schönes altes Mädchen, deine {S}. Aber gegen Riffe hilft nur Eisenholz. Wächst auf Bomba, tief im Tempel.';
    }),
    B: CH('we1', 'feder', 1),
  },
};
M.albin = {
  name: 'Albins Haus', theme: 'interior', music: 'hafen', noBanner: true,
  grid: ['###########', '#uu_____uu#', '#_________#', '#___qq____#', '#____A____#', '#nn_____B_#', '#nn_______#', '#####1#####'], links: { 1: { to: 'hafen', id: '6', look: 'n' } },
  ents: {
    A: N('Komponist Albin', { hair: '#e8e8e8', shirt: '#5a3a6a', pants: '#2a2a3a', style: 'long' }, async () => {
      if (S.mel.length >= 10 && !flag('albin')) { setf('albin'); await say('Komponist Albin', 'Du kennst ja fast alle Melodien der See! Nimm mein altes Metronom. Es tickt immer einen Hauch zu optimistisch.'); await giveCharm('metronom'); return; }
      return ['Vier Töne reichen für alles. Freude, Regen, Frühstück. Probier im Kampf ruhig mal eine Folge aus, die du NICHT kennst. So hab ich alles entdeckt!', 'Eine geheime Otter-Melodie soll es geben. Rechts, links … und dann irgendwie dasselbe noch mal.', 'Auf dem schwarzen Schiff spielt man angeblich einen Marsch: zweimal hoch, zweimal runter. Fröhlich ist was anderes.'][Math.floor(Math.random() * 3)];
    }), B: CH('al1', 'stimm', 1),
  },
};
// ---- Grotto: tide tutorial ----
M.grotte1 = {
  name: 'Leuchtturmgrotte', theme: 'cave', music: 'eishoehle', enc: { area: 'grotte', all: 1, gap: 20 }, tide0: false,
  build() {
    const g = grid(34, 26, '#'); rooms(g, [[2, 19, 8, 5], [13, 18, 8, 6], [24, 17, 8, 7], [24, 7, 8, 6], [12, 6, 8, 7], [2, 5, 7, 8], [13, 1, 7, 3]], 'g');
    rect(g, 10, 21, 3, 2, 'g'); rect(g, 21, 20, 3, 2, 'g'); rect(g, 27, 13, 2, 4, 'g'); rect(g, 20, 9, 4, 2, 'g'); rect(g, 9, 9, 3, 2, 'g'); rect(g, 15, 4, 2, 2, 'g');
    rect(g, 27, 13, 2, 4, 'e'); rect(g, 12, 6, 8, 2, '~'); rect(g, 15, 6, 2, 2, 'l'); rect(g, 9, 9, 3, 2, 'l'); rect(g, 14, 19, 2, 2, '~'); rect(g, 2, 5, 2, 2, '~');
    puts(g, { 1: [5, 23], C: [15, 23], S: [8, 20], H: [28, 19], W: [31, 23], T: [25, 18], U: [18, 11], D: [3, 11], E: [25, 8], G: [31, 8], 2: [16, 1] }); put(g, 5, 23, '1'); return out(g);
  },
  links: { 1: { to: 'hafen', id: '7', look: 'g' }, 2: { to: 'grotte2', id: '1', look: 'g' } },
  ents: {
    S: SV, C: CH('g1', 'trank', 2), W: CH('g2', 'gold', 60), D: CC('g3', 'panzer'), G: CH('g4', 'aether', 2), E: { t: 'sign', text: 'In Stein geritzt: »Was die Ebbe freigibt, holt die Flut zurück. Wer beide fragt, kommt überall hin.«' },
    T: TD, U: TD,
    H: { t: 'item', spr: 'horn', cond: () => !has('horn'), use: async () => { AU.sfx('chest'); addItem('horn'); flash('#6ac0ff', .5); await say(null, 'Auf einem Sockel aus Korallen liegt ein großes, schimmerndes Horn.|Du erhältst das Gezeitenhorn!'); MAP.tide = true; S.tides.grotte1 = true; AU.sfx('tideup'); shake(.7); await sleep(700); await say(null, 'Kaum hebst du es hoch, rauscht Wasser in die Grotte! Der Weg nach Norden ist überflutet.'); await say('Pips', 'Quiek?! *zeigt auf die Steinmuschel links oben im Raum*'); obj('Blas das Horn an einer Gezeitenmuschel und finde den Weg nach Norden.'); } },
  },
};
M.grotte2 = {
  name: 'Kammer der fünf Stimmen', theme: 'cave', music: 'eishoehle',
  build() { const g = grid(20, 16, '#'); rect(g, 2, 2, 16, 11, 'g'); rect(g, 9, 13, 2, 3, 'g'); rect(g, 2, 2, 4, 3, '~'); rect(g, 14, 2, 4, 3, '~'); puts(g, { 1: [[9, 15], [10, 15]], B: [9, 6], Q: [[9, 9], [10, 9]], K: [[7, 3], [12, 3]], S: [4, 11], C: [16, 11] }); rect(g, 2, 9, 7, 1, 'g'); for (let x = 2; x < 18; x++) if (x !== 9 && x !== 10) put(g, x, 9, x % 2 ? 'g' : 'o'); for (let x = 3; x < 18; x += 2) if (x !== 9) put(g, x, 9, 'k'); return out(g); },
  links: { 1: { to: 'grotte1', id: '2', look: 'g' } },
  ents: {
    S: SV, C: CH('g5', 'feder', 1), K: { t: 'item', spr: 'pearl', use: async () => say(null, 'Eine Perle, so groß wie dein Kopf. Darin flackert ein Bild: fünf Inseln, durch Wellen verbunden.') },
    B: { t: 'mon', spr: 'crab', pal: 'red', big: 1, cond: () => !flag('horn_ok') },
    Q: { t: 'trig', cond: () => !flag('horn_ok'), run: async () => {
      await say(null, 'Vor einem Wandbild hockt eine Krabbe, groß wie ein Ruderboot. Ihr Panzer ist grau und stumm.'); await say('Pips', '*versteckt sich hinter deinem Bein. Und dann hinter dem anderen.*');
      await battle(['scherenkoenig']); await say(null, 'Das Grau blättert ab. Darunter leuchtet der Panzer rot. Die Krabbe klappert zweimal, verlegen, und krabbelt davon.');
      setf('horn_ok'); await say(null, 'Das Wandbild zeigt fünf Inseln. Über jeder schwebt ein Zeichen: eine Trommel, eine Flöte, eine Orgel, ein Glöckchen, ein singender Mund.|In der Mitte ein riesiger Wal. Und auf seinem Rücken … ein kleiner Otter?');
      await say('Pips', '…'); await say('{P}', 'Pips? Kennst du das?'); await say('Pips', '*niest*'); await say(null, 'Unter dem Bild stehen vier Töne. Du summst sie. Das Wasser zittert.'); await learn('brandung');
      obj('Kehre zum großen Steg in Salzbrise zurück.');
    } },
  },
};

// ===== small islets =====
function eiland(id, name, theme, extra, ents) {
  M[id] = { name, theme, music: 'meer', build() { const g = grid(17, 13, '~'); blob(g, 8, 5.5, 7.4, 5, id.charCodeAt(3) * 7, '.', 's', 1.6); scatter(g, 't', 14, id.charCodeAt(3)); scatter(g, 'f', 10, 7); rect(g, 7, 7, 3, 4, 's'); rect(g, 7, 10, 3, 2, 'b'); rect(g, 6, 4, 5, 3, '.'); puts(g, { B: [6, 11], D: [8, 5] }); extra(g); return out(g); }, links: {}, ents: Object.assign({ B: BOAT({ under: '~' }) }, ents) };
}
const GK = n => ({ t: 'mon', spr: 'crab', pal: 'gold', cond: () => flag('q_gold') && !flag('gk' + n), talk: async () => { await say(null, 'Eine Goldkrabbe! Sie funkelt dich herausfordernd an.'); const ok = await battle(['goldkrabbe'], { noFlee: true }); if (ok) { setf('gk' + n); await say(null, `Goldkrabbe gefangen! (${[1, 2, 3].filter(i => flag('gk' + i)).length}/3)`); if ([1, 2, 3].every(i => flag('gk' + i))) await say(null, 'Das war die letzte! Fischer Jolle in Salzbrise wird staunen.'); } } });
eiland('eil1', 'Kuckuckseiland', 'moor', g => puts(g, { E: [5, 5], F: [11, 5], S: [10, 8] }), { D: DG('e1', { charm: 'federkette' }), E: BO(6), F: GK(2), S: FS('meer') });
eiland('eil2', 'Krümeleiland', 'jungle', g => puts(g, { E: [5, 5], F: [11, 5] }), { D: DG('e2', { item: 'gold', n: 300 }), E: CH('e2b', 'gtrank', 2), F: GK(1) });
eiland('eil3', 'Muscheleiland', 'village', g => puts(g, { E: [5, 5], F: [11, 5] }), { D: DG('e3', { charm: 'perlohr' }), E: CH('e3b', 'stimm', 2), F: N('Einsiedler Knut', LK.alt, () => flag('v4') ? 'Thalis liegt südlich vom Packeis. Wenn es ganz still ist, sieht man nachts Lichter unter Wasser.' : 'Ich bin hierhergezogen, weil ich Ruhe wollte. Jetzt hab ich Ruhe. Ich nehm alles zurück.') });
eiland('eil4', 'Pfeifeneiland', 'moor', g => puts(g, { E: [5, 5], F: [11, 5] }), { D: DG('e4', { item: 'elixier', n: 1 }), E: CH('e4b', 'gbombe', 2), F: GK(3) });
eiland('eil5', 'Letztes Eiland', 'village', g => puts(g, { E: [5, 5], F: [11, 5] }), { D: DG('e5', { charm: 'ankerkreuz' }), E: BO(11), F: N('Philosophierende Möwe', { skin: '#f4f4f4', hair: '#f4f4f4', shirt: '#f4f4f4', pants: '#e8a030', style: 'bald' }, () => 'Kreisch. (Du bist dir sicher, dass sie gerade gesagt hat: »Auch die Flut war mal Ebbe.«)') });

// ===== Vael's hermitage =====
M.klause = {
  name: 'Vaels Klause', theme: 'village', music: 'lullaby',
  build() { const g = grid(19, 15, '~'); blob(g, 9, 6.5, 8.6, 6, 99, '.', 's', 1.4); scatter(g, 'f', 40, 4); scatter(g, 't', 18, 6); rect(g, 6, 4, 7, 7, '.'); house(g, 7, 1, 5, 'h'); rect(g, 9, 5, 1, 7, ':'); rect(g, 8, 11, 3, 3, 'b'); puts(g, { V: [10, 6], S: [7, 7], B: [7, 13], N: [5, 7], D: [13, 7], P: [9, 4] }); put(g, 9, 5, ':'); return out(g); },
  links: {}, ents: {
    B: BOAT({ under: '~' }), S: SV, P: { t: 'sign', text: 'Ein Zettel an der Tür: »Bin im Garten. Bitte laut anklopfen. Ich mag das inzwischen.«', hidden: false }, D: DG('kl1', { item: 'stimm', n: 2 }),
    N: { t: 'item', spr: 'page', use: async () => say(null, 'Notenblätter, mit Steinen beschwert. Obendrauf steht: »Für Nell. Und für alle, die zuhören.«') },
    V: N('Vael', LK.vael, async () => {
      if (!flag('vael0')) { setf('vael0'); await say('Vael', 'Besuch. Mit Otter. Das ist … neu.|Du weißt, wer ich bin? Ich bin der Mann, der letztes Jahr die ganze Welt zum Schweigen bringen wollte.'); await say('{P}', 'Mara sagt, du hast es wiedergutgemacht.'); await say('Vael', 'Mara ist meine Schwester, sie ist befangen. Ich arbeite noch daran.|Dieser Morrow … ich kenne, was in ihm vorgeht. Wer die Welt still macht, will etwas Bestimmtes nicht mehr hören. Finde heraus, was. Dann findest du ihn.'); setf('q_vael'); S.vael = 0; toast('Nebenaufgabe: Vaels Schule'); }
      if (flag('end') && S.vael >= 3) return 'Du hast ihn nicht besiegt, du hast ihm zugehört. Den Unterschied habe ich erst mit dreißig verstanden.';
      if (S.vael >= 3) return 'Ich kann dir nichts mehr beibringen. Na ja. Klavier vielleicht.';
      const need = [0, 2, 4][S.vael]; if (vc() < need) return `Komm wieder, wenn du ${need} Stimmen befreit hast. Dann bist du so weit für die nächste Prüfung.`;
      await say('Vael', ['Lektion eins: Ein Dirigent schlägt nicht den Takt. Er ist der Takt. 55 Prozent genügen mir.', 'Lektion zwei: schneller. Das Leben fragt auch nicht. 60 Prozent.', 'Letzte Lektion. Ich schone dich nicht. 65 Prozent.'][S.vael], true);
      if (await ask(['Ich bin bereit', 'Später']) !== 0) return;
      const r = await rhythm(['gezeiten', 'meer', 'fest3'][S.vael], { gap: [4, 3, 3][S.vael], bars: [9, 13, 13][S.vael], spd: [95, 115, 130][S.vael] }), ok = r.score >= [.55, .6, .65][S.vael]; checkTrophies();
      if (!ok) return `${Math.round(r.score * 100)} Prozent. Noch nicht. Aber du hast nicht aufgehört, das zählt.`;
      S.vael++; await say('Vael', `${Math.round(r.score * 100)} Prozent. ${grade(r.score)}.`);
      if (S.vael === 1) { await say('Vael', 'Nimm dies. Ein Zeichen, das alles anhält. Ich habe es einmal falsch benutzt. Du machst das besser.'); await learn('fermate'); }
      if (S.vael === 2) await giveCharm('brunnen'); if (S.vael === 3) { setf('q_vael_done'); await giveCharm('metronom'); await say('Vael', 'Mein eigenes. Es hat mich durch das Dunkelste begleitet. Bring ihm bei, wie Hell klingt.'); checkTrophies(); }
    }),
  },
};
