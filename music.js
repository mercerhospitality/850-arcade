/* Songs for the 850 games (made in Suno, files in music/). build.py adds this script to each game page.
   It starts on the first tap, follows the game's sound button and gets quieter between rounds.
   Games built on kit850.js have their synth tunes swapped for these; others just get a playlist. */
(() => { // a function, so a game can reuse any name in here
const SONGS = {
  'florida-man': { play: ['spin-wheel', 'prep-2', 'catch'], boss: ['prep-revenge'] },
  'salty-st-andrews': { play: ['scratch-treasure', 'season-empire', 'build-destiny'], boss: ['rush-dungeon'] },
  'highway-98': { play: ['dash-quest', 'lobby-insert-slice', 'eighteen-duel'] },
  'fry-thief': { play: ['catch', 'toss', 'lobby-select-your-slice'] },
  'hold-my-cooler': { play: ['dough-legends', 'stack-tower', 'dash'] },
  'gator-putt': { play: ['eighteen', 'memory-mushrooms', 'cellar-lounge'] },
  'pier-pressure': { play: ['lobby-neon-marina', 'peel-temple', 'router-realm'] },
};
const me = document.currentScript, base = new URL('music/', me.src).href;
const slug = (location.pathname.match(/games\/([^/]+)\//) || [])[1];
const set = SONGS[slug] || { play: ['lobby-neon-marina', 'toss', 'lobby-high-score'] };
const FULL = 0.42, LOW = 0.2;
const el = new Audio();
el.preload = 'auto';
let list = 'play', at = Math.floor(Math.random() * set.play.length), level = LOW, want = false, gain = null, ctx = null, now = 0, timer = 0, share = 1;

/* iPhones ignore volume on audio elements, so there the song goes through a gain node */
el.volume = 0.5;
const fixedVolume = el.volume !== 0.5;
const setLevel = v => { v *= share; if (gain) gain.gain.value = v; else el.volume = v; };
function fade(to) {
  level = to;
  clearInterval(timer);
  timer = setInterval(() => { now += (level - now) * 0.18; if (Math.abs(level - now) < 0.01) { now = level; clearInterval(timer); } setLevel(now); }, 40);
}
const isMuted = () => typeof muted !== 'undefined' && !!muted;
function load(name) { el.src = base + name + '.mp3'; }
function sync() {
  if (!want || isMuted() || document.hidden) { el.pause(); return; }
  if (el.paused) { const p = el.play(); if (p) p.catch(() => { /* waits for the next tap */ }); }
}
function pick(which) {
  const next = set[which] ? which : 'play';
  if (next !== list) { list = next; at = 0; load(set[list][0]); }
  sync();
}
el.onended = () => { at = (at + 1) % set[list].length; load(set[list][at]); sync(); };

function wake() {
  if (fixedVolume && !ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); gain = ctx.createGain(); gain.connect(ctx.destination); ctx.createMediaElementSource(el).connect(gain); } catch (e) { gain = null; }
  }
  if (ctx && ctx.state !== 'running') ctx.resume();
  if (!want) { want = true; fade(level); }
  sync();
}
load(set.play[at]);
for (const ev of ['pointerup', 'click', 'keydown']) addEventListener(ev, () => { if (!want || el.paused) wake(); }, true);
document.addEventListener('visibilitychange', sync);
/* the sound button lives in the game, so look at its setting now and then */
setInterval(() => { if (want && !el.ended && el.paused !== (isMuted() || document.hidden)) sync(); }, 300);

if (typeof Music !== 'undefined' && Music && Music.play && Music.stop) {
  let playing = false;
  /* a second tune before the first one stops means the boss just walked in */
  Music.play = () => { pick(playing && set.boss ? 'boss' : 'play'); playing = true; fade(FULL); };
  Music.stop = () => { playing = false; fade(LOW); };
} else level = 0.3;
/* the player's own music volume, 0 to 1 */
window.arcadeMusic = { volume(v) { share = v; setLevel(now); }, get state() { return { src: el.src.split('/').pop(), paused: el.paused, time: el.currentTime, level }; } };
})();
