import { createScrollScene } from './scroll-scene.js?v=20261130-2';
// Undrae Morrow portfolio: site motion, showcase views, lazy demos.
// No network calls except the three lazy showcase modules. No storage, no cookies.

const root = document.documentElement;
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
const canVT = typeof document.startViewTransition === 'function';
const EASE = 'cubic-bezier(.2,.7,.2,1)';

const section = $('#showcase');
const frame = $('#sc-frame');
const grid = $('#sc-grid');
const bar = $('#sc-bar');
const statusEl = $('#sc-status');
const items = $$('.sc-item');
const ids = items.map((i) => i.dataset.id);
const movers = [$('#rest'), $('#foot')].filter(Boolean);

/* ---------- Transition engine ---------- */
let vt = null;        // active View Transition
let live = [];        // active fallback animations
let waiting = 0;      // swaps queued behind the running one
let chain = Promise.resolve();

// One fallback animation. If another swap is waiting, it runs in 1 ms so input is never blocked.
function anim(el, frames, ms, fill) {
  const a = el.animate(frames, { duration: waiting > 0 ? 1 : ms, easing: EASE, fill: fill || 'none' });
  live.push(a);
  a.done = a.finished.catch(() => {}).then(() => { live = live.filter((x) => x !== a); });
  return a;
}

const docTop = (el) => el.getBoundingClientRect().top + window.scrollY;

// Where the camera zooms from or to, as a percent of the showcase frame.
function originOf(el) {
  if (!el) return ['50%', '50%'];
  const f = frame.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  if (!f.width || !f.height) return ['50%', '50%'];
  const pct = (v) => Math.min(100, Math.max(0, v * 100)).toFixed(1) + '%';
  return [pct((r.left + r.width / 2 - f.left) / f.width), pct((r.top + r.height / 2 - f.top) / f.height)];
}

// Fallback for the showcase zoom when View Transitions are missing.
// Order keeps the no-overlap rule: old view leaves, neighbors move (FLIP), new view arrives.
async function flipSwap(update, o) {
  const zoomIn = o.kind === 'zoomin';
  frame.style.transformOrigin = o.origin.join(' ');
  const top0 = movers.length ? docTop(movers[0]) : 0;
  const out = anim(frame, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: zoomIn ? 'scale(1.35)' : 'scale(.8)' }], 170, 'forwards');
  await out.done;
  update();
  const d = movers.length ? docTop(movers[0]) - top0 : 0;
  if (d) {
    const slides = movers.map((m) => anim(m, [{ transform: `translateY(${-d}px)` }, { transform: 'none' }], 130));
    if (d > 0) await Promise.all(slides.map((s) => s.done)); // frame grew: neighbors clear the space first
  }
  out.cancel();
  await anim(frame, [{ opacity: 0, transform: zoomIn ? 'scale(.92)' : 'scale(1.2)' }, { opacity: 1, transform: 'none' }], 150).done;
  frame.style.transformOrigin = '';
}

async function run(update, o) {
  waiting--;
  if (reduce.matches) { update(); return; }
  const cls = 'vt-' + o.kind;
  root.classList.add(cls);
  root.style.setProperty('--zx', o.origin[0]);
  root.style.setProperty('--zy', o.origin[1]);
  try {
    if (canVT) {
      vt = document.startViewTransition(update);
      await vt.finished.catch(() => {});
      vt = null;
    } else if (o.kind === 'jump') {
      const m = $('#main');
      const out = anim(m, [{ opacity: 1 }, { opacity: 0 }], 140, 'forwards');
      await out.done;
      update();
      out.cancel();
      await anim(m, [{ opacity: 0 }, { opacity: 1 }], 200).done;
    } else {
      await flipSwap(update, o);
    }
  } finally {
    root.classList.remove(cls);
  }
}

// Public entry: animate a DOM change. Interruptible: a new swap fast-forwards the running one.
function swap(update, opts) {
  const o = { kind: (opts && opts.kind) || 'jump', origin: (opts && opts.origin) || ['50%', '50%'] };
  waiting++;
  live.forEach((a) => { try { a.finish(); } catch (_) {} });
  if (vt) { try { vt.skipTransition(); } catch (_) {} }
  chain = chain.then(() => run(update, o)).catch(() => {});
  return chain;
}

/* ---------- Showcase ---------- */
let current = null;
let lastTile = null;
const mods = {};
const mounted = {};
const DEMOS = ['s1', 's8', 's3', 's5', 's7', 's9', 's10'];

function loadDemo(id) {
  return mods[id] || (mods[id] = import(`./showcase/${id}.js`));
}

function mountDemo(id) {
  const host = $(`[data-demo="${id}"]`);
  if (!host || mounted[id]) return;
  mounted[id] = true;
  loadDemo(id).then((m) => {
    if (current !== id) { mounted[id] = false; return; }
    m.mount(host);
  }).catch(() => {
    mounted[id] = false;
    mods[id] = null;
    host.textContent = '';
    const p = document.createElement('p');
    p.className = 'demo-wait';
    p.textContent = 'The working example could not load. The video walkthrough below still works.';
    host.append(p);
  });
}

function unmountDemo(id) {
  if (mounted[id] && mods[id]) mods[id].then((m) => m.unmount && m.unmount()).catch(() => {});
  mounted[id] = false;
}

// Pure DOM state change. Called inside a transition.
function setView(id) {
  if (current && current !== id) {
    unmountDemo(current);
    $$('video', frame).forEach((v) => { try { v.pause(); } catch (_) {} });
  }
  current = id;
  grid.classList.toggle('closed', !!id);
  bar.hidden = !id;
  items.forEach((it) => it.classList.toggle('open', it.dataset.id === id));
  mountShowcaseScene(id);
  if (id) {
    const n = ids.indexOf(id) + 1;
    statusEl.textContent = `Showing ${n} of ${ids.length}: ${$('#t-' + id).textContent}`;
    mountDemo(id);
    if (frame.getBoundingClientRect().top < 0) frame.scrollIntoView();
  } else {
    statusEl.textContent = '';
  }
}


/* ---------- W1-B scroll choreography (Astra kernel, ASTRA_BUILD_W1B) ---------- */
const showcaseScenes = new Map();
function mountShowcaseScene(id) {
  showcaseScenes.forEach((sc, root) => { if (!id || root.dataset.id !== id) { try { sc.destroy(); } catch (_) {} showcaseScenes.delete(root); } });
  if (!id) return;
  const root = items.find((it) => it.dataset.id === id);
  if (!root || showcaseScenes.has(root)) return;
  const scene = createScrollScene({
    root,
    reducedMotion: () => reduce.matches,
    onProgress(_progress, frame) {
      root.style.setProperty('--scene-y', (frame.channels.y * 0.55).toFixed(1) + 'px');
      root.style.setProperty('--scene-graph-progress', String(frame.channels.graph));
    }
  });
  scene.mount();
  showcaseScenes.set(root, scene);
}

function openItem(id, fromEl) {
  if (!ids.includes(id) || id === current) return;
  const tile = $(`.tile[data-open="${id}"]`);
  if (tile) lastTile = tile;
  const origin = originOf(fromEl && frame.contains(fromEl) ? fromEl : null);
  swap(() => setView(id), { kind: 'zoomin', origin }).then(() => {
    const h = $('#t-' + id);
    if (current === id && h) h.focus({ preventScroll: true });
  });
}

function closeItem() {
  if (!current) return;
  swap(() => setView(null), { kind: 'zoomout' }).then(() => {
    if (!current && lastTile) lastTile.focus({ preventScroll: true });
  });
}

function stepItem(dir) {
  if (!current) return;
  const i = (ids.indexOf(current) + dir + ids.length) % ids.length;
  openItem(ids[i], null);
}

function initShowcase() {
  if (!frame) return;
  grid.addEventListener('click', (e) => {
    const t = e.target.closest('.tile');
    if (t) openItem(t.dataset.open, t);
  });
  $('#sc-back').addEventListener('click', closeItem);
  $('#sc-prev').addEventListener('click', () => stepItem(-1));
  $('#sc-next').addEventListener('click', () => stepItem(1));
  frame.addEventListener('keydown', (e) => { if (e.key === 'Escape' && current) closeItem(); });
  // Warm the three working examples when the showcase is near the viewport.
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => {
      if (es.some((x) => x.isIntersecting)) { DEMOS.forEach((d) => loadDemo(d).catch(() => { mods[d] = null; })); io.disconnect(); }
    }, { rootMargin: '600px 0px' });
    io.observe(section);
  }
}

/* ---------- Section jumps ---------- */
function initJumps() {
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href').slice(1);
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    const open = a.dataset.open;
    swap(() => {
      if (open && ids.includes(open)) {
        lastTile = $(`.tile[data-open="${open}"]`) || lastTile;
        setView(open);
      }
      target.scrollIntoView();
    }, { kind: 'jump' }).then(() => {
      try { history.replaceState(null, '', '#' + id); } catch (_) {}
      const focusEl = open && current === open ? $('#t-' + open) : target;
      if (focusEl) focusEl.focus({ preventScroll: true });
    });
  });
}

/* ---------- Entry reveals: play once ---------- */
function initReveals() {
  const els = $$('.reveal, .stage');
  if (!('IntersectionObserver' in window) || reduce.matches) { els.forEach((el) => el.classList.add('in')); return; }
  const io = new IntersectionObserver((es) => {
    es.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } });
    els.forEach((el) => { if (el.classList.contains('stage')) el.addEventListener('animationend', () => el.classList.add('settled'), { once: true }); });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  els.forEach((el) => io.observe(el));
}

/* ---------- Copy email: inline feedback, no toast ---------- */
function initCopy() {
  const btn = $('#copy-email');
  const out = $('#copy-status');
  if (!btn || !out) return;
  const email = 'umorrow@twomorrowshr.com';
  btn.addEventListener('click', () => {
    const ok = () => { out.textContent = 'Email copied.'; };
    const no = () => { out.textContent = 'Copy did not work. Select the address to copy it.'; };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(email).then(ok, no);
    else no();
  });
}

/* ---------- Why work with me: pick a hiring headache ---------- */
// Matching reasons move to the top and get a label. Instant: nothing animates.
function initWhyMe() {
  const pick = $('#why-pick');
  const list = $('#why-reasons');
  const st = $('#why-status');
  if (!pick || !list || !st) return;
  const cards = $$('.why-card', list);
  const pills = $$('.tog', pick);
  pick.hidden = false;
  pick.addEventListener('click', (e) => {
    const b = e.target.closest('.tog');
    if (!b) return;
    const on = b.getAttribute('aria-pressed') !== 'true';
    pills.forEach((p) => p.setAttribute('aria-pressed', String(on && p === b)));
    const key = on ? b.dataset.fit : '';
    const hits = cards.filter((c) => key && (c.dataset.fit || '').split(' ').includes(key));
    hits.concat(cards.filter((c) => !hits.includes(c))).forEach((c) => {
      const hit = hits.includes(c);
      c.classList.toggle('hit', hit);
      const t = $('.why-tag', c);
      if (t) t.hidden = !hit;
      list.append(c);
    });
    st.textContent = key ? `${hits.length} reasons answer "${b.textContent}". They're listed first.` : 'Showing every reason.';
  });
}

/* ---------- Why work with TwoMorrows HR: one panel at a time ---------- */
// Without JavaScript every panel shows. With it, a button group picks one.
function initSwitches() {
  $$('[data-switch]').forEach((g) => {
    const btns = $$('button[data-show]', g);
    const show = (b) => btns.forEach((x) => {
      const on = x === b;
      x.setAttribute('aria-pressed', String(on));
      const p = document.getElementById(x.dataset.show);
      if (p) p.hidden = !on;
    });
    g.hidden = false;
    g.addEventListener('click', (e) => { const b = e.target.closest('button[data-show]'); if (b) show(b); });
    show(btns[0]);
  });
}

initShowcase();
function initViews() {
  const wrap = document.getElementById('site-views');
  const out = document.getElementById('view-count');
  if (!wrap || !out) return;
  const live = location.hostname === 'umorrow757.github.io';
  const url = 'https://abacus.jasoncameron.dev/' + (live ? 'hit' : 'get') + '/umorrow757-morrow-portfolio/site-views';
  const attempt = (n) => {
    fetch(url).then((r) => r.json()).then((d) => {
      if (typeof d.value !== 'number') throw new Error('bad count');
      out.textContent = d.value.toLocaleString('en-US');
      wrap.hidden = false;
    }).catch(() => { if (n < 5) setTimeout(() => attempt(n + 1), n * 2000); });
  };
  attempt(1);
}
initJumps();
initReveals();
initCopy();
initWhyMe();
initSwitches();
initViews();

/* Living Table+ backdrop: animated node graph on every page (main.js is loaded site-wide).
   Reduced motion: one static frame. Pauses when the tab is hidden. */
function initBgGraph(){
  if(document.getElementById('bg-graph'))return;
  var cv=document.createElement('canvas');cv.id='bg-graph';cv.setAttribute('aria-hidden','true');
  document.body.insertBefore(cv,document.body.firstChild);
  var ctx=cv.getContext('2d');if(!ctx)return;
  var W=0,H=0,DPR=Math.min(2,window.devicePixelRatio||1),nodes=[],mx=-999,my=-999;
  var reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function size(){W=window.innerWidth;H=window.innerHeight;cv.width=W*DPR;cv.height=H*DPR;cv.style.width=W+'px';cv.style.height=H+'px';ctx.setTransform(DPR,0,0,DPR,0,0);
    var n=Math.max(26,Math.min(64,Math.floor(W*H/26000)));nodes=[];
    for(var i=0;i<n;i++)nodes.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.35,vy:(Math.random()-.5)*.35,r:1.4+Math.random()*2.2,p:Math.random()*6.28});}
  function frame(t){
    ctx.clearRect(0,0,W,H);var i,j,a,b,dx,dy,d;
    for(i=0;i<nodes.length;i++){a=nodes[i];
      for(j=i+1;j<nodes.length;j++){b=nodes[j];dx=a.x-b.x;dy=a.y-b.y;d=dx*dx+dy*dy;
        if(d<16900){ctx.strokeStyle='rgba(129,140,248,'+(0.16*(1-d/16900)).toFixed(3)+')';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}}}
    for(i=0;i<nodes.length;i++){a=nodes[i];var pr=a.r+Math.sin(t/900+a.p)*0.7;
      ctx.fillStyle='rgba(165,180,252,.9)';ctx.beginPath();ctx.arc(a.x,a.y,Math.max(.6,pr),0,6.29);ctx.fill();}
    var gx=W*0.80, gy=H*0.30, R=Math.max(70,Math.min(165,Math.min(W,H)*0.17)), tt=t/1000;
    var grd=ctx.createRadialGradient(gx,gy,R*0.2,gx,gy,R*1.7);
    grd.addColorStop(0,'rgba(99,102,241,.10)');grd.addColorStop(1,'rgba(99,102,241,0)');
    ctx.fillStyle=grd;ctx.beginPath();ctx.arc(gx,gy,R*1.7,0,6.29);ctx.fill();
    ctx.strokeStyle='rgba(129,140,248,.20)';ctx.lineWidth=1;
    ctx.beginPath();ctx.arc(gx,gy,R,0,6.29);ctx.stroke();
    for(var m=0;m<3;m++){var rx=Math.abs(Math.cos(tt*.14+m*1.047))*R;if(rx>2){ctx.strokeStyle='rgba(129,140,248,.13)';ctx.beginPath();ctx.ellipse(gx,gy,rx,R,0,0,6.29);ctx.stroke();}}
    for(var q=-1;q<=1;q++){ctx.strokeStyle='rgba(129,140,248,.10)';ctx.beginPath();ctx.ellipse(gx,gy+q*R*.45,R*Math.cos(Math.asin(q*.45)),R*.30,0,0,6.29);ctx.stroke();}
    ctx.save();ctx.translate(gx,gy);ctx.rotate(-.42+tt*.03);ctx.setLineDash([7,9]);ctx.strokeStyle='rgba(165,180,252,.20)';ctx.beginPath();ctx.ellipse(0,0,R*1.38,R*.36,0,0,6.29);ctx.stroke();ctx.restore();
    ctx.save();ctx.translate(gx,gy);ctx.rotate(.30-tt*.021);ctx.setLineDash([3,11]);ctx.strokeStyle='rgba(129,140,248,.13)';ctx.beginPath();ctx.ellipse(0,0,R*1.58,R*.44,0,0,6.29);ctx.stroke();ctx.restore();
    ctx.setLineDash([]);
    if(reduced)return;
    for(i=0;i<nodes.length;i++){a=nodes[i];a.x+=a.vx;a.y+=a.vy;
      dx=a.x-mx;dy=a.y-my;d=dx*dx+dy*dy;if(d<12100&&d>1){var f=14/Math.sqrt(d);a.x+=dx*f*.12;a.y+=dy*f*.12;}
      if(a.x<-20)a.x=W+20;if(a.x>W+20)a.x=-20;if(a.y<-20)a.y=H+20;if(a.y>H+20)a.y=-20;}
    if(!document.hidden)requestAnimationFrame(frame);}
  window.addEventListener('resize',function(){size();if(reduced)frame(0);});
  window.addEventListener('pointermove',function(e){mx=e.clientX;my=e.clientY;},{passive:true});
  document.addEventListener('visibilitychange',function(){if(!document.hidden&&!reduced)requestAnimationFrame(frame);});
  size();requestAnimationFrame(frame);
}
initBgGraph();
if (document.body) document.body.classList.add('landed');
