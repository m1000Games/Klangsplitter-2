// ===== Chapter 3: Glutorgel – die Insel, die kocht =====
const LE = { s: { skin: '#a86a4a', hair: '#3a1a1a', shirt: '#6a3a2a', pants: '#3a2a2a', beard: '#3a1a1a', belt: '#e0a040' }, w: { skin: '#b87a54', hair: '#2a1a1a', shirt: '#d06a2a', pants: '#4a2a2a', style: 'long', robe: '#8a3a2a' }, k: { skin: '#a86a4a', hair: '#d06020', shirt: '#e0a040', pants: '#5a3a2a', style: 'spiky' }, b: { skin: '#a86a4a', hair: '#e8e8e8', shirt: '#8a4a3a', pants: '#3a2a2a', hat: '#4a3a3a', beard: '#e8e8e8' } };
M.esse_stadt = {
  name: 'Esse', theme: 'lava', music: 'esse', region: 3, sky: false,
  build() {
    const g = grid(42, 30, '~'); blob(g, 22, 15, 20, 14, 55, 'g', 'g', 1); rect(g, 7, 6, 28, 19, 'g'); scatter(g, 'o', 40, 3, 'g'); rect(g, 8, 7, 26, 17, 'g'); rect(g, 1, 16, 7, 2, 'b'); rect(g, 7, 16, 28, 2, 'c'); rect(g, 20, 3, 3, 21, 'c'); rect(g, 19, 1, 5, 3, '#'); rect(g, 20, 3, 3, 1, 'c');
    house(g, 9, 8, 6, '2'); rect(g, 12, 12, 1, 4, 'c'); house(g, 27, 8, 6, '3'); rect(g, 30, 12, 1, 4, 'c'); house(g, 9, 19, 5, 'h'); house(g, 28, 19, 5, 'h'); rect(g, 16, 6, 2, 4, '~'); rect(g, 25, 6, 1, 4, '~'); rect(g, 17, 20, 2, 3, '~'); rect(g, 24, 20, 2, 3, '~');
    puts(g, { 1: [[20, 3], [21, 3], [22, 3]], B: [2, 18], F: [6, 15], S: [18, 13], A: [21, 14], C: [15, 15], D: [26, 14], E: [30, 18], G: [16, 24], H: [19, 18], I: [24, 24], J: [33, 17], K: [23, 6], N: [10, 14], L: [35, 14] }); rect(g, 33, 14, 3, 3, 'g'); put(g, 35, 14, 'L'); return out(g);
  },
  links: { 1: { to: 'krater1', id: '1', look: 'c', lock: () => flag('e_go') ? null : 'Das Kratertor ist verriegelt. Davor steht ein Schild: »Schlüssel bei Meisterin Ferra«.' }, 2: { to: 'esse_haus', id: '1', look: 'd' }, 3: { to: 'esse_schmiede', id: '1', look: 'd' } },
  onEnter: async () => { if (!flag('e_in')) { setf('e_in'); await say(null, 'Glutorgel: ein Vulkan voller Orgelpfeifen. Früher hat er jeden Abend gespielt. Jetzt grollt er nur noch. Es klingt nach Bauchweh.'); await say('Orla', 'Hier ist es so warm, ich hab fast wieder rote Backen!'); obj('Sprich mit Meisterin Ferra in Esse.', null); } if (flag('v3') && !flag('e_fest')) { setf('e_fest'); music('fest2'); await say('Meisterin Ferra', 'Der Vulkan … er SPIELT! Er spielt sogar richtig!'); await say(null, 'Tief unter euren Füßen atmet eine Orgel ein. Die ganze Insel summt mit, vom Amboss bis zur Suppenschüssel.'); await say('Basalt', 'ICH … GEHE MIT. DARF ICH?'); await say('Meisterin Ferra', 'Großer, du hast vierzig Jahre den Ofen bewacht. Geh dir Blumen anschauen.'); await say('Basalt', 'BLUMEN.'); obj('Bring den Glutstahl zu Schiffsbauerin Hedda in Salzbrise.', 'salz'); music('esse'); } },
  ents: {
    B: BOAT({ under: '~' }), F: FS('esse'), S: SV, H: { t: 'sign', text: 'ESSE. Hier wird geschmiedet, was hält.|Norden: Krater der Glutorgel. Betreten auf eigene Augenbrauen.' },
    A: N('Meisterin Ferra', LE.w, async () => {
      if (flag('end')) return 'Heute Abend spielt der Vulkan ein Schlaflied. Ein sehr lautes. Aber es zählt der Wille.'; if (flag('v3')) return 'Pass gut auf den Großen auf. Er weiß nicht, wie stark er ist. Er hat mal einen Schmetterling gerettet und dabei ein Haus umgeworfen.';
      if (!flag('e_go')) {
        await say('Meisterin Ferra', 'Willkommen in Esse, Fremdling. Normalerweise hätte ich dir einen Tee gekocht. Geht nicht. Kein Feuer brennt mehr heiß genug.|Die Glut, dritte Stimme des Meeres, sitzt tief im Krater. Seit sie fort ist, spinnen unsere Ofenwarte. Das sind Steingolems. Liebe Kerle, eigentlich.');
        await say('Meisterin Ferra', 'Einer ist noch bei Verstand: Basalt. Er steht am Kraterrand und lässt niemanden durch. Er macht sich Sorgen. Sag ihm, Ferra schickt dich. Und sag es LANGSAM.'); setf('e_go'); obj('Betritt den Krater im Norden von Esse und sprich mit Basalt.');
      } else return 'Basalt steht gleich hinter dem Kratertor. Man kann ihn nicht übersehen. Er ist die Wand mit Augen.';
    }),
    C: N('Köchin Pina', LE.w, () => flag('v3') ? 'ES KOCHT! Endlich wieder heiße Suppe! Verbrenn dir ruhig den Mund, es ist ein GESCHENK!' : 'Kalte Suppe. Kalter Tee. Kalter Braten. Auf einem VULKAN. Ich könnte heulen, aber selbst das ist lauwarm.', { wander: 1 }),
    D: N('Bergmann Gero', LE.b, () => 'Bei Flut steigt hier die Lava, bei Ebbe sinkt sie. Dann kannst du über die Kruste laufen. Ist noch warm. Nicht stehen bleiben. Und Eis mögen die Viecher da drin gar nicht.'),
    E: N('Kind Zunder', LE.k, () => flag('v3') ? 'Basalt hat mir eine Blume gemalt! In den Boden! Mit der Faust! Sie ist drei Meter groß!' : 'Basalt hat mir gesagt, Blumen sind »KLEINE FREUNDLICHE FEUER«. Er hat noch nie eine angefasst.', { wander: 1 }),
    G: CH('es1', 'gtrank', 3), I: DG('es2', { item: 'gold', n: 500 }), J: N('Heizer Udo', LE.s, () => 'Drinnen gibt es eine Orgel mit vier Pfeifen. Der Vulkan war immer stolz auf seine Stimmung: tief, hoch, ganz hoch, mittel. So hat er jeden Abend angefangen.'), K: { t: 'item', spr: 'fire', use: async () => say(null, 'Die ewige Flamme von Esse. Momentan eher das ewige Glimmen.') }, N: CHILI(1), L: DG('es3', { item: 'elixier', n: 1 }),
  },
};
function CHILI(n) { return { t: 'item', spr: 'fire', cond: () => flag('q_chili') && !flag('chili' + n), use: async () => { setf('chili' + n); await say(null, 'Eine Feuerschote! Sie zischt, wenn man sie anfasst.'); await give('chilis'); } }; }
M.esse_haus = { name: 'Gasthaus »Zum Blasebalg«', theme: 'interior', music: 'esse', region: 3, noBanner: true, grid: ['############', '#uu__qq__yy#', '#__________#', '#__A_____yy#', '#nnnn______#', '#nnnn____B_#', '#__________#', '#####1######'], links: { 1: { to: 'esse_stadt', id: '2', look: 'n' } }, ents: { A: N('Wirtin Asche', LE.w, () => inn(80, 'Wirtin Asche')), B: CH('eh1', 'mtrank', 1) } };
M.esse_schmiede = {
  name: 'Große Schmiede', theme: 'interior', music: 'esse', region: 3, noBanner: true, grid: ['##############', '#uuu______uuu#', '#_A________B_#', '#qqq______qqq#', '#____________#', '#_____C______#', '#____________#', '#___________D#', '######1#######'], links: { 1: { to: 'esse_stadt', id: '3', look: 'n' } },
  ents: {
    A: N('Händler Ruß', LE.b, async () => { await say('Händler Ruß', 'Alles feuerfest. Auch die Rechnung.'); await shop(['gtrank', 'mtrank', 'aether', 'gaether', 'feder', 'gbombe', 'stimm'], 'Ruß'); }), B: N('Schmied Hammerl', LE.s, async () => { await say('Schmied Hammerl', 'Glutstahl. Kühlt nie ganz ab. Praktisch im Winter.'); await smith(5); }), D: CH('sm1', 'stimm', 2),
    C: N('Schmiedin Esme', CREW[4].look, async () => {
      if (!flag('q_esme')) { setf('q_esme'); toast('Nebenaufgabe: Hammerschlag'); await say('Schmiedin Esme', 'Drei Generationen meiner Familie haben in DIESEM Raum gehämmert. An DIESEM Amboss. Ich hab das Meer noch nie gesehen. Es ist DORT DRÜBEN!'); }
      if (!flag('v3')) return 'Ohne Glut kein Eisen. Komm wieder, wenn der Vulkan spielt. Dann zeig ich dir, was ich kann.'; await say('Schmiedin Esme', 'Der Amboss ist heiß! Schmied mit mir. Triffst du 60 Prozent, komm ich mit aufs Schiff. Deal?', true); if (await ask(['Deal!', 'Später']) !== 0) return;
      const r = await rhythm('esse', { gap: 3, bars: 13 }), p = Math.round(r.score * 100); checkTrophies(); if (p < 60) return `${p} Prozent. Das wird eine sehr krumme Gabel. Nochmal?`; await say('Schmiedin Esme', `${p} Prozent! Schau dir das an! Ein perfekter … ähm … was wollten wir schmieden? Egal! Ich pack den Amboss ein!`); await recruit('esme');
    }, { cond: () => !crew('esme') }),
  },
};
M.krater1 = {
  name: 'Krater der Glutorgel', theme: 'lava', music: 'krater', region: 3, sky: false, enc: { area: 'esse', all: 1, gap: 30 }, tide0: true,
  build() {
    const g = grid(38, 32, '#'); rooms(g, [[15, 25, 9, 6], [3, 23, 8, 7], [28, 22, 8, 8], [3, 12, 9, 7], [15, 13, 9, 8], [28, 11, 7, 7], [14, 3, 11, 6]], 'g');
    rect(g, 11, 27, 4, 2, 'e'); rect(g, 24, 26, 4, 2, 'g'); rect(g, 5, 19, 2, 4, 'g'); rect(g, 31, 18, 2, 4, 'l'); rect(g, 12, 15, 3, 2, 'l'); rect(g, 24, 14, 4, 2, 'e'); rect(g, 19, 9, 2, 4, 'e'); rect(g, 17, 15, 5, 4, '~'); 
    puts(g, { 1: [[19, 31], [20, 31]], 2: [[19, 2], [20, 2]], O: [19, 26], Q: [[18, 27], [19, 27], [20, 27], [21, 27]], S: [16, 29], A: [34, 23], B: [4, 24], C: [4, 13], D: [16, 14], E: [33, 12], F: [9, 29], G: [34, 28], H: [10, 13], I: [22, 19], J: [30, 12], K: [23, 4], L: [15, 4], M: [29, 16] }); rect(g, 15, 27, 3, 1, 'g'); rect(g, 22, 27, 2, 1, 'g'); return out(g);
  },
  links: { 1: { to: 'esse_stadt', id: '1', look: 'c' }, 2: { to: 'krater2', id: '1', look: 'g' } },
  ents: {
    O: N('Basalt', HEROES.basalt.look, () => 'HALT.', { cond: () => !flag('basalt') }), S: SV,
    Q: { t: 'trig', cond: () => !flag('basalt'), run: async () => {
      await say('Basalt', 'HALT. HIER IST ES GEFÄHRLICH.|DU BIST WEICH.'); await say('{P}', 'Ferra … schickt … uns.'); await say('Basalt', 'WARUM REDEST DU SO LANGSAM?'); await say('Suri', '*prustet los*');
      await say('Basalt', 'MEINE BRÜDER SIND VERSTIMMT. SIE SCHLAGEN UM SICH. ICH KANN SIE HÖREN. ICH KANN IHNEN NICHT HELFEN. ICH BIN NUR EIN OFENWART.'); await say('Orla', 'Ich bin nur ein Geist. Sie ist nur eine Tänzerin. {P} ist nur ein Mensch mit Angel. Zusammen haben wir schon zwei Stimmen befreit.');
      await say(null, 'Basalt denkt nach. Das dauert. Ein Stein fällt ihm von der Schulter. Vielleicht vom Herzen.'); await say('Basalt', 'NUR … IST EIN KLEINES WORT. ICH KOMME MIT. ICH GEHE VORN.'); setf('basalt'); join('basalt'); AU.sfx('lvl'); await say(null, 'Basalt schließt sich dem Team an!|(Er hält viel aus und kann Angriffe auf sich ziehen.)'); obj('Finde die Orgel im Herzen des Kraters.');
    } },
    A: TD, B: TD, C: TD, D: TD, E: TD, L: TD, F: CH('k1', 'gaether', 1), G: CH('k2', 'gtrank', 3), H: CHILI(2), I: CH('k3', 'mtrank', 1), J: CH('k4', 'gold', 450), K: CC('k5', 'glutherz'), M: CH('k6', 'feder', 1),
  },
};
const PIPE = [0, 3, 1, 2], PIPE_OK = [0, 2, 3, 1];
M.krater2 = {
  name: 'Orgelwerk', theme: 'lava', music: 'krater', region: 3, sky: false, enc: { area: 'krater', all: 1, gap: 32 },
  build() {
    const g = grid(32, 30, '#'); rooms(g, [[12, 23, 8, 6], [3, 14, 10, 10], [19, 14, 10, 10], [9, 3, 14, 7]], 'g'); rect(g, 13, 25, 1, 1, 'g'); rect(g, 8, 24, 4, 2, 'g'); rect(g, 20, 24, 5, 2, 'g'); rect(g, 6, 10, 2, 4, 'g'); rect(g, 6, 6, 3, 2, 'g'); rect(g, 6, 6, 2, 5, 'g'); rect(g, 24, 10, 2, 4, 'g'); rect(g, 23, 6, 3, 2, 'g'); rect(g, 24, 6, 2, 5, 'g');
    rect(g, 3, 14, 10, 3, '~'); rect(g, 6, 14, 2, 3, 'X'); rect(g, 19, 14, 10, 3, '~'); rect(g, 24, 14, 2, 3, 'Y');
    puts(g, { 1: [[15, 28], [16, 28]], 2: [[15, 2], [16, 2]], S: [13, 24], p: [[5, 19], [10, 21]], B: [[7, 20], [9, 20]], U: [4, 22], T: [[20, 20], [22, 20], [25, 20], [27, 20]], H: [24, 22], A: [11, 5], C: [13, 5], D: [18, 5], E: [20, 5], G: [[15, 3], [16, 3]], K: [16, 8], F: [10, 9], M: [28, 23], N: [12, 23] }); put(g, 12, 23, 'g'); put(g, 21, 9, 'N'); return out(g);
  },
  links: { 1: { to: 'krater1', id: '2', look: 'g' }, 2: { to: 'krater3', id: '1', look: 'g' } },
  onPlates: async () => { if (flag('kr_l')) return; setf('kr_l'); AU.sfx('gate'); shake(.6); await say(null, 'Links erstarrt die Lava zu einer Brücke!'); },
  ents: {
    X: { t: 'gate', under: 'c', cond: () => !flag('kr_l') }, Y: { t: 'gate', under: 'c', cond: () => !flag('kr_r') }, G: { t: 'gate', cond: () => !flag('pipes') }, S: SV, B: { t: 'block' }, U: { t: 'sign', text: '»Zwei Gewichte für den Blasebalg.« Schieb die Steine auf die Platten. (Raum verlassen setzt sie zurück.)' }, M: CH('kr1', 'gbombe', 2), N: CHILI(3), F: CH('kr2', 'elixier', 1),
    H: { t: 'sign', text: '»Der Ofen will gefüttert werden, vom Rand zur Mitte, links zuerst.« Vier Kohlebecken: eins, vier, zwei, drei. So steht es in Ruß an der Wand.' },
    T: { t: 'item', spr: 'fire', use: async e => {
      if (flag('kr_r')) return; const n = [20, 22, 25, 27].indexOf(e.x), want = [0, 3, 1, 2]; S.kohle = S.kohle || 0; AU.sfx('dr' + n); e.lit = T + .6;
      if (n === want[S.kohle]) { S.kohle++; if (S.kohle === 4) { S.kohle = 0; setf('kr_r'); AU.sfx('gate'); shake(.6); await say(null, 'Alle vier Becken lodern auf. Rechts erstarrt die Lava zu einer Brücke!'); } } else { S.kohle = 0; AU.sfx('miss'); toast('Pfffft. Alles erloschen.'); }
    } },
    ...Object.fromEntries(['A', 'C', 'D', 'E'].map((k, i) => [k, { t: 'pipe', val: () => (S.pipes || PIPE)[i], use: async () => { if (flag('pipes')) return; S.pipes = S.pipes || [...PIPE]; S.pipes[i] = (S.pipes[i] + 1) % 4; AU.sfx('note' + S.pipes[i]); if (S.pipes.every((v, j) => v === PIPE_OK[j])) { setf('pipes'); await sleep(400); for (const v of PIPE_OK) { AU.sfx('note' + v); await sleep(300); } AU.sfx('gate'); shake(.8); await say(null, 'Die Orgel spielt vier Töne. Der Berg antwortet mit einem fünften. Das Tor zur Glutkammer öffnet sich!'); } } }])),
    K: { t: 'sign', text: '»Spiel meinen Abendgruß.« Vier Orgelpfeifen lassen sich verstellen: tief, mittel, hoch, ganz hoch.|(In Esse kennt sicher jemand den Abendgruß des Vulkans. Heizer Udo zum Beispiel.)' },
  },
};
M.krater3 = {
  name: 'Glutkammer', theme: 'lava', music: 'krater', region: 3, sky: false,
  build() { const g = grid(24, 19, '#'); rect(g, 2, 2, 20, 14, 'g'); rect(g, 11, 16, 2, 3, 'g'); rect(g, 2, 2, 20, 2, '~'); rect(g, 2, 2, 2, 14, '~'); rect(g, 20, 2, 2, 14, '~'); puts(g, { 1: [[11, 18], [12, 18]], O: [11, 5], S: [6, 14], C: [17, 14], i: [[6, 6], [17, 6]] }); for (let x = 4; x < 20; x++) put(g, x, 10, 'Q'); return out(g); },
  links: { 1: { to: 'krater2', id: '2', look: 'g' } },
  ents: {
    O: { t: 'mon', spr: 'sala', pal: 'fire', big: 1, cond: () => !flag('v3') }, S: SV, C: CH('kg1', 'mtrank', 2),
    Q: { t: 'trig', cond: () => !flag('v3'), run: async () => {
      music(null); await say(null, 'Ein riesiger Salamander liegt um die Orgel gewickelt. In seiner Kehle stecken Pfeifen. Er versucht zu singen. Es kommt nur Rauch.'); await say('Basalt', 'SALAMANDRA. SIE HAT MICH GEBAUT. ALS ICH KLEIN WAR. VIER METER.'); await say('Salamandra', 'KRRRRR … WER … VERSTIMMT … MEINE … PFEIFEN?!'); await battle(['salamandra']);
      await say(null, 'Eine schwarze Muschel fällt aus ihrem Rachen und zerspringt. Der Salamander räuspert sich. Es klingt wie ein ganzer Gottesdienst.'); await say('Salamandra', 'Aaaah. Ein Frosch im Hals. Zwanzig Tonnen schwer.'); await voice(3, 'Glut', 'Dir wird warm bis in die Fingerspitzen. Irgendwo in Esse kocht eine Suppe über.'); await learn('glut');
      await say('Salamandra', 'Kleiner Basalt. Du hast das Haus verlassen. Endlich. Nimm den Glutstahl aus meinem Nest. Er bricht jedes Eis.'); await give('glutstahl'); await say('Basalt', 'DANKE … MAMA.'); await say('Suri', '*schnieft* Ich hab nur Ruß im Auge. Halt die Klappe.');
      await fade(1, 500); await warp('esse_stadt', { x: 21, y: 9, dir: 'd' }, true); fade(0, 500);
    } },
  },
};

// ===== Chapter 4: Klirr – Insel aus Glas und Eis =====
const LK4 = { w: { skin: '#f0d8d0', hair: '#c8e0f0', shirt: '#5a8ac0', pants: '#3a5a8a', style: 'long', robe: '#4a7ab0' }, m: { skin: '#e8c8b8', hair: '#6a5a4a', shirt: '#7aa0c8', pants: '#4a5a7a', hat: '#c8d8e8', beard: '#a89880' }, k: { hair: '#e0c080', shirt: '#d06a8a', pants: '#4a5a7a', hat: '#f0f4f8' }, p: { skin: '#f4e0d8', hair: '#d0486a', shirt: '#e8f0f8', pants: '#5a7aa8', style: 'long' } };
M.klirr_dorf = {
  name: 'Klirr', theme: 'ice', music: 'klirr', region: 4,
  build() {
    const g = grid(42, 28, '~'); blob(g, 22, 14, 20, 13, 23, '/', '/', 1); scatter(g, 't', 70, 14, '/'); scatter(g, 'o', 14, 15, '/'); rect(g, 8, 6, 26, 17, '/'); rect(g, 1, 14, 8, 2, 'b'); rect(g, 8, 14, 27, 2, 'c'); rect(g, 20, 2, 3, 20, 'c'); rect(g, 17, 1, 9, 3, '#'); rect(g, 20, 3, 3, 1, 'c');
    house(g, 9, 7, 6, '2'); rect(g, 12, 11, 1, 3, 'c'); house(g, 27, 7, 6, '3'); rect(g, 30, 11, 1, 3, 'c'); house(g, 9, 17, 6, '4'); rect(g, 12, 21, 1, 1, 'c'); rect(g, 12, 22, 8, 1, 'c'); rect(g, 19, 16, 1, 7, 'c'); house(g, 27, 17, 6, 'h'); rect(g, 24, 17, 2, 4, 'k');
    puts(g, { 1: [[20, 3], [21, 3], [22, 3]], B: [2, 16], F: [7, 13], S: [18, 12], A: [21, 11], C: [16, 13], D: [26, 13], E: [23, 23], G: [34, 13], H: [18, 16], I: [16, 8], J: [25, 6], K: [30, 22], L: [35, 19], N: [8, 22] }); rect(g, 33, 18, 3, 3, '/'); rect(g, 8, 20, 1, 3, '/'); puts(g, { L: [35, 19], N: [8, 22] }); rect(g, 29, 22, 5, 1, '/'); put(g, 30, 22, 'K'); return out(g);
  },
  links: { 1: { to: 'eis1', id: '1', look: 'c', lock: () => flag('k_go') ? null : 'Der Weg zum Gletscher. Jemand im Dorf sollte mir sagen, was mich dort erwartet.' }, 2: { to: 'klirr_haus', id: '1', look: 'd' }, 3: { to: 'klirr_glas', id: '1', look: 'd' }, 4: { to: 'klirr_uhr', id: '1', look: 'd' } },
  onEnter: async () => { if (!flag('k_in')) { setf('k_in'); await say(null, 'In Klirr hängen überall Glasglöckchen. Tausende. Der Schnee fällt an ihnen vorbei, und keines sagt etwas.'); await say('Basalt', 'KALT. ABER GLITZERT.'); obj('Frag in Klirr nach der vierten Stimme.', null); } if (flag('v4') && !flag('k_fest')) { setf('k_fest'); music('fest3'); await say(null, 'Zuerst ist es ein einziges Glöckchen. Dann alle.'); await say('Bürgermeister Frieder', 'Hört doch! So klang meine Kindheit! Und meine Jugend! Und bis letzten Monat eigentlich alles!'); await say('Orla', '{P}? Vier Stimmen. Nur noch eine. Ich … ich glaube, ich weiß, wo die letzte ist. Ich glaube, ich bin von dort.'); obj('Bring das Tiefenglas zu Hedda in Salzbrise.', 'salz'); music('klirr'); } },
  ents: {
    B: BOAT({ under: '~' }), F: FS('klirr'), S: SV, H: { t: 'sign', text: 'KLIRR. Vorsicht, zerbrechlich! (Die Häuser. Die Glöckchen. Der Bürgermeister.)' },
    A: N('Bürgermeister Frieder', LK4.m, async () => {
      if (flag('v4')) return 'Der Glanz ist zurück! Ich hab sofort alle Fenster geputzt. Zweimal!'; if (!flag('k_go')) {
        await say('Bürgermeister Frieder', 'Psst! Nicht so laut! Oder doch. Es ist ja egal. Man hört hier nichts Helles mehr. Keine Glöckchen, kein Lachen.|Der Glanz, die vierte Stimme, wohnt im Gletscher. In einer Harfe aus Eis. Sie spielt jetzt nur noch Kälte.'); await say('Bürgermeister Frieder', 'Der Weg ist spiegelglatt. Wer losrutscht, rutscht, bis ihn etwas aufhält. Denk also VORHER nach. Das ist mein Wahlspruch. Niemand hält sich dran.'); setf('k_go'); obj('Durchquere den Gletscher nördlich von Klirr.');
      } else return 'Der Gletscher beginnt gleich im Norden. Wer rutscht, rutscht!';
    }),
    C: N('Schneeschipperin Ronja', LK4.w, () => 'Ich schipp und schipp. Es schneit und schneit. Wir haben uns arrangiert.', { wander: 1 }), G: N('Pinguin Herr Frack', { skin: '#f4f4f4', hair: '#1a1a2a', shirt: '#1a1a2a', pants: '#1a1a2a', style: 'bald' }, () => 'Nööt. (Er überreicht dir würdevoll einen Kieselstein. Dann nimmt er ihn wieder mit.)', { wander: 1 }),
    D: N('Bumm-Berta', CREW[5].look, async () => { if ((S.inv.gbombe || 0) >= 3 && flag('q_berta')) { take('gbombe', 3); await say('Bumm-Berta', 'DREI STÜCK! *KAWUMM* … HACH.|SO! JETZT SIND DIE DOHLEN WACH! PASS AUF, KIND: DU HAST EIN SCHIFF. ICH HAB EINE KANONE. DAS UNIVERSUM WILL, DASS WIR FREUNDE SIND!'); AU.sfx('kanone'); shake(.8); flash('#ffb040', .5); await recruit('berta'); return; } if (!flag('q_berta')) { setf('q_berta'); toast('Nebenaufgabe: Es soll knallen'); } return 'WAS? LAUTER! ICH HÖR SCHLECHT! VIERZIG JAHRE FEUERWERK!|HIER IST ES MIR ZU STILL! BRING MIR DREI DONNERKÖRNER, DANN ZEIG ICH DIR WAS SCHÖNES! (Die gibt es in guten Läden.)'; }, { cond: () => !crew('berta') }),
    I: CH('kl1x', 'mtrank', 1), J: BO(9), E: DG('kl2x', { item: 'gold', n: 600 }), K: CH('kl3x', 'gbombe', 1), L: CC('kl4x', 'eistraene'), N: DG('kl5x', { item: 'gaether', n: 2 }),
  },
};
M.klirr_haus = { name: 'Gasthaus »Zum Eiszapfen«', theme: 'interior', music: 'klirr', region: 4, noBanner: true, grid: ['##############', '#uuu__qq__yyy#', '#_A__________#', '#qqq______yyy#', '#____nnnn____#', '#____nnnn__B_#', '#_________C__#', '######1#######'], links: { 1: { to: 'klirr_dorf', id: '2', look: 'n' } }, ents: { A: N('Wirt Tauwetter', LK4.m, async () => { await say('Wirt Tauwetter', 'Zimmer oder Zutaten?', true); const c = await ask(['Übernachten', 'Einkaufen', 'Nur aufwärmen']); if (c === 0) await inn(100, 'Wirt Tauwetter'); if (c === 1) await shop(['gtrank', 'mtrank', 'gaether', 'feder', 'gbombe', 'stimm'], 'Tauwetter'); if (c === 2) return 'Setz dich ans Feuer. Kostet nix. Reden kostet extra.'; }), B: CH('kh1', 'elixier', 1), C: N('Gletscherführer Sepp', LK4.m, () => 'Im Gletscher: Feuer ist euer Freund. Und wenn du feststeckst: Die Eingänge sind griffig. Einfach raus und wieder rein.') } };
M.klirr_glas = {
  name: 'Glashütte', theme: 'interior', music: 'klirr', region: 4, noBanner: true, grid: ['############', '#uuu____uuu#', '#__________#', '#__A_____B_#', '#qqqq______#', '#______qq__#', '#__________#', '#####1######'], links: { 1: { to: 'klirr_dorf', id: '3', look: 'n' } },
  ents: { A: N('Glasbläserin Perla', LK4.p, async () => { if (has('brief')) { take('brief'); await say('Glasbläserin Perla', 'Ein Brief? Für mich? Er ist … völlig verlaufen. Ich kann nur drei Wörter lesen. »Deine«, »Haare«, »Kamel«.|*lacht, und ein Glöckchen am Fenster zittert mit* Das ist das Schönste, was ich je nicht lesen konnte. Sag ihm, er soll mal vorbeikommen.'); setf('q_brief_done'); await give('schneekugel'); await say('Glasbläserin Perla', 'Und das hier ist für dich. Für die Seepost.'); await giveCharm('perlohr'); await give('gold', 500); checkTrophies(); return; } return flag('v4') ? 'Hör mal. *pling* Jedes Glas hat wieder seinen eigenen Ton.' : 'Ich blase Glocken, die nicht läuten. Es ist, als würde man Briefe ohne Empfänger schreiben.'; }), B: N('Schleifer Jonte', LK4.m, async () => { await say('Schleifer Jonte', 'Eisglas. Schneidet Luft in dünne Scheiben.'); await smith(6); }) },
};
M.klirr_uhr = {
  name: 'Ninas Spieluhren', theme: 'interior', music: 'lullaby', region: 4, noBanner: true, grid: ['###########', '#uu_uuu_uu#', '#_________#', '#__qAq____#', '#_______B_#', '#_________#', '#####1#####'], links: { 1: { to: 'klirr_dorf', id: '4', look: 'n' } },
  ents: { A: N('Nina', LK4.k, async () => { if (has('zahnrad')) { take('zahnrad'); await say('Nina', 'Das Zahnrad! Mein allerliebstes! Pass auf. *klick* *klick*'); music('lullaby'); await say(null, 'Die Spieluhr dreht sich. Eine winzige Tänzerin, ein winziger Otter, und vier Töne, die du noch nie gehört hast. Sie klingen wie Schnee, der weiß, dass du da bist.'); if (!S.mel.includes('still')) await learn('still'); setf('q_nina_done'); checkTrophies(); return; } if (flag('q_nina_done')) return 'Ich bau dir eine mit deinem Schiff drauf. Dauert nur acht Jahre.'; if (!flag('q_nina')) { setf('q_nina'); toast('Nebenaufgabe: Die stumme Spieluhr'); } return 'Meiner schönsten Spieluhr fehlt ein kleines Zahnrad. Ich hab es verloren, als ich auf dem Basar-Atoll war. Dort verkaufen sie ALLES, was andere verlieren. Fies, oder?'; }), B: CH('ku1', 'stimm', 2) },
};
// ---- glacier: sliding puzzles, layouts are seeded and solver-checked ----
function slidePuzzle(g, x, y, w, h, n, seed) { if (seed > 3) n = 6 + seed % 23; const r = rng(seed); rect(g, x, y, w, h, '*'); for (let k = 0; k < n; k++) { const a = x + (r() * w | 0), b = y + (r() * h | 0); g[b][a] = 'o'; } }
const ICE = { a: 19, b: 26, c: 33 };
M.eis1 = {
  name: 'Gletscher von Klirr', theme: 'ice', music: 'eishoehle', region: 4, enc: { area: 'klirr', all: 1, gap: 30 },
  build() { const g = grid(26, 34, '#'); rect(g, 9, 28, 8, 5, '/'); slidePuzzle(g, 5, 16, 16, 11, 26, ICE.a); rect(g, 12, 27, 2, 1, '/'); rect(g, 4, 9, 18, 6, '/'); rect(g, 12, 15, 2, 1, '/'); slidePuzzle(g, 9, 3, 8, 5, 6, 3); rect(g, 12, 2, 2, 1, '/'); rect(g, 9, 3, 8, 5, '*'); rect(g, 12, 8, 2, 1, '/'); puts(g, { 1: [[12, 33], [13, 33]], 2: [[12, 1], [13, 1]], S: [10, 30], A: [5, 10], B: [20, 13], C: [15, 29], H: [15, 31] }); rect(g, 7, 10, 2, 4, 'k'); rect(g, 17, 9, 2, 3, 'k'); return out(g); },
  links: { 1: { to: 'klirr_dorf', id: '1', look: '/' }, 2: { to: 'eis2', id: '1', look: '/' } },
  ents: { S: SV, A: CH('i1', 'mtrank', 2), B: CH('i2', 'gaether', 1), C: CH('i3', 'gtrank', 2), H: { t: 'sign', text: 'Achtung Rutschbahn! Du rutschst, bis dich ein Fels oder eine Wand stoppt.|Verfahren? Zurück zum Schnee und neu anfangen.' } },
};
M.eis2 = {
  name: 'Blaue Halle', theme: 'ice', music: 'eishoehle', region: 4, sky: false, enc: { area: 'eishoehle', all: 1, gap: 30 },
  build() { const g = grid(34, 30, '#'); rect(g, 13, 24, 8, 5, '/'); slidePuzzle(g, 3, 10, 13, 13, 24, ICE.b); slidePuzzle(g, 18, 10, 13, 13, 24, ICE.c); rect(g, 3, 23, 10, 3, '/'); rect(g, 21, 23, 10, 3, '/'); rect(g, 3, 23, 28, 1, '/'); rect(g, 3, 5, 28, 4, '/'); rect(g, 9, 9, 2, 1, '/'); rect(g, 23, 9, 2, 1, '/'); rect(g, 3, 24, 10, 2, '#'); rect(g, 21, 24, 10, 2, '#'); rect(g, 16, 5, 2, 4, 'X'); rect(g, 15, 3, 4, 2, '/'); rect(g, 15, 5, 4, 1, '#'); rect(g, 16, 5, 2, 1, 'X'); rect(g, 14, 6, 1, 3, '#'); rect(g, 19, 6, 1, 3, '#'); rect(g, 15, 6, 4, 3, '/'); rect(g, 14, 8, 1, 1, '>'); rect(g, 19, 8, 1, 1, '<'); rect(g, 15, 9, 1, 14, '#'); rect(g, 16, 9, 1, 14, 'v'); rect(g, 3, 23, 28, 1, '#'); rect(g, 13, 23, 8, 1, '/'); puts(g, { 1: [[16, 28], [17, 28]], 2: [[16, 2], [17, 2]], S: [14, 26], L: [5, 6], R: [28, 6], A: [3, 8], B: [30, 8], C: [19, 27] }); return out(g); },
  links: { 1: { to: 'eis1', id: '2', look: '/' }, 2: { to: 'eis3', id: '1', look: '/' } },
  ents: {
    X: { t: 'gate', cond: () => !(flag('eL') && flag('eR')) }, S: SV, A: CH('i4', 'elixier', 1), B: CC('i5', 'sanduhr'), C: CH('i6', 'feder', 2),
    ...Object.fromEntries([['L', 'eL'], ['R', 'eR']].map(([k, f]) => [k, { t: 'lever', state: () => flag(f), use: async () => { if (flag(f)) return; setf(f); AU.sfx('note3'); await sleep(250); if (flag('eL') && flag('eR')) { AU.sfx('gate'); shake(.5); await say(null, 'Beide Hebel klingen zusammen. Das Eistor in der Mitte zerspringt!'); } else await say(null, 'Der Hebel klingt hell. In der Mitte zittert ein Tor. Es wartet auf einen zweiten Ton von der anderen Seite.'); } }])),
  },
};
M.eis3 = {
  name: 'Saal der Eisharfe', theme: 'ice', music: 'eishoehle', region: 4, sky: false,
  build() { const g = grid(22, 18, '#'); rect(g, 2, 2, 18, 13, '/'); rect(g, 10, 15, 2, 3, '/'); puts(g, { 1: [[10, 17], [11, 17]], O: [10, 5], S: [4, 13], C: [17, 13], k: [[4, 4], [6, 3], [15, 3], [17, 4], [3, 7], [18, 7]] }); for (let x = 2; x < 20; x++) put(g, x, 10, 'Q'); return out(g); },
  links: { 1: { to: 'eis2', id: '2', look: '/' } },
  ents: { O: { t: 'mon', spr: 'harp', pal: 'ice', big: 1, cond: () => !flag('v4') }, S: SV, C: CH('ie1', 'mtrank', 2), Q: { t: 'trig', cond: () => !flag('v4'), run: async () => {
    music(null); await say(null, 'Eine Harfe aus Eis, hoch wie ein Haus. Ihre Saiten bewegen sich. Es kommt kein Ton, nur Kälte.'); await say('Die Eisharfe', '…'); await say('Orla', 'Sie sagt, sie hat vergessen, wie Lachen geht.'); await say('Suri', 'Na, dann erzählen wir ihr mal einen Witz. Mit den Fäusten.'); await battle(['eisharfe']);
    await say(null, 'Ein Riss, fein wie ein Haar. Dann noch einer. Aus dem Inneren der Harfe klingt etwas Kleines, Helles: ein Kichern.'); await voice(4, 'Glanz', 'Alles hat plötzlich Kanten aus Licht. Sogar Basalt funkelt. Er tut so, als würde er es nicht merken.'); await learn('frost'); await say(null, 'Ein Stück der Harfe bleibt zurück: Eis, das nie schmelzen wird.'); await give('tiefenglas');
    await fade(1, 500); await warp('klirr_dorf', { x: 21, y: 8, dir: 'd' }, true); fade(0, 500);
  } } },
};

// ===== Interlude: aboard the Tacet =====
async function TACET_IN() {
  await sleep(500); music('tacet'); shake(1); await say(null, 'Kaum hat die {S} abgelegt, wird das Wasser schwarz. Links, rechts, vorn: Schiffe ohne Flaggen. Und in der Mitte die Tacet.'); if (crew('tilda')) await say('Tilda', 'Käpt\'n! Schiffe! GANZ viele!');
  await say('Kapitän Morrow', 'Vier Stimmen. Du hast mir vier Stimmen gestohlen, Kind. Ich hole sie mir zurück.'); AU.sfx('horn'); flash('#0a0a20', 1.5); setf('stolen'); updateSat(); await say(null, 'Er hebt eine schwarze Muschel. Puls, Atem, Glut, Glanz: ein Ton nach dem anderen reißt ab.');
  await say('Orla', 'PAPA! HÖR AUF!'); await say(null, 'Morrow erstarrt. Er blickt genau in ihre Richtung. Und durch sie hindurch.'); await say('Kapitän Morrow', '… Der Wind. Es ist nur der Wind.|Bringt sie nach unten. Und den Otter zu mir.'); await say('Pips', 'QUIEEEK!'); await say('{P}', 'PIPS!'); setf('pips_weg');
  await fade(1, 700); setf('noship'); healAll(); await sleep(500); await warp('tacet1', { x: 5, y: 17, dir: 'd' }, true); await fade(0, 700); await TACET_CELL();
}
async function TACET_CELL() {
  await say(null, 'Eine Zelle tief im Bauch der Tacet. Eure Waffen hat niemand angerührt. Es ist, als hätte die Wache einfach vergessen, dass es euch gibt.'); await say('Orla', 'Er hat mich nicht gesehen. Er hat mich ANGESEHEN und nicht gesehen.'); await say('Basalt', 'ICH HABE DICH AUCH FAST NICHT GESEHEN. ERST. JETZT SEHE ICH DICH IMMER.');
  await say('Orla', '*wischt sich die Augen* … Moment. Ich bin ein GEIST. Ich hol den Schlüssel.'); AU.sfx('chest'); await give('schluessel'); setf('zelle'); await say(null, 'Das Gitter springt auf.|(Weiche den Lichtkegeln der Wachen aus! Wer erwischt wird, fängt im Gang von vorn an.)'); obj('Schleich dich durch die Tacet und finde Pips.', null);
}
async function caught(e) { AU.sfx('miss'); shake(.3); await say('Tacet-Wache', ['…! …!!', 'Zurück. In. Die. Zelle.', '*hält sich den Finger an die Lippen und zeigt auf euch*'][Math.random() * 3 | 0]); await fade(1, 300); const st = MAP.d.start; loadMap(MAP.id, { x: st[0], y: st[1], dir: 'd' }); P.dir = 'r'; await sleep(150); await fade(0, 300); }
const W8 = (patrol, dir = 'r') => ({ t: 'npc', name: 'Tacet-Wache', look: LK.wache, guard: 1, patrol, dir, talk: async () => { AU.sfx('hit'); await say('Tacet-Wache', '…?!'); } });
M.tacet1 = {
  name: 'Die Tacet – Zellendeck', theme: 'dark', music: 'tacet', start: [5, 16],
  build() {
    const g = grid(40, 24, '#'); rect(g, 2, 14, 8, 6, 'c'); rect(g, 9, 14, 1, 6, 'x'); put(g, 9, 17, 'G'); rect(g, 10, 14, 6, 6, 'c'); rect(g, 13, 6, 3, 9, 'c'); rect(g, 13, 6, 14, 3, 'c'); rect(g, 24, 6, 3, 14, 'c'); rect(g, 24, 17, 14, 3, 'c'); rect(g, 35, 4, 3, 15, 'c'); rect(g, 29, 10, 6, 3, 'c'); rect(g, 3, 6, 10, 3, 'c'); rect(g, 27, 11, 2, 1, 'c');
    puts(g, { 1: [[36, 3]], S: [11, 19], ')': [[15, 9], [15, 12], [17, 8], [21, 6], [26, 12], [26, 15], [24, 10], [29, 17], [32, 19], [35, 13], [37, 10], [37, 7]], A: [14, 11], B: [16, 7], C: [25, 9], D: [27, 18], E: [36, 15], K: [4, 7], L: [33, 12], N: [3, 15] }); return out(g);
  },
  links: { 1: { to: 'tacet2', id: '1', look: 'j' } },
  ents: {
    G: { t: 'gate', cond: () => !flag('zelle') }, S: SV, K: CH('ta1', 'mtrank', 2), L: CH('ta2', 'gaether', 2), N: { t: 'item', spr: 'page', use: async () => say(null, 'In die Wand geritzt: Striche. Hunderte. Daneben: »Ist es schlimm, dass ich das Meer vermisse?«') },
    A: W8('Uu..dD..', 'u'), B: W8('rrrrrrr..lllllll..', 'r'), C: W8('ddddddd..uuuuuuu..', 'd'), D: W8('rrrrrr..llllll..', 'r'), E: W8('uuuuuuu..ddddddd..', 'u'),
  },
};
M.tacet1.ents.A.patrol = 'uuu..ddd..';
M.tacet2 = {
  name: 'Die Tacet – Kajütendeck', theme: 'dark', music: 'tacet', start: [3, 19],
  build() {
    const g = grid(36, 24, '#'); rect(g, 2, 16, 6, 6, 'c'); rect(g, 7, 17, 26, 3, 'c'); rect(g, 30, 8, 3, 11, 'c'); rect(g, 6, 8, 26, 3, 'c'); rect(g, 6, 3, 3, 6, 'c'); rect(g, 16, 11, 2, 6, 'c'); rect(g, 6, 3, 12, 3, 'c'); rect(g, 21, 12, 7, 4, 'c'); rect(g, 24, 16, 1, 1, 'c'); rect(g, 20, 3, 12, 4, 'c'); rect(g, 26, 7, 1, 1, 'c');
    puts(g, { 1: [[2, 21]], 2: [[17, 3]], S: [6, 21], ')': [[12, 19], [12, 17], [20, 18], [27, 19], [31, 15], [30, 12], [27, 8], [20, 10], [13, 9], [8, 6]], A: [9, 18], B: [22, 19], C: [31, 9], D: [24, 9], E: [10, 10], K: [22, 13], L: [30, 4], M: [26, 14], J: [22, 5], O: [23, 4] }); return out(g);
  },
  links: { 1: { to: 'tacet1', id: '1', look: 'j' }, 2: { to: 'tacet3', id: '1', look: 'j' } },
  ents: {
    S: SV, K: CH('ta3', 'gbombe', 3), L: CH('ta4', 'elixier', 1), A: W8('rr..ll..', 'r'), B: W8('rrrrr..lllll..', 'r'), C: W8('ddddd..uuuuu..', 'd'), D: W8('llll..rrrr..', 'l'), E: W8('uU..dD..', 'u'),
    M: { t: 'item', spr: 'page', use: async () => { await say(null, 'Morrows Kajüte. Auf dem Tisch liegt ein silbernes Medaillon. Ein Kapitän mit großer Mütze. Ein Mädchen mit rotem Schal.'); if (!has('medaillon')) { await give('medaillon'); await say('Orla', '… Das bin ja ich. Mit Zahnlücke.|Er hat es behalten. Zwanzig Jahre lang.'); } } },
    J: N('Matrose ohne Namen', LK.wache, () => 'Ihr seid ausgebrochen? Gut. … Ich hab nichts gesagt. Ich sag hier nie etwas. Aber wenn: Der Kapitän hat den Otter nach Thalis gebracht. Durch das alte Tor.'), O: { t: 'item', spr: 'wheel', use: async () => say(null, 'Eine Karte von Thalis. Ein riesiges Tor ist eingezeichnet. Daneben: »Entwurf: E. Morrow. Damit niemand mehr Angst haben muss.«') },
  },
};
M.tacet2.ents.E.patrol = 'll..rr..';
M.tacet3 = {
  name: 'Oberdeck der Tacet', theme: 'dark', music: 'tacet',
  build() { const g = grid(28, 15, '~'); rect(g, 3, 3, 22, 9, 'c'); rect(g, 3, 2, 22, 1, 'x'); rect(g, 3, 12, 22, 1, 'x'); rect(g, 25, 5, 2, 5, 'x'); puts(g, { 1: [4, 7], V: [20, 7], S: [6, 4], C: [6, 10], B: [22, 13], i: [[10, 5], [10, 9], [16, 4], [16, 10]] }); for (let y = 3; y < 12; y++) put(g, 14, y, 'Q'); return out(g); },
  links: { 1: { to: 'tacet2', id: '2', look: 'j' } },
  ents: {
    V: { t: 'npc', name: 'Vesper', look: LK.vesper, dir: 'l', cond: () => !flag('vesper') }, S: SV, C: CH('ta5', 'mtrank', 2), B: { t: 'boat', under: '~', use: () => TACET_OUT() },
    Q: { t: 'trig', cond: () => !flag('vesper'), run: async () => {
      await say('Vesper', 'Bis hierher und keinen Ton weiter.'); await say('Vesper', 'Wisst ihr, warum ich ihm folge? Ich war auf Thalis. Ich war neun. Er hat mich aus dem Wasser gezogen. Dreimal ist er zurückgeschwommen. Dreimal kam er mit fremden Kindern wieder. Nie mit seinem eigenen.'); await say('Orla', '…'); await say('Vesper', 'Seitdem hört er das Meer rufen, jede Nacht. Ihr werdet ihm die Stille nicht nehmen. Sie ist alles, was er noch hat.');
      await battle(['tacetoffizier'], { bg: 'dark' }); await say('Vesper', 'Ihr kämpft … wie Leute, die nach Hause wollen.'); await say(null, 'Ihr Blick fällt auf das Medaillon. Dann auf den roten Schal. Dann, zum allerersten Mal, auf das Mädchen, das ihn trägt.'); await say('Vesper', '… Orla? Kleine Orla vom Hafentor? Du … du hast mir mal deine Suppe geschenkt.'); await say('Orla', 'Vessi! Du hast immer die Karotten rausgepickt!');
      await say(null, 'Die Erste Offizierin der Tacet setzt sich mitten aufs Deck und weint. Lautlos zuerst. Dann nicht mehr.'); setf('vesper'); await say('Vesper', 'Er ist in Thalis. Am Tor. Er will die letzte Stimme für immer einschließen, und dafür braucht er den Otter. Nehmt euer Schiff. Es hängt hinten am Heck. Die Tauchstelle liegt im Osten, südlich vom Packeis.'); await learn('choral'); await TACET_OUT();
    } },
  },
};
async function TACET_OUT() {
  if (!flag('vesper')) return; delete S.flags.noship; await say('Vesper', 'Ich halte die Mannschaft auf. Zur Not mit einem Lied. Ich kann allerdings nur eins. Es handelt von Karotten.'); S.ship.x = 70; S.ship.y = 28;
  if (!S.ship.glocke) { if (has('tiefenglas')) { await say('Suri', 'Aber wir können nicht tauchen! Das Tiefenglas ist noch in unserer Tasche.'); obj('Bring das Tiefenglas zu Hedda in Salzbrise, dann tauche nach Thalis.', 'salz'); } } else obj('Tauche hinab nach Thalis, südlich des Packeises.', 'thalis');
  await fade(1, 500); await warp('meer', { x: 70, y: 28, dir: 'd' }, true); fade(0, 500);
}
