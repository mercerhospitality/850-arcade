/* The map on the home page: Panama City Beach, the Hathaway Bridge, St. Andrews, Panama City and Shell Island where they really are.
   Shorelines and roads were drawn by hand over an OpenStreetMap view, so the numbers below are points on that view.
   Each game has a dot at its real spot and a pin beside it, since St. Andrews is only a few blocks wide.
   Pins are plain links, so they work by tap, keyboard and controller. */
{
/* what part of the view to show: left, top, width. Height follows from the box. Wide screens, then phones */
const VIEW = { wide: [330, 412, 1100], slim: [440, 118, 800] };
/* at: the real spot. wide and slim: where the pin sits */
const SPOTS = {
  'pier-pressure': { at: [472, 540], wide: [418, 662], slim: [562, 745] },
  'fry-thief': { at: [503, 537], wide: [412, 476], slim: [535, 340] },
  'florida-man': { at: [560, 574], wide: [548, 492], slim: [668, 528] },
  'gator-putt': { at: [628, 612], wide: [545, 762], slim: [556, 915] },
  'highway-98': { at: [815, 619], wide: [735, 545], slim: [838, 398] },
  'hold-my-cooler': { at: [897, 838], wide: [800, 878], slim: [808, 945] },
  'salty-st-andrews': { at: [990, 690], wide: [888, 738], slim: [880, 725] },
  'kick': { at: [1001, 684], wide: [1008, 548], slim: [912, 205] },
  'latte': { at: [1000, 694], wide: [1128, 614], slim: [1122, 422] },
  'scoops': { at: [1003, 695], wide: [1292, 654], slim: [1122, 590] },
  'kayak': { at: [992, 694], wide: [1058, 850], slim: [985, 1054] },
  'delivery-dash': { at: [1178, 290], wide: [1165, 480], slim: [1118, 232] },
  'delivery-rush': { at: [1120, 732], wide: [1238, 800], slim: [1118, 866] },
};
const SHORE = {beach:[[-60,265],[0,285],[60,308],[130,335],[200,372],[300,425],[380,470],[450,508],[520,551],[560,577],[610,611],[660,647],[700,676],[745,706],[790,739],[830,771],[870,810],[905,846],[922,832],[944,819],[915,798],[890,775],[865,758],[830,735],[785,702],[745,680],[790,690],[840,718],[885,742],[915,770],[940,797],[973,763],[950,732],[925,716],[890,708],[862,692],[848,668],[850,640],[856,622],[858,602],[873,580],[881,532],[840,528],[800,522],[785,498],[822,470],[815,440],[765,411],[712,407],[668,438],[655,478],[660,499],[610,490],[575,470],[560,430],[556,370],[562,305],[600,291],[660,288],[690,280],[684,240],[700,262],[740,290],[790,286],[826,262],[808,200],[798,130],[805,60],[805,-40],[-60,-40]],north:[[815,-40],[815,60],[822,130],[832,200],[848,262],[890,300],[915,340],[930,385],[935,440],[948,466],[985,445],[1002,395],[1050,374],[1110,355],[1140,352],[1160,335],[1180,312],[1215,326],[1262,338],[1290,332],[1310,270],[1345,160],[1400,60],[1420,-40]],city:[[1500,-40],[1440,40],[1400,130],[1385,200],[1360,250],[1335,310],[1330,360],[1285,352],[1280,390],[1230,396],[1160,396],[1120,398],[1066,420],[1060,455],[1046,500],[1015,520],[990,552],[984,580],[955,604],[912,630],[908,662],[932,664],[955,668],[978,690],[1002,700],[1042,708],[1082,720],[1098,738],[1112,750],[1126,738],[1128,765],[1152,790],[1188,803],[1202,788],[1222,800],[1250,782],[1252,812],[1276,838],[1290,868],[1322,850],[1378,862],[1392,832],[1440,838],[1510,852],[1600,850],[1600,-40]],tyndall:[[1090,780],[1060,806],[1044,838],[1062,880],[1092,902],[1122,922],[1152,950],[1202,986],[1262,1012],[1302,1052],[1362,1112],[1440,1185],[1520,1280],[1600,1340],[1600,990],[1500,950],[1400,942],[1330,928],[1272,948],[1256,918],[1246,900],[1236,838],[1182,866],[1150,850],[1120,834],[1112,806]],isle:[[918,856],[945,840],[976,860],[984,888],[1022,918],[1062,942],[1112,960],[1162,982],[1244,1028],[1242,1046],[1150,1004],[1060,962],[985,916],[940,878]]};
const ROADS = {
  gulf: [[60, 298], [200, 362], [380, 459], [450, 497], [560, 565], [660, 634], [745, 692], [830, 757], [868, 795]],
  us98: [[0, 180], [130, 332], [200, 350], [300, 385], [400, 432], [480, 470], [540, 517], [600, 560], [680, 594], [760, 618], [858, 622]],
  us98e: [[912, 630], [955, 652], [1000, 655], [1012, 667], [1120, 668], [1322, 668], [1322, 850]], us98t: [[1258, 918], [1268, 962], [1330, 1030], [1440, 1128]],
  beck: [[1001, 655], [1001, 690], [1040, 702], [1080, 712], [1120, 729], [1200, 730], [1250, 747], [1262, 790]], harrison: [[1121, 668], [1121, 740]],
  hwy77: [[1072, -20], [1120, 110], [1122, 170], [1178, 290], [1184, 306]], hwy77s: [[1160, 398], [1154, 500], [1150, 668], [1150, 729]],
  hwy231: [[1150, 645], [1290, 545], [1440, 418], [1600, 295]], thomas: [[728, 655], [800, 655], [828, 632], [832, 690], [858, 740], [862, 786]], hwy79: [[545, 100], [560, 235], [535, 280], [472, 468]],
};
const box = document.getElementById('map'), cv = box.querySelector('canvas'), pins = document.getElementById('pins');
const TAU = Math.PI * 2;
function rng(s) { return () => (s = Math.imul(s ^ s >>> 15, 2246822507) + 1779033703 | 0, (s >>> 0) / 4294967296); }
const slimBox = () => box.clientWidth < 620;

function paint() {
  const W = box.clientWidth, H = box.clientHeight;
  if (!W) return;
  const slim = slimBox(), [vx, vy, vw] = slim ? VIEW.slim : VIEW.wide, q = W / vw, d = Math.min(2, devicePixelRatio || 1), k = slim ? .62 : Math.min(1.1, W / 1000);
  cv.width = W * d; cv.height = H * d;
  const x = cv.getContext('2d'); x.scale(d, d); x.lineCap = x.lineJoin = 'round';
  const R = rng(850), P = (u, v) => [(u - vx) * q, (v - vy) * q], INK = '#0a3a44';
  /* corners softened a little, but every point stays where it is */
  const shape = (pts, close) => { const p = pts.map(a => P(...a)), n = p.length, r = 5 * k; x.beginPath(); if (close) { x.moveTo((p[0][0] + p[n - 1][0]) / 2, (p[0][1] + p[n - 1][1]) / 2); for (let i = 0; i < n; i++) x.arcTo(...p[i], ...p[(i + 1) % n], r); x.closePath(); } else { x.moveTo(...p[0]); for (let i = 1; i < n - 1; i++) x.arcTo(...p[i], ...p[i + 1], r * 2); x.lineTo(...p[n - 1]); } };
  /* water: deep out in the Gulf, pale near the sand */
  const g = x.createLinearGradient(W * .6, H * .3, W * .25, H * 1.1); g.addColorStop(0, '#2fb0b4'); g.addColorStop(.45, '#27a3b3'); g.addColorStop(1, '#0f6f8c'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  /* waves, before the land goes on top */
  x.strokeStyle = 'rgba(255,255,255,.4)'; x.lineWidth = 2.2 * k;
  for (let i = 0; i < 70; i++) { const a = R() * W, b = R() * H; x.beginPath(); x.moveTo(a - 11 * k, b); x.quadraticCurveTo(a - 5 * k, b - 7 * k, a, b); x.quadraticCurveTo(a + 5 * k, b - 7 * k, a + 11 * k, b); x.stroke(); }
  const land = [SHORE.beach, SHORE.north, SHORE.city, SHORE.tyndall, SHORE.isle];
  for (const [w, c] of [[34, 'rgba(160,240,222,.26)'], [18, 'rgba(190,248,230,.4)']]) { x.strokeStyle = c; x.lineWidth = w * k; for (const s of land) { shape(s, 1); x.stroke(); } }
  for (const s of land) { shape(s, 1); x.strokeStyle = INK; x.lineWidth = 11 * k; x.stroke(); x.strokeStyle = '#fbeec9'; x.lineWidth = 6.5 * k; x.stroke(); x.fillStyle = s === SHORE.isle ? '#f3e2b0' : s === SHORE.tyndall ? '#8cc27a' : '#9ccf7d'; x.fill(); }
  /* the white beach, all along the Gulf side */
  x.save(); shape(SHORE.beach, 1); x.clip(); shape(SHORE.beach.slice(0, 17)); x.strokeStyle = '#fbeec9'; x.lineWidth = 20 * k; x.stroke(); x.restore();
  /* the two towns, a shade warmer than the woods */
  const road = (pts, w) => { shape(pts); x.strokeStyle = 'rgba(10,58,68,.75)'; x.lineWidth = (w + 3) * k; x.stroke(); x.strokeStyle = '#f7f3e4'; x.lineWidth = w * k; x.stroke(); };
  for (const r of ['hwy79', 'thomas', 'hwy77', 'hwy77s', 'hwy231', 'gulf', 'harrison', 'beck']) road(ROADS[r], 3.6); for (const r of ['us98', 'us98e', 'us98t']) road(ROADS[r], 5.6);
  /* small drawings, each with a dark outline like the pelican */
  const S = (u, v, z, f) => { x.save(); x.translate(...P(u, v)); x.scale(z * k, z * k); f(); x.restore(); };
  const fill = (c, f) => { x.beginPath(); f(); x.fillStyle = c; x.fill(); x.strokeStyle = INK; x.lineWidth = 3; x.stroke(); };
  const palm = () => { x.strokeStyle = INK; x.lineWidth = 9; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(5, -20, 2, -38); x.stroke(); x.strokeStyle = '#c89a62'; x.lineWidth = 5; x.stroke(); for (const w of [11, 6]) { x.strokeStyle = w > 9 ? INK : '#2f9a5f'; x.lineWidth = w; for (const [a, b] of [[-22, -34], [22, -34], [-15, -52], [17, -52], [2, -58]]) { x.beginPath(); x.moveTo(2, -40); x.quadraticCurveTo(a * .6, b - 6, a, b + 4); x.stroke(); } } };
  const tree = () => { x.strokeStyle = INK; x.lineWidth = 6; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -10); x.stroke(); fill('#4c9a5a', () => x.ellipse(0, -21, 14, 13, 0, 0, TAU)); };
  const pine = () => { x.strokeStyle = INK; x.lineWidth = 6; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -12); x.stroke(); fill('#2f7f55', () => { x.moveTo(-13, -8); x.lineTo(0, -40); x.lineTo(13, -8); x.closePath(); }); };
  const condo = (w, h, c) => { fill(c, () => x.rect(-w / 2, -h, w, h)); x.fillStyle = 'rgba(10,58,68,.45)'; for (let q = 8; q < h - 6; q += 9) x.fillRect(-w / 2 + 5, -h + q, w - 10, 3.5); };
  const house = c => { fill('#fff6e0', () => x.rect(-13, -16, 26, 16)); fill(c, () => { x.moveTo(-18, -15); x.lineTo(0, -31); x.lineTo(18, -15); x.closePath(); }); fill(INK, () => x.rect(-3, -9, 6, 9)); };
  const sail = c => { fill(c, () => { x.moveTo(2, -40); x.lineTo(2, -8); x.lineTo(24, -8); x.closePath(); }); fill('#fff', () => { x.moveTo(-3, -34); x.lineTo(-3, -8); x.lineTo(-18, -8); x.closePath(); }); fill('#e4492b', () => { x.moveTo(-22, -4); x.lineTo(26, -4); x.lineTo(17, 8); x.lineTo(-14, 8); x.closePath(); }); };
  const pier = (a, b, c, e) => { const p = P(a, b), t = P(c, e); x.strokeStyle = INK; x.lineWidth = 8 * k; x.beginPath(); x.moveTo(...p); x.lineTo(...t); x.stroke(); x.strokeStyle = '#d8dcd6'; x.lineWidth = 4.5 * k; x.stroke(); };
  const bridge = (a, b, c, e, up, n) => { const [ax, ay] = P(a, b), [bx, by] = P(c, e), at = t => [ax + (bx - ax) * t, ay + (by - ay) * t - Math.sin(t * Math.PI) * up * k]; x.strokeStyle = INK; x.lineWidth = 4 * k; if (up) for (let i = 1; i < n; i++) { const [m, o] = at(i / n); x.beginPath(); x.moveTo(m, o); x.lineTo(m, ay + (by - ay) * i / n + 7 * k); x.stroke(); } for (const [w, col] of [[10, INK], [6, '#f7f3e4']]) { x.strokeStyle = col; x.lineWidth = w * k; x.beginPath(); for (let i = 0; i <= 20; i++) x.lineTo(...at(i / 20)); x.stroke(); } };
  /* the beach side: the City Pier with the big wheel, the county pier, condo towers along the sand */
  pier(476, 524, 462, 548); pier(619, 618, 605, 642);
  S(487, 512, .62, () => { x.strokeStyle = INK; x.lineWidth = 7; x.beginPath(); x.moveTo(-14, 0); x.lineTo(0, -36); x.lineTo(14, 0); x.stroke(); x.lineWidth = 9; x.beginPath(); x.arc(0, -36, 28, 0, TAU); x.stroke(); x.strokeStyle = '#fff'; x.lineWidth = 4; x.stroke(); x.lineWidth = 2; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 6; x.beginPath(); x.moveTo(-Math.cos(a) * 27, -36 - Math.sin(a) * 27); x.lineTo(Math.cos(a) * 27, -36 + Math.sin(a) * 27); x.stroke(); } });
  [[655, 638, 17, 34, '#ffd9b8'], [672, 650, 15, 44, '#cfe8ee'], [690, 662, 17, 30, '#fff6e0'], [764, 714, 15, 38, '#ffd0c4'], [782, 728, 16, 28, '#cfe8ee'], [595, 594, 15, 30, '#fff6e0']].forEach(([u, v, w, h, c]) => S(u, v, .8, () => condo(w, h, c)));
  /* woods north of the beach, pines at the state park, houses in town */
  [[600, 455], [640, 535], [700, 470], [730, 440], [760, 470], [790, 590], [710, 540], [350, 380], [470, 420], [520, 350], [500, 250], [960, 330], [1010, 260], [900, 200], [1040, 330], [1380, 560], [1390, 470], [1120, 870], [1170, 910], [1230, 960], [1080, 860], [1330, 980]].forEach(([u, v], i) => S(u, v, .62, i % 3 ? pine : tree));
  [[884, 806], [896, 816], [872, 793], [945, 868], [965, 880]].forEach(([u, v]) => S(u, v, .5, pine));
  [[1026, 640, '#0e7480'], [1066, 690, '#e4492b'], [1092, 640, '#ffc93c'], [1180, 700, '#e4492b'], [1210, 520, '#0e7480'], [1100, 440, '#e4492b'], [1210, 440, '#ffc93c'], [1360, 760, '#0e7480'], [1290, 740, '#ffc93c'], [885, 728, '#0e7480'], [800, 685, '#ffc93c']].forEach(([u, v, c]) => S(u, v, .62, () => house(c)));
  [[1370, 640], [1290, 440], [1060, 660], [1240, 700], [740, 662]].forEach(([u, v]) => S(u, v, .6, palm));
  bridge(858, 622, 912, 630, 15, 7); bridge(1184, 306, 1160, 398, 0, 0); bridge(1322, 850, 1258, 918, 0, 0);
  /* the paddle from the marina out to Shell Island */
  shape([[992, 700], [985, 740], [990, 800], [975, 838], [962, 856]]); x.strokeStyle = 'rgba(255,246,220,.95)'; x.lineWidth = 3 * k; x.setLineDash([1, 8 * k]); x.stroke(); x.setLineDash([]);
  (slim ? [[1075, 800, .55, '#fff'], [720, 1200, .9, '#ffc93c']] : [[660, 850, .95, '#ffc93c'], [905, 580, .5, '#f6e3a8']]).forEach(([u, v, z, c]) => S(u, v, z, () => sail(c)));
  const dolphin = () => fill('#7fa6b8', () => { x.moveTo(-26, 6); x.quadraticCurveTo(-10, -22, 16, -8); x.lineTo(30, 0); x.quadraticCurveTo(16, 2, 12, 2); x.quadraticCurveTo(-4, -6, -16, 10); x.lineTo(-30, 14); x.closePath(); x.moveTo(-4, -13); x.lineTo(-8, -26); x.lineTo(6, -14); });
  if (slim) S(850, 1150, .7, dolphin); else { S(400, 800, .85, dolphin); S(440, 830, .68, dolphin); }
  S(slim ? 495 : 385, slim ? 1200 : 900, slim ? .9 : 1, () => { fill('#f6e3a8', () => x.arc(0, 0, 25, 0, TAU)); for (let i = 0; i < 4; i++) { x.save(); x.rotate(i * Math.PI / 2); fill(i ? '#0e7480' : '#e4492b', () => { x.moveTo(0, -22); x.lineTo(6, 0); x.lineTo(-6, 0); x.closePath(); }); x.restore(); } x.fillStyle = '#f6e3a8'; x.font = 'bold 19px "Courier Prime",monospace'; x.textAlign = 'center'; x.strokeStyle = INK; x.lineWidth = 5; x.strokeText('N', 0, -31); x.fillText('N', 0, -31); });
  /* the same beach time as the header */
  const sky = document.getElementById('hero').dataset.sky;
  if (sky !== 'day') { x.globalCompositeOperation = 'multiply'; x.fillStyle = sky === 'night' ? '#7d93c4' : '#ffd6b0'; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over'; }
  /* a line from each pin to its real spot */
  for (const s of Object.values(SPOTS)) { const p = P(...(slim ? s.slim : s.wide)), t = P(...s.at); for (const [w, c] of [[5.5, INK], [2.6, '#ffc93c']]) { x.strokeStyle = c; x.lineWidth = w * Math.max(k, .8); x.beginPath(); x.moveTo(...p); x.lineTo(...t); x.stroke(); } }
  for (const s of Object.values(SPOTS)) { const t = P(...s.at); x.fillStyle = INK; x.beginPath(); x.arc(...t, 6 * Math.max(k, .8), 0, TAU); x.fill(); x.fillStyle = '#ff6a45'; x.beginPath(); x.arc(...t, 3.8 * Math.max(k, .8), 0, TAU); x.fill(); }
  /* names, with an edge so they read on land and water, day and night */
  const name = (u, v, t, z, a, c) => { x.save(); x.translate(...P(u, v)); x.rotate(a || 0); x.font = `bold ${z}px "American Typewriter","Courier Prime",monospace`; x.textAlign = 'center'; x.strokeStyle = c ? 'rgba(10,58,68,.85)' : INK; x.lineWidth = z * .28; x.strokeText(t, 0, 0); x.fillStyle = c || '#fff6dc'; x.fillText(t, 0, 0); x.restore(); }, z = slim ? 11 : 15 * k, big = slim ? Math.min(18, W * .043) : 27 * k;
  if (slim) { name(655, 1085, 'Panama City Beach', big); name(1117, 752, 'Panama City', big); name(690, 318, 'West Bay', z); name(960, 592, 'Hathaway Bridge', z * .85); name(1135, 1108, 'Shell Island', z); name(1000, 1235, 'Gulf', big, 0, '#d6f5ee'); }
  else { name(700, 742, 'Panama City Beach', big, .62); name(1332, 578, 'Panama City', big); name(890, 602, 'Hathaway Bridge', z * .8); name(1062, 928, 'Shell Island', z * .9, .42); name(646, 447, 'West Bay', z * .8, 0, '#d6f5ee'); name(1052, 782, 'St. Andrews Bay', z * .8, 0, '#d6f5ee'); name(600, 895, 'Gulf', big, 0, '#d6f5ee'); name(940, 662, 'St. Andrews', z * .85); }
  box.classList.toggle('slim', slim);
}

const esc = t => String(t).replace(/[&<>"']/g, m => '&#' + m.charCodeAt(0) + ';');
const SLIM_H = () => slimBox() && box.clientWidth ? box.clientHeight / box.clientWidth : 1.45;
function drawPins() {
  const has = g => { try { return +localStorage.getItem('850.' + g.slug + '.best') > 0; } catch (e) { return false; } };
  pins.innerHTML = GAMES.filter(g => SPOTS[g.slug]).map(g => { const f = (p, v, h) => [(p[0] - v[0]) / v[2], (p[1] - v[1]) / (v[2] * h)], a = f(SPOTS[g.slug].wide, VIEW.wide, 1 / 2.05), b = f(SPOTS[g.slug].slim, VIEW.slim, SLIM_H()); return `<a class="pin${has(g) ? ' got' : ''}" href="games/${g.slug}/index.html" title="${esc(g.blurb)}" style="--x:${a[0] * 100}%;--y:${a[1] * 100}%;--sx:${b[0] * 100}%;--sy:${b[1] * 100}%"><img src="games/${g.slug}/cover.jpg" alt="" loading="lazy" width="64" height="64" style="object-position:${g.focus || '50%'}"><b>${esc(g.title)}</b>${has(g) ? '<i aria-label="You have a score here">★</i>' : ''}</a>`; }).join('');
}
const all = () => { drawPins(); paint(); };
addEventListener('pageshow', e => { if (e.persisted) all(); });
let w = 0;
if (window.ResizeObserver) new ResizeObserver(() => { if (box.clientWidth !== w) { w = box.clientWidth; drawPins(); paint(); } }).observe(box);
if (document.fonts && document.fonts.load) document.fonts.load('bold 16px "Courier Prime"').then(paint, () => { /* the fallback font is fine */ });
all();
}
