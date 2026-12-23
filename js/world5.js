// ===== Chapter 6: Das Auge des Sturms =====
Object.assign(M.hafen.ents, { N: N('Elias Morrow', Object.assign({}, LK.morrow, { hat: null }), () => 'Ich wasche ab. Seit drei Tagen. Es sind noch viele Teller übrig. … Es tut gut, das Klappern zu hören.', { cond: () => flag('end') }) });
const _hafenEnter = M.hafen.onEnter;
M.hafen.onEnter = async () => { if (_hafenEnter) await _hafenEnter(); if (flag('v5') && !flag('sturm')) await COUNCIL(); };
async function COUNCIL() {
  S.x = P.x = P.fx = 17; S.y = P.y = P.fy = 20; P.dir = 'd'; await sleep(400); music('hafen'); await say('Ada', '{P}! … Wo ist Pips?'); await say(null, 'Du erzählst alles. Von Thalis. Von Orla. Vom Tor. Von einem Korb aus Weide.'); await say('Ada', '… Sie heißt Maris? Hm. Guter Name. Hat gut geflochten.|Komm her.');
  await say(null, 'Eine Weile sagt niemand etwas. Dann hustet jemand.'); await say('Lio', 'Also. Ein Sturm, der die ganze Welt stumm machen will. Kommt mir irgendwie bekannt vor.'); await say('Mara', 'Letztes Mal haben wir es zu dritt geschafft. Wie viele sind wir diesmal?');
  AU.sfx('horn'); await say(null, 'Vom Meer her antwortet ein Horn. Dann eine Trommel. Dann vierzig.'); await say('Dumbala', 'Bomba ist hier! Mit ALLEN Trommeln!'); await say('Müllerin Alma', 'Windstill auch! Wir haben Luft für drei Tage!'); await say('Meisterin Ferra', 'Esse bringt Amboss und Suppe!'); await say('Bürgermeister Frieder', 'Klirr bringt achttausend Glöckchen! Bitte VORSICHTIG!');
  await say('Brix', 'BRIX-7 MELDET SICH ZUM DIENST. ICH HABE SCHWIMMFLÜGEL.'); await say('Vael', 'Ich dirigiere. Falls niemand etwas dagegen hat. Ich habe da etwas gutzumachen.'); await say('Vesper', 'Die Mannschaft der Tacet. Dreiundzwanzig Leute. Wir haben lange nicht gesungen. Es wird schrecklich klingen.'); await say('Orla', 'Perfekt!');
  await say('Kapitän Rokko', 'Wir bilden einen Ring um den Sturm und machen den größten Lärm der Weltgeschichte. Dann reißt er auf, und die {S} fährt mitten hinein.'); await say('Suri', 'Und dann?'); await say('{P}', 'Dann hole ich meinen Otter. Und Orlas Papa.');
  setf('sturm'); await give('elixier', 2); await say('Ada', 'Und das hier hab ich gestrickt. Für den Otter. Es ist eine Mütze. Er wird sie hassen. Bring ihn heim.'); obj('Segle ins Auge des Sturms, nördlich der Seemitte. (Vorher alles erledigen, was du noch vorhast!)', 'sturm');
}
const VOIDG = (w, h, list, ch = 'c') => { const g = grid(w, h, ' '); rooms(g, list, ch); return g; };
const stN = () => [1, 2, 3, 4].filter(i => flag('st' + i)).length;
M.sturm1 = {
  name: 'Auge des Sturms', theme: 'storm', music: 'sturm',
  build() {
    const g = VOIDG(26, 25, [[9, 14, 8, 9], [4, 8, 18, 7], [11, 3, 4, 5], [1, 10, 3, 2], [22, 10, 3, 2], [6, 5, 2, 3], [18, 5, 2, 3]]); puts(g, { 1: [[1, 10], [1, 11]], 2: [[6, 4], [7, 4]], 3: [[18, 4], [19, 4]], 4: [[24, 10], [24, 11]], 5: [[12, 2], [13, 2]], G: [[11, 7], [12, 7], [13, 7], [14, 7]], S: [10, 19], B: [14, 23], H: [15, 12], L: [10, 12], M: [15, 17], V: [10, 15], C: [5, 13] }); rect(g, 11, 22, 3, 1, 'c'); put(g, 14, 22, 'c'); return out(g);
  },
  links: { 1: { to: 'st_puls', id: '1', look: 'c' }, 2: { to: 'st_atem', id: '1', look: 'c' }, 3: { to: 'st_glut', id: '1', look: 'c' }, 4: { to: 'st_glanz', id: '1', look: 'c' }, 5: { to: 'sturm2', id: '1', look: 'c' } },
  onEnter: async () => { if (!flag('st_in')) { setf('st_in'); await say(null, 'Achthundert Trommeln, achttausend Glöckchen, dreihundert Stimmen und eine sehr begeisterte Kanone. Der Sturm reißt auf. Die {S} schießt hinein und nach oben.|Und dann: nichts. Trümmer aus zwanzig Jahren schweben in der Stille. Erinnerungen, die niemand mehr anhören wollte.'); await say('Vael', 'Wir halten die Lücke offen! Beeilt euch!'); await say('Mara', 'Vier Wege. Vier Erinnerungen. Er hat sie alle hier eingesperrt. Wenn ihr sie zum Klingen bringt, öffnet sich die Mitte.'); obj('Bringe die vier verstummten Erinnerungen zum Klingen.', null); } },
  ents: {
    B: BOAT({ under: ' ' }), S: SV, G: { t: 'gate', cond: () => stN() < 4 }, H: { t: 'sign', text: 'In der Luft stehen Worte wie Rauch: »Puls – Atem – Glut – Glanz.« (Westen · Nordwesten · Nordosten · Osten)' },
    L: N('Lio', LK.lio, () => `${stN()} von 4. Ihr macht das großartig. Ich zeichne derweil eine Karte. Von einem Sturm. Das hat noch niemand gemacht, vermutlich aus gutem Grund.`), M: N('Mara', LK.mara, async () => { healAll(); AU.sfx('heal'); await say('Mara', '*singt leise* So. Alle wieder heil. Kommt ruhig öfter vorbei.'); }), V: N('Händler Nino', CREW[6].look, async () => { await say('Händler Nino', 'Weltuntergangsrabatt!'); await shop(['mtrank', 'gaether', 'feder', 'gbombe', 'stimm'], 'Nino'); }), C: CH('st0', 'elixier', 1),
  },
};
async function MEMORY(n, txt, orla) { if (flag('st' + n)) return; music('lullaby'); flash('#ffe9a8', .8); await say(null, txt); await say('Orla', orla); setf('st' + n); AU.sfx('shard'); await fade(1, 500); await warp('sturm1', { x: 12, y: 12, dir: 'u' }, true); await fade(0, 500); toast(`Erinnerungen: ${stN()}/4`); if (stN() === 4) { AU.sfx('gate'); shake(1); await say(null, 'Vier Erinnerungen klingen zusammen. In der Mitte öffnet sich der Weg nach oben!'); obj('Tritt in die Mitte des Sturms. Dort warten Morrow und Pips.'); } }
const MEM = (n, txt, orla) => ({ t: 'item', spr: 'pearl', cond: () => !flag('st' + n), use: () => MEMORY(n, txt, orla) });
M.st_puls = {
  name: 'Erinnerung: Puls', theme: 'storm', music: 'sturm', enc: { area: 'sturm', all: 1, gap: 34 }, tide0: false,
  build() { const g = VOIDG(34, 24, [[22, 9, 11, 7], [12, 2, 8, 6], [12, 15, 8, 7], [2, 8, 7, 8]]); rect(g, 20, 5, 6, 2, 'c'); rect(g, 24, 5, 2, 4, 'e'); rect(g, 24, 16, 2, 3, 'l'); rect(g, 20, 18, 6, 2, 'c'); rect(g, 15, 8, 2, 7, 'l'); rect(g, 9, 11, 1, 2, 'G'); rect(g, 5, 16, 2, 3, 'c'); rect(g, 5, 18, 7, 2, 'e'); rect(g, 9, 11, 1, 2, 'c'); rect(g, 2, 8, 7, 2, 'c'); rect(g, 6, 9, 1, 0, 'c'); rect(g, 2, 11, 7, 1, ' '); rect(g, 5, 11, 1, 1, 'G'); rect(g, 9, 11, 1, 2, ' ');
    puts(g, { 1: [[32, 12], [32, 13]], S: [29, 10], T: [30, 14], U: [18, 3], V: [18, 20], X: [3, 14], A: [13, 3], B: [15, 3], D: [13, 20], K: [5, 9], C: [14, 16] }); return out(g); },
  links: { 1: { to: 'sturm1', id: '1', look: 'c' } },
  ents: {
    S: SV, T: TD, U: TD, V: TD, X: TD, A: CH('sp1', 'mtrank', 2), B: CH('sp2', 'gbombe', 2), D: CH('sp3', 'gaether', 1), C: { t: 'sign', text: '»Ihr Herz schlug doppelt so schnell wie meins.«' }, G: { t: 'gate', cond: () => !flag('st_g1') },
    K: MEM(1, 'Ein junger Mann mit viel zu großer Mütze hält ein Neugeborenen-Bündel ans Ohr. »Hör mal, Elise«, flüstert er. »Sie hat einen Takt.« Poch-poch. Poch-poch. Er lacht und wippt, bis es hell wird.', 'Er hat getanzt. Mein Papa hat GETANZT.'),
  },
};
M.st_puls.ents.G = { t: 'lever', state: () => flag('st_g1'), cond: () => !flag('st_g1'), use: async () => { setf('st_g1'); AU.sfx('gate'); await say(null, 'Der Hebel löst sich auf. Der Weg ist frei.'); } };
M.st_atem = {
  name: 'Erinnerung: Atem', theme: 'storm', music: 'sturm', enc: { area: 'sturm', all: 1, gap: 34 },
  build() {
    const g = VOIDG(30, 32, [[11, 24, 8, 7], [2, 16, 8, 7], [20, 16, 8, 7], [11, 11, 8, 6], [2, 4, 8, 6], [11, 1, 8, 6]]), s = (x, y, w, h, c) => rect(g, x, y, w, h, c);
    s(14, 17, 2, 7, 'v'); s(8, 24, 3, 2, '<'); s(6, 23, 2, 3, '^'); s(10, 20, 4, 1, '>'); s(19, 25, 5, 2, '>'); s(24, 23, 2, 4, '^'); s(16, 20, 4, 1, '<'); s(22, 14, 2, 1, '^'); s(19, 12, 5, 2, '<'); s(10, 12, 1, 2, '<'); s(8, 12, 2, 2, 'c'); s(8, 10, 2, 2, '^'); s(10, 5, 1, 2, '>'); s(17, 7, 2, 4, 'v');
    puts(g, { 1: [[14, 30], [15, 30]], S: [16, 26], L: [3, 18], G: [[22, 15], [23, 15]], A: [26, 21], B: [3, 5], C: [12, 15], K: [14, 3] }); return out(g); },
  links: { 1: { to: 'sturm1', id: '2', look: 'c' } },
  ents: { S: SV, G: { t: 'gate', cond: () => !flag('st_g2') }, L: { t: 'lever', state: () => flag('st_g2'), use: async () => { if (flag('st_g2')) return; setf('st_g2'); AU.sfx('gate'); shake(.4); await say(null, 'Irgendwo im Osten öffnet sich ein Gitter.'); } }, A: CH('sa1', 'mtrank', 2), B: CH('sa2', 'elixier', 1), C: { t: 'sign', text: '»Einatmen. Ausatmen. Und dann lauf!«' }, K: MEM(2, 'Ein Strand. Ein kleines Mädchen mit rotem Schal rennt, und über ihr zerrt ein Drachen am Wind. »Lass los!«, ruft der Mann mit der Mütze. »Dann ist er weg!«, ruft sie. »Nein«, ruft er. »Dann FLIEGT er!«', '… Ich hab losgelassen. Er ist bis nach Flautenfels geflogen. Ich bin ihm nach. Deshalb war ich dort. Die ganze Zeit.') },
};
M.st_glut = {
  name: 'Erinnerung: Glut', theme: 'storm', music: 'sturm', enc: { area: 'sturm', all: 1, gap: 34 }, tide0: true,
  build() { const g = VOIDG(30, 30, [[11, 22, 8, 7], [2, 13, 10, 8], [18, 13, 10, 8], [10, 2, 10, 7]]); rect(g, 7, 21, 2, 4, 'c'); rect(g, 7, 24, 4, 2, 'c'); rect(g, 21, 21, 2, 4, 'l'); rect(g, 19, 24, 4, 2, 'c'); rect(g, 12, 16, 6, 2, 'e'); rect(g, 14, 9, 2, 7, 'G'); rect(g, 14, 10, 2, 6, 'c'); puts(g, { 1: [[14, 28], [15, 28]], p: [[4, 15], [9, 15], [20, 15]], B: [[5, 17], [8, 17], [22, 17]], G: [[14, 9], [15, 9]], S: [12, 23], T: [17, 23], U: [26, 19], W: [3, 19], A: [26, 14], C: [11, 3], D: [18, 3], H: [10, 19], K: [14, 4] }); return out(g); },
  links: { 1: { to: 'sturm1', id: '3', look: 'c' } },
  onPlates: async () => { if (flag('st_g3')) return; setf('st_g3'); AU.sfx('gate'); shake(.5); await say(null, 'Drei Gewichte, drei Hammerschläge. Das Tor im Norden fährt auf!'); },
  ents: { G: { t: 'gate', cond: () => !flag('st_g3') }, S: SV, B: { t: 'block' }, T: TD, U: TD, W: TD, A: CH('sg1', 'elixier', 1), C: CH('sg2', 'gbombe', 3), D: CH('sg3', 'mtrank', 2), H: { t: 'sign', text: '»Drei Bolzen halten das Tor.« Zwei hier, einer drüben.' }, K: MEM(3, 'Eine Schmiede. Funken. Ein Tor wächst, so groß wie der Himmel. Ein Mädchen trägt einen Teller Suppe durch den Lärm. Sie wartet. Sie wartet lange. Der Mann isst sie kalt, küsst sie auf die Stirn und dreht sich wieder um.', 'Er hat das für mich gebaut. Alles. Nur für mich. Und ich wollte doch nur, dass er mitisst.') },
};
M.st_glanz = {
  name: 'Erinnerung: Glanz', theme: 'storm', music: 'sturm', enc: { area: 'sturm', all: 1, gap: 36 },
  build() { const g = VOIDG(40, 20, []); rect(g, 1, 7, 6, 6, 'c'); slidePuzzle(g, 7, 3, 14, 14, 26, ICE.d); rect(g, 21, 3, 5, 14, 'c'); slidePuzzle(g, 26, 4, 8, 12, 14, ICE.e); rect(g, 34, 7, 5, 6, 'c'); rect(g, 21, 3, 1, 14, ' '); rect(g, 21, 13, 1, 2, 'c'); rect(g, 34, 7, 1, 6, ' '); rect(g, 34, 8, 1, 2, 'c'); puts(g, { 1: [[1, 9], [1, 10]], S: [4, 8], A: [23, 4], B: [23, 15], K: [37, 9] }); return out(g); },
  links: { 1: { to: 'sturm1', id: '4', look: 'c' } },
  ents: { S: SV, A: CH('sn1', 'gaether', 2), B: CH('sn2', 'mtrank', 2), K: MEM(4, 'Nacht. Wasser, überall Wasser. Der Mann mit der Mütze taucht, kommt hoch, ein fremdes Kind im Arm. Taucht wieder. Noch ein Kind. Noch eins. »ORLA!« Und irgendwo, ganz hell, über dem Tosen: ein Lachen. Nein. Ein Rufen. »Papa! Ich bin hier oben!« Er hört nur das Meer.', 'Ich war im Leuchtturm. Ich hab Licht gemacht, damit er mich findet. Ich hab gerufen und gerufen. Er dachte … er dachte, das Meer ruft ihn.') },
};
ICE.d = 135; ICE.e = 551;
M.sturm2 = {
  name: 'Der stille Weg', theme: 'storm', music: 'silence', enc: { area: 'sturm', all: 1, gap: 44 },
  build() { const g = VOIDG(24, 34, [[9, 27, 6, 6], [11, 20, 2, 8], [5, 16, 14, 5], [6, 9, 2, 8], [16, 9, 2, 8], [5, 6, 14, 4], [11, 1, 2, 6]]); puts(g, { 1: [[11, 32], [12, 32]], 2: [[11, 0], [12, 0]], S: [9, 28], A: [5, 20], B: [18, 20], V: [11, 12], Z: [9, 7], E: [15, 7] }); put(g, 11, 12, ' '); return out(g); },
  links: { 1: { to: 'sturm1', id: '5', look: 'c' }, 2: { to: 'sturm3', id: '1', look: 'c' } },
  onEnter: async () => { if (!flag('s2_in')) { setf('s2_in'); await say(null, 'Hier hört man nicht einmal die eigenen Schritte. Doch. Ganz leise. Von unten: Trommeln.'); await say('Suri', 'Mama.'); } },
  ents: { S: SV, A: CH('s21', 'elixier', 1), B: CH('s22', 'mtrank', 3), Z: { t: 'item', spr: 'page', use: async () => say(null, 'Ein schwebendes Blatt. Kinderschrift: »Magst du Pfannkuchen, Meer?«') }, E: { t: 'item', spr: 'page', use: async () => say(null, 'Ein schwebendes Blatt. Zittrige Schrift: »Antworte ihr nicht. Bitte. Antworte ihr nicht.«') } },
};
M.sturm3 = {
  name: 'Die Mitte', theme: 'storm', music: 'silence',
  build() { const g = VOIDG(26, 24, [[4, 3, 18, 13], [12, 16, 2, 8]]); puts(g, { 1: [[12, 23], [13, 23]], S: [5, 14], M: [12, 6], P: [14, 5] }); for (let x = 4; x < 22; x++) put(g, x, 11, 'Q'); return out(g); },
  links: { 1: { to: 'sturm2', id: '2', look: 'c' } },
  ents: { S: SV, M: N('Kapitän Morrow', LK.morrow, () => '…', { cond: () => !flag('end') }), P: { t: 'otter', cond: () => !flag('end'), use: async () => { } }, Q: { t: 'trig', cond: () => !flag('end'), run: () => FINALE() } },
};
async function FINALE() {
  const t = await (async () => { await say(null, 'In der Mitte steht Morrow. Hinter ihm eine Welle, höher als jeder Berg, vollkommen reglos. Vor ihm, zusammengerollt: Pips.|(Hinter dieser Linie wartet das Ende der Geschichte.)', true); return ask(['Weitergehen', 'Noch einmal zurück']); })();
  if (t !== 0) { await walkP('d'); return; }
  if (!flag('morrow_ok')) {
    await say('Kapitän Morrow', 'Geh, Kind. Ich kann sie nicht mehr rufen. Und nicht mehr wegschicken. Sie spricht jetzt mit meinem Mund.'); await say('Die Totenstille', 'E R   G E H Ö R T   M I R .   E R   H A T   M I R   A L L E S   G E G E B E N ,   W A S   I H M   W E H T A T .'); await say('{P}', 'Elias! Wir haben sie gesehen, die Erinnerungen! Sie sind nicht still. Sie sind nur zu lange allein gewesen!');
    await battle(['morrow'], { bg: 'storm', music: 'morrow' }); setf('morrow_ok'); healAll(); await say(null, 'Morrow fällt auf die Knie. Die Mütze rollt über den Boden. Sie bleibt vor zwei kleinen Füßen liegen.'); music('lullaby'); await say('Orla', '*hebt sie auf. Setzt sie sich auf. Sie rutscht ihr bis über die Nase.*|… Immer noch zu groß.');
    await say('Kapitän Morrow', '…'); await say(null, 'Er sieht sie an. Nicht durch sie hindurch. An.'); await say('Kapitän Morrow', 'Orla …?'); await say('Orla', 'Hallo, Papa.|Ich hab dir Licht gemacht. Du hast ganz schön lange gebraucht.'); await say('Kapitän Morrow', 'Ich hab … deine Stimme vergessen. Ich hab alles behalten, nur … deine Stimme …'); await say('Orla', 'Ich weiß. Deswegen bin ich noch da.');
  }
  music(null); shake(1.5); AU.sfx('boom'); await say('Die Totenstille', 'N E I N .   N I E M A N D   H Ö R T   M E H R   I R G E N D W E N .   N I E   W I E D E R .'); await say(null, 'Die Welle kippt. Von unten werden die Trommeln leiser. Die Glöckchen. Der Chor. Einer nach dem anderen.');
  if (!S.mel.includes('gezeiten')) { await say('{P}', '… Lauft nicht weg. Hört zu. Wena. Der Kantor. Die Spieluhr. Mein eigenes Wiegenlied. Es war immer dasselbe Lied! Jeder hatte nur ein Stück davon!'); music('gezeiten'); await say(null, 'Links wie die Ebbe. Hoch wie der Atem. Rechts wie die Flut. Und links: wieder heim.'); await learn('gezeiten'); } S.har = 100;
  await say('Suri', 'Auf vier. Alle!'); await say('Basalt', 'EINS.'); await say('Orla', 'Zwei!'); await say('Kapitän Morrow', '… Drei.'); await say('{P}', 'VIER!');
  await battle(['totenstille'], { bg: 'storm', music: 'final' }); await ENDING();
}
async function ENDING() {
  music(null); await say(null, 'Die Welle hält inne. Tief in ihr, dort, wo sie am dunkelsten ist, sagt jemand sehr leise: »… oh.«'); music('gezeiten'); await say(null, 'Und dann singt sie mit.|Stille ist kein Feind. Sie ist die Pause zwischen zwei Tönen. Sie hatte nur vergessen, dass danach wieder einer kommt.');
  setf('end'); updateSat(); flash('#ffffff', 1.5); await say(null, 'Fünf Stimmen. Achthundert Trommeln. Ein ganzes Meer. Der Sturm fällt als warmer Regen auf die Welt.'); await say(null, 'In deinen Armen bewegt sich etwas. Es niest.'); AU.sfx('pips'); await say('Pips', 'Quiek.'); await say('{P}', '… PIPS! Du dummer, wunderbarer, nasser …!'); delete S.flags.pips_weg; await say('Suri', '*heult hemmungslos* ICH HAB RUSS IN BEIDEN AUGEN!');
  await say(null, 'Unter euch teilt sich das Meer. Ein Rücken taucht auf, größer als jede Insel. Ein Auge, so alt wie die Gezeiten, blickt euch an. BUMM. BUMM.'); await say('Orla', 'Seine Mama. Sie hat zwanzig Jahre vor dem Tor gewartet.'); await say(null, 'Pips sieht dich an. Er sieht den Wal an. Dann wieder dich.'); await say('{P}', 'Geh ruhig. Sie hat dich so lange gesucht.|Ich weiß, wie das ist.');
  await say(null, 'Pips springt. Er schwimmt einen Kreis, noch einen, und drückt seine Nase an das riesige Auge. Das Meer leuchtet bis zum Horizont.|Dann dreht er sich um, paddelt zurück, klettert dir auf die Schulter und isst den Fisch aus deiner Tasche.'); await say('{P}', 'Ich glaube … er pendelt.'); await say('Basalt', 'GUTE LÖSUNG.');
  await fade(1, 1200); await say(null, 'Später, am Strand von Thalis. Zum ersten Mal seit zwanzig Jahren ragen seine Türme bei Ebbe aus dem Wasser. Ein Mann und ein Mädchen sitzen nebeneinander und lassen die Füße in die Wellen hängen.'); await say('Kapitän Morrow', 'Ich habe allen so wehgetan. Wie macht man das wieder gut?'); await say('Orla', 'Vael sagt, man fängt mit Abwaschen an.'); await say('Kapitän Morrow', '… Orla? Musst du jetzt gehen? So sagt man doch. Wenn alles geklärt ist.');
  await say('Orla', 'Hab ich auch gedacht. Ich hab sogar schon ganz feierlich geleuchtet. Aber weißt du was? Es ruft gar niemand. Ich MUSS nicht gehen. Ich DARF nur.|Und ich hab {P} versprochen, dass ich noch mitfahre. Und dir, dass du heute mal warme Suppe isst.'); await say('Kapitän Morrow', '… Mit Karotten?'); await say('Orla', 'Vessi pickt sie eh raus.');
  S.ship.x = 14; S.ship.y = 30; S.party.forEach(m => { m.hp = stat(m, 'hp'); m.mp = stat(m, 'mp'); }); await sleep(600); S.clock = .6; await warp('hafen', { x: 17, y: 20, dir: 'd' }, true); music('fest3'); await fade(0, 1200);
  await say(null, 'Salzbrise, drei Tage später. Lampions, Trommeln, Glöckchen, Badewannen. Bäcker Bruno verkauft Brötchensuppe. Es ist sehr laut.'); await say('Ada', 'Das ist Maris. Maris, das ist mein Leuchtturm. Er ist jetzt auch deiner. Das Kind sowieso.'); await say('Maris', '*wischt sich die Augen* Es lacht immer noch schief.'); await say('Pips', '*trägt eine gestrickte Mütze. Er hasst sie. Er nimmt sie nie wieder ab.*');
  await say('Lio', 'Und? Was macht man so, wenn man die Welt gerettet hat?'); await say('{P}', 'Keine Ahnung. Weiterfahren, glaub ich.|Da draußen sind noch so viele weiße Stellen auf der Karte.'); await say('Musikant Edo', 'Darf ich? Eins, zwei, drei, vier … und ENDE! Sprich mich an, wenn du den Abspann sehen willst! Und danach fängt das Meer ja immer wieder von vorn an.');
  obj('Fertig! Sprich mit Edo für den Abspann. Oder entdecke, was das Meer noch versteckt.', null); setf('edo'); checkTrophies(); await say(null, 'Speichern?', true); if (await ask(['Speichern', 'Später']) === 0) await saveMenu();
}
