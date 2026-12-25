/* Goals and unlocks for the neighbor games. Loads after nb.js and before game.js.
   A game calls Goals.setup({ goals, gear, word, use }) once, then reports what happens with Goals.add and Goals.top.
   Three goals are open at a time. Every third goal finished unlocks the next look. Kept in this browser only. */
const Goals = (() => {
  const EACH = 3;
  let cfg = null, run = {}, fresh = [], box = null;
  const key = () => '850.' + SLUG + '.goals';
  let mem = { total: {}, done: [], on: 0, plays: 0 };

  const save = () => Store.set(key(), JSON.stringify(mem));
  /* a goal counts over every game played, or within one game when it has run: true */
  const count = g => (g.run ? run[g.key] : mem.total[g.key]) || 0;
  const open = () => cfg.goals.filter(g => !mem.done.includes(g.id)).slice(0, 3);
  const unlocked = i => i * EACH <= mem.done.length;

  function check() {
    for (const g of open()) {
      if (count(g) < g.n) continue;
      const had = cfg.gear.filter((_, i) => unlocked(i)).length;
      mem.done.push(g.id); fresh.push(g); save();
      const won = cfg.gear.findIndex((_, i) => i >= had && unlocked(i));
      cfg.say('Goal: ' + g.text, won > 0 ? 'Unlocked: ' + cfg.gear[won].name : '');
      Snd.chime([659, 880, 1319]);
    }
  }
  function add(k, n = 1) { if (!cfg) return; run[k] = (run[k] || 0) + n; mem.total[k] = (mem.total[k] || 0) + n; check(); }
  /* for a height or a streak: keeps the largest value seen */
  function top(k, v) { if (!cfg || v <= (run[k] || 0)) return; run[k] = v; mem.total[k] = Math.max(mem.total[k] || 0, v); check(); }

  /* ---------- the panel on the start and end screens ---------- */
  function row(g, done) {
    const li = document.createElement('li'), at = Math.min(g.n, done ? g.n : Math.floor(count(g)));
    li.className = done ? 'done' : '';
    const t = document.createElement('span'), b = document.createElement('b'), m = document.createElement('i');
    t.textContent = g.text; b.textContent = done ? 'Done' : num(at) + ' / ' + num(g.n); m.style.width = at / g.n * 100 + '%';
    li.append(t, b, m);
    return li;
  }
  function show() {
    if (!box) { box = document.createElement('div'); box.className = 'goals'; $('go').before(box); }
    box.replaceChildren();
    const list = document.createElement('ul');
    for (const g of fresh) list.append(row(g, true));
    for (const g of open()) if (list.children.length < 3) list.append(row(g));
    if (list.children.length) box.append(list);
    const shelf = document.createElement('div'), note = document.createElement('p');
    shelf.className = 'gear'; shelf.setAttribute('role', 'group'); shelf.setAttribute('aria-label', cfg.gearName);
    const tell = i => {
      const left = i * EACH - mem.done.length;
      note.textContent = left > 0 ? cfg.gear[i].name + ': finish ' + left + ' more goal' + (left > 1 ? 's' : '') : cfg.gearName + ': ' + cfg.gear[i].name;
    };
    cfg.gear.forEach((g, i) => {
      const b = document.createElement('button'), cv = document.createElement('canvas'), d = Math.min(3, devicePixelRatio || 1);
      b.type = 'button'; b.className = 'look'; cv.width = cv.height = 44 * d;
      const x = cv.getContext('2d'); x.scale(d, d); x.translate(22, 22); g.draw(x);
      const has = unlocked(i);
      if (!has) { x.setTransform(d, 0, 0, d, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(12,22,32,.72)'; x.fillRect(0, 0, 44, 44); x.globalCompositeOperation = 'source-over'; lock(x); }
      b.append(cv); b.setAttribute('aria-label', g.name + (has ? '' : ', locked')); b.setAttribute('aria-pressed', String(has && mem.on === i));
      b.onclick = () => {
        tell(i);
        if (!has) return;
        mem.on = i; save(); cfg.use(i); Snd.on(); Snd.tone(660, 0.1, { type: 'sine', vol: 0.06 });
        shelf.querySelectorAll('button').forEach((q, k) => q.setAttribute('aria-pressed', String(k === i)));
      };
      shelf.append(b);
    });
    tell(mem.on);
    const how = document.createElement('button');
    how.type = 'button'; how.className = 'rulesB'; how.textContent = 'How to play';
    how.onclick = () => { how.textContent = document.body.classList.toggle('rules') ? 'Show goals' : 'How to play'; };
    document.body.classList.remove('rules');
    box.append(shelf, note, how);
    document.body.classList.toggle('back', mem.plays > 0);
  }
  function lock(x) {
    x.fillStyle = x.strokeStyle = '#fff'; x.lineWidth = 2.5;
    x.beginPath(); x.arc(22, 20, 4.5, Math.PI, 0); x.stroke();
    x.fillRect(15.5, 20, 13, 10);
  }

  return {
    add, top,
    setup(c) {
      cfg = c;
      try { mem = Object.assign(mem, JSON.parse(Store.get(key()))); } catch (e) { /* first visit */ }
      if (!cfg.gear[mem.on] || !unlocked(mem.on)) mem.on = 0;
      cfg.use(mem.on); show();
    },
    begin() { run = {}; fresh = []; },
    end() { mem.plays++; save(); document.body.classList.add('ended'); show(); },
    get on() { return mem.on; },
  };
})();
