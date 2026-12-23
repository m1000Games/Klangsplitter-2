// ===== Chapter 2: Flautenfels – Insel ohne Atem =====
const LF = { m: { hair: '#9aa4b0', shirt: '#6a7a8a', pants: '#3a4450', beard: '#c8d0d8', hat: '#4a5a6a' }, w: { hair: '#5a4a3a', shirt: '#8a9aa8', pants: '#4a5560', style: 'long', robe: '#5a6a7a' }, k: { hair: '#c8b080', shirt: '#7aa0b0', pants: '#4a5560', style: 'spiky' }, g: { hair: '#e8eef4', shirt: '#a8bccc', pants: '#8a9cac', style: 'long', robe: '#b8ccdc', skin: '#dce8f0' } };
M.flauten_dorf = {
  name: 'Windstill', theme: 'moor', music: 'flauten', region: 2,
  build() {
    const g = grid(40, 26, '~'); blob(g, 21, 13, 19, 12, 77, '.', 's', 2); scatter(g, 't', 60, 8); scatter(g, 'T', 26, 9); scatter(g, 'f', 20, 10); rect(g, 8, 6, 24, 15, '.'); scatter(g, 'f', 24, 11);
    rect(g, 1, 13, 5, 2, 'b'); rect(g, 6, 13, 33, 2, ':'); rect(g, 19, 6, 2, 13, ':'); rect(g, 37, 11, 3, 6, 't'); rect(g, 34, 13, 6, 2, ':');
    house(g, 9, 6, 6, '2'); rect(g, 12, 10, 1, 3, ':'); house(g, 24, 6, 6, '3'); rect(g, 27, 10, 1, 3, ':'); house(g, 9, 16, 5, 'h'); house(g, 25, 16, 6, '4'); rect(g, 28, 20, 1, 1, ':'); rect(g, 22, 15, 1, 6, ':'); rect(g, 22, 20, 8, 1, ':');
    puts(g, { 1: [[39, 13], [39, 14]], B: [3, 15], F: [5, 12], S: [17, 11], H: [18, 15], A: [21, 11], C: [14, 13], D: [31, 12], E: [16, 18], G: [32, 15], K: [23, 18], P: [35, 12], L: [17, 6], O: [10, 20] }); return out(g);
  },
  links: { 1: { to: 'moor1', id: '1', look: ':', lock: () => flag('f_in2') ? null : 'Dichter Nebel. Ohne Rat finde ich da nie durch. Ich frage besser im Dorf nach.' }, 2: { to: 'flauten_gast', id: '1', look: 'd' }, 3: { to: 'flauten_laden', id: '1', look: 'd' }, 4: { to: 'flauten_arzt', id: '1', look: 'd' } },
  onEnter: async () => { if (!flag('f_in')) { setf('f_in'); await sleep(300); await say(null, 'Kein Blatt bewegt sich. Die Windmühlen von Windstill stehen. Die Menschen sprechen leise und machen nach jedem dritten Wort eine Pause.'); await say('Suri', 'Hier ist es so still, ich hör meine Socken.'); obj('Finde jemanden in Windstill, der sich im Nebel auskennt.', null); } },
  ents: {
    B: BOAT({ under: '~' }), F: FS('moor'), S: SV,
    H: { t: 'sign', text: 'WINDSTILL. Hier weht immer eine frische Brise!|(Jemand hat »immer« durchgestrichen.)' },
    A: N('Müllerin Alma', LF.w, async () => {
      if (flag('end')) return 'Meine Mühle dreht sich so schnell, das Mehl ist fertig, bevor das Korn drin ist!';
      if (flag('v2')) return 'Der Wind ist zurück! Und das Licht im alten Turm brennt jede Nacht. Ich winke immer hinüber.';
      if (!flag('f_in2')) {
        await say('Müllerin Alma', 'Der Atem … ist weg. Die zweite Stimme … des Meeres. Ohne sie … kein Wind. Und wir … werden so müde.'); await say('{P}', 'Wo finde ich sie?');
        await say('Müllerin Alma', 'Im Nebel … fährt nachts … ein Schiff. Die Elegie. Seit zwanzig Jahren … tot. Nur das Licht … vom alten Leuchtturm … kann sie zeigen.|Aber der Turm … steht hinter dem Irrmoor. Da verläuft sich … jeder.'); await say('Müllerin Alma', 'Außer … man folgt … dem Mädchen. Dem mit dem … roten Schal.');
        await say('Suri', 'Was für ein Mädchen?'); await say('Müllerin Alma', 'Das ist … es ja. Hier wohnt … kein Mädchen.'); setf('f_in2'); obj('Durchquere das Irrmoor im Osten. Folge dem Mädchen mit dem roten Schal.');
      } else return 'Folge dem Mädchen … dorthin, wo sie steht. Nicht dem … was glitzert.';
    }),
    C: N('Alter Henk', LF.m, () => flag('v2') ? 'Ah. *tiefer Atemzug* Aaaah. Entschuldigung, ich mach das jetzt den ganzen Tag.' : 'Ich wollte … einen Witz erzählen. Aber die Pointe … ist zu weit weg.', { wander: 1 }),
    D: N('Kind Mio', LF.k, () => flag('v2') ? 'Mein Drachen fliegt! ER FLIEGT! Er ist weg! Egal!' : 'Mein Drachen liegt nur rum. Papa sagt … er schläft.', { wander: 1 }),
    E: CH('f1', 'gtrank', 2), G: DG('f2', { bottle: 10 }), O: DG('f4', { item: 'aether', n: 3 }), L: CH('f3', 'bombe', 3),
    K: N('Wetterfrau Isa', LF.w, () => 'Wind, Regen, Sonne: alles Fehlanzeige. Gegen Nebelwölfe hilft übrigens Glut. Und Irrlichter mögen es gar nicht kalt.'), P: { t: 'sign', text: '← Windstill · Irrmoor → |Darunter eingeritzt: »Glitzern lügt.«' },
  },
};
M.flauten_gast = {
  name: 'Gasthaus »Zum langen Atem«', theme: 'interior', music: 'flauten', region: 2, noBanner: true, grid: ['############', '#uu__qq__yy#', '#__________#', '#__A_____yy#', '#nnnn______#', '#nnnn____B_#', '#_C________#', '#####1######'], links: { 1: { to: 'flauten_dorf', id: '2', look: 'n' } },
  ents: { A: N('Wirt Osk', LF.m, () => inn(35, 'Wirt Osk')), B: CH('fg1', 'feder', 1), C: N('Reisender Tom', LF.k, () => 'In alten Wracks gibt es Truhen mit Zähnen. Ich hab jetzt neun Finger. Zählen kann ich trotzdem noch bis zehn. Aus Trotz.') },
};
M.flauten_laden = {
  name: 'Krämerei Windbeutel', theme: 'interior', music: 'flauten', region: 2, noBanner: true, grid: ['############', '#uuu____uuu#', '#_A_____B__#', '#qqq____qqq#', '#__________#', '#__________#', '#####1######'], links: { 1: { to: 'flauten_dorf', id: '3', look: 'n' } },
  ents: { A: N('Krämerin Wibke', LF.w, async () => { await say('Krämerin Wibke', 'Willkommen im Windbeutel. Ja, wir verkaufen auch Windbeutel. Nein, sie sind aus.'); await shop(['trank', 'gtrank', 'aether', 'feder', 'bombe', 'gbombe', 'stimm'], 'Wibke'); }), B: N('Schmied Arne', LF.m, async () => { await say('Schmied Arne', 'Nebelstahl. Man sieht ihn kaum. Man spürt ihn sofort.'); await smith(3); }) },
};
M.flauten_arzt = {
  name: 'Praxis Doktor Flora', theme: 'interior', music: 'flauten', region: 2, noBanner: true, grid: ['############', '#uu______yy#', '#__________#', '#___A____yy#', '#__________#', '#nn______B_#', '#####1######'], links: { 1: { to: 'flauten_dorf', id: '4', look: 'n' } },
  ents: {
    A: N('Doktor Flora', CREW[3].look, async () => {
      if (has('medizin') && flag('q_flora')) { take('medizin'); await say('Doktor Flora', 'Blaumoos! Frisch! Weißt du, wie viele Lungen das rettet? Alle hier. Vierunddreißig Paar.|… So. Alle versorgt. Und jetzt hab ich gepackt. Du fährst ein Schiff ohne Ärztin. Das kann ich als Ärztin nicht verantworten.'); await recruit('flora'); return; }
      if (!flag('q_flora')) { setf('q_flora'); toast('Nebenaufgabe: Blaues Moos'); } healAll(); AU.sfx('heal'); return 'Hier, einmal durchgecheckt, kostet nichts. Aber mir geht das Blaumoos aus! Es wächst nur ganz hinten im Moor, beim alten Leuchtturm. Bringst du mir etwas mit?';
    }, { cond: () => !crew('flora') }), B: CH('fa1', 'aether', 2),
  },
};
// ---- fog maze: follow the ghost girl ----
const fogNew = () => { S.fogd = 'urd'[Math.random() * 3 | 0]; };
async function fogStep(dir) {
  if (dir === S.fogd) { S.fog = (S.fog || 0) + 1; AU.sfx('mel' + 'dlru'.indexOf(dir)); } else { S.fog = 0; AU.sfx('miss'); toast('Der Nebel dreht sich. Alles auf Anfang …'); }
  if (S.fog >= 4) { S.fog = 0; setf('fogok'); await warp('moor2', { x: 2, y: 14, dir: 'r' }); return; }
  fogNew(); await warp('moor1', { u: { x: 12, y: 17, dir: 'u' }, d: { x: 12, y: 2, dir: 'd' }, r: { x: 2, y: 9, dir: 'r' } }[dir]); if (S.fog) toast(['', 'Ihr Schal weht zwischen den Bäumen …', 'Du hörst ein leises Kinderlachen.', 'Gleich! Dort vorn wird es heller.'][S.fog]);
}
M.moor1 = {
  name: 'Irrmoor', theme: 'moor', music: 'flauten', region: 2, fog: .2, enc: { area: 'moor', gap: 22 },
  build() {
    const g = grid(25, 20, '.'); scatter(g, 't', 100, 61); scatter(g, 'T', 40, 62); scatter(g, ',', 110, 63); frameG(g, 't', 1); rect(g, 11, 0, 3, 20, ':'); rect(g, 0, 8, 25, 3, ':'); rect(g, 7, 5, 11, 9, '.'); scatter(g, ',', 40, 64); rect(g, 3, 13, 4, 3, '~');
    rect(g, 12, 1, 1, 18, ':'); rect(g, 1, 9, 23, 1, ':'); puts(g, { 1: [[0, 8], [0, 9], [0, 10]], U: [[11, 0], [12, 0], [13, 0]], D: [[11, 19], [12, 19], [13, 19]], R: [[24, 8], [24, 9], [24, 10]], X: [14, 2], Y: [14, 17], Z: [22, 7], G: [9, 7], S: [5, 7] }); return out(g);
  },
  links: { 1: { to: 'flauten_dorf', id: '1', look: ':' } },
  onEnter: async () => { if (!S.fogd) fogNew(); if (!flag('fogtip')) { setf('fogtip'); await say(null, 'Der Nebel schluckt den Weg. Zwischen den Bäumen steht für einen Moment ein Mädchen mit rotem Schal. Dann ist es weiter weg.|(Folge ihr viermal durch den richtigen Ausgang. Nach Westen geht es zurück ins Dorf.)'); } },
  ents: {
    ...Object.fromEntries(['u', 'd', 'r'].map(d => [d.toUpperCase(), { t: 'trig', run: () => fogStep(d) }])),
    ...Object.fromEntries([['X', 'u'], ['Y', 'd'], ['Z', 'r']].map(([k, d]) => [k, N('Mädchen?', Object.assign({}, HEROES.orla.look, { belt: '#d02a3a', shirt: '#d02a3a' }), () => '…*sie lächelt, zeigt auf den Ausgang neben sich und wird durchsichtig*', { ghost: 1, noFace: 1, cond: () => S.fogd === d && !flag('orla') })])),
    G: { t: 'sign', text: () => 0 }, S: SV,
  },
};
M.moor1.ents.G.text = 'Der Wegweiser zeigt in alle Richtungen gleichzeitig. Darunter: »Glitzern lügt. Der Schal nicht.«';
M.moor2 = {
  name: 'Klippen von Flautenfels', theme: 'moor', music: 'flauten', region: 2, enc: { area: 'moor', gap: 18 },
  build() {
    const g = grid(38, 30, '.'); frameG(g, 't', 1); rect(g, 30, 0, 8, 30, '~'); rect(g, 28, 0, 2, 30, 's'); scatter(g, 't', 180, 31); scatter(g, 'T', 60, 32); scatter(g, ',', 160, 33); rect(g, 6, 18, 9, 6, '~');
    carve(g, [[1, 14], [8, 13], [15, 8], [24, 7]], ':', 2, 21); carve(g, [[15, 8], [18, 17], [24, 24]], '.', 2, 22); carve(g, [[8, 13], [4, 6]], '.', 2, 23); carve(g, [[18, 17], [17, 26], [4, 27]], '.', 2, 24);
    rect(g, 21, 2, 6, 5, '#'); rect(g, 22, 7, 5, 3, ':'); rect(g, 3, 4, 5, 4, '.'); rect(g, 22, 21, 5, 6, '.'); rect(g, 2, 25, 5, 3, '.'); rect(g, 10, 12, 4, 5, '.');
    puts(g, { 1: [[0, 14], [0, 15]], 2: [24, 6], S: [22, 9], C: [4, 5], M: [25, 25], D: [23, 22], E: [3, 26], G: [11, 14], K: [12, 15], F: [30, 12], H: [26, 9] }); rect(g, 26, 11, 4, 2, 's'); rect(g, 26, 9, 1, 4, 's'); put(g, 26, 9, 's'); put(g, 25, 9, 'H'); return out(g);
  },
  links: { 1: { to: 'moor1', id: '1', look: ':', step: 'l' }, 2: { to: 'turmf1', id: '1', look: 'd' } },
  onEnter: async () => { if (!flag('f_turm')) { setf('f_turm'); await say(null, 'Der Nebel reißt auf. Auf der Klippe steht ein Leuchtturm, schief und dunkel. Hinter einem Fenster weht etwas Rotes.'); await say('Pips', '*ganz leises Quieken. Als hätte er jemanden erkannt.*'); obj('Betritt den alten Leuchtturm auf der Klippe.'); } },
  ents: {
    S: SV, C: CC('m1', 'sanduhr'), D: CH('m2', 'gtrank', 2), E: CH('m3', 'gold', 320), K: DG('m4', { item: 'gbombe', n: 2 }), F: FS('moor'), H: { t: 'sign', text: 'Leuchtturm Flautenfels. Zuletzt gewartet: vor 20 Jahren.|Darunter mit Kreide: »Orla war hier.«' }, G: { t: 'fish', under: '.', cond: () => false },
    M: { t: 'item', spr: 'page', cond: () => !has('medizin') && !crew('flora') && !flag('moos'), use: async () => { setf('moos'); setf('q_flora'); await say(null, 'An einem Stein leuchtet blaues Moos. Es riecht nach Pfefferminz und nasser Socke.'); await give('medizin'); } },
  },
};
// ---- lighthouse: lamp puzzle ----
const LAMP = [[0, 1], [0, 1, 2], [1, 2, 3], [2, 3]]; const lampOn = i => !!((S.lamp === undefined ? 9 : S.lamp) >> i & 1);
M.turmf1 = {
  name: 'Leuchtturm Flautenfels', theme: 'tower', music: 'geister', region: 2, enc: { area: 'moor', all: 1, gap: 40 },
  build() { const g = grid(20, 18, '#'); rect(g, 2, 2, 16, 13, 'c'); rect(g, 9, 15, 2, 3, 'c'); rect(g, 2, 6, 16, 1, '#'); rect(g, 9, 6, 2, 1, 'G'); puts(g, { 1: [[9, 17], [10, 17]], 2: [[9, 1], [10, 1]], S: [4, 13], A: [4, 9], B: [7, 9], C: [12, 9], D: [15, 9], a: [], H: [6, 13], E: [3, 4], W: [4, 7], X: [7, 7], Y: [12, 7], Z: [15, 7], P: [16, 4] }); rect(g, 9, 2, 2, 3, 'c'); return out(g); },
  links: { 1: { to: 'moor2', id: '2', look: 'c' }, 2: { to: 'turmf2', id: '1', look: 'j' } },
  ents: {
    G: { t: 'gate', cond: () => !flag('lamps') }, S: SV, H: { t: 'sign', text: '»Vier Spiegel, vier Lichter. Wer an einem dreht, dreht am Nachbarn mit. Erst wenn alle leuchten, geht es hinauf.«' }, E: CH('tf1', 'gaether', 1), P: CH('tf2', 'stimm', 2),
    ...Object.fromEntries(['A', 'B', 'C', 'D'].map((k, i) => [k, { t: 'lever', state: () => lampOn(i), use: async () => { if (flag('lamps')) return; if (S.lamp === undefined) S.lamp = 9; LAMP[i].forEach(j => S.lamp ^= 1 << j); AU.sfx('note' + i); if (S.lamp === 15) { setf('lamps'); await sleep(300); AU.sfx('gate'); shake(.4); await say(null, 'Alle vier Lichter brennen! Das Gitter zur Treppe öffnet sich.'); } } }])),
    ...Object.fromEntries(['W', 'X', 'Y', 'Z'].map((k, i) => [k, { t: 'item', spr: 'fire', cond: () => lampOn(i) || flag('lamps'), use: async () => { } }])),
  },
};
M.turmf2 = {
  name: 'Laternenraum', theme: 'tower', music: 'geister', region: 2, noBanner: true,
  build() { const g = grid(16, 14, '#'); rect(g, 2, 2, 12, 9, 'c'); rect(g, 7, 11, 2, 3, 'c'); puts(g, { 1: [[7, 13], [8, 13]], O: [8, 5], L: [7, 3], q: [[3, 3], [4, 3]], y: [12, 3], Q: [[7, 9], [8, 9]], C: [12, 9], P: [3, 8] }); for (let x = 2; x < 14; x++) if (x !== 7 && x !== 8) put(g, x, 9, x === 12 ? 'C' : 'c'); return out(g); },
  links: { 1: { to: 'turmf1', id: '2', look: 'j' } },
  ents: {
    O: N('Orla', HEROES.orla.look, () => '…', { cond: () => !flag('orla'), ghost: 1 }), L: { t: 'item', spr: 'fire', use: async () => say(null, flag('geist') ? 'Das große Licht wandert über das Meer. Weit draußen antwortet ein Schatten.' : 'Die große Laterne. Kalt.') }, C: CH('tl1', 'gtrank', 3),
    P: { t: 'item', spr: 'page', use: async () => say(null, 'Kinderzeichnungen. Ein Haus. Ein Otter. Ein Mann mit einer großen Mütze. Und immer wieder: ein Tor.') },
    Q: { t: 'trig', cond: () => !flag('orla'), run: async () => {
      music('lullaby'); await say('Mädchen?', 'Du kannst mich sehen?! Du kannst mich WIRKLICH sehen? Nicht so »Huch, ein Windhauch«?'); await say('{P}', 'Du bist … durchsichtig.'); await say('Orla', 'Unhöflich! Aber ja. Ich bin Orla. Glaub ich. Ich passe auf das Licht auf. Ich weiß nur nicht mehr, für wen.');
      await say('Pips', 'QUIEK!'); await say('Orla', 'Oh! Ein Otter! Ich hatte mal … nein. Hatte ich? *Pips drückt seinen Kopf an ihre Hand. Sie geht nicht hindurch.*'); await say('Suri', 'Er kann dich anfassen. Also bist du schon mal kein Quatsch.');
      await say('Orla', 'Ihr sucht die Elegie, ja? Das Schiff, das weint. Ich kann es euch zeigen. Aber dafür will ich mit. Ich war seit … ewig nicht mehr draußen.'); await say('{P}', 'Dann komm mit, Orla.'); await say('Orla', 'Einfach so?'); await say('{P}', 'Einfach so.'); setf('orla'); join('orla'); await give('schal'); AU.sfx('lvl');
      await say(null, 'Orla schließt sich dem Team an!|(Sie heilt und beherrscht Wasser und Sturm. Gegen Gespenster ist sie Spezialistin.)'); flash('#ffe9a8', 1); AU.sfx('chest'); setf('geist'); await say(null, 'Sie legt die Hand auf die Laterne. Zum ersten Mal seit zwanzig Jahren flammt das Licht von Flautenfels auf.|Weit draußen, nordwestlich der Insel, schält sich ein zerfetztes Segel aus dem Dunst: die Elegie!');
      obj('Segle zur Elegie. Sie treibt westlich von Flautenfels.', 'geist'); await say('Orla', 'Ich kenne eine Abkürzung zum Hafen. Man muss nur durch zwei Wände. Ach so. Ihr könnt das nicht … Dann nehmen wir die Treppe.'); await fade(1, 500); await warp('flauten_dorf', { x: 8, y: 13, dir: 'l' }, true); fade(0, 500);
    } },
  },
};
// ---- ghost ship ----
M.geist1 = {
  name: 'Die Elegie', theme: 'ship', music: 'geister', region: 2, sky: false, enc: { area: 'geist', all: 1, gap: 30 },
  build() { const g = grid(38, 15, '~'); rect(g, 5, 3, 28, 9, '+'); rect(g, 33, 4, 2, 7, '+'); rect(g, 5, 2, 28, 1, 'x'); rect(g, 5, 12, 28, 1, 'x'); rect(g, 2, 6, 3, 1, 'b'); rect(g, 26, 3, 5, 5, '#'); put(g, 28, 7, '2'); rect(g, 9, 3, 3, 1, ')'); rect(g, 15, 10, 4, 2, ')'); rect(g, 20, 3, 2, 3, ')'); puts(g, { B: [2, 7], S: [7, 4], C: [22, 11], D: [33, 5], H: [13, 5], E: [10, 10], F: [24, 4], i: [[14, 6], [23, 7]] }); return out(g); },
  links: { 2: { to: 'geist2', id: '1', look: 'd' } },
  onEnter: async () => { if (!flag('g_in')) { setf('g_in'); await say(null, 'Die Planken seufzen. Von irgendwo unten singt ein Chor, immer wieder denselben halben Vers.'); await say('Orla', 'Er findet das Ende nicht. Seit zwanzig Jahren. Stell dir vor, du hättest zwanzig Jahre lang einen Ohrwurm und wüsstest den Refrain nicht mehr.'); obj('Finde die Quelle des Gesangs unter Deck der Elegie.'); } },
  ents: {
    B: BOAT({ under: '~' }), S: SV, C: CH('gs1', 'gtrank', 2), D: { t: 'chest', id: 'gs2', item: 'gold', n: 1, spr: 0 }, F: CH('gs3', 'aether', 3), E: DG('gs4', { item: 'gold', n: 400 }),
    H: { t: 'npc', name: 'Geistermatrose', look: LF.g, ghost: 1, wander: 1, talk: () => say('Geistermatrose', flag('v2') ? 'Der letzte Ton war ein G. Ein G! Ich hab immer gesagt, es ist ein G!' : 'Buuuh! … Entschuldigung, reine Gewohnheit. Vorsicht bei Truhen. Eine von uns ist hungrig.') },
  },
};
const mimic = (id, item, n) => ({ t: 'item', spr: 'chest', cond: () => !flag('c_' + id), use: async () => { await say(null, 'Die Truhe klappt auf. Sie hat ZÄHNE!'); const ok = await battle(['kistenmaul'], { noFlee: true }); if (ok) { setf('c_' + id); S.st.chest++; await give(item, n); } } });
M.geist1.ents.D = mimic('gs2', 'gtrank', 3);
M.geist2 = {
  name: 'Bauch der Elegie', theme: 'ship', music: 'geister', region: 2, enc: { area: 'geist', all: 1, gap: 28 }, tide0: true,
  build() {
    const g = grid(36, 26, '#'); rooms(g, [[2, 2, 9, 6], [15, 2, 8, 6], [27, 2, 7, 7], [2, 12, 9, 6], [15, 11, 8, 7], [27, 13, 7, 6], [14, 21, 10, 4]], '+');
    rect(g, 11, 4, 4, 2, 'e'); rect(g, 23, 4, 4, 2, 'l'); rect(g, 5, 8, 2, 4, '+'); rect(g, 11, 14, 4, 2, 'l'); rect(g, 29, 9, 2, 4, 'e'); rect(g, 23, 15, 4, 2, 'e'); rect(g, 18, 18, 2, 3, 'l'); rect(g, 17, 13, 3, 2, ')');
    puts(g, { 1: [[4, 1], [5, 1]], 2: [[18, 25], [19, 25]], A: [9, 3], B: [9, 16], C: [16, 7], D: [32, 3], E: [28, 18], F: [21, 11], S: [3, 13], G: [3, 17], H: [32, 14], I: [21, 3], J: [32, 7], K: [15, 23], L: [22, 17], N: [28, 3] }); return out(g);
  },
  links: { 1: { to: 'geist1', id: '2', look: 'j' }, 2: { to: 'geist3', id: '1', look: '+' } },
  ents: {
    A: TD, B: TD, C: TD, F: TD, N: TD, E: TD, D: CC('gb1', 'ankerkreuz'), S: SV, G: mimic('gb2', 'elixier', 1), H: CH('gb3', 'feder', 2), I: CH('gb4', 'gaether', 1), J: CH('gb5', 'gbombe', 2), K: CH('gb6', 'gtrank', 2),
    L: { t: 'item', spr: 'page', use: async () => say(null, 'Passagierliste der Elegie. »Letzte Fahrt von Thalis. Chorprobe an Deck, 18 Uhr.«|Ganz unten in Kinderschrift: »Orla M. darf NICHT mit. Papa sagt, das Tor hält.«') },
  },
};
M.geist3 = {
  name: 'Chorraum', theme: 'ship', music: 'geister', region: 2,
  build() { const g = grid(22, 17, '#'); rect(g, 2, 2, 18, 12, '+'); rect(g, 10, 14, 2, 3, '+'); puts(g, { 1: [[10, 16], [11, 16]], K: [10, 4], q: [[5, 5], [6, 5], [15, 5], [16, 5], [5, 7], [6, 7], [15, 7], [16, 7]], S: [4, 12], C: [17, 12] }); for (let x = 2; x < 20; x++) put(g, x, 9, 'Q'); return out(g); },
  links: { 1: { to: 'geist2', id: '2', look: '+' } },
  ents: {
    K: { t: 'npc', name: 'Der ertrunkene Kantor', look: { skin: '#bcd4e0', hair: '#e8f0f8', shirt: '#2a3a52', pants: '#1a2438', style: 'long', robe: '#2a3a52' }, ghost: 1, cond: () => !flag('v2'), talk: () => { } }, S: SV, C: CH('gc1', 'gtrank', 2),
    Q: { t: 'trig', cond: () => !flag('v2'), run: async () => {
      music(null); await say('Der ertrunkene Kantor', 'Und … NOCH EINMAL VON VORN! Der Alt ist zu tief! Drei Faden zu tief!'); await say('Orla', 'Herr Kantor? Ich glaub, die Probe ist vorbei.'); await say('Der ertrunkene Kantor', 'Vorbei?! Wir haben den SCHLUSS nicht! Ohne Schluss darf niemand gehen! NIEMAND!');
      await battle(['kantor']); await say('Der ertrunkene Kantor', '… Meine Stimme. Ich habe keine Luft mehr. Natürlich nicht. Ich bin ertrunken, oder?'); await say('Orla', 'Ja. Das bin ich wohl auch.'); await say(null, 'Es ist das erste Mal, dass sie es ausspricht. Pips rollt sich um ihre Füße.');
      await say('Orla', 'Aber den Schluss kenn ich. Meine Mama hat ihn mir vorgesungen. Er geht so.'); music('gezeiten'); await sleep(2600); await say(null, 'Vier Töne. Der Chor stimmt ein, einer nach dem anderen, und jeder, der mitsingt, wird ein bisschen heller. Dann ist es still. Eine gute Stille.');
      await voice(2, 'Atem', 'Ein Windstoß fährt durch das Schiff. Er riecht nach Regen, Mehl und Aufbruch.'); await learn('boe'); await say('Der ertrunkene Kantor', 'Danke, kleine Morrow. Nehmt unser Segel. Wir … brauchen es nicht mehr.'); await give('nebeltuch');
      await say('{P}', 'Kleine … MORROW?!'); await say('Orla', 'Orla Morrow. O. M. Wie auf dem Schal. Kennt ihr jemanden, der so heißt?'); await say('Suri', '*sieht {P} an* … Das sagen wir ihr später. Oder? Wann ist später?'); await say('{P}', 'Orla. Es gibt da einen Kapitän …');
      await say('Orla', '… Er hat eine große Mütze, oder? Auf meinen Bildern hat er immer eine große Mütze.|Wenn er das Meer still macht … dann ist er sehr, sehr traurig. Wir müssen ihn finden.'); setf('orla2'); obj('Bring das Nebeltuch zu Schiffsbauerin Hedda in Salzbrise.', 'salz'); await fade(1, 500); await warp('geist1', { x: 6, y: 6, dir: 'l' }, true); fade(0, 500);
    } },
  },
};

// ===== Basar atoll =====
const LZ = { a: { skin: '#b87a50', hair: '#2a1a18', shirt: '#c83a6a', pants: '#e8b83a', hat: '#e8b83a' }, b: { skin: '#a86a44', hair: '#1a1210', shirt: '#3a8ac0', pants: '#e8e0d0', style: 'long', robe: '#2a6aa0' }, c: { hair: '#6a2a7a', shirt: '#4a2a6a', pants: '#2a1a3a', style: 'long', robe: '#5a2a7a', belt: '#e8c040' }, d: { skin: '#c88a60', hair: '#3a2a1a', shirt: '#4aa080', pants: '#6a4a2a', beard: '#3a2a1a', hat: '#d04040' }, o: { skin: '#c05a8a', hair: '#c05a8a', shirt: '#8a2a5a', pants: '#8a2a5a', style: 'bald', hat: '#1a1a2a' } };
M.basar = {
  name: 'Basar-Atoll', theme: 'desert', music: 'basar',
  build() {
    const g = grid(44, 25, '~'); blob(g, 23, 12, 21, 12, 12, 's', 's', 1); rect(g, 7, 5, 31, 15, 's'); rect(g, 1, 12, 8, 1, 'b'); rect(g, 6, 11, 33, 3, 'c'); rect(g, 21, 5, 3, 15, 'c'); scatter(g, 'z', 9, 5, 's');
    house(g, 9, 5, 5, '2'); put(g, 11, 9, 'c'); put(g, 11, 10, 'c'); house(g, 32, 5, 5, '3'); put(g, 34, 9, 'c'); put(g, 34, 10, 'c'); rect(g, 16, 5, 4, 1, 'u'); rect(g, 16, 7, 4, 1, 'q'); rect(g, 26, 5, 4, 1, 'u'); rect(g, 26, 7, 4, 1, 'q'); rect(g, 9, 16, 7, 4, 'x'); rect(g, 10, 17, 5, 2, 's'); rect(g, 30, 16, 6, 1, 'q'); rect(g, 26, 9, 2, 1, ')'); rect(g, 16, 15, 1, 1, ')');
    puts(g, { B: [2, 13], F: [6, 14], S: [20, 9], A: [17, 6], C: [28, 6], D: [18, 16], E: [32, 15], G: [25, 15], H: [12, 15], I: [37, 13], J: [24, 10], K: [8, 11], L: [35, 18], N: [27, 18], O: [19, 18], P: [38, 10], Q: [9, 21], R: [30, 21], T: [16, 10], U: [21, 20], V: [13, 17] }); rect(g, 26, 17, 8, 5, 's'); rect(g, 8, 20, 14, 2, 's'); puts(g, { L: [35, 18], N: [27, 18], Q: [9, 21], R: [30, 21], U: [21, 20] }); return out(g);
  },
  links: { 2: { to: 'basar_gast', id: '1', look: 'd' }, 3: { to: 'basar_zelt', id: '1', look: 'd' } },
  onEnter: async () => { if (!flag('ba_in')) { setf('ba_in'); await say(null, 'Bunte Tücher, Gewürzberge, Feilschen in elf Sprachen. Das Basar-Atoll gehört keiner Stimme des Meeres. Es ist einfach von selbst laut.'); await say('Suri', 'Ich brauche ALLES davon.'); } },
  ents: {
    B: BOAT({ under: '~' }), F: FS('basar'), S: SV,
    A: N('Händlerin Yasmin', LZ.b, async () => { await say('Händlerin Yasmin', 'Tränke! Äther! Garantiert höchstens einmal gebraucht!'); await shop(['gtrank', 'mtrank', 'aether', 'gaether', 'feder', 'bombe', 'gbombe', 'stimm'], 'Yasmin'); }),
    C: N('Waffenhändler Rashid', LZ.d, async () => { await say('Waffenhändler Rashid', 'Du kommst mit einem Bootshaken und gehst mit einer Legende. Oder zumindest mit einem besseren Bootshaken.'); await smith(flag('v3') ? 5 : 4); }),
    D: N('Fiete Fidel', CREW[2].look, async () => {
      if (!flag('q_fiete')) { setf('q_fiete'); await say('Fiete Fidel', 'Drei Saiten hab ich noch. Die vierte ist mit einer Tänzerin durchgebrannt.|Spiel mit mir! Du den Takt, ich den Rest. Wenn die Leute klatschen, weiß ich wieder, warum ich das mache.'); toast('Nebenaufgabe: Die gerissene Saite'); }
      await say('Fiete Fidel', 'Bereit für ein Ständchen?', true); if (await ask(['Auf geht\'s!', 'Später']) !== 0) return; const r = await rhythm('basar', { gap: 3, bars: 13 }), p = Math.round(r.score * 100); checkTrophies();
      if (p < 60) return `${p} Prozent. Ein Herr hat gehustet. Im falschen Takt. Nochmal?`; await say('Fiete Fidel', `${p} Prozent! Sie klatschen! Einer hat sogar was in den Hut geworfen! … Eine Krabbe. Aber IMMERHIN!|Weißt du was? Eine Geige gehört aufs Meer.`); await recruit('fiete');
    }, { cond: () => !crew('fiete') }),
    E: N('Achtarm-Otto', LZ.o, async () => {
      const lv = S.shell || 0; await say('Achtarm-Otto', 'Drei Muscheln, eine Perle! Wo ist sie, wo ist sie?', true); const c = await ask(['Stufe 1 (30 Gold)', 'Stufe 2 (80 Gold)', 'Stufe 3 (150 Gold)', 'Nein danke']); if (c > 2 || c < 0) return; const cost = [30, 80, 150][c]; if (S.gold < cost) return 'Ohne Gold keine Muscheln, Schätzchen.'; S.gold -= cost;
      const ok = await shellGame(c + 1); if (!ok) return 'Hihihi! Knapp daneben ist auch daneben!'; S.shell = Math.max(lv, c + 1); await give('gold', cost * 2 + 20);
      if (c === 2 && flag('q_nino') && !flag('hut')) { setf('hut'); return 'Grrr. Na gut. Und diesen Hut hier. Der war mir eh zu klein. Auf allen acht Armen.'; } return ['Anfängerglück!', 'Hmpf. Gute Augen.', 'Du machst mich arm! Also, ärmer an Muscheln!'][c];
    }),
    G: N('Händler Nino', CREW[6].look, async () => { if (flag('hut')) { await say('Händler Nino', 'Mein HUT! Mein Glückshut! Also, mit dem hab ich alles verloren, aber ich sah dabei FANTASTISCH aus!|Ich schulde dir was. Einen Laden zum Beispiel. Ich bring ihn gleich mit an Bord.'); await recruit('nino'); return; } if (!flag('q_nino')) { setf('q_nino'); toast('Nebenaufgabe: Ninos letzter Hut'); } return 'Mein Schiff, meine Waren, mein linker Schuh. Alles beim Muschelspiel verspielt. Aber den Hut … den Hut verzeih ich mir nie. Wenn du Otto auf Stufe 3 schlägst, rückt er ihn vielleicht raus.'; }, { cond: () => !crew('nino') }),
    H: N('Rennleiter Klaas', LZ.a, async () => {
      await say('Rennleiter Klaas', 'Krabbenrennen! Einsatz 50 Gold, der Sieger zahlt das Vierfache! Auf wen setzt du?', true); const c = await ask([...CRABS, 'Lieber zuschauen']); if (c < 0 || c > 3) return; if (S.gold < 50) return 'Fünfzig Gold, Kapitän. Krabben arbeiten nicht umsonst.'; S.gold -= 50; const w = await crabRace(c); if (w !== c) return `${CRABS[w]} hat gewonnen! ${CRABS[c]} sagt, die Sonne hat geblendet.`; S.st.race++; await give('gold', 200); checkTrophies(); if (S.st.race === 3) { await say('Rennleiter Klaas', 'Drei Siege! Du bist jetzt Ehrenkrabbe. Hier, deine Schärpe. Also, eine Kette.'); await giveCharm('federkette'); await give('gbombe', 2); } return `${CRABS[c]} gewinnt! Was für Scheren!`;
    }),
    I: N('Schrottfee Mimi', LZ.c, async () => { if (flag('q_nina') && !has('zahnrad') && !flag('q_nina_done')) { await say('Schrottfee Mimi', 'Kleines Zahnrad? Hab ich. Echte Klirrer Arbeit. 200 Gold. Für dich: 200 Gold.', true); if (await ask(['Kaufen (200)', 'Nein']) === 0) { if (S.gold < 200) return 'Gold wächst nicht an Kakteen. Hab nachgeschaut.'; S.gold -= 200; await give('zahnrad'); } return; } return 'Ich verkaufe alles, was andere verlieren. Knöpfe, Schrauben, Zahnräder, die Hoffnung. Hoffnung ist heute im Angebot.'; }),
    J: N('Verliebter Joost', LF.k, async () => { if (flag('q_brief_done')) return 'Sie hat geantwortet! Drei Wörter! »Komm mal vorbei.« Ich üb schon seit Tagen vorbeikommen.'; if (!flag('q_brief')) { setf('q_brief'); await say('Verliebter Joost', 'Du fährst nach Norden? Nach KLIRR? Dort wohnt Perla, die Glasbläserin. Ich hab ihr geschrieben. Dann kam eine Welle. Er ist noch lesbar. Fast.'); await give('brief'); toast('Nebenaufgabe: Liebe, luftgetrocknet'); return; } return 'Perla. Klirr. Glasbläserin. Haare wie … ach, du erkennst sie.'; }, { wander: 1 }),
    K: { t: 'sign', text: 'BASAR-ATOLL. Alles hat seinen Preis. Umtausch ausgeschlossen. Feilschen erwünscht. Krabben bitte nicht füttern, sie sind im Training.' },
    L: CH('ba1', 'gbombe', 2), N: DG('ba2', { item: 'gold', n: 350 }), O: CH('ba3', 'stimm', 2), P: N('Tacet-Deserteur Finn', { hair: '#4a4a5a', shirt: '#4a4a5a', pants: '#3a3a4a' }, () => 'Pst. Ich war auf der Tacet. Dort redet niemand. Der Kapitän sitzt nachts allein in seiner Kajüte und hält ein Medaillon. Dann summt er. Und weiß es nicht mal.'),
    Q: DG('ba4', { item: 'elixier', n: 1 }), R: CH('ba5', 'mtrank', 1), T: N('Kamelreiter Bo ohne Kamel', LZ.d, () => 'Es ist eine INSEL. Warum hab ich ein Kamel gekauft? Und wo ist es hingeschwommen?', { wander: 1 }), U: { t: 'npc', name: 'Fischhändler Sami', look: LZ.d, talk: async () => { const [n, g] = sellFish(); if (n) AU.sfx('chest'); await say('Fischhändler Sami', n ? `${n} Fische, ${g} Gold. Der eine hat mir zugezwinkert.` : 'Bring mir Fisch! Hier am Atoll beißt der Goldmaul. Selten, stur, teuer. Wie mein Schwager.'); } }, V: { t: 'mon', spr: 'crab', pal: 'red', name: 'Kneifer', talk: () => say('Kneifer', '*Er macht Dehnübungen. Seitwärts.*') },
  },
};
M.basar_gast = { name: 'Karawanserei', theme: 'interior', music: 'basar', noBanner: true, grid: ['############', '#uu__qq__yy#', '#__________#', '#__A_____yy#', '#nnnnnnn___#', '#nnnnnnn_B_#', '#####1######'], links: { 1: { to: 'basar', id: '2', look: 'n' } }, ents: { A: N('Wirtin Soraya', LZ.b, () => inn(60, 'Wirtin Soraya')), B: CH('bg1', 'gaether', 1) } };
M.basar_zelt = {
  name: 'Zelt der Madame Zwielicht', theme: 'interior', music: 'geister', noBanner: true, grid: ['###########', '#u_______u#', '#__nnnnn__#', '#__nqAqn__#', '#__nnnnn__#', '#_________#', '#####1#####'], links: { 1: { to: 'basar', id: '3', look: 'n' } },
  ents: { A: N('Madame Zwielicht', LZ.c, async () => {
    await say('Madame Zwielicht', 'Die Kugel sieht alles. Außer donnerstags. Was willst du wissen?', true); const c = await ask(['Wohin muss ich?', 'Was fehlt mir noch?', 'Wer ist Pips?', 'Danke, nichts']);
    if (c === 0) return `Die Kugel sagt: »${S.obj}« … Das hättest du auch im Menü nachlesen können.`;
    if (c === 1) { const b = Array.from({ length: 12 }, (_, i) => i + 1).filter(i => !S.bottles[i]).length, cr = CREW.find(c => !crew(c.id)), m = MELODIES.length - S.mel.length; return `${b ? `Noch ${b} Flaschenposten sind unterwegs. ` : ''}${m ? `${m} Melodien kennst du noch nicht. ` : ''}${cr ? `Und jemand für deine Mannschaft: ${cr.hint}` : 'Deine Mannschaft ist komplett.'}`; }
    if (c === 2) return flag('v5') ? 'Er weiß es jetzt. Du weißt es jetzt. Die Kugel hat es schon immer gewusst und war sehr stolz auf ihre Verschwiegenheit.' : 'Oh. OH. Der kleine Otter ist … *Die Kugel wird schwarz.* … sehr alt. Mehr zeigt sie nicht. Sie verbeugt sich gerade. Das hat sie noch nie gemacht.';
  }, { noFace: 1 }) },
};
