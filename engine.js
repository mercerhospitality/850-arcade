// Car engine sounds shared by the driving games. Each engine is drawn as single exhaust pops,
// a slow loop and a fast loop, and the two are blended as the revs climb.
// To use a recording instead, put it in FILES: one steady engine at a medium speed, no revving.
(() => {
  const FILES = {}; // for example { car: '../../sfx/engine-car.mp3' }
  // lo and hi: pops per second at idle and flat out. ring: exhaust pitches. uneven: how lumpy the pops are.
  const KIND = {
    car:   { lo: 34, hi: 122, cyl: 4, ring: [118, 260, 520], decay: 62, uneven: .16, hiss: .10, level: 1 },
    sport: { lo: 40, hi: 158, cyl: 6, ring: [140, 330, 690], decay: 70, uneven: .10, hiss: .12, level: 1 },
    truck: { lo: 25, hi: 88,  cyl: 8, ring: [72, 165, 330],  decay: 38, uneven: .38, hiss: .10, level: 1.15 },
    buggy: { lo: 36, hi: 128, cyl: 4, ring: [165, 370, 610], decay: 74, uneven: .24, hiss: .14, level: .9 },
    small: { lo: 38, hi: 132, cyl: 1, ring: [230, 420, 760], decay: 95, uneven: .10, hiss: .08, level: .7 }
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const made = new WeakMap();

  function draw(ac, K, rate) {
    const sr = ac.sampleRate, pops = Math.max(K.cyl * 2, Math.round(rate * 1.6 / K.cyl) * K.cyl), n = Math.round(pops / rate * sr);
    const buf = ac.createBuffer(1, n, sr), d = buf.getChannelData(0);
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const cyl = []; for (let i = 0; i < K.cyl; i++) cyl.push([1 - rnd() * K.uneven, (rnd() - .5) * K.uneven * .35]);
    const len = Math.min(n, Math.round(sr * 6 / K.decay));
    for (let p = 0; p < pops; p++) {
      const c = cyl[p % K.cyl], amp = c[0] * (.94 + rnd() * .12), at = Math.round((p + c[1] + (rnd() - .5) * .03) * sr / rate);
      let ns = 0;
      for (let i = 0; i < len; i++) {
        const t = i / sr, on = Math.min(1, t * 700); ns += (rnd() * 2 - 1 - ns) * .12;
        let v = 0; for (let k = 0; k < 3; k++) v += Math.sin(6.2832 * K.ring[k] * t) * [.8, .75, .4][k] * Math.exp(-t * K.decay * (1 + k * .7));
        d[(((at + i) % n) + n) % n] += amp * on * (v + ns * K.hiss * 4 * Math.exp(-t * K.decay * 1.6)); // wraps, so the loop has no seam
      }
    }
    let sum = 0, mean = 0; for (let i = 0; i < n; i++) mean += d[i]; mean /= n;
    for (let i = 0; i < n; i++) { d[i] -= mean; sum += d[i] * d[i]; }
    const g = .25 / Math.sqrt(sum / n); for (let i = 0; i < n; i++) d[i] *= g;
    return buf;
  }
  function loops(ac, kind) {
    let m = made.get(ac); if (!m) made.set(ac, m = {});
    if (m[kind]) return m[kind];
    const K = KIND[kind], a = K.lo * 1.25, b = K.hi * .72, L = m[kind] = { low: draw(ac, K, a), high: draw(ac, K, b), a, b, file: null };
    if (FILES[kind]) fetch(FILES[kind]).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(x => new Promise((ok, no) => ac.decodeAudioData(x, ok, no))).then(f => { L.file = f; L.v = 1; }).catch(() => {});
    return L;
  }

  window.Engine850 = function (ac, dest) {
    const out = ac.createGain(), tone = ac.createBiquadFilter(), body = ac.createBiquadFilter();
    out.gain.value = 0; tone.type = 'lowpass'; tone.frequency.value = 500; tone.Q.value = .5;
    body.type = 'peaking'; body.frequency.value = 170; body.gain.value = 3; body.Q.value = .8;
    // no deep hum: computer speakers turn it into a drone
    const cut = ac.createBiquadFilter(); cut.type = 'highpass'; cut.frequency.value = 140; cut.Q.value = .5;
    tone.connect(body); body.connect(cut); cut.connect(out); out.connect(dest);
    let kind = '', ver = 0, L = null, parts = [], rpm = 0, load = 0, last = ac.currentTime, gear = 0, dip = 0;
    const start = (buf) => { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(tone); s.start(); return { s, g }; };
    function use(k) {
      const old = parts, t = ac.currentTime; kind = k; L = loops(ac, k); ver = L.v || 0;
      for (const p of old) { p.g.gain.setTargetAtTime(0, t, .03); p.s.stop(t + .2); }
      parts = L.file ? [start(L.file)] : [start(L.low), start(L.high)];
    }
    return {
      out,
      // rev and load run 0 to 1. Give speed (0 to 1 of top speed) instead of rev and it works through the gears itself.
      set(o) {
        const t = ac.currentTime, dt = clamp(t - last, 0, .1), K = KIND[o.kind] || KIND.car; last = t;
        if (o.kind !== kind || (L.v || 0) !== ver) use(KIND[o.kind] ? o.kind : 'car');
        let rev = o.rev;
        if (rev == null) {
          const G = [0, .2, .42, .68, 1.02], s = clamp(o.speed, 0, 1.3);
          while (gear < 3 && s > G[gear + 1]) { gear++; dip = .16; }
          while (gear > 0 && s < G[gear] - .05) gear--;
          rev = clamp((gear ? .34 : .04) + (s - G[gear]) / (G[gear + 1] - G[gear]) * (gear ? .5 : .74), 0, 1);
          if (s < .06) rev = Math.max(rev, o.load * .45);
        }
        dip = Math.max(0, dip - dt);
        const pull = dip > 0 ? .25 : clamp(o.load, 0, 1);
        rpm += (clamp(rev, 0, 1) - rpm) * (1 - Math.exp(-dt * (rev > rpm ? 7 : 4.5)));
        load += (pull - load) * (1 - Math.exp(-dt * 9));
        const wob = 1 + (Math.sin(t * 5.1) * .012 + Math.sin(t * 8.7) * .008) * (1 - rpm * .7);
        const f = K.lo * Math.pow(K.hi / K.lo, rpm) * wob, x = clamp((rpm - .25) / .5, 0, 1);
        if (L.file) { parts[0].s.playbackRate.setTargetAtTime((.62 + rpm * 1.1) * wob, t, .04); parts[0].g.gain.setTargetAtTime(1, t, .05); }
        else {
          parts[0].s.playbackRate.setTargetAtTime(f / L.a, t, .04); parts[1].s.playbackRate.setTargetAtTime(f / L.b, t, .04);
          parts[0].g.gain.setTargetAtTime(Math.cos(x * 1.5708), t, .05); parts[1].g.gain.setTargetAtTime(Math.sin(x * 1.5708), t, .05);
        }
        tone.frequency.setTargetAtTime(520 + rpm * 800 + load * 1000, t, .06);
        // easing off at a steady speed settles the engine down under the music
        out.gain.setTargetAtTime(o.vol * K.level * (.5 + load * .4 + rpm * .1), t, .07);
      },
      quiet() { out.gain.setTargetAtTime(0, ac.currentTime, .05); }
    };
  };
})();
