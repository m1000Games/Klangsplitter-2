// ===== Turn-based battles =====
let B = null;
const BG = {
  village: ['#5a8ad0', '#a8d0f0', '#5a9e48', '#3f7f3a'], forest: ['#1e3a2a', '#3a6a4a', '#2f6a3a', '#1f4a2a'], town: ['#6a9ae0', '#c0e0f8', '#c9b48a', '#a8946a'],
  cave: ['#120e20', '#2a2440', '#3a3550', '#24203a'], desert: ['#e09050', '#f8d890', '#e0c07a', '#c09a5a'], temple: ['#3a2818', '#6a4a2a', '#a88a52', '#7a6038'],
  tower: ['#6a8ae0', '#d8e8fc', '#c8d8ee', '#a0b4d4'], jungle: ['#1a5a4a', '#8ad0a0', '#2e8a48', '#1f5a34'], moor: ['#6a8a94', '#c0d0d4', '#6e8e80', '#54706a'], lava: ['#2a0e18', '#b8401e', '#5a4048', '#33222c'],
  ice: ['#6aa0d8', '#e0f0fc', '#dce8f4', '#a4c4e4'], deep: ['#06142c', '#1a5a78', '#2e6a78', '#1c4a5c'], sea: ['#4a90d8', '#c0e4f8', '#2a6cb0', '#1e4e88'], ship: ['#1a120e', '#3e2a1c', '#7a5434', '#563822'], dark: ['#0a0814', '#241e36', '#3a3550', '#1a1628'], storm: ['#0c0c24', '#3c3c70', '#4a4c7c', '#26264a'],
  cathedral: ['#0a0818', '#2a2040', '#3a3450', '#1e1a2c'], interior: ['#3a2a1a', '#6a4a2a', '#98744a', '#6a4a2a'],
};
function hname(m) { return m.id === 'mika' ? S.pname : HEROES[m.id].name; }
function bmsg(t, ms = 900) {
  const e = $('#bmsg'); e.textContent = sub(t); e.classList.remove('hidden');
  return new Promise(res => { let done = false; const fin = () => { if (done) return; done = true; pop(); res(); }; const pop = pushUI(k => { if (k === 'ok') fin(); }); setTimeout(fin, ms); });
}
function renderParty(active) {
  $('#bparty').innerHTML = S.party.map((m, i) => `<div class="bp ${m.hp <= 0 ? 'ko' : ''} ${i === active ? 'act' : ''}" id="bp${i}">
    <div class="cn">${esc(hname(m))}${m.buff && Object.keys(m.buff).length ? ' <small>▲</small>' : ''}${m.st && m.st.gift > 0 ? ' <small class="gi">☠</small>' : ''}${m.st && m.st.lahm > 0 ? ' <small class="la">⚡</small>' : ''}</div>
    <div class="cr">KP ${m.hp}</div>${hpbar(m.hp, stat(m, 'hp'))}<div class="cr">MP ${m.mp}</div>${hpbar(m.mp, stat(m, 'mp'), 'mp')}</div>`).join('');
  $('#bhar i').style.width = S.har + '%'; $('#bhar').classList.toggle('full', S.har >= 50);
}
function popN(x, y, text, col) { B.pops.push({ x, y, text: String(text), col, t: 0 }); }
function partyPop(i, text, col) {
  const el = $('#bp' + i); if (!el) return; const p = document.createElement('div'); p.className = 'dmg'; p.style.color = col; p.textContent = text; el.appendChild(p);
  el.classList.remove('hurt'); void el.offsetWidth; if (col === '#ff6a6a') el.classList.add('hurt'); setTimeout(() => p.remove(), 900);
}
function calc(atk, def, pow) { return Math.max(1, Math.round((atk * pow - def * .55) * (.88 + Math.random() * .24))); }
function aliveE() { return B.en.filter(e => e.hp > 0); }
function aliveP() { return S.party.filter(m => m.hp > 0); }


const MCOST = 50;
function addHar(n, m) { if (!flag('mel')) return; S.har = clamp(S.har + n * (m && charm(m, 'har') ? 2 : 1), 0, 100); }
function eImg(e) { return e.spr === 'person' ? personSprite(e.look, e.big ? 'd' : 'l', 0) : monSprite(e.spr, e.pal); }
async function battle(group, o = {}) {
  const prevMusic = AU.songName, prevMode = mode, df = DIFF[S.diff];
  const ens = group.map((id, i) => { const t = EN[id].boss && !EN[id].noscale ? scaleBoss(EN[id], S.party) : EN[id]; const hp = Math.round(t.hp * df.hp); return Object.assign({}, t, { max: hp, hp, fl: 0, a: 1, i, stun: 0 }); });
  const n = ens.length; ens.forEach((e, i) => { e.cx = W / 2 + 36 + (i - (n - 1) / 2) * (e.big ? 100 : n > 2 ? 70 : 78); e.cy = e.big ? 98 : 106; });
  B = { en: ens, pops: [], bg: o.bg || (MAP && MAP.d.theme) || 'village', boss: ens.some(e => e.boss), t: 0, noFlee: o.noFlee || ens.some(e => e.boss), shake: 0 };
  AU.sfx('run'); for (let i = 0; i < 3; i++) { flash('#fff', .15); await sleep(100); }
  music(o.music || (B.boss ? 'boss' : 'battle'));
  mode = 'battle'; $('#battle').classList.remove('hidden'); $('#bhar').style.display = flag('mel') ? '' : 'none';
  if (crew('echo')) S.har = Math.max(S.har, 30);
  for (const m of S.party) { m.buff = {}; m.st = {}; m.taunt = 0; m.guard = false; } renderParty(-1);
  const names = [...new Set(ens.map(e => e.name))].join(' & ');
  await bmsg(o.intro || (B.boss ? `${names} stellt sich euch entgegen!` : `${names} ${ens.length > 1 ? 'tauchen' : 'taucht'} auf!`), 1000);
  if (o.sea && crew('berta')) { await bmsg('Bumm-Berta feuert die Kanone ab!', 600); AU.sfx('kanone'); B.shake = .5; for (const e of aliveE()) await hitEnemy(e, Math.max(8, Math.round(e.max * .22))); }
  let result = aliveE().length ? null : 'win', round = 0;
  while (!result) {
    const acts = [], party = S.party; round++;
    for (let i = 0; i < party.length; i++) {
      const m = party[i]; if (m.hp <= 0) continue; m.guard = false;
      if (m.st.lahm > 0) { m.st.lahm--; await bmsg(`${hname(m)} ist gelähmt!`, 600); renderParty(-1); continue; }
      renderParty(i);
      const a = await command(m, i, acts);
      if (a.flee) {
        if (B.noFlee) { await bmsg('Hier gibt es kein Entkommen!', 900); i--; continue; }
        const ok = Math.random() < .6 + (stat(S.party[0], 'spd') - Math.max(...aliveE().map(e => e.spd))) * .03;
        AU.sfx('run');
        if (ok) { await bmsg('Ihr seid entkommen!', 700); result = 'flee'; break; }
        await bmsg('Die Flucht misslingt!', 700); break;
      }
      acts.push(a);
    }
    if (result) break;
    renderParty(-1);
    for (const e of aliveE()) {
      let mv = e.moves[Math.floor(Math.random() * e.moves.length)];
      if (e.charged) mv = 'release'; else if (e.phase === 1) { mv = 'charge'; e.phase = 2; } else if (mv === 'charge' && (round < 3 || e.lastCh > round - 4)) mv = 'atk';
      if (mv === 'charge') e.lastCh = round;
      acts.push({ enemy: e, move: mv });
    }
    if (flag('pips') && !flag('pips_weg') && Math.random() < .22 + S.pipsLv * .03) acts.push({ pips: 1 });
    for (const a of acts) a.sp = a.pips ? 5 + Math.random() * 40 : (a.enemy ? a.enemy.spd : stat(a.m, 'spd')) * (.8 + Math.random() * .4) + (a.guard || (a.s && a.s.taunt) ? 999 : 0);
    acts.sort((a, b) => b.sp - a.sp);
    for (const a of acts) {
      if (a.enemy ? a.enemy.hp <= 0 : a.m && a.m.hp <= 0) continue;
      if (!aliveE().length || !aliveP().length) break;
      if (a.pips) await pipsAct(); else await execAct(a); renderParty(-1);
      for (const e of aliveE()) if (e.boss && !e.phase && e.hp < e.max * .5) { e.phase = 1; e.atk = Math.round(e.atk * 1.1); e.mag = Math.round(e.mag * 1.1); shake(.4); B.shake = .4; AU.sfx('boom'); if (e.half) await bmsg(e.half, 1300); }
      if (!aliveE().length) { result = 'win'; break; }
      if (!aliveP().length) { result = 'lose'; break; }
    }
    if (!result) for (const m of aliveP()) {
      if (m.st.gift > 0) { m.st.gift--; const d = Math.min(m.hp - 1, Math.max(1, Math.round(stat(m, 'hp') * .06))); if (d > 0) { m.hp -= d; renderParty(-1); partyPop(S.party.indexOf(m), d, '#c07af0'); await sleep(250); } }
      if (charm(m, 'regen')) healParty(m, Math.round(stat(m, 'hp') * charm(m, 'regen')));
      if (charm(m, 'mreg')) m.mp = Math.min(stat(m, 'mp'), m.mp + charm(m, 'mreg'));
    }
    for (const m of S.party) { if (m.taunt) m.taunt--; for (const k in m.buff) { m.buff[k]--; if (m.buff[k] <= 0) delete m.buff[k]; } }
  }
  $('#bmsg').classList.add('hidden');
  if (result === 'win') {
    music('victory'); S.st.win++; for (const e of ens) S.best[e.id] = (S.best[e.id] || 0) + 1;
    const xp = ens.reduce((s, e) => s + e.xp, 0), gold = ens.reduce((s, e) => s + e.gold, 0); S.gold += gold;
    await bmsg(`Sieg! ${xp} EP und ${gold} Gold erhalten.`, 1300);
    for (const m of S.party) {
      m.xp += Math.round(xp * (charm(m, 'xp') || 1)); let up = 0;
      while (m.xp >= need(m.lv) && m.lv < 50) {
        m.xp -= need(m.lv); const oh = stat(m, 'hp'), om = stat(m, 'mp'); m.lv++; up = 1;
        if (m.hp > 0) m.hp += stat(m, 'hp') - oh; m.mp += stat(m, 'mp') - om; AU.sfx('lvl'); renderParty(-1);
        await bmsg(`${hname(m)} erreicht Level ${m.lv}!`, 900);
        for (const s of SKILLS[m.id]) if (s.lv === m.lv) await bmsg(`${hname(m)} lernt ${s.name}!`, 1300);
      }
    }
    if (S.meal && --S.meal.n <= 0) { S.meal = null; for (const m of S.party) m.hp = Math.min(m.hp, stat(m, 'hp')); }
    checkTrophies();
  }
  for (const m of S.party) { m.buff = {}; m.guard = false; m.st = {}; m.taunt = 0; }
  $('#battle').classList.add('hidden'); $('#bmsg').classList.add('hidden');
  if (result === 'lose') {
    if (o.canLose) { for (const m of S.party) if (m.hp <= 0) m.hp = 1; mode = prevMode; music(prevMusic); B = null; return false; }
    B = null; busy = 0; await gameOver(); return new Promise(() => { });
  }
  for (const m of S.party) if (m.hp <= 0) m.hp = 1;
  mode = 'field'; B = null; music(o.after || (MAP && MAP.d.music) || prevMusic);
  await fade(1, 100); fade(0, 220);
  return result === 'win';
}

async function command(m, i, acts) {
  while (true) {
    const used = acts.filter(a => a.kind === 'mel').length * MCOST, can = S.har - used >= MCOST, mel = flag('mel');
    const opts = [{ label: 'Angriff', k: 'atk' }, { label: 'Fähigkeit', k: 'skill' }]; if (mel) opts.push({ label: 'Melodie', k: 'mel', disabled: !can, right: '♪' });
    opts.push({ label: 'Gegenstand', k: 'item' }, { label: 'Abwehr', k: 'guard' }, { label: 'Flucht', k: 'flee' });
    const c = opts[await pick(opts, { cls: 'pos-bcmd', title: hname(m), cancel: false })].k;
    if (c === 'atk') { const t = await pickEnemy(); if (t) return { m, kind: 'atk', target: t }; }
    if (c === 'skill') {
      const sk = skillsOf(m), d = panel('', 'pos-bdesc');
      const s = await pick(sk.map(s => ({ label: s.name, right: s.mp + ' MP', disabled: m.mp < s.mp })), { cls: 'pos-bsub', title: 'MP ' + m.mp + '/' + stat(m, 'mp'), onMove: j => d.textContent = sk[j].desc + (sk[j].el ? ` [${ELN[sk[j].el]}]` : '') });
      d.remove();
      if (s >= 0) { const sk1 = sk[s]; const t = await pickTarget(sk1.t); if (t) return { m, kind: 'skill', s: sk1, target: t }; }
    }
    if (c === 'mel') { const r = await melodyInput(); if (r) return { m, kind: 'mel', seq: r.seq, beat: r.beat }; }
    if (c === 'item') {
      const ids = Object.keys(S.inv).filter(k => S.inv[k] > 0 && ITEMS[k] && !ITEMS[k].key && !ITEMS[k].fish && !ITEMS[k].food);
      if (!ids.length) { toast('Keine Gegenstände.'); continue; }
      const d = panel('', 'pos-bdesc');
      const s = await pick(ids.map(k => ({ label: ITEMS[k].name, right: '×' + S.inv[k] })), { cls: 'pos-bsub', title: 'Gegenstände', onMove: j => d.textContent = ITEMS[ids[j]].desc });
      d.remove();
      if (s >= 0) { const it = ITEMS[ids[s]]; const t = await pickTarget(it.t); if (t) return { m, kind: 'item', id: ids[s], target: t }; }
    }
    if (c === 'guard') return { m, kind: 'guard', guard: true };
    if (c === 'flee') return { m, flee: true };
  }
}
const ARR = { u: '↑', r: '→', d: '↓', l: '←' }, ACOL = { u: '#f4e04a', r: '#f06a8a', d: '#6ab0f8', l: '#60d880' }, KDIR = { up: 'u', right: 'r', down: 'd', left: 'l' };
const seqHtml = q => [...q].map(c => `<i class="nt" style="color:${ACOL[c]}">${ARR[c]}</i>`).join('');
function knownMel() { return MELODIES.filter(x => S.mel.includes(x.id)); }
// Enter four notes; pressing on the pulse makes the melody stronger.
function melodyInput(free) {
  return new Promise(res => {
    let seq = '', beat = 0; const t0 = performance.now(), PER = 620;
    const p = panel(`<div class="ltitle">Spiel vier Töne – am besten im Takt!</div><div class="mslots"><span></span><span></span><span></span><span></span><b class="mring"></b></div><div class="mlist">${knownMel().map(x => `<div data-s="${x.seq}">${seqHtml(x.seq)}<em>${esc(x.name)}</em><small>${esc(x.desc)}</small></div>`).join('')}</div><div class="hint">Pfeiltasten = Töne · Esc = zurück</div>`, 'pos-mel');
    const sl = p.querySelectorAll('.mslots span'), ring = p.querySelector('.mring'); let raf;
    const loop = () => { const ph = ((performance.now() - t0) % PER) / PER; ring.style.transform = `scale(${1.5 - .7 * (1 - Math.abs(ph - .5) * 2)})`; ring.style.opacity = Math.abs(ph - .5) * 2; raf = requestAnimationFrame(loop); }; loop();
    const fin = v => { pop(); cancelAnimationFrame(raf); p.remove(); res(v); };
    const pop = pushUI((k, rep) => {
      if (rep || seq.length >= 4) return;
      if (k === 'cancel' && !seq) { AU.sfx('back'); fin(null); return; }
      const d = KDIR[k]; if (!d) return;
      const ph = ((performance.now() - t0) % PER), on = Math.min(ph, PER - ph) < 130; if (on) beat++;
      sl[seq.length].innerHTML = `<i class="nt" style="color:${ACOL[d]}">${ARR[d]}</i>${on ? '<small>Im Takt!</small>' : ''}`; seq += d; AU.sfx('mel' + 'dlru'.indexOf(d));
      for (const r of p.querySelectorAll('[data-s]')) r.classList.toggle('off', !r.dataset.s.startsWith(seq));
      if (seq.length === 4) setTimeout(() => fin({ seq, beat }), 380);
    });
  });
}
async function pickEnemy() {
  const al = aliveE(); if (al.length === 1) return al[0];
  const i = await pick(al.map(e => e.name), { cls: 'pos-bsub', title: 'Ziel', onMove: j => { B.en.forEach(e => e.tg = false); al[j].tg = true; } });
  B.en.forEach(e => e.tg = false); return i < 0 ? null : al[i];
}
async function pickTarget(t) {
  if (t === 'enemy') return pickEnemy();
  if (t === 'enemies' || t === 'party' || t === 'self') return t;
  const list = t === 'dead' ? S.party.filter(m => m.hp <= 0) : aliveP();
  if (!list.length) { toast('Kein gültiges Ziel.'); return null; }
  const i = await pick(list.map(m => ({ label: hname(m), right: `KP ${m.hp}/${stat(m, 'hp')}` })), { cls: 'pos-bsub', title: 'Ziel' });
  return i < 0 ? null : list[i];
}
function elMul(e, el) { return !el ? 1 : e.weak === el ? 1.5 : e.res === el ? .55 : 1; }
async function hitEnemy(e, dmg, crit, el) {
  const mu = elMul(e, el); dmg = Math.max(1, Math.round(dmg * mu)); e.hp = Math.max(0, e.hp - dmg); e.fl = .3; AU.sfx(crit || mu > 1 ? 'crit' : 'hit'); S.st.maxDmg = Math.max(S.st.maxDmg, dmg);
  popN(e.cx, e.cy - 20, dmg, mu > 1 ? '#ff9a4a' : mu < 1 ? '#9aa0b0' : crit ? '#ffe060' : '#ffffff');
  if (mu > 1) { popN(e.cx, e.cy - 38, 'Schwach!', '#ff9a4a'); addHar(6); }
  if (e.hp <= 0) { await sleep(200); e.dying = 1; AU.sfx('boom'); await sleep(260); }
}
function hurtParty(m, dmg) {
  dmg = Math.max(1, Math.round(dmg * DIFF[S.diff].dmg)); if (m.guard) dmg = Math.max(1, Math.round(dmg * .4));
  m.hp = Math.max(0, m.hp - dmg); addHar(m.guard ? 9 : 5, m); const i = S.party.indexOf(m); renderParty(-1); partyPop(i, dmg, '#ff6a6a'); return dmg;
}
function healParty(m, a) { const v = Math.min(a, stat(m, 'hp') - m.hp); m.hp += v; renderParty(-1); partyPop(S.party.indexOf(m), '+' + v, '#6aff8a'); }
async function pipsAct() {
  const p = 1 + S.pipsLv * .35, L = S.party[0].lv, r = Math.random(), hurt = aliveP().sort((a, b) => a.hp / stat(a, 'hp') - b.hp / stat(b, 'hp'))[0];
  AU.sfx('pips');
  if (hurt && hurt.hp < stat(hurt, 'hp') * .5 && r < .7) { await bmsg(`Pips schleppt einen Fisch für ${hname(hurt)} an!`, 600); AU.sfx('heal'); healParty(hurt, Math.round((14 + L * 4) * p)); await sleep(250); return; }
  if (r < .35 && flag('mel')) { await bmsg('Pips tanzt! Die Harmonie steigt.', 600); addHar(18); return; }
  const t = aliveE()[Math.floor(Math.random() * aliveE().length)]; await bmsg('Pips wirft eine Muschel!', 500); await hitEnemy(t, Math.round((6 + L * 2.2) * p));
}
async function tryStun(e, ch) { if (e.hp > 0 && Math.random() < (e.boss ? ch * .25 : ch)) { e.stun = 1; if (e.charged) e.charged = false; popN(e.cx, e.cy - 34, 'Gelähmt!', '#ffe060'); } }
async function execAct(a) {
  if (a.enemy) {
    const e = a.enemy, mv = MOVES[a.move], al = aliveP();
    if (e.stun > 0) { e.stun--; await bmsg(`${e.name} kann sich nicht rühren!`, 600); return; }
    e.jump = .3;
    await bmsg(mv.msg.replace('{n}', e.name), mv.charge ? 1100 : 550);
    if (mv.charge) { e.charged = true; AU.sfx('horn'); return; } e.charged = false;
    const tn = al.find(m => m.taunt > 0), targets = mv.t === 'all' ? al : [tn && Math.random() < .85 ? tn : al[Math.floor(Math.random() * al.length)]];
    B.shake = .25; AU.sfx('hurt');
    for (const m of targets) {
      const d = mv.mag ? calc(e.mag, stat(m, 'def') * .6 + stat(m, 'mag') * .3, mv.mag) : calc(e.atk, stat(m, 'def'), mv.pow);
      const dd = hurtParty(m, d); if (mv.drain) e.hp = Math.min(e.max, e.hp + Math.round(dd / 2));
      if (mv.st && m.hp > 0 && Math.random() < (mv.ch || .6) * (m.guard ? .3 : 1) && !charm(m, 'imm')) m.st[mv.st] = mv.st === 'gift' ? 3 : 1;
      if (mv.steal && S.gold > 0) { const g = Math.min(S.gold, 10 + e.L * 2); S.gold -= g; e.gold += g; await bmsg(`${g} Gold gestohlen! Hol es dir zurück!`, 700); }
    }
    renderParty(-1); await sleep(380);
    for (const m of targets) if (m.hp <= 0) await bmsg(`${hname(m)} ist erschöpft!`, 600);
    return;
  }
  const m = a.m;
  if (a.kind === 'guard') { m.guard = true; addHar(12, m); await bmsg(`${hname(m)} geht in Abwehrhaltung.`, 450); return; }
  const fixT = t => (t && t.hp !== undefined && t.hp <= 0 && t.max) ? aliveE()[0] : t;
  if (a.kind === 'atk') {
    const t = fixT(a.target); if (!t) return; addHar(8, m);
    await bmsg(`${hname(m)} greift an!`, 350);
    const crit = Math.random() < .08; await hitEnemy(t, calc(stat(m, 'atk'), t.def, crit ? 1.6 : 1), crit, charm(m, 'el'));
    if (crit) await bmsg('Volltreffer!', 400);
    if (t.hp <= 0) await bmsg(`${t.name} verstummt.`, 400);
    return;
  }
  if (a.kind === 'mel') { await playMelody(m, a.seq, a.beat); return; }
  if (a.kind === 'item') {
    const it = ITEMS[a.id]; if (!has(a.id)) { await bmsg('Nichts mehr übrig…', 500); return; }
    take(a.id); await bmsg(`${hname(m)} benutzt ${it.name}.`, 450);
    if (it.use === 'bomb') { AU.sfx('boom'); B.shake = .4; for (const e of aliveE()) await hitEnemy(e, Math.round(it.val * (.9 + Math.random() * .2))); return; }
    if (it.use === 'har') { S.har = 100; AU.sfx('magic'); renderParty(-1); return; }
    if (it.use === 'elixir') { for (const x of S.party) { x.hp = stat(x, 'hp'); x.mp = stat(x, 'mp'); } AU.sfx('heal'); renderParty(-1); return; }
    const t = a.target; if (it.t === 'ally' && t.hp <= 0) { await bmsg('Keine Wirkung…', 500); return; }
    if (it.use === 'heal') { AU.sfx('heal'); healParty(t, it.val); }
    else { applyItem(a.id, t); AU.sfx('heal'); renderParty(-1); partyPop(S.party.indexOf(t), it.use === 'mp' ? '+MP' : 'Auf!', '#6ae0ff'); }
    await sleep(200); return;
  }
  if (a.kind === 'skill') {
    const s = a.s; if (m.mp < s.mp) { await bmsg(`${hname(m)} hat nicht genug MP!`, 600); return; }
    m.mp -= s.mp; addHar(6, m); renderParty(-1);
    await bmsg(`${hname(m)}: ${s.name}!`, 500);
    if (s.pow || s.mag) {
      AU.sfx(s.mag ? 'magic' : 'hit'); B.fx = { t: .4, col: { glut: '#ff8030', eis: '#a0e8ff', sturm: '#ffe870', tiefe: '#3a80f0', klang: '#f0a0ff' }[s.el] || '#ffd860' };
      const ts = s.t === 'enemies' ? aliveE() : [fixT(a.target)];
      for (let h = 0; h < (s.hits || 1); h++) for (const t of ts) { if (!t || t.hp <= 0) continue; const d = s.mag ? calc(stat(m, 'mag') * 1.1, t.def * .5, s.mag) : calc(stat(m, 'atk'), t.def, s.pow); await hitEnemy(t, d, false, s.el); if (s.hits) await sleep(120); if (s.stun) await tryStun(t, s.stun); }
      for (const t of ts) if (t && t.hp <= 0 && !t.said) { t.said = 1; await bmsg(`${t.name} verstummt.`, 350); }
      return;
    }
    if (s.heal) {
      AU.sfx('heal'); const ts = s.t === 'party' ? aliveP() : [a.target];
      for (const t of ts) if (t.hp > 0) { healParty(t, Math.round((8 + stat(m, 'mag')) * s.heal * (s.t === 'party' ? 1.9 : 2.4))); if (s.cure) t.st = {}; }
      await sleep(350); return;
    }
    if (s.taunt) { m.taunt = 2; m.guard = true; addHar(8, m); AU.sfx('gate'); return; }
    if (s.revive) { const t = a.target; if (t.hp > 0) { await bmsg('Keine Wirkung…', 500); return; } t.hp = Math.round(stat(t, 'hp') * s.revive); AU.sfx('heal'); renderParty(-1); await bmsg(`${hname(t)} steht wieder auf!`, 600); return; }
    if (s.buff) { for (const t of aliveP()) t.buff[s.buff] = 4; AU.sfx('magic'); renderParty(-1); await bmsg({ atk: 'Angriff', def: 'Verteidigung', spd: 'Tempo' }[s.buff] + ' des Teams steigt!', 600); return; }
  }
}
async function playMelody(m, seq, beat) {
  S.har = Math.max(0, S.har - MCOST); S.st.mel++; const x = MELODIES.find(q => q.seq === seq && (!q.lock || q.lock())), mu = 1 + beat * .12, pw = (stat(m, 'mag') + stat(m, 'atk')) * .62;
  renderParty(-1); if (beat === 4) { AU.sfx('perfect'); await bmsg('Perfekt im Takt!', 450); S.st.perf++; }
  if (!x) { await bmsg(`${hname(m)} improvisiert …`, 500); AU.sfx('magic'); B.fx = { t: .4, col: '#f0a0ff' }; for (const t of aliveE()) await hitEnemy(t, calc(pw, t.def * .5, .8 * mu), false, 'klang'); return; }
  if (!S.mel.includes(x.id)) { S.mel.push(x.id); AU.sfx('trophy'); await bmsg(`Neue Melodie entdeckt: ${x.name}!`, 1500); checkTrophies(); }
  else await bmsg(`${hname(m)} spielt ${x.name}!`, 550);
  B.fx = { t: .6, col: { glut: '#ff8030', eis: '#a0e8ff', sturm: '#ffe870', tiefe: '#3a80f0' }[x.el] || '#f0a0ff' };
  if (x.revive) for (const t of S.party) if (t.hp <= 0) t.hp = Math.round(stat(t, 'hp') * .3);
  if (x.heal) { AU.sfx('heal'); for (const t of aliveP()) healParty(t, Math.round((10 + pw) * x.heal * mu)); await sleep(300); }
  if (x.buffs) { for (const t of aliveP()) for (const b of x.buffs) t.buff[b] = 3 + (beat > 2 ? 1 : 0); AU.sfx('magic'); renderParty(-1); }
  if (x.pips) { AU.sfx('pips'); if (flag('pips') && !flag('pips_weg')) for (let i = 0; i < 4 && aliveE().length; i++) { const t = aliveE()[Math.floor(Math.random() * aliveE().length)]; await hitEnemy(t, Math.round((8 + m.lv * 2.6) * (1 + S.pipsLv * .3) * mu)); } else await bmsg('… Pips fehlt.', 800); }
  if (x.mag) { AU.sfx('magic'); const ts = x.one ? [aliveE().sort((a, b) => b.hp - a.hp)[0]] : aliveE(); for (const t of ts) await hitEnemy(t, calc(pw * 1.05, t.def * .5, x.mag * mu), false, x.el); }
  if (x.stun) for (const t of aliveE()) await tryStun(t, x.stun);
}

function drawBattle(dt) {
  if (!B) return; B.t += dt;
  const c = BG[B.bg] || BG.village;
  let ox = 0, oy = 0; if (B.shake > 0) { B.shake -= dt; ox = (Math.random() - .5) * 8; oy = (Math.random() - .5) * 6; }
  const g = cx.createLinearGradient(0, 0, 0, 150); g.addColorStop(0, c[0]); g.addColorStop(1, c[1]);
  cx.fillStyle = g; cx.fillRect(0, 0, W, H);
  // backdrop details
  cx.fillStyle = c[3];
  if (B.bg === 'forest' || B.bg === 'village') for (let i = 0; i < 12; i++) { const x = i * 30 - 10; cx.beginPath(); cx.arc(x + ox * .3, 120, 22 + (i % 3) * 6, Math.PI, 0); cx.fill(); }
  if (B.bg === 'cave' || B.bg === 'cathedral') for (let i = 0; i < 9; i++) { const x = i * 40; cx.beginPath(); cx.moveTo(x, 0); cx.lineTo(x + 14, 30 + (i % 3) * 14); cx.lineTo(x + 28, 0); cx.fill(); }
  if (B.bg === 'jungle') for (let i = 0; i < 9; i++) { const x = i * 40 - 8; cx.fillRect(x + 10, 60, 5, 70); cx.beginPath(); cx.ellipse(x + 12, 58, 26, 9, i % 2 ? .3 : -.3, 0, 7); cx.fill(); cx.beginPath(); cx.ellipse(x + 12, 52, 18, 8, i % 2 ? -.5 : .5, 0, 7); cx.fill(); }
  if (B.bg === 'moor') { for (let i = 0; i < 8; i++) { const x = i * 44; cx.fillRect(x + 6, 70, 3, 60); cx.fillRect(x, 84, 10, 2); cx.fillRect(x + 8, 76, 10, 2); } cx.fillStyle = 'rgba(230,240,244,.22)'; for (let i = 0; i < 6; i++) cx.fillRect((i * 70 + B.t * 9) % 420 - 90, 80 + (i % 3) * 18, 90, 10); }
  if (B.bg === 'lava') { for (let i = 0; i < 9; i++) { const x = i * 40; cx.beginPath(); cx.moveTo(x - 10, 130); cx.lineTo(x + 12, 60 + (i % 3) * 18); cx.lineTo(x + 34, 130); cx.fill(); } cx.fillStyle = '#ffb040'; for (let i = 0; i < 16; i++) cx.fillRect((i * 53) % W, 130 - (i * 37 + B.t * 30) % 130, 2, 2); }
  if (B.bg === 'ice') { for (let i = 0; i < 7; i++) { const x = i * 52 - 10; cx.beginPath(); cx.moveTo(x, 130); cx.lineTo(x + 26, 56 + (i % 3) * 14); cx.lineTo(x + 52, 130); cx.fill(); } cx.fillStyle = '#ffffff'; for (let i = 0; i < 24; i++) cx.fillRect((i * 47 + Math.sin(B.t + i) * 8) % W, (i * 29 + B.t * 22) % 130, 2, 2); }
  if (B.bg === 'deep') { for (let i = 0; i < 11; i++) { const x = i * 31; for (let k = 0; k < 8; k++) cx.fillRect(x + Math.sin(B.t * 1.4 + k * .6 + i) * 4, 130 - k * 8 - (i % 3) * 8, 4, 9); } cx.fillStyle = '#a0e8ff60'; for (let i = 0; i < 14; i++) cx.fillRect((i * 59) % W, 130 - (i * 31 + B.t * 18) % 130, 3, 3); }
  if (B.bg === 'sea') { cx.fillStyle = '#ffffff'; for (let i = 0; i < 4; i++) { const x = (i * 97 + B.t * 5) % 400 - 50; cx.fillRect(x, 26 + (i % 3) * 18, 44, 8); cx.fillRect(x + 9, 20 + (i % 3) * 18, 24, 7); } }
  if (B.bg === 'ship' || B.bg === 'dark') for (let i = 0; i < 9; i++) cx.fillRect(i * 38, 0, 4, 128);
  if (B.bg === 'storm') { for (let i = 0; i < 6; i++) { const x = (i * 71 + B.t * 26) % 420 - 60; cx.fillRect(x, 14 + (i % 3) * 20, 74, 14); cx.fillRect(x + 12, 6 + (i % 3) * 20, 44, 12); } if (Math.sin(B.t * 1.7) > .985) { cx.fillStyle = '#ffffff60'; cx.fillRect(0, 0, W, 128); } }
  if (B.bg === 'desert') { cx.fillStyle = '#fff0b0'; cx.beginPath(); cx.arc(250, 40, 16, 0, 7); cx.fill(); cx.fillStyle = c[3]; for (let x = 0; x < W; x += 2) cx.fillRect(x, 118 + Math.sin(x / 40) * 8, 2, 40); }
  if (B.bg === 'tower') { cx.fillStyle = '#ffffffaa'; for (let i = 0; i < 6; i++) { const x = (i * 70 + B.t * 10) % 380 - 40; cx.fillRect(x, 30 + (i % 3) * 25, 40, 8); cx.fillRect(x + 8, 26 + (i % 3) * 25, 22, 4); } }
  if (B.bg === 'temple' || B.bg === 'cathedral') { cx.fillStyle = c[3]; for (let i = 0; i < 5; i++) cx.fillRect(20 + i * 70, 20, 16, 110); }
  cx.fillStyle = c[2]; cx.fillRect(0, 128, W, H - 128); cx.fillStyle = c[3];
  for (let i = 0; i < 14; i++) { if (B.bg === 'sea') { cx.fillStyle = '#a0d8f4'; cx.fillRect((i * 37 + Math.sin(B.t + i) * 8) % W, 132 + (i * 13) % 96, 14, 2); } else cx.fillRect((i * 37) % W, 136 + (i * 13) % 30, 10, 2); }
  cx.fillStyle = 'rgba(0,0,0,.2)'; cx.beginPath(); cx.ellipse(W / 2, 140, 140, 14, 0, 0, 7); cx.fill();
  if (B.fx && B.fx.t > 0) { B.fx.t -= dt; cx.globalAlpha = B.fx.t; cx.fillStyle = B.fx.col; cx.fillRect(0, 0, W, H); cx.globalAlpha = 1; }
  for (const e of B.en) {
    if (e.hp <= 0 && !e.dying) continue;
    if (e.dying) { e.dying += dt * 2; if (e.dying > 2) { e.dying = 0; continue; } }
    const img = eImg(e), sc = e.big ? 6 : 3, sz = 18 * sc;
    let x = e.cx - sz / 2 + ox, y = e.cy - sz / 2 + oy + Math.sin(B.t * 2.5 + e.i) * 2;
    if (e.jump > 0) { e.jump -= dt; y -= Math.sin(e.jump / .3 * Math.PI) * 8; }
    cx.fillStyle = 'rgba(0,0,0,.25)'; cx.beginPath(); cx.ellipse(e.cx + ox, e.cy + sz / 2 - 6, sz / 3, 5, 0, 0, 7); cx.fill();
    cx.globalAlpha = e.dying ? Math.max(0, 1 - (e.dying - 1)) : 1;
    if (e.fl > 0) { e.fl -= dt; if (Math.floor(e.fl * 30) % 2) { cx.globalAlpha *= .3; } }
    cx.drawImage(img, Math.round(x), Math.round(y), sz, sz);
    cx.globalAlpha = 1;
    if (!e.dying) {
      if (e.charged && Math.sin(B.t * 14) > 0) { cx.strokeStyle = '#ffe060'; cx.lineWidth = 2; cx.beginPath(); cx.arc(e.cx, e.cy, sz / 2 + 4, 0, 7); cx.stroke(); }
      if (e.stun > 0) { cx.fillStyle = '#ffe060'; for (let q = 0; q < 3; q++) cx.fillRect(e.cx + Math.cos(B.t * 4 + q * 2.1) * sz * .4, e.cy - sz / 2 + Math.sin(B.t * 4 + q * 2.1) * 4, 3, 3); }
      const bw = e.big ? 80 : 40; cx.fillStyle = '#1a1420'; cx.fillRect(e.cx - bw / 2 - 1, e.cy + sz / 2 - 1, bw + 2, 4);
      cx.fillStyle = e.hp / e.max > .3 ? '#6adf6a' : '#f06a4a'; cx.fillRect(e.cx - bw / 2, e.cy + sz / 2, bw * e.hp / e.max, 2);
      if (e.tg) { cx.fillStyle = '#ffe060'; const ay = e.cy - sz / 2 - 8 + Math.sin(B.t * 8) * 2; cx.beginPath(); cx.moveTo(e.cx - 5, ay); cx.lineTo(e.cx + 5, ay); cx.lineTo(e.cx, ay + 6); cx.fill(); }
    }
  }
  cx.font = 'bold 12px monospace'; cx.textAlign = 'center';
  B.pops = B.pops.filter(p => (p.t += dt) < .9);
  for (const p of B.pops) { const y = p.y - p.t * 24; cx.lineWidth = 3; cx.strokeStyle = '#1a1420'; cx.strokeText(p.text, p.x, y); cx.fillStyle = p.col; cx.fillText(p.text, p.x, y); }
  if (flashT > 0) { cx.globalAlpha = Math.min(1, flashT * 3); cx.fillStyle = flashC; cx.fillRect(0, 0, W, H); cx.globalAlpha = 1; }
}
