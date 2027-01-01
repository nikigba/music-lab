/* Groove mode: ride + vanishing backing + shrinking click + echo game + early/late tapping */
(function () {
  const $ = s => document.querySelector(s);
  const HOST = window.GrooveHost || null;   // another page (Melodies) can lend its own rhythms and tempo: { play, bpm(), pool() }
  const PLAYQ = HOST ? HOST.play : '#play';
  const KEY = HOST ? 'lab:groove-melody' : 'lab:groove';
  const S = Object.assign({ levels: true, level: 1, vanish: true, echo: true, click: '24', ride: true, swing: 62, judge: true, lat: 0, cal: false, bop: false, heads: false, play: false, bopWho: ['Charlie Parker', 'Sonny Stitt', 'Dizzy Gillespie'] }, (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } })());
  if (S.calV !== 2) { S.cal = false; S.lat = 0; S.calV = 2; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  // each level takes one more crutch away. drop = the backing goes silent on your turn
  const LEVELS = [
    { name: 'Easy rhythms, click on 2 & 4', click: '24', ride: true, easy: true },
    { name: 'Real rhythms from your tunes', click: '24', ride: true },
    { name: 'Click only on beat 4', click: '4', ride: true },
    { name: 'Silence on your turn', click: '4', ride: true, drop: true },
    { name: 'Click every 2 bars, silence on your turn', click: '8', ride: true, drop: true },
    { name: 'No ride, you hold the time', click: '8', ride: false, drop: true }];
  const lv = () => LEVELS[S.level - 1];
  // steps 4 and 5: a reminder to pick up the instrument, and one twist to try
  const NOTES = ['one note: home', 'one note: the 3rd (a chord tone)', 'one note: the 5th', 'one note you choose, the same all the way'];
  const TWISTS = ['Shift it one beat later.', 'Shift it one beat earlier.', 'Change the note each time you play it.', 'Play only the first half.', 'Play only the second half.', 'Add one extra note in the biggest gap.', 'End it one note early.'];
  const rnd = a => a[Math.floor(Math.random() * a.length)];
  function playPrompt() {
    R.round = (R.round || 0) + 1;
    let tw = null;
    if (R.round > 2 && Math.random() < .75) { do tw = rnd(TWISTS); while (tw === R.lastTw && TWISTS.length > 1); R.lastTw = tw; }
    return 'Pick up your instrument. Play that rhythm on ' + rnd(NOTES) + '.' + (tw ? ' Twist: ' + tw : '');
  }
  const bpm = () => HOST ? HOST.bpm() : (+$('#bpm').textContent || 100);

  document.head.insertAdjacentHTML('beforeend', `<style>
  #grooveBtn[aria-pressed=true]{background:var(--accbg);color:var(--acc);border-color:var(--acc)}
  body.groove .beats,body.groove .tstrip,body.groove #status,body.groove .hint,body.groove .tabs,body.groove .cards,body.groove #live,body.groove #tap,body.groove .keys{display:none!important}
  #groove{margin-top:14px}
  .glv{display:flex;align-items:center;justify-content:center;gap:12px;margin-bottom:8px;text-align:center}
  .glv b{display:block;color:var(--acc);font-size:15px}.glv span{display:block;color:var(--soft);font-size:13px}
  .glv .chip{min-width:40px;min-height:40px}
  .gdots{display:flex;justify-content:center;gap:10px;margin-bottom:10px}
  .gdots i{width:16px;height:16px;border-radius:50%;border:2px solid var(--dim)}.gdots i.y{background:var(--green);border-color:var(--green)}
  #gScore.pass,#gScore.fail{font-size:18px;font-weight:700;color:var(--green)}#gScore.fail{color:var(--red)}
  body.glevels .gman{display:none}
  .gnow{text-align:center;font-family:Fraunces,Georgia,serif;font-size:30px;font-weight:700;min-height:40px}
  .gsub{text-align:center;color:var(--mut);font-size:13.5px;min-height:20px}
  .lane{position:relative;height:86px;margin:12px 0 8px;border-radius:14px;background:#120f0d;border:1px solid var(--line);overflow:hidden}
  .lane i{position:absolute;display:block}
  .lane .bl{top:0;bottom:0;width:1px;background:var(--line)}
  .lane .head{top:0;bottom:0;width:2px;background:var(--acc)}
  .lane .tg2{top:16px;width:18px;height:18px;margin-left:-9px;border-radius:50%;border:2px solid var(--soft)}
  .lane .tp{top:50px;width:14px;height:14px;margin-left:-7px;border-radius:50%;background:var(--green)}
  .lane .tp.off{background:var(--red)}
  #pad{display:block;width:100%;height:150px;border-radius:20px;border:2px solid var(--acc);background:var(--accbg);color:var(--acc);font:700 22px Fraunces,Georgia,serif;touch-action:none;user-select:none;cursor:pointer}
  #pad:active{background:var(--acc);color:#1a130b}
  #gBar{display:flex;gap:8px;margin-top:8px}#gBar .chip{flex:1;min-height:48px}
  body.gfull{overflow:hidden}
  body.gfull #pad{position:fixed;inset:0;z-index:40;width:auto;height:auto;border-radius:0;border-width:1px}
  body.gfull #gNow,body.gfull #gSub,body.gfull #gScore,body.gfull #gPlay{position:fixed;left:0;right:0;z-index:42;pointer-events:none;margin:0;min-height:0;text-shadow:0 0 6px #000,0 0 12px #000;padding:0 16px}
  body.gfull #gNow{top:calc(8px + env(safe-area-inset-top));font-size:22px}
  body.gfull #gSub{top:calc(42px + env(safe-area-inset-top));font-size:12px}
  body.gfull #gScore{bottom:calc(64px + env(safe-area-inset-bottom));font-size:14px}
  body.gfull #gPlay{bottom:calc(90px + env(safe-area-inset-bottom));font-size:13px;min-height:0}
  body.gfull #gBar{position:fixed;right:calc(8px + env(safe-area-inset-right));bottom:calc(8px + env(safe-area-inset-bottom));z-index:43;margin:0}
  body.gfull #gBar .chip{flex:0 0 auto;background:#000;opacity:.8;min-width:96px}
  body.gfull #gLvBox{display:none}
  body.gfull #lane{position:fixed;left:12px;right:12px;top:calc(72px + env(safe-area-inset-top));margin:0;height:70px;z-index:41;pointer-events:none;background:rgba(18,15,13,.55)}
  body.gfull #gTune{position:fixed;left:0;right:0;top:calc(148px + env(safe-area-inset-top));z-index:43;margin:0;min-height:0;pointer-events:none;text-shadow:0 0 6px #000,0 0 12px #000}
  body.gfull #gTune .chip{pointer-events:auto;background:#000}
  </style>`);

  $('.ctrls').insertAdjacentHTML('beforeend', '<button class="btn" id="grooveBtn" aria-pressed="false">Groove mode</button>');
  const sw = (k, name, help) => `<div class="row"><span class="lab">${name}<small>${help}</small></span><button class="sw" role="switch" data-g="${k}" aria-label="${name}"></button></div>`;
  $('.ctrls').insertAdjacentHTML('afterend', `<div id="groove" hidden>
    <div class="gman2" id="gLvBox"><div class="glv"><button class="chip" id="gDown" aria-label="Easier level">−</button><div style="flex:1"><b id="gLv"></b><span id="gLvName"></span></div><button class="chip" id="gUp" aria-label="Harder level">+</button></div>
    <div class="gdots" id="gDots" aria-label="Passes in this round"></div></div>
    <div class="gnow" id="gNow">Step on every beat</div>
    <div class="gsub" id="gSub">Press Start. One bar of count-in.</div>
    <div class="gsub" id="gTune" style="color:var(--ink);font-weight:600;min-height:34px;display:flex;align-items:center;justify-content:center;gap:8px"></div>
    <div class="lane" id="lane"></div>
    <button id="pad">Tap here (or F / J)</button>
    <div id="gBar"><button class="chip" id="gStart">Start</button><button class="chip" id="gFull" aria-label="Make the tap pad fill the screen">⤢ Big pad</button></div>
    <div class="gsub" id="gScore" aria-live="polite" style="margin-top:8px"></div>
    <div class="gsub" id="gPlay" aria-live="polite" style="color:var(--acc);font-size:15px;font-weight:600;min-height:46px;margin-top:6px"></div>
    <div class="card" style="margin-top:14px">
      ${sw('levels', 'Levels', 'Pass 3 to go up. 2 misses restart the round')}
      <div class="gman">${sw('echo', 'Echo game', 'It plays one bar, you tap it back')}
      ${sw('vanish', 'Vanishing backing', '2 bars on, then silence that grows from 1 to 4 bars')}
      <div class="row"><span class="lab">Shrinking click</span><div class="seg" id="gClick"><button data-v="off">Off</button><button data-v="24">2 &amp; 4</button><button data-v="4">Only 4</button><button data-v="8">Every 2 bars</button></div></div>
      ${sw('ride', 'Ride cymbal', 'Synthesized, not a recorded drummer')}
      </div><div class="row"><span class="lab">Swing <span id="gSw"></span></span><input class="vol" type="range" id="gSwing" min="50" max="72" aria-label="Swing"></div>
      ${sw('heads', 'Bebop heads only', 'Rhythms only from the heads in your library (Ornithology, Confirmation and the like)')}
      ${sw('bop', 'Bebop legends', 'Rhythms only from these players')}
      <div class="row" id="gBopWho" hidden style="flex-wrap:wrap;gap:6px">${['Charlie Parker', 'Sonny Stitt', 'Dizzy Gillespie', 'Bud Powell', 'Fats Navarro'].map(n => `<button class="chip" data-v="${n}" aria-pressed="false">${n}</button>`).join('')}</div>
      ${sw('stay', 'Never skip a lick', 'A lick that is not clean comes back until you get it. No giving up after three goes')}
      ${sw('play', 'Play it & change it', 'After you tap, a reminder to play the rhythm on your instrument, with a twist. Adds a bar of backing')}
      <div class="gman">${sw('judge', 'Early / late feedback', 'Green is in the pocket, red is off')}</div>
      <div class="row"><span class="lab">Tap timing<small id="gCalTxt"></small></span><button class="chip" id="gCal">Calibrate</button></div>
    </div></div>`);

  let passes = 0, misses = 0;
  function paintLv() {
    document.body.classList.toggle('glevels', S.levels);
    $('#gLvBox').hidden = !S.levels;
    $('#gLv').textContent = `Level ${S.level} of ${LEVELS.length}`; $('#gLvName').textContent = lv().name;
    $('#gDots').innerHTML = [0, 1, 2].map(k => `<i class="${k < passes ? 'y' : ''}"></i>`).join('');
  }
  const setLevel = n => { S.level = Math.min(LEVELS.length, Math.max(1, n)); passes = misses = 0; if (R) R.again = null; save(); paintLv(); };
  function result(ok, text) {
    if (HOST && HOST.onResult) HOST.onResult(ok);
    const el = $('#gScore'); el.className = 'gsub ' + (ok ? 'pass' : 'fail');
    let msg = (ok ? '✓ Got it. ' : '✗ Not yet. ') + text;
    if (S.levels) {
      ok ? passes++ : misses++;
      if (passes >= 3) {
        if (S.level < LEVELS.length) { setLevel(S.level + 1); msg = `✓ Level up! Now: ${lv().name}`; }
        else { passes = misses = 0; msg = '✓ Top level cleared. Nudge the tempo up'; }
      } else if (misses >= 2) { passes = misses = 0; msg += '. New round'; }
      paintLv();
    }
    el.textContent = msg;
  }
  function paint() {
    paintLv();
    document.querySelectorAll('[data-g]').forEach(b => b.setAttribute('aria-checked', !!S[b.dataset.g]));
    document.querySelectorAll('#gClick button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.click));
    $('#gSwing').value = S.swing; $('#gSw').textContent = S.swing + '%';
    $('#gBopWho').hidden = !S.bop;
    document.querySelectorAll('#gBopWho button').forEach(b => { const on = S.bopWho.includes(b.dataset.v); b.setAttribute('aria-pressed', on); b.classList.toggle('on', on); });
    $('#gCalTxt').textContent = S.cal ? `Calibrated (${Math.round(S.lat * 1000)} ms delay)` : 'Using an estimated delay. Calibrate for accurate early/late';
  }
  document.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { S[b.dataset.g] = !S[b.dataset.g]; if (b.dataset.g === 'heads') last = null; save(); paint(); });
  document.querySelectorAll('#gClick button').forEach(b => b.onclick = () => { S.click = b.dataset.v; save(); paint(); });
  document.querySelectorAll('#gBopWho button').forEach(b => b.onclick = () => {
    const v = b.dataset.v, on = S.bopWho.includes(v);
    if (on && S.bopWho.length === 1) return;   // at least one player stays chosen
    S.bopWho = on ? S.bopWho.filter(x => x !== v) : S.bopWho.concat(v); last = null; save(); paint();
  });
  $('#gDown').onclick = () => setLevel(S.level - 1);
  $('#gUp').onclick = () => setLevel(S.level + 1);
  $('#gSwing').oninput = e => { S.swing = +e.target.value; save(); paint(); };

  /* ---------- rhythms ---------- */
  const BASIC = [[0, 1.5], [0, 1.5, 2, 3.5], [.5, 1.5, 2.5], [0, .5, 1, 2.5], [1, 1.5, 2.5, 3], [0, 1, 1.5, 2.5, 3.5]].map(a => ({ n: a, from: 'Tunes still loading…' }));
  let pool = null, loading = false, last = null;
  function fromXml(xml, name) {
    const doc = new DOMParser().parseFromString(xml, 'text/xml'), out = [];
    const part = doc.querySelector('part'); if (!part) return out;
    let div = 1, four = true;
    const num = (el, q) => +((el.querySelector(q) || {}).textContent || 0);
    part.querySelectorAll('measure').forEach(m => {
      let pos = 0; const on = [], pit = [];
      for (const el of m.children) {
        if (el.tagName === 'attributes') { div = num(el, 'divisions') || div; if (el.querySelector('time')) four = num(el, 'beats') === 4 && num(el, 'beat-type') === 4; }
        else if (el.tagName === 'backup') break;
        else if (el.tagName === 'forward') pos += num(el, 'duration');
        else if (el.tagName === 'note') {
          if (el.querySelector('grace') || el.querySelector('chord')) continue;
          if (!el.querySelector('rest') && !el.querySelector('tie[type="stop"]')) { on.push(Math.round(pos / div * 12) / 12); const pe = el.querySelector('pitch'); pit.push(pe ? ({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[(pe.querySelector('step') || {}).textContent] + num(pe, 'alter') + (num(pe, 'octave') + 1) * 12) : null); }
          pos += num(el, 'duration');
        }
      }
      const gaps = on.slice(1).map((v, i) => v - on[i]);
      if (four && Math.abs(pos / div - 4) < .05 && on.length >= 3 && on.length <= 7 && gaps.every(g => g >= .3)) out.push({ n: on, p: pit, from: name });
    });
    return out;
  }
  /* the full library can take a while (account copy, every solo unpacked), so the built-in heads load on their own first */
  async function quickHeads() {
    try {
      const bi = await fetch('solos-builtin.json').then(r => r.ok ? r.json() : []), got = [];
      for (const b of bi) {
        if (pool || !/\(head\)/i.test(b.name || '') || !b.gz) continue;
        const bin = atob(b.gz), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
        const xml = await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
        got.push(...fromXml(xml, b.name));
        if (got.length > 30 && !pool) pool = got.slice();
      }
      if (!pool && got.length) pool = got;
    } catch (e) {}
  }
  let poolFull = false;
  async function loadRhythms() {
    if (HOST) { pool = HOST.pool(); loadPiano(); return; }
    if (poolFull || loading || !window.MusicLab) return; loading = true; if (!pool) quickHeads(); loadPiano();
    try {
      const all = await window.MusicLab.solos(), f = window.MusicLab.focus, got = [];
      // focus tunes first, so they are ready at once; a short pause between solos keeps the click steady
      const bopRank = n => (S.heads && /\(head\)/i.test(n) ? 2 : 0) + (S.bop && S.bopWho.some(w => n.includes(w)) ? 1 : 0);
      all.sort((a, b) => (bopRank(b.name) - bopRank(a.name)) || (f.is(b.name) - f.is(a.name)));
      for (let i = 0; i < all.length; i++) {
        got.push(...fromXml(all[i].xml, all[i].name));
        if (i % 4 === 3) { if (got.length) pool = got; await new Promise(r => setTimeout(r)); }
      }
      if (got.length) { pool = got; poolFull = true; }
    } catch (e) {}
    loading = false;
  }
  const pick = () => {
    if (HOST) pool = HOST.pool() || pool;
    let p = pool || BASIC;   // no warm-up rhythms: only real lines (BASIC is just the first seconds, before any solo has loaded)
    if (pool) {
      let q = pool;
      if (S.levels && lv().easy) { const e = q.filter(r => r.n.length <= 4); if (e.length > 5) q = e; }   // level 1: the simpler real lines
      if (S.heads) { const h = q.filter(r => /\(head\)/i.test(r.from)); if (h.length) q = h; }   // heads only
      if (S.bop) { const h = q.filter(r => S.bopWho.some(w => r.from.includes(w))); if (h.length) q = h; }   // bebop legends only
      p = (S.heads || S.bop) ? q : (window.MusicLab ? window.MusicLab.focus.prefer(q, r => r.from) : q);   // else the Lab's 70 / 30 mix
    }
    let r; do r = p[Math.floor(Math.random() * p.length)]; while (p.length > 1 && r === last); return (last = r);
  };
  // move the off-beats late according to the swing setting; triplets stay where they are
  const swung = x => { const b = Math.floor(x), f = x - b, s = S.swing / 100; if (Math.abs(f * 4 - Math.round(f * 4)) > .01) return x; return b + (f <= .5 ? f * 2 * s : s + (f - .5) * 2 * (1 - s)); };

  /* ---------- sound ---------- */
  let ctx = null, bus = null, noise = null;
  function audio() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state !== 'running') ctx.resume();
    bus = ctx.createGain(); bus.connect(ctx.destination);
  }
  function env(t, v, len) { const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + .002); g.gain.exponentialRampToValueAtTime(0.0001, t + len); g.connect(bus); return g; }
  function osc(t, type, f, v, len) { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.connect(env(t, v, len)); o.start(t); o.stop(t + len + .02); }
  function ride(t, v) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(); s.buffer = noise; f.type = 'highpass'; f.frequency.value = 7000;
    s.connect(f); f.connect(env(t, v * .22, .35)); s.start(t); s.stop(t + .4);
    [3140, 4270, 5410].forEach(hz => osc(t, 'sine', hz, v * .035, .5));
  }
  // every tap landed on time and none missing or extra: a golden glow, a rising chime, a double buzz
  function celebrate() {
    let g = document.getElementById('gGlow');
    if (!g) { document.head.insertAdjacentHTML('beforeend', '<style>#gGlow{position:fixed;inset:0;pointer-events:none;z-index:50;opacity:0;background:radial-gradient(circle at 50% 55%,rgba(233,185,110,.45),rgba(233,185,110,0) 65%)}#gGlow.go{animation:gglow 1.1s ease-out}@keyframes gglow{0%{opacity:0}15%{opacity:1}100%{opacity:0}}</style>'); document.body.insertAdjacentHTML('beforeend', '<div id="gGlow"></div>'); g = document.getElementById('gGlow'); }
    g.classList.remove('go'); void g.offsetWidth; g.classList.add('go');
    if (ctx && bus) { const t = ctx.currentTime + .02; [523, 659, 784, 1047].forEach((f, i) => { osc(t + i * .09, 'sine', f, .32, .5); osc(t + i * .09, 'triangle', f * 2, .06, .35); }); }
    try { navigator.vibrate && navigator.vibrate([50, 40, 50, 40, 140]); } catch (e) {}
  }
  const clk = t => { osc(t, 'sine', 1500, .55, .05); };
  const voice = (t, len) => { osc(t, 'triangle', 392, .5, len); osc(t, 'sine', 784, .12, len); };

  // delay between scheduling a sound and hearing it: your calibration, else what the browser reports
  const lag = () => (S.cal ? S.lat : ctx.outputLatency || ctx.baseLatency || 0);

  /* ---------- engine ---------- */
  let R = null, timer = null, raf = null, wake = null;
  function vanishStep() {   // returns true when the backing is silent this bar
    if (!S.vanish) return false;
    const v = R.v;
    if (v.left === 0) { v.silent = !v.silent; if (v.silent) v.left = v.len; else { v.left = 2; v.len = Math.min(4, v.len + 1); } }
    v.left--; return v.silent;
  }
  function bar() {
    const t0 = R.next, spb = R.cal ? 1 : 60 / bpm(), i = R.i++, at = x => t0 + x * spb;
    const b = { t0, spb, len: 4 * spb, i, targets: [], taps: [], role: 'play' };
    if (R.cal) {
      b.role = i < 1 ? 'count' : 'cal';
      for (let k = 0; k < 4; k++) { clk(at(k)); if (b.role === 'cal') b.targets.push({ t: at(k) }); }
    } else if (i === 0) { b.role = 'count'; for (let k = 0; k < 4; k++) clk(at(k)); }
    else if (R.melodyPend || R.mel) {   // the tune gets bars of its own, on the grid; the next rhythm starts after it
      if (!R.mel) { R.mel = { ph: R.melodyPend, k: 0 }; R.melodyPend = null; }
      const ph = R.mel.ph, mb = ph.bars || [ph], cur = mb[R.mel.k]; b.role = 'melody'; b.k = R.mel.k; b.L = mb.length;
      if (S.ride) { [0, 1, 2, 3].forEach(k => ride(at(k), k % 2 ? 1 : .7)); [1.5, 3.5].forEach(x => ride(at(swung(x)), .5)); }
      if (cur.n.length) {
        const sorted = cur.p.slice().sort((a, c) => a - c), med = sorted[Math.floor(sorted.length / 2)], sh = 12 * Math.round((66 - med) / 12);
        cur.n.forEach((x, k, n) => pianoNote(cur.p[k] + sh, at(swung(x)), Math.min(.5, ((n[k + 1] ?? 4) - x) * spb * .9)));
      }
      if (++R.mel.k >= mb.length) { R.mel = null; const bt = $('#gTuneBtn'); if (bt) setTimeout(() => { bt.disabled = false; bt.textContent = '▶'; }, Math.max(0, (t0 + b.len - ctx.currentTime) * 1000)); }
    }
    else {
      const L = S.levels ? lv() : null, echo = L ? true : S.echo;
      const phase = echo ? R.phase : 0;
      b.silent = L ? !!L.drop && phase >= (R.L || 1) && phase < 2 * (R.L || 1) : vanishStep();
      if (!b.silent) {
        if (L ? L.ride : S.ride) { [0, 1, 2, 3].forEach(k => ride(at(k), k % 2 ? 1 : .7)); [1.5, 3.5].forEach(x => ride(at(swung(x)), .5)); }
        const c = L ? L.click : S.click;
        if (c === '24') { clk(at(1)); clk(at(3)); }
        else if (c === '4') clk(at(3));
        else if (c === '8' && i % 2 === 0) clk(at(3));
      }
      if (echo) {
        R.phase = phase + 1;
        if (!pool) loadRhythms();
        const bs = () => R.phrase.bars || [R.phrase];
        if (phase === 0 && !pool && t0 - (R.t0 || (R.t0 = t0)) < 4) { R.phase = 0; b.role = 'rest'; b.wait = 'Loading the tunes'; loadRhythms(); }
        else if (phase === 0 && R.hold && t0 < R.hold) { R.phase = 0; b.role = 'rest'; b.wait = 'Let it ring'; }
        else if (phase === 0) {
          R.phrase = R.again || pick(); R.again = null; R.L = bs().length; b.role = 'call'; b.from = R.phrase.from; b.k = 0; b.L = R.L;
          bs()[0].n.forEach((x, k, n) => voice(at(swung(x)), Math.min(.4, ((n[k + 1] ?? 4) - x) * spb * .8)));
        } else if (phase < R.L) {   // the next bar of a longer phrase
          b.role = 'call'; b.from = R.phrase.from; b.k = phase; b.L = R.L;
          bs()[phase].n.forEach((x, k, n) => voice(at(swung(x)), Math.min(.4, ((n[k + 1] ?? 4) - x) * spb * .8)));
        } else if (phase < 2 * R.L) { b.role = 'answer'; b.phrase = R.phrase; b.k = phase - R.L; b.L = R.L; b.targets = bs()[b.k].n.map(x => ({ t: at(swung(x)) })); }
        else { b.role = 'rest'; if (S.play && phase === 2 * R.L) R.playTxt = playPrompt(); }
        if (phase > 0 && R.phase >= 2 * R.L + (S.play ? 2 : 1)) R.phase = 0;
      } else {
        R.phase = 0;
        // free tapping: any swung 8th is a fair target
        b.free = true; b.targets = [0, .5, 1, 1.5, 2, 2.5, 3, 3.5].map(x => ({ t: at(swung(x)) }));
      }
    }
    R.bars.push(b); R.next = t0 + b.len;
  }
  const schedule = () => { while (R && R.next < ctx.currentTime + .15) bar(); };
  const x = (b, t) => ((t - b.t0) / b.len * 94 + 3) + '%';
  function draw(b) {
    if (b.role === 'rest') $('#head')?.remove();   // keep your taps on screen next to the answer
    else $('#lane').innerHTML = [0, 1, 2, 3].map(k => `<i class="bl" style="left:${k * 23.5 + 3}%"></i>`).join('') + '<i class="head" id="head"></i>';
    const name = { melody: 'The tune', count: 'Count in', call: 'Listen', answer: 'Your turn', play: 'Stay with it', cal: 'Tap with the click', rest: S.play ? 'Your instrument' : 'Breathe' }[b.role];
    $('#gNow').textContent = b.wait || name + (b.L > 1 ? ` ${b.k + 1}/${b.L}` : '');
    if (b.role === 'call' && !b.k) showTune(R.phrase);
    $('#gPlay').textContent = b.role === 'rest' && S.play && R.playTxt ? R.playTxt : '';
    $('#gSub').textContent = b.role === 'melody' ? 'Listen to the notes. The next rhythm comes right after' : b.wait ? (b.wait === 'Let it ring' ? 'Empty bar, then the next rhythm' : 'Real lines from your library, one moment') : b.role === 'call' ? `Sing it. From: ${b.from}` : b.role === 'cal' ? `${Math.max(1, 5 - b.i)} bars left` : b.role === 'rest' ? (S.play ? 'Compare your dots, then play it' : 'Compare your dots with the circles') : b.silent ? 'Backing is gone. Keep stepping.' : 'Step on every beat';
  }
  /* the tune name stays on screen; the play icon sounds the same idea with its notes, once */
  function showTune(ph) {
    const el = $('#gTune'); R.tune = ph;
    const has = ph && ph.p && ph.p.length && ph.p.every(v => v != null);
    el.innerHTML = '<span></span>' + (has ? '<button class="chip" id="gTuneBtn" aria-label="Hear it with notes" style="min-width:40px">▶</button>' : '');
    el.firstChild.textContent = ph.from;
    const bt = $('#gTuneBtn'); if (bt) { bt.onclick = playTune; loadPiano(); }
  }
  /* real piano samples (piano.js loads on first use) */
  let pianoBufs = null, pianoP = null;
  function loadPiano() {
    if (pianoP) return pianoP;
    pianoP = new Promise(res => {
      const go = () => { try {
        const buf = u => { const b = atob(u.split(',')[1]), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; };
        const out = {}; pianoBufs = out;   // usable as soon as the first samples are decoded
        Promise.all(Object.entries(PIANO).map(([m, u]) => new Promise(r => ctx.decodeAudioData(buf(u), x => { out[m] = x; r(); }, () => r())))).then(() => res());
      } catch (e) { res(); } };
      if (typeof PIANO !== 'undefined') go();
      else { const sc = document.createElement('script'); sc.src = 'piano.js'; sc.onload = go; sc.onerror = () => res(); document.head.appendChild(sc); }
    });
    return pianoP;
  }
  function pianoNote(m, t, len) {
    const keys = pianoBufs ? Object.keys(pianoBufs).map(Number) : [];
    if (!keys.length) { const f = 440 * Math.pow(2, (m - 69) / 12); osc(t, 'triangle', f, .45, len); osc(t, 'sine', f * 2, .1, len); return; }
    const k = keys.reduce((b, x) => Math.abs(x - m) < Math.abs(b - m) ? x : b, keys[0]), buf = pianoBufs[k], rate = Math.pow(2, (m - k) / 12);
    const src = ctx.createBufferSource(), g = ctx.createGain(), end = Math.min(t + len * 1.15 + .12, t + buf.duration / rate);
    src.buffer = buf; src.playbackRate.value = rate;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.85, t + .004); g.gain.setValueAtTime(.85, Math.max(t + .01, end - .15)); g.gain.linearRampToValueAtTime(.0001, end);
    src.connect(g); g.connect(bus); src.start(t); src.stop(end + .02);
  }
  function playTune() {
    const ph = R && R.tune; if (!ph || !ctx || !ph.p || R.melodyPend || R.mel) return;
    if (!pianoBufs) loadPiano();   // not ready yet: the synth plays this time, piano from the next press
    if (ctx.state !== 'running') ctx.resume();
    R.melodyPend = ph;   // it plays in the next bar, so nothing lands on top of it
    const bt = $('#gTuneBtn'); if (bt) { bt.disabled = true; bt.textContent = '♪'; }
  }
  function finish(b) {
    if (b.role !== 'answer' && b.role !== 'play') return;
    if (b.role === 'answer') {
      b.targets.forEach(g => $('#lane').insertAdjacentHTML('beforeend', `<i class="tg2" style="left:${x(b, g.t)}"></i>`));
    }
    if (!S.judge && !S.levels) return;
    const hit = b.taps.filter(p => p.err != null), good = hit.filter(p => Math.abs(p.err) <= .06);
    if (b.role === 'answer' && b.L > 1) {   // a phrase of several bars is judged once, after its last bar
      if (!b.k) R.acc = { good: 0, total: 0, taps: 0, targets: 0, perfect: true };
      const A = R.acc; if (!A) return;
      A.good += good.length; A.total += Math.max(b.targets.length, b.taps.length); A.taps += b.taps.length; A.targets += b.targets.length;
      A.perfect = A.perfect && b.taps.length === b.targets.length && good.length === b.targets.length;
      if (b.k < b.L - 1) return;
      R.acc = null;
      if (!A.taps) { R.again = b.phrase; $('#gScore').className = 'gsub'; $('#gScore').textContent = 'No taps that time. Same one again'; return; }
      const ok = A.good / Math.max(1, A.total) >= .7;
      R.tries = ok ? 0 : (R.tries || 0) + 1;
      if (!ok && (S.stay || R.tries < 3)) R.again = b.phrase; else R.tries = 0;
      if (ok && A.perfect) celebrate();
      result(ok, (S.stay && !ok ? 'Same lick again. ' : '') + `${A.good} of ${A.total} on time`);
      return;
    }
    // no taps: you stepped away, so it doesn't count against the round
    if (!b.taps.length) { if (!b.free) { R.again = b.phrase; $('#gScore').className = 'gsub'; $('#gScore').textContent = 'No taps that time. Same one again'; } return; }
    const avg = hit.length ? Math.round(hit.reduce((a, p) => a + p.err, 0) / hit.length * 1000) : 0;
    const lean = Math.abs(avg) < 20 ? '' : `, ${Math.abs(avg)} ms ${avg < 0 ? 'early' : 'late'}`;
    if (b.free) { $('#gScore').className = 'gsub'; $('#gScore').textContent = `${good.length} of ${b.taps.length} on time${lean}`; return; }
    const fits = d => b.taps.filter(p => b.targets.some(g => Math.abs(p.t - g.t - d) < .12)).length;
    const shift = [1, -1].find(k => fits(k * b.spb) >= Math.max(3, b.taps.length * .7) && fits(k * b.spb) > fits(0) + 1);
    const total = Math.max(b.targets.length, b.taps.length), ok = !shift && good.length / total >= .7;
    R.tries = ok ? 0 : (R.tries || 0) + 1;
    if (!ok && (S.stay || R.tries < 3)) R.again = b.phrase; else R.tries = 0;   // three goes, then move on (unless you chose never to skip)
    if (ok && b.role === 'answer' && !shift && b.taps.length === b.targets.length && good.length === b.targets.length) celebrate();
    result(ok, (S.stay && !ok ? 'Same lick again. ' : '') + (shift ? `Right rhythm, one beat ${shift > 0 ? 'late' : 'early'}` : `${good.length} of ${total} on time${lean}`));
  }
  function frame() {
    if (!R) return;
    const now = ctx.currentTime - lag();   // the screen follows what you hear
    // the answer is revealed just after its bar ends, so a late last tap still counts
    const next = R.bars[R.shown + 1];
    if (next && now >= next.t0) {
      const prev = R.bars[R.shown];
      if (R.cal && next.i >= 5) { endCal(); return; }
      R.shown++; if (prev) finish(prev);
      draw(next);
      next.taps.forEach(p => $('#lane').insertAdjacentHTML('beforeend', p.dot));
    }
    const b = R.bars[R.shown], h = $('#head'); if (b && h) h.style.left = x(b, Math.max(b.t0, now));
    raf = requestAnimationFrame(frame);
  }
  function tap(ev) {
    if (!R) return;
    const heard = ctx.currentTime - Math.max(0, performance.now() - ev.timeStamp) / 1000;
    const t = heard - (R.cal ? 0 : lag());
    // find the nearest unused target, in the bar on screen or its neighbours
    let best = null;
    R.bars.slice(Math.max(0, R.shown - 1), R.shown + 2).forEach(b => b.targets.forEach(g => { const e = t - g.t; if (!g.used && (R.cal ? e > -.25 && e <= .75 : Math.abs(e) < .17) && (!best || Math.abs(e) < Math.abs(best.e))) best = { b, g, e }; }));
    if (R.cal) { if (best) { best.g.used = true; R.cal.push(best.e); } return; }
    const b = best ? best.b : R.bars[R.shown];
    if (!b || (b.role !== 'answer' && b.role !== 'play')) return;
    if (best) best.g.used = true;
    const dot = `<i class="tp${(S.judge || S.levels) && !(best && Math.abs(best.e) <= .06) ? ' off' : ''}" style="left:${x(b, t)}"></i>`;
    b.taps.push({ err: best ? best.e : null, dot, t });
    if (b === R.bars[R.shown]) $('#lane').insertAdjacentHTML('beforeend', dot);
  }
  function start(cal) {
    audio(); loadRhythms();
    R = { next: ctx.currentTime + .15, i: 0, phase: 0, bars: [], shown: -1, v: { silent: false, left: 2, len: 1 }, cal: cal ? [] : null };
    $('#gScore').textContent = ''; $('#gScore').className = 'gsub'; $('#gTune').innerHTML = ''; passes = misses = 0; paintLv();
    timer = setInterval(schedule, 25); schedule(); raf = requestAnimationFrame(frame);
    $(PLAYQ).textContent = 'Stop'; $(PLAYQ).classList.add('on');
    try { navigator.wakeLock && navigator.wakeLock.request('screen').then(w => { wake = w; }).catch(() => {}); } catch (e) {}
  }
  function stop() {
    if (!R) return;
    clearInterval(timer); cancelAnimationFrame(raf); bus.disconnect(); R = null;
    try { wake && wake.release(); } catch (e) {} wake = null;
    $(PLAYQ).textContent = 'Start'; $(PLAYQ).classList.remove('on');
    $('#gNow').textContent = 'Step on every beat'; $('#gSub').textContent = 'Press Start. One bar of count-in.'; $('#lane').innerHTML = ''; $('#gPlay').textContent = ''; $('#gTune').innerHTML = '';
  }
  function endCal() {
    const a = R.cal.slice().sort((p, q) => p - q); stop();
    if (a.length >= 8) { S.lat = a[Math.floor(a.length / 2)]; S.cal = true; save(); $('#gScore').textContent = 'Calibrated.'; }
    else $('#gScore').textContent = 'Not enough taps. Press Calibrate and tap every click.';
    paint();
  }
  $('#gCal').onclick = () => { stop(); start(true); $('#pad').scrollIntoView({ block: 'center' }); };
  $('#pad').addEventListener('pointerdown', e => { e.preventDefault(); tap(e); });
  document.addEventListener('keydown', e => { if (!G.on || e.repeat || e.ctrlKey || e.metaKey || e.target.tagName === 'INPUT') return; if (e.code === 'KeyF' || e.code === 'KeyJ') tap(e); });

  const pl = $(PLAYQ);
  const syncStart = () => { $('#gStart').textContent = pl.textContent; };
  new MutationObserver(syncStart).observe(pl, { childList: true, characterData: true, subtree: true, attributes: true }); syncStart();
  $('#gStart').onclick = () => pl.click();
  function gfull(on) { document.body.classList.toggle('gfull', on); $('#gFull').textContent = on ? '⤡ Small pad' : '⤢ Big pad'; }
  $('#gFull').onclick = () => gfull(!document.body.classList.contains('gfull'));

  const G = window.Groove = { on: false, toggle: () => (R ? stop() : start()) };
  $('#grooveBtn').onclick = () => {
    if ($(PLAYQ).classList.contains('on')) $(PLAYQ).click();   // stop whichever engine is running
    G.on = !G.on; if (!G.on) gfull(false);
    document.body.classList.toggle('groove', G.on);
    $('#groove').hidden = !G.on;
    $('#grooveBtn').setAttribute('aria-pressed', G.on);
    if (G.on) loadRhythms();
  };
  if (HOST) { S.heads = false; S.bop = false; ['heads', 'bop'].forEach(k => { const r = $(`[data-g=${k}]`).closest('.row'); if (r) r.style.display = 'none'; }); $('#grooveBtn').hidden = true; $('#grooveBtn').click(); }
  paint();
})();
