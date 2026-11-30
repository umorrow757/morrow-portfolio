// S3: Little Legends racing — playable miniature of the real game.
// Top-down circuit, continuous steering, speedometer, grass slowdown,
// four racers (the fictional Willow family), two laps, finish banners.
// Nothing is saved, sent or recorded. Keys: arrows or WASD. Touch: buttons or hold a side.

const W = 640, H = 480, TRACK_W = 64, LAPS = 2;
const PTS = [[110,120],[320,70],[520,110],[560,240],[470,330],[520,410],[300,430],[120,390],[70,260]];
const CAST = [
  { name: 'You', full: 'You (Willow blue)', color: '#6366F1', you: true },
  { name: 'Juniper', full: 'Juniper Willow', color: '#2DD4BF' },
  { name: 'Theo', full: 'Theo Willow', color: '#FBBF24' },
  { name: 'Wren', full: 'Wren Willow', color: '#FB7185' }
];

// centerline geometry
const SEGS = []; let TRACK_LEN = 0;
for (let i = 0; i < PTS.length; i++) {
  const a = PTS[i], b = PTS[(i + 1) % PTS.length];
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  SEGS.push({ a, b, len, start: TRACK_LEN });
  TRACK_LEN += len;
}
function pointAt(d, lat) {
  d = ((d % TRACK_LEN) + TRACK_LEN) % TRACK_LEN;
  let sg = SEGS[SEGS.length - 1];
  for (const s of SEGS) { if (d >= s.start && d <= s.start + s.len) { sg = s; break; } }
  const t = sg.len ? (d - sg.start) / sg.len : 0;
  const x = sg.a[0] + (sg.b[0] - sg.a[0]) * t, y = sg.a[1] + (sg.b[1] - sg.a[1]) * t;
  const ang = Math.atan2(sg.b[1] - sg.a[1], sg.b[0] - sg.a[0]);
  return { x: x + Math.cos(ang + Math.PI / 2) * lat, y: y + Math.sin(ang + Math.PI / 2) * lat, ang };
}

let host = null, cv = null, ctx = null, raf = 0, last = 0, s = null, ui = {}, keys = {};
let onVis = null, onKeyD = null, onKeyU = null;

function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const k in props || {}) {
    if (k === 'text') e.textContent = props[k];
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), props[k]);
    else e.setAttribute(k, props[k]);
  }
  kids.forEach((c) => c && e.append(c));
  return e;
}
function say(t) { if (ui.status) ui.status.textContent = t; }
function ord(n) { return ['1st', '2nd', '3rd', '4th'][n - 1] || n + 'th'; }

function freshCar(c, i) {
  return { cast: c, d: -i * 40, lat: (i - 1.5) * 16, speed: 0, pace: 0.84 + (i - 1) * 0.035 + Math.random() * 0.02, wander: Math.random() * 6.28, fin: 0 };
}
function fresh() {
  return { run: false, over: false, paused: false, count: 0, t: 0, cars: CAST.map(freshCar), steer: 0, gas: false, brake: false, off: false, shown: '' };
}
function player() { return s.cars[0]; }
function lapOf(car) { return Math.floor(Math.max(0, car.d) / TRACK_LEN) + 1; }
function standings() {
  return [...s.cars].sort((a, b) => (b.fin || 0) - (a.fin || 0) || b.d - a.d);
}
function placeOf(car) { return standings().indexOf(car) + 1; }

function drawCar(x, y, ang, color, label) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.roundRect(-15, -8, 30, 16, 5); ctx.fill();
  ctx.fillStyle = 'rgba(10,15,30,.85)';
  ctx.beginPath(); ctx.roundRect(-4, -6, 11, 12, 3); ctx.fill();
  ctx.fillStyle = '#0B1120';
  [[-10, -10], [8, -10], [-10, 7], [8, 7]].forEach(([wx, wy]) => ctx.fillRect(wx, wy, 6, 3.4));
  ctx.restore();
  ctx.fillStyle = '#fff'; ctx.font = '700 9px system-ui'; ctx.textAlign = 'center';
  ctx.fillText(label, x, y - 14);
}

function draw() {
  if (!ctx) return;
  // grass
  ctx.fillStyle = '#0d2818'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,.03)';
  for (let i = 0; i < 40; i++) ctx.fillRect((i * 173) % W, (i * 269) % H, 22, 3);
  // track: wide stroke along the loop
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.beginPath();
  PTS.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  ctx.strokeStyle = '#e8ecf8'; ctx.lineWidth = TRACK_W + 10; ctx.stroke();
  ctx.strokeStyle = '#232c47'; ctx.lineWidth = TRACK_W; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; ctx.setLineDash([14, 18]); ctx.stroke(); ctx.setLineDash([]);
  // start/finish line at point 0
  const p0 = pointAt(0, 0);
  ctx.save(); ctx.translate(p0.x, p0.y); ctx.rotate(p0.ang + Math.PI / 2);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) { ctx.fillStyle = (r + c) % 2 ? '#0B1120' : '#F1F5F9'; ctx.fillRect(-TRACK_W / 2 + c * (TRACK_W / 8), -6 + r * 3, TRACK_W / 8, 3); }
  ctx.restore();
  // cars
  for (const car of s.cars) {
    const p = pointAt(car.d, car.lat);
    drawCar(p.x, p.y, p.ang + (car === player() ? s.steer * 0.22 : 0), car.cast.color, car.cast.you ? 'YOU' : car.cast.name.toUpperCase());
  }
  if (s.count > 0) {
    ctx.fillStyle = 'rgba(4,8,18,.45)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff'; ctx.font = '800 92px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(String(Math.ceil(s.count)), W / 2, H / 2 + 32);
  }
}

function hud() {
  const p = player();
  const mph = Math.round(p.speed * 0.42);
  const lap = Math.min(LAPS, lapOf(p));
  const key = mph + '|' + lap + '|' + placeOf(p) + '|' + s.cars.map(c => (c.fin ? 'F' : '')).join('');
  if (key === s.shown) return; s.shown = key;
  ui.speed.textContent = mph + ' mph';
  ui.lap.textContent = 'Lap ' + lap + ' of ' + LAPS;
  ui.place.textContent = ord(placeOf(p)) + ' of 4';
  ui.board.innerHTML = standings().map((c, i) =>
    '<span style="border-left:6px solid ' + c.cast.color + '">' + (i + 1) + '. ' + c.cast.full + (c.fin ? ' — finished' : '') + '</span>').join('');
}

function finish() {
  s.run = false; s.over = true;
  const rows = standings().map((c, i) => (i + 1) + '. ' + c.cast.full + (c.fin ? ' — ' + c.fin.toFixed(1) + 's' : ' — still racing'));
  ui.banner.innerHTML = '<b>Finish!</b><br>' + rows.join('<br>');
  ui.banner.hidden = false;
  say('Finish. You placed ' + ord(placeOf(player())) + ' of 4. ' + rows.join('. ') + '.');
  ui.go.textContent = 'Race again';
}

function step(dt) {
  s.t += dt;
  if (s.count > 0) { s.count -= dt; if (s.count <= 0) say('Go! Steer with the arrows or A and D. Up is faster, Down brakes.'); draw(); return; }
  const p = player();
  // player physics: generous auto-throttle; Gas is a boost, grass is the tax
  let target = 186;
  if (keys.gas || s.gas) target = 226;
  if (keys.brake || s.brake) target = 40;
  if (s.off) target = Math.min(target, 74);
  p.speed += Math.max(-280 * dt, Math.min(170 * dt, target - p.speed));
  p.lat += s.steer * 150 * dt * (p.speed > 4 ? 1 : 0);
  p.lat = Math.max(-52, Math.min(52, p.lat));
  s.off = Math.abs(p.lat) > TRACK_W / 2 - 6;
  p.d += p.speed * dt;
  // AI
  for (let i = 1; i < s.cars.length; i++) {
    const c = s.cars[i];
    c.wander += dt * 0.7;
    const want = Math.sin(c.wander) * 14;
    c.lat += (want - c.lat) * Math.min(1, dt * 2);
    const offAi = Math.abs(c.lat) > TRACK_W / 2 - 6;
    const gap = c.d - p.d;
    const rubber = gap > 240 ? 0.93 : gap < -240 ? 1.07 : 1.0;
    const sp = 208 * c.pace * rubber * (offAi ? 0.4 : 1);
    c.speed += Math.max(-200 * dt, Math.min(120 * dt, sp - c.speed));
    c.d += c.speed * dt;
  }
  for (const c of s.cars) if (!c.fin && c.d >= TRACK_LEN * LAPS) c.fin = s.t;
  hud();
  if (p.fin) { draw(); finish(); return; }
  draw();
}

function loop(ts) {
  if (!s || !s.run) return;
  const dt = Math.min(0.05, (ts - last) / 1000 || 0);
  last = ts;
  step(dt);
  if (s.run) raf = requestAnimationFrame(loop);
}

function start() {
  if (s.run) return;
  if (s.paused && !s.over) {
    s.paused = false; s.run = true;
    ui.go.textContent = 'Racing';
    say('Racing again.');
    last = performance.now();
    raf = requestAnimationFrame(loop);
    return;
  }
  s = fresh();
  s.run = true; s.count = 3;
  ui.banner.hidden = true;
  ui.go.textContent = 'Racing';
  say('Three, two, one. Get ready.');
  last = performance.now();
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(loop);
}
function pause() {
  if (!s || !s.run) return;
  s.run = false; s.paused = true; cancelAnimationFrame(raf);
  ui.go.textContent = 'Resume';
  say('Paused. Press Resume to keep racing.');
}

export function mount(el) {
  unmount();
  host = el; host.textContent = '';
  s = fresh();
  cv = h('canvas', { role: 'img', 'aria-label': 'Top-down race circuit. Four cars race two laps: you in the blue car, and Juniper, Theo and Wren Willow.' });
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = W * dpr; cv.height = H * dpr;
  ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  ui.speed = h('span', { text: '0 mph' });
  ui.lap = h('span', { text: 'Lap 1 of ' + LAPS });
  ui.place = h('span', { text: '4th of 4' });
  ui.board = h('div', { class: 'race-board' });
  ui.go = h('button', { type: 'button', class: 'ghost go', text: 'Start race', onclick: start });
  ui.status = h('p', { class: 'race-status', 'aria-live': 'polite', text: 'Two laps of the Willow circuit. Press Start race.' });
  ui.banner = h('div', { class: 'race-banner', hidden: '' });

  const hold = (fn, val) => ({
    onpointerdown: (e) => { e.preventDefault(); fn(val, true); },
    onpointerup: () => fn(val, false), onpointerleave: () => fn(val, false), onpointercancel: () => fn(val, false)
  });
  const setSteer = (v, on) => { s.steer = on ? v : (s.steer === v ? 0 : s.steer); };
  const wrap = h('div', { class: 'race' },
    h('p', { class: 'mock', text: 'SAMPLE / MOCK DATA' }),
    h('div', { class: 'race-hud' }, ui.speed, ui.lap, ui.place),
    ui.board,
    h('div', { class: 'race-frame' }, cv, ui.banner),
    h('div', { class: 'race-pad' },
      h('button', { type: 'button', class: 'ghost', 'aria-label': 'Steer left', text: '←', ...hold(setSteer, -1) }),
      h('button', { type: 'button', class: 'ghost', 'aria-label': 'Brake', text: 'Brake', ...hold((v, on) => { s.brake = on; }, 1) }),
      ui.go,
      h('button', { type: 'button', class: 'ghost', 'aria-label': 'Accelerate', text: 'Gas', ...hold((v, on) => { s.gas = on; }, 1) }),
      h('button', { type: 'button', class: 'ghost', 'aria-label': 'Steer right', text: '→', ...hold(setSteer, 1) })),
    ui.status,
    h('p', { class: 'race-help', text: 'Keys: Left/Right or A/D steer, Up/W goes faster, Down/S brakes. Grass slows you down. Touch: hold the buttons, or hold a side of the track to steer.' }));
  host.append(wrap);

  cv.addEventListener('pointerdown', (e) => {
    const r = cv.getBoundingClientRect();
    setSteer(e.clientX - r.left < r.width / 2 ? -1 : 1, true);
  });
  window.addEventListener('pointerup', () => { if (s) s.steer = 0; });

  onKeyD = (e) => {
    if (!host.contains(document.activeElement) && document.activeElement !== document.body) return;
    const k = e.key;
    if (k === 'ArrowLeft' || k === 'a' || k === 'A') { s.steer = -1; e.preventDefault(); }
    else if (k === 'ArrowRight' || k === 'd' || k === 'D') { s.steer = 1; e.preventDefault(); }
    else if (k === 'ArrowUp' || k === 'w' || k === 'W') { keys.gas = true; e.preventDefault(); }
    else if (k === 'ArrowDown' || k === 's' || k === 'S') { keys.brake = true; e.preventDefault(); }
  };
  onKeyU = (e) => {
    const k = e.key;
    if (k === 'ArrowLeft' || k === 'a' || k === 'A') { if (s.steer === -1) s.steer = 0; }
    else if (k === 'ArrowRight' || k === 'd' || k === 'D') { if (s.steer === 1) s.steer = 0; }
    else if (k === 'ArrowUp' || k === 'w' || k === 'W') keys.gas = false;
    else if (k === 'ArrowDown' || k === 's' || k === 'S') keys.brake = false;
  };
  document.addEventListener('keydown', onKeyD);
  document.addEventListener('keyup', onKeyU);
  onVis = () => { if (document.hidden) pause(); };
  document.addEventListener('visibilitychange', onVis);
  hud();
  draw();
}

export function unmount() {
  cancelAnimationFrame(raf);
  if (onVis) document.removeEventListener('visibilitychange', onVis);
  if (onKeyD) document.removeEventListener('keydown', onKeyD);
  if (onKeyU) document.removeEventListener('keyup', onKeyU);
  onVis = onKeyD = onKeyU = null; s = null; ctx = null; cv = null; ui = {}; keys = {};
}
