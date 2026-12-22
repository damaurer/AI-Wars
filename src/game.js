/* ===== AI-WARS SPIEL ===== */
const cv = document.getElementById('game'); let cx = cv.getContext('2d');
const pix = document.createElement('canvas'); pix.width = W / 2; pix.height = H / 2; const pctx = pix.getContext('2d');
const sprC = document.createElement('canvas'); sprC.width = 120; sprC.height = 150; const sctx = sprC.getContext('2d');
function lo(fn) { fn(); }
function loPixel(fn) { const keep = cx; pctx.setTransform(1, 0, 0, 1, 0, 0); pctx.clearRect(0, 0, W / 2, H / 2); pctx.setTransform(0.5, 0, 0, 0.5, 0, 0); pctx.imageSmoothingEnabled = false; cx = pctx; try { fn(); } finally { cx = keep; } cx.imageSmoothingEnabled = false; cx.drawImage(pix, 0, 0, W, H); cx.imageSmoothingEnabled = true; }
function rigPx(d, key, t, x, y, k) { drawSprite(cx, d, key, t, t, x, y, 1, { k }); }
const ov = document.getElementById('touch'), ox = ov.getContext('2d');
let DPR = 1, VW = 0, VH = 0;
const view = { x: 0, y: 0, s: 1, w: W, h: H };
const isTouch = (window.matchMedia && matchMedia('(pointer: coarse)').matches) || 'ontouchstart' in window;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const realRandom = Math.random; let rngS = 12345, quiet = false;
function srand() { rngS = rngS + 0x6D2B79F5 | 0; let t = Math.imul(rngS ^ rngS >>> 15, 1 | rngS); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }

/* ---------- Layout ---------- */
let playRegion = { x: 0, y: 0, w: 0, h: 0 };
function resize() {
  DPR = Math.min(2, window.devicePixelRatio || 1); VW = innerWidth; VH = innerHeight;
  const portrait = VH > VW * 1.1;
  const s = Math.min(VW / W, (portrait ? VH * 0.62 : VH) / H);
  const w = Math.floor(W * s), h = Math.floor(H * s);
  Object.assign(view, { s, w, h, x: Math.floor((VW - w) / 2), y: portrait ? 58 : Math.floor((VH - h) / 2) });
  Object.assign(cv.style, { width: w + 'px', height: h + 'px', left: view.x + 'px', top: view.y + 'px' });
  cv.width = Math.round(w * DPR); cv.height = Math.round(h * DPR);
  ov.width = Math.round(VW * DPR); ov.height = Math.round(VH * DPR); ov.style.width = VW + 'px'; ov.style.height = VH + 'px';
  const below = VH - (view.y + h);
  playRegion = portrait && below > 220 ? { x: 0, y: view.y + h, w: VW, h: below } : { x: 0, y: 0, w: VW, h: VH };
  layoutTouch();
}
addEventListener('resize', resize);

/* ---------- Audio ---------- */
let AC = null, master = null, musGain = null, musicOn = true, noiseBuf = null;
function audioUnlock() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    master = AC.createGain(); master.gain.value = 0.45; master.connect(AC.destination);
    musGain = AC.createGain(); musGain.gain.value = 0.16; musGain.connect(master);
  } catch (e) { AC = null; }
}
function tone(f, dur, type, vol, slide, dest, when) {
  if (!AC || quiet) return; const t = when || AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'square'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), t + dur);
  g.gain.setValueAtTime(vol || 0.15, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(g); g.connect(dest || master); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, vol, freq) {
  if (!AC || quiet) return;
  if (!noiseBuf) { noiseBuf = AC.createBuffer(1, AC.sampleRate * 0.5, AC.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = realRandom() * 2 - 1; }
  const t = AC.currentTime, s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur);
}
const SFX = {
  hit: () => { noise(0.1, 0.5, 1000); tone(150, 0.08, 'square', 0.12, 0.5); },
  heavy: () => { noise(0.25, 0.6, 450); tone(95, 0.25, 'sawtooth', 0.18, 0.4); },
  block: () => tone(950, 0.06, 'triangle', 0.14, 0.7),
  whoosh: () => noise(0.08, 0.12, 2600),
  jump: () => tone(280, 0.12, 'square', 0.07, 2),
  special: () => tone(380, 0.3, 'sawtooth', 0.1, 3),
  pick: () => { tone(660, 0.08, 'square', 0.1); setTimeout(() => tone(990, 0.1, 'square', 0.1), 70); },
  ko: () => tone(320, 0.6, 'sawtooth', 0.13, 0.2),
  heal: () => { tone(523, 0.15, 'triangle', 0.15); setTimeout(() => tone(784, 0.2, 'triangle', 0.15), 100); },
  select: () => tone(520, 0.05, 'square', 0.08),
  go: () => { tone(440, 0.1, 'square', 0.12); setTimeout(() => tone(660, 0.16, 'square', 0.12), 120); },
};
const mf = n => 440 * Math.pow(2, (n - 69) / 12);
function makeSong(root, step, lead) { return { root, step, bass: [0, 0, 12, 0, 0, 0, 10, 0, 0, 0, 12, 0, 7, 0, 5, 3], lead }; }
const SONGS = [
  makeSong(45, 0.15, [12, 0, 15, 0, 19, 17, 15, 0, 12, 0, 10, 0, 7, 0, 0, 0]),
  makeSong(43, 0.14, [12, 15, 0, 17, 0, 19, 0, 22, 19, 0, 17, 0, 15, 0, 12, 0]),
  makeSong(41, 0.14, [0, 12, 0, 13, 0, 15, 0, 12, 0, 17, 15, 13, 12, 0, 0, 0]),
  makeSong(40, 0.13, [12, 0, 19, 0, 24, 0, 22, 19, 17, 0, 19, 0, 15, 0, 12, 0]),
  makeSong(38, 0.12, [12, 13, 12, 0, 15, 0, 18, 0, 12, 13, 12, 0, 20, 19, 18, 0]),
];
let song = SONGS[0], musStep = 0, musNext = 0;
function setSong(i) { song = SONGS[i]; musStep = 0; if (AC) musNext = AC.currentTime + 0.05; }
function musicTick() {
  if (!AC || !musicOn || !song || AC.state !== 'running') return;
  if (musNext < AC.currentTime) musNext = AC.currentTime + 0.05;
  while (musNext < AC.currentTime + 0.2) {
    const i = musStep % 16, b = song.bass[i], l = song.lead[i], bar = Math.floor(musStep / 16) % 4, tr = [0, 0, -2, 3][bar];
    tone(mf(song.root + b + tr), song.step * 0.9, 'triangle', 0.5, 0, musGain, musNext);
    if (l && bar % 2 === 0) tone(mf(song.root + 12 + l + tr), song.step * 0.8, 'square', 0.12, 0, musGain, musNext);
    if (i % 4 === 0) { /* Kick */ tone(120, 0.08, 'sine', 0.5, 0.3, musGain, musNext); }
    musNext += song.step; musStep++;
  }
}

/* ---------- Eingabe ---------- */
const KB = {}, KBP = {};
const SCHEMES = [
  { label: 'Tastatur 1', keys: { up: ['KeyW'], down: ['KeyS'], left: ['KeyA'], right: ['KeyD'], a: ['KeyF', 'KeyJ'], j: ['KeyG', 'KeyK', 'Space'], d: ['KeyH', 'KeyL'], s: ['KeyR', 'KeyI'] }, join: 'F oder J', kn: { move: 'WASD', a: 'F/J', j: 'G/K', d: 'H/L', s: 'R/I' } },
  { label: 'Tastatur 2', keys: { up: ['ArrowUp'], down: ['ArrowDown'], left: ['ArrowLeft'], right: ['ArrowRight'], a: ['Comma'], j: ['Period'], d: ['Slash'], s: ['ShiftRight'] }, join: ',', kn: { move: 'Pfeile', a: ',', j: '.', d: '-', s: '⇧' } },
  { label: 'Ziffernblock', keys: { up: ['Numpad8'], down: ['Numpad5', 'Numpad2'], left: ['Numpad4'], right: ['Numpad6'], a: ['Numpad0'], j: ['NumpadDecimal'], d: ['NumpadEnter'], s: ['NumpadAdd'] }, join: 'Num 0', kn: { move: 'Num 8456', a: '0', j: ',', d: '↵', s: '+' } },
];
const kHeld = l => l.some(c => KB[c] || KBP[c]), kPress = l => l.some(c => KBP[c]);
const ARROWS = { up: ['ArrowUp'], down: ['ArrowDown'], left: ['ArrowLeft'], right: ['ArrowRight'] };
/* Solange niemand auf „Tastatur 2“ spielt, steuern die Pfeiltasten zusätzlich Tastatur 1 */
const arrowsFree = () => !players.some(p => p.src.t === 'kb' && p.src.s === 1);
function keyNames(src) {
  if (src.t === 'kb') { const kn = SCHEMES[src.s].kn; return src.s === 0 && arrowsFree() ? Object.assign({}, kn, { move: 'WASD/Pfeile' }) : kn; }
  const t = src.t === 'rep' ? src.was : src.t;
  if (t === 'pad') return { move: 'Stick/Kreuz', a: 'X/RB', j: 'A', d: 'B/LB', s: 'Y/RT' };
  if (t === 'touch') return { move: 'Stick', a: 'A', j: 'J', d: 'D', s: '★' };
  return { move: 'Richtung', a: 'A', j: 'J', d: 'B', s: 'S' };
}
const GAMEKEYS = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Slash', 'Comma', 'Period', 'Quote', 'F6', 'F7', 'F8', 'F9']);
addEventListener('keydown', e => { if (e.code === 'KeyB' && !e.repeat) { e.preventDefault(); toggleBoss(); return; } if (bossOn) return; audioUnlock(); if (!KB[e.code]) KBP[e.code] = true; KB[e.code] = true; if (GAMEKEYS.has(e.code)) e.preventDefault(); });
addEventListener('keyup', e => { KB[e.code] = false; });
addEventListener('blur', () => { for (const k in KB) KB[k] = false; });
let padPrev = {}, padPress = {};
function pollPads() {
  padPress = {}; const gps = navigator.getGamepads ? navigator.getGamepads() : [];
  for (const gp of gps) { if (!gp) continue; const prev = padPrev[gp.index] || [];
    const now = gp.buttons.map(b => b && b.pressed); padPress[gp.index] = now.map((p, i) => p && !prev[i]); padPrev[gp.index] = now; }
}

/* Touch */
const tpads = []; let sysButtons = [];
function newTouchPad() { return { zone: { x: 0, y: 0, w: 0, h: 0 }, stick: { id: null, ox: 0, oy: 0, dx: 0, dy: 0 }, held: {}, b: {}, r: 30, pl: null }; }
function layoutTouch() {
  const R = playRegion, n = tpads.length;
  tpads.forEach((tp, i) => {
    let z;
    if (n <= 1) z = { x: R.x, y: R.y, w: R.w, h: R.h };
    else if (n === 2) z = { x: R.x + (i % 2) * R.w / 2, y: R.y, w: R.w / 2, h: R.h };
    else z = { x: R.x + (i % 2) * R.w / 2, y: R.y + (i < 2 ? R.h / 2 : 0), w: R.w / 2, h: R.h / 2 };
    tp.zone = z;
    const r = clamp(Math.min(z.w * 0.09, z.h * 0.13), 20, 42); tp.r = r;
    const bx = z.x + z.w - r * 3.0, by = z.y + z.h - r * 2.7;
    tp.b = { a: { x: bx - r * 0.9, y: by + r * 1.0, l: 'A' }, j: { x: bx + r * 1.5, y: by + r * 0.5, l: 'J' }, d: { x: bx + r * 0.5, y: by - r * 1.4, l: 'D' }, s: { x: bx - r * 1.6, y: by - r * 0.9, l: '★' } };
  });
}
function touchPadAt(x, y) { return tpads.find(tp => x >= tp.zone.x && x < tp.zone.x + tp.zone.w && y >= tp.zone.y && y < tp.zone.y + tp.zone.h); }
ov.addEventListener('pointerdown', e => {
  e.preventDefault(); audioUnlock();
  const x = e.clientX, y = e.clientY;
  for (const b of sysButtons) if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { b.fn(); SFX.select(); return; }
  const tp = touchPadAt(x, y);
  if (tp && scene === 'play') {
    for (const k in tp.b) { const B = tp.b[k]; if (Math.hypot(x - B.x, y - B.y) < tp.r * 1.25) { tp.held[k] = e.pointerId; return; } }
    if (x < tp.zone.x + tp.zone.w * 0.55 && tp.stick.id === null) { tp.stick = { id: e.pointerId, ox: x, oy: y, dx: 0, dy: 0 }; return; }
  }
  sceneTap(e.pointerType);
}, { passive: false });
ov.addEventListener('pointermove', e => {
  for (const tp of tpads) if (tp.stick.id === e.pointerId) { const R = tp.r * 1.6; let dx = e.clientX - tp.stick.ox, dy = e.clientY - tp.stick.oy; const m = Math.hypot(dx, dy); if (m > R) { dx *= R / m; dy *= R / m; } tp.stick.dx = dx; tp.stick.dy = dy; }
}, { passive: false });
const release = e => { for (const tp of tpads) { if (tp.stick.id === e.pointerId) tp.stick = { id: null, dx: 0, dy: 0 }; for (const k in tp.held) if (tp.held[k] === e.pointerId) delete tp.held[k]; } };
ov.addEventListener('pointerup', release); ov.addEventListener('pointercancel', release); ov.addEventListener('pointerleave', release);
ov.addEventListener('contextmenu', e => e.preventDefault());

/* Spieler */
const players = [];
function join(src) {
  if (players.length >= 4) return null;
  const used = players.map(p => p.hero); let hero = 0; while (used.includes(hero) && hero < 5) hero++;
  const pl = { i: players.length, src, hero, ready: false, cur: {}, prev: {}, pr: {}, buf: [], lastTap: {}, running: false, f: null, lives: 2, score: 0, deadT: 0, joinT: 0 };
  if (src.t === 'touch') { src.tp.pl = pl; }
  players.push(pl); readPlayer(pl); readPlayer(pl); SFX.go(); return pl;
}
function leave(pl) {
  players.splice(players.indexOf(pl), 1); players.forEach((p, i) => p.i = i);
  if (pl.src.t === 'touch') { tpads.splice(tpads.indexOf(pl.src.tp), 1); layoutTouch(); }
}
function addTouchPlayer() { if (players.length >= 4 || tpads.length) return null; const tp = newTouchPad(); tpads.push(tp); layoutTouch(); return join({ t: 'touch', tp }); }
function setTouchCount(n) {
  n = Math.min(n, 4 - players.filter(p => p.src.t !== 'touch').length);
  while (tpads.length < n) addTouchPlayer();
  while (tpads.length > n) leave(tpads[tpads.length - 1].pl);
}
function dropIn(pl) {
  if (!pl) return; pl.ready = true; pl.lives = 2; pl.score = 0;
  const f = makeHero(pl, cam.x + 120, (ZMIN + ZMAX) / 2); f.y = 320; f.setState('jump'); f.invuln = 150; pl.f = f;
  popText(f, 'P' + (pl.i + 1) + ' IST DABEI!', PCOL[pl.i], 22);
}
function srcLabel(src) { return src.t === 'rep' ? 'Replay' : src.t === 'kb' ? SCHEMES[src.s].label : src.t === 'pad' ? 'Gamepad ' + (src.i + 1) : 'Touch'; }
function readPlayer(pl) {
  if (pl.src.t === 'rep') return;
  const c = { up: 0, down: 0, left: 0, right: 0, a: 0, j: 0, d: 0, s: 0, start: 0 }; let runHint = false;
  if (pl.src.t === 'kb') { const k = SCHEMES[pl.src.s].keys; for (const n in k) c[n] = kHeld(k[n]); if (pl.src.s === 0 && arrowsFree()) for (const n in ARROWS) c[n] = c[n] || kHeld(ARROWS[n]); }
  else if (pl.src.t === 'pad') {
    const gp = (navigator.getGamepads ? navigator.getGamepads() : [])[pl.src.i];
    if (gp) { const b = i => !!(gp.buttons[i] && gp.buttons[i].pressed), x = gp.axes[0] || 0, y = gp.axes[1] || 0;
      c.left = x < -0.45 || b(14); c.right = x > 0.45 || b(15); c.up = y < -0.45 || b(12); c.down = y > 0.45 || b(13);
      c.a = b(2) || b(5); c.j = b(0); c.d = b(1) || b(4); c.s = b(3) || b(7) || b(6); c.start = b(9); runHint = Math.abs(x) > 0.92; }
  } else {
    const tp = pl.src.tp, st = tp.stick;
    if (st.id !== null) { const R = tp.r * 1.6, nx = st.dx / R, ny = st.dy / R; c.left = nx < -0.35; c.right = nx > 0.35; c.up = ny < -0.42; c.down = ny > 0.42; runHint = Math.abs(nx) > 0.9; }
    for (const k of ['a', 'j', 'd', 's']) c[k] = tp.held[k] !== undefined;
  }
  pl.prev = pl.cur; pl.cur = c; pl.pr = {}; for (const k in c) pl.pr[k] = !!(c[k] && !pl.prev[k]); pl.runHint = runHint;
}
function intentFor(pl) {
  let c = pl.cur, p = pl.pr; const f = pl.f;
  if (pl.hsBuf) { p = Object.assign({}, p, pl.hsBuf); pl.hsBuf = null; }
  if (f.confT > 0) { c = Object.assign({}, c, { left: c.right, right: c.left }); p = Object.assign({}, p, { left: p.right, right: p.left }); }
  for (const dir of ['left', 'right']) if (p[dir]) { if (pl.lastTap[dir] && frame - pl.lastTap[dir] < 16) pl.running = true; pl.lastTap[dir] = frame; }
  const mx = (c.right ? 1 : 0) - (c.left ? 1 : 0), mz = (c.down ? 1 : 0) - (c.up ? 1 : 0);
  if (!mx) pl.running = false; if (pl.runHint && mx) pl.running = true;
  if (f.state === 'run' && mx === -f.face) pl.running = false;
  if (p.d) pl.buf.push(['D', frame]);
  for (const k of ['d', 'j', 'a']) if (p[k]) { pl.cmd = (pl.cmd || []).filter(x => frame - x[1] < 60); pl.cmd.push([k.toUpperCase(), frame]); }
  if (pl.cmd && pl.cmd.length >= 4) { const s4 = pl.cmd.slice(-4).map(x => x[0]).join(''); const o = { DJDJ: 'come', DDDD: 'stay', DADA: 'free' }[s4]; if (o) { pl.cmd = []; orderAllies(pl, o); return { mx: 0, mz: 0, run: false, a: false, j: false, d: false, dh: false, sp: 0, spDir: 0 }; } }
  if (p.left) pl.buf.push(['L', frame]); if (p.right) pl.buf.push(['R', frame]); if (p.up) pl.buf.push(['U', frame]); if (p.down) pl.buf.push(['N', frame]);
  pl.buf = pl.buf.filter(b => frame - b[1] < 40);
  let sp = 0, spDir = 0;
  if (p.a || p.j) { let seenD = false; for (const [k] of pl.buf) { if (k === 'D') seenD = true; else if (seenD) { const J = p.j && !p.a; sp = k === 'U' ? (J ? 5 : 2) : k === 'N' ? 3 : (J && (k === 'L' || k === 'R')) ? 4 : 1; spDir = k === 'L' ? -1 : k === 'R' ? 1 : 0; } } if (sp) pl.buf = []; }
  if (p.s) { sp = c.d ? 5 : c.up ? 2 : c.down ? 3 : mx ? 4 : 1; spDir = mx; }
  return { mx, mz, run: pl.running && mx !== 0, a: p.a && !sp, j: p.j && !sp, d: p.d && !sp, dh: c.d, sp, spDir };
}

/* ---------- Welt ---------- */
let fighters = [], projs = [], items = [], parts = [], texts = [];
let breakT = 0, breakTeam = null, fusion = [], lastHeroSpec = null;
let frame = 0, hitstopF = 0, scene = 'title', sceneT = 0, stage = null, stageIdx = 0;
const cam = { x: 0, shake: 0 };
const ENEMY_DMG = 1.55;
const hitstop = n => { hitstopF = Math.max(hitstopF, n); };
const shake = n => { cam.shake = Math.max(cam.shake, n); };

class Fighter {
  constructor(def, team, x, z, o) {
    o = o || {};
    Object.assign(this, { def, team, x, z, y: 0, vx: 0, vz: 0, vy: 0, face: 1, state: 'idle', t: 0, anim: 0, hitSet: new Set(), dizzy: 0, invuln: 0, flash: 0, freeze: 0, shield: 0, ghost: 0,
      held: null, pl: o.pl || null, s: def.scale || 1, combo: 1, queued: false, aiCd: 50 + Math.random() * 70, spCd: {}, deadT: 0, lastHit: -999, stun: 16, seed: Math.random() * 100, blockT: 0, blockHits: 0 });
    this.maxHp = Math.round(def.hp * (o.hpMul || 1)); this.hp = this.hpCap = this.maxHp;
    this.maxMp = def.mp || 0; this.mp = this.maxMp * 0.5; this.pow = (def.pow || 1) * (team === 'enemy' ? ENEMY_DMG : 1); this.spd = def.spd || 3;
  }
  setState(s) { this.state = s; this.t = 0; this.hitSet.clear(); }
  get canAct() { return (this.state === 'idle' || this.state === 'walk' || this.state === 'run') && this.freeze <= 0; }
  update(I) {
    if (this.state === 'dead') { this.deadT++; if (!this.pl && this.deadT > 80) this.gone = true; this.physics(); return; }
    this.t++; this.anim++;
    if (this.invuln > 0) this.invuln--; if (this.flash > 0) this.flash--; if (this.shield > 0) this.shield--; if (this.ghost > 0) this.ghost--; if (this.tryT > 0) this.tryT--;
    if (this.ttl != null && --this.ttl <= 0) { this.gone = true; fx(this.x, this.z, this.y + 50, 'lag', 14); popText(this, 'exit(0)', '#e2e8f0', 14); return; }
    if (this.convT > 0 && --this.convT === 0) { this.team = this.origTeam || 'enemy'; this.tgt = null; popText(this, 'Doch nicht überzeugt', '#f43f5e', 14); }
    if (this.def.desp && !this.desp && this.pl && this.hp > 0 && this.hp < this.maxHp * 0.33) this.despair();
    if (this.mutT > 0 && --this.mutT === 0) { this.mutDef = null; this.mutSp = null; popText(this, 'Mutation beendet', '#c8ff2e', 13); fx(this.x, this.z, this.y + 50, 'lag', 10); }
    if (this.stealthT > 0 && --this.stealthT === 0) { this.critNext = false; popText(this, 'sichtbar', '#94a3b8', 12); }
    if (this.confT > 0) { this.confT--; if (this.confT % 20 === 0) fx(this.x, this.z, this.y + 100 * this.s, 'lag', 2); }
    if (this.buffT > 0 && --this.buffT === 0) this.pow /= 1.25;
    if (this.def.exAt && !this.exed && this.hp < this.maxHp * this.def.exAt && this.hp > 0) { this.exed = true; this.armorOff = true; this.spd *= 2; popText(this, 'Panzerung abgelegt!', '#fca5a5', 20); spark(this.x, this.z, this.y + 70, '#9ca3af', 24); shake(6); SFX.heavy(); }
    if (this.virus > 0) { this.virus--; if (this.virus % 6 === 0) fx(this.x, this.z, this.y + rnd(20, 90) * this.s, 'virus', 1);
      if (this.virus % 30 === 0 && this.hp > 0) { this.hp = Math.max(1, this.hp - 3); this.lastHit = frame; popText(this, 3, '#4ade80', 12); }
      if (this.virus % 40 === 0 && this.virus > 90) for (const o of fighters) if (o !== this && o.team === this.team && o.state !== 'dead' && !(o.virus > 0) && Math.abs(o.x - this.x) < 100 && Math.abs(o.z - this.z) < 40) { o.virus = Math.floor(this.virus * 0.6); popText(o, 'ANGESTECKT', '#4ade80', 13); fx(o.x, o.z, o.y + 50, 'virus', 6); } }
    if (this.slow > 0) { this.slow--; if (this.slow % 10 === 0) fx(this.x, this.z, this.y + rnd(5, 40), 'leak', 1); }
    if (this.lag > 0) { this.lag--; (this.hist = this.hist || []).push([this.x, this.z]); if (this.hist.length > 30) this.hist.shift();
      if (this.lag % 40 === 20 && this.hist.length >= 30 && this.y === 0 && this.freeze <= 0 && this.state !== 'fall' && this.state !== 'down' && this.state !== 'special' && this.state !== 'grab' && this.state !== 'grabbed') { fx(this.x, this.z, this.y + 50, 'lag', 6); this.x = this.hist[0][0]; this.z = this.hist[0][1]; this.freeze = 12; this.fz = 'lag'; popText(this, pick(['LAG!', 'PING 999', 'TIMEOUT', 'DESYNC']), '#f472b6', 13); fx(this.x, this.z, this.y + 50, 'lag', 6); }
      if (this.lag <= 0) this.hist = null; }
    this.dizzy = Math.max(0, this.dizzy - 0.45); if (this.blockT > 0) this.blockT--; if (frame % 120 === 0) this.blockHits = 0;
    if (this.hp > 0 && this.hp < this.hpCap) this.hp = Math.min(this.hpCap, this.hp + 0.05);
    if (this.maxMp) this.mp = Math.min(this.maxMp, this.mp + (this.def.mpReg || 0.4) * (this.hp < this.maxHp * 0.33 ? 2 : 1) * (this.def.mpRegMul || 1));
    if (this.burn > 0) { this.burn--; if (this.burn % 3 === 0) fx(this.x + rnd(-12, 12) * this.s, this.z, this.y + rnd(10, 80) * this.s, 'fire', 1);
      if (this.burn % 24 === 0 && this.hp > 0) { this.hp = Math.max(1, this.hp - 4); this.hpCap = Math.max(this.hp, this.hpCap - 1); this.lastHit = frame; popText(this, 4, '#ffa23a', 13); } }
    if (this.freeze > 0) { this.freeze--; if (this.fz === 'shock' && this.freeze % 5 === 0) fx(this.x, this.z, this.y + rnd(20, 90) * this.s, 'shock', 1); if (this.fz === 'ice' && this.freeze % 9 === 0) fx(this.x, this.z, this.y + rnd(20, 90) * this.s, 'ice', 1); if (this.fz === 'lag' && this.freeze % 3 === 0) fx(this.x, this.z, this.y + rnd(20, 90) * this.s, 'lag', 1); if (this.fz === 'duck' && this.freeze % 24 === 0) popText(this, pick(['???', 'Moment...', 'Ach so!', 'hä?']), '#fde047', 13); this.vx *= 0.85; this.vz = 0; this.physics(); return; }
    this.lastI = I; if (I) this.control(I);
    this.step(); this.thrownHits(); this.physics();
  }
  control(I) {
    const s = this.state;
    if (this.pl) { // kurz zu früh gedrückt (Aufstehen, Landung, Ende eines Wurfs): Angriff und Sprung 8 Frames merken
      if (!this.canAct) { if (I.a && ['hurt', 'rise', 'down', 'throw', 'dash', 'special', 'jatk'].includes(s)) this.bufA = frame; if (I.j && ['hurt', 'rise', 'down', 'throw', 'dash', 'special', 'atk', 'jatk', 'jump'].includes(s)) this.bufJ = frame; }
      else { if (!I.a && !I.j && !I.sp && !I.d) { if (frame - (this.bufA || -99) <= 8) I.a = true; else if (frame - (this.bufJ || -99) <= 8) I.j = true; } this.bufA = this.bufJ = -99; }
    }
    if (s === 'fall' && I.j && this.hp > 0 && this.y > 2) this.bf = true;
    if (s === 'grab') { this.ctrlGrab(I); return; }
    if (s === 'roll') { if (I.a && this.tryPickup(true)) this.setState('roll'); return; }
    if (I.sp && (this.canAct || s === 'block' || (s === 'atk' && this.t > 6))) { if (this.special(I.sp, I.spDir)) return; }
    if (I.d && (s === 'run' || (this.canAct && frame - (this.landT || -99) < 10))) { this.setState('roll'); this.invuln = Math.max(this.invuln, 18); SFX.whoosh(); return; }
    if (this.canAct && I.mx && this.tryGrab(I.mx)) return;
    if (this.canAct) {
      if (I.a) {
        if (this.tryPickup()) return;
        if (this.held && (ITEMS[this.held.kind].heavy || s === 'run')) { this.throwHeld(); return; }
        if (s === 'run') { this.setState('dash'); SFX.whoosh(); return; }
        this.combo = 1; this.queued = false; this.setState('atk'); return;
      }
      if (I.j && !(this.held && ITEMS[this.held.kind].slow)) { const dj = s === 'run'; this.vy = dj ? 6.6 : 8.8; this.y = 0.1; this.vx = dj ? this.face * this.spd * 3.1 : I.mx * this.spd * 1.15; this.vz = I.mz * this.spd * 0.6; this.jatk = false; this.dashJ = dj; this.setState('jump'); SFX.jump(); return; }
      if (I.dh) { this.setState('block'); this.vx = 0; this.vz = 0; return; }
      if (I.mx || I.mz) {
        if (I.mx) this.face = I.mx;
        const hs = this.held && ITEMS[this.held.kind].slow ? 0.55 : 1;
        if (I.run && hs === 1) { if (s !== 'run') this.setState('run'); this.vx = this.face * this.spd * 2.2; this.vz = I.mz * this.spd * 0.45; }
        else { if (s !== 'walk') this.setState('walk'); this.vx = I.mx * this.spd * hs; this.vz = I.mz * this.spd * 0.7 * hs; }
      } else { if (s !== 'idle') this.setState('idle'); this.vx = 0; this.vz = 0; }
      return;
    }
    if (s === 'atk' && I.a && this.t > 3) this.queued = true;
    if (s === 'jump' && I.a && this.held && !this.jatk) { this.throwHeld(true); return; }
    if (s === 'jump' && I.a && !this.jatk) { this.jatk = true; this.state = 'jatk'; this.t = 0; this.hitSet.clear(); SFX.whoosh(); }
    if (s === 'block' && !I.dh && this.t > 6) this.setState('idle');
  }
  step() {
    const t = this.t, f = this.face;
    switch (this.state) {
      case 'atk': {
        const k = this.combo, W8 = this.held && ITEMS[this.held.kind].weapon ? ITEMS[this.held.kind] : null, w = !!W8;
        if (t === (k === 3 ? 6 : 5)) {
          const dmg = (k === 3 ? 13 : 8) * this.pow + (w ? W8.wdmg : 0);
          const n = strike(this, (k === 3 ? 60 : 48) + (w ? (W8.reach || 20) : 0), 22, { dmg, kx: k === 3 ? 4 : 1.6, ky: k === 3 ? 5 : 0, fall: k === 3 || (w && W8.knock), freeze: w ? W8.freeze : 0, stun: 15, superable: true });
          this.batProj(55 + (w ? 20 : 0));
          if (n && w) { this.held.uses--; if (this.held.uses <= 0) { spark(this.x + f * 40, this.z, this.y + 60, '#e2e8f0', 14); popText(this, W8.n + ' kaputt!', '#e2e8f0'); this.held.dead = true; this.held = null; } }
          if (!n) SFX.whoosh(); this.vx = f * (k === 3 ? 2.6 : 1.3);
        }
        this.vx *= 0.82; this.vz = 0;
        if (t > (k === 3 ? 20 : 13)) { if (this.queued && k < 3) { this.queued = false; this.combo++; this.setState('atk'); } else this.setState('idle'); }
        break; }
      case 'dash':
        this.vx = f * this.spd * Math.max(0.5, 2.4 - t * 0.07); this.vz = 0;
        if (t >= 3 && t < 15) strike(this, 52, 22, { dmg: 13 * this.pow, kx: 5, ky: 5, fall: true });
        if (t > 22) this.setState('idle'); break;
      case 'jatk': if (t >= 3 && t < 18) strike(this, this.dashJ ? 62 : 52, 24, { dmg: (this.dashJ ? 17 : 12) * this.pow, kx: this.dashJ ? 7 : 4, ky: 4, fall: true }, 90); break;
      case 'roll': this.vx = f * 7.5 * Math.max(0.2, 1 - t / 22); this.vz *= 0.8; this.invuln = Math.max(this.invuln, 2); if (t % 4 === 0) dust(this.x - f * 10, this.z); if (t > 20) this.setState('idle'); break;
      case 'dizzy': this.vx *= 0.8; if (t > this.stun) { this.setState('idle'); this.dizzy = 0; } break;
      case 'grabbed': { const G = this.grabber; if (!G || (G.state !== 'grab' && !(G.state === 'special' && G.spec.k === 'whirl')) || G.grabbed !== this) { this.grabber = null; this.setState('dizzy'); this.stun = 24; break; } this.x = G.x + G.face * 26 * Math.max(G.s, this.s); this.z = G.z; this.y = 0; this.face = -G.face; this.vx = this.vz = 0; break; }
      case 'grab': { this.vx = this.vz = 0; const o = this.grabbed; if (!o || o.state !== 'grabbed' || t > 110) this.releaseGrab(); break; }
      case 'block': this.vx *= 0.7; this.vz = 0; break;
      case 'hurt': if (t > this.stun) { if (this.dizzy > 30 && !this.def.boss && this.def.armor !== 2 && this.hp > 0) { this.setState('dizzy'); this.stun = 75; popText(this, 'benommen', '#fde047', 12); } else if (this.y > 0) { this.setState('jump'); this.dashJ = false; } else this.setState('idle'); } break;
      case 'fall': if (this.y <= 0 && this.vy <= 0 && t > 2) this.onLand(); break;
      case 'down': if (t > 42) { this.setState('rise'); this.invuln = 30; } break;
      case 'rise': if (t > 16) this.setState('idle'); break;
      case 'throw': if (t > 14) this.setState('idle'); break;
      case 'special': this.updSpecial(); break;
    }
  }
  despair() {
    const D = this.def.desp; this.desp = true; this.def = Object.assign({}, this.def, D, { desp: null, despName: D.n });
    if (D.spdMul) this.spd *= D.spdMul; if (D.drop) { dropItem(D.drop, this.x - this.face * 20, this.z); }
    if (D.twin) { const cl = new Fighter(HEROES.find(h => h.id === this.def.id) || this.def, this.team, this.x - this.face * 40, this.z, { hpMul: 0.5 }); cl.forkOf = this; cl.aiMode = 'melee'; cl.ttl = 900; cl.ally = true; fighters.push(cl); fx(cl.x, cl.z, 50, 'term', 12); }
    callout(this, D.n + '!'); popText(this, D.d, '#fde047', 13); burstEl(this.x, this.z, 90, 'shock'); SFX.special(); shake(6); this.invuln = Math.max(this.invuln, 40);
  }
  thrownHits() {
    if (!this.thrown || this.state !== 'fall') return;
    for (const o of fighters) { if (o === this || o.team !== this.team || o.state === 'dead' || (this.tHit && this.tHit.has(o))) continue;
      if (Math.abs(o.x - this.x) < 36 && Math.abs(o.z - this.z) < 22 && this.y < o.y + 90) { (this.tHit = this.tHit || new Set()).add(o); o.hurtBy(this.thrownBy, { dmg: 22, kx: 5, ky: 6, fall: true, thrown: true, dir: Math.sign(this.vx) || 1 }); spark(o.x, o.z, o.y + 50, '#fff', 8); } }
  }
  physics() {
    const sm = this.slow > 0 ? 0.4 : 1; this.x += this.vx * sm; this.z += this.vz * sm;
    if (this.y > 0 || this.vy > 0) { this.y += this.vy; this.vy -= 0.55; if (this.y <= 0) { this.y = 0; this.vy = 0; this.onLand(); } }
    this.z = clamp(this.z, ZMIN, ZMAX);
    const st = this.state;
    if (this.y === 0 && (st === 'idle' || st === 'hurt' || st === 'down' || st === 'rise' || st === 'throw' || st === 'dead' || st === 'fall' || st === 'dizzy' || st === 'grab')) { this.vx *= 0.78; this.vz *= 0.7; }
    if (this.pl || (stage && stage.arena)) this.x = clamp(this.x, cam.x + 20, cam.x + W - 20); else this.x = clamp(this.x, cam.x - 320, cam.x + W + 320);
  }
  onLand() {
    const s = this.state;
    if (s === 'jump' || s === 'jatk') { this.setState('idle'); this.vx = 0; this.vz = 0; this.dashJ = false; this.landT = frame; }
    else if (s === 'fall') {
      if (this.thrown) { this.thrown = false; this.thrownBy = null; if (this.hp > 0) { this.hp = Math.max(this.hp > 20 ? 1 : 0, this.hp - 18); } shake(5); }
      if (this.bf && this.hp > 0) { this.bf = false; this.setState('idle'); this.vx *= 0.3; this.invuln = 12; dust(this.x, this.z); popText(this, 'Breakfall', '#93c5fd', 12); return; }
      this.bf = false;
      dust(this.x, this.z); if (this.s > 1.2) shake(4);
      if (this.hp <= 0) { this.setState('dead'); SFX.ko(); this.onDeath(); } else this.setState('down');
    } else if (s === 'special') this.specLand = true;
  }
  onDeath() {
    if (this.held) this.dropHeld();
    if (this.isEnemy) {
      const r = Math.random();
      if (this.def.boss) dropItem('pizza', this.x, this.z);
      else if (r < 0.14) dropItem('kaffee', this.x, this.z); else if (r < 0.24) dropItem('mate', this.x, this.z); else if (r < 0.31 && this.def.kind === 'robot') dropItem('arm', this.x, this.z);
      players.forEach(p => { if (p.f && p.f.state !== 'dead') p.score += this.def.boss ? 500 : 50; });
    } else if (this.pl) popText(this, 'K.O.', '#ff4655', 30); else popText(this, 'Prozess beendet', '#e2e8f0', 14);
  }
  hurtBy(src, h) {
    if (this.state === 'dead' || this.invuln > 0 || this.state === 'down' || this.state === 'rise' || this.ghost > 0) return false;
    if (this.captive) { if (src && src.team === 'hero') freeCaptive(this); return false; }
    if (this.disg) revealFake(this);
    if (this.def.mirrorImg) { h = Object.assign({}, h, { dmg: this.hp + 1, fall: true }); }
    if (this.tryT > 0) { if (frame - (this.catchT || 0) > 12) { popText(this, 'catch (e) { }', '#fde047', 15); spark(this.x, this.z, this.y + 60 * this.s, '#fde047', 6); SFX.block(); this.catchT = frame; } return false; }
    const dir = h.dir || (src ? Math.sign(this.x - src.x) || 1 : 1);
    if (this.shield > 0 && src && src.hurtBy && src !== this) {
      this.shield = 0; ring(this.x, this.z, 90, '#c8ff2e'); popText(this, 'KONTER!', '#c8ff2e', 24); SFX.special();
      src.hurtBy(this, { dmg: 34 * this.pow, kx: 6, ky: 7, fall: true, dir: -dir }); return false;
    }
    if (this.state === 'block' && this.face === -dir && !h.unblock && h.proj && (this.def.reflectBlock || this.def.blockReflect || (this.desp && this.def.blockReflect))) { const p = h.proj; p.team = this.team; p.vx = -p.vx * 1.15; p.owner = this; p.hitSet.clear(); popText(this, 'REFLECT', '#c8ff2e', 16); SFX.block(); return false; }
    if (this.state === 'block' && this.face === -dir && !h.unblock) {
      const d = h.dmg * 0.12; this.hp = Math.max(1, this.hp - d); this.hpCap = Math.max(this.hp, this.hpCap - d * 0.3); this.vx = dir * 2.5; this.blockHits++;
      spark(this.x + this.face * 14, this.z, this.y + 55 * this.s, '#9ae6ff', 5); SFX.block();
      if (this.blockHits > 5 || h.dmg > 45) { this.blockHits = 0; this.setState('hurt'); this.stun = 34; popText(this, 'GUARD BREAK', '#ffffff'); }
      return true;
    }
    if (this.state === 'grab') this.releaseGrab();
    if (this.state === 'grabbed' && h.fall) this.grabber = null;
    if (h.superable && this.state === 'dizzy' && !this.def.boss) { h = Object.assign({}, h, { fall: true, ky: 9.5, kx: 2.5, dmg: h.dmg * 1.4 }); popText(this, 'SUPER PUNCH', '#fde047', 20); shake(5); }
    const dmg0 = h.dmg, dmg = dmg0; this.hp -= dmg0; if (!h.thrown) this.hpCap = Math.max(Math.max(this.hp, 0), this.hpCap - dmg0 * 0.35); this.dizzy += dmg; this.flash = 8; this.lastHit = frame;
    popText(this, Math.round(dmg), this.team === 'hero' ? '#ff8a8a' : '#fff6a8', 15 + Math.min(12, dmg / 3));
    hitStar(this.x - dir * 6, this.z, this.y + 58 * this.s, dmg);
    if (h.burn) { if (this.freeze > 0 && this.fz === 'ice') { this.freeze = 0; popText(this, 'AUFGETAUT', '#fdba74', 14); } this.burn = Math.max(this.burn || 0, h.burn); fx(this.x, this.z, this.y + 50 * this.s, 'fire', 10); }
    if (h.confuse) { if (!(this.confT > 0)) popText(this, 'VERWIRRT', '#f472b6', 14); this.confT = Math.max(this.confT || 0, h.confuse); }
    if (h.virus) { if (!(this.virus > 0)) popText(this, 'INFIZIERT', '#4ade80', 14); this.virus = Math.max(this.virus || 0, h.virus); fx(this.x, this.z, this.y + 50 * this.s, 'virus', 8); }
    if (h.slow) { if (!(this.slow > 0)) popText(this, 'OUT OF MEMORY', '#c084fc', 13); this.slow = Math.max(this.slow || 0, h.slow); }
    if (h.lag) { if (!(this.lag > 0)) popText(this, 'VERBINDUNG INSTABIL', '#f472b6', 13); this.lag = Math.max(this.lag || 0, h.lag); fx(this.x, this.z, this.y + 50 * this.s, 'lag', 8); }
    if (this.held && (h.fall || this.hp <= 0)) this.dropHeld();
    if (this.hp <= 0 && (this.def.defects || this.joinOnDefeat) && !this.defected) { defect(this); return true; }
    if (this.hp <= 0 && this.def.nemesis && src && src.def && src.def.id === this.def.nemesis) { src.hpCap = src.maxHp; popText(src, 'Job gerettet! HP-Limit voll', '#4ade80', 18); }
    { const arm = this.armorOff ? 0 : (this.def.armor || 0);
      if (arm && !h.fall && this.hp > 0) { if (frame - (this.armT || 0) > 50) this.armN = 0; this.armT = frame; this.armN = (this.armN || 0) + 1; if (this.armN <= arm) { this.flash = 6; spark(this.x + (src ? Math.sign(src.x - this.x) : 0) * 14, this.z, this.y + 60 * this.s, '#cbd5e1', 6); SFX.block(); return true; } this.armN = 0; } }
    if (this.hp <= 0 || h.fall || this.dizzy > (this.def.boss ? 95 : 44)) {
      if (this.def.boss && this.hp > 0 && !h.fall) { this.setState('hurt'); this.stun = 10; this.dizzy = 0; SFX.hit(); hitstop(3); return true; }
      this.hp = Math.max(0, this.hp); this.dizzy = 0; this.freeze = 0; this.setState('fall');
      this.vy = (h.ky || 4) + (this.hp <= 0 ? 2 : 0); this.y = Math.max(this.y, 0.1); this.vx = dir * (h.kx || 3); this.face = -dir;
      SFX.heavy(); hitstop(this.hp <= 0 ? 7 : 4); shake(this.hp <= 0 ? 5 : 2);
    } else {
      if (this.state === 'grabbed' && h.grab) { SFX.hit(); hitstop(2); return true; }
      this.setState('hurt'); this.stun = h.stun || 16; this.vx = dir * (h.kx || 1.5); this.face = -dir; SFX.hit(); hitstop(2);
      if (h.duck) { this.freeze = Math.max(this.freeze, h.duck); this.fz = 'duck'; popText(this, 'QUACK!', '#fde047', 16); }
      else if (h.freeze) { this.freeze = h.freeze; this.fz = 'ice'; this.burn = 0; popText(this, 'EINGEFROREN', '#9fd8ff', 14); fx(this.x, this.z, this.y + 50 * this.s, 'ice', 10); }
      else if (h.shock) { this.freeze = Math.max(this.freeze, h.shock); this.fz = 'shock'; if (frame - (this.shockTxt || 0) > 40) { popText(this, pick(['BLUE SCREEN', 'KERNEL PANIC', '503', 'SEGFAULT']), '#a5b4fc', 14); this.shockTxt = frame; } fx(this.x, this.z, this.y + 50 * this.s, 'shock', 4); }
    }
    return true;
  }
  tryGrab(mx) {
    if (this.held || this.mutT > 0) return false;
    for (const o of fighters) { if (o.team === this.team || o.team === 'neutral' || o.state !== 'dizzy' || o.def.boss) continue;
      const dx = (o.x - this.x) * mx; if (dx > 0 && dx < 38 * Math.max(1, o.s) && Math.abs(o.z - this.z) < 16) { this.face = mx; this.setState('grab'); this.grabbed = o; this.grabN = 0; o.setState('grabbed'); o.grabber = this; SFX.pick(); return true; } }
    return false;
  }
  ctrlGrab(I) {
    const o = this.grabbed; if (!o) return;
    if (I.sp === 5 && this.def.sp[4] && this.def.sp[4].k === 'whirl') { if (this.special(5, I.spDir)) return; }
    if (I.a && (I.mx || I.mz)) { this.throwBody(I.mx || this.face); return; }
    if (I.a) { this.grabN++; o.hurtBy(this, { dmg: 7 * this.pow, grab: true, stun: 20, dir: this.face }); this.t = 0; if (this.grabN >= 5) { this.releaseGrab(); o.hurtBy(this, { dmg: 6, fall: true, kx: 4, ky: 6, dir: this.face }); } }
    if (I.j) this.releaseGrab();
  }
  throwBody(dir) { const o = this.grabbed; this.releaseGrab(); if (!o) return; this.face = dir; o.grabber = null; o.setState('fall'); o.thrown = true; o.thrownBy = this; o.tHit = new Set(); o.vx = dir * 10; o.vy = 6.5; o.y = 30; o.face = -dir; this.setState('throw'); SFX.whoosh(); popText(o, 'GEWORFEN', '#fde047', 13); }
  releaseGrab() { const o = this.grabbed; this.grabbed = null; if (o && o.state === 'grabbed') { o.grabber = null; o.setState('dizzy'); o.stun = 24; } if (this.state === 'grab') this.setState('idle'); }
  batProj(reach) {
    for (const p of projs) { if (p.team === this.team || p.wall || p.ground || p.dead || p.delay > 0) continue;
      const dx = (p.x - this.x) * this.face; if (dx > -5 && dx < reach && Math.abs(p.z - this.z) < 26 && Math.abs(p.y - (this.y + 45)) < 55) { p.team = this.team; p.owner = this; p.vx = this.face * Math.max(6, Math.abs(p.vx) * 1.2); p.hitSet.clear(); popText(this, 'ZURÜCK!', '#93c5fd', 14); spark(p.x, p.z, p.y + 10, '#93c5fd', 8); SFX.block(); } }
  }
  tryPickup(fromRoll) {
    if (this.held || (!this.pl && !this.ally)) return false;
    for (const it of items) {
      if (it.holder || it.flying || it.dead || it.y > 5) continue;
      if (Math.abs(it.x - this.x) < 36 && Math.abs(it.z - this.z) < 20) {
        const D = ITEMS[it.kind];
        if (D.heal || D.mp) {
          if (D.heal) { this.hpCap = Math.min(this.maxHp, this.hpCap + D.heal); this.hp = Math.min(this.hpCap, this.hp + D.heal); }
          if (D.mp) this.mp = Math.min(this.maxMp, this.mp + D.mp);
          popText(this, D.n + ' ' + D.desc, '#4ade80', 16); SFX.heal(); it.dead = true;
        } else { this.held = it; it.holder = this; SFX.pick(); popText(this, D.n, '#fde68a', 14); }
        if (!fromRoll) { this.setState('throw'); this.t = 9; } return true;
      }
    }
    return false;
  }
  throwHeld(air) {
    const it = this.held, D = ITEMS[it.kind]; this.held = null; it.holder = null; it.flying = true; it.team = this.team; it.owner = this;
    it.x = this.x + this.face * 22; it.z = this.z; it.y = this.y + 60; it.vx = this.face * (D.light ? 13 : 10.5); it.vy = D.light ? 1.6 : 2.6; it.vz = 0; it.hitSet = new Set(); it.boom = D.boomerang ? 1 : 0; it.t0 = frame;
    if (!air) this.setState('throw'); SFX.whoosh();
  }
  dropHeld() { const it = this.held; if (!it) return; this.held = null; it.holder = null; it.y = 30; it.vy = 3; it.vx = -this.face * 2; }
  special(n, dir) {
    const list = this.mutT > 0 && this.mutSp && this.mutSp.length ? this.mutSp : this.def.sp; const sp0 = list && list[(n - 1) % list.length]; if (!sp0) return false;
    const sp = this.desp && this.def.halfMp ? Object.assign({}, sp0, { mp: Math.round(sp0.mp / 2) }) : sp0;
    if (this.mp < sp.mp) { if (this.pl && frame - (this.noMpT || 0) > 30) { popText(this, 'Zu wenig MP', '#93c5fd', 14); this.noMpT = frame; } return false; }
    this.mp -= sp.mp; if (dir) this.face = dir; if (this.team === 'hero' && this.pl) lastHeroSpec = sp; this.beginSpec(sp); return true;
  }
  beginSpec(sp) {
    this.spec = sp; this.setState('special'); this.specLand = false; this.vx = 0; this.vz = 0; this.repN = 0; if (this.stealthT > 0 && sp.k !== 'stealth') { this.stealthT = 1; }
    if (this.pl || this.def.boss) { SFX.special(); callout(this, sp.n); const el = elOf(sp); if (el) { fx(this.x, this.z, this.y + 50 * this.s, el, 12); ring(this.x, this.z, 60, EL_COL[el]); } }
  }
  updSpecial() {
    const sp = this.spec, t = this.t, f = this.face, foe = this.team === 'hero' ? 'enemy' : 'hero';
    switch (sp.k) {
      case 'proj':
        if (t === 8) { const cnt = sp.count || 1;
          for (let i = 0; i < cnt; i++) { const zo = cnt > 1 && !sp.homing ? (i - (cnt - 1) / 2) * 24 : 0;
            spawnProj({ kind: sp.proj, x: this.x + f * 30 * this.s, z: clamp(this.z + zo, ZMIN, ZMAX), y: sp.arc ? 70 : 48 * this.s, vx: f * sp.spd, vy: sp.arc ? 4.2 : 0, grav: sp.arc ? 0.18 : 0, arc: sp.arc,
              team: this.team, dmg: sp.dmg * (this.team === 'enemy' && !this.def.boss ? 1.3 : 1), pierce: sp.pierce, fall: sp.fall, freeze: sp.freeze, homing: sp.homing, owner: this, life: sp.homing ? 220 : 120, delay: sp.homing ? i * 7 : 0, spd0: sp.spd, burn: sp.burn, shock: sp.shock, virus: sp.virus, lag: sp.lag, confuse: sp.confuse }); } }
        if (sp.rep && t > 10 && t < 26 && this.lastI && this.lastI.a && (this.repN || 0) < sp.rep && this.mp >= sp.repMp) { this.repN = (this.repN || 0) + 1; this.mp -= sp.repMp; this.t = 6; }
        if (t > 22) this.setState('idle'); break;
      case 'upper':
        if (t === 6) { this.vy = 9.5; this.y = 0.1; this.vx = f * 2.5; }
        if (t >= 6 && t < 24) { strike(this, 56, 26, { dmg: sp.dmg, kx: 2, ky: 10, fall: true, burn: sp.burn }, 130); if (sp.burn) fx(this.x + this.face * 18, this.z, this.y + 90, 'fire', 2); }
        if ((this.specLand && t > 8) || t > 90) this.setState('idle'); break;
      case 'dash':
        if (t >= 6 && t < 30) { this.vx = f * (sp.ghost ? 13 : 11); this.vz = 0; if (sp.ghost) this.ghost = 2; strike(this, 58, 26, { dmg: sp.dmg, kx: 6, ky: 6, fall: !sp.shock && !sp.lag, burn: sp.burn, shock: sp.shock, lag: sp.lag }); if (t % 3 === 0) parts.push({ k: 'line', x: this.x - f * 20, z: this.z, y: this.y + rnd(20, 80) * this.s, vx: -f * 2, vy: 0, life: 12, max: 12, col: sp.burn ? '#ff7a1a' : sp.shock ? '#a5b4fc' : '#ffffff' }); const el = elOf(sp); if (el) fx(this.x - f * 10, this.z, this.y + rnd(10, 80) * this.s, el, 2); }
        else if (t >= 30) { this.vx *= 0.7; if (sp.rep && this.lastI && this.lastI.a && (this.repN || 0) < sp.rep && this.mp >= sp.repMp) { this.repN = (this.repN || 0) + 1; this.mp -= sp.repMp; this.t = 4; this.hitSet.clear(); popText(this, 'Reload ' + (this.repN + 1), '#fdba74', 13); } else if (t > 38) this.setState('idle'); } break;
      case 'slam':
        if (t === 4) { this.vy = 11.5; this.y = 0.1; this.vx = f * 3; }
        if (this.specLand) { areaHit(this, sp.r, { dmg: sp.dmg, kx: 5, ky: 7, fall: !sp.shock, shock: sp.shock }); ring(this.x, this.z, sp.r, '#a5b4fc'); burstEl(this.x, this.z, sp.r, 'shock'); shake(8); SFX.heavy(); this.setState('idle'); } else if (t > 150) this.setState('idle'); break;
      case 'area':
        if (t === 10 || (sp.twice && t === 24)) { areaHit(this, sp.r, { dmg: sp.dmg, kx: 4, ky: sp.fall ? 7 : 2, fall: sp.fall, freeze: sp.freeze, shock: sp.shock, burn: sp.burn, lag: sp.lag, virus: sp.virus, confuse: sp.confuse, stun: 28 }); const el = elOf(sp); ring(this.x, this.z, sp.r, el ? EL_COL[el] : this.team === 'hero' ? '#fde047' : '#f43f5e'); if (el) burstEl(this.x, this.z, sp.r, el); shake(5); SFX.heavy(); }
        if (t > (sp.twice ? 34 : 26)) this.setState('idle'); break;
      case 'beam':
        if (t >= 10 && t < 48 && (t - 10) % 6 === 0) beamHit(this, 640, { dmg: sp.dmg, kx: 1.4, stun: 14, shock: sp.shock, burn: sp.burn && t === 16 ? sp.burn : 0, confuse: sp.confuse, freeze: sp.freeze && t === 40 ? sp.freeze : 0 });
        if (t > 54) this.setState('idle'); break;
      case 'heal':
        if (t === 12) { SFX.heal(); const hv = Math.round(sp.heal * (this.def.healMul || 1)); for (const o of fighters) if (o.team === this.team && o.state !== 'dead') { o.hpCap = Math.min(o.maxHp, Math.max(o.hpCap, o.hp + hv)); o.hp = Math.min(o.hpCap, o.hp + hv); popText(o, '+' + hv + ' HP', '#4ade80', 18); ring(o.x, o.z, 50, '#4ade80'); } }
        if (t > 30) this.setState('idle'); break;
      case 'shield': if (t === 1) { this.shield = sp.dur; ring(this.x, this.z, 60, '#c8ff2e'); } if (t > 12) this.setState('idle'); break;
      case 'rain':
        if (t === 10) for (let i = 0; i < sp.count; i++) {
          let x; if (this.team === 'enemy') { const tg = pick(fighters.filter(o => o.team === foe && o.state !== 'dead')) || this; x = tg.x + rnd(-160, 160); } else x = this.x + f * (70 + i * 75 + rnd(0, 40));
          { const fi = sp.proj === 'fireice' ? (i % 2 ? { burn: 120 } : { freeze: 90, fall: false }) : {}; spawnProj(Object.assign({ kind: sp.proj, x, z: rnd(ZMIN + 10, ZMAX - 10), y: 380 + rnd(0, 260), vx: 0, vy: -2, grav: 0.22, ground: true, team: this.team, dmg: sp.dmg, fall: true, life: 400, owner: this, w: 30, h: 40, pierce: !!(this.def.pierceRain && sp.proj === 'tree') }, fi)); }
        }
        if (t > 28) this.setState('idle'); break;
      case 'wall': if (t === 10) spawnProj({ kind: 'firewall', x: this.x + f * 90, z: this.z, y: 0, vx: f * 0.7, team: this.team, dmg: sp.dmg, pierce: true, wall: true, life: 260, tick: 16, owner: this, w: 30, h: 90, zr: 26, burn: sp.burn }); if (t > 20) this.setState('idle'); break;
      case 'trycatch': if (t === 1) { this.tryT = sp.dur; ring(this.x, this.z, 70, '#fde047'); spark(this.x, this.z, this.y + 60, '#fde047', 12); } if (t > 14) this.setState('idle'); break;
      case 'fork':
        if (t === 12) { for (const o of fighters) if (o.forkOf === this && o.state !== 'dead') { o.gone = true; fx(o.x, o.z, o.y + 50, 'lag', 10); }
          const cl = new Fighter(this.def, this.team, this.x - f * 40, this.z, { hpMul: 0.4 }); cl.forkOf = this; cl.aiMode = 'melee'; cl.ttl = sp.dur; cl.face = f; cl.invuln = 30; cl.y = 0.1; cl.vy = 5; cl.setState('jump');
          fighters.push(cl); fx(cl.x, cl.z, 50, 'lag', 14); ring(cl.x, cl.z, 60, '#e2e8f0'); popText(cl, 'fork()', '#e2e8f0', 18); }
        if (t > 24) this.setState('idle'); break;
      case 'gust':
        if (t === 10) { SFX.whoosh(); shake(4);
          for (const o of foes(this)) { const dx = (o.x - this.x) * f; if (dx > -10 && dx < 460 && Math.abs(o.z - this.z) < 70) o.hurtBy(this, { dmg: sp.dmg, kx: 11, ky: 5, fall: true, dir: f, unblock: true }); }
          for (const p of projs) if (p.team !== this.team && !p.wall && (p.x - this.x) * f > -10 && (p.x - this.x) * f < 460 && Math.abs(p.z - this.z) < 70) { p.team = this.team; p.owner = this; p.vx = f * Math.max(4, Math.abs(p.vx)); p.hitSet.clear(); } }
        if (t >= 8 && t < 26) for (let i = 0; i < 3; i++) parts.push({ k: 'line', x: this.x + f * rnd(20, 420), z: this.z + rnd(-50, 50), y: rnd(10, 110), vx: f * rnd(8, 14), vy: 0, life: 12, max: 12, col: 'rgba(226,232,240,.85)' });
        if (t > 30) this.setState('idle'); break;
      case 'leakpool': if (t === 10) spawnProj({ kind: 'leak', x: this.x + f * 110, z: this.z, y: 0, vx: 0, team: this.team, dmg: sp.dmg, pierce: true, wall: true, life: 360, tick: 20, owner: this, w: 170, h: 30, zr: 45, slow: sp.slow }); if (t > 20) this.setState('idle'); break;
      case 'breakpoint':
        if (t === 10) { breakT = sp.dur; breakTeam = this.team; SFX.special(); ring(this.x, this.z, 240, '#60a5fa'); popText(this, '⏸ Breakpoint gesetzt', '#93c5fd', 18); }
        if (t > 22) this.setState('idle'); break;
      case 'duck':
        if (t === 10) { spawnProj({ kind: 'duck', x: this.x + f * 30, z: this.z, y: 0, vx: f * 2.6, team: this.team, dmg: sp.dmg, pierce: true, wall: true, life: 420, tick: 45, owner: this, w: 30, h: 34, zr: 22, duck: 50 }); tone(700, 0.12, 'sawtooth', 0.1, 0.6); }
        if (t > 20) this.setState('idle'); break;
      case 'convert':
        if (t === 10) { let best = null, bd = 1e9;
          for (const o of foes(this)) { const dx = (o.x - this.x) * f; if (o.def.boss || o.pl || o.convT > 0 || dx < -20 || dx > 320 || Math.abs(o.z - this.z) > 60) continue; const d = Math.abs(dx) + Math.abs(o.z - this.z) * 2; if (d < bd) { bd = d; best = o; } }
          if (best) { best.origTeam = best.team; best.team = this.team; best.convT = sp.dur; best.tgt = null; best.pend = null; best.freeze = 0; best.burn = 0; best.virus = 0; if (best.state !== 'fall') best.setState('idle'); best.hp = Math.max(best.hp, best.maxHp * 0.5);
            popText(best, pick(['Überzeugt!', 'Ich bin dabei!', 'Gutes Argument.', 'Klingt agil!']), '#4ade80', 17); spark(best.x, best.z, best.y + 90, '#4ade80', 12); ring(best.x, best.z, 50, '#4ade80'); }
          else popText(this, 'Niemand zum Überreden', '#94a3b8', 13); }
        if (t > 22) this.setState('idle'); break;
      case 'ssh':
        if (t === 6) { let tg = null, bd = 1e9; for (const o of foes(this)) { const d = Math.abs(o.x - this.x) + Math.abs(o.z - this.z) * 2; if (d < bd && d < 700) { bd = d; tg = o; } }
          if (tg) { fx(this.x, this.z, this.y + 50, 'term', 12); this.x = tg.x - (tg.face || 1) * 45; this.z = tg.z; this.face = Math.sign(tg.x - this.x) || 1; this.y = 0; this.vy = 0; fx(this.x, this.z, 50, 'term', 12); popText(this, 'ssh root@' + (tg.def.short || 'host').toLowerCase(), '#4ade80', 13); SFX.whoosh(); } }
        if (t >= 10 && t < 20) { this.vx = 0; strike(this, 70, 30, { dmg: sp.dmg, kx: 6, ky: 7, fall: true, unblock: true }); }
        if (t > 30) this.setState('idle'); break;
      case 'whirl': {
        const o = this.grabbed;
        if (t % 6 === 0) this.face = -this.face;
        if (o && o.state === 'grabbed') { o.x = this.x + this.face * 30; o.z = this.z; o.y = 20; if (t % 8 === 0) { for (const e of foes(this)) if (e !== o && Math.abs(e.x - this.x) < 90 && Math.abs(e.z - this.z) < 40) e.hurtBy(this, { dmg: sp.dmg * 0.5, kx: 7, ky: 7, fall: true, dir: Math.sign(e.x - this.x) || 1 }); } }
        else if (t % 8 === 0) areaHit(this, 95, { dmg: sp.dmg * 0.35, kx: 6, ky: 6, fall: t > 30, stun: 14 });
        if (t % 3 === 0) parts.push({ k: 'ring', x: this.x, z: this.z, y: 0, r: 70, life: 10, max: 10, col: '#4ade80' });
        if (t >= 40) { if (o && o.state === 'grabbed') { this.throwBody(this.face); o.vx *= 1.4; o.hurtBy(this, { dmg: sp.dmg, fall: true, kx: 12, ky: 8, dir: this.face, thrown: true }); popText(this, 'MIGRATION!', '#4ade80', 18); } this.setState('idle'); }
        break; }
      case 'oncall': {
        if (t === 8) { let best = null; for (const o of fighters) if (o !== this && o.team === this.team && o.state !== 'dead' && (!best || o.hp / o.maxHp < best.hp / best.maxHp)) best = o;
          fx(this.x, this.z, this.y + 50, 'term', 10);
          if (best) { this.x = best.x - (best.face || 1) * 40; this.z = best.z; this.face = best.face || 1; best.hp = Math.min(best.maxHp, best.hp + sp.heal); best.hpCap = Math.max(best.hpCap, best.hp); popText(best, '+' + sp.heal + ' HP · On-Call', '#4ade80', 16); ring(best.x, best.z, 60, '#4ade80'); }
          else { this.hp = Math.min(this.hpCap, this.hp + sp.heal / 2); popText(this, 'Niemand zu retten', '#94a3b8', 13); }
          fx(this.x, this.z, 50, 'term', 10); SFX.heal(); }
        if (t > 22) this.setState('idle'); break; }
      case 'wave': if (t === 10) spawnProj({ kind: 'wave', x: this.x + f * 40, z: this.z, y: 0, vx: f * 6.5, team: this.team, dmg: sp.dmg, pierce: true, life: 75, owner: this, w: 50, h: 70, zr: 34, lift: true }); if (t > 22) this.setState('idle'); break;
      case 'mutate': {
        if (t === 8) { let tg = this.grabbed; if (!tg) { let bd = 1e9; for (const o of foes(this)) { const d = Math.abs(o.x - this.x) + Math.abs(o.z - this.z) * 2; if (!o.def.boss && d < bd && d < 260) { bd = d; tg = o; } } }
          if (tg) { this.mutDef = tg.def; this.mutSp = (tg.def.sp || []).map(s => Object.assign({}, s, { mp: Math.max(30, s.mp || 40), cd: 0 })); this.mutT = sp.dur; popText(this, 'Mutation: ' + tg.def.short, '#c8ff2e', 16); fx(this.x, this.z, this.y + 50, 'lag', 16); if (this.grabbed) this.releaseGrab(); }
          else popText(this, 'Kein Testobjekt', '#94a3b8', 13); }
        if (t > 20) this.setState('idle'); break; }
      case 'stealth': if (t === 4) { this.stealthT = sp.dur; this.critNext = true; fx(this.x, this.z, this.y + 50, 'term', 12); for (const o of fighters) if (o.tgt === this) o.tgt = null; popText(this, 'Stealth', '#94a3b8', 14); } if (t > 12) this.setState('idle'); break;
      case 'aiheal':
        if (t === 12) { for (const o of fighters) if (o.team === this.team && o.state !== 'dead' && Math.abs(o.x - this.x) < 340 && Math.abs(o.z - this.z) < 120) { o.hp = Math.min(o.maxHp, o.hp + sp.heal); o.hpCap = Math.max(o.hpCap, o.hp); if (o !== this) { if (!(o.buffT > 0)) o.pow *= 1.25; o.buffT = sp.buff; } spark(o.x, o.z, o.y + 90, '#fde68a', 6); } ring(this.x, this.z, 160, '#fde68a'); SFX.heal(); popText(this, sp.angel ? 'Stock-Foto-Engel!' : 'Empfohlen für dich!', '#fde68a', 14); }
        if (t > 26) this.setState('idle'); break;
      case 'mirrors':
        if (t === 14) { for (let i = 0; i < sp.count; i++) { const m = spawnEnemy('edualc_m', i ? -1 : 1); m.x = this.x + (i ? -150 : 150); m.z = clamp(this.z + (i ? 50 : -50), ZMIN, ZMAX); m.hp = m.maxHp; fx(m.x, m.z, 60, 'lag', 14); }
          const ms = fighters.filter(o => o.def.id === 'edualc_m' && o.state !== 'dead'); if (ms.length && Math.random() < 0.7) { const m = pick(ms); const tx = m.x, tz = m.z; m.x = this.x; m.z = this.z; this.x = tx; this.z = tz; } popText(this, 'Welcher ist echt?', '#c7d2fe', 18); }
        if (t > 30) this.setState('idle'); break;
      case 'mirrorsp': {
        const L = lastHeroSpec;
        if (t === 2) { if (L && !['mirrorsp', 'fork', 'mutate', 'oncall', 'convert', 'breakpoint', 'heal', 'trycatch', 'stealth', 'shield'].includes(L.k)) { this.beginSpec(Object.assign({}, L, { mp: 0, n: 'Gespiegelt: ' + L.n, dmg: Math.round((L.dmg || 12) * 1.1) })); popText(this, 'Danke für die Trainingsdaten.', '#c7d2fe', 14); }
          else this.beginSpec({ n: 'Spiegelstrahl', k: 'beam', mp: 0, dmg: 7, shock: 20 }); }
        else if (t > 2) this.setState('idle');
        break; }
      case 'singularity':
        if (t === 1) { popText(this, 'SINGULARITÄT', '#ffffff', 30); SFX.special(); }
        if (t < 70) { this.invuln = 2; if (t % 4 === 0) for (const o of fighters) if (o !== this && o.state !== 'dead') { o.x += Math.sign(this.x - o.x) * 2; } }
        if (t === 70) { for (const o of foes(this)) o.hurtBy(this, { dmg: sp.dmg, kx: 9, ky: 9, fall: true, unblock: true, dir: Math.sign(o.x - this.x) || 1 }); shake(16); SFX.heavy(); hitstop(10); flashT = 22; }
        if (t > 92) this.setState('idle'); break;
      case 'summon': if (t === 12 && fighters.filter(o => o.team === 'enemy' && o.state !== 'dead').length < 3 + players.length) for (let i = 0; i < sp.count; i++) spawnEnemy(sp.who, i % 2 ? -1 : 1); if (t > 30) this.setState('idle'); break;
    }
  }
}

function foes(a) { return fighters.filter(o => o.team !== a.team && o.team !== 'neutral' && o.state !== 'dead'); }
function strike(a, reach, zr, h, yr) {
  let n = 0;
  for (const o of fighters) {
    if (o.team === a.team || o.state === 'dead' || a.hitSet.has(o)) continue;
    const dx = (o.x - a.x) * a.face;
    if (dx > -12 && dx < reach * a.s && Math.abs(o.z - a.z) < zr * Math.max(1, a.s * 0.9) && Math.abs(o.y - a.y) < (yr || 70)) {
      a.hitSet.add(o);
      let hh = Object.assign({ dir: a.face }, h); if (a.critNext) { hh.dmg *= 2; hh.fall = true; a.critNext = false; a.stealthT = 0; popText(a, 'KRITISCH!', '#ef4444', 20); }
      if (o.hurtBy(a, hh)) { n++; if (a.maxMp) a.mp = Math.min(a.maxMp, a.mp + 4); if (a.pl) a.pl.score += Math.round(h.dmg); }
    }
  }
  return n;
}
function areaHit(a, r, h) { for (const o of foes(a)) { const ex = (o.x - a.x) / r, ez = (o.z - a.z) / (r * 0.5); if (ex * ex + ez * ez < 1 && o.y < 140) o.hurtBy(a, Object.assign({}, h, { dir: Math.sign(o.x - a.x) || a.face })); } }
function beamHit(a, len, h) { for (const o of foes(a)) { const dx = (o.x - a.x) * a.face; if (dx > 0 && dx < len && Math.abs(o.z - a.z) < 24 && o.y < 100) o.hurtBy(a, Object.assign({ dir: a.face }, h)); } }

/* Projektile */
const PSIZE = { fireball: [30, 28], sql: [44, 26], flex: [14, 14], container: [42, 40], bug: [16, 14], freeze: [18, 18], tree: [26, 40], cr: [20, 22], schulung: [22, 22], ticket: [18, 18], form: [20, 22], buzz: [46, 26], firewall: [30, 90], absage: [22, 18], wave: [50, 70], packet: [24, 14], hallu: [26, 26], hand: [26, 24], code: [36, 22], alert: [20, 22], check: [20, 20], key: [24, 12], drone: [30, 14], fireice: [24, 24] };
const BUZZ = ['SYNERGIE!', 'DISRUPTION', 'KI-FIRST', 'AGIL!!', 'PARADIGMA', 'SCALE UP', 'BLOCKCHAIN', '10X', 'NEW WORK', 'QUICK WIN'];
function spawnProj(o) {
  const sz = PSIZE[o.kind] || [20, 20];
  projs.push(Object.assign({ t: 0, vz: 0, vy: 0, grav: 0, life: 120, hitSet: new Set(), w: sz[0], h: sz[1], zr: 20, rot: 0, word: pick(BUZZ), col: pick(['#f43f5e', '#22c55e', '#3b82f6', '#eab308']) }, o));
}
function updProj(p) {
  if (p.delay > 0) { p.delay--; if (p.owner) { p.x = p.owner.x + p.owner.face * 30; p.z = p.owner.z; } return; }
  p.t++;
  if (p.homing) { const tg = nearestFoe(p); if (tg) { p.vz += Math.sign(tg.z - p.z) * 0.22; p.vz *= 0.93; p.vx += ((Math.sign(tg.x - p.x) || 1) * p.spd0 - p.vx) * 0.04; } }
  if (p.kind === 'fireball' || (p.kind === 'container' && p.burn)) fx(p.x - Math.sign(p.vx) * 10, p.z, p.y + 10, 'fire', 2); else if (p.kind === 'freeze' && p.t % 2 === 0) fx(p.x, p.z, p.y + 10, 'ice', 1); else if (p.shock && p.t % 4 === 0) fx(p.x, p.z, p.y + 10, 'shock', 1);
  if (p.kind === 'duck') { const tg = nearestFoe(p); if (tg) { p.vx = (Math.sign(tg.x - p.x) || 1) * 2.6; p.vz = clamp((tg.z - p.z) * 0.05, -1.4, 1.4); } if (p.t % 70 === 0) tone(700, 0.1, 'sawtooth', 0.06, 0.6); }
  if (p.kind === 'leak' && p.t % 5 === 0) fx(p.x + rnd(-70, 70), p.z + rnd(-12, 12), 2, 'leak', 1);
  if (p.confuse && p.t % 3 === 0) fx(p.x, p.z, p.y + 10, 'lag', 1); if (p.kind === 'fireice' && p.t % 2 === 0) fx(p.x, p.z, p.y + 14, p.burn ? 'fire' : 'ice', 1);
  if (p.virus && p.t % 3 === 0) fx(p.x, p.z, p.y + 10, 'virus', 1); if (p.lag && p.t % 3 === 0) fx(p.x, p.z, p.y + 10, 'lag', 1);
  if (p.kind === 'firewall' && p.t % 3 === 0) fx(p.x + rnd(-20, 20), p.z, rnd(10, 70), 'fire', 1);
  p.x += p.vx; p.z = clamp(p.z + p.vz, ZMIN - 5, ZMAX + 5); if (p.grav) p.vy -= p.grav; p.y += p.vy; p.rot += 0.15;
  if (p.y <= 0 && (p.grav || p.ground) && p.kind !== 'duck') {
    p.y = 0;
    if (p.arc) { for (const o of fighters) if (o.team !== p.team && o.state !== 'dead' && Math.abs(o.x - p.x) < 80 && Math.abs(o.z - p.z) < 34 && !p.hitSet.has(o)) o.hurtBy(p.owner, { dmg: p.dmg, kx: 5, ky: 6, fall: true, burn: p.burn, dir: Math.sign(p.vx) || 1 }); shake(8); if (p.burn) burstEl(p.x, p.z, 80, 'fire'); SFX.heavy(); dust(p.x, p.z); dust(p.x + 20, p.z); }
    else dust(p.x, p.z);
    p.dead = true;
  }
  if (--p.life <= 0) p.dead = true;
  if (p.wall && p.t % p.tick === 0) p.hitSet.clear();
  for (const o of fighters) {
    if (o.team === p.team || o.state === 'dead' || p.hitSet.has(o)) continue;
    if (Math.abs(o.x - p.x) < p.w * 0.5 + 12 && Math.abs(o.z - p.z) < p.zr && p.y < o.y + 92 * o.s && p.y + p.h > o.y) {
      if (o.shield > 0 && !p.wall) { p.team = o.team; p.vx = -p.vx * 1.2; p.owner = o; p.hitSet.clear(); popText(o, 'REFLECT', '#c8ff2e', 18); SFX.block(); break; }
      p.hitSet.add(o);
      if (p.lift) { o.hurtBy(p.owner, { dmg: p.dmg, fall: true, kx: 2, ky: 11, dir: Math.sign(p.vx) || 1 }); continue; }
      o.hurtBy(p.owner, { proj: p.wall || p.ground ? null : p, dmg: p.dmg, kx: p.slow ? 0 : p.fall ? 4 : 2, ky: p.fall ? 5 : 0, fall: p.fall, freeze: p.freeze, shock: p.shock, burn: p.burn, virus: p.virus, lag: p.lag, slow: p.slow, duck: p.duck, confuse: p.confuse, dir: Math.sign(p.vx) || (o.x > p.x ? 1 : -1), stun: p.slow ? 6 : 18 });
      if (p.kind === 'fireball') burstEl(p.x, p.z, 50, 'fire'); if (p.kind === 'freeze') { burstEl(p.x, p.z, 40, 'ice'); if (Math.random() < 0.4 && !items.some(i => i.kind === 'eisbug')) { dropItem('eisbug', p.x, p.z); popText(o, 'Bug eingefroren!', '#9fd8ff', 13); } }
      if (!p.pierce) { p.dead = true; spark(p.x, p.z, p.y + 10, '#fff', 6); break; }
    }
  }
}
function projClash() {
  for (let i = 0; i < projs.length; i++) for (let j = i + 1; j < projs.length; j++) {
    const a = projs[i], b = projs[j]; if (a.team === b.team || a.dead || b.dead || a.delay > 0 || b.delay > 0) continue;
    if (Math.abs(a.x - b.x) < (a.w + b.w) / 2 && Math.abs(a.z - b.z) < 24 && Math.abs(a.y - b.y) < 40) {
      if (!a.pierce) a.dead = true; if (!b.pierce) b.dead = true; if (a.dead || b.dead) spark((a.x + b.x) / 2, a.z, a.y + 10, '#fde047', 8);
    }
  }
}
function nearestFoe(p) { let best = null, bd = 1e9; for (const o of fighters) { if (o.team === p.team || o.team === 'neutral' || o.state === 'dead' || o.stealthT > 0) continue; const d = Math.abs(o.x - p.x) + Math.abs(o.z - p.z) * 2; if (d < bd) { bd = d; best = o; } } return best; }

/* Items */
function dropItem(kind, x, z) { items.push({ kind, x, z, y: 40, vx: rnd(-1, 1), vy: 4, vz: 0, uses: ITEMS[kind].uses || 0 }); }
function updItem(it) {
  if (it.holder) { const h = it.holder; it.x = h.x; it.z = h.z; it.y = h.y; if (h.state === 'dead' || h.gone) h.dropHeld(); return; }
  it.x += it.vx; it.z = clamp(it.z + it.vz, ZMIN, ZMAX);
  if (it.y > 0 || it.vy > 0) { it.y += it.vy; it.vy -= 0.4; if (it.y <= 0) { it.y = 0; it.vy = 0; it.vx = 0; if (it.flying) { it.flying = false; dust(it.x, it.z); } } }
  if (it.flying && it.boom === 1 && frame - it.t0 > 24) { it.boom = 2; it.vx = -it.vx; it.vy = 1.5; it.hitSet = new Set(); }
  if (it.flying) {
    for (const o of fighters) {
      if (o.team === it.team || o.state === 'dead' || it.hitSet.has(o)) continue;
      if (Math.abs(o.x - it.x) < 30 && Math.abs(o.z - it.z) < 20 && it.y < o.y + 90 * o.s) {
        it.hitSet.add(o); o.hurtBy(it.owner, { dmg: ITEMS[it.kind].dmg || 18, kx: 5, ky: 5, fall: !ITEMS[it.kind].light || ITEMS[it.kind].dmg > 15, thrown: true, dir: Math.sign(it.vx) || 1 });
        if (it.boom === 1) { it.boom = 2; it.vx = -it.vx; it.hitSet.add(o); continue; }
        it.vx *= -0.25; it.flying = false; it.vy = 3; shake(4);
      }
    }
  }
  it.x = clamp(it.x, cam.x - 200, cam.x + W + 600);
}

/* Partikel & Texte */
const EL_COL = { fire: '#ff7a1a', ice: '#7dd3fc', shock: '#a5b4fc', virus: '#4ade80', leak: '#c084fc', lag: '#f472b6', wind: '#e2e8f0' };
function elOf(sp) { return sp.burn ? 'fire' : sp.freeze ? 'ice' : sp.shock ? 'shock' : sp.virus ? 'virus' : sp.slow ? 'leak' : sp.lag ? 'lag' : sp.wind ? 'wind' : null; }
function fx(x, z, y, el, n) {
  for (let i = 0; i < n; i++) {
    if (el === 'fire') parts.push({ k: 'flame', x: x + rnd(-8, 8), z, y: y + rnd(-6, 6), vx: rnd(-0.6, 0.6), vy: rnd(1, 2.6), life: rnd(16, 28), max: 28, sz: rnd(5, 11) });
    else if (el === 'ice') parts.push({ k: 'ice', x: x + rnd(-14, 14), z, y: y + rnd(-10, 10), vx: rnd(-2, 2), vy: rnd(0, 3), life: rnd(20, 34), max: 34, sz: rnd(3, 7) });
    else if (el === 'virus' || el === 'leak') parts.push({ k: 'bubble', x: x + rnd(-12, 12), z, y: y + rnd(-8, 8), vx: rnd(-0.5, 0.5), vy: el === 'leak' ? rnd(-0.6, 0.2) : rnd(0.6, 1.6), life: rnd(22, 36), max: 36, sz: rnd(3, 7), col: EL_COL[el] });
    else if (el === 'lag') parts.push({ k: 'glitch', x: x + rnd(-24, 24), z, y: y + rnd(-30, 30), vx: 0, vy: 0, life: rnd(6, 12), max: 12, w: rnd(10, 44), h: rnd(3, 9), col: pick(['#f472b6', '#22d3ee', '#ffffff']) });
    else if (el === 'wind') parts.push({ k: 'line', x: x + rnd(-20, 20), z, y: y + rnd(-20, 20), vx: rnd(5, 9) * (Math.random() < 0.5 ? -1 : 1), vy: 0, life: 12, max: 12, col: 'rgba(226,232,240,.85)' });
    else if (el === 'term') parts.push({ k: 'glyph', x: x + rnd(-20, 20), z, y: y + rnd(-40, 40), vx: 0, vy: rnd(0.5, 1.5), life: rnd(16, 28), max: 28, ch: pick(['0', '1', '$', '>', '#', '_']) });
    else parts.push({ k: 'bolt', x: x + rnd(-10, 10), z, y: y + rnd(-10, 10), vx: 0, vy: 0, life: rnd(6, 11), max: 11, sz: rnd(18, 40), seed: Math.random() * 99 });
  }
}
function burstEl(x, z, r, el) {
  for (let i = 0; i < 18; i++) { const a = Math.random() * 6.283, d = Math.random() * r; fx(x + Math.cos(a) * d, z + Math.sin(a) * d * 0.4, rnd(0, 30), el, 1); }
  const col = { fire: '255,140,40', ice: '150,220,255', shock: '165,180,252', virus: '74,222,128', leak: '192,132,252', lag: '244,114,182', wind: '226,232,240' }[el] || '165,180,252';
  parts.push({ k: 'glow', x, z, y: 30, life: 14, max: 14, r: r * 1.2, col });
}
function spark(x, z, y, col, n) { for (let i = 0; i < n; i++) parts.push({ k: 'spark', x, z, y, vx: rnd(-4, 4), vy: rnd(1, 6), life: rnd(14, 26), max: 26, col, sz: rnd(2, 5) }); }
function dust(x, z) { for (let i = 0; i < 6; i++) parts.push({ k: 'dust', x: x + rnd(-20, 20), z, y: 2, vx: rnd(-1.5, 1.5), vy: rnd(0.3, 1.2), life: 26, max: 26, col: 'rgba(230,225,215,', sz: rnd(6, 12) }); }
function ring(x, z, r, col) { parts.push({ k: 'ring', x, z, y: 0, r, life: 24, max: 24, col }); }
function hitStar(x, z, y, dmg) { parts.push({ k: 'star', x, z, y, life: 8, max: 8, sz: 14 + Math.min(26, dmg * 0.8), col: dmg > 20 ? '#ffde3b' : '#ffffff' }); spark(x, z, y, '#ffe680', 4 + Math.min(8, dmg / 4)); }
function popText(f, txt, col, size) { texts.push({ x: f.x + rnd(-10, 10), z: f.z, y: f.y + 100 * f.s, txt: String(txt), col, size: size || 16, life: 50, max: 50 }); }
function callout(f, txt) { texts.push({ x: f.x, z: f.z, y: f.y + 125 * f.s, txt, col: f.pl ? PCOL[f.pl.i] : '#f43f5e', size: 22, life: 70, max: 70, big: true }); }

/* Gegner */
function spawnEnemy(id, side) {
  const d = VILLAINS[id], n = Math.max(1, players.length);
  const mul = d.boss ? 1 + 0.55 * (n - 1) : 1 + 0.2 * (n - 1);
  const x = side > 0 ? cam.x + W + rnd(40, 160) : cam.x - rnd(40, 160);
  const e = new Fighter(d, 'enemy', x, rnd(ZMIN + 20, ZMAX - 20), { hpMul: mul });
  e.face = -side; e.isEnemy = true; if (d.proj) e.throwSp = { k: 'proj', proj: d.proj, dmg: 11, spd: d.homing ? 4 : 6.5, homing: d.homing, mp: 0, n: '', confuse: d.id === 'hallu' ? 90 : 0 };
  if (d.id === 'deepfake') { const hs = players.map(p => heroDef(p.hero)).filter(Boolean); e.disg = pick(hs.length ? hs : HEROES); }
  if (DIFF && !d.boss) { e.maxHp = e.hp = e.hpCap = Math.round(e.maxHp * DIFF.hp); } else if (DIFF) { e.maxHp = e.hp = e.hpCap = Math.round(e.maxHp * DIFF.bossHp); }
  if (DIFF) e.pow *= DIFF.dmg;
  fighters.push(e); return e;
}
const DIFF_LIST = [{ n: 'Junior', hp: 0.8, bossHp: 0.85, dmg: 0.75, aggro: 0.8 }, { n: 'Senior', hp: 1, bossHp: 1, dmg: 1, aggro: 1 }, { n: 'Principal', hp: 1.2, bossHp: 1.25, dmg: 1.2, aggro: 1.2 }, { n: 'CRUNCH!', hp: 1.45, bossHp: 1.6, dmg: 1.45, aggro: 1.5 }];
let DIFF = DIFF_LIST[1];
function orderAllies(pl, o) { const f = pl.f; if (!f) return; const al = fighters.filter(a => !a.pl && a.team === f.team && a.state !== 'dead'); al.forEach(a => { a.order = o; a.cmdr = f; });
  popText(f, { come: 'Komm!', stay: 'Bleib!', free: 'Frei!' }[o] + (al.length ? ' (' + al.length + ')' : ' – keine Verbündeten'), PCOL[pl.i], 16); SFX.select(); }
function fuseNow(pa, pb) {
  if (pb.src.t === 'touch' || pb.src.was === 'touch') { const T = pa; pa = pb; pb = T; }
  const A = pa.f, B = pb.f, d = fuseDef(heroDef(pa.hero), heroDef(pb.hero));
  pa.fuseDef = d; pb.fusedTo = pa; pa.lives = Math.max(pa.lives, pb.lives);
  const nf = new Fighter(d, 'hero', (A.x + B.x) / 2, (A.z + B.z) / 2, { pl: pa }); nf.hp = nf.hpCap = nf.maxHp * 0.7; nf.mp = nf.maxMp; nf.invuln = 60; nf.face = A.face;
  A.gone = true; B.gone = true; pa.f = nf; pb.f = null; fighters.push(nf);
  callout(nf, 'FUSION: ' + d.name.toUpperCase() + '!'); burstEl(nf.x, nf.z, 150, 'shock'); ring(nf.x, nf.z, 120, d.aura || '#fde047'); shake(10); SFX.special(); banner = { pre: 'FUSION', txt: d.name, sub: (fusionPair(heroDef(pa.hero), heroDef(pb.hero)) || {}).d || '', t: 120, col: 'rgba(161,98,7,.85)' };
}
function spawnCaptive(id) { const c = new Fighter(VILLAINS[id], 'neutral', cam.x + W - 150, (ZMIN + ZMAX) / 2 + 20); c.captive = true; c.face = -1; c.setState('captive'); fighters.push(c); popText(c, 'Hilfe!', '#fde047', 18); return c; }
function freeCaptive(c) { c.captive = false; c.team = 'hero'; c.ally = true; c.setState('idle'); c.hp = c.maxHp; ring(c.x, c.z, 70, '#4ade80'); spark(c.x, c.z, c.y + 80, '#fde047', 14); SFX.heal(); popText(c, (c.def.lines && c.def.lines[0]) || 'Danke!', '#4ade80', 16); }
function defect(f) { f.defected = true; f.team = 'hero'; f.ally = true; f.hp = f.hpCap = f.maxHp * 0.45; f.tgt = null; f.pend = null; f.burn = 0; f.virus = 0; f.setState('fall'); f.vy = 5; f.y = Math.max(f.y, 0.1); if (stage && stage.boss === f) stage.boss = null;
  popText(f, f.def.id === 'buzz' ? 'Moment … ich werde auch ersetzt?!' : 'Ich wechsle die Seite!', '#4ade80', 17); ring(f.x, f.z, 80, '#4ade80'); SFX.go(); }
function revealFake(e) { if (!e.disg) return; e.disg = null; popText(e, 'DEEPFAKE!', '#a78bfa', 20); fx(e.x, e.z, e.y + 60, 'lag', 16); SFX.special(); }
const HALLU_KICK = { n: '', k: 'dash', mp: 0, dmg: 16, shock: 18 }, HEAL_SP = { n: '', k: 'aiheal', mp: 0, heal: 35, buff: 300 }, ANGEL_SP = { n: '', k: 'aiheal', mp: 0, heal: 45, buff: 240, angel: true };
function nearestPlayer(e) { let best = null, bd = 1e9;
  if (e.def.nemesis && e.team === 'enemy') { const n = fighters.find(f => f.pl && f.def.id === e.def.nemesis && f.state !== 'dead'); if (n) return n; }
  for (const f of fighters) { if (f.team === e.team || f.team === 'neutral' || f.state === 'dead' || f.stealthT > 0) continue; const d = Math.abs(f.x - e.x) + Math.abs(f.z - e.z) * 1.5 + (f.state === 'down' ? 200 : 0); if (d < bd) { bd = d; best = f; } } return best; }
function engaged(tg, me) { let n = 0; for (const o of fighters) if (o !== me && o.team === me.team && o.tgt === tg && o.state !== 'dead' && Math.abs(o.x - tg.x) < 90) n++; return n; }
function aiIntent(e) {
  const I = { mx: 0, mz: 0, run: false, a: false, j: false, d: false, dh: false, sp: 0, spDir: 0 };
  if (e.aiCd > 0) e.aiCd--;
  if (!e.tgt || e.tgt.state === 'dead' || e.tgt.team === e.team || e.tgt.gone || e.tgt.stealthT > 0 || e.tgt.team === 'neutral' || frame % 90 === Math.floor(e.seed)) e.tgt = nearestPlayer(e);
  if (e.order && e.team === 'hero' && e.cmdr && e.cmdr.state !== 'dead') {
    const C = e.cmdr, near = e.tgt && Math.abs(e.tgt.x - e.x) < (e.order === 'stay' ? 70 : 110) && Math.abs(e.tgt.z - e.z) < 30;
    if (e.order === 'stay' && !near) { if (e.canAct && e.state !== 'idle') e.setState('idle'); return I; }
    if (e.order === 'come' && !near && Math.abs(C.x - e.x) + Math.abs(C.z - e.z) > 90) { const tx = C.x - C.face * 55, tz = C.z; if (Math.abs(tx - e.x) > 10) I.mx = Math.sign(tx - e.x); if (Math.abs(tz - e.z) > 6) I.mz = Math.sign(tz - e.z); I.run = Math.abs(tx - e.x) > 200; return I; }
  }
  const tg = e.tgt; if (!tg) return I;
  const dx = tg.x - e.x, dz = tg.z - e.z, adx = Math.abs(dx), d = e.def, face = Math.sign(dx) || 1;
  const want = (tx, tz, run) => { if (!stage || !stage.arena) tx = clamp(tx, cam.x + 40, cam.x + W - 40); const ddx = tx - e.x, ddz = tz - e.z; if (Math.abs(ddx) > 10) I.mx = Math.sign(ddx); if (Math.abs(ddz) > 6) I.mz = Math.sign(ddz); I.run = run && !!I.mx; };
  const faceT = () => { if (e.canAct && adx > 8) e.face = face; };
  if (e.state === 'block') { I.dh = e.blockT > 0; return I; }
  if (e.canAct && tg.state === 'atk' && adx < 85 && Math.abs(dz) < 24 && Math.random() < (d.ai === 'tank' ? 0.12 : d.boss ? 0.03 : 0.02)) { faceT(); e.blockT = 30; I.dh = true; return I; }
  if (e.state === 'atk' && Math.random() < (d.boss ? 0.5 : 0.3)) I.a = true;
  const ranged = () => {
    if (adx < 150) want(tg.x - face * 280, tg.z);
    else if (Math.abs(dz) > 10) want(e.x, tg.z);
    else if (adx > 420) want(tg.x - face * 280, tg.z);
    else { faceT(); if (e.aiCd <= 0 && e.canAct) { e.beginSpec(e.throwSp); e.aiCd = (rnd(110, 190) - players.length * 8) / (DIFF ? DIFF.aggro : 1); } }
  };
  const melee = () => {
    if (engaged(tg, e) >= 2 && !d.boss) { want(tg.x - face * 170, clamp(e.z + Math.sin(frame * 0.02 + e.seed) * 30, ZMIN, ZMAX)); if (adx < 160) want(tg.x - face * 200, e.z); return; }
    if (adx < 50 * e.s && Math.abs(dz) < 12) { faceT(); if (e.aiCd <= 0 && e.canAct && tg.state !== 'down') { I.a = true; e.aiCd = d.ai === 'tank' ? 75 : rnd(40, 95) - players.length * 4; } }
    else want(tg.x - face * 42 * e.s, tg.z, adx > 260 && d.ai !== 'tank');
  };
  switch (e.aiMode || d.ai) {
    case 'melee': case 'tank': melee(); break;
    case 'dash':
      if (e.state === 'run') { I.mx = e.face; I.run = true; if (adx < 120 || Math.sign(dx) !== e.face) { I.a = true; e.aiCd = rnd(100, 160); } }
      else if (e.aiCd <= 0 && adx < 300 && adx > 110 && Math.abs(dz) < 14) { faceT(); I.mx = face; I.run = true; }
      else if (adx < 52 && Math.abs(dz) < 12) melee();
      else want(tg.x - face * 220, tg.z); break;
    case 'ranged': ranged(); break;
    case 'archer': {
      const it = items.find(i => !i.holder && !i.flying && !i.dead && i.y === 0 && Math.abs(i.x - e.x) < 260 && i.x > cam.x && i.x < cam.x + W);
      if (it && adx > 200) { want(it.x, it.z); if (Math.abs(it.x - e.x) < 30 && Math.abs(it.z - e.z) < 22) { it.dead = true; popText(e, 'gecrawlt: ' + ITEMS[it.kind].n, '#bef264', 12); } break; }
      if (adx < 170) { want(tg.x - face * 300, tg.z); if (e.aiCd <= 0 && Math.abs(dz) < 16 && e.canAct) { e.face = face; e.beginSpec(e.throwSp); e.aiCd = rnd(70, 110); } }
      else ranged(); break; }
    case 'hallu': if (adx < 95 && Math.abs(dz) < 16 && e.aiCd <= 0 && e.canAct) { faceT(); e.beginSpec(HALLU_KICK); e.aiCd = rnd(90, 140); } else ranged(); break;
    case 'healer':
      if (e.aiCd <= 0 && e.canAct) { const hurt = fighters.some(o => o.team === e.team && o !== e && o.state !== 'dead' && o.hp < o.maxHp * 0.85 && Math.abs(o.x - e.x) < 320); if (hurt || Math.random() < 0.25) { e.beginSpec(HEAL_SP); e.aiCd = rnd(170, 230); break; } e.aiCd = 40; }
      if (adx < 60) melee(); else if (adx < 220 || adx > 400) want(tg.x - face * 270, tg.z); break;
    case 'summoner': if (e.aiCd <= 0 && e.canAct && Math.random() < 0.012) { e.beginSpec(ANGEL_SP); e.aiCd = 120; } else ranged(); break;
    case 'brute':
      if (e.state === 'run') { I.mx = e.face; I.run = true; if (adx < 90 || Math.sign(dx) !== e.face) I.a = true; }
      else if (adx > 110 && adx < 320 && Math.abs(dz) < 16 && e.aiCd <= 0) { faceT(); I.mx = face; I.run = true; e.aiCd = 30; }
      else if (adx < 56 && Math.abs(dz) < 14) { faceT(); if (e.canAct && e.aiCd <= 0) { I.a = true; e.aiCd = 18; } }
      else want(tg.x - face * 45, tg.z); break;
    case 'deepfake': if (e.disg) { if (adx < 110 && Math.abs(dz) < 30) revealFake(e); else want(tg.x - face * 95, tg.z); break; } melee(); break;
    case 'dummy': return I;
    case 'hero': {
      if (e.canAct && e.aiCd <= 0 && Math.random() < 0.05 * (DIFF ? DIFF.aggro : 1)) {
        const ok = [], line = Math.abs(dz) < 16 && adx > 80 && adx < 520, near = adx < 130 && Math.abs(dz) < 34;
        (d.sp || []).forEach((s, i) => { if (e.mp < s.mp) return; const k = s.k, self = ['heal', 'trycatch', 'shield', 'stealth', 'oncall', 'breakpoint', 'mutate', 'fork', 'convert', 'aiheal'].includes(k);
          if (['proj', 'beam', 'dash', 'wave', 'gust', 'duck'].includes(k)) { if (line) ok.push(i); }
          else if (['area', 'whirl', 'upper', 'slam', 'leakpool'].includes(k)) { if (near) ok.push(i); }
          else if (self) { if (e.hp < e.maxHp * 0.55 || Math.random() < 0.15) ok.push(i); }
          else if (adx < 380 && Math.abs(dz) < 40) ok.push(i); });
        if (ok.length) { faceT(); if (e.special(pick(ok) + 1, 0)) { e.aiCd = rnd(45, 110) / (DIFF ? DIFF.aggro : 1); break; } }
        e.aiCd = 15;
      }
      if (e.canAct && e.y === 0 && adx > 140 && adx < 260 && Math.abs(dz) < 14 && Math.random() < 0.01) { faceT(); I.mx = face; I.run = true; break; }
      melee(); break; }
    case 'boss': {
      if (e.pend == null && e.aiCd <= 0 && e.canAct) {
        const opts = d.sp.map((s, i) => i).filter(i => (e.spCd[i] || 0) <= frame && (!d.sp[i].below || e.hp < e.maxHp * d.sp[i].below));
        if (opts.length && Math.random() < 0.55) e.pend = pick(opts); else e.aiCd = 25;
      }
      if (e.pend != null) {
        const sp = d.sp[e.pend]; e.alignT = (e.alignT || 0) + 1;
        let ok = true;
        if (sp.k === 'proj' || sp.k === 'beam' || sp.k === 'dash') { if (Math.abs(dz) > 12 || adx < 120) { ok = false; want(adx < 120 ? tg.x - face * 240 : e.x, tg.z); } }
        if (sp.k === 'area' && adx > 110) { ok = false; want(tg.x, tg.z); }
        if (e.alignT > 150) { e.pend = null; e.alignT = 0; break; }
        if (ok && e.canAct) { e.face = face; e.beginSpec(sp); e.spCd[e.pend] = frame + sp.cd; e.pend = null; e.alignT = 0; e.aiCd = d.final ? 18 : 40; }
      } else melee();
      break; }
  }
  if (e.confT > 0) I.mx = -I.mx;
  if (stage && !stage.arena && e.team === 'enemy' && e.canAct && !I.mx && !I.a) { if (e.x > cam.x + W + 60) I.mx = -1; else if (e.x < cam.x - 60) I.mx = 1; }
  return I;
}
function separate() {
  const es = fighters.filter(f => f.team === 'enemy' && f.state !== 'dead' && f.y === 0);
  for (let i = 0; i < es.length; i++) for (let j = i + 1; j < es.length; j++) {
    const a = es[i], b = es[j], dx = b.x - a.x, dz = b.z - a.z;
    if (Math.abs(dx) < 26 && Math.abs(dz) < 12) { const p = dx >= 0 ? 0.8 : -0.8; a.x -= p; b.x += p; a.z -= dz >= 0 ? 0.4 : -0.4; b.z += dz >= 0 ? 0.4 : -0.4; }
  }
}

/* ---------- Stage ---------- */
function startStage(i) {
  stageIdx = i; const S = STAGES[i]; hitstopF = 0; lastHeroSpec = null; banner = null;
  stage = { kind: 'story', S, wave: 0, active: false, clearT: 0, goT: 0, boss: null, nem: [], mm: null, mmFused: false, len: S.waves[S.waves.length - 1].at + W, overT: 0 };
  cam.x = 0; fighters = []; projs = []; parts = []; texts = []; breakT = 0; flashT = 0;
  items = S.items.map(([k, x]) => ({ kind: k, x, z: ZMIN + 40 + hash(x) * (ZMAX - ZMIN - 80), y: 0, vx: 0, vy: 0, vz: 0, uses: ITEMS[k].uses || 0 }));
  players.forEach(p => { p.fuseDef = null; p.fusedTo = null; });
  fusion = fusion.filter(u => players.includes(u.a) && players.includes(u.b));
  for (const u of fusion) { u.a.fuseDef = fuseDef(heroDef(u.a.hero), heroDef(u.b.hero)); u.b.fusedTo = u.a; u.a.lives = Math.max(u.a.lives, u.b.lives); }
  players.forEach((pl, k) => { pl.deadT = 0; if (pl.fusedTo) { pl.f = null; return; } pl.f = makeHero(pl, 90 + k * 40, ZMIN + 50 + k * 45);
    if (pl.fuseDef) { const f = pl.f; f.mp = f.maxMp; callout(f, 'FUSION!'); fx(f.x, f.z, 60, 'shock', 16); ring(f.x, f.z, 90, '#fde047'); } });
  setSong(i + 1);
}
function makeHero(pl, x, z) { const f = new Fighter(pl.fuseDef || heroDef(pl.hero), 'hero', x, z, { pl }); fighters.push(f); return f; }
function spawnWave(w) {
  const base = w.e || [], list = [...base], extra = Math.round((players.length - 1) * base.length * 0.45);
  for (let i = 0; i < extra; i++) list.push(base[i % base.length]);
  list.forEach((id, i) => spawnEnemy(id, i % 3 === 2 ? -1 : 1));
  stage.nem = []; stage.soldier = w.soldier || null; stage.soldT = 140;
  if (w.nemesis) { w.nemesis.forEach((id, k) => { const n = spawnEnemy(id, k ? -1 : 1); n.z = ZMIN + 60 + k * 90; stage.nem.push(n); }); stage.boss = stage.nem[0];
    banner = { pre: 'ERZFEIND', txt: stage.nem.map(n => n.def.name).join(' + '), sub: stage.nem.map(n => 'will ' + ((HEROES.find(h => h.id === n.def.nemesis) || {}).name || '?') + 's Job').join(' · '), t: 150, col: 'rgba(30,64,175,.85)' }; }
  if (w.join) { const j = spawnEnemy(w.join, 1); j.joinOnDefeat = true; popText(j, 'Ich zweifle…', '#a5b4fc', 14); }
  if (w.captive) spawnCaptive(w.captive);
  if (w.boss === 'mm') { const a = spawnEnemy('mm_bild', 1), b2 = spawnEnemy('mm_hallu', -1); a.x = cam.x + W + 60; b2.x = cam.x - 60; a.z = ZMIN + 70; b2.z = ZMAX - 50; stage.mm = [a, b2]; stage.boss = a; banner = { txt: 'Bild-Kern + Text-Kern', sub: 'Zwei Hälften. Wehe, sie verschmelzen.', t: 150 }; setSong(4); }
  else if (w.boss) { const b = spawnEnemy(w.boss, 1); b.x = cam.x + W + 80; b.z = (ZMIN + ZMAX) / 2; stage.boss = b; banner = { txt: b.def.name, sub: b.def.short, t: 150 }; setSong(4); }
}
let banner = null, flashT = 0;
function checkFusion() {
  fusion = []; if (stageIdx >= STAGES.length - 1) return;
  const low = players.filter(p => p.hero < HEROES.length && p.f && p.f.state !== 'dead' && !p.fuseDef && p.f.hp < p.f.maxHp * 0.3);
  for (let i = 0; i + 1 < low.length; i += 2) { let a = low[i], b = low[i + 1]; if (b.src.t === 'touch' || b.src.was === 'touch') [a, b] = [b, a]; fusion.push({ a, b }); }
}
function updStage() {
  const S = stage.S, w = S.waves[stage.wave];
  const left = fighters.some(f => f.team === 'enemy' && f.state !== 'dead');
  if (stage.active && stage.soldier && stage.nem && stage.nem.some(n => n.state !== 'dead' && n.team === 'enemy') && --stage.soldT <= 0) {
    stage.soldT = 170 - players.length * 15;
    if (fighters.filter(f => f.soldier && f.state !== 'dead').length < 2 + players.length) { const s = spawnEnemy(pick(stage.soldier), Math.random() < 0.5 ? 1 : -1); s.soldier = true; }
  }
  if (stage.boss && stage.boss.state === 'dead' && stage.nem) { const n = stage.nem.find(n => n.state !== 'dead' && n.team === 'enemy'); if (n) stage.boss = n; }
  if (stage.mm && !stage.mmFused) { const al = stage.mm.filter(f => f.state !== 'dead'), hp = al.reduce((a, f) => a + f.hp, 0), mx = stage.mm.reduce((a, f) => a + f.maxHp, 0);
    if (al.length && hp < mx * 0.42) { stage.mmFused = true; const x = al.reduce((a, f) => a + f.x, 0) / al.length; for (const f of stage.mm) { if (f.state !== 'dead') { fx(f.x, f.z, 70, 'lag', 20); f.gone = true; } }
      const m = spawnEnemy('multimodal', 1); m.x = clamp(x, cam.x + 100, cam.x + W - 100); m.z = (ZMIN + ZMAX) / 2; m.hp = m.hpCap = m.maxHp * 0.8; stage.boss = m; banner = { pre: 'FUSION', txt: 'MULTIMODAL', sub: 'Bild und Text in einer KI', t: 150 }; shake(12); SFX.special(); burstEl(m.x, m.z, 160, 'lag'); } }
  if (!stage.active && w && !stage.clearT) { if (cam.x >= w.at - 4) { spawnWave(w); stage.active = true; stage.goT = 0; } }
  else if (stage.active && !left) {
    for (const f of fighters) if (f.convT > 0 && f.state !== 'dead') { f.gone = true; popText(f, 'kündigt!', '#4ade80', 16); fx(f.x, f.z, f.y + 50, 'virus', 8); }
    stage.active = false; stage.wave++;
    for (const pl of players) { const f = pl.f; if (f && f.state !== 'dead' && f.hpCap < f.maxHp) { f.hpCap = Math.min(f.maxHp, f.hpCap + f.maxHp * 0.12); popText(f, 'HP-Limit +', '#fca5a5', 13); } }
    if (stage.wave >= S.waves.length) { stage.clearT = 1; projs = []; } else { stage.goT = 200; SFX.go(); }
  }
  if (stage.goT > 0) stage.goT--;
  if (stage.clearT) { stage.clearT++; if (stage.clearT > 140) { checkFusion(); scene = 'clear'; sceneT = 0; SFX.go(); } }
  // Kamera
  const alive = players.map(p => p.f).filter(f => f && f.state !== 'dead');
  if (alive.length) {
    const xs = alive.map(f => f.x), lead = Math.max(...xs), avg = xs.reduce((a, b) => a + b, 0) / xs.length;
    let tx = Math.max(avg - W * 0.45, lead - W + 140);
    const lim = stage.active || !w ? (w ? w.at : stage.len - W) : w.at;
    tx = Math.min(tx, lim, stage.len - W);
    if (tx > cam.x) cam.x += Math.min(6, (tx - cam.x) * 0.12 + 0.3);
    if (cam.x > tx && tx >= cam.x - 1) cam.x = Math.max(cam.x, tx);
  }
  // Fusion mitten im Kampf (feste Paare, beide unter 25 %, aufeinander zulaufen)
  for (const FP of FUSION_PAIRS) { const pa = players.find(p => p.f && p.f.def.id === FP.a && !p.fuseDef && p.f.state !== 'dead'), pb = players.find(p => p.f && p.f.def.id === FP.b && !p.fuseDef && p.f.state !== 'dead');
    if (!pa || !pb) continue; const A = pa.f, B = pb.f; if (A.hp > A.maxHp * 0.25 || B.hp > B.maxHp * 0.25) continue;
    if (frame % 90 === 0) { popText(A, 'Lauft aufeinander zu: Fusion!', '#fde047', 12); }
    if (Math.abs(A.x - B.x) < 46 && Math.abs(A.z - B.z) < 22 && (A.state === 'walk' || A.state === 'run' || B.state === 'walk' || B.state === 'run')) fuseNow(pa, pb); }
  // Gefangene befreien: daneben Angriff drücken
  for (const c of fighters) if (c.captive) for (const pl of players) { const f = pl.f; if (f && f.state !== 'dead' && pl.pr.a && Math.abs(f.x - c.x) < 75 && Math.abs(f.z - c.z) < 30) { freeCaptive(c); break; } }
  // Wiederbeleben: neben einem K.O.-Mitspieler Angriff halten
  for (const pl of players) { const f = pl.f; if (!f || f.state !== 'dead' || pl.fusedTo) continue;
    const helper = players.find(q => q !== pl && q.f && q.f.state !== 'dead' && q.cur.a && Math.abs(q.f.x - f.x) < 48 && Math.abs(q.f.z - f.z) < 26);
    if (helper) { f.revT = (f.revT || 0) + 1; if (f.revT >= 180) { f.revT = 0; f.hp = f.hpCap = f.maxHp * 0.25; f.setState('rise'); f.invuln = 90; pl.deadT = 0; f.deadT = 0; popText(f, 'Wiederbelebt!', '#4ade80', 18); ring(f.x, f.z, 60, '#4ade80'); SFX.heal(); } }
    else if (f.revT) f.revT = Math.max(0, f.revT - 2); }
  // Respawn & Game Over
  let anyAlive = false, anyLives = false;
  for (const pl of players) {
    if (pl.fusedTo) continue;
    const f = pl.f;
    if (f && f.state === 'dead') {
      pl.deadT++;
      if (pl.lives > 0) { anyLives = true; if (pl.deadT > 160) { pl.lives--; pl.deadT = 0; fighters.splice(fighters.indexOf(f), 1); const nf = makeHero(pl, cam.x + 140, (ZMIN + ZMAX) / 2); nf.y = 320; nf.vy = 0; nf.setState('jump'); nf.invuln = 150; nf.mp = nf.maxMp; pl.f = nf; } }
    } else anyAlive = true;
  }
  if (!anyAlive && !anyLives) { stage.overT++; if (stage.overT > 110) { scene = 'over'; sceneT = 0; setSong(0); } }
}

/* ---------- Szenen ---------- */
let lobbyCount = 0, pauseQuit = 0;
function anyPressed() {
  for (const k in KBP) if (!k.startsWith('Shift') && !k.startsWith('Control') && !k.startsWith('Alt') && !k.startsWith('Meta')) return true;
  for (const i in padPress) if (padPress[i].some(Boolean)) return true; return false;
}
function sceneTap(ptype) {
  if (scene === 'title' || scene === 'setup') return;
  if (scene === 'replay') { if (sceneT > 10) endReplay(); return; }
  if (scene === 'bracket') { if (sceneT > 20) tourNext(); return; }
  if (scene === 'result') { if (sceneT > 40) { if (result.again) result.again(); else toTitle(); } return; }
  else if (scene === 'intro' && sceneT > 30) beginStage();
  else if (scene === 'clear' && sceneT > 60) nextAfterClear();
  else if ((scene === 'end' || scene === 'over') && sceneT > 60) { if (scene === 'over') retry(); else toTitle(); }
}
function goLobby() { scene = 'lobby'; sceneT = 0; lobbyCount = 0; setSong(0); if (stage && stage.kind === 'demo') stage = null; fighters = []; projs = []; items = []; parts = []; texts = []; }
function toTitle() { recEnd(); scene = 'title'; sceneT = 0; while (players.length) leave(players[0]); fighters = []; projs = []; items = []; stage = null; tour = null; result = null; setSong(0); }
function beginGame() { fusion = []; players.forEach(p => { p.lives = 2; p.score = 0; }); stageIdx = 0; scene = 'intro'; sceneT = 0; }
function beginStage() { replay = null; recStart({ k: 'stage', i: stageIdx }); seeded(() => startStage(stageIdx)); scene = 'play'; sceneT = 0; }
function nextAfterClear() { stageIdx++; if (stageIdx >= STAGES.length) { SAVE.set('cleared', 1); if (DIFF_LIST.indexOf(DIFF) >= 2) SAVE.set('unlocked', 1); scene = 'end'; sceneT = 0; setSong(0); } else { scene = 'intro'; sceneT = 0; players.forEach(p => { if (p.lives < 1) p.lives = 1; }); } }
function retry() { players.forEach(p => { p.lives = 2; }); scene = 'intro'; sceneT = 0; }

function tick() { const R0 = Math.random; Math.random = srand; try { tickInner(); } finally { Math.random = R0; } }
function tickInner() {
  pollPads(); for (const i in padPress) if (padPress[i][8]) toggleBoss();
  if (bossOn) { for (const k in KBP) delete KBP[k]; return; }
  if (scene !== 'pause') frame++; sceneT++; for (const pl of players) readPlayer(pl);
  const plA = players.some(p => p.pr.a), plD = players.some(p => p.pr.d), plStart = players.some(p => p.pr.start) || KBP.Escape || KBP.KeyP;
  if (KBP.KeyM) { musicOn = !musicOn; }
  switch (scene) {
    case 'title': titleTick(); break;
    case 'setup': setupTick(); break;
    case 'bracket': bracketTick(); break;
    case 'replay': replayTick(); break;
    case 'result': if (sceneT > 40 && (plA || KBP.Enter)) { if (result.again) result.again(); else toTitle(); } else if (sceneT > 40 && (plD || KBP.Escape)) toTitle(); break;
    case 'lobby': lobbyTick(); break;
    case 'intro': if (sceneT > 30 && (plA || KBP.Enter || KBP.Space)) beginStage(); break;
    case 'play':
      if (plStart) { scene = 'pause'; frame--; break; }
      if (rec) rec.frames.push(players.map(pack));
      if (!stage.arena || stage.kind === 'survival' || stage.kind === 'train') {
        const di = pl => { if (!pl) return; dropIn(pl); if (rec) rec.joins.push({ at: rec.frames.length - 1, hero: pl.hero, m: pack(pl), src: pl.src.t }); };
        SCHEMES.forEach((sc, i) => { if (kPress(sc.keys.a) && players.length < 4 && !players.some(p => p.src.t === 'kb' && p.src.s === i)) di(join({ t: 'kb', s: i })); });
        for (const i in padPress) if ((padPress[i][0] || padPress[i][2] || padPress[i][9]) && players.length < 4 && !players.some(p => p.src.t === 'pad' && p.src.i === +i)) di(join({ t: 'pad', i: +i }));
      }
      simStep();
      if (rec && scene !== 'play') recEnd(); break;
    case 'pause': if (plA || plStart) { scene = 'play'; pauseQuit = 0; } else { pauseQuit = plD ? 1 : pauseQuit && players.some(p => p.cur.d) ? pauseQuit + 1 : 0; if (pauseQuit > 50) { pauseQuit = 0; toTitle(); } } break;
    case 'clear': if (sceneT > 60 && plA) nextAfterClear(); break;
    case 'over': if (sceneT > 60 && plA) retry(); else if (sceneT > 60 && plD) toTitle(); break;
    case 'end': if (sceneT > 90 && plA) toTitle(); break;
  }
  for (const p of parts) { p.life--;
    if (p.k === 'ice') { p.x += p.vx; p.y += p.vy; p.vy -= 0.25; if (p.y < 0) { p.y = 0; p.vx *= 0.5; } } else if (p.k === 'flame') { p.x += p.vx; p.y += p.vy; } else if (p.k === 'spark') { p.x += p.vx; p.y += p.vy; p.vy -= 0.3; if (p.y < 0) p.y = 0; } else if (p.k === 'dust' || p.k === 'line' || p.k === 'bubble' || p.k === 'glyph') { p.x += p.vx; p.y += p.vy; } }
  parts = parts.filter(p => p.life > 0);
  for (const t of texts) { t.life--; t.y += t.big ? 0.4 : 1; } texts = texts.filter(t => t.life > 0);
  if (cam.shake > 0) cam.shake *= 0.85; if (cam.shake < 0.3) cam.shake = 0;
  if (banner && --banner.t <= 0) banner = null; if (flashT > 0) flashT--;
  musicTick();
  for (const k in KBP) delete KBP[k];
}
function lobbyTick() {
  SCHEMES.forEach((s, i) => { if (kPress(s.keys.a) && !players.some(p => p.src.t === 'kb' && p.src.s === i)) join({ t: 'kb', s: i }); });
  for (const i in padPress) if ((padPress[i][0] || padPress[i][2] || padPress[i][9]) && !players.some(p => p.src.t === 'pad' && p.src.i === +i)) join({ t: 'pad', i: +i });
  for (const pl of [...players]) {
    pl.joinT++;
    if (!pl.ready) {
      if (pl.pr.left) { pl.hero = (pl.hero + rosterN() - 1) % rosterN(); SFX.select(); }
      if (pl.pr.right) { pl.hero = (pl.hero + 1) % rosterN(); SFX.select(); }
      if (pl.pr.a && pl.joinT > 4) { pl.ready = true; SFX.go(); }
      if (pl.pr.d) { leave(pl); SFX.select(); }
    } else if (pl.pr.d) pl.ready = false;
  }
  if (KBP.Escape && !players.length) toTitle();
  if (players.length && players.every(p => p.ready)) { if (++lobbyCount > 100) startMode(); } else lobbyCount = 0;
}

/* ---------- Rendering ---------- */
function T(txt, x, y, size, col, align, font, stroke) {
  cx.font = (font || '') + size + 'px ' + (font === '' || font === undefined ? 'Bangers, Impact, sans-serif' : 'Rubik, sans-serif');
  cx.textAlign = align || 'left'; cx.lineJoin = 'round';
  if (stroke !== 0) { cx.strokeStyle = INK; cx.lineWidth = stroke || Math.max(3, size / 6); cx.strokeText(txt, x, y); }
  cx.fillStyle = col; cx.fillText(txt, x, y);
}
const R = (txt, x, y, size, col, align, w) => T(txt, x, y, size, col, align, (w || '600') + ' ', 0);
function drawShadow(x, z, y, s) { cx.fillStyle = 'rgba(0,0,0,.28)'; cx.beginPath(); cx.ellipse(x - cam.x, z, 24 * s * (1 - Math.min(y, 300) / 500), 6.5 * s, 0, 0, 7); cx.fill(); }
function specPose(f) { const k = f.spec.k, t = f.t; if (k === 'whirl') return f.grabbed ? 'grab' : (t % 12 < 6 ? 'atk1' : 'atk2'); if (k === 'wave') return 'throw'; if (k === 'upper') return t < 6 ? 'block' : 'upper'; if (k === 'dash') return t < 6 ? 'cast' : 'dash'; if (k === 'slam') return f.y > 0 ? 'jatk' : 'block'; if (k === 'ssh') return t < 10 ? 'cast' : 'atk3'; if (k === 'gust') return t < 8 ? 'block' : 'throw'; if (k === 'duck' || k === 'leakpool') return 'throw'; if (f.spec.proj && f.isEnemy && !f.def.boss) return 'throw'; return 'cast'; }
function drawFighter(f) {
  const sx = f.x - cam.x, sy = f.z - f.y; let key = f.state, kt = f.t, ka = f.anim; const dd = f.disg || f.mutDef || f.def;
  if (f.freeze > 0) key = f.fz === 'ice' ? 'frozen' : f.fz === 'duck' ? 'idle' : 'hurt';
  else switch (f.state) {
    case 'atk': key = f.held && ITEMS[f.held.kind].weapon ? 'swing' : 'atk' + f.combo; break;
    case 'special': key = specPose(f); break;
    case 'grab': key = 'grab'; break;
    case 'idle': key = f.held ? 'hold' : (stage && stage.clearT > 30 && f.pl ? 'victory' : 'idle'); kt = frame + Math.floor(f.seed * 40); break;
  }
  let alpha = 1; if (f.stealthT > 0) alpha = f.pl ? 0.3 : 0.12; else if (f.state === 'dead') alpha = f.team === 'enemy' ? Math.max(0, 1 - f.deadT / 80) * (f.deadT % 8 < 4 ? 1 : 0.5) : 0.6; if (f.invuln > 0 && f.state !== 'rise' && frame % 8 < 4) alpha = 0.45; if (f.ghost > 0) alpha = 0.5; if (f.forkOf) alpha *= 0.78;
  // Beam
  if (f.state === 'special' && f.spec.k === 'beam' && f.t >= 10 && f.t < 48) {
    const bx = sx + f.face * 34 * f.s, by = sy - 62 * f.s, len = 640 * f.face, col = f.spec.freeze ? '#7dd3fc' : f.spec.shock ? '#a78bfa' : f.team === 'hero' ? '#22d3ee' : '#f43f5e', hh = 10 + Math.sin(frame * 0.8) * 3;
    if (f.spec.shock) { cx.save(); cx.shadowColor = col; cx.shadowBlur = 16; for (let b = 0; b < 3; b++) { cx.strokeStyle = b ? col : '#fff'; cx.lineWidth = b ? 2 : 3.5; cx.beginPath(); cx.moveTo(bx, by); for (let k = 1; k <= 16; k++) cx.lineTo(bx + len * k / 16, by + rnd(-14, 14)); cx.stroke(); } cx.restore(); }
    cx.save(); cx.globalAlpha = 0.35; cx.fillStyle = col; cx.fillRect(Math.min(bx, bx + len), by - hh * 1.8, Math.abs(len), hh * 3.6); cx.globalAlpha = 1; cx.fillStyle = '#fff'; cx.fillRect(Math.min(bx, bx + len), by - hh / 2, Math.abs(len), hh); cx.restore();
    if (f.team === 'hero') for (let i = 0; i < 6; i++) R(['0.1', 'ŷ', '∇', 'σ', 'μ', 'β'][i], bx + f.face * (60 + i * 95 + (frame * 6) % 95), by - 16, 13, '#0e7490', 'center');
    else R('...wir müssen reden...', bx + f.face * 200, by - 18, 13, '#fff', 'center');
  }
  if (f.shield > 0) { cx.strokeStyle = `rgba(200,255,46,${0.5 + Math.sin(frame * 0.4) * 0.3})`; cx.lineWidth = 4; cx.beginPath(); cx.ellipse(sx, sy - 48 * f.s, 34 * f.s, 56 * f.s, 0, 0, 7); cx.stroke(); }
  const shocked = f.freeze > 0 && (f.fz === 'shock' || f.fz === 'lag');
  if (f.def.fusion && f.state !== 'dead') { cx.save(); cx.globalCompositeOperation = 'lighter'; const g = cx.createRadialGradient(sx, sy - 55 * f.s, 5, sx, sy - 55 * f.s, 75 * f.s); g.addColorStop(0, 'rgba(253,224,71,.35)'); g.addColorStop(1, 'rgba(253,224,71,0)'); cx.fillStyle = g; cx.globalAlpha = 0.7 + Math.sin(frame * 0.15) * 0.3; cx.beginPath(); cx.ellipse(sx, sy - 55 * f.s, 50 * f.s, 75 * f.s, 0, 0, 7); cx.fill(); cx.restore(); if (frame % 9 === 0) fx(f.x + rnd(-20, 20), f.z, f.y + rnd(10, 100), 'shock', 1); }
  if (f.lag > 0 && f.state !== 'dead' && frame % 12 < 6) { drawSprite(cx, f.def, key, kt, ka, sx - 7, sy, f.face, { alpha: 0.3, flash: true }); drawSprite(cx, f.def, key, kt, ka, sx + 7, sy, f.face, { alpha: 0.3, frozen: true }); }
  if (f.tryT > 0) { cx.save(); cx.globalAlpha = 0.55 + Math.sin(frame * 0.3) * 0.25; T('{', sx - 34 * f.s, sy - 20 * f.s, 92 * f.s, '#fde047', 'center', undefined, 5); T('}', sx + 34 * f.s, sy - 20 * f.s, 92 * f.s, '#fde047', 'center', undefined, 5); cx.restore(); }
  if (f.slow > 0 && f.state !== 'dead') { cx.fillStyle = 'rgba(192,132,252,.45)'; cx.beginPath(); cx.ellipse(sx, f.z - 1, 26 * f.s, 7 * f.s, 0, 0, 7); cx.fill(); }
  if (f.captive) { key = 'captive'; kt = frame; }
  if (f.state === 'dead') key = 'down';
  if (f.state === 'dizzy' || f.state === 'grabbed') key = 'hurt'; if (f.state === 'jump' && f.dashJ) key = 'dash';
  if (f.def.aura && f.state !== 'dead' && !f.def.fusion) { cx.save(); cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = 0.35 + Math.sin(frame * 0.2) * 0.15; cx.fillStyle = f.def.aura; cx.beginPath(); cx.ellipse(sx, sy - 52 * f.s, 30 * f.s, 60 * f.s, 0, 0, 7); cx.fill(); cx.restore(); }
  drawSprite(cx, dd, key, kt, ka, sx + (shocked ? rnd(-2, 2) : 0), sy, f.face, { flash: (f.flash > 0 && f.flash % 4 < 2) || (shocked && frame % 6 < 3), frozen: f.freeze > 0 && f.fz === 'ice', alpha });
  if (f.virus > 0 && f.state !== 'dead') { cx.save(); cx.globalAlpha = 0.22 + Math.sin(frame * 0.2) * 0.08; cx.fillStyle = '#22c55e'; cx.beginPath(); cx.ellipse(sx, sy - 50 * f.s, 24 * f.s, 50 * f.s, 0, 0, 7); cx.fill(); cx.restore(); }
  if (f.fz === 'duck' && f.freeze > 0) R('?', sx + Math.sin(frame * 0.2) * 10, sy - 110 * f.s, 22, '#fde047', 'center', '800');
  if (f.burn > 0 && f.state !== 'dead') { cx.save(); cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = 0.3; cx.fillStyle = '#ff6a1a'; cx.beginPath(); cx.ellipse(sx, sy - 50 * f.s, 24 * f.s, 50 * f.s, 0, 0, 7); cx.fill(); cx.restore(); }
  if (f.held) drawItem(cx, f.held.kind, sx + f.face * 22 * f.s, sy - 58 * f.s, f.face * -0.4, 0.8);
  if (f.freeze > 0 && f.fz === 'ice') { cx.fillStyle = 'rgba(170,225,255,.38)'; cx.strokeStyle = 'rgba(255,255,255,.8)'; cx.lineWidth = 2; rr(cx, sx - 24 * f.s, sy - 104 * f.s, 48 * f.s, 104 * f.s, 6); cx.fill(); cx.stroke(); }
  if (f.captive) { cx.strokeStyle = '#a16207'; cx.lineWidth = 3; cx.beginPath(); cx.ellipse(sx, sy - 40 * f.s, 18 * f.s, 7 * f.s, 0.2, 0, 7); cx.stroke(); if (frame % 120 < 70) R('A: befreien', sx, sy - 110 * f.s, 12, '#fde047', 'center', '700'); }
  if (f.state === 'dead' && f.revT > 0) { cx.strokeStyle = '#4ade80'; cx.lineWidth = 5; cx.beginPath(); cx.arc(sx, sy - 40, 22, -Math.PI / 2, -Math.PI / 2 + 6.283 * f.revT / 180); cx.stroke(); R('Wiederbeleben…', sx, sy - 70, 12, '#4ade80', 'center', '700'); }
  if (f.pl && f.state === 'dead' && f.pl.lives <= 0 && !f.revT && frame % 80 < 50 && players.some(q => q.f && q.f.state !== 'dead')) R('Mitspieler: daneben Angriff halten', sx, sy - 60, 11, '#fde047', 'center', '700');
  if (f.state === 'dizzy') for (let i = 0; i < 3; i++) { const a = frame * 0.12 + i * 2.1; R('★', sx + Math.cos(a) * 16, sy - 104 * f.s + Math.sin(a) * 5, 13, '#fde047', 'center', '800'); }
  if (f.buffT > 0 && frame % 10 < 5) spark(f.x + rnd(-14, 14), f.z, f.y + rnd(20, 90), '#fde68a', 1);
  if (f.confT > 0) R('?!', sx + Math.sin(frame * 0.3) * 8, sy - 112 * f.s, 18, '#f472b6', 'center', '800');
  const vsBar = stage && stage.arena && !f.pl && f.team !== 'enemy' && f.team !== 'neutral' && stage.kind !== 'train';
  if (vsBar && f.state !== 'dead' && f.vsName) R(f.vsName, sx, sy - 118 * f.s, 11, TEAMC[f.team] || '#fff', 'center', '700');
  if (f.pl && stage && stage.arena && TEAMC[f.team] && stage.kind === 'versus' && !stage.ffa) { cx.fillStyle = TEAMC[f.team]; cx.beginPath(); cx.moveTo(sx - 7, sy - 126 * f.s); cx.lineTo(sx + 7, sy - 126 * f.s); cx.lineTo(sx, sy - 116 * f.s); cx.fill(); }
  if (((f.team === 'enemy' && !f.disg && !f.def.boss && frame - f.lastHit < 150) || vsBar) && f.state !== 'dead') { const w = 44, y = sy - 112 * f.s; cx.fillStyle = INK; cx.fillRect(sx - w / 2 - 1, y - 1, w + 2, 7); cx.fillStyle = TEAMC[f.team] || '#f43f5e'; cx.fillRect(sx - w / 2, y, w * Math.max(0, f.hp / f.maxHp), 5); }
}
function drawProj(p) {
  const sx = p.x - cam.x, sy = p.z - p.y - 10; cx.save(); cx.translate(sx, sy); const dir = Math.sign(p.vx) || 1; cx.strokeStyle = INK; cx.lineWidth = 2.5;
  switch (p.kind) {
    case 'fireball': { cx.globalCompositeOperation = 'lighter'; const g = cx.createRadialGradient(0, 0, 2, 0, 0, 24); g.addColorStop(0, '#fffbe0'); g.addColorStop(0.35, '#ffc23a'); g.addColorStop(0.7, 'rgba(255,90,20,.8)'); g.addColorStop(1, 'rgba(255,60,0,0)'); cx.fillStyle = g; cx.beginPath(); cx.arc(0, 0, 24 + Math.sin(p.t * 0.6) * 3, 0, 7); cx.fill(); cx.globalCompositeOperation = 'source-over'; cx.fillStyle = '#7c2d12'; cx.font = '700 9px Rubik'; cx.textAlign = 'center'; cx.fillText('HOTFIX', 0, 3); break; }
    case 'sql': cx.fillStyle = '#0b1b3a'; rr(cx, -36, -16, 72, 30, 5); cx.fill(); cx.stroke(); cx.fillStyle = '#4ade80'; cx.font = '700 13px monospace'; cx.textAlign = 'center'; cx.fillText('SELECT *', 0, 4); break;
    case 'flex': cx.rotate(p.rot); cx.fillStyle = p.col; cx.fillRect(-8, -8, 16, 16); cx.strokeRect(-8, -8, 16, 16); break;
    case 'container': cx.rotate(p.rot * 0.2 * dir); cx.fillStyle = '#ff7a1a'; cx.fillRect(-32, -18, 64, 34); cx.strokeRect(-32, -18, 64, 34); cx.strokeStyle = 'rgba(0,0,0,.35)'; for (let i = -24; i < 32; i += 8) { cx.beginPath(); cx.moveTo(i, -15); cx.lineTo(i, 13); cx.stroke(); } cx.fillStyle = '#fff'; cx.font = '700 9px Rubik'; cx.textAlign = 'center'; cx.fillText('DOCKER', 0, 3); break;
    case 'bug': { const w = Math.sin(p.t * 0.8) * 3; cx.scale(dir, 1); cx.strokeStyle = INK; cx.lineWidth = 1.5; for (let i = -1; i <= 1; i++) { cx.beginPath(); cx.moveTo(i * 4, 0); cx.lineTo(i * 5 + w, 9); cx.moveTo(i * 4, 0); cx.lineTo(i * 5 - w, -9); cx.stroke(); } cx.fillStyle = '#16a34a'; cx.beginPath(); cx.ellipse(0, 0, 10, 7, 0, 0, 7); cx.fill(); cx.stroke(); cx.fillStyle = INK; cx.beginPath(); cx.arc(9, 0, 4, 0, 7); cx.fill(); break; }
    case 'freeze': cx.rotate(p.rot); cx.fillStyle = '#a5f3fc'; cx.beginPath(); cx.moveTo(0, -13); cx.lineTo(8, 0); cx.lineTo(0, 13); cx.lineTo(-8, 0); cx.closePath(); cx.fill(); cx.stroke(); cx.fillStyle = '#0e7490'; cx.font = '700 10px Rubik'; cx.textAlign = 'center'; cx.fillText('✓', 0, 4); break;
    case 'tree': cx.fillStyle = '#7c4a1e'; cx.fillRect(-4, -12, 8, 16); cx.strokeRect(-4, -12, 8, 16); cx.fillStyle = '#22c55e'; cx.beginPath(); cx.moveTo(0, -46); cx.lineTo(16, -10); cx.lineTo(-16, -10); cx.closePath(); cx.fill(); cx.stroke(); cx.fillStyle = '#fff'; cx.font = '700 8px Rubik'; cx.textAlign = 'center'; cx.fillText('if', 0, -20); break;
    case 'cr': case 'form': cx.rotate(Math.sin(p.rot) * 0.5); cx.fillStyle = '#fff'; cx.fillRect(-11, -14, 22, 28); cx.strokeRect(-11, -14, 22, 28); cx.fillStyle = p.kind === 'cr' ? '#dc2626' : '#111'; cx.font = '700 10px Rubik'; cx.textAlign = 'center'; cx.fillText(p.kind === 'cr' ? 'CR!' : '27b', 0, 0); cx.fillStyle = '#cbd5e1'; cx.fillRect(-7, 5, 14, 2); break;
    case 'schulung': cx.rotate(p.rot * 0.6); cx.fillStyle = '#2563eb'; cx.fillRect(-12, -15, 24, 30); cx.strokeRect(-12, -15, 24, 30); cx.fillStyle = '#fff'; cx.fillRect(-8, -9, 16, 8); cx.fillStyle = '#2563eb'; cx.font = '700 6px Rubik'; cx.textAlign = 'center'; cx.fillText('PFLICHT', 0, -3); break;
    case 'ticket': cx.rotate(Math.sin(p.t * 0.2) * 0.3); cx.fillStyle = '#fde047'; cx.fillRect(-12, -12, 24, 24); cx.strokeRect(-12, -12, 24, 24); cx.fillStyle = '#1d4ed8'; cx.font = '700 7px Rubik'; cx.textAlign = 'center'; cx.fillText('PROJ-', 0, -2); cx.fillText(String(1000 + Math.floor(p.x % 9000)), 0, 7); break;
    case 'buzz': cx.fillStyle = '#fff'; rr(cx, -46, -16, 92, 28, 12); cx.fill(); cx.stroke(); cx.fillStyle = '#be123c'; cx.font = '17px Bangers, Impact'; cx.textAlign = 'center'; cx.fillText(p.word, 0, 5); break;
    case 'wave': { cx.scale(dir, 1); cx.globalAlpha = Math.min(1, p.life / 20); cx.strokeStyle = '#60a5fa'; cx.lineWidth = 5; cx.beginPath(); cx.moveTo(-26, 10); cx.quadraticCurveTo(10, -10, 4, -60); cx.stroke(); cx.strokeStyle = '#e0f2fe'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(-18, 10); cx.quadraticCurveTo(14, -12, 10, -50); cx.stroke(); cx.fillStyle = '#1e3a8a'; cx.font = '700 10px monospace'; cx.fillText('R²=1.0', -20, -24); break; }
    case 'absage': cx.rotate(Math.sin(p.rot) * 0.4); cx.fillStyle = '#fff'; cx.fillRect(-11, -8, 22, 16); cx.strokeRect(-11, -8, 22, 16); cx.strokeStyle = '#94a3b8'; cx.lineWidth = 1.5; cx.beginPath(); cx.moveTo(-11, -8); cx.lineTo(0, 1); cx.lineTo(11, -8); cx.stroke(); cx.strokeStyle = '#dc2626'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(4, -2); cx.lineTo(12, 6); cx.moveTo(12, -2); cx.lineTo(4, 6); cx.stroke(); break;
    case 'packet': cx.scale(dir, 1); cx.fillStyle = '#365314'; rr(cx, -12, -7, 24, 14, 3); cx.fill(); cx.stroke(); cx.fillStyle = '#bef264'; cx.beginPath(); cx.moveTo(2, -4); cx.lineTo(10, 0); cx.lineTo(2, 4); cx.fill(); cx.fillRect(-8, -2, 10, 4); break;
    case 'hallu': { const r = 12 + Math.sin(p.t * 0.5) * 2; cx.fillStyle = '#f472b6'; cx.beginPath(); cx.arc(0, 0, r, 0, 7); cx.fill(); cx.stroke(); cx.fillStyle = '#fde047'; cx.fillRect(-r + rnd(-3, 3), -3, r * 0.8, 3); cx.fillStyle = '#fff'; cx.font = '17px Bangers, Impact'; cx.textAlign = 'center'; cx.fillText('?', 0, 6); break; }
    case 'hand': cx.scale(dir, 1); cx.rotate(Math.sin(p.t * 0.3) * 0.3); cx.fillStyle = '#5eead4'; for (let f = 0; f < 6; f++) { cx.beginPath(); cx.rect(-3 + f * 2.6, -14 + Math.abs(2.5 - f) * 1.6, 2.2, 10); cx.fill(); } cx.beginPath(); cx.ellipse(4, 0, 10, 7, 0, 0, 7); cx.fill(); cx.stroke(); cx.fillStyle = '#0f766e'; cx.font = '700 7px Rubik'; cx.textAlign = 'center'; cx.fillText('6', 4, 3); break;
    case 'code': cx.fillStyle = '#0b1220'; rr(cx, -18, -11, 36, 22, 4); cx.fill(); cx.stroke(); cx.fillStyle = '#4ade80'; cx.font = '700 12px monospace'; cx.textAlign = 'center'; cx.fillText(['{ }', '=>', '();', '[ ]'][Math.floor(p.x / 40) & 3], 0, 4); break;
    case 'alert': cx.rotate(Math.sin(p.t * 0.6) * 0.25); cx.fillStyle = '#ef4444'; cx.beginPath(); cx.moveTo(-9, 6); cx.quadraticCurveTo(-9, -10, 0, -11); cx.quadraticCurveTo(9, -10, 9, 6); cx.closePath(); cx.fill(); cx.stroke(); cx.fillStyle = '#fff'; cx.font = '700 11px Rubik'; cx.textAlign = 'center'; cx.fillText('!', 0, 3); break;
    case 'check': cx.fillStyle = '#16a34a'; cx.beginPath(); cx.arc(0, 0, 10, 0, 7); cx.fill(); cx.stroke(); cx.strokeStyle = '#c8ff2e'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(-5, 0); cx.lineTo(-1, 4); cx.lineTo(6, -5); cx.stroke(); break;
    case 'key': cx.scale(dir, 1); cx.rotate(p.rot); cx.fillStyle = '#facc15'; cx.beginPath(); cx.arc(-7, 0, 6, 0, 7); cx.fill(); cx.stroke(); cx.fillRect(-2, -2, 14, 4); cx.strokeRect(-2, -2, 14, 4); cx.fillRect(8, 2, 3, 4); break;
    case 'drone': cx.fillStyle = '#1c1917'; cx.beginPath(); cx.ellipse(0, 0, 14, 5, 0, 0, 7); cx.fill(); cx.stroke(); cx.fillStyle = '#f5d061'; cx.beginPath(); cx.arc(0, 0, 3, 0, 7); cx.fill(); cx.strokeStyle = '#57534e'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(-16, -6 + Math.sin(p.t) * 2); cx.lineTo(-6, -6); cx.moveTo(6, -6); cx.lineTo(16, -6 - Math.sin(p.t) * 2); cx.stroke(); break;
    case 'fireice': { cx.globalCompositeOperation = 'lighter'; const g = cx.createRadialGradient(0, 0, 2, 0, 0, 16); g.addColorStop(0, '#fff'); g.addColorStop(0.4, p.burn ? '#ffb347' : '#a5f3fc'); g.addColorStop(1, p.burn ? 'rgba(255,80,0,0)' : 'rgba(56,189,248,0)'); cx.fillStyle = g; cx.beginPath(); cx.arc(0, 0, 16, 0, 7); cx.fill(); cx.globalCompositeOperation = 'source-over'; break; }
    case 'leak': { cx.translate(0, 10 + p.y); const a = Math.min(1, p.t / 15, p.life / 30); cx.globalAlpha = a; cx.fillStyle = 'rgba(147,51,234,.55)'; cx.strokeStyle = '#c084fc'; cx.lineWidth = 2; cx.beginPath(); cx.ellipse(0, 0, 85 + Math.sin(p.t * 0.1) * 4, 22, 0, 0, 7); cx.fill(); cx.stroke(); cx.fillStyle = '#f5d0fe'; cx.font = '700 10px monospace'; cx.textAlign = 'center'; for (let i = 0; i < 4; i++) cx.fillText(['0xDEAD', 'malloc()', '0xBEEF', 'heap++'][i], -54 + i * 36, -4 + ((i + Math.floor(p.t / 20)) % 2) * 9); break; }
    case 'duck': { const b = Math.abs(Math.sin(p.t * 0.25)) * 4; cx.translate(0, 6 - b); cx.scale(dir, 1); cx.fillStyle = '#facc15'; cx.beginPath(); cx.ellipse(0, 0, 16, 11, 0, 0, 7); cx.fill(); cx.stroke(); cx.beginPath(); cx.arc(9, -13, 8, 0, 7); cx.fill(); cx.stroke(); cx.fillStyle = '#f97316'; cx.beginPath(); cx.moveTo(15, -14); cx.lineTo(23, -11); cx.lineTo(15, -9); cx.closePath(); cx.fill(); cx.stroke(); cx.fillStyle = INK; cx.beginPath(); cx.arc(11, -15, 1.8, 0, 7); cx.fill(); cx.strokeStyle = '#ca8a04'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(-8, -2); cx.quadraticCurveTo(-1, -6, 4, 0); cx.stroke(); break; }
    case 'firewall': for (let i = 0; i < 5; i++) { const h = 50 + Math.sin(frame * 0.5 + i * 1.7) * 14; cx.fillStyle = i % 2 ? '#f97316' : '#ef4444'; cx.beginPath(); cx.moveTo(-22 + i * 9, 12); cx.quadraticCurveTo(-26 + i * 9, -h * 0.5, -17 + i * 9, -h); cx.quadraticCurveTo(-8 + i * 9, -h * 0.5, -10 + i * 9, 12); cx.fill(); } cx.fillStyle = '#7f1d1d'; cx.fillRect(-26, 2, 52, 12); cx.strokeRect(-26, 2, 52, 12); cx.fillStyle = '#fca5a5'; cx.font = '700 7px Rubik'; cx.textAlign = 'center'; cx.fillText('FIREWALL', 0, 11); break;
  }
  cx.restore();
}
function drawParts(front) {
  for (const p of parts) {
    const sx = p.x - cam.x, sy = p.z - p.y, a = p.life / p.max;
    if (p.k === 'spark') { cx.fillStyle = p.col; cx.globalAlpha = a; cx.fillRect(sx - p.sz / 2, sy - p.sz / 2, p.sz, p.sz); }
    else if (p.k === 'dust') { cx.fillStyle = p.col + (a * 0.5) + ')'; cx.beginPath(); cx.arc(sx, sy, p.sz * (1.6 - a), 0, 7); cx.fill(); }
    else if (p.k === 'ring') { cx.globalAlpha = a; cx.strokeStyle = p.col; cx.lineWidth = 6 * a + 1; cx.beginPath(); cx.ellipse(sx, p.z, p.r * (1.15 - a * 0.8), p.r * 0.5 * (1.15 - a * 0.8), 0, 0, 7); cx.stroke(); }
    else if (p.k === 'flame') { cx.globalCompositeOperation = 'lighter'; cx.fillStyle = a > 0.65 ? '#fff1a8' : a > 0.35 ? '#ffa23a' : '#e0361b'; cx.globalAlpha = Math.min(1, a * 1.4); cx.beginPath(); cx.arc(sx, sy, p.sz * (0.4 + a * 0.6), 0, 7); cx.fill(); cx.globalCompositeOperation = 'source-over'; }
    else if (p.k === 'ice') { cx.globalAlpha = a; cx.fillStyle = '#e0f7ff'; cx.strokeStyle = '#38bdf8'; cx.lineWidth = 1.5; cx.beginPath(); cx.moveTo(sx, sy - p.sz); cx.lineTo(sx + p.sz * 0.6, sy); cx.lineTo(sx, sy + p.sz); cx.lineTo(sx - p.sz * 0.6, sy); cx.closePath(); cx.fill(); cx.stroke(); }
    else if (p.k === 'bolt') { cx.globalAlpha = a; cx.strokeStyle = '#eef2ff'; cx.lineWidth = 2.5; cx.shadowColor = '#818cf8'; cx.shadowBlur = 10; cx.beginPath(); cx.moveTo(sx, sy - p.sz / 2); for (let k = 1; k <= 5; k++) cx.lineTo(sx + Math.sin(p.seed + k * 7 + frame) * 9, sy - p.sz / 2 + p.sz * k / 5); cx.stroke(); cx.shadowBlur = 0; }
    else if (p.k === 'glow') { const gy = p.z - p.y, g = cx.createRadialGradient(sx, gy, 0, sx, gy, p.r); g.addColorStop(0, `rgba(${p.col},${0.55 * a})`); g.addColorStop(1, `rgba(${p.col},0)`); cx.fillStyle = g; cx.beginPath(); cx.ellipse(sx, gy, p.r, p.r * 0.7, 0, 0, 7); cx.fill(); }
    else if (p.k === 'bubble') { cx.globalAlpha = a; cx.strokeStyle = p.col; cx.lineWidth = 2; cx.beginPath(); cx.arc(sx, sy, p.sz, 0, 7); cx.stroke(); cx.fillStyle = p.col; cx.globalAlpha = a * 0.3; cx.fill(); }
    else if (p.k === 'glitch') { cx.globalAlpha = a * 0.85; cx.fillStyle = p.col; cx.fillRect(sx - p.w / 2 + rnd(-3, 3), sy, p.w, p.h); }
    else if (p.k === 'glyph') { cx.globalAlpha = a; cx.fillStyle = '#4ade80'; cx.font = '700 14px monospace'; cx.textAlign = 'center'; cx.fillText(p.ch, sx, sy); }
    else if (p.k === 'line') { cx.globalAlpha = a; cx.strokeStyle = p.col; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(sx, sy); cx.lineTo(sx - p.vx * 12, sy); cx.stroke(); }
    else if (p.k === 'star') { cx.globalAlpha = Math.min(1, a * 1.5); cx.fillStyle = p.col; cx.strokeStyle = INK; cx.lineWidth = 2.5; cx.beginPath(); const n = 8, r1 = p.sz * (1.2 - a * 0.4), r2 = r1 * 0.45; for (let i = 0; i < n * 2; i++) { const r = i % 2 ? r2 : r1, an = i * Math.PI / n + p.x; cx.lineTo(sx + Math.cos(an) * r, sy + Math.sin(an) * r); } cx.closePath(); cx.fill(); cx.stroke(); }
    cx.globalAlpha = 1;
  }
}
function drawWorld() {
  drawBG(cx, stage.S.bg, cam.x, frame);
  const list = [];
  for (const f of fighters) { drawShadow(f.x, f.z, f.y, f.s); list.push([f.z + 0.1, () => drawFighter(f)]); }
  for (const it of items) { if (it.holder) continue; drawShadow(it.x, it.z, it.y, 0.6); list.push([it.z, () => { drawItem(cx, it.kind, it.x - cam.x, it.z - it.y, it.flying ? frame * 0.3 : 0, 1.1); if (!it.flying && it.y === 0 && frame % 50 < 25) { cx.fillStyle = 'rgba(255,255,255,.6)'; cx.beginPath(); cx.arc(it.x - cam.x + 12, it.z - 30, 2.5, 0, 7); cx.fill(); } }]); }
  for (const p of projs) { if (p.delay > 0) continue; if (p.kind !== 'firewall' && p.kind !== 'leak') drawShadow(p.x, p.z, p.y, 0.6); list.push([p.z + 0.2, () => drawProj(p)]); }
  list.sort((a, b) => a[0] - b[0]); list.forEach(l => l[1]());
  drawParts();
  for (const f of fighters) if (f.state === 'special' && f.spec.k === 'singularity' && f.t < 70) { const k = f.t / 70, sx = f.x - cam.x, sy = f.z - f.y - 60 * f.s; cx.fillStyle = `rgba(10,8,30,${0.55 * k})`; cx.fillRect(0, 0, W, H); const g = cx.createRadialGradient(sx, sy, 2, sx, sy, 40 + 200 * k); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.3, 'rgba(199,210,254,.6)'); g.addColorStop(1, 'rgba(99,102,241,0)'); cx.fillStyle = g; cx.beginPath(); cx.arc(sx, sy, 40 + 200 * k, 0, 7); cx.fill(); }
  if (flashT > 0) { cx.fillStyle = `rgba(255,255,255,${flashT / 22})`; cx.fillRect(0, 0, W, H); }
  if (breakT > 0) { const a = Math.min(1, breakT / 30); cx.fillStyle = `rgba(37,99,235,${0.16 * a})`; cx.fillRect(0, 0, W, H); cx.globalAlpha = a; cx.fillStyle = 'rgba(15,23,42,.85)'; rr(cx, W / 2 - 150, 104, 300, 26, 6); cx.fill(); cx.fillStyle = '#ef4444'; cx.beginPath(); cx.arc(W / 2 - 132, 117, 6, 0, 7); cx.fill(); cx.fillStyle = '#bfdbfe'; cx.font = '700 13px monospace'; cx.textAlign = 'left'; cx.fillText('Paused on breakpoint · line ' + (1300 + stageIdx * 37) + ' · ' + Math.ceil(breakT / 60) + ' s', W / 2 - 120, 122); cx.globalAlpha = 1; }
}
function drawWorldText() {
  for (const f of fighters) if (f.pl && f.state !== 'dead') { const sx = f.x - cam.x, c = PCOL[f.pl.i], ty = f.z - f.y - 120 * f.s; cx.fillStyle = c; cx.beginPath(); cx.moveTo(sx - 7, ty - 6); cx.lineTo(sx + 7, ty - 6); cx.lineTo(sx, ty + 3); cx.fill(); T('P' + (f.pl.i + 1), sx, ty - 9, 15, c, 'center', undefined, 3); }
  for (const f of fighters) if (!f.pl && f.state !== 'dead' && f.order && f.team === 'hero') R({ come: '→ folgt', stay: '■ wartet', free: '✦ frei' }[f.order], f.x - cam.x, f.z - f.y - 104 * f.s, 10, '#cbd5e1', 'center', '700');
  for (const f of fighters) if (!f.pl && f.state !== 'dead' && (f.forkOf || f.convT > 0)) R(f.forkOf ? 'fork() · ' + Math.ceil(f.ttl / 60) + 's' : '✓ auf unserer Seite', f.x - cam.x, f.z - f.y - 118 * f.s, 11, f.forkOf ? '#e2e8f0' : '#4ade80', 'center', '700');
  for (const t of texts) { const a = Math.min(1, t.life / 15); cx.globalAlpha = a; let tx = t.x - cam.x; if (t.big) { cx.font = t.size + 'px Bangers, Impact'; const hw = cx.measureText(t.txt).width / 2 + 8; tx = clamp(tx, hw, W - hw); } T(t.txt, tx, t.z - t.y, t.size, t.col, 'center'); cx.globalAlpha = 1; }
}
function bar(x, y, w, h, v, cap, col, capCol) { cx.fillStyle = INK; cx.fillRect(x - 2, y - 2, w + 4, h + 4); cx.fillStyle = '#2a2633'; cx.fillRect(x, y, w, h); if (cap !== null) { cx.fillStyle = capCol; cx.fillRect(x, y, w * clamp(cap, 0, 1), h); } cx.fillStyle = col; cx.fillRect(x, y, w * clamp(v, 0, 1), h); cx.fillStyle = 'rgba(255,255,255,.25)'; cx.fillRect(x, y, w * clamp(v, 0, 1), h / 3); }
function drawHUD() {
  players.forEach((pl, i) => {
    const x = 8 + i * 238, y = 8, f = pl.f, d = f ? f.def : heroDef(pl.hero), c = PCOL[i];
    cx.fillStyle = 'rgba(18,16,28,.82)'; rr(cx, x, y, 230, 64, 8); cx.fill(); cx.strokeStyle = c; cx.lineWidth = 3; cx.stroke();
    cx.save(); cx.beginPath(); cx.arc(x + 30, y + 32, 22, 0, 7); cx.fillStyle = c; cx.fill(); cx.clip(); drawPortrait(cx, d, x + 30, y + 38, 1.45); cx.restore();
    T(d.name, x + 60, y + 22, 19, '#fff'); { const jx = x + 66 + cx.measureText(d.name).width; cx.font = '600 10px Rubik, sans-serif'; let j = d.job; while (j.length > 3 && cx.measureText(j).width > x + 196 - jx) j = j.slice(0, -2); if (j !== d.job) j = j.trim() + '…'; R(j, jx, y + 21, 10, 'rgba(255,255,255,.7)'); }
    R('♥' + pl.lives, x + 222, y + 21, 12, '#ff8a9a', 'right', '700'); if (f && f.desp && f.state !== 'dead') R(f.def.despName, x + 222, y + 62, 9, '#fde047', 'right', '700');
    if (pl.fusedTo) { R('In Fusion mit P' + (pl.fusedTo.i + 1) + ': ' + pl.fusedTo.fuseDef.name, x + 140, y + 46, 12, '#fde047', 'center', '700'); R('Nächste Stage wieder getrennt', x + 140, y + 60, 9.5, 'rgba(255,255,255,.65)', 'center', '600'); }
    if (!f && stage && stage.arena) R(stage.kind === 'match' ? 'schaut beim Gespräch zu' : 'K.O.', x + 140, y + 46, 12, 'rgba(255,255,255,.7)', 'center', '700');
    if (f) { bar(x + 60, y + 30, 160, 11, f.hp / f.maxHp, f.hpCap / f.maxHp, '#ef4444', '#7f1d1d'); bar(x + 60, y + 48, 160, 6, f.mp / f.maxMp, null, '#3b82f6');
      if (f.held) drawItem(cx, f.held.kind, x + 210, y + 60, 0, 0.5);
      if (f.state === 'dead') { cx.fillStyle = 'rgba(0,0,0,.6)'; rr(cx, x + 56, y + 27, 168, 32, 4); cx.fill(); R(stage && stage.arena && !(pl.lives > 0) ? 'K.O.' : pl.lives > 0 ? 'Neustart in ' + Math.max(0, Math.ceil((160 - pl.deadT) / 60)) + ' s' : 'K.O. – wartet auf nächste Stage', x + 140, y + 48, stage && stage.arena || pl.lives > 0 ? 12 : 10, '#fff', 'center', '700'); } }
  });
  const S = stage.S, hudTxt = stage.arena ? arenaHud() : `Stage ${stageIdx + 1}: ${S.sub} · Welle ${Math.min(stage.wave + 1, S.waves.length)}/${S.waves.length}`; cx.font = '700 13px Rubik, sans-serif'; { const tw = cx.measureText(hudTxt).width; cx.fillStyle = 'rgba(12,10,20,.6)'; rr(cx, W / 2 - tw / 2 - 10, 78, tw + 20, 20, 6); cx.fill(); } R(stage.arena ? arenaHud() : `Stage ${stageIdx + 1}: ${S.sub} · Welle ${Math.min(stage.wave + 1, S.waves.length)}/${S.waves.length}`, W / 2, 92, 13, 'rgba(255,255,255,.92)', 'center', '700');
  if (stage.boss && stage.boss.state !== 'dead') { const b = stage.boss, bw = 520, bx = W / 2 - bw / 2, by = H - 30; T(b.def.name + ' · ' + b.def.short, bx, by - 8, 20, '#ffd1d6'); bar(bx, by, bw, 14, b.hp / b.maxHp, b.hpCap / b.maxHp, '#f43f5e', '#7f1d1d'); }
  if (!stage.active && !stage.clearT && stage.goT > 0 && frame % 40 < 28) { T('WEITER', W - 120, H / 2 - 10, 40, '#fde047', 'center'); cx.fillStyle = '#fde047'; cx.strokeStyle = INK; cx.lineWidth = 4; cx.beginPath(); cx.moveTo(W - 160, H / 2 + 6); cx.lineTo(W - 100, H / 2 + 6); cx.lineTo(W - 100, H / 2 - 4); cx.lineTo(W - 70, H / 2 + 16); cx.lineTo(W - 100, H / 2 + 36); cx.lineTo(W - 100, H / 2 + 26); cx.lineTo(W - 160, H / 2 + 26); cx.closePath(); cx.fill(); cx.stroke(); }
  if (banner) { const a = Math.min(1, banner.t / 20); cx.globalAlpha = a; cx.fillStyle = banner.col || 'rgba(127,29,29,.85)'; cx.fillRect(0, 180, W, 90); T((banner.pre || 'BOSS') + ': ' + banner.txt, W / 2, 230, 46, '#fff', 'center'); R(banner.sub, W / 2, 256, 15, '#fecaca', 'center', '700'); cx.globalAlpha = 1; }
  if (stage.clearT > 20 && !stage.arena) { T('WELLE GESCHAFFT!', W / 2, 260, 64, '#fde047', 'center'); }
}
function drawPause() {
  dim(0.8); T('PAUSE', W / 2, 78, 60, '#fde047', 'center');
  R('Angriff, Esc oder Start: weiter · Block 1 Sekunde halten: zum Titel · neue Spieler: einfach Angriff drücken', W / 2, 106, 13, '#fff', 'center', '700');
  cx.fillStyle = 'rgba(20,18,32,.9)'; rr(cx, 110, 124, 740, 366, 14); cx.fill(); cx.strokeStyle = 'rgba(255,255,255,.25)'; cx.lineWidth = 2; cx.stroke();
  T('STEUERUNG', 136, 156, 24, '#22d3ee', 'left');
  ['Bewegen', 'Angriff', 'Sprung', 'Block', 'Spezial'].forEach((h, k) => R(h, 330 + k * 106, 154, 12, '#94a3b8', 'left', '700'));
  players.forEach((pl, i) => { const kn = keyNames(pl.src), y = 180 + i * 22; R('P' + (i + 1) + ' · ' + srcLabel(pl.src.t === 'rep' ? { t: pl.src.was, s: 0, i: 0 } : pl.src), 136, y, 13, PCOL[i], 'left', '700'); [kn.move, kn.a, kn.j, kn.d, kn.s].forEach((v, k) => R(v, 330 + k * 106, y, 13, '#fff', 'left', '700')); });
  const M = [['Rennen', 'Richtung zweimal tippen · Stick ganz durchdrücken'], ['Rennangriff · Rolle', 'im Rennen Angriff · im Rennen Block'], ['Weitsprung', 'im Rennen Sprung, in der Luft Angriff'],
    ['Specials', 'Spezial allein, mit ↑, ↓, ←/→ oder mit gehaltenem Block'], ['Specials klassisch', 'Block, dann Richtung, dann Angriff oder Sprung'],
    ['Greifen', 'in benommene Gegner laufen · Angriff schlägt · Richtung + Angriff wirft'], ['Items', 'Angriff hebt auf · im Rennen oder Sprung Angriff: werfen'],
    ['Abrollen', 'im Fallen Sprung drücken'], ['Wiederbeleben', 'neben K.O.-Mitspieler Angriff halten'], ['Verbündete', 'Block Sprung Block Sprung: komm · 4× Block: bleib · Block Angriff Block Angriff: frei']];
  const y0 = 196 + Math.max(1, players.length) * 22;
  M.forEach(([n, d], k) => { const y = y0 + k * ((478 - y0) / (M.length - 1)); R(n, 136, y, 13, '#fde047', 'left', '700'); R(d, 330, y, 13, '#e5e7eb', 'left', '500'); });
  if (pauseQuit > 0) { cx.fillStyle = INK; cx.fillRect(W / 2 - 122, 500, 244, 16); cx.fillStyle = '#ff4655'; cx.fillRect(W / 2 - 120, 502, 240 * Math.min(1, pauseQuit / 50), 12); R('zum Titel …', W / 2, 512, 11, '#fff', 'center', '700'); }
  else R('M Musik · B Boss-Taste · F11 Vollbild', W / 2, 512, 12, 'rgba(255,255,255,.6)', 'center', '600');
}
function dim(a) { cx.fillStyle = `rgba(12,10,20,${a})`; cx.fillRect(0, 0, W, H); }
function heroLine(list, x0, y, gap, s, face, st) { list.forEach((d, i) => drawSprite(cx, d, st || 'idle', frame + i * 13, frame, x0 + i * gap, y, face, { k: s })); }
function drawLobby() {
  lo(() => { drawBG(cx, 0, frame * 0.3, frame); dim(0.78); });
  T((MODE_NAME[mode] || 'Team').toUpperCase() + ': FIGUREN WÄHLEN', W / 2, 52, 40, '#fde047', 'center');
  R('Beitreten: F/J, Komma oder Num 0 auf der Tastatur · A oder X am Gamepad · Touch für 1 Spieler · alle Tasten stehen im Pausenmenü (Esc)', W / 2, 76, 12, '#e5e7eb', 'center', '600');
  for (let i = 0; i < 4; i++) {
    const x = 16 + i * 236, y = 88, w = 220, h = 424, pl = players[i], c = PCOL[i];
    cx.fillStyle = pl ? 'rgba(25,22,38,.92)' : 'rgba(25,22,38,.5)'; rr(cx, x, y, w, h, 12); cx.fill(); cx.strokeStyle = pl ? c : 'rgba(255,255,255,.2)'; cx.lineWidth = 3; cx.stroke();
    if (!pl) { T('P' + (i + 1), x + w / 2, y + 170, 60, 'rgba(255,255,255,.15)', 'center', undefined, 0); R('Freier Platz', x + w / 2, y + 210, 15, 'rgba(255,255,255,.5)', 'center', '700'); continue; }
    const d = heroDef(pl.hero);
    cx.fillStyle = c; rr(cx, x, y, w, 30, 12); cx.fill(); T('P' + (i + 1) + ' · ' + srcLabel(pl.src), x + 12, y + 22, 18, '#fff', 'left', undefined, 3);
    cx.fillStyle = 'rgba(0,0,0,.25)'; cx.beginPath(); cx.ellipse(x + w / 2, y + 196, 50, 10, 0, 0, 7); cx.fill();
    rigPx(d, pl.ready ? 'victory' : 'idle', frame, x + w / 2, y + 196, 1.4);
    if (!pl.ready) { T('◀', x + 22, y + 130, 30, '#fff', 'center'); T('▶', x + w - 22, y + 130, 30, '#fff', 'center'); }
    T(d.name, x + w / 2, y + 228, 28, '#fff', 'center'); R(d.job, x + w / 2, y + 245, 12, c === '#ffb300' ? '#ffd36b' : shade(c, 0.35), 'center', '700'); R('Rolle: ' + d.role, x + w / 2, y + 259, 11, 'rgba(255,255,255,.7)', 'center', '600');
    const st = [['HP', d.hp / 600], ['Tempo', d.spd / 4.5], ['Kraft', d.pow / 1.3], ['MP-Reg.', d.mpReg / 0.7]];
    st.forEach(([n, v], k) => { R(n, x + 14, y + 278 + k * 11.5, 10, '#cbd5e1', 'left', '600'); cx.fillStyle = '#2a2633'; cx.fillRect(x + 72, y + 271 + k * 11.5, 132, 7); cx.fillStyle = c; cx.fillRect(x + 72, y + 271 + k * 11.5, 132 * Math.min(1, v), 7); });
    const kn = keyNames(pl.src), k1 = v => v.split('/')[0], kB = k1(kn.d), kA = k1(kn.a), kJ = k1(kn.j), keys = [kB + '→' + kA, kB + '↑' + kA, kB + '↓' + kA, kB + '→' + kJ, kB + '↑' + kJ];
    d.sp.forEach((s, k) => { R(keys[k], x + 14, y + 345 + k * 11.5, 11, c === '#ffb300' ? '#ffd36b' : shade(c, 0.35), 'left', '700'); R(s.n, x + 52, y + 345 + k * 11.5, 11.5, '#fff', 'left', '700'); R(s.mp + '', x + w - 14, y + 345 + k * 11.5, 10, '#93c5fd', 'right', '700'); });
    R('Bewegen ' + kn.move + ' · Angriff ' + kn.a, x + w / 2, y + 323, 9.5, 'rgba(255,255,255,.75)', 'center', '600'); R('Sprung ' + kn.j + ' · Block ' + kn.d + ' · Spezial ' + kn.s, x + w / 2, y + 333, 9.5, 'rgba(255,255,255,.75)', 'center', '600');
    if (pl.ready) { cx.fillStyle = '#16a34a'; rr(cx, x + 30, y + h - 25, w - 60, 22, 7); cx.fill(); T('BEREIT!', x + w / 2, y + h - 8, 19, '#fff', 'center', undefined, 3); }
    else if (pl.src.t === 'touch') { cx.fillStyle = '#16a34a'; rr(cx, x + 30, y + h - 40, w - 60, 32, 8); cx.fill(); T('BEREIT? TIPPEN', x + w / 2, y + h - 17, 18, '#fff', 'center', undefined, 3); }
    else R('Angriff: bereit · Block: verlassen', x + w / 2, y + h - 16, 11, '#fde68a', 'center', '700');
  }
  if (lobbyCount > 0) T('START IN ' + Math.ceil((100 - lobbyCount) / 33), W / 2, H - 14, 26, '#22d3ee', 'center');
  else if (!players.length) R('Esc: zurück', W / 2, H - 16, 12, 'rgba(255,255,255,.5)', 'center');
}
function wrapCard(lines, title, sub, foot) {
  cx.fillStyle = 'rgba(20,18,32,.9)'; rr(cx, 150, 90, 660, 360, 16); cx.fill(); cx.strokeStyle = '#fde047'; cx.lineWidth = 4; cx.stroke();
  T(title, W / 2, 150, 48, '#fde047', 'center'); if (sub) R(sub, W / 2, 178, 16, '#fff', 'center', '700');
  const chars = Math.floor(sceneT * 1.2); let used = 0;
  lines.forEach((l, i) => { const vis = l.slice(0, Math.max(0, chars - used)); used += l.length; R(vis, W / 2, 228 + i * 32, 19, '#f1f5f9', 'center', '500'); });
  if (sceneT > 40 && frame % 50 < 35) R(foot, W / 2, 428, 14, '#22d3ee', 'center', '700');
}
function render() {
  cx.setTransform(view.s * DPR, 0, 0, view.s * DPR, 0, 0); cx.imageSmoothingEnabled = true;
  const sh = cam.shake; if (sh) cx.translate(rnd(-sh, sh), rnd(-sh, sh));
  cx.fillStyle = '#0d0c14'; cx.fillRect(-20, -20, W + 40, H + 40);
  switch (scene) {
    case 'title': drawTitle(); break;
    case 'setup': drawSetup(); break;
    case 'bracket': drawBracket(); break;
    case 'result': drawResult(); break;
    case 'replay': lo(drawWorld); drawWorldText(); drawHUD(); if (frame % 60 < 42) T('● REPLAY', 20, H - 18, 26, '#ff4655', 'left'); R('Taste oder Tippen: beenden', W - 16, H - 14, 12, 'rgba(255,255,255,.7)', 'right', '700'); break;
    case 'lobby': drawLobby(); break;
    case 'intro': { const S = STAGES[stageIdx]; lo(() => { drawBG(cx, S.bg, sceneT * 0.5, frame); dim(0.55); }); wrapCard(S.story, 'STAGE ' + (stageIdx + 1) + ': ' + S.title.toUpperCase(), S.sub, 'Angriff drücken oder tippen'); break; }
    case 'play': case 'pause': lo(drawWorld); drawWorldText(); drawHUD(); if (scene === 'pause') drawPause(); break;
    case 'clear': {
      lo(() => { drawBG(cx, stage.S.bg, cam.x, frame); dim(0.6); players.forEach((pl, i) => drawSprite(cx, heroDef(pl.hero), 'victory', frame + i * 9, frame, W / 2 + (i - (players.length - 1) / 2) * 200, 340, 1, { k: 1.5 })); });
      T('SPRINT ABGESCHLOSSEN!', W / 2, 110, 56, '#fde047', 'center');
      players.forEach((pl, i) => { const x = W / 2 + (i - (players.length - 1) / 2) * 200; T('P' + (i + 1) + ' ' + heroDef(pl.hero).name, x, 380, 22, PCOL[i], 'center'); R(pl.score + ' Story Points', x, 402, 14, '#fff', 'center', '700'); });
      fusion.forEach((u, k) => { const fd = fuseDef(heroDef(u.a.hero), heroDef(u.b.hero)), y = 436 + k * 38; T('FUSION: ' + fd.name.toUpperCase() + '!', W / 2, y, 24, '#fde047', 'center'); R(`P${u.a.i + 1} ${heroDef(u.a.hero).name} + P${u.b.i + 1} ${heroDef(u.b.hero).name}, beide unter 30 % Leben · P${u.a.i + 1} steuert die nächste Stage`, W / 2, y + 16, 12, '#fff', 'center', '700'); });
      if (sceneT > 60 && frame % 50 < 35) R('Angriff drücken oder tippen', W / 2, fusion.length > 1 ? 522 : 490, 15, '#22d3ee', 'center', '700'); break; }
    case 'over': lo(() => { drawBG(cx, STAGES[stageIdx].bg, cam.x, frame); dim(0.75); }); T('GAME OVER', W / 2, 220, 90, '#ff4655', 'center'); R('Das Projekt wurde eingestellt. Die KI übernimmt.', W / 2, 262, 18, '#fff', 'center', '600'); if (sceneT > 60) R('Angriff: Stage neu starten · Block: zum Titel', W / 2, 310, 15, '#22d3ee', 'center', '700'); break;
    case 'end': {
      lo(() => { drawBG(cx, 3, frame * 0.3, frame); dim(0.55); heroLine(players.map(p => heroDef(p.hero)), W / 2 - (players.length - 1) * 50, 470, 100, 1.4, 1, 'victory'); });
      wrapCard(['EDUALC ist heruntergefahren. Ohne Backup.', 'BUZZ-9000 macht jetzt die Kaffeemaschine. Gern.', 'Synergie hat die KI-Verträge gekündigt. Alle.', 'Jeder Job ist gerettet. Bis zum nächsten Hype.', 'Feierabend. Bis Montag, Team.'], 'FEIERABEND!', 'Die ganze Woche geschafft · Schwierigkeit ' + DIFF.n, 'Angriff drücken: zurück zum Titel');
      R('Inspiriert von Little Fighter 2 von Marti Wong und Starsky Wong (2000) und der Little-Fighter-Community. Danke!', W / 2, 520, 12, 'rgba(255,255,255,.75)', 'center', '600'); break; }
  }
  cx.setTransform(1, 0, 0, 1, 0, 0);
  renderOverlay();
}
function renderOverlay() {
  ox.setTransform(DPR, 0, 0, DPR, 0, 0); ox.clearRect(0, 0, VW, VH);
  sysButtons = [];
  const btn = (x, y, w, h, label, fn, col) => { sysButtons.push({ x, y, w, h, fn }); ox.fillStyle = col || 'rgba(20,18,32,.75)'; ox.strokeStyle = 'rgba(255,255,255,.6)'; ox.lineWidth = 2; ox.beginPath(); ox.roundRect ? ox.roundRect(x, y, w, h, 10) : ox.rect(x, y, w, h); ox.fill(); ox.stroke(); ox.fillStyle = '#fff'; ox.font = '700 15px Rubik, sans-serif'; ox.textAlign = 'center'; ox.textBaseline = 'middle'; ox.fillText(label, x + w / 2, y + h / 2 + 1); };
  const showSys = isTouch || tpads.length;
  if (showSys) {
    btn(VW - 140, 8, 28, 28, 'B', toggleBoss, 'rgba(20,18,32,.3)');
    btn(VW - 54, 8, 46, 40, '⛶', () => { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); } catch (e) {} });
    btn(VW - 106, 8, 46, 40, musicOn ? '♪' : '♪̸', () => { musicOn = !musicOn; });
  }
  if (scene === 'lobby' && (isTouch || tpads.length)) {
    if (!tpads.length && players.length < 4) btn(VW / 2 - 110, VH - 64, 220, 50, 'Mit Touch spielen', addTouchPlayer, 'rgba(34,150,90,.95)');
    for (const pl of players) {
      if (pl.src.t !== 'touch') continue;
      const X = v => view.x + v * view.s, Y = v => view.y + v * view.s, x = 16 + pl.i * 236, y = 88, w = 220, h = 424;
      if (!pl.ready) {
        sysButtons.push({ x: X(x), y: Y(y + 80), w: 60 * view.s, h: 110 * view.s, fn: () => { pl.hero = (pl.hero + rosterN() - 1) % rosterN(); } });
        sysButtons.push({ x: X(x + w - 60), y: Y(y + 80), w: 60 * view.s, h: 110 * view.s, fn: () => { pl.hero = (pl.hero + 1) % rosterN(); } });
        sysButtons.push({ x: X(x + 20), y: Y(y + h - 50), w: (w - 40) * view.s, h: 46 * view.s, fn: () => { pl.ready = true; } });
      } else sysButtons.push({ x: X(x), y: Y(y), w: w * view.s, h: h * view.s, fn: () => { pl.ready = false; } });
    }
  }
  { const X = v => view.x + v * view.s, Y = v => view.y + v * view.s, S = v => v * view.s, hit = (x, y, w, h, fn) => sysButtons.push({ x: X(x), y: Y(y), w: S(w), h: S(h), fn });
    if (scene === 'title' && sceneT > 10) MENU.forEach((m, i) => hit(W / 2 - 170, 176 + i * 34 - 24, 340, 30, () => menuPick(i, null, true)));
    if (scene === 'setup') { setupRows().forEach((r, i) => { const y = setupGeom(i).y; hit(430, y - 30, 80, 52, () => { setupRow = i; setupStep(0, -1); }); hit(690, y - 30, 80, 52, () => { setupRow = i; setupStep(0, 1); }); hit(510, y - 30, 180, 52, () => { setupRow = i; }); }); hit(W / 2 - 100, 430, 200, 50, setupGo); hit(30, 470, 140, 44, setupBack); }
  }
  if (scene === 'bracket' && showSys && tour && !tour.champ) { const [a, b] = tourPair(); if (a.p == null && b.p == null) btn(VW / 2 + 10, VH - 60, 160, 46, 'Simulieren', tourSim); btn(VW / 2 - 170, VH - 60, 160, 46, 'Gespräch starten', tourNext, 'rgba(34,150,90,.95)'); }
  if (scene === 'result' && showSys && sceneT > 40) { if (result.again) btn(VW / 2 - 150, VH * 0.8, 140, 48, 'Nochmal', result.again, 'rgba(34,150,90,.95)'); btn(VW / 2 + 10, VH * 0.8, 140, 48, 'Zum Titel', toTitle); }
  if (scene === 'play' && stage && stage.kind === 'train' && showSys) [['MP ∞', 'mp'], ['Heilen', 'heal'], ['Items', 'rain'], ['Löschen', 'clear'], ['Dummy', 'dummy']].forEach(([l, k], i) => btn(8 + i * 78, view.y + 100 * view.s, 72, 36, l, () => trainKey(k), 'rgba(30,64,175,.8)'));
  if (scene === 'play' && showSys) btn(VW / 2 - 24, 8, 48, 40, 'II', () => { scene = 'pause'; });
  if (scene === 'pause' && showSys) { btn(VW / 2 - 150, VH - 54, 140, 44, 'Weiter', () => { scene = 'play'; }, 'rgba(34,150,90,.95)'); btn(VW / 2 + 10, VH - 54, 140, 44, 'Zum Titel', toTitle, 'rgba(20,18,32,.95)'); }
  if (scene === 'over' && showSys && sceneT > 60) { btn(VW / 2 - 150, VH * 0.66, 140, 48, 'Nochmal', retry); btn(VW / 2 + 10, VH * 0.66, 140, 48, 'Zum Titel', toTitle); }
  if (isTouch && VH > VW * 1.1 && scene !== 'play') { ox.fillStyle = 'rgba(255,255,255,.7)'; ox.font = '600 13px Rubik, sans-serif'; ox.textAlign = 'center'; ox.fillText('Tipp: Querformat gibt mehr Platz', VW / 2, view.y + view.h + 22); }
  for (const tp of tpads) {
    const pl = tp.pl, col = pl ? PCOL[pl.i] : '#fff', z = tp.zone;
    if (tpads.length > 1) { ox.strokeStyle = col; ox.globalAlpha = 0.35; ox.lineWidth = 2; ox.setLineDash([6, 6]); ox.strokeRect(z.x + 2, z.y + 2, z.w - 4, z.h - 4); ox.setLineDash([]); ox.globalAlpha = 1; ox.fillStyle = col; ox.font = '700 13px Rubik'; ox.textAlign = 'left'; ox.fillText('P' + (pl ? pl.i + 1 : '?'), z.x + 10, z.y + 20); }
    if (scene !== 'play') { continue; }
    const st = tp.stick, R2 = tp.r * 1.6;
    const sx = st.id !== null ? st.ox : z.x + R2 + 24, sy = st.id !== null ? st.oy : z.y + z.h - R2 - 24;
    ox.globalAlpha = st.id !== null ? 0.6 : 0.3; ox.fillStyle = 'rgba(255,255,255,.15)'; ox.strokeStyle = col; ox.lineWidth = 3; ox.beginPath(); ox.arc(sx, sy, R2, 0, 7); ox.fill(); ox.stroke();
    ox.fillStyle = col; ox.beginPath(); ox.arc(sx + (st.dx || 0), sy + (st.dy || 0), tp.r * 0.7, 0, 7); ox.fill(); ox.globalAlpha = 1;
    for (const k in tp.b) { const B = tp.b[k], on = tp.held[k] !== undefined; ox.globalAlpha = on ? 0.85 : 0.45; ox.fillStyle = on ? col : 'rgba(20,18,32,.6)'; ox.strokeStyle = col; ox.lineWidth = 3; ox.beginPath(); ox.arc(B.x, B.y, tp.r * (k === 'a' ? 1.12 : 0.92), 0, 7); ox.fill(); ox.stroke(); ox.globalAlpha = 1; ox.fillStyle = '#fff'; ox.font = `700 ${Math.round(tp.r * 0.6)}px Rubik, sans-serif`; ox.textAlign = 'center'; ox.textBaseline = 'middle'; ox.fillText(B.l, B.x, B.y + 1); }
  }
  ox.textBaseline = 'alphabetic';
}

/* ---------- Modi (Stufe 4): Menü, Demo, Versus, Überstunden, Bewerbungsrunde, Abteilung gegen KI, Training, Replay ---------- */
const SAVE = (() => { let m = {}; try { m = JSON.parse(localStorage.getItem('aiwars-save') || '{}') || {}; } catch (e) { m = {}; }
  return { get: k => m[k], set: (k, v) => { m[k] = v; try { localStorage.setItem('aiwars-save', JSON.stringify(m)); } catch (e) {} } }; })();
let mode = 'story', menuI = 0, rosterKI = !!(SAVE.get('unlocked') && SAVE.get('kiOn'));
if (DIFF_LIST[SAVE.get('diff')]) DIFF = DIFF_LIST[SAVE.get('diff')];
const KI_IDS = ['autocoder', 'pixelpilot', 'aiops', 'automl', 'testgen', 'pentester', 'orakel', 'people', 'cengine', 'buzz'];
const KI_ROSTER = KI_IDS.filter(id => VILLAINS[id]).map(id => { const v = VILLAINS[id];
  return Object.assign({}, v, { hp: 470, mp: 300, mpReg: 0.42, spd: clamp((v.spd || 2.5) + 0.7, 3, 3.7), pow: Math.min(1.12, v.pow || 1), scale: Math.min(v.scale || 1, 1.15), boss: false, midboss: false, final: false, defects: false, nemesis: null, armor: Math.min(1, v.armor || 0), exAt: 0,
    job: v.short.length > 26 ? v.short.slice(0, 25).trim() + '…' : v.short, role: 'Spielbare KI', playKI: true, sp: v.sp.filter(s => !['mirrors', 'mirrorsp', 'singularity', 'summon'].includes(s.k)).map(s => Object.assign({}, s, { mp: s.mp || (s.k === 'area' || s.k === 'rain' ? 110 : 75) })).concat([{ n: 'Ansturm', k: 'dash', mp: 70, dmg: 24 }, { n: 'Überlast', k: 'area', mp: 110, dmg: 22, r: 120, fall: true }]).slice(0, Math.max(2, v.sp.filter(s => !['mirrors', 'mirrorsp', 'singularity', 'summon'].includes(s.k)).length)) }); });
const rosterN = () => HEROES.length + (rosterKI ? KI_ROSTER.length : 0);
function heroDef(i) { return i < HEROES.length ? HEROES[i] : KI_ROSTER[i - HEROES.length] || HEROES[0]; }
const ARENAS = [{ bg: 0, n: 'Großraumbüro' }, { bg: 1, n: 'HR-Etage & Kantine' }, { bg: 2, n: 'Serverraum' }, { bg: 4, n: 'KI-Labor' }, { bg: 3, n: 'Vorstandsetage' }, { bg: 5, n: 'Büro bei Nacht' }];
const TEAMC = { hero: '#38bdf8', enemy: '#f43f5e', v0: '#38bdf8', v1: '#f43f5e', v2: '#4ade80', v3: '#fde047', v4: '#c084fc', v5: '#fb923c', v6: '#f472b6', v7: '#e2e8f0' };
const MODE_NAME = { story: 'Story-Woche', versus: 'Versus', survival: 'Überstunden', tourney: 'Bewerbungsrunde', battle: 'Abteilung gegen KI', train: 'Training' };
const MENU = [
  { id: 'story', d: () => 'Montag bis Freitag gegen die KI · 1–4 Spieler im Koop' },
  { id: 'versus', d: () => 'Bis zu 8 Figuren · jeder gegen jeden oder 2–4 Teams · Arena wählbar' },
  { id: 'survival', d: () => 'Endlose KI-Wellen im Nachtbüro · Rekord: ' + (SAVE.get('survBest') || 0) + ' Überstunden' },
  { id: 'tourney', d: () => 'Turnier 1 gegen 1 im K.-o.-System · wer gewinnt, wird eingestellt' },
  { id: 'battle', d: () => 'Eure Abteilung gegen eine KI-Armee · wessen Reserve zuerst leer ist, verliert' },
  { id: 'train', d: () => 'F6 MP unendlich · F7 alle heilen · F8 Item-Regen · F9 Items löschen · T Test-Dummy' },
  { id: 'replay', d: () => lastRec ? 'Letzte Runde noch einmal ansehen (' + MODE_NAME[lastRec.mode] + ')' : 'Noch keine Runde aufgezeichnet' },
  { id: 'diff', d: () => '←/→ oder antippen · CRUNCH! nach dem ersten Durchspielen der Woche' },
  { id: 'ki', d: () => SAVE.get('unlocked') ? 'Die 10 großen KIs in der Figurenauswahl (alle Modi)' : 'Freischalten: die Story-Woche auf Principal oder CRUNCH! schaffen' },
];
function menuLabel(m) {
  if (m.id === 'diff') return 'Schwierigkeit: ' + DIFF.n;
  if (m.id === 'ki') return SAVE.get('unlocked') ? 'KIs spielbar: ' + (rosterKI ? 'AN' : 'AUS') : '🔒 KIs spielbar';
  if (m.id === 'replay') return 'Replay';
  return MODE_NAME[m.id];
}
const padAny = b => { for (const i in padPress) if (padPress[i][b]) return true; return false; };
function menuSide(id, dir) {
  if (id === 'diff') { const n = SAVE.get('cleared') ? 4 : 3; let i = DIFF_LIST.indexOf(DIFF); i = (i + dir + n) % n; DIFF = DIFF_LIST[i]; SAVE.set('diff', i); SFX.select(); }
  if (id === 'ki') { if (!SAVE.get('unlocked')) { SFX.block(); return; } rosterKI = !rosterKI; SAVE.set('kiOn', rosterKI); SFX.select(); }
}
function menuPick(i, src, touch) {
  const id = MENU[i].id; menuI = i;
  if (id === 'diff' || id === 'ki') { menuSide(id, 1); return; }
  if (id === 'replay') { if (lastRec) startReplay(lastRec); else SFX.block(); return; }
  mode = id; goLobby();
  if (src) join(src); else if (touch && isTouch && !players.some(p => p.src.t === 'touch')) addTouchPlayer();
}
function titleTick() {
  if (!stage || stage.kind !== 'demo') startDemo();
  quiet = true; simStep(); quiet = false; cam.shake = 0; banner = null;
  if (sceneT < 15) return;
  const up = KBP.ArrowUp || KBP.KeyW || KBP.Numpad8 || padAny(12), down = KBP.ArrowDown || KBP.KeyS || KBP.Numpad5 || padAny(13);
  const left = KBP.ArrowLeft || KBP.KeyA || KBP.Numpad4 || padAny(14), right = KBP.ArrowRight || KBP.KeyD || KBP.Numpad6 || padAny(15);
  if (up) { menuI = (menuI + MENU.length - 1) % MENU.length; SFX.select(); }
  if (down) { menuI = (menuI + 1) % MENU.length; SFX.select(); }
  if (left || right) menuSide(MENU[menuI].id, right ? 1 : -1);
  let src = null;
  SCHEMES.forEach((s, i) => { if (kPress(s.keys.a)) src = { t: 'kb', s: i }; });
  for (const i in padPress) if (padPress[i][0] || padPress[i][2] || padPress[i][9]) src = { t: 'pad', i: +i };
  if (src || KBP.Enter || KBP.Space) menuPick(menuI, src);
}

/* Lobby → Modus */
let setupV = { cpu: 3, teams: 0, arena: 0, size: 0, army: 1 }, setupRow = 0;
function startMode() {
  if (mode === 'story') return beginGame();
  if (mode === 'survival') return launch({ kind: 'survival', bg: 5 });
  scene = 'setup'; sceneT = 0; setupRow = 0;
}
function setupRows() {
  const n = players.length, arenaRow = { k: 'arena', n: 'Arena', min: 0, max: ARENAS.length - 1, fmt: v => ARENAS[v].n };
  if (mode === 'versus') return [{ k: 'cpu', n: 'CPU-Gegner', min: n < 2 ? 1 : 0, max: 8 - n, fmt: v => v + ' (gesamt ' + (n + v) + ')' }, { k: 'teams', n: 'Modus', min: 0, max: 3, fmt: v => v ? (v + 1) + ' Teams' : 'Jeder gegen jeden' }, arenaRow];
  if (mode === 'tourney') return [{ k: 'size', n: 'Bewerber', min: n > 4 ? 1 : 0, max: 1, fmt: v => v ? '8 Bewerber' : '4 Bewerber' }, arenaRow];
  if (mode === 'battle') return [{ k: 'army', n: 'Armee-Größe', min: 0, max: 2, fmt: v => 'je ' + [12, 24, 40][v] + ' Figuren' }, arenaRow];
  return [arenaRow];
}
function setupStep(dRow, dVal) {
  const rows = setupRows(); setupRow = (setupRow + dRow + rows.length) % rows.length; const r = rows[setupRow];
  if (dVal) { setupV[r.k] = setupV[r.k] + dVal; if (setupV[r.k] > r.max) setupV[r.k] = r.min; if (setupV[r.k] < r.min) setupV[r.k] = r.max; }
  if (dRow || dVal) SFX.select();
}
function setupTick() {
  const rows = setupRows(); rows.forEach(r => { setupV[r.k] = clamp(setupV[r.k], r.min, r.max); });
  const P = k => players.some(p => p.pr[k]);
  if (P('up')) setupStep(-1, 0); if (P('down')) setupStep(1, 0); if (P('left')) setupStep(0, -1); if (P('right')) setupStep(0, 1);
  if (sceneT > 12 && (P('a') || KBP.Enter)) setupGo();
  else if (P('d') || KBP.Escape) setupBack();
}
function setupBack() { players.forEach(p => { p.ready = false; }); goLobby(); }
function setupGo() {
  const v = setupV, bg = ARENAS[v.arena].bg; SFX.go();
  if (mode === 'versus') { const cpus = []; for (let i = 0; i < v.cpu; i++) cpus.push(Math.floor(realRandom() * rosterN())); launch({ kind: 'versus', bg, cpus, teams: v.teams }); }
  else if (mode === 'battle') launch({ kind: 'battle', bg, army: [12, 24, 40][v.army] });
  else if (mode === 'train') launch({ kind: 'train', bg });
  else if (mode === 'tourney') startTourney(v.size ? 8 : 4, bg);
}

/* Arena-Stages */
function seeded(fn) { const R0 = Math.random; Math.random = srand; try { return fn(); } finally { Math.random = R0; } }
function launch(cfg, isReplay) {
  if (!isReplay) replay = null;
  if (!isReplay && cfg.kind !== 'train') recStart({ k: 'arena', cfg });
  seeded(() => buildArena(cfg)); scene = isReplay ? 'replay' : 'play'; sceneT = 0;
}
const SURV_POOL = ['chatbot', 'leadbot', 'recruiter', 'planner', 'crawler', 'filter', 'hallu', 'recommender', 'brute', 'imagegen', 'deepfake'].filter(id => VILLAINS[id]);
const NEM_IDS = Object.keys(VILLAINS).filter(k => VILLAINS[k].nemesis);
function arenaPut(pl, def, team, x, z) {
  let f;
  if (pl) { f = makeHero(pl, x, z); pl.f = f; f.team = team; }
  else { f = new Fighter(def, team, x, z); f.aiMode = 'hero'; f.cpu = true; f.ally = true; fighters.push(f); }
  f.face = x < W / 2 ? 1 : -1; return f;
}
function cpuHero(team, x, z, def) { const f = arenaPut(null, def || pick(HEROES), team, x, z); return f; }
function buildArena(cfg) {
  const A = ARENAS.find(a => a.bg === cfg.bg) || ARENAS[0], K = cfg.kind, mid = (ZMIN + ZMAX) / 2;
  stage = { S: { bg: cfg.bg, title: A.n, sub: A.n, waves: [], items: [] }, arena: true, cfg, kind: K, wave: 0, active: true, clearT: 0, goT: 0, boss: null, nem: [], len: W, overT: 0, pause: 90, aname: A.n };
  cam.x = 0; cam.shake = 0; fighters = []; projs = []; parts = []; texts = []; items = []; breakT = 0; flashT = 0; hitstopF = 0; lastHeroSpec = null; banner = null;
  players.forEach(p => { p.fuseDef = null; p.fusedTo = null; p.f = null; p.deadT = 0; p.lives = 0; });
  if (K === 'versus') {
    const list = players.map(p => ({ pl: p })).concat(cfg.cpus.map(i => ({ def: heroDef(i) }))), ffa = !cfg.teams, nT = ffa ? list.length : cfg.teams + 1;
    const cnt = {}; stage.nT = nT; stage.ffa = ffa;
    list.forEach((e, i) => { const t = i % nT, m = cnt[t] = (cnt[t] || 0) + 1;
      const x = ffa ? 90 + (W - 180) * (i / Math.max(1, list.length - 1)) : 110 + (W - 220) * (t / Math.max(1, nT - 1)), z = ffa ? mid + (i % 2 ? 50 : -50) : ZMIN + 20 + m * 45;
      const f = arenaPut(e.pl, e.def, 'v' + t, x, z); f.vsName = e.pl ? 'P' + (e.pl.i + 1) : f.def.name; });
  } else if (K === 'match') {
    cfg.ents.forEach((en, k) => { const pl = en.p != null ? players[en.p] : null; const f = arenaPut(pl, pl ? null : heroDef(en.r), 'v' + k, k ? W - 220 : 220, mid); f.vsName = pl ? 'P' + (pl.i + 1) : f.def.name; });
  } else if (K === 'battle') {
    stage.res = { hero: Math.max(0, cfg.army - players.length), enemy: cfg.army }; stage.spawned = 0;
    players.forEach((p, k) => arenaPut(p, null, 'hero', 90 + k * 30, ZMIN + 50 + k * 45));
  } else if (K === 'survival') {
    players.forEach((p, k) => { arenaPut(p, null, 'hero', 200 + k * 60, ZMIN + 50 + k * 45); p.lives = 1; });
  } else if (K === 'train') {
    players.forEach((p, k) => { arenaPut(p, null, 'hero', 200 + k * 60, ZMIN + 50 + k * 45); p.lives = 99; }); stage.infMp = false; spawnDummy();
  } else if (K === 'demo') {
    const hs = HEROES.slice().sort(() => Math.random() - 0.5).slice(0, 5);
    hs.forEach((d, i) => cpuHero('hero', 120 + (i % 2) * 70, ZMIN + 25 + i * 45, d));
    for (let i = 0; i < 4; i++) { const e = spawnEnemy(pick(SURV_POOL), 1); e.x = W - 120 - (i % 2) * 70; e.z = ZMIN + 25 + i * 55; }
    const n = spawnEnemy(pick(NEM_IDS), 1); n.x = W - 160; n.z = mid;
  }
  const IT = ['kaffee', 'tastatur', 'kuli', 'kabel', 'ente', 'monitor', 'mate'].filter(k => ITEMS[k]);
  for (let i = 0; i < (K === 'demo' ? 2 : 3); i++) { const k = pick(IT); items.push({ kind: k, x: rnd(140, W - 140), z: rnd(ZMIN + 20, ZMAX - 20), y: 0, vx: 0, vy: 0, vz: 0, uses: ITEMS[k].uses || 0 }); }
  if (K !== 'demo') setSong(K === 'survival' ? 3 : K === 'train' ? 1 : K === 'battle' ? 4 : 2);
}
function startDemo() { buildArena({ kind: 'demo', bg: pick(ARENAS).bg }); }
function spawnDummy() {
  const d = fighters.find(f => f.dummy && f.state !== 'dead'); if (d) { d.hp = d.hpCap = d.maxHp; popText(d, 'Zurückgesetzt', '#e2e8f0', 13); return; }
  const e = new Fighter(Object.assign({}, VILLAINS.chatbot, { name: 'Test-Dummy', short: 'hält still', hp: 2000 }), 'enemy', W * 0.66, (ZMIN + ZMAX) / 2); e.aiMode = 'dummy'; e.dummy = true; e.isEnemy = true; e.face = -1; fighters.push(e); popText(e, 'Bereit für Tests', '#e2e8f0', 14);
}
function trainKey(k) {
  if (!stage || stage.kind !== 'train') return;
  if (k === 'mp') { stage.infMp = !stage.infMp; banner = { pre: 'F6', txt: 'MP unendlich ' + (stage.infMp ? 'AN' : 'AUS'), sub: '', t: 60, col: 'rgba(30,64,175,.85)' }; }
  if (k === 'heal') { for (const f of fighters) if (f.state !== 'dead') { f.hp = f.hpCap = f.maxHp; f.burn = 0; f.virus = 0; f.freeze = 0; } SFX.heal(); }
  if (k === 'rain') { const IT = Object.keys(ITEMS); for (let i = 0; i < 6; i++) { const kk = pick(IT); items.push({ kind: kk, x: rnd(80, W - 80), z: rnd(ZMIN + 10, ZMAX - 10), y: rnd(250, 420), vx: 0, vy: 0, vz: 0, uses: ITEMS[kk].uses || 0 }); } }
  if (k === 'clear') { for (const f of fighters) if (f.held) { f.held = null; } items = []; }
  if (k === 'dummy') spawnDummy();
  SFX.select();
}
function reviveTick() {
  for (const pl of players) { const f = pl.f; if (!f || f.state !== 'dead' || pl.fusedTo) continue;
    const helper = players.find(q => q !== pl && q.f && q.f.state !== 'dead' && q.f.team === f.team && q.cur.a && Math.abs(q.f.x - f.x) < 48 && Math.abs(q.f.z - f.z) < 26);
    if (helper) { f.revT = (f.revT || 0) + 1; if (f.revT >= 180) { f.revT = 0; f.hp = f.hpCap = f.maxHp * 0.25; f.setState('rise'); f.invuln = 90; pl.deadT = 0; f.deadT = 0; popText(f, 'Wiederbelebt!', '#4ade80', 18); ring(f.x, f.z, 60, '#4ade80'); SFX.heal(); } }
    else if (f.revT) f.revT = Math.max(0, f.revT - 2); }
}
function arenaRespawn(useRes) {
  for (const pl of players) { const f = pl.f; if (!f || f.state !== 'dead' || pl.fusedTo) continue;
    pl.deadT++; if (pl.deadT <= 160) continue;
    if (useRes) { if (stage.res.hero <= 0) continue; stage.res.hero--; } else { if (pl.lives <= 0) continue; pl.lives--; }
    pl.deadT = 0; const i = fighters.indexOf(f); if (i >= 0) fighters.splice(i, 1);
    const nf = makeHero(pl, useRes ? 90 : rnd(120, W - 120), (ZMIN + ZMAX) / 2); nf.team = f.team; nf.y = 320; nf.setState('jump'); nf.invuln = 150; nf.mp = nf.maxMp; pl.f = nf; }
}
function survWave() {
  stage.wave++; const n = stage.wave, pool = SURV_POOL.slice(0, Math.min(SURV_POOL.length, 2 + n)), cnt = Math.min(9, 1 + Math.ceil(n * 0.7) + players.length);
  for (let i = 0; i < cnt; i++) { const e = spawnEnemy(pick(pool), i % 2 ? -1 : 1); e.maxHp = e.hp = e.hpCap = Math.round(e.maxHp * (1 + 0.05 * n)); }
  if (n % 5 === 0) { const id = n % 10 === 0 ? pick(['orakel', 'people', 'cengine', 'buzz']) : pick(NEM_IDS), b = spawnEnemy(id, 1); stage.boss = b; banner = { pre: n % 10 === 0 ? 'BOSS' : 'ERZFEIND', txt: b.def.name, sub: 'Überstunde ' + n, t: 120 }; }
  else banner = { pre: 'ÜBERSTUNDE', txt: String(n), sub: cnt + ' KIs wollen eure Jobs', t: 80, col: 'rgba(30,64,175,.85)' };
}
const BATTLE_KI = SURV_POOL;
function updArena() {
  const K = stage.kind, alive = f => f.state !== 'dead' && !f.gone;
  stage.t = (stage.t || 0) + 1;
  if (K === 'train') {
    if (KBP.F6) trainKey('mp'); if (KBP.F7) trainKey('heal'); if (KBP.F8) trainKey('rain'); if (KBP.F9) trainKey('clear'); if (KBP.KeyT) trainKey('dummy');
    if (stage.infMp) for (const pl of players) if (pl.f) pl.f.mp = pl.f.maxMp;
    for (const f of fighters) if (f.dummy && alive(f) && frame - f.lastHit > 120 && f.hp < f.maxHp) { f.hp = Math.min(f.maxHp, f.hp + 12); f.hpCap = Math.max(f.hpCap, f.hp); }
    reviveTick(); arenaRespawn(false); return;
  }
  if (K === 'survival') {
    const left = fighters.some(f => f.team === 'enemy' && alive(f));
    if (!left) { if (stage.pause > 0) { if (--stage.pause === 0) survWave(); }
      else { stage.pause = 150; stage.boss = null; for (const pl of players) { const f = pl.f; if (f && alive(f)) { f.hpCap = Math.min(f.maxHp, f.hpCap + f.maxHp * 0.15); f.hp = Math.min(f.hpCap, f.hp + f.maxHp * 0.15); popText(f, 'Kaffeepause +15 %', '#4ade80', 14); } }
        for (let i = 0; i < 2; i++) dropItem(pick(['kaffee', 'mate', 'pizza', 'tastatur', 'kabel', 'ente']), rnd(150, W - 150), rnd(ZMIN + 20, ZMAX - 20)); SFX.go(); } }
    reviveTick(); arenaRespawn(false);
    if (!players.some(pl => pl.f && alive(pl.f)) && !players.some(pl => pl.lives > 0 && pl.f)) { if (++stage.overT > 110) endArena(); }
    return;
  }
  if (K === 'battle') {
    const onH = fighters.filter(f => f.team === 'hero' && !f.pl && alive(f)).length, onE = fighters.filter(f => f.team === 'enemy' && alive(f)).length;
    if (stage.t % 35 === 0) {
      if (onH < 5 && stage.res.hero > 0) { stage.res.hero--; const f = cpuHero('hero', 30, rnd(ZMIN + 20, ZMAX - 20)); f.face = 1; }
      if (onE < 6 && stage.res.enemy > 0) { stage.res.enemy--; stage.spawned++; spawnEnemy(stage.spawned % 9 === 0 ? pick(NEM_IDS) : pick(BATTLE_KI), 1); }
    }
    reviveTick(); arenaRespawn(true);
    const heroUp = fighters.some(f => f.team === 'hero' && alive(f)) || stage.res.hero > 0 || players.some(pl => pl.f && pl.deadT < 160 && pl.f.state === 'dead' && stage.res.hero > 0);
    if (!stage.clearT) { if (stage.res.enemy <= 0 && onE === 0) { stage.clearT = 1; stage.winner = 'hero'; } else if (!heroUp) { stage.clearT = 1; stage.winner = 'enemy'; } }
    if (stage.clearT && ++stage.clearT > 120) endArena();
    return;
  }
  // versus, match, demo: das letzte Team gewinnt
  const teams = new Set(fighters.filter(f => alive(f) && f.team !== 'neutral' && !f.forkOf && f.ttl == null && !f.captive).map(f => f.convT > 0 && f.origTeam ? f.origTeam : f.team));
  if (!stage.clearT && teams.size <= 1 && stage.t > 30) { stage.clearT = 1; stage.winner = [...teams][0] || null; if (K !== 'demo') { banner = { pre: 'K.O.', txt: winnerName(), sub: '', t: 110, col: 'rgba(161,98,7,.85)' }; SFX.go(); } }
  if (stage.clearT && ++stage.clearT > (K === 'demo' ? 90 : 130)) endArena();
}
function winnerName() {
  const w = stage.winner; if (!w) return 'Unentschieden';
  const fs = fighters.filter(f => f.team === w && !f.forkOf && f.ttl == null);
  if (stage.kind === 'versus' && !stage.ffa) return 'Team ' + (+w.slice(1) + 1) + ' gewinnt';
  return (fs[0] ? (fs[0].pl ? 'P' + (fs[0].pl.i + 1) + ' ' + fs[0].def.name : fs[0].def.name) : '?') + ' gewinnt';
}
let result = null;
function showResult(title, sub, lines, again) { result = { title, sub, lines, again }; scene = 'result'; sceneT = 0; setSong(0); }
function endArena() {
  if (replay) { replay.end = true; return; }
  const K = stage.kind, cfg = stage.cfg;
  if (K === 'demo') { startDemo(); return; }
  if (K === 'match') { tourDone(stage.winner === 'v1' ? 1 : stage.winner === 'v0' ? 0 : (realRandom() < 0.5 ? 0 : 1)); return; }
  if (K === 'versus') { const w = stage.winner, fs = fighters.filter(f => f.team === w && !f.forkOf && f.ttl == null);
    showResult(w ? 'SIEG!' : 'UNENTSCHIEDEN', winnerName(), w ? fs.slice(0, 6).map(f => (f.pl ? 'P' + (f.pl.i + 1) + ' · ' : 'CPU · ') + f.def.name + (f.state === 'dead' ? ' (K.O.)' : ' · ' + Math.max(0, Math.round(f.hp)) + ' HP')) : ['Alle gleichzeitig K.O.', 'Das Meeting wird vertagt.'], () => launch(Object.assign({}, cfg))); return; }
  if (K === 'battle') { const win = stage.winner === 'hero';
    showResult(win ? 'ABTEILUNG GERETTET!' : 'ABTEILUNG AUFGELÖST', win ? 'Die KI-Armee ist vom Netz' : 'Die KI hat übernommen', [win ? 'Reserve übrig: ' + stage.res.hero : 'KI-Reserve übrig: ' + stage.res.enemy, 'Armee-Größe: je ' + cfg.army], () => launch(Object.assign({}, cfg))); return; }
  if (K === 'survival') { const n = Math.max(0, stage.wave - 1), best = SAVE.get('survBest') || 0, rec2 = n > best; if (rec2) SAVE.set('survBest', n);
    showResult('FEIERABEND?', n + ' Überstunden überlebt', [rec2 ? 'NEUER REKORD!' : 'Rekord: ' + best + ' Überstunden', 'Der Rekord wird auf diesem Gerät gespeichert.'], () => launch({ kind: 'survival', bg: 5 })); return; }
}

/* Bewerbungsrunde (Turnier) */
let tour = null;
function startTourney(size, bg) {
  const ents = players.map((p, i) => ({ p: i, name: 'P' + (i + 1) + ' ' + heroDef(p.hero).name, def: heroDef(p.hero) }));
  const free = []; for (let i = 0; i < rosterN(); i++) if (!players.some(p => p.hero === i)) free.push(i);
  free.sort(() => realRandom() - 0.5);
  while (ents.length < size) { const r = free.length ? free.pop() : Math.floor(realRandom() * rosterN()); ents.push({ r, name: heroDef(r).name, def: heroDef(r) }); }
  ents.sort(() => realRandom() - 0.5);
  tour = { bg, rounds: [ents], rI: 0, mI: 0, champ: null }; scene = 'bracket'; sceneT = 0; setSong(0);
}
const tourPair = () => { const R = tour.rounds[tour.rI]; return [R[2 * tour.mI], R[2 * tour.mI + 1]]; };
function tourNext() { if (tour.champ) { toTitle(); return; } const [a, b] = tourPair(); launch({ kind: 'match', bg: tour.bg, ents: [a, b].map(e => e.p != null ? { p: e.p } : { r: e.r }), round: tour.rI }); }
function tourSim() { const [a, b] = tourPair(); if (a.p != null || b.p != null || tour.champ) return; const sa = a.def.hp * (a.def.pow || 1), sb = b.def.hp * (b.def.pow || 1); tourDone(realRandom() < sa / (sa + sb) ? 0 : 1); }
function tourDone(slot) {
  const R = tour.rounds[tour.rI], w = R[2 * tour.mI + slot]; (tour.rounds[tour.rI + 1] = tour.rounds[tour.rI + 1] || [])[tour.mI] = w; tour.mI++;
  if (tour.mI * 2 >= R.length) { tour.rI++; tour.mI = 0; if (tour.rounds[tour.rI].length === 1) tour.champ = w; }
  scene = 'bracket'; sceneT = 0; setSong(0); if (tour.champ) SFX.go();
}
function bracketTick() {
  const P = k => players.some(p => p.pr[k]);
  if (sceneT > 20 && (P('a') || KBP.Enter)) tourNext();
  else if (sceneT > 20 && P('d')) { if (tour.champ) toTitle(); else tourSim(); }
  else if (KBP.Escape) toTitle();
}
const roundName = (r, n) => n === 2 ? 'Finale: Vorstandsgespräch' : n === 4 ? 'Halbfinale: Fachgespräch' : 'Erste Runde: Telefoninterview';

/* Replay: feste Saat, Eingaben pro Frame */
let rec = null, lastRec = null, replay = null;
const BITK = ['up', 'down', 'left', 'right', 'a', 'j', 'd', 's', 'start'];
function pack(p) { let m = 0; const c = p.cur || {}, q = p.prev || {}; BITK.forEach((k, i) => { if (c[k]) m |= 1 << i; if (q[k]) m |= 1 << (i + 10); }); if (p.runHint) m |= 1 << 20; return m; }
function unpack(p, m) { const c = {}, q = {}; BITK.forEach((k, i) => { c[k] = !!(m & (1 << i)); q[k] = !!(m & (1 << (i + 10))); }); p.prev = q; p.cur = c; p.pr = {}; for (const k in c) p.pr[k] = !!(c[k] && !q[k]); p.runHint = !!(m & (1 << 20)); }
function recStart(start) {
  const seed = (realRandom() * 4294967296) >>> 0; rngS = seed;
  players.forEach(p => { p.buf = []; p.cmd = []; p.lastTap = {}; p.running = false; p.hsBuf = null; });
  rec = { seed, start, mode, frame0: frame, diff: DIFF_LIST.indexOf(DIFF), roster: rosterKI, pls: players.map(p => ({ hero: p.hero, lives: p.lives, score: p.score, src: p.src.was || p.src.t })), fusion: fusion.map(u => [players.indexOf(u.a), players.indexOf(u.b)]), frames: [], joins: [] };
}
function recEnd() { if (rec && rec.frames.length > 30) lastRec = rec; rec = null; }
function startReplay(r) {
  const saved = { DIFF, rosterKI, mode };
  while (players.length) leave(players[0]);
  r.pls.forEach(p => { const pl = join({ t: 'rep', was: p.src }); pl.hero = p.hero; pl.lives = p.lives; pl.score = p.score; pl.ready = true; });
  fusion = r.fusion.filter(([a, b]) => a >= 0 && b >= 0).map(([a, b]) => ({ a: players[a], b: players[b] }));
  DIFF = DIFF_LIST[r.diff] || DIFF; rosterKI = r.roster; mode = r.mode;
  replay = { r, k: 0, saved, end: false, tail: 0 };
  frame = r.frame0; rngS = r.seed; players.forEach(p => { p.buf = []; p.cmd = []; p.lastTap = {}; p.running = false; p.hsBuf = null; });
  seeded(() => { if (r.start.k === 'stage') startStage(r.start.i); else buildArena(r.start.cfg); });
  scene = 'replay'; sceneT = 0;
}
function replayTick() {
  const R = replay;
  if (sceneT > 10 && anyPressed()) { endReplay(); return; }
  if (R.end || R.k >= R.r.frames.length) { if (++R.tail > 100) endReplay(); return; }
  const fr = R.r.frames[R.k]; players.forEach((p, i) => { if (fr[i] != null) unpack(p, fr[i]); });
  for (const j of R.r.joins) if (j.at === R.k) { const pl = join({ t: 'rep', was: j.src }); if (pl) { pl.hero = j.hero; unpack(pl, j.m); dropIn(pl); } }
  R.k++; simStep(); if (scene !== 'replay') { scene = 'replay'; R.end = true; }
}
function endReplay() { const s = replay.saved; replay = null; toTitle(); DIFF = s.DIFF; rosterKI = s.rosterKI; mode = s.mode; }

/* gemeinsamer Simulationsschritt */
function simStep() {
  if (hitstopF > 0) { hitstopF--; for (const pl of players) for (const k in pl.pr) if (pl.pr[k]) (pl.hsBuf = pl.hsBuf || {})[k] = true; return; }
  for (const pl of players) { const f = pl.f; if (f) f.update(f.state !== 'dead' ? intentFor(pl) : null); }
  const bpSkip = o => breakT > 0 && o.team !== breakTeam && frame % 3 !== 0; if (breakT > 0) breakT--;
  for (const e of fighters) if (!e.pl && !bpSkip(e)) e.update(e.state !== 'dead' ? aiIntent(e) : null);
  separate();
  projs.forEach(p => { if (!bpSkip(p)) updProj(p); }); projClash(); items.forEach(updItem);
  fighters = fighters.filter(f => !f.gone); projs = projs.filter(p => !p.dead); items = items.filter(i => !i.dead);
  if (stage.arena) updArena(); else updStage();
}

/* Zeichnen der Modus-Szenen */
function arenaHud() {
  const K = stage.kind;
  if (K === 'versus') return 'Versus · ' + (stage.ffa ? 'Jeder gegen jeden' : stage.nT + ' Teams') + ' · ' + stage.aname + ' · ' + fighters.filter(f => f.state !== 'dead' && !f.forkOf && f.ttl == null && f.team !== 'neutral').length + ' Figuren stehen';
  if (K === 'match') { const n = tour ? tour.rounds[tour.rI].length : 2; return 'Bewerbungsrunde · ' + roundName(0, n); }
  if (K === 'battle') return 'Abteilung: ' + stage.res.hero + ' in Reserve  ·  KI-Armee: ' + stage.res.enemy + ' in Reserve';
  if (K === 'survival') return 'Überstunde ' + stage.wave + ' · Rekord ' + (SAVE.get('survBest') || 0);
  if (K === 'train') return 'Training · F6 MP ∞ ' + (stage.infMp ? 'AN' : 'aus') + ' · F7 heilen · F8 Item-Regen · F9 Items weg · T Dummy';
  return '';
}
function drawTitle() {
  lo(() => { if (stage && stage.kind === 'demo') drawWorld(); else drawBG(cx, 0, frame * 0.6, frame); });
  const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(12,10,20,.82)'); g.addColorStop(0.5, 'rgba(12,10,20,.5)'); g.addColorStop(1, 'rgba(12,10,20,.82)'); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
  cx.save(); cx.translate(W / 2, 92); cx.rotate(-0.04); const sc = 1 + Math.sin(frame * 0.05) * 0.015; cx.scale(sc, sc);
  T('AI-WARS', 5, 5, 104, '#ff4655', 'center', undefined, 9); T('AI-WARS', 0, 0, 104, '#fde047', 'center', undefined, 9); cx.restore();
  T('MENSCHEN GEGEN MASCHINEN', W / 2, 136, 24, '#fff', 'center');
  MENU.forEach((m, i) => { const y = 176 + i * 34, on = i === menuI, dis = (m.id === 'replay' && !lastRec) || (m.id === 'ki' && !SAVE.get('unlocked'));
    cx.fillStyle = on ? 'rgba(253,224,71,.95)' : 'rgba(20,18,32,.78)'; rr(cx, W / 2 - 170, y - 24, 340, 30, 8); cx.fill(); cx.strokeStyle = on ? '#fff' : 'rgba(255,255,255,.25)'; cx.lineWidth = 2; cx.stroke();
    T(menuLabel(m), W / 2, y, 22, on ? '#1a1626' : dis ? 'rgba(255,255,255,.4)' : '#fff', 'center', undefined, on ? 0 : 3);
    if (on && (m.id === 'diff' || m.id === 'ki')) { T('◀', W / 2 - 150, y, 20, '#1a1626', 'center', undefined, 0); T('▶', W / 2 + 150, y, 20, '#1a1626', 'center', undefined, 0); } });
  R(MENU[menuI].d(), W / 2, 494, 14, '#22d3ee', 'center', '700');
  R(isTouch ? 'Modus antippen' : '↑/↓ wählen · Enter oder Angriff (F/J · , · Num 0 · Gamepad A): los · Esc im Spiel: Pause mit allen Tasten · M Musik', W / 2, 516, 12, 'rgba(255,255,255,.75)', 'center', '600');
  R('Hintergrund: Demo mit zehn KI-gesteuerten Figuren', W / 2, 533, 10, 'rgba(255,255,255,.45)', 'center', '600');
}
function setupGeom(i) { return { y: 170 + i * 74 }; }
function drawSetup() {
  const rows = setupRows(); lo(() => { drawBG(cx, ARENAS[clamp(setupV.arena, 0, ARENAS.length - 1)].bg, frame * 0.3, frame); dim(0.72); });
  T(MODE_NAME[mode].toUpperCase(), W / 2, 74, 52, '#fde047', 'center'); R(players.length + ' Spieler · ' + players.map(p => heroDef(p.hero).name).join(', '), W / 2, 104, 15, '#fff', 'center', '700');
  rows.forEach((r, i) => { const y = setupGeom(i).y, on = i === setupRow; cx.fillStyle = on ? 'rgba(253,224,71,.16)' : 'rgba(20,18,32,.85)'; rr(cx, 200, y - 30, 560, 52, 10); cx.fill(); cx.strokeStyle = on ? '#fde047' : 'rgba(255,255,255,.25)'; cx.lineWidth = on ? 3 : 2; cx.stroke();
    R(r.n, 226, y + 3, 17, '#cbd5e1', 'left', '700'); T('◀', 470, y + 4, 26, on ? '#fde047' : '#fff', 'center'); T('▶', 730, y + 4, 26, on ? '#fde047' : '#fff', 'center'); T(String(r.fmt(clamp(setupV[r.k], r.min, r.max))), 600, y + 4, 24, '#fff', 'center'); });
  cx.fillStyle = '#16a34a'; rr(cx, W / 2 - 100, 430, 200, 50, 10); cx.fill(); T('LOS!', W / 2, 466, 32, '#fff', 'center');
  cx.fillStyle = 'rgba(20,18,32,.85)'; rr(cx, 30, 470, 140, 44, 10); cx.fill(); R('◀ Zurück', 100, 498, 15, '#fff', 'center', '700');
  R('↑/↓ Zeile · ←/→ ändern · Angriff: los · Block: zurück zur Auswahl', W / 2, 512, 13, '#22d3ee', 'center', '700');
}
function drawBracket() {
  lo(() => { drawBG(cx, tour.bg, frame * 0.3, frame); dim(0.8); });
  T('BEWERBUNGSRUNDE', W / 2, 56, 46, '#fde047', 'center');
  const R0 = tour.rounds[0].length, cols = Math.log2(R0) + 1, colW = (W - 200) / (cols - 1);
  for (let r = 0; r < cols; r++) {
    const n = R0 >> r, list = tour.rounds[r] || [];
    if (r < cols - 1) R(roundName(r, n).split(':')[0], 100 + r * colW, 92, 13, '#cbd5e1', 'center', '700'); else R('Eingestellt', 100 + r * colW, 92, 13, '#fde047', 'center', '700');
    for (let i = 0; i < n; i++) {
      const x = 100 + r * colW, y = 112 + (i + 0.5) * (330 / n), e = list[i], cur = !tour.champ && r === tour.rI && Math.floor(i / 2) === tour.mI;
      if (r > 0) { const yA = 112 + (2 * i + 0.5) * (330 / (n * 2)), yB = 112 + (2 * i + 1.5) * (330 / (n * 2)), px = x - colW + 80; cx.strokeStyle = 'rgba(255,255,255,.35)'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(px, yA); cx.lineTo(px + 14, yA); cx.lineTo(px + 14, yB); cx.lineTo(px, yB); cx.moveTo(px + 14, y); cx.lineTo(x - 80, y); cx.stroke(); }
      cx.fillStyle = cur ? 'rgba(253,224,71,.2)' : 'rgba(20,18,32,.9)'; rr(cx, x - 80, y - 15, 160, 30, 7); cx.fill(); cx.strokeStyle = cur ? '#fde047' : e && e.p != null ? PCOL[e.p] : 'rgba(255,255,255,.3)'; cx.lineWidth = 2; cx.stroke();
      if (e) { cx.save(); cx.beginPath(); cx.rect(x - 78, y - 14, 30, 28); cx.clip(); drawPortrait(cx, e.def, x - 63, y + 4, 0.9); cx.restore(); R(e.name, x - 44, y + 5, 12, '#fff', 'left', '700'); }
      else R('?', x, y + 5, 13, 'rgba(255,255,255,.4)', 'center', '700');
    }
  }
  if (tour.champ) { const c = tour.champ; T('EINGESTELLT: ' + c.name.toUpperCase() + '!', W / 2, 478, 34, '#fde047', 'center'); R('Unbefristet, mit Homeoffice. Angriff oder Block: zum Titel', W / 2, 502, 14, '#fff', 'center', '700'); }
  else { const [a, b] = tourPair(), cpuOnly = a.p == null && b.p == null; T(a.name + '  gegen  ' + b.name, W / 2, 478, 26, '#fff', 'center'); R('Angriff: Gespräch starten' + (cpuOnly ? ' (zuschauen) · Block: Ergebnis simulieren' : ''), W / 2, 504, 14, '#22d3ee', 'center', '700'); }
}
function drawResult() {
  lo(() => { if (stage) drawWorld(); else drawBG(cx, 0, frame * 0.3, frame); dim(0.6); });
  wrapCard(result.lines, result.title, result.sub, result.again ? 'Angriff: nochmal · Block: zum Titel' : 'Angriff: zum Titel');
}

/* ---------- Boss-Taste: Fake-git-Terminal ---------- */
let bossOn = false, bossTimer = null, bossLines = [];
const bossEl = document.getElementById('boss'), bossTxt = document.getElementById('bossTxt');
bossEl.addEventListener('pointerdown', e => { e.preventDefault(); toggleBoss(); });
const hex = n => Array.from({ length: n }, () => '0123456789abcdef'[Math.floor(realRandom() * 16)]).join('');
const FILES = ['src/payment/retry.ts', 'src/payment/gateway.ts', 'src/api/customers.controller.ts', 'src/db/migrations/0042_add_idempotency_key.sql', 'src/utils/backoff.ts', 'test/payment/retry.test.ts', 'config/feature-flags.yaml', 'src/queue/consumer.ts', 'README.md', 'package-lock.json'];
const MSGS = ['fix(api): handle null customer id in retry handler', 'feat(payment): add idempotency keys to charge requests', 'refactor(queue): extract backoff strategy', 'test: cover gateway timeout edge cases', 'chore(deps): bump axios from 1.7.2 to 1.7.9', 'fix(db): add missing index on invoices.customer_id', 'docs: update runbook for payment incidents', 'perf(api): cache customer lookups for 60s', 'fix: race condition in webhook consumer', 'ci: run integration tests in parallel'];
const AUTH = ['mkrause', 'jlehmann', 'svogel', 'abraun', 'tschmidt'];
const BR = 'feature/PROJ-' + (1000 + Math.floor(realRandom() * 8999)) + '-payment-retry';
const P = '<span class="g">dev@buildbox</span>:<span class="b">~/work/payment-service</span><span class="m"> (' + BR + ')</span>$ ';
function bossScript() {
  const L = [], br = BR, obj = 400 + Math.floor(realRandom() * 2000);
  L.push([P + 'git fetch --all --prune', 700], ['Fetching origin', 300]);
  for (const s of ['Enumerating', 'Counting', 'Compressing']) L.push([`remote: ${s} objects: 100% (${obj}/${obj}), done.`, 160]);
  L.push([`Receiving objects: 100% (${obj}/${obj}), ${(obj / 310).toFixed(2)} MiB | 18.4 MiB/s, done.`, 250], [`Resolving deltas: 100% (${Math.floor(obj / 2.3)}/${Math.floor(obj / 2.3)}), done.`, 200]);
  L.push([`From github.com:acme-internal/payment-service\n   <span class="y">${hex(7)}..${hex(7)}</span>  main       -> origin/main\n * [new branch]      ${br} -> origin/${br}`, 500]);
  L.push([P + 'git rebase origin/main', 900], [`Successfully rebased and updated refs/heads/${br}.`, 400]);
  L.push([P + 'git log --oneline --graph -n 8', 800]);
  for (let i = 0; i < 8; i++) L.push([`${i < 3 ? '*' : '|'} <span class="y">${hex(7)}</span> ${i === 0 ? '<span class="c">(HEAD -> ' + br + ')</span> ' : ''}${MSGS[Math.floor(realRandom() * MSGS.length)]} <span class="d">(${AUTH[Math.floor(realRandom() * 5)]}, ${1 + i} hour${i ? 's' : ''} ago)</span>`, 60]);
  L.push([P + 'git diff --stat origin/main', 700]);
  let ins = 0, del = 0; for (let i = 0; i < 5; i++) { const a = Math.floor(realRandom() * 80), d = Math.floor(realRandom() * 40); ins += a; del += d; L.push([` ${FILES[Math.floor(realRandom() * FILES.length)].padEnd(48)} | ${String(a + d).padStart(3)} <span class="g">${'+'.repeat(Math.min(20, Math.ceil(a / 4)))}</span><span class="r">${'-'.repeat(Math.min(12, Math.ceil(d / 4)))}</span>`, 50]); }
  L.push([` 5 files changed, ${ins} insertions(+), ${del} deletions(-)`, 400]);
  L.push([P + 'npm test -- --runInBand', 900], ['', 200], ['> payment-service@3.14.2 test', 100], ['> jest --runInBand', 600]);
  const T = ['src/payment/retry.test.ts', 'src/payment/gateway.test.ts', 'src/api/customers.test.ts', 'src/queue/consumer.test.ts', 'src/utils/backoff.test.ts', 'src/db/invoices.test.ts'];
  let tests = 0; for (const t of T) { const n = 5 + Math.floor(realRandom() * 30); tests += n; L.push([` <span class="pass"> PASS </span> ${t} <span class="d">(${(realRandom() * 5 + 0.4).toFixed(2)} s)</span>`, 500 + realRandom() * 1200]); }
  L.push(['', 100], [`<b>Test Suites:</b> <span class="g">${T.length} passed</span>, ${T.length} total`, 80], [`<b>Tests:</b>       <span class="g">${tests} passed</span>, ${tests} total`, 80], [`<b>Time:</b>        ${(realRandom() * 20 + 9).toFixed(3)} s`, 80], ['Ran all test suites.', 700]);
  L.push([P + 'git status', 700], [`On branch ${br}\nYour branch and 'origin/${br}' have diverged,\nand have 3 and 1 different commits each, respectively.\n\nnothing to commit, working tree clean`, 900]);
  L.push([P + 'git push --force-with-lease', 1000]);
  L.push([`Enumerating objects: 37, done.\nCounting objects: 100% (37/37), done.\nDelta compression using up to 12 threads\nCompressing objects: 100% (19/19), done.\nWriting objects: 100% (21/21), 4.71 KiB | 4.71 MiB/s, done.\nTotal 21 (delta 14), reused 0 (delta 0), pack-reused 0\nremote: Resolving deltas: 100% (14/14), completed with 9 local objects.\nTo github.com:acme-internal/payment-service.git\n + <span class="y">${hex(7)}...${hex(7)}</span> ${br} -> ${br} (forced update)`, 2500]);
  return L;
}
function bossStep() {
  if (!bossOn) return;
  if (!bossLines.length) bossLines = bossScript();
  const [txt, wait] = bossLines.shift();
  const cur = bossTxt.querySelector('.cur'); if (cur) cur.remove();
  bossTxt.insertAdjacentHTML('beforeend', txt + '\n<span class="cur"></span>');
  while (bossTxt.childNodes.length > 1200) bossTxt.removeChild(bossTxt.firstChild);
  bossTimer = setTimeout(bossStep, wait * (0.7 + realRandom() * 0.6));
}
function toggleBoss() {
  bossOn = !bossOn; bossEl.style.display = bossOn ? 'block' : 'none';
  if (bossOn) {
    document.title = 'zsh — ~/work/payment-service';
    if (master) master.gain.value = 0;
    if (scene === 'play') scene = 'pause';
    for (const tp of tpads) { tp.stick = { id: null, dx: 0, dy: 0 }; tp.held = {}; } for (const k in KB) KB[k] = false;
    if (!bossTxt.textContent) bossTxt.innerHTML = '<span class="d">Last login: ' + new Date().toString().slice(0, 24) + ' on ttys004</span>\n';
    bossStep();
  } else { document.title = 'AI-Wars'; if (master) master.gain.value = 0.45; clearTimeout(bossTimer); }
}

/* ---------- Loop ---------- */
let acc = 0, last = performance.now();
function loop(now) {
  requestAnimationFrame(loop);
  acc += Math.min(100, now - last); last = now; let n = 0;
  while (acc >= 1000 / 60 && n < 4) { tick(); acc -= 1000 / 60; n++; }
  render();
}
resize();
(document.fonts && document.fonts.load ? Promise.all([document.fonts.load('40px Bangers'), document.fonts.load('600 14px Rubik')]).catch(() => {}) : Promise.resolve()).then(() => {});
requestAnimationFrame(loop);
window.__aiwars = { launch, startReplay, menuPick, trainKey, startTourney, tourNext, tourSim, simStep, SAVE, setupGo, get lastRec() { return lastRec; }, get replay() { return replay; }, get tour() { return tour; }, get result() { return result; }, get mode() { return mode; }, set mode(v) { mode = v; }, get rosterKI() { return rosterKI; }, set rosterKI(v) { rosterKI = v; }, heroDef, KI_ROSTER, get frame() { return frame; }, spawnEnemy, spawnWave, get stageIdx() { return stageIdx; }, set stageIdx(v) { stageIdx = v; }, get items() { return items; }, setDiff: i => { DIFF = DIFF_LIST[i]; }, tick, render, beginStage, nextAfterClear, get projs() { return projs; }, players, join, addTouchPlayer, get scene() { return scene; }, set scene(v) { scene = v; }, beginGame, get fighters() { return fighters; }, get stage() { return stage; }, cam, KB, KBP };
