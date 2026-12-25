/* Home page for the 850 Arcade: game cards, Hall of Fame and lobby music.
   Games save their best score as 850.<slug>.best. The Hall of Fame keeps who set it. */
{
const $ = id => document.getElementById(id);
const get = (k, d) => { try { const v = localStorage.getItem('850.' + k); return v == null ? d : v; } catch (e) { return d; } };
const put = (k, v) => { try { localStorage.setItem('850.' + k, v); } catch (e) { /* storage blocked */ } };
const esc = t => String(t).replace(/[&<>"']/g, m => '&#' + m.charCodeAt(0) + ';');
const best = g => Math.round(+get(g.slug + '.best', 0)) || 0;
const show = (g, v) => (g.money ? '$' : '') + v.toLocaleString();
const focus = g => g.focus || '50%'; // which part of the cover to keep when it is cropped, set in game.json
const link = g => 'games/' + g.slug + '/index.html';

/* ---- Hall of Fame ---- */
let fame = {};
function loadFame() { try { fame = JSON.parse(get('fame', '{}')) || {}; } catch (e) { fame = {}; } }
const unsigned = () => GAMES.filter(g => best(g) > ((fame[g.slug] || {}).score || 0));
function sign(name) {
  unsigned().forEach(g => { fame[g.slug] = { name, score: best(g), at: Date.now() }; });
  put('fame', JSON.stringify(fame));
}
function drawFame() {
  loadFame();
  const name = get('name', '');
  if (name) sign(name);
  const fresh = unsigned();
  $('sign').hidden = !fresh.length;
  if (fresh.length) $('signmsg').textContent = fresh.length === 1 ? 'New best in ' + fresh[0].title + ': ' + show(fresh[0], best(fresh[0])) + '. Who did it?' : 'New bests in ' + fresh.length + ' games. Who did it?';
  $('rename').hidden = !name;
  const rows = GAMES.filter(g => fame[g.slug]);
  $('famemsg').textContent = rows.length ? 'Top score in each game on this device.' : fresh.length ? '' : 'Nobody up here yet. Play a game and hang your name first.';
  $('board').innerHTML = rows.map(g => `<li><span>${esc(g.title)}</span><b>${esc(fame[g.slug].name)}</b><i>${show(g, fame[g.slug].score)}</i></li>`).join('');
}
$('sign').addEventListener('submit', e => {
  e.preventDefault();
  const name = $('who').value.replace(/\s+/g, ' ').trim();
  if (!name) { $('who').focus(); return; }
  put('name', name);
  sign(name);
  drawFame();
});
/* the next player on this device signs for themselves; names already up stay up */
$('rename').onclick = () => {
  put('name', '');
  $('rename').hidden = true;
  $('famemsg').textContent = 'Next new best will ask for a name.';
};

/* ---- Local rank: how many of the games have a score on this device ---- */
const RANKS = [[0, 'Tourist'], [2, 'Snowbird'], [5, 'Weekend Local'], [8, 'Local'], [10, 'Old Salt'], [Infinity, 'Legend of the 850']];
function drawRank() {
  const n = GAMES.filter(g => best(g)).length, all = n > 0 && n === GAMES.length;
  let i = 0;
  while (i < RANKS.length - 2 && n >= RANKS[i + 1][0]) i++;
  if (all) i = RANKS.length - 1;
  const need = i === RANKS.length - 2 ? GAMES.length : all ? 0 : RANKS[i + 1][0];
  $('rank').textContent = RANKS[i][1];
  $('ranknext').textContent = all ? 'A score in every game. Nothing left to prove.' : `${n} of ${GAMES.length} games scored. ${need - n} more for ${RANKS[i + 1][1]}.`;
  $('pips').innerHTML = GAMES.map(g => `<i class="${best(g) ? 'on' : ''}"></i>`).join('');
}

/* ---- Today's dare: the same game for everyone each day, done when the score goes up ---- */
const dayNo = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
function drawDare() {
  if (!GAMES.length) { $('dare').hidden = true; return; }
  const day = dayNo(), g = GAMES[(day * 4) % GAMES.length];
  let d = {};
  try { d = JSON.parse(get('dare', '{}')) || {}; } catch (e) { /* start over */ }
  if (d.day !== day || d.slug !== g.slug) d = { day, slug: g.slug, from: best(g), done: false, last: d.done ? d.day : d.last, run: d.run || 0 };
  if (!d.done && best(g) > d.from) { d.done = true; d.run = d.last === day - 1 ? d.run + 1 : 1; }
  put('dare', JSON.stringify(d));
  $('dare').href = link(g);
  $('dareimg').src = 'games/' + g.slug + '/cover.jpg';
  $('dareimg').style.objectPosition = focus(g);
  $('darek').textContent = d.done ? 'Dare done' + (d.run > 1 ? ', ' + d.run + ' days running' : '') : 'Today\'s dare';
  $('dareh').textContent = g.title;
  $('darep').textContent = d.done ? `You're at ${show(g, best(g))}. New dare tomorrow.` : d.from ? `Beat your ${show(g, d.from)}.` : 'Put a first score on the board.';
  $('dareb').textContent = d.done ? 'Again' : 'Go';
  $('dare').classList.toggle('done', d.done);
}

/* ---- The header keeps beach time: day, sunset or night ---- */
const RAYS = { day: ['#0e7480', '#16909a'], sunset: ['#c9503f', '#e8734a'], night: ['#122b4a', '#1a3a60'] };
function drawSky() {
  const h = new Date().getHours(), sky = h >= 6 && h < 17 ? 'day' : h >= 17 && h < 20 ? 'sunset' : 'night';
  if ($('hero').dataset.sky === sky) return;
  $('hero').dataset.sky = sky;
  const g = document.querySelector('.rays').getContext('2d'), r = 600;
  g.fillStyle = RAYS[sky][0]; g.fillRect(0, 0, 2 * r, 2 * r); g.fillStyle = RAYS[sky][1]; g.beginPath();
  for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12 - Math.PI / 2; g.moveTo(r, r); g.arc(r, r, r * 1.5, a, a + Math.PI / 24); }
  g.fill();
}
// Nothing in the banner moves while it is scrolled out of view.
if (window.IntersectionObserver) new IntersectionObserver(e => $('hero').classList.toggle('still', !e[e.length - 1].isIntersecting)).observe($('hero'));

/* ---- What's new: each game.json has a "news" line. It shows on games this player already has
   a score in, until they open that game again. Games they haven't tried keep the blurb that explains them. ---- */
let seen = {};
function loadSeen() {
  try { seen = JSON.parse(get('seen', '{}')) || {}; } catch (e) { seen = {}; }
}
const isNew = g => !!g.news && best(g) > 0 && seen[g.slug] !== g.news;
function opened(slug) {
  const g = GAMES.find(o => o.slug === slug);
  if (g && g.news && seen[slug] !== g.news) { seen[slug] = g.news; put('seen', JSON.stringify(seen)); }
}
addEventListener('click', e => { const a = e.target.closest('a[href^="games/"]'); if (a) opened(a.getAttribute('href').split('/')[1]); }, true);
function drawNews() {
  const n = GAMES.filter(isNew).length;
  $('news').hidden = !n;
  $('newsn').textContent = n === 1 ? 'In a game you play' : `In ${n} of your games`;
}

/* ---- Game cards ---- */
const SECTIONS = [
  ['standrews', 'St. Andrews', 'Kayaks, pub kicks, coffee and ice cream down by the marina.'],
  ['850', 'All over the 850', 'Bridges, back roads and beach traffic.'],
];
const card = g => `<a class="card" href="${link(g)}"><img src="games/${g.slug}/cover.jpg" alt="" loading="lazy" width="800" height="450" style="object-position:${focus(g)}"><span class="tag ${g.vibe === 'rowdy' ? 'rowdy' : ''}">${g.vibe === 'rowdy' ? 'Rowdy' : 'All ages'}</span><div><h3>${esc(g.title)}</h3><span class="place">${esc(g.place)}</span>${isNew(g) ? `<p class="news"><b>New</b> ${esc(g.news)}</p>` : `<p>${esc(g.blurb)}</p>`}<div class="ft"><span>${best(g) ? esc(g.scoreLabel || 'Best') + ': ' + show(g, best(g)) : 'Not played yet'}</span><span class="play">Play</span></div></div></a>`;
function drawGames() {
  $('games').innerHTML = SECTIONS.map(([key, title, sub]) => {
    const list = GAMES.filter(g => (g.group === 'standrews' ? 'standrews' : '850') === key);
    return list.length ? `<h2 class="sec">${title}</h2><p class="sub">${sub}</p><div class="grid">${list.map(card).join('')}</div>` : '';
  }).join('');
}
$('emb').onclick = () => { if (GAMES.length) { const g = GAMES[Math.floor(Math.random() * GAMES.length)]; opened(g.slug); location.href = link(g); } };

/* ---- Lobby music: on by default, starts with the first tap, remembers Music off ---- */
const SONGS = ['lobby-neon-marina', 'lobby-high-score', 'lobby-select-your-slice', 'st-andrews-bossa'];
let song = null, at = Math.floor(Math.random() * SONGS.length), musicOn = get('music', 'on') !== 'off';
function label() { $('music').textContent = musicOn ? 'Music on' : 'Music off'; $('music').setAttribute('aria-pressed', String(musicOn)); }
function playSong() {
  if (!musicOn || document.hidden) { if (song) song.pause(); return; }
  if (!song) {
    song = new Audio('music/' + SONGS[at] + '.mp3');
    song.volume = 0.4;
    song.onended = () => { at = (at + 1) % SONGS.length; song.src = 'music/' + SONGS[at] + '.mp3'; playSong(); };
  }
  if (song.paused) song.play().catch(() => { /* waits for the next tap */ });
}
$('music').onclick = () => { musicOn = !musicOn; put('music', musicOn ? 'on' : 'off'); label(); playSong(); };
addEventListener('click', e => { if (!e.target.closest('#music, .card, .pin, #emb')) playSong(); });
document.addEventListener('visibilitychange', () => { if (song) playSong(); });
label();

const draw = () => { drawSky(); drawDare(); drawFame(); drawRank(); loadSeen(); drawNews(); drawGames(); };
addEventListener('pageshow', e => { if (e.persisted) draw(); });
draw();
}
