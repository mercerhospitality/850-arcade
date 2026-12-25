/* The map on the home page: every game sits where it happens, from the beach over the Hathaway Bridge to St. Andrews.
   A drawing, not to scale. Each pin is a plain link to its game, so it works by tap, keyboard and controller. */
{
/* where each pin sits, as a share of the map: [wide screens], [phones] */
const SPOTS = {
  'gator-putt': [[.13, .25], [.14, .17]], 'florida-man': [[.235, .37], [.15, .39]], 'fry-thief': [[.365, .47], [.4, .51]],
  'pier-pressure': [[.145, .72], [.16, .72]], 'hold-my-cooler': [[.475, .84], [.45, .82]], 'highway-98': [[.57, .125], [.56, .13]],
  'salty-st-andrews': [[.69, .43], [.65, .4]], 'kick': [[.765, .19], [.86, .13]], 'latte': [[.86, .425], [.86, .53]], 'scoops': [[.925, .2], [.86, .33]],
  'kayak': [[.735, .72], [.75, .73]], 'delivery-dash': [[.37, .17], [.35, .28]], 'delivery-rush': [[.905, .645], [.46, .66]],
};
const box = document.getElementById('map'), cv = box.querySelector('canvas'), pins = document.getElementById('pins');
const TAU = Math.PI * 2;
function rng(s) { return () => (s = Math.imul(s ^ s >>> 15, 2246822507) + 1779033703 | 0, (s >>> 0) / 4294967296); }

function paint() {
  const W = box.clientWidth, H = box.clientHeight;
  if (!W) return;
  const d = Math.min(2, devicePixelRatio || 1), slim = W < 620, k = slim ? .62 : Math.min(1.1, W / 1000);
  cv.width = W * d; cv.height = H * d;
  const x = cv.getContext('2d'); x.scale(d, d); x.lineCap = x.lineJoin = 'round';
  const R = rng(850), P = (u, v) => [u * W, v * H], INK = '#0a3a44';
  const shape = (pts, close) => { x.beginPath(); const q = pts.map(p => P(...p)); x.moveTo(...q[0]); for (let i = 1; i < q.length - 1; i++) x.quadraticCurveTo(q[i][0], q[i][1], (q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2); x.lineTo(...q[q.length - 1]); if (close) x.closePath(); };
  /* water: deep out in the Gulf, pale near the sand */
  const g = x.createLinearGradient(W * .55, H * .3, W * .3, H * 1.1); g.addColorStop(0, '#2fb0b4'); g.addColorStop(.45, '#27a3b3'); g.addColorStop(1, '#0f6f8c'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  /* land */
  const beach = [[-.02, -.05], [-.02, .47], [.15, .5], [.3, .57], [.45, .67], [.56, .77], [.612, .85], [.62, .8], [.6, .7], [.55, .62], [.5, .56], [.49, .44], [.52, .32], [.525, .22], [.47, .1], [.44, -.05]];
  const main = [[1.02, -.05], [.62, -.05], [.6, .1], [.62, .22], [.635, .34], [.65, .5], [.72, .57], [.82, .585], [.92, .66], [1.02, .7]];
  const isle = [[.665, .86], [.76, .865], [.9, .915], [1.02, .95], [1.02, 1.03], [.85, .985], [.73, .935], [.665, .89], [.665, .86]];
  for (const [w, c] of [[46, 'rgba(160,240,222,.28)'], [26, 'rgba(190,248,230,.42)']]) { x.strokeStyle = c; x.lineWidth = w * k; for (const s of [beach, main, isle]) { shape(s, 1); x.stroke(); } }
  for (const s of [beach, main, isle]) { shape(s, 1); x.strokeStyle = INK; x.lineWidth = 17 * k; x.stroke(); x.strokeStyle = '#fbeec9'; x.lineWidth = 12 * k; x.stroke(); x.fillStyle = s === isle ? '#f3e2b0' : '#9ccf7d'; x.fill(); }
  /* a wide white beach along the Gulf side */
  x.save(); shape(beach, 1); x.clip(); shape([[-.02, .47], [.15, .5], [.3, .57], [.45, .67], [.56, .77], [.612, .85]]); x.strokeStyle = '#fbeec9'; x.lineWidth = 62 * k; x.stroke(); x.restore();
  /* waves */
  x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 2.4 * k;
  for (let i = 0; i < 60; i++) { const u = R(), v = R(), coast = .5 + u * .5; if (!(v > coast + .1 && u < .62 || u > .66 && v > .68 && v < .8 && u < .95)) continue; const [a, b] = P(u, v); x.beginPath(); x.moveTo(a - 11 * k, b); x.quadraticCurveTo(a - 5 * k, b - 7 * k, a, b); x.quadraticCurveTo(a + 5 * k, b - 7 * k, a + 11 * k, b); x.stroke(); }
  /* roads */
  const road = pts => { shape(pts); x.strokeStyle = INK; x.lineWidth = 12 * k; x.stroke(); x.strokeStyle = '#f7f3e4'; x.lineWidth = 8 * k; x.stroke(); };
  road([[-.02, .13], [.2, .16], [.4, .22], [.53, .27]]); road([[-.02, .405], [.15, .435], [.3, .5], [.45, .6], [.555, .72]]); road([[.4, .22], [.4, .42], [.38, .55]]); road([[.615, .27], [.72, .3], [.86, .33], [1.02, .34]]); road([[.72, .3], [.73, .45], [.7, .53]]);
  /* small drawings, each with a dark outline like the pelican */
  const S = (u, v, z, f) => { x.save(); x.translate(...P(u, v)); x.scale(z * k, z * k); f(); x.restore(); };
  const fill = (c, f) => { x.beginPath(); f(); x.fillStyle = c; x.fill(); x.strokeStyle = INK; x.lineWidth = 3; x.stroke(); };
  const palm = () => { x.strokeStyle = INK; x.lineWidth = 9; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(5, -20, 2, -38); x.stroke(); x.strokeStyle = '#c89a62'; x.lineWidth = 5; x.stroke(); for (const w of [11, 6]) { x.strokeStyle = w > 9 ? INK : '#2f9a5f'; x.lineWidth = w; for (const [a, b] of [[-22, -34], [22, -34], [-15, -52], [17, -52], [2, -58]]) { x.beginPath(); x.moveTo(2, -40); x.quadraticCurveTo(a * .6, b - 6, a, b + 4); x.stroke(); } } };
  const tree = () => { x.strokeStyle = INK; x.lineWidth = 6; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -10); x.stroke(); fill('#4c9a5a', () => x.ellipse(0, -21, 14, 13, 0, 0, TAU)); };
  const pine = () => { x.strokeStyle = INK; x.lineWidth = 6; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -12); x.stroke(); fill('#2f7f55', () => { x.moveTo(-13, -8); x.lineTo(0, -40); x.lineTo(13, -8); x.closePath(); }); };
  const condo = (w, h, c) => { fill(c, () => x.rect(-w / 2, -h, w, h)); x.fillStyle = 'rgba(10,58,68,.45)'; for (let q = 8; q < h - 6; q += 9) x.fillRect(-w / 2 + 5, -h + q, w - 10, 3.5); };
  const house = c => { fill('#fff6e0', () => x.rect(-13, -16, 26, 16)); fill(c, () => { x.moveTo(-18, -15); x.lineTo(0, -31); x.lineTo(18, -15); x.closePath(); }); fill(INK, () => x.rect(-3, -9, 6, 9)); };
  const sail = c => { fill(c, () => { x.moveTo(2, -40); x.lineTo(2, -8); x.lineTo(24, -8); x.closePath(); }); fill('#fff', () => { x.moveTo(-3, -34); x.lineTo(-3, -8); x.lineTo(-18, -8); x.closePath(); }); fill('#e4492b', () => { x.moveTo(-22, -4); x.lineTo(26, -4); x.lineTo(17, 8); x.lineTo(-14, 8); x.closePath(); }); };
  const pier = (a, b, c, e) => { const p = P(a, b), q = P(c, e); x.strokeStyle = INK; x.lineWidth = 13 * k; x.beginPath(); x.moveTo(...p); x.lineTo(...q); x.stroke(); x.strokeStyle = '#c9d0cd'; x.lineWidth = 8 * k; x.stroke(); };
  /* the beach side: two piers, the wheel, condo towers */
  pier(.055, .47, .045, .64); pier(.15, .49, .145, .7);
  S(.05, .42, slim ? 1.1 : 1.15, () => { x.strokeStyle = INK; x.lineWidth = 7; x.beginPath(); x.moveTo(-14, 0); x.lineTo(0, -36); x.lineTo(14, 0); x.stroke(); x.lineWidth = 9; x.beginPath(); x.arc(0, -36, 28, 0, TAU); x.stroke(); x.strokeStyle = '#fff'; x.lineWidth = 4; x.stroke(); x.lineWidth = 2; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 6; x.beginPath(); x.moveTo(-Math.cos(a) * 27, -36 - Math.sin(a) * 27); x.lineTo(Math.cos(a) * 27, -36 + Math.sin(a) * 27); x.stroke(); } for (let i = 0; i < 10; i++) { const a = i * TAU / 10; x.fillStyle = ['#e4492b', '#ffc93c'][i % 2]; x.beginPath(); x.arc(Math.cos(a) * 28, -36 + Math.sin(a) * 28, 4.6, 0, TAU); x.fill(); } });
  (slim ? [[.29, .455, 24, 44, '#ffd9b8'], [.52, .665, 22, 40, '#cfe8ee'], [.27, .31, 22, 34, '#fff6e0']] : [[.285, .47, 24, 54, '#ffd9b8'], [.312, .485, 20, 40, '#cfe8ee'], [.43, .575, 22, 48, '#fff6e0'], [.455, .6, 20, 62, '#ffd0c4'], [.48, .625, 22, 42, '#cfe8ee'], [.155, .41, 20, 40, '#ffd0c4']]).forEach(([u, v, w, h, c]) => S(u, v, 1, () => condo(w, h, c)));
  (slim ? [[.02, .3], [.25, .1], [.33, .16], [.47, .43]] : [[.02, .24], [.145, .11], [.09, .13], [.3, .29], [.445, .4], [.47, .47], [.025, .1], [.44, .12]]).forEach(([u, v], i) => S(u, v, .9, i % 2 ? tree : palm));
  /* pines at the state park */
  (slim ? [[.565, .78]] : [[.535, .75], [.555, .77], [.572, .8], [.54, .7]]).forEach(([u, v]) => S(u, v, .8, pine));
  /* Hathaway Bridge */
  { const [a, b] = P(.515, .27), [c, e] = P(.625, .27), up = 26 * k, dk = t => b - Math.sin(t * Math.PI) * up; x.strokeStyle = INK; x.lineWidth = 6 * k; for (let i = 1; i < 7; i++) { const t = i / 7, q = a + (c - a) * t; x.beginPath(); x.moveTo(q, dk(t)); x.lineTo(q, b + 13 * k); x.stroke(); } for (const [w, col] of [[15, INK], [9, '#f7f3e4']]) { x.strokeStyle = col; x.lineWidth = w * k; x.beginPath(); for (let i = 0; i <= 20; i++) x.lineTo(a + (c - a) * i / 20, dk(i / 20)); x.stroke(); } }
  /* St. Andrews: cottages, the old oak and the marina full of sailboats */
  (slim ? [[.75, .27, '#e4492b'], [.72, .1, '#0e7480'], [.97, .44, '#ffc93c'], [.74, .5, '#0e7480']] : [[.66, .2, '#0e7480'], [.7, .16, '#e4492b'], [.83, .23, '#ffc93c'], [.86, .2, '#e4492b'], [.775, .42, '#0e7480'], [.775, .53, '#ffc93c'], [.94, .45, '#e4492b'], [.97, .5, '#0e7480'], [.92, .58, '#ffc93c']]).forEach(([u, v, c]) => S(u, v, .95, () => house(c)));
  (slim ? [[.69, .19], [.96, .23]] : [[.645, .13], [.645, .3], [.985, .33], [.98, .13], [.8, .47], [.9, .5]]).forEach(([u, v], i) => S(u, v, 1, i % 3 ? tree : palm));
  if (!slim) { pier(.665, .53, .64, .6); pier(.69, .56, .672, .625); }
  (slim ? [[.6, .6, .8, '#ffc93c']] : [[.625, .57, .75, '#ffc93c'], [.655, .655, .7, '#fff'], [.845, .74, .95, '#ffc93c'], [.56, .5, .7, '#f6e3a8']]).forEach(([u, v, z, c]) => S(u, v, z, () => sail(c)));
  /* dolphins and a compass out in the Gulf */
  const dolphin = () => fill('#7fa6b8', () => { x.moveTo(-26, 6); x.quadraticCurveTo(-10, -22, 16, -8); x.lineTo(30, 0); x.quadraticCurveTo(16, 2, 12, 2); x.quadraticCurveTo(-4, -6, -16, 10); x.lineTo(-30, 14); x.closePath(); x.moveTo(-4, -13); x.lineTo(-8, -26); x.lineTo(6, -14); });
  if (!slim) { S(.33, .78, .95, dolphin); S(.375, .825, .75, dolphin); } else S(.31, .69, .8, dolphin);
  S(slim ? .11 : .055, slim ? .91 : .87, slim ? 1 : 1.1, () => { fill('#f6e3a8', () => x.arc(0, 0, 25, 0, TAU)); for (let i = 0; i < 4; i++) { x.save(); x.rotate(i * Math.PI / 2); fill(i ? '#0e7480' : '#e4492b', () => { x.moveTo(0, -22); x.lineTo(6, 0); x.lineTo(-6, 0); x.closePath(); }); x.restore(); } x.fillStyle = '#f6e3a8'; x.font = 'bold 19px "Courier Prime",monospace'; x.textAlign = 'center'; x.strokeStyle = INK; x.lineWidth = 5; x.strokeText('N', 0, -31); x.fillText('N', 0, -31); });
  /* the same beach time as the header */
  const sky = document.getElementById('hero').dataset.sky;
  if (sky !== 'day') { x.globalCompositeOperation = 'multiply'; x.fillStyle = sky === 'night' ? '#7d93c4' : '#ffd6b0'; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over'; }
  /* names, light on the dark map at night */
  const night = sky === 'night', ink = c => night ? '#e9f3ff' : c;
  const name = (u, v, t, c, z, a) => { x.save(); x.translate(...P(u, v)); x.rotate(a || 0); x.font = `bold ${z}px "American Typewriter","Courier Prime",monospace`; x.textAlign = 'center'; x.fillStyle = c; x.fillText(t, 0, 0); x.restore(); }, z = slim ? 12 : 16 * k;
  name(slim ? .2 : .25, slim ? .05 : .075, 'Panama City Beach', ink('#1f4a35'), z); name(slim ? .84 : .85, slim ? .035 : .06, 'St. Andrews', ink('#1f4a35'), z);
  name(slim ? .36 : .26, slim ? .95 : .94, 'Gulf', '#d6f5ee', z * 1.5); name(slim ? .84 : .845, slim ? .965 : .965, 'Shell Island', ink('#7a5a24'), z * .9, slim ? .12 : .14);
  if (!slim) { name(.925, .8, 'St. Andrews Bay', ink('#0a3a44'), z * .9); name(.57, .395, 'Hathaway Bridge', ink('#0a3a44'), z * .78); }
  box.classList.toggle('slim', slim);
}

const esc = t => String(t).replace(/[&<>"']/g, m => '&#' + m.charCodeAt(0) + ';');
function drawPins() {
  const has = g => { try { return +localStorage.getItem('850.' + g.slug + '.best') > 0; } catch (e) { return false; } };
  pins.innerHTML = GAMES.filter(g => SPOTS[g.slug]).map(g => { const [a, b] = SPOTS[g.slug]; return `<a class="pin${has(g) ? ' got' : ''}" href="games/${g.slug}/index.html" title="${esc(g.blurb)}" style="--x:${a[0] * 100}%;--y:${a[1] * 100}%;--sx:${b[0] * 100}%;--sy:${b[1] * 100}%"><img src="games/${g.slug}/cover.jpg" alt="" loading="lazy" width="64" height="64" style="object-position:${g.focus || '50%'}"><b>${esc(g.title)}</b>${has(g) ? '<i aria-label="You have a score here">★</i>' : ''}</a>`; }).join('');
}
const all = () => { drawPins(); paint(); };
addEventListener('pageshow', e => { if (e.persisted) all(); });
let w = 0;
if (window.ResizeObserver) new ResizeObserver(() => { if (box.clientWidth !== w) { w = box.clientWidth; paint(); } }).observe(box);
if (document.fonts && document.fonts.load) document.fonts.load('bold 16px "Courier Prime"').then(paint, () => { /* the fallback font is fine */ });
all();
}
