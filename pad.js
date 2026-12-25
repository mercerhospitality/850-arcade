/* Controller setup for the 850 Arcade. Loads before gamepad.js, which does the reading and the button mapper.
   Holds each game's button layout, a pause screen for games without one, and a few fixes that make menus work from a pad.
   Keys are the ones each game already listens to on a keyboard. */
{
const slug = (location.pathname.match(/games\/([^/]+)\//) || [])[1];
const fight = { arrows: true, keys: { x: 'j', b: 'k', a: 'c', y: 'i', r: 'i' }, help: { x: 'Punch', b: 'Kick', a: 'Jump. Hold up or down to roll', y: 'Special', r: 'Special', start: 'Pause' } };
const LAYOUT = {
  'florida-man': { name: 'Florida Man', ...fight },
  'salty-st-andrews': { name: 'Salty St. Andrews', ...fight },
  'highway-98': { name: 'Highway 98', arrows: true, keys: { a: 'j', b: 'ArrowDown', lt: 'ArrowDown' }, help: { a: 'Honk', b: 'Brake', lt: 'Brake', start: 'Pause' } },
  'fry-thief': { name: 'Fry Thief', arrows: true, keys: { a: 'k', b: 'j', x: 'j' }, help: { a: 'Dive', b: 'Splat', x: 'Splat', start: 'Pause' } },
  'hold-my-cooler': { name: 'Hold My Cooler', arrows: true, keys: { a: 'k', b: 'j', x: 'j' }, help: { a: 'Launch, then dive', b: 'Rocket', x: 'Rocket', start: 'Pause' } },
  'gator-putt': { name: 'Gator Putt', arrows: true, keys: { a: 'k' }, help: { left: 'Aim', right: 'Aim', up: 'More power', down: 'Less power', a: 'Putt', start: 'Pause' } },
  'pier-pressure': { name: 'Pier Pressure', arrows: true, keys: { a: 'k', b: 'k', x: 'k' }, help: { a: 'Drop the line, grab fish', b: 'Grab fish', x: 'Grab fish', start: 'Pause' } },
  'kayak': { name: 'Bay Paddle', arrows: true, keys: { x: 'ArrowLeft', l: 'ArrowLeft', a: 'ArrowRight', r: 'ArrowRight' }, help: { x: 'Paddle left', l: 'Paddle left', a: 'Paddle right', r: 'Paddle right', start: 'Pause' } },
  'kick': { name: 'Pub Kick', arrows: true, keys: { a: ' ', l: 'a', r: 'd' }, help: { a: 'Kick (stick dives in goal)', l: 'Bend left', r: 'Bend right', start: 'Pause' } },
  'latte': { name: 'Latte Art', arrows: true, keys: { a: ' ', x: 'Enter', y: 'f' }, help: { a: 'Hold to pour', x: 'Serve it, or next tool in Free pour', y: 'Finish a Free pour cup', start: 'Pause' } },
  'scoops': { name: 'Scoop Tower', arrows: true, keys: { a: ' ' }, help: { a: 'Eat a scoop', start: 'Pause' } },
  'delivery-rush': { name: 'Delivery Rush', keys: { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', a: 'w', rt: 'w', b: 's', lt: 's', x: 'Shift', r: 'Shift', y: 'e', l: 'h', start: 'p' }, help: { a: 'Gas', rt: 'Gas', b: 'Brake', lt: 'Brake', x: 'Drift', r: 'Drift', y: 'Boost', l: 'Horn', start: 'Pause' } },
};
window.PAD_STORE = '850.padmap';
window.PAD_PROFILE = LAYOUT[slug] || { name: '850 Arcade' };

/* some embedded pages may not read controllers at all: act as if none is plugged in */
if (navigator.getGamepads) {
  const real = navigator.getGamepads.bind(navigator);
  try { real(); } catch (e) { try { navigator.getGamepads = () => []; } catch (x) { /* read only */ } }
}

const ov = document.getElementById('ov');
/* the menu cursor goes away once play starts; the right stick brings it back */
for (const box of document.querySelectorAll('#ov, .ov')) {
  new MutationObserver(() => {
    const cur = document.getElementById('padCur');
    if (cur && (box.hidden || box.style.display === 'none')) cur.style.display = 'none';
  }).observe(box, { attributes: true, attributeFilter: ['hidden', 'style'] });
}
if (ov) {
  ov.setAttribute('role', 'dialog');
  /* whoever is still mashing buttons as a round ends should not skip the results */
  let shown = 0;
  new MutationObserver(() => { if (!ov.hidden) shown = performance.now(); }).observe(ov, { attributes: true, attributeFilter: ['hidden'] });
  addEventListener('click', e => { if (!e.isTrusted && ov.contains(e.target) && performance.now() - shown < 450) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
}

/* ---- pause: Esc on a keyboard, Start on a controller ---- */
const home = '../../index.html';
const kit = typeof panel === 'function' && typeof closePanel === 'function';
const goHome = () => { const a = document.querySelector('.top a'); if (a) a.click(); else location.href = home; };
/* music and effects volume, kept for every game: 0 to 1 each */
const VOL = { m: 1, s: 1 };
try { Object.assign(VOL, JSON.parse(localStorage.getItem('850.vol'))); } catch (e) { /* first visit */ }
function setVolume() {
  if (window.arcadeMusic && window.arcadeMusic.volume) window.arcadeMusic.volume(VOL.m);
  if (typeof Snd !== 'undefined' && Snd.volume) { Snd.volume(VOL.s); Mus.volume(VOL.m); }
  if (kit && typeof BUS !== 'undefined' && BUS && !muted) BUS.gain.value = 0.9 * VOL.s;
}
setVolume();
/* the seven 850 games make their sound mixer on the first tap and reset it from the sound button */
if (kit) for (const ev of ['pointerup', 'click', 'keydown']) addEventListener(ev, () => setTimeout(setVolume, 0));
const volumeRow = (key, name) => `<div class="vol" data-vol="${key}"><span>${name}</span><button type="button" aria-label="${name} down">−</button><i aria-hidden="true">${'<b></b>'.repeat(5)}</i><button type="button" aria-label="${name} up">+</button></div>`;
function wireVolume(box) {
  for (const row of box.querySelectorAll('.vol')) {
    const key = row.dataset.vol, [down, up] = row.querySelectorAll('button'), bars = row.querySelectorAll('b');
    const show = () => { bars.forEach((b, i) => b.classList.toggle('on', i < Math.round(VOL[key] * 5))); down.disabled = VOL[key] <= 0; up.disabled = VOL[key] >= 1; };
    const step = d => { VOL[key] = Math.max(0, Math.min(5, Math.round(VOL[key] * 5) + d)) / 5; try { localStorage.setItem('850.vol', JSON.stringify(VOL)); } catch (e) { /* private window */ } setVolume(); show(); };
    down.onclick = () => step(-1); up.onclick = () => step(1); show();
  }
}
const volumes = '<div class="vols">' + volumeRow('m', 'Music') + volumeRow('s', 'Effects') + '</div>';
{
  const css = document.createElement('style');
  css.textContent = `.vols{display:grid;gap:10px;justify-content:center;margin:4px 0 18px}.vol{display:flex;align-items:center;gap:10px;font:600 16px Rubik,system-ui,sans-serif;color:#fff}.vol span{width:66px;text-align:left}
.vol button{width:48px;height:48px;padding:0;border:0;border-radius:12px;background:rgba(255,255,255,.18);color:#fff;font:600 24px/1 Rubik,system-ui,sans-serif;cursor:pointer;touch-action:manipulation}.vol button:disabled{opacity:.35}
.vol i{display:flex;gap:4px;align-items:flex-end;height:28px}.vol b{width:11px;height:12px;border-radius:3px;background:rgba(255,255,255,.22)}.vol b:nth-child(2){height:16px}.vol b:nth-child(3){height:20px}.vol b:nth-child(4){height:24px}.vol b:nth-child(5){height:28px}.vol b.on{background:#ffc23a}
.top #pauseB{flex:none;width:44px;padding:0;justify-content:center;font:600 14px Rubik,system-ui,sans-serif;color:#fff;border:0;min-height:44px;display:flex;align-items:center;cursor:pointer}.top #pauseB[hidden]{display:none}.top #pauseB svg{width:16px;height:16px;fill:#fff}
@media(orientation:landscape) and (max-height:560px){.top #pauseB{min-height:40px}.vols{grid-template-columns:auto auto;gap:22px;margin-bottom:12px}.vol span{width:auto}}`;
  document.head.append(css);
}

let stopped = false;
function keepGoing() { stopped = false; if (window.T850) window.T850.hold = false; closePanel(); }
function togglePause() {
  if (kit) {
    if (stopped) { keepGoing(); return; }
    if (!ov.hidden) return;
    stopped = true;
    if (window.T850 && 'hold' in window.T850) window.T850.hold = true;
    panel('<h2>Paused</h2>' + volumes + '<div class="stick"><div class="row"><button class="btn" id="padHome">Leave game</button><button class="btn pri" id="go">Keep going</button></div></div>');
    wireVolume(ov);
    document.getElementById('go').onclick = keepGoing;
    document.getElementById('padHome').onclick = goHome;
  } else if (typeof pause === 'function' && typeof paused !== 'undefined') {
    if (paused) { document.getElementById('pzGo').click(); return; }
    pause();
  }
}
if (!kit && ov && typeof pause === 'function' && typeof paused !== 'undefined') {
  /* the neighbor games build their pause screen the first time it opens, so finish it then */
  new MutationObserver(() => {
    const box = document.getElementById('pz');
    if (!box || document.getElementById('padHome')) return;
    const go = box.querySelector('button'), b = document.createElement('button');
    go.id = 'pzGo'; go.classList.add('pri'); go.insertAdjacentHTML('beforebegin', volumes); wireVolume(box);
    b.id = 'padHome'; b.className = 'btn'; b.textContent = 'Leave game'; b.style.cssText = 'display:block;margin:12px auto 0;background:rgba(255,255,255,.2);color:#fff';
    b.onclick = goHome;
    go.after(b);
  }).observe(ov.parentNode, { childList: true });
}

/* a pause button in the header while a round is on */
const inPlay = () => ov && ov.hidden && !stopped && !(typeof paused !== 'undefined' && paused) && !(typeof PAUSE !== 'undefined' && PAUSE.on);
const topBar = document.querySelector('.top');
if (slug && ov && topBar && (kit || typeof pause === 'function')) {
  const b = document.createElement('button');
  b.id = 'pauseB'; b.type = 'button'; b.className = 'snd'; b.hidden = ov.hidden === false;
  b.setAttribute('aria-label', 'Pause');
  b.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 1h4v14H2zM10 1h4v14h-4z"/></svg>';
  b.onclick = () => { b.blur(); togglePause(); };
  topBar.insertBefore(b, document.getElementById('snd'));
  new MutationObserver(() => { b.hidden = !ov.hidden; }).observe(ov, { attributes: true, attributeFilter: ['hidden'] });
}

/* a controller that dies or comes unplugged mid-round pauses the game, if it was the thing being played with */
let padAt = -1e9;
addEventListener('keydown', e => { if (!e.isTrusted) padAt = performance.now(); }, true);
addEventListener('gamepaddisconnected', () => {
  if (performance.now() - padAt > 20000) return;
  if (slug === 'delivery-rush') { const b = document.getElementById('pauseB'); if (b && b.offsetParent) b.click(); } else if (inPlay()) togglePause();
});
if (slug && slug !== 'delivery-rush') addEventListener('keydown', e => { if (e.key === 'Escape' && !e.repeat && !document.getElementById('padModal')) togglePause(); });

/* ---- Latte Art is all touch, so arrows move a pour spot and Space holds the pitcher ---- */
if (slug === 'latte') {
  const c = document.getElementById('c'), held = {};
  const dot = document.createElement('div');
  dot.style.cssText = 'position:fixed;width:26px;height:26px;margin:-13px 0 0 -13px;border:4px solid #ffc23a;border-radius:50%;box-shadow:0 0 0 2px #3a1d0a,inset 0 0 0 2px #3a1d0a;pointer-events:none;z-index:4;display:none';
  document.body.append(dot);
  let x = 0, y = 0, down = false, on = false, v = 0, last = 0;
  const live = () => ov.hidden && !paused;
  const send = type => {
    const L = geo(), b = c.getBoundingClientRect();
    c.dispatchEvent(new PointerEvent(type, { pointerId: 77, bubbles: true, clientX: b.left + L.cx + x * L.R, clientY: b.top + L.cy + y * L.R }));
  };
  const lift = () => { if (down) { down = false; send('pointerup'); } };
  addEventListener('keydown', e => {
    if (!live()) return;
    if (/^Arrow/.test(e.key)) { held[e.key] = 1; on = true; e.preventDefault(); }
    if (e.key === ' ' && !(e.target.closest && e.target.closest('button,a'))) { e.preventDefault(); on = true; if (!e.repeat && !down) { down = true; send('pointerdown'); } }
  });
  addEventListener('keyup', e => { held[e.key] = 0; if (e.key === ' ') lift(); });
  addEventListener('blur', () => { for (const k in held) held[k] = 0; lift(); });
  addEventListener('pointerdown', e => { if (e.isTrusted) on = false; }, true);
  requestAnimationFrame(function move(t) {
    const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
    if (on && live()) {
      const dx = (held.ArrowRight ? 1 : 0) - (held.ArrowLeft ? 1 : 0), dy = (held.ArrowDown ? 1 : 0) - (held.ArrowUp ? 1 : 0);
      v = dx || dy ? Math.min(1.7, v + dt * 5) : 0.35;
      if (dx || dy) {
        const l = Math.hypot(dx, dy); x += dx / l * v * dt; y += dy / l * v * dt;
        const r = Math.hypot(x, y); if (r > 1.1) { x *= 1.1 / r; y *= 1.1 / r; }
        if (down) send('pointermove');
      }
      const L = geo(), b = c.getBoundingClientRect();
      dot.style.left = b.left + L.cx + x * L.R + 'px'; dot.style.top = b.top + L.cy + y * L.R + 'px';
    } else if (down) lift();
    dot.style.display = on && live() ? 'block' : 'none';
    requestAnimationFrame(move);
  });
}

/* home page button that opens the mapper */
const open = document.getElementById('padset');
if (open) {
  open.onclick = () => window.Pad && window.Pad.openSetup();
  addEventListener('gamepadconnected', () => open.classList.add('here'));
}
}
