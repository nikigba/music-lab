/* Night mode: a black screen, optional vibration, and four games that train your sense of time without an instrument.
   Vanishing beat · Tempo guess · 3 against 2 · Double time */
(function () {
  const $ = s => document.querySelector(s);
  const KEY = 'lab:night';
  const S = Object.assign({ sound: true, buzz: 'beat1', bpm: 70, game: 'vanish', bars: 4, gmin: 60, gmax: 140 }, (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } })());
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  document.head.insertAdjacentHTML('beforeend', `<style>
  #nightBtn[aria-pressed=true]{background:var(--accbg);color:var(--acc);border-color:var(--acc)}
  #night{position:fixed;inset:0;z-index:99999;background:#000;color:#8a6d3b;display:flex;flex-direction:column;gap:10px;padding:12px 12px calc(14px + env(safe-area-inset-bottom));font-family:Inter,system-ui,sans-serif;-webkit-user-select:none;user-select:none;touch-action:manipulation}
  #night[hidden]{display:none!important}
  #night .nrow{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
  #night .nb,#night .nseg button{border:1px solid #2b2113;background:#050403;color:#8a6d3b;border-radius:10px;min-height:40px;min-width:40px;padding:0 12px;font:600 13px Inter,system-ui,sans-serif;cursor:pointer}
  #night .nseg{display:inline-flex;gap:4px;flex-wrap:wrap}
  #night .nseg button[aria-pressed=true]{background:#1a1409;color:#b58f4a;border-color:#4a3920}
  #night #nBpm{min-width:70px;text-align:center;font:700 20px Fraunces,Georgia,serif;color:#a98445}
  #night #nNow{text-align:center;font:700 30px Fraunces,Georgia,serif;color:#b58f4a;min-height:40px;margin-top:6px}
  #night #nSub{text-align:center;font-size:14px;color:#6f5830;min-height:36px;line-height:1.4}
  #night #nScore{white-space:pre-line;text-align:center;font-size:17px;font-weight:600;color:#a98445;min-height:48px;line-height:1.4}
  #night #nPads{flex:1;display:flex;gap:10px;min-height:120px}
  #night #nPads button{flex:1;border:2px solid #2b2113;border-radius:22px;background:#070503;color:#5e4a26;font:700 18px Fraunces,Georgia,serif;touch-action:none}
  #night #nPads button.hit{background:#1a1409}
  #night #nPads button.lit{background:#3a2c14;border-color:#b58f4a;color:#e0b56a}
  #night .nrng{display:flex;align-items:center;gap:10px;width:100%;font-size:13px;color:#8a6d3b}
  #night .nrng span:first-child{width:74px}
  #night .nrng span:last-child{width:70px;text-align:right;font:700 15px Fraunces,Georgia,serif;color:#a98445}
  #night .nrng input{flex:1;accent-color:#b58f4a;min-width:0}
  #night #nGo{min-height:52px;font-size:16px;border-color:#4a3920;color:#b58f4a}
  #night #nGlow{position:absolute;inset:0;pointer-events:none;opacity:0;background:radial-gradient(circle at 50% 45%,rgba(233,185,110,.55),rgba(233,185,110,.12) 45%,transparent 70%)}
  #night #nGlow.go{animation:nglow 1.4s ease-out}
  @keyframes nglow{0%{opacity:0}15%{opacity:1}100%{opacity:0}}
  </style>`);

  $('.ctrls').insertAdjacentHTML('beforeend', '<button class="btn" id="nightBtn" aria-pressed="false">Night mode</button>');
  document.body.insertAdjacentHTML('beforeend', `<div id="night" hidden><div id="nGlow"></div>
    <div class="nrow"><button class="nb" id="nX" aria-label="Close">✕</button>
      <div class="nseg" id="nGame"><button data-v="vanish">Vanishing beat</button><button data-v="guess">Tempo guess</button><button data-v="poly">3 against 2</button><button data-v="double">Double time</button></div></div>
    <div class="nrow"><div class="nseg" id="nSound"><button data-v="1">Sound</button><button data-v="0">No sound</button></div>
      <div class="nseg" id="nBuzz"><button data-v="off">No buzz</button><button data-v="beat1">Buzz on 1</button><button data-v="all">Buzz every beat</button></div></div>
    <div class="nrow" id="nTempoRow"><button class="nb" id="nDn" aria-label="Slower">−</button><span id="nBpm"></span><button class="nb" id="nUp" aria-label="Faster">+</button>
      <div class="nseg" id="nBars"><button data-v="2">2 bars silent</button><button data-v="4">4 bars silent</button></div></div>
    <div id="nRange"><label class="nrng"><span>Slowest</span><input type="range" id="nRMin" min="40" max="200" step="2"><span id="nRMinV"></span></label>
      <label class="nrng"><span>Fastest</span><input type="range" id="nRMax" min="40" max="200" step="2"><span id="nRMaxV"></span></label></div>
    <div id="nNow"></div><div id="nSub"></div><div id="nScore" aria-live="polite"></div>
    <div id="nPads"><button id="nPadL"></button><button id="nPadR"></button></div>
    <div class="nrow"><button class="nb" id="nGo" style="flex:1">Start</button><button class="nb" id="nShow" style="min-height:52px">Show me how</button></div>
  </div>`);

  /* ---------- sound, vibration, timing ---------- */
  let ctx = null, bus = null, R = null, timer = null, wake = null, gen = 0;
  function audio() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state !== 'running') ctx.resume();
    bus = ctx.createGain(); bus.gain.value = S.sound ? 1 : 0; bus.connect(ctx.destination);
  }
  const latCal = () => { try { const g = JSON.parse(localStorage.getItem('lab:groove') || '{}'); return g.cal ? g.lat : null; } catch (e) { return null; } };
  const lag = () => { const c = latCal(); return c != null ? c : (ctx.outputLatency || ctx.baseLatency || 0); };
  function tone(t, type, f, v, len) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + .002); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(bus); o.start(t); o.stop(t + len + .02);
  }
  // every beat tapped: a golden glow, a rising chime, a double buzz
  function celebrate() {
    const g = $('#nGlow'); g.classList.remove('go'); void g.offsetWidth; g.classList.add('go');
    if (ctx && bus) { const t = ctx.currentTime + .02; [523, 659, 784, 1047].forEach((f, i) => tone(t + i * .09, 'sine', f, .35, .5)); }
    if (S.buzz !== 'off') { try { navigator.vibrate && navigator.vibrate([50, 40, 50, 40, 140]); } catch (e) {} }
  }
  const click = (t, accent) => tone(t, 'sine', accent ? 2000 : 1500, accent ? .6 : .5, .05);
  const wood = t => { tone(t, 'triangle', 392, .5, .09); tone(t, 'sine', 784, .12, .09); };
  const padL = t => { tone(t, 'triangle', 196, .75, .2); tone(t, 'sine', 98, .4, .2); };   // low thump = left pad
  const padR = t => { tone(t, 'sine', 784, .5, .14); tone(t, 'sine', 1568, .14, .14); };   // bright ping = right pad
  const at = (t, fn) => { const g = gen; setTimeout(() => { if (g === gen) fn(); }, Math.max(0, (t - ctx.currentTime - lag()) * 1000)); };   // run when it is heard
  const buzz = (t, ms) => { if (S.buzz === 'off' || !navigator.vibrate) return; at(t, () => navigator.vibrate(ms)); };
  const say = (now, sub, score) => { if (now != null) $('#nNow').textContent = now; if (sub != null) $('#nSub').textContent = sub; if (score != null) $('#nScore').textContent = score; };
  const flash = (t, sel) => at(t, () => { const p = $(sel); p.classList.add('lit'); setTimeout(() => p.classList.remove('lit'), 180); });
  const ms = x => Math.round(x * 1000);
  const sgn = x => (x > 0 ? '+' : '') + x;
  const rnd = a => a[Math.floor(Math.random() * a.length)];

  /* ---------- vanishing beat ---------- */
  function gameVanish() {
    const spb = 60 / S.bpm, L = 4 * S.bars;
    return {
      spb, i: 0, nextT: ctx.currentTime + .2, taps: [], sil: null,
      step(t) {
        const i = this.i++, pos = i % 4;
        {   // no separate count-in: the first listening part is the count-in
          const j = i, r = j % (2 * L), phase = r < L - 1 ? 0 : 1, k = phase ? r - (L - 1) : r, bp = k % 4;   // silence is one grace beat longer; the click returns on a downbeat
          if (phase === 0) {
            click(t, bp === 0); if (bp === 0 ? S.buzz !== 'off' : S.buzz === 'all') buzz(t, bp === 0 ? 30 : 15);
            if (k === 0) at(t, () => say('Listen', 'Keep the beat in your body', null));
          } else {
            if (k === 0) { tone(t, 'sine', 900, .22, .06); this.sil = { t0: t, targets: [], j0: j }; at(t, () => say('Silent', 'The soft tick is beat 1. Tap on it, then every beat. Keep the tempo in your head', '')); }
            if (k < L) this.sil.targets.push(t);   // beat L + 1 is a grace beat, not scored
            if (k === L) { const s = this.sil; at(t + spb, () => this.judge(s)); }
          }
        }
        return spb;
      },
      judge(s) {
        const taps = this.taps.filter(x => x > s.t0 - spb * .45 && x < s.targets[s.targets.length - 1] + spb * .95);
        const errs = [], hit = new Set(), used = new Set();   // each tap counts for one beat only
        s.targets.forEach((g, gi) => { let bi = -1, best = null; taps.forEach((x, n) => { if (used.has(n)) return; const e = x - g; if (Math.abs(e) < spb * .5 && (best === null || Math.abs(e) < Math.abs(best))) { best = e; bi = n; } }); if (bi >= 0) { used.add(bi); hit.add(gi + 1); errs.push(best); } });
        const missed = s.targets.map((g, i) => i + 1).filter(i => !hit.has(i));
        if (errs.length < s.targets.length / 2) { say(null, null, 'Tap on every beat while it is silent. Not enough taps that time.'); return; }
        const avg = ms(errs.reduce((a, b) => a + b, 0) / errs.length), last = ms(errs[errs.length - 1]), first = ms(errs[0]);
        const drift = last - first;
        const way = Math.abs(last) < 25 ? 'right on the beat' : `${Math.abs(last)} ms ${last > 0 ? 'late' : 'early'}`;
        const miss = missed.length ? ` Missed beat${missed.length > 1 ? 's' : ''} ${missed.slice(0, 4).join(', ')}${missed.length > 4 ? '…' : ''}.` : '';
        const dots = s.targets.map((g, i) => (hit.has(i + 1) ? '●' : '○') + (i % 4 === 3 && i < s.targets.length - 1 ? '  ' : ' ')).join('').trim();
        say(null, null, `${dots}\n${errs.length} of ${s.targets.length} taps${missed.length ? '' : ' ✨ every beat!'}.${miss} By the end you were ${way}. ${Math.abs(drift) < 25 ? 'Steady.' : drift > 0 ? 'You slowed down over the silence.' : 'You sped up over the silence.'}`);
        if (!missed.length) celebrate();
      }
    };
  }

  /* ---------- tempo guess ---------- */
  let lastGuess = 0;
  function gameGuess() {
    const lo = Math.min(S.gmin, S.gmax - 10), hi = Math.max(S.gmax, lo + 10), apart = Math.min(12, Math.floor((hi - lo) / 3));   // the next tempo is at least a bit different from the last
    let T, tries = 0; do T = lo + 2 * Math.floor(Math.random() * ((hi - lo) / 2 + 1)); while (Math.abs(T - lastGuess) < apart && ++tries < 50); lastGuess = T;
    const spb = 60 / T;
    return {
      spb, T, i: 0, nextT: ctx.currentTime + .2, taps: [], tapFrom: null, done: false,
      step(t) {
        const i = this.i++;
        if (i >= 8) return null;
        click(t, i % 4 === 0); if (i % 4 === 0) buzz(t, 30); else if (S.buzz === 'all') buzz(t, 15);
        if (i === 0) at(t, () => say('Listen', 'Take in the tempo: 8 beats', null));
        if (i === 7) { this.tapFrom = t + spb * .5; at(t + spb * .5, () => say('Your turn', 'Tap 8 beats at the same tempo. No click', null)); at(t + 14, () => this.check()); }
        return spb;
      },
      onTap(t) {
        if (this.tapFrom == null || t < this.tapFrom || this.done) return;
        this.taps.push(t);
        if (this.taps.length >= 8) this.check();
      },
      check() {
        if (this.done || R !== this) return; this.done = true;
        const t = this.taps;
        if (t.length < 4) { say('Not enough taps', 'Starting a new tempo', ''); const g = gen; setTimeout(() => { if (g === gen) again(); }, 2000); return; }
        const iv = t.slice(1).map((x, k) => x - t[k]).sort((a, b) => a - b), med = iv[Math.floor(iv.length / 2)];
        const bpm = Math.round(60 / med), err = Math.round((bpm - this.T) / this.T * 100);
        const perfect = Math.abs(bpm - this.T) <= 1;   // within 1 bpm
        say(null, null, `You tapped ${bpm}. The tempo was ${this.T}. ` + (perfect ? '✨ Perfect!' : Math.abs(err) <= 3 ? 'Very close.' : `${Math.abs(err)}% too ${err > 0 ? 'fast' : 'slow'}.`));
        if (perfect) celebrate(); else if (Math.abs(err) <= 3) buzz(ctx.currentTime + .05, 60);
        const g2 = gen; setTimeout(() => { if (g2 === gen) again(); }, 900);   // the next tempo starts while you read the result
      }
    };
  }

  /* ---------- 3 against 2 ---------- */
  function gamePoly(demo) {
    const spb = 60 / (demo ? Math.min(S.bpm, 60) : S.bpm), T = 2 * spb;   // one cycle: 2 steady beats against 3 evenly spaced notes
    return {
      spb, T, i: 0, nextT: ctx.currentTime + .2, taps: [], res: null, demo: !!demo, swap: false, swapShown: false, tot: { h: 0, n: 0, r: 0 },
      step(t) {
        const c = this.i++;
        const quiet = (x, a) => tone(x, 'sine', a ? 2000 : 1500, .12, .05);   // metronome sits low in the background
        if (demo) {   // "Show me how": pads light where you should tap
          if (c === 0) { quiet(t, true); quiet(t + spb, false); buzz(t, 30); at(t, () => say('Watch', 'Count in: 1, 2', '')); return T; }
          if (c > 8) { at(t, () => say('Now you try', 'Press Start. Left thumb taps 2, right thumb taps 3, in the same places', '')); return null; }
          const D2 = [t, t + spb], D3 = [t, t + T / 3, t + 2 * T / 3];
          D2.forEach((x, n) => { quiet(x, n === 0); padL(x); flash(x, '#nPadL'); });
          D3.forEach(x => { padR(x); flash(x, '#nPadR'); });
          if (S.buzz !== 'off') buzz(t, 30);
          if (c === 1) at(t, () => say('Tap when a pad lights', 'Left: 2 taps, steady. Right: 3 taps, evenly spread. Both land together on 1', ''));
          if (c === 5) at(t, () => say('Both thumbs together', 'Feel how the 3 taps squeeze in between the 2', ''));
          return T;
        }
        if (c < 2) {   // count-in: four beats
          click(t, c === 0); click(t + spb, false); if (c === 0) { buzz(t, 30); at(t, () => say('Count in', 'Left thumb = 2 notes, right thumb = 3 notes', '')); }
          return T;
        }
        const k = c - 2, phase = Math.floor(k / 4) % 3, w = k % 4;
        if (k % 12 === 0) {   // new round: the 2 and the 3 may swap hands
          this.run = this.run || { same: 0 }; let sw = Math.random() < .5; if (k === 0 && !this.first) { this.first = true; sw = false; } else if (sw === this.swap && this.run.same >= 1) sw = !sw; this.run.same = sw === this.swap ? this.run.same + 1 : 0; this.swap = sw;
          at(t, () => { if (R === this) { this.swapShown = sw; polyLabels(sw); } });
        }
        const L2 = [t, t + spb], L3 = [t, t + T / 3, t + 2 * T / 3];
        if (phase < 2) { L2.forEach((x, n) => click(x, n === 0)); if (S.buzz !== 'off') buzz(t, 30); if (S.buzz === 'all') buzz(t + spb, 15); }
        if (phase === 0) L3.forEach(x => wood(x));
        if (w === 0) {
          at(t, () => say(['Both playing', 'Only the 2 plays', 'Silent'][phase], ['Copy it: left tap = 2, right tap = 3', 'Keep the 3 on your right, no help', 'Both from memory'][phase], null));   // keep the last round's result on screen
          if (phase === 1) this.res = { t0: t, L: [], R: [] };
        }
        if (phase > 0) { this.res.L.push(...L2); this.res.R.push(...L3); }
        if (phase === 2 && w === 3) { const r = this.res; at(t + T + .15, () => this.judge(r)); }
        return T;
      },
      judge(r) {
        const win = { L: this.spb * .3, R: this.T / 3 * .3 };
        const score = side => { const taps = this.taps.filter(x => x.side === side).map(x => x.t); let hit = 0;
          r[side].forEach(g => { let bi = -1; taps.forEach((x, n) => { if (Math.abs(x - g) < win[side] && (bi < 0 || Math.abs(x - g) < Math.abs(taps[bi] - g))) bi = n; }); if (bi >= 0) { hit++; taps[bi] = -9; } }); return hit; };
        const l = score('L'), rr = score('R');
        const n = r.L.length + r.R.length;
        say(null, null, `Last round · The 2: ${l} of ${r.L.length}. The 3: ${rr} of ${r.R.length}.${l + rr === n ? ' ✨ Perfect round!' : ''}`);
        if (l + rr === n) celebrate();
        this.taps = [];
      }
    };
  }

  /* ---------- double time ---------- */
  // The click stays at the set tempo. Four steps of 2 bars each: normal time, double time with every tick, double time with only the clicks, double time silent.
  function gameDouble() {
    const spb = 60 / S.bpm, h = spb / 2;
    const SEG = [['Normal', 'Normal time', 'Tap on every click'],
      ['Every tick', 'Double time', 'Tap on every tick: two taps for each click'],
      ['Clicks only', 'Double time', 'The ticks in between are gone. Keep them going yourself'],
      ['Silent', 'Double time, silent', 'The soft tick is beat 1. Keep the double-time pulse in your head']];
    return {
      spb, i: 0, nextT: ctx.currentTime + .2, taps: [], used: new Set(), lines: [],
      step(t) {
        const i = this.i++, seg = Math.floor(i / 16) % 4, w = i % 16, onClick = w % 2 === 0, db = w % 4 === 0;   // db: beat 1 of a double-time bar
        if (w === 0) { this.cur = { seg, targets: [], t0: t, p: seg === 0 ? spb : h }; at(t, () => say(SEG[seg][1], SEG[seg][2], null)); }
        const c = this.cur;
        if (seg === 0) {
          if (onClick) {
            const a = w % 8 === 0; click(t, a); if (a ? S.buzz !== 'off' : S.buzz === 'all') buzz(t, a ? 30 : 15);
            if (!(i < 4)) c.targets.push(t);   // the first two clicks are the count-in
          }
        } else {
          c.targets.push(t);
          if (seg === 1) { if (db) click(t, true); else if (onClick) click(t, false); else tone(t, 'sine', 1100, .18, .04); }
          if (seg === 2 && onClick) click(t, db);
          if (seg === 3 && w === 0) tone(t, 'sine', 900, .22, .06);
          if (seg < 3 ? (db ? S.buzz !== 'off' : onClick && S.buzz === 'all') : (w === 0 && S.buzz !== 'off')) buzz(t, db ? 30 : 15);
        }
        if (w === 15) { const last = c.targets[c.targets.length - 1]; at(last + .9 * c.p, () => this.judge(c)); }
        return h;
      },
      judge(c) {
        const p = c.p, win = p * .4, n = c.targets.length, errs = []; let hit = 0;
        const taps = this.taps.filter(x => x > c.t0 - p && x < c.targets[n - 1] + p);
        c.targets.forEach(g => { let best = null, bt = null; taps.forEach(x => { if (this.used.has(x)) return; const e = x - g; if (Math.abs(e) < win && (best === null || Math.abs(e) < Math.abs(best))) { best = e; bt = x; } }); if (bt !== null) { this.used.add(bt); errs.push(best); hit++; } });
        this.taps = this.taps.filter(x => x > c.targets[n - 1] - p);
        if (c.seg === 0) this.lines = [];
        const perfect = hit === n;
        let line = `${SEG[c.seg][0]}: ${hit} of ${n}${perfect ? ' ✨' : ''}`;
        if (c.seg === 3 && errs.length >= 4) { const last = ms(errs[errs.length - 1]), first = ms(errs[0]); line += Math.abs(last - first) < 25 ? ' · steady' : last > first ? ' · you slowed down' : ' · you sped up'; }
        this.lines.push(line); say(null, null, this.lines.join('\n'));
        if (c.seg === 3 && perfect) celebrate();
      }
    };
  }

  function polyLabels(sw) {
    const L = $('#nPadL'), Rr = $('#nPadR');
    L.textContent = sw ? '3' : '2'; Rr.textContent = sw ? '2' : '3';
    L.style.borderColor = sw ? '#b58f4a' : '#4f6f8f'; Rr.style.borderColor = sw ? '#4f6f8f' : '#b58f4a';   // 2 = blue edge, 3 = gold edge
    L.style.fontSize = Rr.style.fontSize = '64px';
  }

  /* ---------- engine ---------- */
  const GAMES = { vanish: gameVanish, guess: gameGuess, poly: () => gamePoly(), double: gameDouble, demo: () => gamePoly(true) };
  function pump() {
    if (!R) return;
    while (R.nextT != null && R.nextT < ctx.currentTime + .15) {
      const d = R.step(R.nextT);
      R.nextT = d == null ? null : R.nextT + d;
    }
  }
  function begin(g) {
    gen++; audio(); R = GAMES[g || S.game](); R.sound = S.sound; polyLabels(false);
    timer = setInterval(pump, 25); pump();
    $('#nGo').textContent = 'Stop';
    try { navigator.wakeLock && navigator.wakeLock.request('screen').then(w => { wake = w; }).catch(() => {}); } catch (e) {}
  }
  function again() { if (!R) return; gen++; clearInterval(timer); const g = S.game; R = null; if (g === S.game && !$('#night').hidden) { begin(); } }
  function stop() {
    gen++; clearInterval(timer); timer = null; R = null;
    try { bus && bus.disconnect(); } catch (e) {}
    try { wake && wake.release(); } catch (e) {} wake = null;
    $('#nGo').textContent = 'Start';
    say(...GAME_TXT[S.game], '');
  }
  const GAME_TXT = {
    vanish: ['Vanishing beat', 'The click plays, then goes silent. Keep tapping every beat, and see how far you drift'],
    guess: ['Tempo guess', 'It plays 8 beats. Then you tap the same tempo with no click'],
    poly: ['3 against 2', 'Left thumb taps 2 evenly, right thumb taps 3 evenly. Both land together on beat 1'],
    double: ['Double time', 'The click stays put. You feel twice as fast: normal, then double with every tick, then half the ticks, then silent']
  };

  /* ---------- taps ---------- */
  function tap(ev, side) {
    if (!R) return;
    const heard = ctx.currentTime - Math.max(0, performance.now() - ev.timeStamp) / 1000;
    const t = heard - lag();
    if (S.game === 'poly') { const lg = R.swapShown ? (side === 'L' ? 'R' : 'L') : side; R.taps.push({ t, side: lg }); if (R.demo) (lg === 'R' ? padR : padL)(ctx.currentTime); }
    else if (S.game === 'vanish' || S.game === 'double') R.taps.push(t);
    else if (R.onTap) R.onTap(t);
    const p = $(side === 'R' ? '#nPadR' : '#nPadL'); p.classList.add('hit'); setTimeout(() => p.classList.remove('hit'), 90);
  }
  $('#nPadL').addEventListener('pointerdown', e => { e.preventDefault(); tap(e, 'L'); });
  $('#nPadR').addEventListener('pointerdown', e => { e.preventDefault(); tap(e, 'R'); });
  document.addEventListener('keydown', e => {
    if ($('#night').hidden) return;
    if (e.code === 'Escape') { close(); return; }
    if (['Space', 'KeyF', 'KeyJ', 'KeyT', 'ArrowUp', 'ArrowDown'].includes(e.code)) {
      e.stopImmediatePropagation(); e.preventDefault();
      if (e.repeat) return;
      if (e.code === 'KeyF' || e.code === 'Space' || e.code === 'KeyT') tap(e, 'L'); else if (e.code === 'KeyJ') tap(e, 'R');
    }
  }, true);

  /* ---------- UI ---------- */
  function paint() {
    document.querySelectorAll('#nGame button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.game));
    document.querySelectorAll('#nSound button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === (S.sound ? '1' : '0')));
    document.querySelectorAll('#nBuzz button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.buzz));
    document.querySelectorAll('#nBars button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === String(S.bars)));
    $('#nBpm').textContent = S.bpm + ' bpm';
    $('#nTempoRow').style.display = S.game === 'guess' ? 'none' : '';
    $('#nRange').style.display = S.game === 'guess' ? '' : 'none';
    $('#nRMin').value = S.gmin; $('#nRMax').value = S.gmax; $('#nRMinV').textContent = S.gmin + ' bpm'; $('#nRMaxV').textContent = S.gmax + ' bpm';
    $('#nBars').style.display = S.game === 'vanish' ? '' : 'none';
    $('#nPadR').style.display = S.game === 'poly' ? '' : 'none';
    $('#nShow').style.display = S.game === 'poly' ? '' : 'none';
    $('#nPadL').textContent = S.game === 'poly' ? 'Left · 2' : 'Tap';
    $('#nPadR').textContent = 'Right · 3';
    ['#nPadL', '#nPadR'].forEach(q => { $(q).style.borderColor = ''; $(q).style.fontSize = ''; });
    if (S.game === 'poly') polyLabels(false);
  }
  document.querySelectorAll('#nGame button').forEach(b => b.onclick = () => { S.game = b.dataset.v; save(); if (R) stop(); paint(); say(...GAME_TXT[S.game], ''); });
  document.querySelectorAll('#nSound button').forEach(b => b.onclick = () => { S.sound = b.dataset.v === '1'; save(); if (bus) bus.gain.value = S.sound ? 1 : 0; paint(); });
  document.querySelectorAll('#nBuzz button').forEach(b => b.onclick = () => { S.buzz = b.dataset.v; save(); paint(); if (S.buzz !== 'off' && navigator.vibrate) navigator.vibrate(30); });
  document.querySelectorAll('#nBars button').forEach(b => b.onclick = () => { S.bars = +b.dataset.v; save(); if (R) { stop(); } paint(); });
  $('#nRMin').oninput = e => { S.gmin = Math.min(+e.target.value, S.gmax - 10); save(); paint(); };
  $('#nRMax').oninput = e => { S.gmax = Math.max(+e.target.value, S.gmin + 10); save(); paint(); };
  const bpmSet = d => { S.bpm = Math.min(160, Math.max(40, S.bpm + d)); save(); if (R) { stop(); } paint(); };
  $('#nDn').onclick = () => bpmSet(-4); $('#nUp').onclick = () => bpmSet(4);
  $('#nGo').onclick = () => (R ? stop() : begin());
  $('#nShow').onclick = () => { if (R) stop(); begin('demo'); };
  function open() {
    if ($('#play') && $('#play').classList.contains('on')) $('#play').click();
    if (window.Groove && window.Groove.on && $('#grooveBtn')) $('#grooveBtn').click();
    $('#night').hidden = false; $('#nightBtn').setAttribute('aria-pressed', 'true'); paint(); say(...GAME_TXT[S.game], '');
  }
  function close() { stop(); $('#night').hidden = true; $('#nightBtn').setAttribute('aria-pressed', 'false'); }
  $('#nightBtn').onclick = open; $('#nX').onclick = close;
  window.NightMode = { open, close };
})();
