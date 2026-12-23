// ===== Klangsplitter 2 – game data: heroes, skills, melodies, items, enemies =====
const HEROES = {
  mika: { name: 'Mika', look: { hair: '#2a5a7a', shirt: '#e8b830', pants: '#2a3a5a', style: 'spiky', belt: '#7a4a2a' }, hp: [46, 9.5], mp: [10, 2.6], atk: [12, 2.3], def: [6, 1.4], mag: [7, 1.5], spd: [9, 1.15] },
  suri: { name: 'Suri', look: { skin: '#9a6440', hair: '#1c1420', shirt: '#e0563a', pants: '#e8a83a', style: 'long', belt: '#40b0a0' }, hp: [44, 9], mp: [8, 2.2], atk: [14, 2.6], def: [6, 1.3], mag: [5, 1.1], spd: [12, 1.45] },
  orla: { name: 'Orla', look: { skin: '#d4e8f4', hair: '#eef6ff', shirt: '#6a9ac8', pants: '#4a7aa8', style: 'long', robe: '#8ab8dc', eyes: '#2a70b0' }, hp: [36, 7], mp: [22, 4.2], atk: [8, 1.5], def: [6, 1.2], mag: [12, 2.45], spd: [10, 1.25] },
  basalt: { name: 'Basalt', look: { skin: '#54464e', hair: '#54464e', shirt: '#6a5058', pants: '#3a2e34', style: 'bald', eyes: '#ff9040', belt: '#e0601a' }, hp: [72, 12.5], mp: [8, 1.7], atk: [14, 2.55], def: [11, 2], mag: [6, 1.2], spd: [5, .8] },
};
const ELN = { glut: 'Glut', eis: 'Eis', sturm: 'Sturm', tiefe: 'Tiefe', klang: 'Klang' };
const SKILLS = {
  mika: [
    { lv: 1, id: 'harpune', name: 'Harpunenwurf', mp: 3, t: 'enemy', pow: 1.7, desc: 'Ein gezielter Wurf.' },
    { lv: 3, id: 'seemann', name: 'Seemannslied', mp: 4, t: 'ally', heal: 1.9, desc: 'Heilt einen Verbündeten.' },
    { lv: 6, id: 'netz', name: 'Wurfnetz', mp: 5, t: 'enemy', pow: 1, stun: .7, desc: 'Schaden und oft eine Runde Lähmung.' },
    { lv: 11, id: 'sturzsee', name: 'Sturzsee', mp: 9, t: 'enemies', mag: 1.35, el: 'tiefe', desc: 'Eine Welle trifft alle Gegner.' },
    { lv: 17, id: 'anker', name: 'Ankerschlag', mp: 12, t: 'enemy', pow: 2.7, desc: 'Schwer. Sehr schwer.' },
    { lv: 25, id: 'springflut', name: 'Springflut', mp: 20, t: 'enemies', mag: 2.4, el: 'tiefe', desc: 'Das Meer antwortet dir.' },
    { lv: 31, id: 'leuchtfeuer', name: 'Leuchtfeuer', mp: 26, t: 'enemy', pow: 4, el: 'klang', desc: 'Alles Licht in einem Stoß.' },
  ],
  suri: [
    { lv: 1, id: 'wirbel', name: 'Trommelwirbel', mp: 4, t: 'enemies', pow: .95, desc: 'Schläge gegen alle Gegner.' },
    { lv: 1, id: 'puls', name: 'Pulsschlag', mp: 5, t: 'party', buff: 'atk', desc: 'Angriff des Teams steigt.' },
    { lv: 9, id: 'donner', name: 'Donnertanz', mp: 7, t: 'enemy', pow: 2, el: 'sturm', desc: 'Ein Tritt wie ein Blitz.' },
    { lv: 14, id: 'schneller', name: 'Accelerando', mp: 9, t: 'party', buff: 'spd', desc: 'Tempo des Teams steigt.' },
    { lv: 19, id: 'solo', name: 'Trommelsolo', mp: 13, t: 'enemy', pow: .85, hits: 4, desc: 'Vier schnelle Schläge.' },
    { lv: 27, id: 'ahnen', name: 'Ahnenrhythmus', mp: 20, t: 'enemies', pow: 2.1, el: 'sturm', desc: 'Alle Trommeln von Bomba schlagen mit.' },
  ],
  orla: [
    { lv: 1, id: 'brise', name: 'Sanfte Brise', mp: 6, t: 'party', heal: 1, desc: 'Heilt das ganze Team.' },
    { lv: 1, id: 'irrlicht', name: 'Irrlicht', mp: 4, t: 'enemy', mag: 1.6, el: 'eis', desc: 'Kaltes Geisterlicht.' },
    { lv: 12, id: 'weck', name: 'Weckruf', mp: 13, t: 'dead', revive: .5, desc: 'Belebt einen K.O.-Verbündeten.' },
    { lv: 15, id: 'nebel', name: 'Nebelschleier', mp: 9, t: 'party', buff: 'def', desc: 'Verteidigung des Teams steigt.' },
    { lv: 18, id: 'spuk', name: 'Spukreigen', mp: 12, t: 'enemies', mag: 1.5, el: 'eis', desc: 'Geisterlichter umtanzen alle Gegner.' },
    { lv: 23, id: 'morgen', name: 'Morgenwind', mp: 17, t: 'party', heal: 2, cure: 1, desc: 'Heilt stark und nimmt Gift.' },
    { lv: 29, id: 'arie', name: 'Arie der See', mp: 24, t: 'enemies', mag: 2.5, el: 'klang', desc: 'Ein Ton, der durch alles hindurchgeht.' },
  ],
  basalt: [
    { lv: 1, id: 'glutfaust', name: 'Glutfaust', mp: 5, t: 'enemy', pow: 1.9, el: 'glut', desc: 'Schlag mit glühender Faust.' },
    { lv: 1, id: 'wall', name: 'Schützender Fels', mp: 5, t: 'self', taunt: 1, desc: 'Zieht Einzelangriffe auf sich und wehrt ab.' },
    { lv: 18, id: 'tuba', name: 'Tubastoß', mp: 10, t: 'enemies', pow: 1.3, stun: .25, desc: 'Tiefer Ton. Manche Gegner erstarren.' },
    { lv: 22, id: 'eruption', name: 'Eruption', mp: 15, t: 'enemies', pow: 1.7, el: 'glut', desc: 'Lava für alle.' },
    { lv: 28, id: 'bergsturz', name: 'Bergsturz', mp: 20, t: 'enemy', pow: 3.7, desc: 'Ein ganzer Berg fällt um.' },
  ],
};

// ---- Melodies: four notes, played by any hero. Costs harmony, not MP. u=↑ r=→ d=↓ l=←
const MELODIES = [
  { id: 'wiege', name: 'Maras Wiegenlied', seq: 'lulr', heal: 1.5, desc: 'Heilt das ganze Team.' },
  { id: 'brandung', name: 'Brandung', seq: 'duud', mag: 1.5, el: 'tiefe', desc: 'Tiefe-Schaden an allen Gegnern.' },
  { id: 'herz', name: 'Herztrommel', seq: 'dddr', buffs: ['atk', 'spd'], desc: 'Angriff und Tempo steigen.' },
  { id: 'boe', name: 'Böenflöte', seq: 'urur', mag: 1.6, el: 'sturm', desc: 'Sturm-Schaden an allen Gegnern.' },
  { id: 'glut', name: 'Glutfanfare', seq: 'drdu', mag: 3, el: 'glut', one: 1, desc: 'Gewaltiger Glut-Schaden an einem Gegner.' },
  { id: 'frost', name: 'Frostglöckchen', seq: 'uulu', mag: 1.5, el: 'eis', stun: .4, desc: 'Eis-Schaden an allen. Kann lähmen.' },
  { id: 'choral', name: 'Tiefenchoral', seq: 'lurd', heal: 2.6, revive: 1, desc: 'Belebt und heilt alle.' },
  { id: 'fermate', name: 'Vaels Fermate', seq: 'ldru', stun: .9, desc: 'Hält alle Gegner eine Runde an (Bosse selten).' },
  { id: 'polka', name: 'Otterpolka', seq: 'rlrl', pips: 1, desc: 'Pips dreht völlig durch.', secret: 1 },
  { id: 'still', name: 'Tacet-Marsch', seq: 'uudd', mag: 2.3, el: 'klang', desc: 'Klang-Schaden an allen Gegnern.', secret: 1 },
  { id: 'gezeiten', name: 'Lied der Gezeiten', seq: 'lrul', mag: 2, el: 'klang', heal: 1.5, desc: 'Heilt das Team und trifft alle Gegner.', secret: 1 },
];

const ITEMS = {
  trank: { name: 'Heiltrank', price: 20, use: 'heal', val: 70, t: 'ally', desc: 'Heilt 70 KP.' },
  gtrank: { name: 'Großer Trank', price: 85, use: 'heal', val: 220, t: 'ally', desc: 'Heilt 220 KP.' },
  mtrank: { name: 'Meistertrank', price: 240, use: 'heal', val: 9999, t: 'ally', desc: 'Heilt alle KP.' },
  aether: { name: 'Äther', price: 55, use: 'mp', val: 30, t: 'ally', desc: 'Stellt 30 MP her.' },
  gaether: { name: 'Großer Äther', price: 190, use: 'mp', val: 999, t: 'ally', desc: 'Stellt alle MP her.' },
  feder: { name: 'Phönixfeder', price: 140, use: 'revive', val: .5, t: 'dead', desc: 'Belebt mit 50% KP.' },
  bombe: { name: 'Knallnuss', price: 45, use: 'bomb', val: 45, t: 'enemies', desc: '45 Schaden an allen Gegnern.' },
  gbombe: { name: 'Donnerkorn', price: 150, use: 'bomb', val: 160, t: 'enemies', desc: '160 Schaden an allen Gegnern.' },
  stimm: { name: 'Stimmgabel', price: 90, use: 'har', val: 100, t: 'party', desc: 'Füllt die Harmonie-Leiste sofort.' },
  elixier: { name: 'Elixier', price: 0, use: 'elixir', t: 'party', desc: 'Heilt das ganze Team komplett.' },
  // key items
  angel: { key: 1, name: 'Alte Angel', desc: 'An Stellen mit Wasserringen kannst du damit fischen.' },
  horn: { key: 1, name: 'Gezeitenhorn', desc: 'Bläst du es an einer Gezeitenmuschel, wechseln Ebbe und Flut.' },
  eisenholz: { key: 1, name: 'Eisenholz', desc: 'Härter als Stahl und schwimmt trotzdem. Schiffsbauerin Hedda will es sehen.' },
  nebeltuch: { key: 1, name: 'Nebeltuch', desc: 'Gewebt aus Wind. Hedda kann daraus ein Sturmsegel nähen.' },
  glutstahl: { key: 1, name: 'Glutstahl', desc: 'Noch warm. Daraus wird ein Bug, der Packeis bricht.' },
  tiefenglas: { key: 1, name: 'Tiefenglas', desc: 'Eis, das nie schmilzt. Perfekt für eine Tauchglocke.' },
  schal: { key: 1, name: 'Roter Schal', desc: 'Kinderschal, eingestickt: O. M. – Orla weiß nicht, warum sie ihn festhält.' },
  medaillon: { key: 1, name: 'Silbernes Medaillon', desc: 'Ein Kapitän, ein Mädchen mit rotem Schal.' },
  schluessel: { key: 1, name: 'Zellenschlüssel', desc: 'Öffnet die Gitter an Bord der Tacet.' },
  chilis: { key: 1, name: 'Feuerschoten', desc: 'Scharf genug für Smutje Bratts Eintopf.' },
  zahnrad: { key: 1, name: 'Kleines Zahnrad', desc: 'Aus Spieluhrmacherin Ninas Werkstatt.' },
  schneekugel: { key: 1, name: 'Schneekugel', desc: 'Darin schneit es über Salzbrise.' },
  medizin: { key: 1, name: 'Blaumoos', desc: 'Heilkraut, das nur im Nebel wächst.' },
  brief: { key: 1, name: 'Nasser Liebesbrief', desc: 'An Perla, von jemandem mit sehr schöner Handschrift.' },
};
const CHARMS = {
  muschelring: { name: 'Muschelring', desc: '+12 % KP', m: { hp: 1.12 } },
  federkette: { name: 'Federkette', desc: '+18 % Tempo', m: { spd: 1.18 } },
  tigerzahn: { name: 'Haizahn', desc: '+10 % Angriff', m: { atk: 1.1 } },
  perlohr: { name: 'Perlenohrring', desc: '+12 % Magie', m: { mag: 1.12 } },
  panzer: { name: 'Krabbenpanzer', desc: '+15 % Verteidigung', m: { def: 1.15 } },
  metronom: { name: 'Metronom', desc: 'Harmonie steigt doppelt so schnell', har: 1 },
  kamille: { name: 'Algenamulett', desc: 'Schützt vor Gift und Lähmung', imm: 1 },
  sanduhr: { name: 'Sanduhr', desc: 'Regeneriert jede Runde etwas KP', regen: .06 },
  brunnen: { name: 'Quellstein', desc: 'Regeneriert jede Runde 4 MP', mreg: 4 },
  lehrbuch: { name: 'Logbuch', desc: '+30 % Erfahrung', xp: 1.3 },
  glutherz: { name: 'Glutherz', desc: '+15 % Angriff, Angriffe tragen Glut', m: { atk: 1.15 }, el: 'glut' },
  eistraene: { name: 'Eisträne', desc: '+18 % Magie', m: { mag: 1.18 } },
  ankerkreuz: { name: 'Ankerkreuz', desc: '+20 % KP und Verteidigung, -10 % Tempo', m: { hp: 1.2, def: 1.2, spd: .9 } },
  krake: { name: 'Auge des Kraken', desc: '+15 % auf alles', m: { hp: 1.15, atk: 1.15, mag: 1.15, def: 1.15, spd: 1.15 } },
  glockchen: { name: 'Splitter der Ewigklang', desc: '+8 % auf alles. Er summt ganz leise.', m: { hp: 1.08, atk: 1.08, mag: 1.08, def: 1.08, spd: 1.08 } },
};
const GEAR = { wpn: ['Bootshaken', 'Eisenspitze', 'Eisenholzwaffe', 'Nebelstahl', 'Glutstahl', 'Eisglas', 'Perlmuttwaffe', 'Gezeitenwaffe'], arm: ['Ölzeug', 'Lederjacke', 'Bambuspanzer', 'Wachsmantel', 'Schmiedeschürze', 'Pelzharnisch', 'Korallenpanzer', 'Gezeitenmantel'] };
const GEARCOST = [0, 70, 200, 420, 760, 1200, 1800, 2600];

const EN = {};
function enemy(id, name, spr, pal, L, hpM = 1, atkM = 1, defM = 1, spdM = 1, moves = ['atk'], extra = {}) {
  EN[id] = Object.assign({ id, name, spr, pal, L, hp: Math.round((14 + L * 8) * hpM), atk: Math.round((5 + L * 1.9) * atkM), def: Math.round((2 + L * 1.25) * defM), mag: Math.round((4 + L * 1.6) * atkM), spd: Math.round((4 + L * 1.05) * spdM), xp: Math.round((6 + L * L) * Math.min(hpM, 6)), gold: Math.round((5 + L * 2.4) * Math.min(hpM, 8)), moves, _a: [L, hpM, atkM, defM, spdM] }, extra);
}
const DIFF = [{ n: 'Geschichte', hp: .75, dmg: .6 }, { n: 'Normal', hp: 1, dmg: 1 }, { n: 'Stürmisch', hp: 1.25, dmg: 1.35 }];
// Bosses adapt to the party's average level (max. 2 above their own) and its size.
function scaleBoss(t, party) {
  const [L0, hpM, atkM, defM, spdM] = t._a, n = party.length;
  const avg = party.reduce((s, m) => s + m.lv, 0) / n;
  const L = Math.max(1, Math.min(L0 + 2, Math.round(avg)));
  const a = 1 + (atkM - 1) * (L0 > 12 ? .7 : .4), hpF = .35 + .65 * n / 4;
  return Object.assign({}, t, { hp: Math.round((14 + L * 8) * hpM * hpF * (L0 > 30 ? 2.6 : L0 > 12 ? 2 : L0 > 8 ? 1.5 : 1.1)), atk: Math.round((5 + L * 1.9) * a), mag: Math.round((4 + L * 1.6) * a), def: Math.round((2 + L * 1.25) * defM), spd: Math.round((4 + L * 1.05) * spdM) });
}
const wk = (weak, res) => ({ weak, res });
// Salzbrise & Grotte
enemy('stillkrabbe', 'Stille Krabbe', 'crab', 'gray', 1, .9, .9, 1.1, .9, ['atk'], wk('klang'));
enemy('tropf', 'Tröpfchen', 'slime', 'deep', 1, .8, .9, .8, 1, ['atk'], wk('sturm', 'tiefe'));
enemy('grottenfl', 'Grottenflatter', 'bat', 'deep', 2, .8, 1, .8, 1.5, ['atk', 'atk', 'drain'], wk('sturm'));
enemy('scherenkoenig', 'Scherenkönig', 'crab', 'red', 4, 4, 1.2, 1.2, .9, ['atk', 'pinch', 'charge'], { boss: 1, big: 1, weak: 'klang', half: 'Der Scherenkönig klappert wütend mit den Zangen!' });
// Bomba
enemy('kakadu', 'Kreischkakadu', 'bird', 'red', 4, .8, 1, .8, 1.5, ['atk', 'atk', 'shriek'], wk('eis', 'sturm'));
enemy('kokos', 'Kokosling', 'slime', 'wood', 5, 1, 1, 1.3, .8, ['atk', 'stomp'], wk('glut'));
enemy('totemchen', 'Wackeltotem', 'totem', 'wood', 6, 1.2, 1.1, 1.2, .7, ['atk', 'atk', 'shriek'], wk('glut', 'tiefe'));
enemy('giftpilz', 'Bongopilz', 'shroom', 'purple', 5, .9, .9, 1, .9, ['atk', 'poison'], wk('glut'));
enemy('jaguar', 'Schattenjaguar', 'wolf', 'gold', 7, 1, 1.2, .9, 1.5, ['atk', 'bite'], wk('klang'));
enemy('taktlos', 'Taktlos, der stumme Götze', 'totem', 'jade', 9, 5.5, 1.35, 1.3, .9, ['atk', 'stomp', 'charge', 'shriek'], { boss: 1, big: 1, weak: 'glut', half: 'Der Götze stolpert. Er hat den Takt verloren!' });
// Meer
enemy('moewenschreck', 'Sturmmöwe', 'bird', 'sky', 5, .8, 1, .8, 1.6, ['atk', 'wind'], wk('eis', 'sturm'));
enemy('stachelfisch', 'Säbelfisch', 'fish', 'steel', 6, 1, 1.1, 1, 1.3, ['atk', 'bite'], wk('sturm', 'tiefe'));
enemy('qualle', 'Zitterqualle', 'jelly', 'purple', 7, .9, 1, .8, .9, ['atk', 'para', 'zap'], wk('glut', 'sturm'));
enemy('riffkrake', 'Riffkrake', 'octo', 'coral', 11, 1.6, 1.1, 1.1, 1, ['atk', 'pinch', 'ink'], wk('sturm', 'tiefe'));
enemy('nebelhai', 'Nebelhai', 'fish', 'ghost', 13, 1.3, 1.25, 1.1, 1.3, ['atk', 'bite'], wk('klang', 'eis'));
enemy('wellengeist', 'Totenwelle', 'wave', 'deep', 17, 1.2, 1.1, 1, 1.1, ['atk', 'flood'], wk('sturm', 'tiefe'));
enemy('gluthai', 'Gluthai', 'fish', 'fire', 18, 1.2, 1.25, 1.1, 1.3, ['atk', 'bite', 'fire'], wk('tiefe', 'glut'));
enemy('eiskrake', 'Packeiskrake', 'octo', 'ice', 23, 1.7, 1.1, 1.2, .9, ['atk', 'pinch', 'frost'], wk('glut', 'eis'));
enemy('narwal', 'Stiller Narwal', 'whale', 'ice', 24, 1.6, 1.25, 1.3, 1, ['atk', 'crush'], wk('glut', 'eis'));
enemy('tacetboot', 'Tacet-Matrose', 'person', '', 14, 1, 1.1, 1.1, 1.1, ['atk', 'slash'], { weak: 'klang', look: { hair: '#1a1a2a', shirt: '#3a3450', pants: '#1e1a2c', hat: '#1e1a2c' } });
// Flautenfels & Geisterschiff
enemy('irrlichtlein', 'Irrlicht', 'ghost', 'ghost', 10, .8, 1, .8, 1.5, ['zap', 'drain'], wk('klang', 'eis'));
enemy('nebelwolf', 'Nebelwolf', 'wolf', 'ghost', 11, 1, 1.15, .9, 1.4, ['atk', 'bite'], wk('glut', 'eis'));
enemy('moorauge', 'Moorauge', 'eye', 'moss', 11, 1, 1, 1, 1, ['zap', 'para'], wk('glut'));
enemy('klabauter', 'Klabauter', 'person', '', 13, 1.1, 1.1, 1.1, 1.3, ['atk', 'slash', 'steal'], { weak: 'klang', res: 'eis', look: { skin: '#9ac8b8', hair: '#3a5a50', shirt: '#4a5a6a', pants: '#2a3a4a', hat: '#c84a3a', beard: '#3a5a50', eyes: '#f0f060' } });
enemy('kistenmaul', 'Kistenmaul', 'crate', 'wood', 14, 1.6, 1.3, 1.4, .8, ['atk', 'bite', 'crush'], { weak: 'glut', gold: 260 });
enemy('ankergeist', 'Kettengeist', 'armor', 'ghost', 14, 1.3, 1.2, 1.4, .8, ['atk', 'crush'], wk('sturm', 'eis'));
enemy('kantor', 'Der ertrunkene Kantor', 'ghost', 'deep', 16, 6.5, 1.35, 1.2, 1.1, ['zap', 'drain', 'shriek', 'charge'], { boss: 1, big: 1, weak: 'klang', res: 'eis', half: '»… noch … einmal … von vorn …!«' });
// Glutorgel
enemy('funke', 'Funkenflatter', 'bat', 'fire', 16, .8, 1.05, .8, 1.6, ['atk', 'fire'], wk('tiefe', 'glut'));
enemy('schlackling', 'Schlackling', 'slime', 'fire', 17, 1.1, 1, 1.3, .9, ['atk', 'fire'], wk('eis', 'glut'));
enemy('glutsala', 'Glutsalamander', 'sala', 'fire', 18, 1.1, 1.2, 1, 1.2, ['atk', 'bite', 'fire'], wk('eis', 'glut'));
enemy('ofenwart', 'Verstimmter Ofenwart', 'golem', 'fire', 19, 1.6, 1.2, 1.5, .7, ['atk', 'stomp', 'crush'], wk('tiefe', 'glut'));
enemy('salamandra', 'Salamandra, die Orgelbestie', 'sala', 'fire', 22, 7.5, 1.4, 1.3, 1.1, ['atk', 'fire', 'crush', 'charge'], { boss: 1, big: 1, weak: 'eis', res: 'glut', half: 'Salamandra atmet ein. Alle Orgelpfeifen glühen auf!' });
// Klirr
enemy('frostwolf', 'Frostwolf', 'wolf', 'ice', 22, 1, 1.2, 1, 1.5, ['atk', 'bite', 'frost'], wk('glut', 'eis'));
enemy('pinguard', 'Pinguard', 'pengu', 'bw', 22, 1.1, 1.1, 1.3, 1, ['atk', 'pinch'], wk('glut', 'eis'));
enemy('eiskristall', 'Splitterherz', 'eye', 'ice', 23, .9, 1.1, 1.3, 1, ['zap', 'frost', 'para'], wk('glut', 'eis'));
enemy('schneegeist', 'Lawinengeist', 'ghost', 'white', 24, 1.1, 1.1, 1, 1.2, ['frost', 'drain', 'shriek'], wk('glut', 'eis'));
enemy('eisharfe', 'Die Eisharfe', 'harp', 'ice', 27, 8, 1.4, 1.35, 1.1, ['frost', 'zap', 'shriek', 'charge', 'para'], { boss: 1, big: 1, weak: 'glut', res: 'eis', half: 'Eine Saite reißt. Der Raum klirrt vor Kälte!' });
// Tacet
enemy('tacetwache', 'Tacet-Wache', 'person', '', 25, 1.2, 1.15, 1.2, 1, ['atk', 'slash', 'slash'], { weak: 'klang', look: { hair: '#1a1a2a', shirt: '#4a3a6a', pants: '#1e1a2c', hat: '#1e1a2c', cape: '#2a1e44' } });
enemy('tacetoffizier', 'Erste Offizierin Vesper', 'person', '', 28, 6.5, 1.35, 1.25, 1.35, ['slash', 'crush', 'para', 'charge'], { boss: 1, big: 1, weak: 'klang', look: { hair: '#c8c0e0', shirt: '#4a3a6a', pants: '#1e1a2c', hat: '#1e1a2c', cape: '#6a2a5a', style: 'long' }, half: '»Haltung bewahren! Haltung …!«' });
// Tiefe
enemy('laterne', 'Laternenfisch', 'angler', 'deep', 26, 1.1, 1.2, 1, 1, ['atk', 'bite', 'zap'], wk('sturm', 'tiefe'));
enemy('korallkrabbe', 'Korallenkrabbe', 'crab', 'coral', 26, 1.2, 1.1, 1.6, .8, ['atk', 'pinch'], wk('klang', 'tiefe'));
enemy('tiefqualle', 'Abgrundqualle', 'jelly', 'deep', 27, 1, 1.1, .9, 1, ['zap', 'para', 'drain'], wk('glut', 'tiefe'));
enemy('ertrunkener', 'Ritter von Thalis', 'armor', 'deep', 28, 1.4, 1.25, 1.5, .9, ['atk', 'crush'], wk('sturm', 'tiefe'));
enemy('tiefenauge', 'Das Tiefenauge', 'octo', 'deep', 31, 8.5, 1.4, 1.3, 1.1, ['crush', 'ink', 'flood', 'charge', 'drain'], { boss: 1, big: 1, weak: 'sturm', res: 'tiefe', half: 'Das Tiefenauge reißt sein Lid ganz auf. Alles wird dunkel!' });
// Auge des Sturms
enemy('sturmnote', 'Sturmnote', 'note', 'sky', 29, 1, 1.15, 1, 1.4, ['atk', 'zap', 'wind'], wk('eis', 'sturm'));
enemy('stillritter', 'Ritter der Ebbe', 'armor', 'shadow', 30, 1.4, 1.25, 1.5, .9, ['atk', 'crush'], wk('klang'));
enemy('totflut', 'Totenwoge', 'wave', 'shadow', 31, 1.3, 1.2, 1.1, 1.1, ['flood', 'drain', 'atk'], wk('klang', 'tiefe'));
enemy('sturmauge', 'Sturmauge', 'eye', 'sky', 30, 1, 1.15, 1.1, 1.3, ['zap', 'wind', 'para'], wk('eis', 'sturm'));
enemy('morrow', 'Kapitän Morrow', 'person', '', 34, 8.5, 1.4, 1.3, 1.3, ['slash', 'crush', 'charge', 'flood', 'para'], { boss: 1, big: 1, weak: 'klang', look: { hair: '#6a6a7a', shirt: '#2a2a44', pants: '#16162a', hat: '#101020', beard: '#8a8a9a', cape: '#5a1e3a' }, half: '»Ihr wisst nicht, was das Meer nimmt! Ihr wisst es NICHT!«' });
enemy('totenstille', 'Die Totenstille', 'wave', 'shadow', 36, 11, 1.5, 1.3, 1.2, ['flood', 'drain', 'shriek', 'charge', 'crush', 'fermate'], { boss: 1, big: 1, weak: 'klang', res: 'tiefe', half: 'Die Welle wächst. Sie verschluckt den Himmel!' });
// optional
enemy('basso', 'Basso Profondo, der Urkrake', 'octo', 'shadow', 38, 40, 1.8, 1.35, 1.2, ['crush', 'ink', 'flood', 'charge', 'para', 'stomp'], { boss: 1, big: 1, weak: 'sturm', res: 'tiefe', half: 'Basso Profondo singt den tiefsten Ton der Welt.', noscale: 1 });
enemy('goldkrabbe', 'Goldkrabbe', 'crab', 'gold', 12, .8, .8, 2, 2.2, ['atk'], { weak: 'klang', gold: 500 });

const MOVES = {
  atk: { msg: '{n} greift an!', pow: 1, t: 'one' }, bite: { msg: '{n} beißt zu!', pow: 1.35, t: 'one' },
  pinch: { msg: '{n} kneift mit der Schere!', pow: 1.35, t: 'one' }, slash: { msg: '{n} schlägt mit dem Säbel zu!', pow: 1.25, t: 'one' },
  stomp: { msg: '{n} stampft auf!', pow: .8, t: 'all' }, crush: { msg: '{n} schlägt mit voller Wucht zu!', pow: 1.6, t: 'one' },
  zap: { msg: '{n} schleudert einen Klangblitz!', mag: 1.2, t: 'one' }, fire: { msg: '{n} speit Glut!', mag: .8, t: 'all' },
  frost: { msg: '{n} haucht eisige Kälte!', mag: .8, t: 'all' }, flood: { msg: '{n} bricht als Welle über euch!', mag: .95, t: 'all' },
  poison: { msg: '{n} sprüht Giftsporen!', pow: 1, t: 'one', st: 'gift' }, para: { msg: '{n} knistert vor Spannung!', mag: .9, t: 'one', st: 'lahm', ch: .5 },
  ink: { msg: '{n} spritzt klebrige Tinte!', mag: .7, t: 'all', st: 'gift', ch: .35 }, steal: { msg: '{n} greift in eure Taschen!', pow: .8, t: 'one', steal: 1 },
  drain: { msg: '{n} saugt Klang aus!', mag: 1, t: 'one', drain: 1 }, shriek: { msg: '{n} kreischt durchdringend!', mag: .7, t: 'all' },
  wind: { msg: '{n} entfesselt einen Windstoß!', mag: .75, t: 'all' }, fermate: { msg: '{n} hält die Zeit an – eine Fermate der Stille!', mag: 1.3, t: 'all' },
  charge: { msg: '{n} holt tief Luft … (Abwehren!)', charge: 1 }, release: { msg: '{n} entfesselt alles!', mag: 1.75, t: 'all' },
};
const ENC = {
  dorf: [['stillkrabbe'], ['tropf'], ['stillkrabbe', 'tropf']],
  grotte: [['stillkrabbe'], ['tropf', 'tropf'], ['grottenfl'], ['stillkrabbe', 'grottenfl']],
  bomba: [['kakadu', 'kokos'], ['kokos', 'kokos'], ['giftpilz', 'kakadu'], ['kakadu', 'kakadu'], ['jaguar']],
  bombatempel: [['totemchen'], ['totemchen', 'giftpilz'], ['jaguar', 'kakadu'], ['totemchen', 'totemchen'], ['jaguar', 'giftpilz']],
  meer1: [['stachelfisch'], ['moewenschreck', 'moewenschreck'], ['qualle'], ['stachelfisch', 'moewenschreck']],
  meer2: [['riffkrake'], ['nebelhai'], ['qualle', 'qualle', 'stachelfisch'], ['nebelhai', 'stachelfisch'], ['tacetboot', 'tacetboot']],
  meer3: [['wellengeist', 'wellengeist'], ['gluthai'], ['gluthai', 'moewenschreck'], ['tacetboot', 'tacetboot', 'tacetboot'], ['wellengeist', 'nebelhai']],
  meer4: [['eiskrake'], ['narwal'], ['narwal', 'wellengeist'], ['eiskrake', 'moewenschreck']],
  moor: [['irrlichtlein', 'irrlichtlein'], ['nebelwolf'], ['moorauge', 'irrlichtlein'], ['nebelwolf', 'nebelwolf'], ['moorauge', 'nebelwolf']],
  geist: [['klabauter', 'irrlichtlein'], ['ankergeist'], ['klabauter', 'klabauter'], ['ankergeist', 'irrlichtlein'], ['klabauter', 'ankergeist']],
  esse: [['funke', 'funke', 'schlackling'], ['glutsala'], ['schlackling', 'schlackling'], ['glutsala', 'funke'], ['ofenwart']],
  krater: [['ofenwart', 'funke'], ['glutsala', 'glutsala'], ['schlackling', 'ofenwart'], ['funke', 'funke', 'glutsala']],
  klirr: [['frostwolf', 'frostwolf'], ['pinguard', 'pinguard'], ['eiskristall', 'frostwolf'], ['schneegeist'], ['pinguard', 'eiskristall', 'pinguard']],
  eishoehle: [['schneegeist', 'eiskristall'], ['frostwolf', 'frostwolf', 'schneegeist'], ['eiskristall', 'eiskristall'], ['pinguard', 'pinguard', 'pinguard']],
  tacet: [['tacetwache'], ['tacetwache', 'tacetwache']],
  tiefe: [['laterne', 'korallkrabbe'], ['tiefqualle', 'tiefqualle'], ['laterne', 'laterne'], ['korallkrabbe', 'tiefqualle'], ['korallkrabbe', 'korallkrabbe']],
  palast: [['ertrunkener'], ['ertrunkener', 'tiefqualle'], ['laterne', 'ertrunkener'], ['tiefqualle', 'laterne', 'korallkrabbe'], ['ertrunkener', 'ertrunkener']],
  sturm: [['sturmnote', 'sturmauge'], ['stillritter', 'sturmnote'], ['totflut'], ['totflut', 'sturmauge'], ['stillritter', 'stillritter'], ['sturmnote', 'sturmnote', 'sturmauge']],
};
