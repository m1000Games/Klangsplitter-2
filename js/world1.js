// ===== Chapter 1: Bomba – Insel der Trommeln =====
const LB = { h: { skin: '#8a5a3a', hair: '#e8e0d0', shirt: '#d8782a', pants: '#3a6a4a', style: 'long', robe: '#c84a2a', belt: '#f0d060' }, bum: { skin: '#8a5a3a', hair: '#d8d8d8', shirt: '#4a9a8a', pants: '#8a3a5a', style: 'long' }, m: { skin: '#9a6440', hair: '#1c1420', shirt: '#4aa06a', pants: '#e8a83a' }, w: { skin: '#a87048', hair: '#2a1a18', shirt: '#e8c040', pants: '#b84a6a', style: 'long' }, k: { skin: '#9a6440', hair: '#1c1420', shirt: '#6a8ae0', pants: '#c86a3a', style: 'spiky' }, g: { skin: '#7a4c30', hair: '#1a1210', shirt: '#6a4a8a', pants: '#3a2a4a', hat: '#e05a3a', beard: '#1a1210' } };
// "Simon" puzzles: repeat growing tone sequences on objects or people
let SIM = null;
async function simPlay(seq, keys, snd) { for (const n of seq) { const e = ent(keys[n]); e.lit = T + .42; AU.sfx(snd + n); await sleep(560); } await sleep(150); }
async function simStart(id, keys, snd, rounds, done) { SIM = { id, keys, snd, rounds, r: 0, i: 0, done }; await simPlay(rounds[0], keys, snd); }
async function simHit(n, id) {
  const q = SIM; if (!q || q.id !== id) { AU.sfx((id === 'echo' ? 'mel' : id.startsWith('kl') ? 'note' : 'dr') + n); return false; }
  const e = ent(q.keys[n]); e.lit = T + .4; AU.sfx(q.snd + n); if (q.rounds[q.r][q.i] !== n) { await sleep(300); AU.sfx('miss'); SIM = null; return 'fail'; }
  if (++q.i >= q.rounds[q.r].length) { q.i = 0; q.r++; await sleep(450); if (q.r >= q.rounds.length) { SIM = null; await q.done(); return 'done'; } AU.sfx('perfect'); toast(`Runde ${q.r + 1} von ${q.rounds.length}`); await sleep(500); await simPlay(q.rounds[q.r], q.keys, q.snd); }
  return true;
}
M.bomba_dorf = {
  name: 'Tamtam', theme: 'jungle', music: 'bomba', region: 1,
  build() {
    const g = grid(36, 28, '~'); blob(g, 17.5, 14.5, 17, 12.5, 31, '.', 's', 2.2); scatter(g, 't', 90, 5); scatter(g, 'f', 40, 6); rect(g, 6, 7, 24, 15, '.'); scatter(g, 'f', 30, 16);
    rect(g, 16, 5, 3, 18, ':'); rect(g, 6, 13, 24, 2, ':'); rect(g, 16, 1, 3, 5, 'b');
    house(g, 7, 7, 6, '2'); rect(g, 10, 11, 1, 2, ':'); house(g, 23, 7, 6, '3'); rect(g, 26, 11, 1, 2, ':'); house(g, 7, 16, 5, 'h'); house(g, 24, 16, 5, 'h');
    rect(g, 14, 11, 7, 6, ':'); rect(g, 16, 22, 3, 6, ':'); rect(g, 15, 24, 1, 4, 't'); rect(g, 19, 24, 1, 4, 't'); 
    puts(g, { 1: [[16, 27], [17, 27], [18, 27]], B: [15, 2], H: [17, 11], S: [14, 9], U: [21, 12], K: [13, 14], M: [9, 14], W: [27, 14], F: [20, 3], D: [30, 20], P: [15, 6], G: [16, 24], I: [17, 24], J: [18, 24], O: [12, 19], C: [5, 17], T: [20, 8] }); return out(g);
  },
  links: { 1: { to: 'bomba_wald', id: '1', look: ':', lock: () => flag('b_chief') ? null : 'Ein Wächterstab versperrt den Weg. Vielleicht sollte ich zuerst mit dem Dorfoberhaupt sprechen.' }, 2: { to: 'bomba_haus', id: '1', look: 'd' }, 3: { to: 'bomba_laden', id: '1', look: 'd' } },
  onEnter: async () => {
    if (!flag('b_in')) { setf('b_in'); await sleep(300); await say(null, 'Im Dorf Tamtam steht auf jedem Platz eine Trommel. Kinder schlagen darauf. Man sieht es. Man hört nichts.|Und alle paar Schritte stolpert jemand.'); await say('Pips', 'Quiek?'); await say('{P}', 'Sie haben ihren Takt verloren …'); obj('Sprich mit Oberhaupt Dumbala auf dem Dorfplatz.', null); }
    if (flag('bombaheart') && !flag('b_fest')) await B_FEST();
  },
  ents: {
    B: BOAT({ under: '~' }), F: FS('bomba'), S: SV, P: { t: 'sign', text: 'TAMTAM. Heimat der Tausend Trommeln.|Süden: Dschungel und Taktempel. Bitte im Gleichschritt gehen.' },
    H: N('Dumbala', LB.h, async () => {
      if (flag('end')) return 'Heute hat das Meer mitgetrommelt. Es war ein bisschen zu schnell. Ich habe nichts gesagt.';
      if (flag('v1')) return 'Suri hat dein Schiff gewählt. Pass auf sie auf. Oder umgekehrt, das ist wahrscheinlicher.';
      if (!flag('b_chief')) {
        await say('Dumbala', 'Fremdes Gesicht. Falsche Zeit. Willkommen trotzdem. *stolpert*|Verzeih. Seit gestern stolpern wir alle. Unser Herz schlägt, aber wir hören es nicht mehr.');
        await say('Dumbala', 'Tief im Dschungel steht der Taktempel. Dort wohnt der Puls, die erste Stimme des Meeres. Ein schwarzer Kapitän kam in der Nacht. Seitdem ist der Tempelgötze stumm und wild.'); await say('{P}', 'Morrow. Ich hol euch den Puls zurück!');
        await say('Suri', 'Ich auch!'); const u = ent('U'); u.dir = 'l'; await say('Dumbala', 'Nein, Suri. Du bist die beste Tänzerin der Insel, und genau deshalb bleibst du. Ein Tänzer ohne Takt ist ein Unfall mit Anlauf.');
        await say('Suri', '… Ja, Mama.'); await say(null, 'Suri zwinkert dir zu. Dreimal. Sehr auffällig.'); setf('b_chief'); await give('gtrank', 1); obj('Geh nach Süden in den Dschungel von Bomba.');
        return;
      } return 'Der Taktempel liegt tief im Süden. Der Dschungel mag keine schweren Schritte.';
    }),
    U: N('Suri', HEROES.suri.look, () => flag('b_chief') ? '*pfeift unauffällig* … Dschungel. Gleich hinter dem Eingang. Ich war nie hier.' : 'Schau dir das an! Ich kann nicht mal mehr klatschen, ohne danebenzuhauen!', { cond: () => !flag('suri') && !(flag('b_chief') && S.map !== 'bomba_dorf') && !flag('b_left') }),
    K: N('Trommelkind Bobo', LB.k, () => flag('v1') ? 'BUMM BUMM TSCHAK! BUMM BUMM TSCHAK! Ich hör nie wieder auf!' : 'Ich hau ganz doll drauf, siehst du? Und nix! Vielleicht ist sie beleidigt.', { wander: 1 }),
    M: N('Oma Bum', LB.bum, async () => {
      if (!flag('v1')) return 'Früher hab ich alle unter den Tisch getanzt. Und dann AUF dem Tisch weiter.'; if (!flag('q_tanz')) { setf('q_tanz'); await say('Oma Bum', 'Der Takt ist zurück! Und meine Hüfte auch! Du da, Gelbjacke. Tanzduell. Siebzig Prozent, oder du spülst ab.'); toast('Nebenaufgabe: Tanzduell'); }
      await say('Oma Bum', flag('q_tanz_done') ? 'Revanche gefällig?' : 'Na, traust du dich?', true); if (await ask(['Tanzduell!', 'Lieber nicht']) !== 0) return; const r = await rhythm('fest', { gap: 3, bars: 13 }), p = Math.round(r.score * 100); checkTrophies();
      if (p < 70) return `${p} Prozent. Süß. Schwamm liegt links.`; if (!flag('q_tanz_done')) { setf('q_tanz_done'); await say('Oma Bum', `${p} Prozent! Kind, du hast Rhythmus in den Stiefeln! Hier, das hab ich 1000 Jahre getragen. Gefühlt.`); await giveCharm('kamille'); await give('gold', 250); return; } return `${p} Prozent! Nochmal? Nochmal!`;
    }),
    W: N('Fischerin Lulu', LB.w, () => flag('v1') ? 'Die Trommelfische springen wieder im Takt. Achtel, wenn mich nicht alles täuscht.' : 'Trommelfische! Beißen hier am Steg. Wenn sie wüssten, wann.', { wander: 1 }),
    T: N('Jäger Kofi', LB.g, () => 'Kokoslinge hassen Feuer, Kakadus hassen Kälte. Und der Papagei im tiefen Dschungel hasst Ruhe. Er macht einfach ALLES nach.' + (flag('q_echo') ? '' : (setf('q_echo'), toast('Nebenaufgabe: Der Papagei im Kopf'), '|Wer ihm vier Runden lang antworten kann, dem folgt er bis ans Ende der Welt. Sagt man. Hoffe ich.'))),
    G: { t: 'trig', cond: () => false, run: async () => { } }, I: { t: 'trig', cond: () => false, run: async () => { } }, J: { t: 'trig', cond: () => false, run: async () => { } },
    O: CH('b1', 'bombe', 2), C: DG('b2', { bottle: 4 }), D: DG('b3', { item: 'gold', n: 180 }),
  },
};
async function B_FEST() {
  setf('b_fest'); music('fest'); await say('Dumbala', 'Hört ihr das? HÖRT IHR DAS?!'); await say(null, 'BUMM. BUMM-BUMM. BUMM. Tausend Trommeln, und jede einzelne sitzt. Das ganze Dorf tanzt. Auch die, die gerade eigentlich kochen.');
  await say('Suri', 'Mama, ich … ich war doch im Dschungel.'); await say('Dumbala', 'Ich weiß. Du hast dreimal gezwinkert. Man hat es bis zum Strand gesehen.|Tochter. Es gibt noch vier Stimmen da draußen. Und dein Takt ist zu groß für eine Insel.');
  await say('Suri', 'Heißt das …?'); await say('Dumbala', 'Das heißt: Pack warme Socken ein.'); await say('Suri', '{P}! Ich komm offiziell mit! Mit SOCKEN!'); await give('gold', 200); obj('Bring das Eisenholz zu Schiffsbauerin Hedda in Salzbrise.', 'salz'); music('bomba');
}
M.bomba_haus = {
  name: 'Haus der Trommeln', theme: 'interior', music: 'bomba', region: 1, noBanner: true, grid: ['############', '#uu______uu#', '#__________#', '#__A____)__#', '#nnnn___))_#', '#nnnn____B_#', '#__________#', '#####1######'], links: { 1: { to: 'bomba_dorf', id: '2', look: 'n' } },
  ents: { A: N('Heilerin Naya', LB.w, () => inn(20, 'Heilerin Naya')), B: CH('b4', 'aether', 2) },
};
M.bomba_laden = {
  name: 'Bambusbude', theme: 'interior', music: 'bomba', region: 1, noBanner: true, grid: ['############', '#uuu____uuu#', '#_A_____B__#', '#qqq____qqq#', '#__________#', '#__________#', '#####1######'], links: { 1: { to: 'bomba_dorf', id: '3', look: 'n' } },
  ents: { A: N('Krämer Jojo', LB.m, async () => { await say('Krämer Jojo', 'Alles frisch vom Baum! Auch die Bomben. ALLE Bomben sind hier Nüsse.'); await shop(['trank', 'gtrank', 'aether', 'bombe', 'feder', 'stimm'], 'Jojo'); }), B: N('Schnitzer Tembo', LB.g, async () => { await say('Schnitzer Tembo', 'Bambus biegt sich. Eisenholz nicht. Beides tut weh.'); await smith(2); }) },
};
M.bomba_wald = {
  name: 'Trommeldschungel', theme: 'jungle', music: 'bomba', region: 1, enc: { area: 'bomba', gap: 18 },
  build() {
    const g = grid(40, 34, '.'); frameG(g, 't', 2); scatter(g, 't', 420, 21); scatter(g, ',', 120, 22); rect(g, 24, 4, 12, 6, '~'); rect(g, 4, 24, 9, 5, '~');
    const K = 'X'; carve(g, [[19, 1], [19, 8], [10, 12], [6, 18], [16, 20], [26, 18], [33, 22], [30, 30], [20, 32]], ':', 2, 11, K); carve(g, [[19, 8], [30, 13], [35, 16]], '.', 2, 12, K); carve(g, [[16, 20], [18, 27], [10, 31]], '.', 2, 13, K); carve(g, [[10, 12], [5, 7]], '.', 2, 14, K);
    rect(g, 12, 10, 6, 4, ','); rect(g, 22, 19, 6, 4, ','); rect(g, 27, 25, 6, 4, ','); rect(g, 15, 24, 6, 3, ','); carve(g, [[10, 12], [6, 18], [16, 20], [26, 18], [33, 22], [30, 30], [20, 32]], ':', 1, 11, K);
    rect(g, 34, 14, 4, 4, '.'); rect(g, 3, 4, 5, 5, '.'); rect(g, 8, 30, 5, 2, '.');
    puts(g, { 1: [[19, 0], [20, 0]], 2: [[20, 33], [21, 33]], M: [[19, 4], [20, 4]], N: [21, 6], C: [36, 15], D: [4, 5], E: [9, 31], S: [31, 29], G: [36, 17], H: [6, 4], F: [23, 8] }); rect(g, 19, 1, 2, 7, ':'); puts(g, { M: [[19, 4], [20, 4]] }); rect(g, 20, 31, 2, 2, ':'); rect(g, 21, 5, 2, 4, '.'); put(g, 21, 6, 'N'); put(g, 24, 8, '~'); put(g, 23, 8, 'F'); return out(g);
  },
  links: { 1: { to: 'bomba_dorf', id: '1', look: ':' }, 2: { to: 'bomba_wald2', id: '1', look: ':' } },
  ents: {
    M: { t: 'trig', cond: () => !flag('suri'), run: async () => {
      setf('b_left'); await say('Suri', 'Pssst! Hier drüben!'); await say('{P}', 'Solltest du nicht im Dorf bleiben?'); await say('Suri', 'Ich BIN im Dorf. Mein Umhang steht am Fenster. Mama merkt das erst beim Abendessen.|Ich bin Suri. Ich kann treten, trommeln und tanzen. Zusammen heißt das: kämpfen.');
      await say('Pips', '*schnuppert* *nickt fachmännisch*'); setf('suri'); join('suri'); AU.sfx('lvl'); await say(null, 'Suri schließt sich dem Team an!|(Ihr »Pulsschlag« stärkt den Angriff von allen.)'); obj('Durchquere den Dschungel nach Süden zum Taktempel.');
    } },
    N: { t: 'npc', name: 'Suri', look: HEROES.suri.look, cond: () => !flag('suri'), dir: 'l' }, F: FS('bomba'),
    C: CH('bw1', 'gtrank', 2), G: DG('bw2', { charm: 'tigerzahn' }), D: CH('bw3', 'gold', 150), H: BO(7), E: CH('bw4', 'stimm', 1), S: SV,
  },
};
M.bomba_wald2 = {
  name: 'Tiefer Dschungel', theme: 'jungle', music: 'bomba', region: 1, enc: { area: 'bomba', gap: 17 },
  build() {
    const g = grid(36, 32, '.'); frameG(g, 't', 2); scatter(g, 't', 380, 41); scatter(g, ',', 120, 42);
    carve(g, [[8, 1], [8, 9], [17, 11], [26, 8], [30, 16], [18, 20], [17, 28]], ':', 2, 15); carve(g, [[8, 9], [5, 18], [7, 26]], '.', 2, 16); carve(g, [[26, 8], [31, 4]], '.', 2, 17);
    rect(g, 13, 14, 11, 9, '.'); rect(g, 11, 23, 15, 2, '~'); rect(g, 0, 23, 11, 2, 't'); rect(g, 26, 23, 10, 2, 't'); rect(g, 17, 23, 2, 2, 'G'); rect(g, 15, 25, 6, 5, '.'); rect(g, 17, 25, 2, 7, ':'); rect(g, 4, 20, 6, 3, '.'); rect(g, 3, 16, 7, 6, '.');
    puts(g, { p: [[15, 16], [21, 16]], B: [[16, 19], [20, 18]], 1: [[8, 0], [9, 0]], 2: [[17, 31], [18, 31]], H: [18, 14], S: [22, 20], P: [6, 18], C: [32, 3], D: [4, 21], E: [20, 27] }); rect(g, 8, 1, 2, 2, ':'); rect(g, 17, 20, 2, 3, ':'); rect(g, 30, 3, 3, 3, '.'); put(g, 32, 3, 'C'); return out(g);
  },
  links: { 1: { to: 'bomba_wald', id: '2', look: ':' }, 2: { to: 'tempel1', id: '1', look: ':' } },
  onPlates: async () => { if (flag('bw2ok')) return; setf('bw2ok'); AU.sfx('gate'); shake(.5); await say(null, 'Beide Steine rasten ein. Aus dem Fluss steigt eine Brücke aus Trommelfellen!'); },
  ents: {
    G: { t: 'gate', under: 'b', cond: () => !flag('bw2ok') }, B: { t: 'block' }, H: { t: 'sign', text: '»Zwei schwere Schläge, und der Fluss tanzt zur Seite.«|(Schieb die Steine auf die Platten. Festgefahren? Verlass das Gebiet kurz und komm wieder.)' },
    S: SV, C: CH('bx1', 'aether', 2), D: CH('bx2', 'bombe', 3), E: CH('bx3', 'gtrank', 1),
    P: { t: 'mon', spr: 'bird', pal: 'red', name: 'Papagei Echo', cond: () => !crew('echo'), talk: async () => {
      setf('q_echo'); await say('Papagei Echo', 'Kraaah! Nachmachen! NACHMACHEN!', true); if (await ask(['Mitpfeifen', 'Weitergehen']) !== 0) return;
      const ok = await whistle([4, 5, 6]); if (!ok) return say('Papagei Echo', 'FALSCH! Falschfalschfalsch! Kraaah!'); await say('Papagei Echo', '… Kraaah? Du … kannst zuhören. Das kann sonst keiner. KEKSE?'); await recruit('echo');
    } },
  },
};
// follow-the-melody minigame with arrow keys
function whistle(lens) {
  return new Promise(async res => {
    const p = panel('<div class="ltitle">Hör zu – dann pfeif es nach!</div><div class="mslots" id="wh"></div><div class="hint" id="whh"></div>', 'pos-mel'), box = p.querySelector('#wh'), h = p.querySelector('#whh'); const K = 'dlru', fin = v => { p.remove(); res(v); };
    for (const n of lens) {
      const seq = Array.from({ length: n }, () => K[Math.random() * 4 | 0]); h.textContent = 'Zuhören …'; const lock = pushUI(() => { }); window.WH = seq; await sleep(500);
      for (const c of seq) { box.innerHTML = `<span><i class="nt" style="color:${ACOL[c]}">${ARR[c]}</i></span>`; AU.sfx('mel' + K.indexOf(c)); await sleep(430); box.innerHTML = '<span></span>'; await sleep(110); } lock(); h.textContent = `Jetzt du! (${n} Töne, Pfeiltasten)`; let i = 0;
      const ok = await new Promise(r => { const pop = pushUI((k, rep) => { const c = KDIR[k]; if (!c || rep) return; AU.sfx('mel' + K.indexOf(c)); box.innerHTML = `<span><i class="nt" style="color:${ACOL[c]}">${ARR[c]}</i></span>`; if (seq[i] !== c) { pop(); r(false); } else if (++i >= n) { pop(); r(true); } }); });
      if (!ok) { AU.sfx('miss'); await sleep(400); return fin(false); } AU.sfx('perfect'); await sleep(500);
    } fin(true);
  });
}
M.tempel1 = {
  name: 'Taktempel', theme: 'jungle', music: 'bombatempel', region: 1, enc: { area: 'bombatempel', all: 1, gap: 26 },
  build() { const g = grid(28, 26, '#'); rooms(g, [[10, 19, 8, 6], [3, 9, 22, 8], [11, 2, 6, 4]], ':'); rect(g, 13, 16, 2, 4, ':'); rect(g, 13, 5, 2, 5, ':'); rect(g, 13, 24, 2, 2, ':'); rect(g, 19, 21, 6, 3, ':'); rect(g, 17, 22, 3, 1, ':'); puts(g, { 1: [[13, 25], [14, 25]], 2: [[13, 1], [14, 1]], X: [[13, 7], [14, 7]], T: [13, 11], A: [6, 13], B: [10, 14], C: [17, 14], D: [21, 13], S: [11, 20], E: [24, 22], F: [4, 10], G: [23, 10] }); rect(g, 13, 1, 2, 2, ':'); puts(g, { 1: [[13, 25], [14, 25]], 2: [[13, 0], [14, 0]] }); return out(g); },
  links: { 1: { to: 'bomba_wald2', id: '2', look: ':' }, 2: { to: 'tempel2', id: '1', look: ':' } },
  ents: {
    X: { t: 'gate', cond: () => !flag('drums_ok') }, S: SV, E: CH('t1', 'gtrank', 2), F: { t: 'sign', text: '»Eins fragt, zwei antwortet. Drei fragt, vier lacht. Wer zuhört, ist nie aus dem Takt.«' }, G: CH('t2', 'aether', 1),
    T: { t: 'mon', spr: 'totem', pal: 'jade', name: 'Trommelwächter', talk: async () => { if (flag('drums_ok')) return say('Trommelwächter', 'BUMM. Der Weg ist frei. BUMM.'); await say('Trommelwächter', 'BUMM. Drei Runden. Schlag die Trommeln, wie ich sie dir vorspiele. BUMM.'); await simStart('drum', ['A', 'B', 'C', 'D'], 'dr', [[0, 1, 0], [0, 2, 1, 3], [3, 1, 2, 2, 0]], async () => { setf('drums_ok'); AU.sfx('gate'); shake(.6); await say(null, 'Der Boden dröhnt. Nein, er LACHT. Das Gitter im Norden fährt hoch.'); await say('Suri', 'Du hast ja doch Rhythmus! Also, für jemanden in Gummistiefeln.'); }); } },
    ...Object.fromEntries(['A', 'B', 'C', 'D'].map((k, n) => [k, { t: 'drum', use: async () => { if (await simHit(n, 'drum') === 'fail') await say(null, 'Daneben! Der Trommelwächter schüttelt den Kopf. Alle vier Köpfe. (Sprich ihn an, um es nochmal zu hören.)'); } }])),
  },
};
M.tempel2 = {
  name: 'Taktempel – Halle der Gezeiten', theme: 'jungle', music: 'bombatempel', region: 1, enc: { area: 'bombatempel', all: 1, gap: 30 }, tide0: true,
  build() {
    const g = grid(34, 28, '#'); rooms(g, [[13, 22, 8, 5], [2, 20, 7, 6], [25, 20, 7, 6], [2, 10, 7, 6], [25, 10, 7, 6], [12, 9, 10, 8], [13, 2, 8, 4]], ':');
    rect(g, 9, 23, 4, 2, ':'); rect(g, 21, 23, 4, 2, 'l'); rect(g, 4, 16, 2, 4, 'e'); rect(g, 27, 16, 2, 4, ':'); rect(g, 9, 12, 3, 2, 'l'); rect(g, 22, 12, 3, 2, 'e'); rect(g, 16, 6, 2, 3, 'e'); rect(g, 14, 11, 6, 4, '~'); rect(g, 12, 12, 10, 2, ':'); 
    puts(g, { 1: [[16, 27], [17, 27]], 2: [[16, 1], [17, 1]], S: [14, 23], A: [3, 21], B: [30, 21], C: [3, 11], D: [30, 11], E: [13, 9], F: [30, 24], G: [7, 25], H: [31, 14], I: [20, 16] }); rect(g, 16, 1, 2, 1, ':'); puts(g, { 1: [[16, 27], [17, 27]], 2: [[16, 0], [17, 0]] }); return out(g);
  },
  links: { 1: { to: 'tempel1', id: '2', look: ':' }, 2: { to: 'tempel3', id: '1', look: ':' } },
  ents: { S: SV, A: TD, B: TD, C: TD, D: TD, E: TD, F: CC('t3', 'glutherz'), G: CH('t4', 'bombe', 3), H: CH('t5', 'stimm', 1), I: { t: 'sign', text: '»Holzflöße tragen dich bei Flut. Sandbänke tragen dich bei Ebbe. Nur Götzen tragen immer schwer.«' } },
};
M.tempel3 = {
  name: 'Thron des Taktes', theme: 'jungle', music: 'bombatempel', region: 1,
  build() { const g = grid(20, 18, '#'); rect(g, 2, 2, 16, 13, ':'); rect(g, 9, 15, 2, 3, ':'); rect(g, 2, 2, 16, 1, '~'); puts(g, { 1: [[9, 17], [10, 17]], T: [9, 5], Q: [[9, 9], [10, 9]], i: [[4, 5], [15, 5], [4, 11], [15, 11]], S: [6, 13], C: [16, 13] }); for (let x = 2; x < 18; x++) if (x !== 9 && x !== 10) put(g, x, 9, '~'); return out(g); },
  links: { 1: { to: 'tempel2', id: '2', look: ':' } },
  ents: {
    T: { t: 'mon', spr: 'totem', pal: 'jade', big: 1, cond: () => !flag('v1') }, S: SV, C: CH('t6', 'gtrank', 2),
    Q: { t: 'trig', cond: () => !flag('v1'), run: async () => {
      music(null); await say(null, 'Auf dem Thron sitzt ein Götze aus Jade. Seine Hände schlagen auf eine Trommel. Links. Rechts. Links, links … daneben. Links …'); await say('Suri', 'Taktlos! Der Wächter der Trommeln! Er war mal der beste Schlagzeuger der Welt. Mama hat ein Autogramm.');
      await say('Taktlos', 'WO … IST … DIE … EINS …?!'); await battle(['taktlos']); shake(.6); await say('Taktlos', '… Eins. … Zwei. … Ah. DA ist sie ja.|Der schwarze Kapitän hat die Stimme in eine Muschel aus Schweigen gesperrt. Zerschlagen konnte er sie nicht. Nur verstecken. Unter meinem eigenen Hintern. Demütigend.');
      await voice(1, 'Puls', 'Es fühlt sich an, als finge die Welt wieder an zu gehen. Links, rechts, links, rechts.'); await learn('herz'); await say('Taktlos', 'Nehmt das Eisenholz von meinem Thron. Ich steh jetzt. Besser für den Rücken.'); await give('eisenholz'); setf('bombaheart');
      await say('Suri', 'Das hält alles aus! Sogar Riffe! {P}, wir müssen zurück ins Dorf, das muss ich denen VORTANZEN!'); obj('Kehre nach Tamtam zurück.');
      await fade(1, 500); await warp('bomba_dorf', { x: 17, y: 20, dir: 'u' }, true); fade(0, 500);
    } },
  },
};
async function MORROW1() {
  await sleep(700); music('tacet'); await say(null, 'Aus dem Nichts schiebt sich ein schwarzer Rumpf neben die {S}. Kein Geräusch. Nur Kälte.'); await say('Kapitän Morrow', 'Du hast den Puls befreit. Ich habe es gespürt. Bis in die Planken.|Weißt du, was du da tust, Kind?');
  await say('{P}', 'Das Meer gehört niemandem. Man kann es nicht einfach abstellen!'); await say('Kapitän Morrow', 'Nein. Es gehört niemandem. Es nimmt nur. Vor zwanzig Jahren hat es an einem einzigen Abend eine ganze Insel genommen. Thalis. Dreihundert Lichter. Dann keins mehr.|Ich schalte es nicht ab, weil ich es hasse. Sondern damit es nie wieder jemanden rufen kann.');
  await say('Suri', 'Und dafür nimmst du allen den Takt? Die Musik? Die KNIE von Oma Bum?!'); await say('Kapitän Morrow', 'Kehr um, Kapitän. Du hast ein gutes Schiff. Und jemanden, der auf dich wartet.'); await say(null, 'Er sieht Pips an. Einen Moment zu lange.'); await say('Kapitän Morrow', '… Einen Otter hatte sie auch.');
  await say(null, 'Die Tacet verschwindet im Dunst.'); await say('Suri', 'Sie? Wer ist »sie«?'); music('meer');
}
