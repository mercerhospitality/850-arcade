/* Home page for the 850 Arcade: game cards, Hall of Fame and lobby music.
   Games save their best score as 850.<slug>.best. The Hall of Fame keeps who set it. */
{
const $ = id => document.getElementById(id);
const get = (k, d) => { try { const v = localStorage.getItem('850.' + k); return v == null ? d : v; } catch (e) { return d; } };
const put = (k, v) => { try { localStorage.setItem('850.' + k, v); } catch (e) { /* storage blocked */ } };
const esc = t => String(t).replace(/[&<>"']/g, m => '&#' + m.charCodeAt(0) + ';');
const best = g => Math.round(+get(g.slug + '.best', 0)) || 0;
const show = (g, v) => (g.money ? '$' : '') + v.toLocaleString();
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

/* ---- Game cards ---- */
const SECTIONS = [
  ['standrews', 'St. Andrews', 'Kayaks, pub kicks, coffee and ice cream down by the marina.'],
  ['850', 'All over the 850', 'Bridges, back roads and beach traffic.'],
];
const card = g => `<a class="card" href="${link(g)}"><img src="games/${g.slug}/cover.jpg" alt="" loading="lazy" width="800" height="450"><span class="tag ${g.vibe === 'rowdy' ? 'rowdy' : ''}">${g.vibe === 'rowdy' ? 'Rowdy' : 'All ages'}</span><div><h3>${esc(g.title)}</h3><span class="place">${esc(g.place)}</span><p>${esc(g.blurb)}</p><div class="ft"><span>${best(g) ? esc(g.scoreLabel || 'Best') + ': ' + show(g, best(g)) : 'Not played yet'}</span><span class="play">Play</span></div></div></a>`;
function drawGames() {
  $('games').innerHTML = SECTIONS.map(([key, title, sub]) => {
    const list = GAMES.filter(g => (g.group === 'standrews' ? 'standrews' : '850') === key);
    return list.length ? `<h2 class="sec">${title}</h2><p class="sub">${sub}</p><div class="grid">${list.map(card).join('')}</div>` : '';
  }).join('');
}
$('emb').onclick = () => { if (GAMES.length) location.href = link(GAMES[Math.floor(Math.random() * GAMES.length)]); };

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
addEventListener('click', e => { if (!e.target.closest('#music, .card, #emb')) playSong(); });
document.addEventListener('visibilitychange', () => { if (song) playSong(); });
label();

const draw = () => { drawFame(); drawGames(); };
addEventListener('pageshow', e => { if (e.persisted) draw(); });
draw();
}
