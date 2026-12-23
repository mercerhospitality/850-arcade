/* Controller setup for the 850 Arcade. Loads before gamepad.js, which does the reading and the button mapper.
   Holds each game's button layout, a pause screen for games without one, and a few fixes that make menus work from a pad.
   Keys are the ones each game already listens to on a keyboard. */
{
const slug = (location.pathname.match(/games\/([^/]+)\//) || [])[1];
const fight = { arrows: true, keys: { x: 'j', b: 'k', a: 'c', y: 'i', r: 'i' }, help: { x: 'Punch', b: 'Kick', a: 'Jump', y: 'Special', r: 'Special', start: 'Pause' } };
const LAYOUT = {
  'florida-man': { name: 'Florida Man', ...fight },
  'salty-st-andrews': { name: 'Salty St. Andrews', ...fight },
  'highway-98': { name: 'Highway 98', arrows: true, keys: { a: 'j', b: 'ArrowDown', lt: 'ArrowDown' }, help: { a: 'Honk', b: 'Brake', lt: 'Brake', start: 'Pause' } },
  'fry-thief': { name: 'Fry Thief', arrows: true, keys: { a: 'k', b: 'j', x: 'j' }, help: { a: 'Dive', b: 'Splat', x: 'Splat', start: 'Pause' } },
  'hold-my-cooler': { name: 'Hold My Cooler', arrows: true, keys: { a: 'k', b: 'j', x: 'j' }, help: { a: 'Launch, then dive', b: 'Rocket', x: 'Rocket', start: 'Pause' } },
  'gator-putt': { name: 'Gator Putt', arrows: true, keys: { a: 'k' }, help: { left: 'Aim', right: 'Aim', up: 'More power', down: 'Less power', a: 'Putt', start: 'Pause' } },
  'pier-pressure': { name: 'Pier Pressure', arrows: true, keys: { a: 'k', b: 'k', x: 'k' }, help: { a: 'Drop the line, grab fish', b: 'Grab fish', x: 'Grab fish', start: 'Pause' } },
  'kayak': { name: 'Bay Paddle', arrows: true, keys: { x: 'ArrowLeft', l: 'ArrowLeft', a: 'ArrowRight', r: 'ArrowRight' }, help: { x: 'Paddle left', l: 'Paddle left', a: 'Paddle right', r: 'Paddle right', start: 'Pause' } },
  'kick': { name: 'Pub Kick', arrows: true, keys: { a: ' ', l: 'a', r: 'd' }, help: { a: 'Kick', l: 'Bend left', r: 'Bend right', start: 'Pause' } },
  'latte': { name: 'Latte Art', arrows: true, keys: { a: ' ', x: 'Enter' }, help: { a: 'Hold to pour', x: 'Serve it', start: 'Pause' } },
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
let stopped = false;
function keepGoing() { stopped = false; if (window.T850) window.T850.hold = false; closePanel(); }
function togglePause() {
  if (kit) {
    if (stopped) { keepGoing(); return; }
    if (!ov.hidden) return;
    stopped = true;
    if (window.T850 && 'hold' in window.T850) window.T850.hold = true;
    panel('<h2>Paused</h2><div class="stick"><div class="row"><button class="btn" id="padHome">Leave game</button><button class="btn pri" id="go">Keep going</button></div></div>');
    document.getElementById('go').onclick = keepGoing;
    document.getElementById('padHome').onclick = goHome;
  } else if (typeof pause === 'function' && typeof paused !== 'undefined') {
    const box = document.getElementById('pz');
    if (paused) { box.querySelector('button').click(); return; }
    pause();
    const made = document.getElementById('pz');
    if (made && !document.getElementById('padHome')) {
      const b = document.createElement('button');
      b.id = 'padHome'; b.className = 'btn'; b.textContent = 'Leave game'; b.style.cssText = 'display:block;margin:12px auto 0;background:rgba(255,255,255,.2);color:#fff';
      b.onclick = goHome;
      made.firstElementChild.append(b);
    }
  }
}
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
