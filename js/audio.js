// ===== Chiptune engine: procedural songs with unlockable layers =====
const AU = {
  ctx: null, master: null, mus: null, sfxG: null, song: null, songName: '', step: 0, next: 0, timer: null,
  vol: { music: .55, sfx: .7 }, layers: 5, noise: null,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    try {
      const C = window.AudioContext || window.webkitAudioContext; this.ctx = new C();
      this.master = this.ctx.createGain(); this.master.connect(this.ctx.destination);
      this.mus = this.ctx.createGain(); this.mus.gain.value = this.vol.music; this.mus.connect(this.master);
      this.echo = this.ctx.createDelay(1); this.echo.delayTime.value = .28; const fb = this.ctx.createGain(), eg = this.ctx.createGain(); fb.gain.value = .32; eg.gain.value = .22; this.echoG = eg;
      this.echoIn = this.ctx.createGain(); this.echoIn.connect(this.echo); this.echo.connect(fb); fb.connect(this.echo); this.echo.connect(eg); eg.connect(this.mus);
      this.sfxG = this.ctx.createGain(); this.sfxG.gain.value = this.vol.sfx; this.sfxG.connect(this.master);
      const b = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.noise = b;
      this.timer = setInterval(() => this.tick(), 25);
      if (this.songName) { const n = this.songName; this.songName = ''; this.play(n); }
    } catch (e) { this.ctx = null; }
  },
  setVol(k, v) { this.vol[k] = v; if (k === 'music' && this.mus) this.mus.gain.value = v; if (k === 'sfx' && this.sfxG) this.sfxG.gain.value = v; },
  freq(n) { return 440 * Math.pow(2, (n - 69) / 12); },
  tone(type, f, t, dur, vol, dest, slide) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    if (typeof type === 'number') { o.setPeriodicWave(pulseWave(c, type)); } else o.type = type;
    o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008);
    g.gain.setValueAtTime(vol, t + Math.max(.01, dur * .7)); g.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + .02);
  },
  drum(kind, t, dest, vol = 1) {
    const c = this.ctx;
    if (kind === 'k') { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(40, t + .12); g.gain.setValueAtTime(.5 * vol, t); g.gain.exponentialRampToValueAtTime(.001, t + .15); o.connect(g); g.connect(dest); o.start(t); o.stop(t + .16); return; }
    if (kind === 't' || kind === 'T' || kind === 'b') { const f0 = kind === 't' ? 260 : kind === 'T' ? 170 : 95, o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f0 * .6, t + .14); g.gain.setValueAtTime(.42 * vol, t); g.gain.exponentialRampToValueAtTime(.001, t + .18); o.connect(g); g.connect(dest); o.start(t); o.stop(t + .2); return; }
    const s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(); s.buffer = this.noise;
    f.type = kind === 'h' ? 'highpass' : 'bandpass'; f.frequency.value = kind === 'h' ? 7000 : 1800;
    const d = kind === 'h' ? .04 : .12; g.gain.setValueAtTime((kind === 'h' ? .12 : .28) * vol, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
    s.connect(f); f.connect(g); g.connect(dest); s.start(t); s.stop(t + d + .01);
  },
  play(name) {
    if (this.songName === name) return; this.songName = name;
    if (!this.ctx) return;
    this.song = name ? buildSong(name) : null; this.step = 0; this.next = this.ctx.currentTime + .08; if (this.song && this.echo) this.echo.delayTime.value = Math.min(.9, 60 / this.song.bpm * .75);
  },
  tick() {
    if (!this.ctx || !this.song) return;
    const s = this.song, sd = 60 / s.bpm / 4;
    while (this.next < this.ctx.currentTime + .12) {
      const i = this.step % s.len, t = this.next, L = s.full ? 5 : this.layers, on = k => s.order ? s.order.indexOf(k) < L : k < L;
      if (on(0)) for (const ev of s.ch[0][i] || []) { const f = this.freq(ev[0]), d = ev[1] * sd * .95; this.tone(s.leadWave, f, t, d, s.leadVol, this.mus); if (s.echo) this.tone(s.leadWave, f, t, d, s.leadVol, this.echoIn); }
      if (on(1)) for (const ev of s.ch[1][i] || []) this.tone(s.bassWave, this.freq(ev[0]), t, ev[1] * sd * .9, s.bassWave === 'triangle' ? .22 : .07, this.mus);
      if (on(2)) for (const ev of s.ch[2][i] || []) this.drum(ev, t, this.mus, s.drumVol);
      if (on(3)) for (const ev of s.ch[3][i] || []) this.tone(s.padWave, this.freq(ev[0]), t, ev[1] * sd, s.padVol, this.mus);
      if (on(4)) for (const ev of s.ch[4][i] || []) this.tone(s.arpWave, this.freq(ev[0]), t, ev[1] * sd * .8, s.arpWave === 'sine' ? .09 : .04, this.mus);
      this.next += sd; this.step++;
    }
  },
  noiseSweep(a, b, dur) { const c = this.ctx, t = c.currentTime, s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(); s.buffer = this.noise; s.loop = true; f.type = 'bandpass'; f.frequency.setValueAtTime(a, t); f.frequency.exponentialRampToValueAtTime(b, t + dur); g.gain.setValueAtTime(.22, t); g.gain.linearRampToValueAtTime(0, t + dur); s.connect(f); f.connect(g); g.connect(this.sfxG); s.start(t); s.stop(t + dur + .02); },
  sfx(n) {
    if (!this.ctx) return; const t = this.ctx.currentTime, d = this.sfxG, T = (...a) => this.tone(...a);
    switch (n) {
      case 'blip': T(.5, 880, t, .03, .05, d); break;
      case 'move': T(.5, 660, t, .04, .08, d); break;
      case 'ok': T(.5, 880, t, .05, .1, d); T(.5, 1320, t + .05, .07, .1, d); break;
      case 'back': T(.5, 660, t, .05, .1, d); T(.5, 440, t + .05, .07, .1, d); break;
      case 'hit': this.drum('s', t, d, 1.6); T('square', 220, t, .1, .1, d, 80); break;
      case 'crit': this.drum('s', t, d, 2); T('square', 440, t, .15, .12, d, 60); break;
      case 'hurt': T('sawtooth', 200, t, .2, .12, d, 60); this.drum('k', t, d); break;
      case 'heal': [0, 4, 7, 12].forEach((s, i) => T('triangle', this.freq(72 + s), t + i * .06, .12, .15, d)); break;
      case 'magic': for (let i = 0; i < 8; i++) T(.25, this.freq(76 + (i % 4) * 3), t + i * .03, .05, .06, d); break;
      case 'chest': [0, 4, 7, 12, 16].forEach((s, i) => T(.5, this.freq(72 + s), t + i * .07, .1, .1, d)); break;
      case 'door': this.drum('k', t, d, .8); T('triangle', 120, t, .1, .2, d, 80); break;
      case 'lvl': [0, 4, 7, 12, 7, 12, 16, 19].forEach((s, i) => T(.5, this.freq(67 + s), t + i * .08, .12, .1, d)); break;
      case 'shard': [0, 7, 12, 16, 19, 24].forEach((s, i) => { T('triangle', this.freq(60 + s), t + i * .12, .6, .14, d); T(.25, this.freq(72 + s), t + i * .12, .4, .05, d); }); break;
      case 'save': [12, 7, 12, 19].forEach((s, i) => T('triangle', this.freq(72 + s), t + i * .1, .2, .15, d)); break;
      case 'run': for (let i = 0; i < 4; i++) this.drum('h', t + i * .05, d, 2); break;
      case 'push': T('sawtooth', 90, t, .15, .1, d, 60); break;
      case 'gate': for (let i = 0; i < 6; i++) this.drum('s', t + i * .07, d, .7); T('square', 110, t, .5, .06, d, 55); break;
      case 'wind': { const s = this.ctx.createBufferSource(), g = this.ctx.createGain(), f = this.ctx.createBiquadFilter(); s.buffer = this.noise; f.type = 'bandpass'; f.frequency.setValueAtTime(400, t); f.frequency.linearRampToValueAtTime(1800, t + .3); g.gain.setValueAtTime(.2, t); g.gain.linearRampToValueAtTime(0, t + .35); s.connect(f); f.connect(g); g.connect(d); s.start(t); s.stop(t + .4); break; }
      case 'boom': this.drum('k', t, d, 2); this.drum('s', t, d, 2); T('sawtooth', 120, t, .5, .15, d, 30); break;
      case 'bell': [0, 12, 19, 24].forEach((s, i) => T('sine', this.freq(60 + s), t, 2.5 - i * .4, .2 / (i + 1), d)); break;
      case 'horn': [0, 7, 12].forEach((k, i) => T('sawtooth', this.freq(41 + k), t, 1.5, .09 / (i + 1), d)); break;
      case 'tideup': for (let i = 0; i < 9; i++) T('sine', this.freq(50 + i * 3), t + i * .07, .25, .12, d); this.noiseSweep(300, 1400, 1.1); break;
      case 'tidedown': for (let i = 0; i < 9; i++) T('sine', this.freq(74 - i * 3), t + i * .07, .25, .12, d); this.noiseSweep(1400, 250, 1.1); break;
      case 'splash': this.noiseSweep(1800, 500, .35); T('sine', 300, t, .12, .15, d, 90); break;
      case 'reel': this.drum('h', t, d, 1.5); T('square', 300, t, .03, .04, d); break;
      case 'bite': T('square', 990, t, .07, .12, d); T('square', 1320, t + .08, .12, .12, d); break;
      case 'pips': T('sine', 900, t, .09, .16, d, 1700); T('sine', 1100, t + .12, .1, .16, d, 2000); break;
      case 'kanone': this.drum('k', t, d, 2.4); this.drum('s', t, d, 2.4); T('sawtooth', 90, t, .4, .16, d, 25); break;
      case 'dr0': this.drum('b', t, d, 2); break; case 'dr1': this.drum('T', t, d, 2); break; case 'dr2': this.drum('t', t, d, 2); break; case 'dr3': this.drum('s', t, d, 1.4); break;
      case 'miss': T('sawtooth', 130, t, .12, .1, d, 90); break;
      case 'perfect': T('sine', 1568, t, .12, .12, d); T('sine', 2093, t + .04, .14, .1, d); break;
      case 'trophy': [0, 4, 7, 11, 12, 16].forEach((k, i) => T('triangle', this.freq(72 + k), t + i * .06, .3, .13, d)); break;
      case 'step': this.drum('h', t, d, .4); break;
      default: if (n.startsWith('mel')) { const k = +n.slice(3); T('triangle', this.freq([67, 72, 76, 79][k]), t, .4, .22, d); T(.25, this.freq([79, 84, 88, 91][k]), t, .25, .05, d); }
        else if (n.startsWith('note')) { const k = +n.slice(4); T('triangle', this.freq([60, 64, 67, 71, 74][k]), t, .45, .25, d); T(.25, this.freq([72, 76, 79, 83, 86][k]), t, .3, .05, d); }
    }
  }
};
const pwCache = {};
function pulseWave(c, duty) {
  const k = duty; if (pwCache[k] && pwCache[k].ctx === c) return pwCache[k].w;
  const n = 32, re = new Float32Array(n), im = new Float32Array(n);
  for (let i = 1; i < n; i++) im[i] = 2 / (i * Math.PI) * Math.sin(i * Math.PI * duty);
  const w = c.createPeriodicWave(re, im); pwCache[k] = { ctx: c, w }; return w;
}

// ---- Song generator ----
const SCALES = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], phryg: [0, 1, 3, 5, 7, 8, 10], harm: [0, 2, 3, 5, 7, 8, 11], lydian: [0, 2, 4, 6, 7, 9, 11], penta: [0, 3, 5, 7, 10, 12, 15].map((v, i) => [0, 3, 5, 5, 7, 10, 10][i]) };
// order: which channel appears first when an island's voices return
// channels: 0 lead, 1 bass, 2 drums, 3 pad, 4 arp
const SONGDEF = {
  title: { bpm: 96, root: 62, sc: 'major', prog: [0, 4, 5, 3, 0, 4, 3, 4], style: 'waltz', full: 1, lead: .5, fixed: 'tide', echo: 1 },
  hafen: { bpm: 112, root: 65, sc: 'major', prog: [0, 3, 0, 4, 0, 3, 4, 0], seed: 21, style: 'shanty', lead: .5 },
  hafen_still: { bpm: 66, root: 57, sc: 'minor', prog: [0, 5, 3, 4, 0, 5, 6, 4], seed: 12, style: 'soft', lead: .25, echo: 1 },
  meer: { bpm: 132, root: 62, sc: 'dorian', prog: [0, 0, 6, 6, 0, 3, 6, 0], seed: 29, style: 'shanty', lead: .5, order: [0, 1, 2, 4, 3], echo: 1 },
  bomba: { bpm: 118, root: 57, sc: 'penta', prog: [0, 0, 3, 0, 4, 3, 0, 0], seed: 14, style: 'tribal', lead: .25, order: [0, 1, 3, 4, 2] },
  bombatempel: { bpm: 104, root: 52, sc: 'dorian', prog: [0, 0, 6, 0, 0, 5, 6, 0], seed: 17, style: 'tribal', lead: .125, order: [0, 1, 3, 4, 2], echo: 1 },
  flauten: { bpm: 78, root: 59, sc: 'dorian', prog: [0, 3, 0, 6, 0, 3, 4, 0], seed: 35, style: 'waltz', leadW: 'sine', leadVol: .2, order: [3, 1, 4, 2, 0], echo: 1 },
  geister: { bpm: 72, root: 54, sc: 'harm', prog: [0, 5, 1, 4, 0, 5, 4, 4], seed: 38, style: 'waltz', lead: .125, order: [3, 1, 4, 0, 2], echo: 1 },
  basar: { bpm: 126, root: 60, sc: 'harm', prog: [0, 4, 0, 4, 3, 0, 4, 0], seed: 45, style: 'bounce', full: 1, lead: .25 },
  esse: { bpm: 92, root: 50, sc: 'phryg', prog: [0, 1, 0, 6, 0, 1, 3, 1], seed: 52, style: 'march', lead: .5, bassW: 'sawtooth', order: [2, 1, 0, 4, 3] },
  krater: { bpm: 100, root: 48, sc: 'harm', prog: [0, 0, 1, 1, 5, 4, 0, 4], seed: 56, style: 'drive', lead: .25, bassW: 'sawtooth', order: [2, 1, 0, 4, 3] },
  klirr: { bpm: 88, root: 69, sc: 'major', prog: [0, 5, 3, 4, 0, 2, 3, 4], seed: 64, style: 'waltz', leadW: 'sine', leadVol: .17, arpW: 'sine', order: [0, 3, 1, 2, 4], echo: 1 },
  eishoehle: { bpm: 76, root: 64, sc: 'minor', prog: [0, 5, 2, 6, 0, 3, 5, 4], seed: 66, style: 'soft', leadW: 'triangle', leadVol: .16, arpW: 'sine', order: [0, 3, 1, 2, 4], echo: 1 },
  tacet: { bpm: 84, root: 48, sc: 'minor', prog: [0, 0, 5, 5, 0, 0, 1, 4], seed: 72, style: 'march', full: 1, lead: .125 },
  tiefe: { bpm: 70, root: 60, sc: 'lydian', prog: [0, 1, 0, 4, 5, 1, 3, 4], seed: 78, style: 'soft', leadW: 'sine', leadVol: .2, padW: 'triangle', padVol: .06, order: [4, 1, 0, 2, 3], echo: 1 },
  palast: { bpm: 80, root: 55, sc: 'minor', prog: [0, 5, 3, 6, 0, 5, 1, 4], seed: 85, style: 'slow', leadW: 'triangle', leadVol: .17, padW: 'triangle', padVol: .06, order: [4, 1, 0, 2, 3], echo: 1 },
  sturm: { bpm: 138, root: 50, sc: 'harm', prog: [0, 5, 6, 4, 0, 3, 1, 4], seed: 91, style: 'drive', full: 1, lead: .25, echo: 1 },
  battle: { bpm: 154, root: 57, sc: 'dorian', prog: [0, 0, 6, 6, 3, 3, 4, 4], seed: 171, style: 'drive', full: 1, lead: .25 },
  seabattle: { bpm: 148, root: 62, sc: 'minor', prog: [0, 6, 5, 4, 0, 6, 3, 4], seed: 131, style: 'shanty', full: 1, lead: .5 },
  boss: { bpm: 166, root: 52, sc: 'harm', prog: [0, 0, 1, 0, 5, 5, 4, 4], seed: 183, style: 'drive', full: 1, lead: .5 },
  morrow: { bpm: 140, root: 50, sc: 'minor', prog: [0, 5, 3, 4, 0, 5, 6, 6], seed: 194, style: 'march', full: 1, lead: .5, bassW: 'sawtooth' },
  final: { bpm: 170, root: 50, sc: 'minor', prog: [0, 5, 6, 4, 0, 3, 6, 4], style: 'drive', full: 1, lead: .5, fixed: 'tide', bassW: 'sawtooth' },
  victory: { bpm: 130, root: 60, sc: 'major', prog: [0, 3, 4, 0], seed: 5, style: 'bounce', full: 1, lead: .5 },
  sad: { bpm: 66, root: 57, sc: 'minor', prog: [0, 5, 3, 4, 0, 5, 1, 4], seed: 101, style: 'soft', lead: .25, full: 1, echo: 1 },
  fest: { bpm: 128, root: 60, sc: 'major', prog: [0, 3, 4, 0, 5, 3, 4, 0], seed: 108, style: 'tribal', full: 1, lead: .5 },
  fest2: { bpm: 144, root: 62, sc: 'dorian', prog: [0, 6, 3, 0, 0, 6, 4, 0], seed: 119, style: 'bounce', full: 1, lead: .25 },
  fest3: { bpm: 160, root: 57, sc: 'harm', prog: [0, 5, 3, 4, 0, 1, 4, 0], seed: 127, style: 'drive', full: 1, lead: .5 },
  lullaby: { bpm: 72, root: 60, sc: 'major', prog: [0, 5, 3, 4, 0, 5, 3, 4], style: 'soft', full: 1, lead: .5, fixed: 'nell', echo: 1 },
  gezeiten: { bpm: 74, root: 62, sc: 'major', prog: [0, 4, 5, 3, 0, 4, 3, 4], style: 'soft', full: 1, leadW: 'sine', leadVol: .2, fixed: 'tide', echo: 1 },
  credits: { bpm: 118, root: 62, sc: 'major', prog: [0, 4, 5, 3, 0, 4, 3, 4], style: 'shanty', full: 1, lead: .5, fixed: 'tide', echo: 1 },
  silence: { bpm: 60, root: 48, sc: 'minor', prog: [0, 0, 5, 5], seed: 3, style: 'drone', lead: .125, order: [0, 3, 1, 2, 4], echo: 1 },
};
// "Nells Lied" — the lullaby motif (scale degrees, -1 = rest), 8 bars of 8 eighths
const NELL = [[2, -1, 4, 5, 4, -1, 2, -1], [1, -1, 0, -1, -1, -1, -1, -1], [1, -1, 2, 4, 2, -1, 1, -1], [4, -1, -1, -1, 3, -1, -1, -1],
[2, -1, 4, 5, 7, -1, 6, 5], [4, -1, 2, -1, 4, -1, 5, -1], [4, -1, 2, 1, 0, -1, -1, -1], [-1, -1, -1, -1, -1, -1, -1, -1]];

// "Das Lied der Gezeiten" — rises and falls like a wave
const TIDE = [[0, -1, 2, -1, 4, -1, 7, -1], [6, -1, 4, -1, -1, -1, 2, 3], [4, -1, 5, -1, 4, -1, 2, -1], [3, -1, -1, -1, 2, 1, -1, -1],
[0, -1, 2, -1, 4, -1, 7, 8], [9, -1, 8, -1, 6, -1, 4, -1], [5, -1, 4, 3, 2, -1, 1, -1], [0, -1, -1, -1, -1, -1, -1, -1]];
function buildSong(name) {
  const d = SONGDEF[name] || SONGDEF.village, r = rng(d.seed || 1), sc = SCALES[d.sc];
  const deg = (k, oct = 0) => { const o = Math.floor(k / 7); return d.root + sc[((k % 7) + 7) % 7] + 12 * (o + oct); };
  const Q = d.style === 'waltz' || d.style === 'shanty' ? 12 : 16; const bars = d.prog.length, len = bars * Q, ch = [[], [], [], [], []];
  const add = (c, i, v) => { (ch[c][i] = ch[c][i] || []).push(v); };
  const arpL = d.arpW === 'sine' ? 3 : 1;
  // lead motifs
  const rhythms = Q === 12 ? [[0, 4, 6, 10], [0, 2, 4, 6, 10], [0, 6, 8, 10], [0, 4, 8], [0, 2, 6, 8, 10], [0, 6]] : [[0, 4, 6, 8, 12], [0, 2, 4, 8, 10, 12], [0, 6, 8, 12, 14], [0, 4, 8, 10], [0, 3, 6, 8, 11, 14], [0, 8, 12]];
  const motifs = [];
  for (let m = 0; m < 3; m++) {
    const rh = rhythms[r() * rhythms.length | 0]; let p = 2 + (r() * 3 | 0); const notes = [];
    for (let j = 0; j < rh.length; j++) { p += [-2, -1, -1, 1, 1, 2, 0, 3][r() * 8 | 0]; p = Math.max(-1, Math.min(9, p)); notes.push([rh[j], p, (rh[j + 1] ?? Q) - rh[j]]); }
    motifs.push(notes);
  }
  const form = [0, 0, 1, 2, 0, 0, 1, 2];
  for (let b = 0; b < bars; b++) {
    const c = d.prog[b], base = b * Q;
    // lead
    if (d.fixed) {
      const line = (d.fixed === 'tide' ? TIDE : NELL)[b % 8];
      if (Q === 12) line.forEach((k, j) => { if (k < 0) return; const pos = [0, 1, 3, 4, 6, 7, 9, 10][j]; let e = j + 1; while (e < 8 && line[e] === -1) e++; const end = e < 8 ? [0, 1, 3, 4, 6, 7, 9, 10][e] : 12; add(0, base + pos, [deg(k, 1), Math.min(9, end - pos)]); });
      else line.forEach((k, j) => { if (k < 0) return; let l = 2; while (j + l / 2 < 8 && line[j + l / 2] === -1 && l < 8) l += 2; add(0, base + j * 2, [deg(k, 1), l]); });
    } else if (d.style === 'drone') {
      if (b % 2 === 0) add(0, base, [deg(c + 4, 1), 24]);
    } else {
      const mo = motifs[form[b % 8]], shift = (b % 4 === 3) ? 0 : (c % 3) - 1;
      mo.forEach(([s, p, l]) => add(0, base + s, [deg(p + shift + (b === bars - 1 && s > 8 ? -1 : 0), d.root > 63 ? 0 : 1), l]));
    }
    // bass
    const st = d.style;
    const bassPat = st === 'waltz' ? [0] : st === 'shanty' ? [0, 6] : st === 'tribal' ? [0, 3, 6, 10] : st === 'drive' ? [0, 2, 4, 6, 8, 10, 12, 14] : st === 'walk' ? [0, 4, 8, 12] : st === 'bounce' ? [0, 6, 8, 14] : st === 'march' ? [0, 3, 8, 11] : [0, 8];
    bassPat.forEach((s, j) => add(1, base + s, [deg(c + ((st === 'walk' || st === 'shanty') && j % 2 ? 4 : 0) + ((st === 'drive' && j % 4 === 3) ? 7 : 0), -1), st === 'waltz' ? 10 : st === 'shanty' ? 4 : st === 'drive' ? 2 : (st === 'soft' || st === 'slow' || st === 'drone') ? 8 : 3]));
    // drums
    const dr = st === 'waltz' ? 'k...h...h...' : st === 'shanty' ? 'k..h.hs..h.h' : st === 'tribal' ? (b % 2 ? 'b.tTb.t.b.tTtTtt' : 'b..tb.T.b..tb.Tt') : st === 'drive' ? 'k.h.s.h.k.k.s.hh' : st === 'walk' ? 'k...s...k.k.s...' : st === 'bounce' ? 'k.h.s.hkk.h.s.h.' : st === 'march' ? 'k..k..s.k..k.sss' : st === 'slow' ? 'k.......s.......' : st === 'drone' ? '................' : 'k...h...s...h...';
    [...dr].forEach((x, j) => { if (x !== '.') add(2, base + j, x); });
    // harmony pad
    add(3, base, [deg(c + 2), Q]); add(3, base, [deg(c + 4), Q]);
    // arp
    if (st !== 'drone') for (let j = 0; j < Q; j += (['slow', 'soft', 'waltz', 'tribal', 'shanty'].includes(st)) ? 2 : 1) add(4, base + j, [deg(c + (Q === 12 ? [0, 2, 4, 7, 4, 2][(j / 2 | 0) % 6] : [0, 2, 4, 7][(st === 'tribal' ? j / 2 | 0 : j) % 4]), d.root > 63 ? 0 : 1), arpL]);
  }
  return { bpm: d.bpm, len, ch, full: !!d.full, leadWave: d.leadW || d.lead || .5, leadVol: d.leadVol || .11, bassWave: d.bassW || 'triangle', padWave: d.padW || .25, padVol: d.padVol || .035, arpWave: d.arpW || .125, order: d.order, echo: d.echo, drumVol: 1, q: Q };
}
