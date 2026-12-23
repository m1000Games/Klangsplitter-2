// ===== Chapter 5: Tiefenklang – Thalis unter dem Meer =====
const LT = { m: { skin: '#7ac0b8', hair: '#2a6a8a', shirt: '#3a8a9a', pants: '#2a5a7a', style: 'spiky' }, w: { skin: '#8ad0c4', hair: '#d06a9a', shirt: '#5a5aa0', pants: '#2a5a7a', style: 'long', robe: '#3a6a9a' }, k: { skin: '#8ad0c4', hair: '#e0c050', shirt: '#4aa0a0', pants: '#2a5a7a', style: 'spiky' }, q: { skin: '#8ad0c4', hair: '#f0f4ff', shirt: '#e0c060', pants: '#5a5aa0', style: 'long', robe: '#4a7ab8', belt: '#f0e0a0' }, ma: { skin: '#8ad0c4', hair: '#e8b83a', shirt: '#e8c84a', pants: '#2a5a7a', style: 'long', robe: '#3a7a9a' } };
M.tiefe1 = {
  name: 'Der Abstieg', theme: 'deep', music: 'tiefe', region: 5, enc: { area: 'tiefe', all: 1, gap: 30 },
  build() {
    const g = grid(36, 36, '#'); rooms(g, [[11, 2, 10, 6], [3, 10, 10, 7], [22, 9, 11, 7], [13, 18, 10, 7], [3, 21, 7, 8], [26, 20, 7, 8], [13, 29, 10, 6]], 's'); scatter(g, '&', 50, 3, 's'); scatter(g, 'k', 8, 4, 's');
    const s = (x, y, w, h, c) => rect(g, x, y, w, h, c); s(13, 3, 6, 4, 's'); s(12, 8, 2, 3, 'v'); s(12, 6, 2, 2, 's'); s(11, 11, 2, 1, 's'); s(20, 6, 4, 1, 's'); s(21, 5, 3, 2, 's'); s(22, 7, 2, 2, 'v'); s(22, 9, 2, 2, 's');
    s(6, 17, 2, 4, 'v'); s(5, 14, 4, 3, 's'); s(5, 21, 4, 2, 's'); s(28, 16, 2, 4, 'v'); s(27, 13, 4, 3, 's'); s(27, 20, 4, 2, 's'); s(10, 22, 3, 2, '>'); s(9, 22, 1, 2, 's'); s(13, 21, 3, 3, 's'); s(23, 23, 3, 2, '<'); s(26, 23, 1, 2, 's'); s(20, 22, 3, 3, 's'); s(16, 25, 3, 4, 'v'); s(15, 22, 5, 3, 's'); s(15, 29, 5, 5, 's'); s(10, 26, 6, 1, '#'); s(8, 28, 2, 3, 's'); s(9, 30, 4, 2, '>'); s(8, 28, 1, 4, 's'); s(8, 30, 1, 2, 's'); s(13, 30, 2, 2, 's');
    s(10, 12, 12, 2, '<'); s(9, 12, 1, 2, 's'); s(22, 12, 1, 2, 's'); s(13, 18, 2, 1, 's'); s(16, 14, 2, 4, '^'); s(16, 18, 2, 3, 's');
    puts(g, { B: [15, 2], S: [18, 3], 1: [[16, 35], [17, 35]], A: [4, 15], C: [31, 10], D: [4, 27], E: [31, 26], F: [21, 32], G: [14, 5] }); s(15, 34, 4, 1, 's'); s(4, 14, 1, 2, 's'); puts(g, { A: [4, 15] }); s(30, 10, 2, 4, 's'); put(g, 31, 10, 'C'); s(4, 22, 2, 6, 's'); put(g, 4, 27, 'D'); s(30, 21, 2, 6, 's'); put(g, 31, 26, 'E'); s(19, 31, 3, 2, 's'); put(g, 21, 32, 'F'); s(23, 9, 5, 1, 's'); s(16, 8, 2, 10, '^'); s(16, 6, 2, 2, 's'); s(20, 25, 2, 4, '^'); s(20, 23, 2, 2, 's'); s(20, 29, 2, 2, 's'); return out(g);
  },
  links: { 1: { to: 'thalis', id: '1', look: 's' } },
  onEnter: async () => { if (!flag('t_in')) { setf('t_in'); await say(null, 'Die Tauchglocke setzt auf. Durch das Tiefenglas scheint grünes Licht. Und dann der Schreck: Ihr könnt atmen. Das Wasser hier summt, und in diesem Summen ist Luft.'); await say('Orla', 'Ich kenn das. Ich kenn das alles. Da drüben war unser Bäcker.'); await say('Basalt', 'ICH GEHE NICHT UNTER. ICH BIN SCHON UNTEN.'); obj('Finde einen Weg hinunter nach Thalis. Strömungen tragen dich mit.', null); } },
  ents: { B: BOAT({ under: 's' }), S: SV, A: CH('d1', 'mtrank', 2), C: CH('d2', 'gold', 800), D: CC('d3', 'ankerkreuz'), E: CH('d4', 'elixier', 1), F: FS('tiefe'), G: { t: 'sign', text: 'Ein verwittertes Ortsschild: »THALIS – Willkommen am sichersten Hafen der Welt!«' } },
};
M.tiefe1.ents.F = { t: 'fish', pool: 'tiefe', under: 's' };
M.thalis = {
  name: 'Thalis', theme: 'deep', music: 'tiefe', region: 5,
  build() {
    const g = grid(38, 28, '~'); blob(g, 19, 14, 18, 13, 18, 's', 's', 1); scatter(g, '&', 40, 9, 's'); rect(g, 6, 5, 26, 18, 's'); rect(g, 17, 1, 4, 26, 'c'); rect(g, 6, 13, 26, 2, 'c'); house(g, 8, 6, 6, '2'); rect(g, 11, 10, 1, 3, 'c'); house(g, 25, 6, 6, '3'); rect(g, 28, 10, 1, 3, 'c'); house(g, 8, 17, 5, 'h'); house(g, 26, 17, 5, 'h'); rect(g, 15, 23, 8, 4, '#'); rect(g, 18, 23, 2, 4, 'c'); scatter(g, 'k', 9, 12, 's');
    rect(g, 17, 0, 4, 1, '#'); rect(g, 14, 9, 10, 9, 's'); rect(g, 17, 1, 4, 22, 'c'); rect(g, 6, 13, 26, 2, 'c'); puts(g, { 1: [[18, 0], [19, 0]], 4: [[18, 26], [19, 26]], G: [[18, 24], [19, 24]], S: [16, 5], A: [19, 11], C: [13, 15], D: [24, 12], E: [23, 19], H: [15, 19], I: [33, 14], J: [16, 12], K: [22, 15], L: [6, 21], N: [32, 21] }); rect(g, 6, 20, 2, 2, 's'); rect(g, 30, 21, 3, 1, 's'); rect(g, 7, 21, 8, 1, 's'); rect(g, 23, 21, 9, 1, 's'); puts(g, { L: [6, 21], N: [32, 21] }); return out(g);
  },
  links: { 1: { to: 'tiefe1', id: '1', look: 'c' }, 2: { to: 'thalis_haus', id: '1', look: 'd' }, 3: { to: 'thalis_laden', id: '1', look: 'd' }, 4: { to: 'palast1', id: '1', look: 'c' } },
  onEnter: async () => { if (!flag('th_in')) { setf('th_in'); await say(null, 'Eine Stadt aus Muschelkalk und Laternen. Und zwischen den Häusern: Menschen. Mit Schuppen auf den Wangen und Flossen an den Fersen. Sie bewegen die Lippen. Kein Ton kommt heraus.'); await say('Orla', 'Frau Bäckerin? HERR LEHRER?! Ihr … ihr LEBT?!'); await say('Suri', 'Dreihundert Lichter. Morrow hat gesagt, sie sind alle aus.'); await say('{P}', 'Er hat nie nachgesehen.'); obj('Sprich mit der Chorleiterin von Thalis.', null); } },
  ents: {
    G: { t: 'gate', cond: () => !flag('choir') }, S: SV,
    A: N('Chorleiterin Thea', LT.q, async () => {
      if (flag('end')) return 'Nächste Woche geben wir ein Konzert in Salzbrise. An Land! Wir bringen eigene Badewannen mit.'; if (flag('v5')) return 'Wir singen für euch. Dreihundert Stimmen. Es sollte bis nach oben reichen.';
      if (!flag('th_1')) {
        setf('th_1'); await say('Chorleiterin Thea', '*flüstert, kaum hörbar* Orla Morrow. Du bist kein bisschen gewachsen.'); await say('Orla', 'Ich bin tot, Frau Thea.'); await say('Chorleiterin Thea', 'Ach, Kind. Das sind hier alle ein bisschen.');
        await say('Chorleiterin Thea', 'In jener Nacht hat das Meer uns nicht geholt. Es hat uns AUFGEFANGEN. Es hat uns gelehrt, im Wasser zu atmen, solange es singt. Der Choral, die fünfte Stimme, das sind wir. Und jetzt hat dein Vater sie eingesperrt. Uns geht die Luft aus.'); await say('{P}', 'Weiß er, dass ihr lebt?'); await say('Chorleiterin Thea', 'Wir rufen ihn seit zwanzig Jahren. Er hat sich die Ohren zugehalten.');
        await say('Chorleiterin Thea', 'Er ist unten im Palast, am alten Tor, mit einem kleinen Otter. Das Palasttor öffnet sich nur, wenn der Chor es bittet. Drei unserer Sänger sind noch bei Stimme. Hör ihnen zu und antworte. Sprich mich an, wenn du bereit bist.'); obj('Hilf dem Chor von Thalis, das Palasttor zu öffnen.'); return;
      }
      if (flag('choir')) return 'Das Tor ist offen. Beeilt euch. Und Orla … sag ihm, der Bäcker hat seinen Anteil vom Kuchen aufgehoben.';
      await say('Chorleiterin Thea', 'Drei Sänger, drei Runden. Geh zu ihnen und sprich sie in der richtigen Reihenfolge an.', true); if (await ask(['Ich bin bereit', 'Moment noch']) !== 0) return;
      await simStart('chor', ['J', 'K', 'E'], 'note', [[0, 1, 0], [1, 2, 0, 1], [2, 0, 1, 1, 2]], async () => { setf('choir'); AU.sfx('gate'); shake(.6); await say(null, 'Drei Stimmen werden zehn, zehn werden hundert. Das Palasttor im Süden schwingt auf.'); obj('Betritt den versunkenen Palast im Süden von Thalis.'); });
    }),
    J: CHOR('Sänger Milo', LT.m, 0), K: CHOR('Sängerin Coralie', LT.w, 1), E: CHOR('Kleiner Tenor Fips', LT.k, 2),
    C: N('Bäcker Bruno', LT.m, () => 'Brötchen unter Wasser sind eine Herausforderung. Man nennt sie jetzt »Brötchensuppe«.', { wander: 1 }), D: N('Lehrer Lenz', LT.m, () => 'Orla fehlt seit zwanzig Jahren im Unterricht. Ich habe es im Klassenbuch vermerkt. Mit Bleistift. Ich wollte es immer ausradieren können.', { wander: 1 }),
    H: N('Wenas Schwester Wilma', LT.w, () => 'Wena lebt noch?! In Salzbrise?! Sag ihr, sie schuldet mir noch eine Teekanne. Und sag ihr, dass ich jeden Abend winke. Nach oben.'),
    I: N('Maris', LT.ma, async () => {
      if (!flag('maris')) {
        setf('maris'); music('lullaby'); await say(null, 'Eine Frau mit gelbem Kleid lässt ihren Korb fallen. Sie starrt dich an. Deine Jacke. Deine Augen.'); await say('Maris', '… Du lachst immer noch schief.'); await say('{P}', 'Kennen wir uns?'); await say('Maris', 'Vor siebzehn Jahren kam hier unten ein Kind zur Welt. Das erste nach der Flut. Aber es war kein Wasserkind. Es hustete im Wasser und lachte an der Luft.|Also haben wir den dichtesten Korb geflochten, den es je gab, und das Meer gebeten, gut aufzupassen.');
        await say('{P}', 'Ein Weidenkorb. Mitten im Sturm.'); await say('Maris', 'Es hat dich direkt vor einen Leuchtturm gelegt. Ich habe jede Nacht das Licht gesehen und gedacht: Dort ist jemand wach.'); await say('{P}', '…|Sie heißt Ada. Sie macht furchtbares Rührei. Ich hab sie sehr lieb.'); await say('Maris', 'Dann habe ich alles richtig gemacht.'); await say(null, 'Ihr umarmt euch lange. Basalt schaut diskret eine Wand an. Er ist gut darin.'); await give('elixier', 2); music('tiefe'); return;
      } return flag('end') ? 'Ada und ich haben Rührei gemacht. Zusammen. Es war immer noch furchtbar. Es war wunderbar.' : 'Geh. Hol den kleinen Otter. Und dann komm mal zum Essen. An Land, meinetwegen.';
    }),
    L: CH('th1', 'gbombe', 3), N: CH('th2', 'mtrank', 2),
  },
};
function CHOR(name, look, n) { return N(name, look, async () => { const r = await simHit(n, 'chor'); if (r === 'fail') return say(name, '*schüttelt den Kopf* Nochmal von vorn. (Sprich Thea an.)'); if (!r) return say(name, flag('choir') ? '♪ ~ ♪' : '*summt einen einzelnen Ton*'); }, { noFace: 1 }); }
M.thalis_haus = { name: 'Muschelherberge', theme: 'interior', music: 'tiefe', region: 5, noBanner: true, grid: ['############', '#uu__qq__yy#', '#__________#', '#__A_____yy#', '#nnnn______#', '#nnnn____B_#', '#####1######'], links: { 1: { to: 'thalis', id: '2', look: 'n' } }, ents: { A: N('Wirt Tang', LT.m, () => inn(120, 'Wirt Tang')), B: CH('ti1', 'gaether', 2) } };
M.thalis_laden = { name: 'Perlenladen', theme: 'interior', music: 'tiefe', region: 5, noBanner: true, grid: ['############', '#uuu____uuu#', '#_A_____B__#', '#qqq____qqq#', '#__________#', '#__________#', '#####1######'], links: { 1: { to: 'thalis', id: '3', look: 'n' } }, ents: { A: N('Perlenhändlerin Ona', LT.w, async () => { await say('Perlenhändlerin Ona', 'Alles garantiert wasserfest.'); await shop(['gtrank', 'mtrank', 'gaether', 'feder', 'gbombe', 'stimm'], 'Ona'); }), B: N('Waffenmeister Zacke', LT.m, async () => { await say('Waffenmeister Zacke', 'Perlmutt. Wächst nach, wenn man es nett behandelt.'); await smith(6); }) } };
M.palast1 = {
  name: 'Versunkener Palast', theme: 'deep', music: 'palast', region: 5, enc: { area: 'palast', all: 1, gap: 30 }, tide0: true,
  build() {
    const g = grid(38, 34, '#'); rooms(g, [[14, 1, 10, 7], [2, 6, 8, 8], [28, 6, 8, 8], [14, 13, 10, 8], [2, 19, 8, 9], [28, 19, 8, 9], [14, 26, 10, 6]], 'c');
    rect(g, 10, 4, 4, 2, 'c'); rect(g, 10, 6, 1, 2, '#'); rect(g, 8, 6, 2, 2, 'c'); rect(g, 8, 4, 2, 3, 'c'); rect(g, 24, 4, 4, 2, 'e'); rect(g, 28, 4, 2, 3, 'c'); rect(g, 5, 14, 2, 5, 'e'); rect(g, 31, 14, 2, 5, 'v'); rect(g, 10, 22, 4, 2, 'l'); rect(g, 12, 20, 2, 3, 'l'); rect(g, 14, 20, 1, 1, 'c'); rect(g, 24, 22, 4, 2, '<'); rect(g, 23, 20, 2, 4, 'c'); rect(g, 18, 21, 2, 5, 'e'); rect(g, 16, 15, 6, 3, '~'); rect(g, 13, 20, 1, 1, 'l');
    puts(g, { 1: [[18, 0], [19, 0]], 2: [[18, 33], [19, 33]], S: [16, 2], A: [22, 2], B: [3, 7], C: [3, 20], D: [34, 20], E: [15, 14], F: [34, 7], G: [8, 26], H: [30, 26], I: [22, 14], J: [15, 29], K: [22, 29] }); rect(g, 18, 1, 2, 3, 'c'); rect(g, 18, 32, 2, 1, 'c'); return out(g);
  },
  links: { 1: { to: 'thalis', id: '4', look: 'c' }, 2: { to: 'palast2', id: '1', look: 'c' } },
  ents: { S: SV, A: TD, B: TD, C: TD, D: TD, E: TD, F: CH('p1', 'elixier', 1), G: CH('p2', 'mtrank', 2), H: CH('p3', 'gold', 1000), I: CH('p4', 'gaether', 1), J: SV, K: { t: 'item', spr: 'page', use: async () => say(null, 'Eine Bautafel: »Das Große Tor von Thalis. Erbaut von Elias Morrow. Damit niemand mehr Angst haben muss.«|Darunter, in anderer Schrift: »Seit das Tor zu ist, steigt draußen das Wasser. Es will nur vorbei. – Thea«') } },
};
M.palast2 = {
  name: 'Halle der Strömungen', theme: 'deep', music: 'palast', region: 5, enc: { area: 'palast', all: 1, gap: 32 },
  build() {
    const g = grid(34, 30, '#'); rooms(g, [[13, 23, 8, 6], [2, 12, 30, 9], [13, 3, 8, 6]], 'c'); rect(g, 16, 21, 2, 2, 'c'); rect(g, 16, 9, 2, 3, 'c'); rect(g, 2, 12, 9, 9, 'c'); rect(g, 11, 12, 1, 9, '#'); rect(g, 22, 12, 1, 9, '#'); rect(g, 11, 18, 1, 2, '<'); rect(g, 22, 18, 1, 2, '>'); rect(g, 11, 13, 1, 2, '>'); rect(g, 22, 13, 1, 2, '<');
    puts(g, { 1: [[16, 1], [17, 1]] }); g[1][16] = g[1][17] = '#'; 
    puts(g, { p: [[4, 14], [8, 14]], B: [[5, 17], [7, 17]], U: [3, 19], W: [[25, 14], [27, 16], [29, 14]], H: [24, 19], S: [14, 24], G: [[16, 10], [17, 10]], C: [31, 20], D: [14, 13], E: [14, 4], T: [16, 14] });
    puts(g, { 2: [[16, 2], [17, 2]] }); puts(g, { 1: [[16, 28], [17, 28]] }); return out(g);
  },
  links: { 1: { to: 'palast1', id: '2', look: 'c' }, 2: { to: 'palast3', id: '1', look: 'c' } },
  onPlates: async () => { if (flag('p_l')) return; setf('p_l'); AU.sfx('gate'); shake(.5); await say(null, 'Links rastet ein Siegel ein.' + (flag('p_r') ? ' Das Tor in der Mitte öffnet sich!' : '')); },
  ents: {
    G: { t: 'gate', cond: () => !(flag('p_l') && flag('p_r')) }, B: { t: 'block' }, S: SV, C: CH('p5', 'elixier', 1), D: CH('p6', 'gbombe', 3), E: CH('p7', 'mtrank', 3), U: { t: 'sign', text: '»Zwei Siegel halten das Tor. Das linke will Gewicht.«' }, H: { t: 'sign', text: '»Das rechte will ein Lied.« Drei singende Perlen: Hör der Statue in der Mitte zu und antworte.' },
    T: { t: 'mon', spr: 'jelly', pal: 'deep', name: 'Echo-Qualle', talk: async () => { if (flag('p_r')) return say('Echo-Qualle', '♪'); await say('Echo-Qualle', '♪ ♫ ♪ (Merk dir die Folge: links, unten, rechts. Die Perlen sind im Ostflügel.)'); await perlSong(); } },
    W: { t: 'item', spr: 'pearl', use: async e => { if (flag('p_r')) return; const n = [25, 27, 29].indexOf(e.x), q = S.perl || [0, 2, 1, 1, 0]; S.perlI = S.perlI || 0; AU.sfx('mel' + n); e.lit = T + .5; if (q[S.perlI] === n) { S.perlI++; if (S.perlI >= q.length) { S.perlI = 0; setf('p_r'); AU.sfx('gate'); shake(.5); await say(null, 'Rechts rastet ein Siegel ein.' + (flag('p_l') ? ' Das Tor in der Mitte öffnet sich!' : '')); } } else { S.perlI = 0; AU.sfx('miss'); toast('Falscher Ton. Hör der Qualle noch einmal zu.'); } } },
  },
};
async function perlSong() { S.perl = [0, 2, 1, 1, 0]; S.perlI = 0; const N3 = ['links', 'unten', 'rechts']; const p = panel('<div class="ltitle">Das Lied der Qualle</div><div class="hint" id="pq" style="font-size:1.6em"></div>', 'pos-mel'), pop = pushUI(() => { }); for (const n of S.perl) { p.querySelector('#pq').textContent = N3[n]; AU.sfx('mel' + n); await sleep(620); p.querySelector('#pq').textContent = ''; await sleep(140); } pop(); p.remove(); }
M.palast3 = {
  name: 'Das Große Tor', theme: 'deep', music: 'palast', region: 5,
  build() { const g = grid(26, 20, '#'); rect(g, 2, 2, 22, 15, 'c'); rect(g, 12, 17, 2, 3, 'c'); rect(g, 8, 1, 10, 3, 'i'); puts(g, { 1: [[12, 19], [13, 19]], O: [12, 6], S: [5, 15], C: [20, 15], M: [15, 5], k: [[4, 5], [21, 5], [6, 3], [19, 3]] }); for (let x = 2; x < 24; x++) put(g, x, 11, 'Q'); return out(g); },
  links: { 1: { to: 'palast2', id: '2', look: 'c' } },
  ents: {
    O: { t: 'mon', spr: 'eye', pal: 'deep', big: 1, cond: () => !flag('v5') }, M: N('Kapitän Morrow', LK.morrow, () => '…', { cond: () => !flag('v5') }), S: SV, C: CH('pg1', 'elixier', 1),
    Q: { t: 'trig', cond: () => !flag('v5'), run: () => TOR() },
  },
};
async function TOR() {
  music(null); await say(null, 'Vor einem Tor, so groß wie der Himmel, steht ein Mann mit einer großen Mütze. In seinen Armen schläft ein kleiner Otter. Oder schläft nicht.'); await say('{P}', 'PIPS!'); await say('Kapitän Morrow', 'Du gibst nicht auf. Sie hätte dich gemocht.');
  await say('Orla', 'Papa. Ich steh direkt HIER.'); await say('Kapitän Morrow', 'Dieses Tier … ist das Kind des Meeres. Die Flut selbst folgt seinem Herzschlag. Wusstest du das? Solange es wach ist, kommt die Welle wieder. Immer wieder. Ich lege es schlafen. Dann ist es vorbei.'); await say('Kapitän Morrow', 'Tiefenauge. Halte sie auf.');
  await battle(['tiefenauge']); await voice(5, 'Choral', 'Dreihundert Stimmen auf einmal. Thalis singt! Und mit dem Choral kehren auch Puls, Atem, Glut und Glanz zurück.'); setf('sturm0');
  await say(null, 'Morrow taumelt. Zum ersten Mal seit zwanzig Jahren nimmt er die Hände von den Ohren.'); await say('Kapitän Morrow', 'Diese Stimmen … das ist die Bäckerin. Das ist … das ist der Chor von Thalis. Sie sind TOT. Ich habe sie sterben hören!'); await say('Orla', 'Du hast sie RUFEN hören, Papa.');
  await say('{P}', 'Das Meer hat sie nicht genommen. Es hat sie aufgefangen. Ihr Tor hat das Wasser gestaut, Kapitän. Jahrelang. Und dahinter war jemand eingesperrt.'); await say(null, 'Pips öffnet die Augen. Sie sind tief wie der Ozean. Weit, weit draußen antwortet etwas sehr Großes. BUMM. BUMM. Wie ein Herz.');
  await say('Orla', 'Er hat heimgewollt. Zu seiner Mama. Ich hab ihn weinen hören, und da hab ich das Tor einen Spalt aufgemacht. Nur einen kleinen.|Ich war\'s, Papa. Es tut mir leid. Ich war\'s.'); await say('Kapitän Morrow', '… Der Wind sagt etwas. Warum kann ich nicht verstehen, was er sagt?');
  shake(1.2); AU.sfx('boom'); music('sturm'); await say(null, 'Die schwarze Muschel an seiner Brust bekommt einen Riss. Zwanzig Jahre Schweigen haben darin gewohnt. Jetzt steht es auf.'); await say('Die Totenstille', 'D U   H A S T   M I C H   G E R U F E N .   I C H   B I N   D A .'); await say('Kapitän Morrow', 'Nein. So … so war das nicht gemeint …');
  flash('#000010', 1.6); await say(null, 'Eine Welle ohne Farbe packt Morrow und Pips und reißt sie nach oben. Durch das Tor. Durch das Wasser. In den Himmel. Und über dem Meer beginnt sich ein Sturm zu drehen, in dessen Mitte es vollkommen still ist.'); await say('Suri', 'PIPS!!'); await say('Basalt', 'WIR HOLEN IHN. BEIDE. ALLE.');
  await fade(1, 800); healAll(); await warp('thalis', { x: 18, y: 16, dir: 'u' }, true); await fade(0, 600); await say('Chorleiterin Thea', 'Das Auge des Sturms. Dort oben kommt niemand allein hindurch. Ihr braucht jeden, der singen, trommeln, blasen oder einfach nur laut sein kann.'); await say('{P}', 'Dann holen wir sie. Alle.'); obj('Kehre nach Salzbrise zurück und trommle alle zusammen.', 'salz');
}
