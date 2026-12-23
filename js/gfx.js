// ===== Pixel graphics: tiles, people, monsters (all generated in code) =====
const TS = 16;
function cnv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function hash(x, y) { return ((x * 73856093) ^ (y * 19349663)) >>> 0; }

// Adds a 1px dark outline around opaque pixels
function outline(c, col = '#141018') {
  const x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height), p = d.data, w = c.width, h = c.height;
  const o = new Uint8Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    if (p[(j * w + i) * 4 + 3] > 0) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const a = i + dx, b = j + dy;
      if (a >= 0 && b >= 0 && a < w && b < h && p[(b * w + a) * 4 + 3] > 0) { o[j * w + i] = 1; break; }
    }
  }
  x.fillStyle = col;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (o[j * w + i]) x.fillRect(i, j, 1, 1);
  return c;
}

const THEMES = {
  village: { g: ['#5a9e48', '#4a8a3c', '#78bc5c'], w: ['#8f887a', '#6f695e', '#aca596'], f: ['#b08a5a', '#98744a', '#c49c6a'], ground: '.' },
  forest: { g: ['#3d8448', '#2f6a3a', '#56a356'], w: ['#5d5a4a', '#46433a', '#77735f'], f: ['#8c6e48', '#73593a', '#a5845a'], ground: '.' },
  town: { g: ['#62a050', '#4f8a42', '#80bf66'], w: ['#9aa0a8', '#7a8088', '#b8bec6'], f: ['#c9b48a', '#b09c74', '#ddc89e'], ground: '.' },
  cave: { g: ['#4a4562', '#3a3550', '#5e5878'], w: ['#2c2840', '#1e1b2c', '#403a58'], f: ['#4a4562', '#3a3550', '#5e5878'], ground: 'g' },
  desert: { g: ['#e0c07a', '#c9a862', '#f0d496'], w: ['#b88a58', '#9a7046', '#d2a36c'], f: ['#e0c07a', '#c9a862', '#f0d496'], ground: 's' },
  temple: { g: ['#c8a86a', '#a88a52', '#dcc088'], w: ['#8a6a44', '#6e5234', '#a8845a'], f: ['#c8a86a', '#a88a52', '#dcc088'], ground: 'm' },
  tower: { g: ['#c8d8ee', '#a8bcd8', '#e8f0fc'], w: ['#7c8cb0', '#5e6c92', '#9cacd0'], f: ['#c8d8ee', '#a8bcd8', '#e8f0fc'], ground: 'c' },
  cathedral: { g: ['#3a3450', '#2c273e', '#4c4566'], w: ['#5a5070', '#40384f', '#766a90'], f: ['#3a3450', '#2c273e', '#4c4566'], ground: 'm' },
  jungle: { g: ['#2f8a4a', '#1f6a3a', '#58b45a'], w: ['#7a6a4a', '#5a4c34', '#9a8a64'], f: ['#9a7a4a', '#7c6038', '#b8965e'], ground: '.', roof: ['#c8a050', '#9a7830', '#e8c878'] },
  moor: { g: ['#6a8a7a', '#54746a', '#88a894'], w: ['#5a6270', '#444a58', '#788290'], f: ['#8a8a80', '#70706a', '#a4a498'], ground: '.', roof: ['#4a5a78', '#36425c', '#667a9c'] },
  lava: { g: ['#5a4048', '#46303a', '#74545a'], w: ['#3a2630', '#28181f', '#583a44'], f: ['#6a4a4a', '#54383a', '#84605c'], ground: 'g', roof: ['#8a3a2a', '#64261c', '#b0583c'], liq: ['#e0501a', '#b8340e', '#ffb040', '#ffe080'] },
  ice: { g: ['#e4eef8', '#c4d6ea', '#ffffff'], w: ['#7aa0c8', '#587ea8', '#a8c8e8'], f: ['#c8dcf0', '#a8c0dc', '#e4f0fc'], ground: '/', roof: ['#5a7ab0', '#42609a', '#84a0d0'], liq: ['#1e4a7a', '#183e6a', '#4a80b0', '#8ab8dc'] },
  deep: { g: ['#2a6a80', '#205668', '#3e8698'], w: ['#2a4470', '#1c3054', '#44649a'], f: ['#4a8a94', '#386e7a', '#68a8ae'], ground: 's', sand: ['#3a7a8c', '#2e6476', '#569aa6'], roof: ['#8a5a9a', '#6a4278', '#b07ec0'], liq: ['#0c1c3c', '#091630', '#1e3a68', '#2e5288'] },
  sea: { g: ['#5aa050', '#488a42', '#7abc68'], w: ['#7a7888', '#5e5c6e', '#9a98a8'], f: ['#b08a5a', '#98744a', '#c49c6a'], ground: '.', liq: ['#2a78b8', '#2670ae', '#5aa6dc', '#a0d4f4'] },
  ship: { g: ['#a8784a', '#8a6038', '#c4945e'], w: ['#6a4428', '#4e301a', '#8a5e3a'], f: ['#a8784a', '#8a6038', '#c4945e'], ground: '+' },
  dark: { g: ['#3a3e52', '#2c3044', '#4c5068'], w: ['#22243a', '#181a2a', '#363a56'], f: ['#3a3e52', '#2c3044', '#4c5068'], ground: '+' },
  storm: { g: ['#4a5a80', '#3a4868', '#6478a0'], w: ['#34406a', '#262e50', '#505e90'], f: ['#4a5a80', '#3a4868', '#6478a0'], ground: 'm', liq: ['#16224a', '#101a3a', '#3a5090', '#7a94d0'] },
  interior: { g: ['#b08a5a', '#98744a', '#c49c6a'], w: ['#d8c8a8', '#b8a888', '#ece0c4'], f: ['#b08a5a', '#98744a', '#c49c6a'], ground: '_' },
};
const SOLID = new Set('t#~hrdxo"kquyizaw %T(&)'.split(''));

// paving stones per region (everything else keeps the cloud floor)
const PAVE = { desert: ['#c89a62', '#a87a48', '#dcb47e'], lava: ['#6e5a5e', '#4c3c42', '#867076'], dark: ['#3a3550', '#28243a', '#4a4464'], deep: ['#8aa8b8', '#6a8a9e', '#a8c4d0'], storm: ['#585a8c', '#40426c', '#7476a8'], tower: ['#8a8494', '#6a6476', '#a49eae'], ice: ['#a8bcd4', '#8aa2be', '#c4d4e6'] };
function drawGround(x, th, kind, r) {
  const T = THEMES[th];
  if (kind === '.' || kind === ',') {
    x.fillStyle = T.g[0]; x.fillRect(0, 0, 16, 16);
    for (let i = 0; i < 10; i++) { x.fillStyle = r() < .5 ? T.g[1] : T.g[2]; x.fillRect(r() * 16 | 0, r() * 16 | 0, 1, 2); }
  } else if (kind === 's') {
    const sd = T.sand || ['#e0c07a', '#c9a862', '#f2d8a0'];
    x.fillStyle = sd[0]; x.fillRect(0, 0, 16, 16);
    for (let i = 0; i < 12; i++) { x.fillStyle = r() < .5 ? sd[1] : sd[2]; x.fillRect(r() * 16 | 0, r() * 16 | 0, 2, 1); }
  } else if (kind === 'g') {
    x.fillStyle = T.g[0]; x.fillRect(0, 0, 16, 16);
    for (let i = 0; i < 6; i++) { x.fillStyle = r() < .5 ? T.g[1] : T.g[2]; x.fillRect(r() * 15 | 0, r() * 15 | 0, 2, 2); }
  } else if (kind === 'm') {
    x.fillStyle = T.g[0]; x.fillRect(0, 0, 16, 16);
    x.fillStyle = T.g[1]; x.fillRect(0, 15, 16, 1); x.fillRect(15, 0, 1, 16);
    x.fillStyle = T.g[2]; x.fillRect(0, 0, 15, 1); x.fillRect(0, 0, 1, 15);
    if (r() < .3) { x.fillStyle = T.g[1]; x.fillRect(4 + r() * 6 | 0, 4 + r() * 6 | 0, 3, 1); }
  } else if (kind === 'c' && PAVE[th]) {
    const c = PAVE[th]; x.fillStyle = c[0]; x.fillRect(0, 0, 16, 16);
    x.fillStyle = c[1]; x.fillRect(0, 7, 16, 1); x.fillRect(0, 15, 16, 1); x.fillRect(7, 0, 1, 7); x.fillRect(15, 8, 1, 7);
    x.fillStyle = c[2]; x.fillRect(0, 0, 7, 1); x.fillRect(8, 0, 8, 1); x.fillRect(0, 8, 15, 1);
    if (r() < .35) { x.fillStyle = c[1]; x.fillRect(2 + r() * 10 | 0, 2 + r() * 10 | 0, 3, 1); }
  } else if (kind === 'c') {
    x.fillStyle = '#d4e2f4'; x.fillRect(0, 0, 16, 16);
    x.fillStyle = '#eef4fc'; for (let i = 0; i < 3; i++) { const a = r() * 12 | 0, b = r() * 12 | 0; x.fillRect(a, b, 5, 2); x.fillRect(a + 1, b - 1, 3, 1); }
    x.fillStyle = '#b4c6e2'; x.fillRect(0, 15, 16, 1);
  } else if (kind === '/') {
    x.fillStyle = '#e4eef8'; x.fillRect(0, 0, 16, 16);
    for (let i = 0; i < 7; i++) { x.fillStyle = r() < .6 ? '#cadbee' : '#ffffff'; x.fillRect(r() * 14 | 0, r() * 15 | 0, 3, 1); }
  } else if (kind === '+') {
    x.fillStyle = T.g[0]; x.fillRect(0, 0, 16, 16);
    x.fillStyle = T.g[1]; for (let i = 0; i < 4; i++) x.fillRect(0, i * 4 + 3, 16, 1);
    x.fillRect(r() * 14 | 0, 0, 1, 3); x.fillRect(r() * 14 | 0, 8, 1, 3); x.fillStyle = T.g[2]; x.fillRect(0, 4, 16, 1); x.fillRect(0, 12, 16, 1);
  } else if (kind === '_') {
    x.fillStyle = '#b08a5a'; x.fillRect(0, 0, 16, 16);
    x.fillStyle = '#98744a'; x.fillRect(0, 7, 16, 1); x.fillRect(0, 15, 16, 1);
    x.fillRect((r() * 14 | 0), 0, 1, 7); x.fillRect((r() * 14 | 0), 8, 1, 7);
    x.fillStyle = '#c49c6a'; x.fillRect(0, 0, 16, 1); x.fillRect(0, 8, 16, 1);
  }
}

function makeTile(ch, th, v, frame) {
  const c = cnv(16, 16), x = c.getContext('2d'), r = rng(v * 977 + ch.charCodeAt(0) * 31 + 7), T = THEMES[th];
  const base = () => drawGround(x, th, T.ground, r);
  const P = (col, a, b, w = 1, h = 1) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
  const LQ = T.liq || ['#2e6ab0', '#2a5ea0', '#6aa6e6', '#9ac6f6'];
  const liquid = () => { P(LQ[0], 0, 0, 16, 16); P(LQ[1], 0, 8, 16, 8); const o = frame * 4; for (let i = 0; i < 3; i++) { const b = 3 + i * 5, q = (2 + o + i * 5 + v * 3) % 16; P(LQ[2], q, b, 5, 1); P(LQ[3], (q + 1) % 16, b, 2, 1); } };
  switch (ch) {
    case '/': drawGround(x, th, '/', r); break;
    case '+': drawGround(x, th, '+', r); break;
    case '*': P('#a8d8f4', 0, 0, 16, 16); P('#c8ecff', 1, 1, 14, 6); P('#8ac0e4', 0, 15, 16, 1); P('#8ac0e4', 15, 0, 1, 16); P('#ffffff', 3 + v * 3, 3, 4, 1); P('#ffffff', 2 + v * 3, 4, 2, 1); P('#ffffff', 9 - v, 10, 3, 1); break;
    case 'e': { const sd = th === 'lava' ? ['#7a5048', '#5e3a36', '#946a58'] : th === 'deep' ? ['#4a8a94', '#386e7a', '#68a8ae'] : ['#b89a68', '#9a7e50', '#d0b684']; P(sd[0], 0, 0, 16, 16); for (let i = 0; i < 8; i++) P(sd[1 + (r() * 2 | 0)], r() * 14 | 0, r() * 15 | 0, 3, 1); P(sd[1], 0, 0, 16, 1); if (v === 1) { P('#f4c0d0', 9, 10, 2, 2); } if (v === 2 && th !== 'lava') P('#3a8a5a', 4, 5, 1, 4); break; }
    case 'l': liquid(); P('#6a4a28', 1, 1, 14, 13); for (let i = 0; i < 3; i++) { P('#a87a48', 1, 1 + i * 5, 14, 3); P('#c89a62', 1, 1 + i * 5, 14, 1); } P('#e8dcc0', 3, 1, 1, 13); P('#e8dcc0', 12, 1, 1, 13); break;
    case '(': { const sd = th === 'lava' ? ['#3a2630', '#28181f'] : ['#4a4a58', '#363644']; P(sd[0], 0, 0, 16, 16); P(sd[1], 0, 0, 16, 5); for (let i = 0; i < 5; i++) P(sd[1], r() * 14 | 0, 5 + r() * 10 | 0, 3, 1); P('#5a4024', 3, 9, 10, 2); P('#5a4024', 5, 12, 9, 1); break; }
    case ';': liquid(); P('#6a6470', 3, 6, 5, 5); P('#8c8694', 3, 6, 4, 2); P('#6a6470', 9, 9, 4, 4); P('#8c8694', 9, 9, 3, 1); P('#ffffff', 2, 11, 6, 1); P('#ffffff', 8, 13, 6, 1); break;
    case '!': P('#1a2c54', 0, 0, 16, 16); P('#142246', 0, 8, 16, 8); for (let i = 0; i < 3; i++) { const q = (i * 6 + frame * 5 + v * 4) % 16; P('#5a7ab8', q, 2 + i * 5, 6, 2); P('#e0ecff', q + 1, 2 + i * 5, 3, 1); } break;
    case '&': if (th === 'sea' || th === 'ice') { liquid(); P('#b4d4ec', 1, 2, 13, 11); P('#e8f6ff', 2, 2, 11, 6); P('#ffffff', 3, 3, 5, 1); P('#8ab0d0', 1, 12, 13, 1); }
      else { base(); const cc = [['#f06a8a', '#c04468'], ['#f0a040', '#c07424'], ['#b07af0', '#8450c0']][v]; P(cc[1], 7, 4, 3, 12); P(cc[0], 6, 3, 2, 12); P(cc[0], 2, 5, 2, 6); P(cc[0], 2, 10, 5, 2); P(cc[0], 12, 2, 2, 7); P(cc[0], 8, 8, 5, 2); P('#ffffff', 6, 3); P('#ffffff', 12, 2); P('#ffffff', 2, 5); } break;
    case ')': base(); P('#5a3a20', 3, 2, 10, 13); P('#9a6a3a', 4, 2, 8, 13); P('#b8864e', 5, 2, 2, 13); P('#4a4a5a', 3, 4, 10, 1); P('#4a4a5a', 3, 11, 10, 1); P('#6a4424', 4, 1, 8, 2); break;
    case '.': drawGround(x, th, T.ground === '.' ? '.' : T.ground, r); break;
    case ',': drawGround(x, th, '.', r);
      for (let i = 0; i < 5; i++) { const a = 1 + i * 3, b = 6 + (r() * 4 | 0); P(T.g[1], a, b, 2, 16 - b); P(T.g[2], a, b, 1, 3); }
      break;
    case 'f': drawGround(x, th, '.', r);
      for (let i = 0; i < 3; i++) { const a = 2 + r() * 11 | 0, b = 2 + r() * 11 | 0, col = ['#f4e04a', '#f06a8a', '#ffffff', '#8ab4ff'][r() * 4 | 0]; P(col, a - 1, b, 3, 1); P(col, a, b - 1, 1, 3); P('#c08020', a, b); }
      break;
    case 's': drawGround(x, th, 's', r); break;
    case 'g': drawGround(x, th, 'g', r); break;
    case 'm': drawGround(x, th, 'm', r); break;
    case 'c': drawGround(x, th, 'c', r); break;
    case '_': drawGround(x, th, '_', r); break;
    case ':':
      P('#b8986a', 0, 0, 16, 16);
      for (let i = 0; i < 8; i++) P(r() < .5 ? '#9c7c50' : '#cfb084', r() * 15 | 0, r() * 15 | 0, 2, 1);
      if (th === 'town' || th === 'cathedral') { P('#a8a8a8', 0, 0, 16, 16); P('#888', 0, 7, 16, 1); P('#888', 0, 15, 16, 1); P('#888', 7, 0, 1, 7); P('#888', 3, 8, 1, 7); P('#888', 11, 8, 1, 7); P('#c4c4c4', 0, 0, 7, 1); P('#c4c4c4', 8, 8, 3, 1); }
      break;
    case 't': base();
      if (th === 'jungle') { P('#6a4a28', 7, 7, 2, 9); P('#8a6438', 7, 7, 1, 9); P('#1f7a3a', 1, 4, 14, 3); P('#1f7a3a', 0, 6, 3, 3); P('#1f7a3a', 13, 6, 3, 3); P('#46a850', 3, 2, 10, 3); P('#46a850', 1, 4, 5, 1); P('#7ad06a', 5, 2, 4, 1); P('#8a5a2a', 6, 7, 2, 2); break; }
      if (th === 'ice') { P('#5a4030', 7, 13, 2, 3); for (let i = 0; i < 4; i++) { P('#2a6a6a', 6 - i * 1.5 | 0, 1 + i * 3, 4 + i * 3, 3); P('#ffffff', 6 - i * 1.5 | 0, 1 + i * 3, 3 + i * 2, 1); } break; }
      if (th === 'lava') { P('#1e1418', 7, 4, 2, 12); P('#1e1418', 3, 5, 5, 1); P('#1e1418', 3, 2, 1, 3); P('#1e1418', 9, 7, 4, 1); P('#1e1418', 12, 3, 1, 4); P('#f07030', 7, 11); P('#f07030', 8, 7); break; }
      if (th === 'deep') { for (let i = 0; i < 3; i++) { const a = 3 + i * 4; P('#2a8a5a', a, 2 + i * 2 % 3, 2, 14); P('#54b87a', a, 2 + i * 2 % 3, 1, 14); P('#2a8a5a', a - 1, 5 + i, 1, 3); P('#2a8a5a', a + 2, 9 - i, 1, 3); } break; }
      if (th === 'moor') { P('#3a3430', 7, 8, 2, 8); x.fillStyle = '#3e5e58'; x.beginPath(); x.ellipse(8, 6, 6, 6, 0, 0, 7); x.fill(); x.fillStyle = '#567a70'; x.beginPath(); x.ellipse(7, 4, 4, 3, 0, 0, 7); x.fill(); break; }
      P('#5a3a22', 6, 11, 4, 5); P('#7a522e', 7, 11, 1, 5);
      x.fillStyle = th === 'desert' ? '#6a9a3a' : '#2e6a34'; x.beginPath(); x.arc(8, 7, 7, 0, 7); x.fill();
      x.fillStyle = th === 'desert' ? '#8aba4a' : '#3f8a44'; x.beginPath(); x.arc(7, 6, 5, 0, 7); x.fill();
      x.fillStyle = th === 'desert' ? '#aad46a' : '#5aa85a'; x.beginPath(); x.arc(6, 4, 2.5, 0, 7); x.fill();
      break;
    case 'T': base(); // dead gray tree
      P('#5c5650', 7, 4, 2, 12); P('#5c5650', 3, 5, 4, 1); P('#5c5650', 9, 3, 4, 1); P('#5c5650', 4, 2, 1, 3); P('#5c5650', 12, 1, 1, 3); P('#7a746c', 7, 4, 1, 12);
      break;
    case '"': base(); x.fillStyle = '#2f7a3a'; x.beginPath(); x.arc(8, 9, 6.5, 0, 7); x.fill(); x.fillStyle = '#4a9a4a'; x.beginPath(); x.arc(7, 8, 4, 0, 7); x.fill(); P('#d04040', 5, 7); P('#d04040', 10, 10); break;
    case 'o': base(); x.fillStyle = '#6a6470'; x.beginPath(); x.ellipse(8, 10, 7, 5.5, 0, 0, 7); x.fill(); x.fillStyle = '#8c8694'; x.beginPath(); x.ellipse(7, 8, 4.5, 3, 0, 0, 7); x.fill(); P('#aaa4b0', 5, 6, 3, 1); break;
    case 'z': base(); P('#3a8a3a', 6, 2, 4, 14); P('#3a8a3a', 2, 6, 2, 5); P('#3a8a3a', 2, 10, 4, 2); P('#3a8a3a', 12, 4, 2, 5); P('#3a8a3a', 10, 8, 4, 2); P('#5aaa4a', 7, 2, 1, 13); P('#f06a8a', 7, 1, 2, 1); break;
    case '#': {
      P(T.w[1], 0, 0, 16, 16);
      for (let row = 0; row < 4; row++) for (let col = -1; col < 3; col++) { const a = col * 8 + (row % 2) * 4, b = row * 4; P(T.w[0], a + 1, b + 1, 6, 2); P(T.w[2], a + 1, b + 1, 6, 1); }
      if (['cave', 'lava', 'ice', 'deep'].includes(th)) { P(T.w[1], 0, 0, 16, 16); x.fillStyle = T.w[0]; x.beginPath(); x.moveTo(0, 16); x.lineTo(3 + r() * 3, 2 + r() * 4); x.lineTo(8, 6 + r() * 4); x.lineTo(12 + r() * 2, 1 + r() * 4); x.lineTo(16, 16); x.fill(); x.fillStyle = T.w[2]; x.fillRect(4, 6, 2, 2); x.fillRect(11, 5, 1, 3); }
      if (th === 'ship' || th === 'dark') { P(T.w[1], 0, 0, 16, 16); for (let i = 0; i < 4; i++) { P(T.w[0], i * 4, 0, 3, 16); P(T.w[2], i * 4, 0, 1, 16); } P(T.w[1], 0, 13, 16, 2); }
      if (th === 'jungle') { P(T.w[1], 0, 0, 16, 16); P(T.w[0], 1, 1, 14, 6); P(T.w[0], 0, 9, 7, 6); P(T.w[0], 8, 9, 8, 6); P(T.w[2], 1, 1, 14, 1); P('#46a850', v * 4, 0, 4, 2); P('#46a850', v * 4 + 1, 2, 1, 3); }
      if (th === 'tower') { P('#7c8cb0', 0, 0, 16, 16); P('#9cacd0', 0, 0, 16, 2); P('#5e6c92', 0, 14, 16, 2); P('#5e6c92', 7, 2, 2, 12); }
      break;
    }
    case 'i': base(); P('#000', 4, 14, 8, 2); P(T.w[1], 4, 1, 8, 14); P(T.w[0], 5, 1, 4, 14); P(T.w[2], 5, 1, 1, 14); P(T.w[2], 3, 0, 10, 2); P(T.w[1], 3, 13, 10, 2); break;
    case '~': liquid(); break;
    case 'b': P(LQ[0], 0, 0, 16, 16); P('#8a6238', 0, 1, 16, 14); for (let i = 0; i < 4; i++) { P('#6a4a28', i * 4, 1, 1, 14); P('#a87a48', i * 4 + 1, 1, 3, 1); } P('#4a3418', 0, 1, 16, 1); P('#4a3418', 0, 14, 16, 1); break;
    case 'h': P('#e8dcc0', 0, 0, 16, 16); P('#7a5432', 0, 0, 16, 2); P('#7a5432', 0, 14, 16, 2); P('#7a5432', 0, 0, 2, 16); P('#c8bca0', 2, 2, 12, 1); break;
    case 'w': P('#e8dcc0', 0, 0, 16, 16); P('#7a5432', 0, 0, 16, 2); P('#7a5432', 0, 14, 16, 2); P('#7a5432', 0, 0, 2, 16); P('#5a3a20', 4, 4, 8, 7); P('#8ac8f0', 5, 5, 6, 5); P('#5a3a20', 7, 5, 1, 5); P('#5a3a20', 5, 7, 6, 1); P('#c8e8ff', 5, 5, 2, 1); break;
    case 'r': {
      const rc = T.roof ? T.roof : th === 'town' ? ['#3a6ab0', '#2a4f8a', '#5a8ad0'] : th === 'desert' ? ['#c87a48', '#a05a30', '#e09a68'] : ['#b84a3a', '#8a3428', '#d86a52'];
      P(rc[1], 0, 0, 16, 16); for (let row = 0; row < 4; row++) for (let col = -1; col < 3; col++) { const a = col * 8 + (row % 2) * 4; P(rc[0], a + 1, row * 4, 6, 3); P(rc[2], a + 1, row * 4, 6, 1); }
      break;
    }
    case 'd': P('#e8dcc0', 0, 0, 16, 16); P('#7a5432', 0, 0, 16, 2); P('#5a3a20', 3, 2, 10, 14); P('#8a5a30', 4, 3, 8, 13); P('#6a4424', 7, 3, 1, 13); P('#f0c040', 10, 9, 1, 2); break;
    case 'x': base(); P('#8a6238', 0, 5, 16, 2); P('#8a6238', 0, 10, 16, 2); P('#6a4424', 2, 3, 2, 12); P('#6a4424', 11, 3, 2, 12); P('#a87a48', 2, 3, 2, 1); P('#a87a48', 11, 3, 2, 1); break;
    case 'k': drawGround(x, th, T.ground, r); P('#40e0f0', 6, 2, 4, 12); P('#a0f4ff', 7, 3, 1, 9); P('#2090c0', 9, 4, 1, 10); P('#40e0f0', 2, 8, 3, 6); P('#40e0f0', 11, 6, 3, 8); P('#a0f4ff', 12, 7, 1, 4); break;
    case 'p': drawGround(x, th, T.ground, r); P('#3a3050', 2, 2, 12, 12); P('#8a7aa8', 3, 3, 10, 10); P('#b0a0d0', 3, 3, 10, 1); P('#f0d050', 7, 7, 2, 2); break;
    case 'q': drawGround(x, th, T.ground, r); P('#6a4424', 1, 3, 14, 11); P('#a8784a', 1, 3, 14, 6); P('#c49464', 1, 3, 14, 1); P('#4a2c14', 2, 12, 2, 4); P('#4a2c14', 12, 12, 2, 4); break;
    case 'u': P('#5a3a20', 0, 0, 16, 16); for (let s = 0; s < 3; s++) { P('#3a2410', 1, 1 + s * 5, 14, 4); for (let b = 0; b < 6; b++) P(['#c04040', '#4060c0', '#40a060', '#d0a040'][(b + s) % 4], 2 + b * 2, 2 + s * 5, 1, 3); } break;
    case 'y': drawGround(x, th, T.ground, r); P('#6a4424', 1, 1, 14, 15); P('#f4f0e8', 2, 2, 12, 4); P('#4a7ac8', 2, 6, 12, 9); P('#6a9ae8', 2, 6, 12, 2); break;
    case 'n': drawGround(x, th, T.ground, r); P('#a83a3a', 0, 1, 16, 14); P('#d8a040', 1, 2, 14, 1); P('#d8a040', 1, 12, 14, 1); P('#c85050', 2, 4, 12, 7); break;
    case 'a': drawGround(x, th, T.ground, r); P('#6a5a7a', 1, 5, 14, 10); P('#8a7a9a', 1, 5, 14, 2); P('#f0d050', 3, 7, 10, 1); P('#4a3a5a', 1, 14, 14, 2); break;
    case 'j': drawGround(x, th, T.ground, r); for (let i = 0; i < 4; i++) { P(T.w[1], 1, i * 4, 14, 4); P(T.w[2], 1, i * 4, 14, 1); } break;
    case ' ': { if (th === 'deep') { P('#0a1838', 0, 0, 16, 16); if (r() < .3) P('#1e3a68', r() * 14 | 0, r() * 14 | 0, 2, 2); break; } P('#0c0a1c', 0, 0, 16, 16); if (r() < .4) P('#ffffff', r() * 16 | 0, r() * 16 | 0); if (r() < .2) P('#a0b0ff', r() * 16 | 0, r() * 16 | 0); break; }
    case '%': P('#0c0a1c', 0, 0, 16, 16); P('#d4e2f4', 0, 0, 16, 5); P('#b4c6e2', 0, 5, 16, 2); P('#8494b4', 0, 7, 16, 1); break;
    case '^': case 'v': case '<': case '>': {
      drawGround(x, th, 'c', r); P('#a0d0f0', 1, 1, 14, 14);
      const pts = { '^': [[8, 3], [4, 8], [12, 8]], 'v': [[8, 13], [4, 8], [12, 8]], '<': [[3, 8], [8, 4], [8, 12]], '>': [[13, 8], [8, 4], [8, 12]] }[ch];
      x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(...pts[0]); x.lineTo(...pts[1]); x.lineTo(...pts[2]); x.fill();
      const off = frame * 2; x.fillStyle = '#e0f4ff';
      if (ch === '^' || ch === 'v') { P('#e0f4ff', 7, ch === '^' ? 8 + off : 4 + off, 2, 4); } else { P('#e0f4ff', ch === '<' ? 8 + off : 4 + off, 7, 4, 2); }
      break;
    }
    default: drawGround(x, th, T.ground, r);
  }
  return c;
}

const tileCache = {};
function tileImg(ch, th, tx, ty, t) {
  const v = hash(tx, ty) % 3, fr = ('~l;!&'.includes(ch) || '^v<>'.includes(ch)) ? (Math.floor(t * 2.5) % 2) : 0;
  const k = ch + th + v + fr;
  return tileCache[k] || (tileCache[k] = makeTile(ch, th, v, fr));
}

// ---- People ----
const personCache = {};
function personSprite(o, dir, frame) {
  const k = JSON.stringify(o) + dir + frame;
  if (personCache[k]) return personCache[k];
  const c = cnv(16, 16), x = c.getContext('2d');
  const P = (col, a, b, w = 1, h = 1) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
  const skin = o.skin || '#f0c8a0', hair = o.hair || '#5a3a22', shirt = o.shirt || '#4a7ac8', pants = o.pants || '#3a3a5a', shoe = '#2a1e18';
  const side = dir === 'l' || dir === 'r';
  const bob = frame === 1 || frame === 3 ? 1 : 0;
  // legs
  const legY = 13;
  if (side) {
    const a = frame === 1 ? -1 : frame === 3 ? 1 : 0;
    P(pants, 6 + a, legY, 2, 2); P(pants, 8 - a, legY, 2, 2); P(shoe, 6 + a, 15, 2, 1); P(shoe, 8 - a, 15, 2, 1);
  } else {
    const l = frame === 1 ? 1 : 0, rr = frame === 3 ? 1 : 0;
    P(pants, 5, legY, 2, 2 - l); P(pants, 9, legY, 2, 2 - rr); P(shoe, 5, 15 - l, 2, 1); P(shoe, 9, 15 - rr, 2, 1);
  }
  const y0 = -bob;
  // body
  if (o.robe) { P(shirt, 4, 8 + y0, 8, 6 + bob); P(o.robe, 4, 12 + y0, 8, 2); }
  else { P(shirt, 4, 8 + y0, 8, 4); P(pants, 4, 12 + y0, 8, 1); }
  if (o.belt) P(o.belt, 4, 11 + y0, 8, 1);
  if (o.cape) { if (dir === 'u') P(o.cape, 3, 8 + y0, 10, 6); else if (side) P(o.cape, dir === 'r' ? 3 : 10, 8 + y0, 3, 6); else { P(o.cape, 3, 8 + y0, 1, 6); P(o.cape, 12, 8 + y0, 1, 6); } }
  // arms
  if (!side) { const sw = frame === 1 ? 1 : frame === 3 ? -1 : 0; P(shirt, 3, 8 + y0, 1, 3); P(shirt, 12, 8 + y0, 1, 3); P(skin, 3, 11 + y0 + sw, 1, 1); P(skin, 12, 11 + y0 - sw, 1, 1); }
  else { const sw = frame === 1 ? -1 : frame === 3 ? 1 : 0; P(shirt, 7 + sw, 9 + y0, 2, 2); P(skin, 7 + sw, 11 + y0, 2, 1); }
  // head
  P(skin, 4, 2 + y0, 8, 6);
  const hs = o.style || 'short';
  if (hs !== 'bald') P(hair, 4, 1 + y0, 8, 2);
  else P(skin, 5, 1 + y0, 6, 1);
  if (dir === 'd') {
    if (hs !== 'bald') { P(hair, 4, 3 + y0, 1, 2); P(hair, 11, 3 + y0, 1, 2); }
    if (hs === 'long') { P(hair, 3, 3 + y0, 1, 7); P(hair, 12, 3 + y0, 1, 7); }
    if (hs === 'spiky') { P(hair, 5, 0 + y0, 1, 1); P(hair, 8, 0 + y0, 1, 1); P(hair, 10, 0 + y0, 1, 1); P(hair, 5, 3 + y0, 2, 1); }
    P('#1a1420', 6, 5 + y0, 1, 1); P('#1a1420', 9, 5 + y0, 1, 1);
    if (o.eyes) { P(o.eyes, 6, 5 + y0); P(o.eyes, 9, 5 + y0); }
    P('#d89880', 5, 6 + y0, 1, 1); P('#d89880', 10, 6 + y0, 1, 1);
    if (o.beard) P(o.beard, 5, 6 + y0, 6, 2);
  } else if (dir === 'u') {
    P(hair, 4, 1 + y0, 8, 6); if (hs === 'long') P(hair, 4, 7 + y0, 8, 3);
    if (hs === 'bald') P(skin, 4, 1 + y0, 8, 6);
  } else {
    const f = dir === 'r';
    P(hair, f ? 4 : 8, 1 + y0, 4, 5);
    if (hs === 'long') P(hair, f ? 4 : 9, 6 + y0, 3, 4);
    if (hs === 'spiky') P(hair, f ? 3 : 12, 2 + y0, 1, 2);
    P('#1a1420', f ? 10 : 5, 5 + y0, 1, 1);
    if (o.beard) P(o.beard, f ? 8 : 4, 6 + y0, 4, 2);
  }
  if (o.hat) { P(o.hat, 3, 1 + y0, 10, 1); P(o.hat, 5, -1 + y0 < 0 ? 0 : y0, 6, 2); }
  if (o.hood) { P(o.hood, 3, 1 + y0, 10, 2); P(o.hood, 3, 3 + y0, 1, 5); P(o.hood, 12, 3 + y0, 1, 5); if (dir === 'u') P(o.hood, 4, 1 + y0, 8, 6); }
  personCache[k] = outline(c);
  return c;
}

// ---- Monsters: 16x16 string art + palettes ----
const MSPR = {
  slime: [
    '................', '................', '................', '................',
    '.......ll.......', '.....llbbbb.....', '....lbbbbbbbb...', '...lbbbbbbbbbb..',
    '..lbbwwbbbbwwbb.', '..bbbwkbbbbwkbb.', '.bbbbbbbbbbbbbbd', '.bbbbbbkkkbbbbbd',
    '.bbbbbbbbbbbbbdd', '..bbbbbbbbbbbdd.', '...ddddddddddd..', '................'],
  bat: [
    '................', '................', '................', '.d............d.',
    '.dd....b.b...dd.', '.ddd..bbbbb.ddd.', '.dddd.bwbwb.ddd.', '.ddddbbbbbbbddd.',
    '..ddddbkkkbdddd.', '..dddd.bbb.ddd..', '...dd..b.b..dd..', '....d.......d...',
    '................', '................', '................', '................'],
  wolf: [
    '................', '................', '..d.d...........', '..ddd...........',
    '.dbbbd..........', '.bwkbbd.........', 'bbbbbbbbbbbbbd..', 'kbbbbbbbbbbbbbd.',
    '.bbbllbbbbbbbbbd', '..bbbbbbbbbbbb.d', '...bbbbbbbbbbb..', '...bb.bb..bb.bb.',
    '...bb.bb..bb.bb.', '...dd.dd..dd.dd.', '................', '................'],
  shroom: [
    '................', '.....rrrrrr.....', '...rrwwrrrrrr...', '..rrrwwrrrwwrr..',
    '.rrrrrrrrrwwrrr.', '.rrwwrrrrrrrrrr.', '.ddddddddddddddd', '....llllllll....',
    '....lkllllkl....', '....llllllll....', '....llkkkkll....', '.....llllll.....',
    '....bb....bb....', '....bb....bb....', '................', '................'],
  golem: [
    '................', '.....dddddd.....', '....dbbbbbbd....', '....bbwbbwbb....',
    '....bbkbbkbb....', '..ddbbbbbbbbdd..', '.dbbbbbllbbbbbd.', '.bbbdbbllbbdbbb.',
    '.bbb.bbbbbbb.bbb', '.ll..bbbbbbb..ll', '.ll..dbbbbbd..ll', '.....bb...bb....',
    '.....bb...bb....', '....ddd...ddd...', '................', '................'],
  crab: [
    '................', '................', '.ll..........ll.', 'lbbl........lbbl',
    'lbb..........bbl', '.bl..w....w..lb.', '..b..k....k..b..', '...bbbbbbbbbbb..',
    '..bbbbllllbbbbb.', '.bbbbbbbbbbbbbbb', '.bbbbbbbbbbbbbbb', '..ddddddddddddd.',
    '..d.d.d...d.d.d.', '.d..d..d.d..d..d', '................', '................'],
  worm: [
    '................', '.....bbbb.......', '....bbbbbb......', '...bwkbbwkb.....',
    '...bbbbbbbb.....', '...brrrrrrb.....', '....bbbbbb......', '.....lbbbb......',
    '.....bbbbbl.....', '......bbbbbb....', '.......lbbbbb...', '........bbbbbb..',
    '.........lbbbbd.', '..........bbbdd.', '...........ddd..', '................'],
  scorp: [
    '................', '..........bb....', '...........bb...', '............b...',
    '...........bb...', '..........bb....', '.l.......bb.....', 'lbl..bbbbbb...l.',
    '.b..bbbbbbbbb.lbl', '..bbwkbbbbbbbb.b.', '...bbbbbbbbbbbb..', '....dbdbdbdbd....',
    '...d.d.d.d.d.d..', '................', '................', '................'],
  ghost: [
    '................', '.....llllll.....', '....lbbbbbbl....', '...lbbbbbbbbl...',
    '...bbkkbbkkbb...', '...bbkkbbkkbb...', '...bbbbbbbbbb...', '...bbbbkkbbbb...',
    '...bbbbkkbbbb...', '...bbbbbbbbbb...', '...bbbbbbbbbb...', '...bbbbbbbbbbd..',
    '...bb.bbb.bbdd..', '....b..b...bd...', '................', '................'],
  armor: [
    '.......l........', '......lll.......', '.....bbbbbb.....', '.....bkkkkb.....',
    '.....bbrrbb.....', '..llbbbbbbbbll..', '..lbbbbllbbbbl..', '..bb.bbllbb.bb..',
    '..bb.bbbbbb.bbw.', '..dd.bbbbbb.ddw.', '.....dbbbbd...w.', '.....bb..bb...w.',
    '.....bb..bb.....', '....ddd..ddd....', '................', '................'],
  note: [
    '................', '..........bbbb..', '..........bbbbbd', '..........b..bbd',
    '..........b...b.', '..........b.....', '..........b.....', '..........b.....',
    '.....bbbbbb.....', '....bbbbbbb.....', '...bwkbbwkbb....', '...bbbbbbbbb....',
    '...bbkkkkkbb....', '....bbbbbbb.....', '.....ddddd......', '................'],
  harpy: [
    '................', '......llll......', '.....lbbbbl.....', '.....bwkwkb.....',
    'dd...bbrrbb...dd', 'ddd..bbbbbb..ddd', '.dddllbbbbllddd.', '..ddllbbbbllddd.',
    '...ddlbbbbldd...', '.....bbbbbb.....', '.....bb..bb.....', '....rr....rr....',
    '................', '................', '................', '................'],
  beetle: [
    '................', '...d........d...', '....d......d....', '.....bbbbbb.....',
    '....bwkbbwkb....', '...lllllllllll..', '..llrrrrlrrrrll.', '.dllrrrrlrrrrlld',
    '..llrrrrlrrrrll.', '.dllrrrrlrrrrlld', '..llrrrrlrrrrll.', '...llrrrlrrrll..',
    '....lllllllll...', '...d..d...d..d..', '................', '................'],
  tree: [
    '.....dddddd.....', '...ddbbbbbbdd...', '..dbbbbbbbbbbd..', '.dbbbbllbbbbbbd.',
    '.dbbwwbbbbwwbbd.', '.dbbwkbbbbwkbbd.', '..dbbbbbbbbbbd..', '...dbbkkkkbbd...',
    '.....lllll......', '..ll.lllll.ll...', '...lllllllll....', '.....lllll......',
    '....lllllll.....', '...ll.lll.ll....', '..ll..lll..ll...', '................'],
  eye: [
    '................', '.....dddddd.....', '...ddbbbbbbdd...', '..dbbbbbbbbbbd..',
    '.dbbbwwwwwwbbbd.', '.dbbwwwkkwwwbbd.', 'dbbbwwkkkkwwbbbd', 'dbbbwwkkkkwwbbbd',
    '.dbbwwwkkwwwbbd.', '.dbbbwwwwwwbbbd.', '..dbbbbbbbbbbd..', '...ddbbbbbbdd...',
    '.....dddddd.....', '..l..l....l..l..', '.l....l..l....l.', '................'],
};
Object.assign(MSPR, {
  octo: ['................', '.....bbbbbb.....', '....bllbbbbb....', '...bllbbbbbbb...', '...bbbbbbbbbb...', '...bwwbbbbwwb...', '...bwkbbbbkwb...', '...bbbbbbbbbb...', '....bbbkkbbb....', '...bbbbbbbbbb...', '..bb.bb..bb.bb..', '.bb..bb..bb..bb.', '.b..bb....bb..b.', '.bb.b......b.bb.', '..d.dd....dd.d..', '................'],
  jelly: ['................', '.....llllll.....', '...llbbbbbbll...', '..lbbbbbbbbbbl..', '..bbwbbbbbbwbb..', '..bbkbbbbbbkbb..', '..bbbbbkkbbbbb..', '..dbbbbbbbbbbd..', '...d.d.dd.d.d...', '...l.d.ld.d.l...', '....l.d..l.d....', '...l..d.l...d...', '....l..d.l.d....', '.....l....l.....', '................', '................'],
  fish: ['................', '................', '.......ddd......', '......dddd......', 'd...bbbbbbbb....', 'dd.bbbbbbbbbbb..', 'dddbblbblbbbwkb.', '.ddbblbblbbbkkbb', '.ddbblbblbbbbbbb', 'dddbbbbbbbbwkwk.', 'dd..bbbbbbbbbb..', 'd....bbbbbbb....', '......dd.dd.....', '.......d..d.....', '................', '................'],
  angler: ['.........yy.....', '........y..y....', '.......y....w...', '......y....www..', 'd...bbbbbb..w...', 'dd.bbbbbbbbb....', 'ddbbbbbbbwwbb...', '.dbbbbbbbwkbbb..', '.dbbbbbbbbbbbb..', 'ddbbbbbwkwkwkw..', 'ddbbbbkkkkkkk...', 'd.bbbbwkwkwkw...', '...bbbbbbbbb....', '....dd..dd......', '................', '................'],
  bird: ['................', '......lll.......', '.....bbbbb......', '.....bwkbrr.....', '.....bbbrrrr....', '..d..bbbbr......', '..dd.bbbb.......', '.ddddbbbbb......', '.dddlbbbbbb.....', '..ddllbbbbb.....', '...dllbbbbb.....', '....bbbbbb......', '...dd.r.r.......', '..dd..r.r.......', '..d..rr.rr......', '................'],
  totem: ['...rr......rr...', '...rrrrrrrrrr...', '...bbbbbbbbbb...', '..bbwwbbbbwwbb..', '..bbwkbbbbkwbb..', '...bbbblldbbb...', '...bkwkwkwkwb...', '...dddddddddd...', '..rrllrrrrllrr..', '...bbbbbbbbbb...', '...bwkbbbbkwb...', '...bbbbllbbbb...', '...bbkkkkkkbb...', '...dddddddddd...', '..dddddddddddd..', '................'],
  sala: ['................', '...........l.l..', '..........bbbb..', '.........bwkbwk.', '.........bbbbbb.', '..l.l.l..bbrrrr.', '.bbbbbbbbbbbbb..', 'bbbllbbllbbbb...', 'bbbbbbbbbbbb....', 'b.dbb.dbbdb.....', 'b..bb...bb......', '.b.dd...dd......', '..bb.l..........', '...bl...........', '................', '................'],
  pengu: ['................', '.....dddddd.....', '....dddddddd....', '....dwwddwwd....', '....dwkddkwd....', '....dddrrddd....', '...dddwrrwddd...', '..dddwwwwwwddd..', '..dddwwwwwwddd..', '..d.dwwwwwwd.d..', '..d.dwwwwwwd.d..', '....dwwwwwwd....', '....ddwwwwdd....', '....rrr..rrr....', '................', '................'],
  turtle: ['................', '................', '.....dddddd.....', '...ddbbdbbbdd...', '..dbbbdbbbdbbd..', '..dbdddbbdddbd..', '.ddbbbdddbbbbdd.', '.dbbbdbbbdbbbbd.', '.dddddddddddddd.', 'lll.llllllll.lll', 'lwkl.llllll..ll.', 'llll.ll..ll.....', '.ll..ll..ll.....', '................', '................', '................'],
  whale: ['..l...l.........', '...l.l..........', '....l...........', '..bbbbbbb.......', '.bbbbbbbbbb.....', 'bbbbbbbbbbbb..d.', 'bwkbbbbbbbbbbbdd', 'bkkbbbbbbbbbbbdd', 'bbbbbbbbbbbbb.dd', 'llllbbbbbbbb...d', '.llllllbbbb.....', '...lllll........', '.....dd.........', '......dd........', '................', '................'],
  wave: ['......llll......', '....llbbbbll....', '...lbbbbbbbbl...', '..lbbwbbbbwbbl..', '..bbwkkbbkkwbb..', '..bbbkkbbkkbbb..', '.lbbbbbbbbbbbbl.', '.bbbkwkwkwkwbbb.', '.bbbbkkkkkkbbbb.', 'lbbbbwkwkwkbbbbl', 'bbdbbbbbbbbbbdbb', 'bddbbdbbbbdbbddb', 'dd.bddbbbbddb.dd', 'd..dd.dbbd.dd..d', '....d..dd..d....', '................'],
  harp: ['................', '..ll........ll..', '..lbl......lbl..', '..lbbllllllbbl..', '..lbwkbbbbkwbl..', '..lbbbbbbbbbbl..', '..lb.r.r.r.rbl..', '..lb.r.r.r.rbl..', '..lb.r.r.r.rbl..', '..lb.r.r.r.rbl..', '..lbb.r.r.rbl...', '...lbbbbbbbbl...', '....llbbbbll....', '.....dddddd.....', '....dddddddd....', '................'],
  crate: ['................', '..dddddddddddd..', '..dbbbbbbbbbbd..', '..dbllllllllbd..', '..dbbwwbbwwbbd..', '..dbbwkbbkwbbd..', '..dddddddddddd..', '..dkwkwkwkwkwd..', '..dkkkkrrkkkkd..', '..dwkwkrrwkwkd..', '..dbbbbrrbbbbd..', '..dbllllllllbd..', '..dbbbbbbbbbbd..', '..dddddddddddd..', '................', '................'],
});
const MPAL = {
  fire: { b: '#e0602a', d: '#8a2a18', l: '#ffc050', w: '#fff', k: '#2a0c08', r: '#ffe080', y: '#ffe080' },
  ice: { b: '#8ac8ec', d: '#4a84b8', l: '#e8fbff', w: '#fff', k: '#14243c', r: '#fff4a0', y: '#fff' },
  deep: { b: '#3a5a9a', d: '#22346a', l: '#6ae0d0', w: '#eaffff', k: '#0a1020', r: '#f05a9a', y: '#8affd8' },
  coral: { b: '#f0788a', d: '#b04868', l: '#ffc0b8', w: '#fff', k: '#2a1420', r: '#ffe080', y: '#ffe080' },
  jade: { b: '#3aa07a', d: '#1e6a52', l: '#90e8b0', w: '#fff', k: '#10241c', r: '#e84a4a', y: '#ffe080' },
  wood: { b: '#a8743e', d: '#6a4424', l: '#e0b060', w: '#fff', k: '#24140a', r: '#d84838', y: '#ffe080' },
  ghost: { b: '#a8d0d8', d: '#6090a0', l: '#e8ffff', w: '#fff', k: '#1a3040', r: '#60e0c0', y: '#fff' },
  bw: { b: '#30384c', d: '#262c3c', l: '#5a6480', w: '#ffffff', k: '#10141c', r: '#f0a030', y: '#fff' },
  gray: { b: '#9a98a6', d: '#6a687a', l: '#c4c2d0', w: '#fff', k: '#1a1420', r: '#c04040' },
  green: { b: '#5ab04a', d: '#3a7a32', l: '#8ad46a', w: '#fff', k: '#1a1420', r: '#d04040' },
  purple: { b: '#8a5ab8', d: '#5a3a80', l: '#b88ad8', w: '#fff', k: '#1a1420', r: '#e04060' },
  brown: { b: '#8a6a4a', d: '#5a4430', l: '#b08a6a', w: '#fff', k: '#1a1420', r: '#d04040' },
  red: { b: '#c84a4a', d: '#8a2a2a', l: '#e88a6a', w: '#fff', k: '#1a1420', r: '#f0d050' },
  cyan: { b: '#4ab8d0', d: '#2a7a9a', l: '#a0f0ff', w: '#fff', k: '#1a1420', r: '#f06a8a' },
  sand: { b: '#d0a860', d: '#9a7a40', l: '#f0d090', w: '#fff', k: '#1a1420', r: '#c04040' },
  gold: { b: '#e0b040', d: '#a07820', l: '#fff0a0', w: '#fff', k: '#1a1420', r: '#c03030' },
  sky: { b: '#a0c0f0', d: '#6a80c0', l: '#e0f0ff', w: '#fff', k: '#1a1420', r: '#f0a040' },
  shadow: { b: '#3a3050', d: '#1e1830', l: '#6a5a8a', w: '#e0d0ff', k: '#f04080', r: '#f04080' },
  moss: { b: '#4a7a3a', d: '#2a4a22', l: '#7aa85a', w: '#fff0a0', k: '#1a1420', r: '#a04040' },
  steel: { b: '#8a94a8', d: '#5a6478', l: '#c4cce0', w: '#f0d050', k: '#1a1420', r: '#d04040' },
  white: { b: '#e8e4f0', d: '#a8a4c0', l: '#ffffff', w: '#fff', k: '#4a2a6a', r: '#c04080' },
};
const monCache = {};
function monSprite(name, pal) {
  const k = name + pal; if (monCache[k]) return monCache[k];
  const art = MSPR[name], P = MPAL[pal] || MPAL.gray, c = cnv(18, 18), x = c.getContext('2d');
  art.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.' && P[ch]) { x.fillStyle = P[ch]; x.fillRect(i + 1, j + 1, 1, 1); } }));
  return monCache[k] = outline(c);
}
function objSprite(kind, t) {
  const c = cnv(16, 16), x = c.getContext('2d'); const P = (col, a, b, w = 1, h = 1) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
  if (kind === 'chest' || kind === 'chestopen') {
    P('#6a4424', 2, 6, 12, 9); P('#a8784a', 3, 7, 10, 7); P('#e0b040', 2, 9, 12, 1); P('#e0b040', 7, 8, 2, 3);
    if (kind === 'chest') { P('#8a5a30', 2, 3, 12, 4); P('#b8884a', 3, 3, 10, 1); } else { P('#2a1a10', 3, 6, 10, 2); P('#8a5a30', 2, 1, 12, 3); }
  } else if (kind === 'save') {
    const o = Math.round(Math.sin(t * 3) * 1.5);
    P('#00000040', 4, 14, 8, 2);
    x.fillStyle = '#ffd860'; x.beginPath(); x.moveTo(8, 1 + o); x.lineTo(13, 7 + o); x.lineTo(8, 13 + o); x.lineTo(3, 7 + o); x.fill();
    x.fillStyle = '#fff4c0'; x.beginPath(); x.moveTo(8, 3 + o); x.lineTo(10, 7 + o); x.lineTo(8, 9 + o); x.lineTo(6, 7 + o); x.fill();
  } else if (kind === 'sign') { P('#6a4424', 7, 8, 2, 8); P('#a8784a', 2, 2, 12, 7); P('#6a4424', 2, 8, 12, 1); P('#5a3a20', 4, 4, 8, 1); P('#5a3a20', 4, 6, 6, 1); }
  else if (kind === 'block') { P('#6a6470', 1, 1, 14, 14); P('#8c8694', 2, 2, 12, 11); P('#aaa4b0', 2, 2, 12, 1); P('#4a4450', 1, 13, 14, 2); P('#6a6470', 5, 5, 6, 1); P('#6a6470', 5, 9, 6, 1); }
  else if (kind === 'gate') { for (let i = 0; i < 4; i++) { P('#4a4a5a', 1 + i * 4, 0, 2, 16); P('#8a8aa0', 1 + i * 4, 0, 1, 16); } P('#4a4a5a', 0, 3, 16, 2); P('#4a4a5a', 0, 11, 16, 2); }
  else if (kind === 'lever0' || kind === 'lever1') { P('#5a5060', 4, 11, 8, 4); P('#8a8090', 4, 11, 8, 1); const l = kind === 'lever1'; P('#6a4424', l ? 9 : 6, 4, 1, 8); P(l ? '#50d070' : '#d05050', l ? 9 : 5, 3, 3, 3); }
  else if (kind.startsWith('stone')) { const col = ['#f06a6a', '#f0c040', '#60d080', '#6aa0f0', '#c07af0'][+kind[5] || 0]; P('#5a5468', 2, 4, 12, 11); P('#7a7488', 3, 4, 10, 2); P(col, 6, 7, 4, 4); if (t) { P('#ffffff', 7, 8, 2, 2); } }
  else if (kind === 'cat') { P('#f0a040', 4, 8, 8, 5); P('#f0a040', 3, 4, 5, 5); P('#f0a040', 3, 3, 1, 1); P('#f0a040', 7, 3, 1, 1); P('#1a1420', 4, 6); P('#1a1420', 6, 6); P('#f0a040', 12, 6, 1, 4); P('#c07020', 5, 12, 1, 2); P('#c07020', 10, 12, 1, 2); }
  else if (kind === 'shell') { P('#f4c0d0', 4, 7, 8, 6); P('#ffffff', 5, 7, 6, 1); P('#d08aa0', 6, 8, 1, 5); P('#d08aa0', 9, 8, 1, 5); }
  else if (kind === 'page') { P('#f4ecd0', 4, 3, 8, 10); P('#c8b88a', 4, 12, 8, 1); P('#3a3050', 6, 5, 1, 4); P('#3a3050', 6, 8, 2, 1); P('#3a3050', 9, 5, 1, 3); P('#3a3050', 9, 7, 1, 1); }
  else if (kind === 'bell') { P('#a07820', 7, 1, 2, 2); P('#e0b040', 5, 3, 6, 2); P('#e0b040', 4, 5, 8, 6); P('#e0b040', 3, 11, 10, 2); P('#fff0a0', 6, 4, 1, 6); P('#3a2a10', 7, 13, 2, 2); P('#3a2a10', 9, 6, 1, 1); P('#3a2a10', 10, 7, 1, 2); P('#3a2a10', 9, 9, 1, 2); }
  else if (kind === 'port') { P('#6a4424', 1, 11, 14, 4); P('#a8784a', 1, 11, 14, 1); P('#5a3a20', 7, 2, 1, 10); P('#f4ecd8', 8, 2, 6, 5); P('#2a78b8', 9, 3, 4, 3); P('#ffffff', 10, 4, 2, 1); }
  else if (kind === 'shipi') { P('#6a4424', 0, 9, 16, 4); P('#a8784a', 0, 9, 16, 1); P('#6a4424', 2, 13, 12, 1); P('#4a3018', 7, 0, 1, 9); P('#f4ecd8', 8, 1, 6, 7); P('#e0b040', 9, 3, 3, 1); P('#f4ecd8', 2, 3, 4, 5); P('#d84838', 7, 0, 4, 1); }
  else if (kind === 'fishspot') { P('#ffffff', 4, 6, 8, 1); P('#ffffff', 3, 7, 1, 2); P('#ffffff', 12, 7, 1, 2); P('#ffffff', 4, 9, 8, 1); P('#2a4a7a', 6, 7, 4, 1); P('#2a4a7a', 5, 7, 1, 1); return c; }
  else if (kind === 'bottle') { P('#8ae0b0', 5, 6, 6, 8); P('#8ae0b0', 7, 3, 2, 3); P('#a87a48', 7, 2, 2, 1); P('#f4ecd0', 6, 8, 4, 5); P('#ffffff', 6, 6, 1, 5); }
  else if (kind === 'horn') { P('#f4d8c0', 3, 5, 9, 7); P('#e0a890', 4, 7, 7, 1); P('#e0a890', 5, 9, 6, 1); P('#fff4e8', 4, 5, 6, 1); P('#f4d8c0', 11, 3, 3, 4); P('#c86a7a', 3, 8, 2, 3); }
  else if (kind === 'tide0' || kind === 'tide1') { P('#6a6478', 3, 11, 10, 4); P('#8a849a', 3, 11, 10, 1); const l = kind === 'tide1', a = l ? '#4ab8f0' : '#e8c070', b = l ? '#a8e4ff' : '#fff0b0'; P(a, 3, 3, 10, 8); P(b, 4, 3, 7, 1); P(b, 5, 5, 1, 5); P(b, 8, 5, 1, 5); P(b, 11, 5, 1, 4); P('#ffffff', 4, 4, 1, 2); }
  else if (kind === 'drum') { P('#8a4a28', 2, 5, 12, 9); P('#c86a38', 3, 6, 10, 8); P('#f4e4c0', 2, 3, 12, 3); P('#e8c878', 3, 8, 2, 4); P('#e8c878', 7, 8, 2, 4); P('#e8c878', 11, 8, 2, 4); }
  else if (kind.startsWith('pipe')) { const n = +kind[4]; for (let i = 0; i < 3; i++) { const hh = 5 + n * 3 - Math.abs(i - 1) * 2; P('#a07830', 2 + i * 4, 14 - hh, 4, hh); P('#e8c050', 3 + i * 4, 14 - hh, 1, hh); P('#1a1020', 3 + i * 4, 11, 2, 1); } P('#5a3a28', 1, 13, 14, 2); }
  else if (kind === 'pearl') { P('#8a6aa8', 3, 9, 10, 5); P('#b08ad0', 3, 9, 10, 1); P('#ffffff', 6, 5, 4, 4); P('#e0f0ff', 5, 6, 6, 3); P('#ffffff', 6, 6, 1, 1); P('#f4c8e8', 8, 8, 2, 1); }
  else if (kind === 'fire') { P('#6a4424', 3, 13, 10, 2); P('#e0501a', 4, 7, 8, 6); P('#e0501a', 6, 3, 3, 4); P('#ffb040', 5, 8, 6, 5); P('#ffe880', 7, 9, 3, 4); }
  else if (kind === 'wheel') { P('#6a4424', 7, 1, 2, 14); P('#6a4424', 1, 7, 14, 2); P('#a8784a', 4, 3, 8, 1); P('#a8784a', 4, 12, 8, 1); P('#a8784a', 3, 4, 1, 8); P('#a8784a', 12, 4, 1, 8); P('#e0b040', 7, 7, 2, 2); }
  else if (kind === 'xmark') { P('#c83838', 4, 4, 2, 2); P('#c83838', 6, 6, 4, 4); P('#c83838', 10, 4, 2, 2); P('#c83838', 4, 10, 2, 2); P('#c83838', 10, 10, 2, 2); return c; }
  else if (kind === 'ice') { P('#8ac0e4', 1, 1, 14, 14); P('#c8ecff', 2, 2, 11, 11); P('#ffffff', 3, 3, 4, 1); P('#ffffff', 3, 4, 1, 3); }
  else if (kind === 'boat') { P('#6a4424', 0, 8, 16, 5); P('#a8784a', 1, 8, 14, 1); P('#6a4424', 2, 13, 12, 1); P('#e8e0d0', 7, 0, 1, 8); P('#f4ecd8', 8, 1, 6, 6); }
  return outline(c);
}

// ---- Pips the otter ----
const pipsCache = {};
function pipsSprite(dir, fr) {
  const k = dir + (fr & 1); if (pipsCache[k]) return pipsCache[k];
  const c = cnv(16, 16), x = c.getContext('2d'), P = (col, a, b, w = 1, h = 1) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
  const B = '#8a5a38', L = '#d8b088', D = '#5e3a22', K = '#1a1018', o = fr & 1;
  if (dir === 'l' || dir === 'r') {
    P(B, 3, 9, 9, 4); P(L, 5, 12, 6, 1); P(B, 10, 6, 5, 5); P(L, 12, 9, 3, 2); P(K, 12, 7); P(K, 14, 8); P(D, 10, 5, 2, 1); P(D, 1, 8 + o, 3, 2); P(D, 4 + o, 13, 2, 1); P(D, 9 - o, 13, 2, 1);
    if (dir === 'l') { const f = cnv(16, 16), y = f.getContext('2d'); y.translate(16, 0); y.scale(-1, 1); y.drawImage(c, 0, 0); return pipsCache[k] = outline(f); }
  } else if (dir === 'd') { P(D, 7, 4, 2, 2); P(B, 5, 5, 6, 8); P(B, 4, 6, 8, 4); P(D, 4, 5); P(D, 11, 5); P(L, 6, 8, 4, 5); P(K, 5, 7); P(K, 10, 7); P(K, 7, 8, 2, 1); P(D, 5, 13 - o, 2, 1); P(D, 9, 13 - 1 + o, 2, 1); }
  else { P(B, 5, 5, 6, 8); P(B, 4, 6, 8, 4); P(D, 4, 5); P(D, 11, 5); P(D, 7, 11, 2, 4); P(D, 5, 13 - o, 2, 1); P(D, 9, 12 + o, 2, 1); }
  return pipsCache[k] = outline(c);
}
// ---- The player's ship on the sea chart (4 directions) ----
const shipCache = {};
function shipSprite(dir, lv, dark) {
  const k = dir + lv + (dark || ''); if (shipCache[k]) return shipCache[k];
  const c = cnv(24, 24), x = c.getContext('2d'), P = (col, a, b, w = 1, h = 1) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
  const H1 = dark ? '#2a2434' : lv > 1 ? '#7a4438' : '#8a5a32', H2 = dark ? '#443a54' : lv > 1 ? '#a8604c' : '#b8824e', SA = dark ? '#3c3450' : lv > 0 ? '#ffe9c0' : '#f4ecd8', SB = dark ? '#5a4a78' : '#d8c8a8', FL = dark ? '#b04a8a' : '#e84a3a';
  if (dir === 'l' || dir === 'r') {
    P(H1, 3, 15, 18, 4); P(H1, 5, 19, 14, 2); P(H2, 2, 15, 20, 1); P(H1, 21, 13, 2, 3); P(H2, 2, 12, 5, 3); P('#5a3a20', 8, 2, 1, 13); P('#5a3a20', 15, 4, 1, 11); P(SA, 9, 4, 5, 9); P(SB, 9, 12, 5, 1); P(SA, 16, 6, 5, 7); P(SB, 16, 12, 5, 1); P(FL, 4, 2, 4, 2);
    if (dir === 'l') { const f = cnv(24, 24), y = f.getContext('2d'); y.translate(24, 0); y.scale(-1, 1); y.drawImage(c, 0, 0); return shipCache[k] = outline(f); }
  } else { const u = dir === 'u'; P(H1, 6, 13, 12, 6); P(H1, 8, 19, 8, 3); P(H2, 6, 13, 12, 1); P('#5a3a20', 11, 1, 2, 13); P(SA, 4, 4, 16, 9); P(SB, 4, 12, 16, 1); P(SB, u ? 4 : 19, 4, 1, 9); P(FL, 11, 0, 5, 2); if (!u) P('#e0b040', 11, 17, 2, 3); }
  return shipCache[k] = outline(c);
}
