/* Night mode: a black screen, optional vibration, and four games that train your sense of time without an instrument.
   Vanishing beat · Tempo guess · 3 against 2 · Double time · four triplet games */
(function () {
  const $ = s => document.querySelector(s);
  const KEY = 'lab:night';
  const S = Object.assign({ sound: true, buzz: 'beat1', bpm: 70, game: 'vanish', bars: 4, gmin: 60, gmax: 140, ptempo: 'fixed', swapOn: true, sc: 'slash', sp: 2, cm: 2, pmin: 50, pmax: 90, tmin: 50, tmax: 90, ttempo: 'rand', eclick: 'stay', ewait: 0, eclimb: 0, emix: 0, erep: 1 }, (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } })());
  if (S.game === 'tgrid') S.game = 'techo';
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  document.head.insertAdjacentHTML('beforeend', `<style>
  #nightBtn[aria-pressed=true]{background:var(--accbg);color:var(--acc);border-color:var(--acc)}
  #night{position:fixed;inset:0;z-index:99999;overflow-y:auto;background:#000;color:#8a6d3b;display:flex;flex-direction:column;gap:10px;padding:12px 12px calc(14px + env(safe-area-inset-bottom));font-family:Inter,system-ui,sans-serif;-webkit-user-select:none;user-select:none;touch-action:manipulation}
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
  #night #nViewer{position:absolute;inset:0;z-index:6;background:#000;padding:12px calc(12px + env(safe-area-inset-right)) calc(16px + env(safe-area-inset-bottom)) 12px;overflow:auto;display:flex;flex-direction:column;gap:10px}
  #night #nViewer[hidden]{display:none!important}
  #night .nvtxt{font-size:14px;line-height:1.6;color:#a98445}
  #night .nvtxt b{color:#c9a15a;font-weight:600}
  #night .nvh{font:700 17px Fraunces,Georgia,serif;color:#b58f4a}
  #night #nBot{position:sticky;bottom:calc(-14px - env(safe-area-inset-bottom));background:#000;padding:8px 0 calc(14px + env(safe-area-inset-bottom));z-index:3}
  #night #nPads{flex:1 0 auto}
  #night #nGo{min-height:52px;font-size:16px;border-color:#4a3920;color:#b58f4a}
  #night #nGlow{position:absolute;inset:0;pointer-events:none;opacity:0;background:radial-gradient(circle at 50% 45%,rgba(233,185,110,.55),rgba(233,185,110,.12) 45%,transparent 70%)}
  #night #nGlow.go{animation:nglow 1.4s ease-out}
  /* big pads: the tap area takes over the whole screen, the text floats on top (button in the bottom row) */
    #night.full{padding:0;gap:0;overflow:hidden}
    #night.full>.nrow:not(#nBot),#night.full #nRange,#night.full #nShow,#night.full #nVizBtn{display:none!important}
    #night.full #nPads{position:fixed;inset:0;z-index:2;gap:0;min-height:0}
    #night.full #nPads button{border-radius:0;border-width:1px}
    #night.full #nNow,#night.full #nSub,#night.full #nScore{position:fixed;left:0;right:0;z-index:4;pointer-events:none;margin:0;text-shadow:0 0 6px #000,0 0 12px #000}
    #night.full #nNow{top:calc(8px + env(safe-area-inset-top));font-size:22px;min-height:0}
    #night.full #nSub{top:calc(44px + env(safe-area-inset-top));font-size:12px;min-height:0;padding:0 16px}
    #night.full #nScore{bottom:calc(60px + env(safe-area-inset-bottom));font-size:12px;min-height:0;padding:0 16px;line-height:1.3}
    #night.full #nBot{position:fixed;right:calc(8px + env(safe-area-inset-right));bottom:calc(8px + env(safe-area-inset-bottom));left:auto;padding:0;background:transparent;z-index:5;width:auto}
    #night.full #nBot .nb{min-height:40px;opacity:.75;flex:0 0 auto!important;background:#000}
  @keyframes nglow{0%{opacity:0}15%{opacity:1}100%{opacity:0}}
  </style>`);

  $('.ctrls').insertAdjacentHTML('beforeend', '<button class="btn" id="nightBtn" aria-pressed="false">Night mode</button>');
  document.body.insertAdjacentHTML('beforeend', `<div id="night" hidden><div id="nGlow"></div>
    <div class="nrow"><button class="nb" id="nX" aria-label="Close">✕</button>
      <div class="nseg" id="nGame"><button data-v="vanish">Vanishing beat</button><button data-v="guess">Tempo guess</button><button data-v="poly">3 against 2</button><button data-v="double">Double time</button><button data-v="tvanish">Triplet vanish</button><button data-v="techo">Triplet echo</button><button data-v="tswap">Swap grid</button><button data-v="sloop">Clave non-stop</button><button data-v="sclave">Clave</button><button data-v="svanish">Clave keep it</button><button data-v="scomp">Clave comp</button><button data-v="shands">Clave two hands</button></div></div>
    <div class="nrow"><div class="nseg" id="nSound"><button data-v="1">Sound</button><button data-v="0">No sound</button></div>
      <div class="nseg" id="nBuzz"><button data-v="off">No buzz</button><button data-v="beat1">Buzz on 1</button><button data-v="all">Buzz every beat</button></div></div>
    <div class="nrow" id="nTempoRow"><button class="nb" id="nDn" aria-label="Slower">−</button><span id="nBpm"></span><button class="nb" id="nUp" aria-label="Faster">+</button>
      <div class="nseg" id="nBars"><button data-v="2">2 bars silent</button><button data-v="4">4 bars silent</button></div></div>
    <div class="nrow" id="nSevenRow"><div class="nseg" id="nSPat"><button data-v="slash">Slashes</button><button data-v="clap">Clap your hands</button><button data-v="e11">11/8 clave</button></div><div class="nseg" id="nSComp"><button data-v="1">Comp 1 hit a bar</button><button data-v="2">2 hits</button><button data-v="3">3 hits</button></div><div class="nseg" id="nSPulse"><button data-v="1">Pulse: quarter</button><button data-v="2">half</button><button data-v="4">whole</button></div></div>
    <div class="nrow" id="nPTempoRow"><div class="nseg" id="nPTempo"><button data-v="fixed">Fixed tempo</button><button data-v="rand">Random tempo each round</button></div>
      <div class="nseg" id="nSwap"><button data-v="1">Switch sides</button><button data-v="0">Keep sides</button></div></div>
    <div class="nrow" id="nEchoRow"><button class="nb" id="nELDn" aria-label="Easier level">−</button><span id="nEL"></span><button class="nb" id="nELUp" aria-label="Harder level">+</button></div>
    <div class="nrow" id="nEchoOpt"><div class="nseg" id="nEClick"><button data-v="stay">Click stays</button><button data-v="gone">Click vanishes</button></div><div class="nseg" id="nEWait"><button data-v="0">Tap right away</button><button data-v="1">Wait a bar</button></div>
      <div class="nseg" id="nEClimb"><button data-v="0">Same tempo</button><button data-v="1">Tempo climbs</button></div><div class="nseg" id="nERep"><button data-v="1">Repeat until perfect</button><button data-v="0">New each round</button></div><div class="nseg" id="nEMix"><button data-v="0">In order</button><button data-v="1">Mixed levels</button></div></div>
    <div id="nRange"><label class="nrng"><span>Slowest</span><input type="range" id="nRMin" min="40" max="200" step="2"><span id="nRMinV"></span></label>
      <label class="nrng"><span>Fastest</span><input type="range" id="nRMax" min="40" max="200" step="2"><span id="nRMaxV"></span></label></div>
    <div id="nNow"></div><div id="nSub"></div><div id="nScore" aria-live="polite"></div>
    <div id="nPads"><button id="nPadL"></button><button id="nPadR"></button></div>
    <div class="nrow" id="nBot"><button class="nb" id="nGo" style="flex:1">Start</button><button class="nb" id="nFull" style="min-height:52px" aria-label="Make the tap area fill the screen">⤢ Big pads</button><button class="nb" id="nShow" style="min-height:52px">Show me how</button><button class="nb" id="nVizBtn" style="min-height:52px" hidden>Visualise</button></div>
    <div id="nViewer" hidden><div class="nrow" style="padding-left:56px"><button class="nb" id="nVBack">← Back</button><span class="nvh" id="nVHead">Last round</span></div><div id="nVChart"></div><div class="nvtxt" id="nVTxt"></div></div>
  </div>`);

  /* ---------- sound, vibration, timing ---------- */
  let ctx = null, bus = null, R = null, timer = null, wake = null, gen = 0;
  function audio() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state !== 'running') ctx.resume();
    bus = ctx.createGain(); bus.gain.value = S.sound ? .8 : 0;
    const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -14; lim.knee.value = 8; lim.ratio.value = 20; lim.attack.value = .002; lim.release.value = .12;   // sounds that land together (click + wood + thump) no longer clip
    bus.connect(lim); lim.connect(ctx.destination);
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
  const cue = t => { tone(t, 'sine', 3100, .16, .03); tone(t, 'triangle', 1050, .22, .07); };   // soft, bright tick: your turn starts now
  const wood = t => { tone(t, 'triangle', 392, .5, .09); tone(t, 'sine', 784, .12, .09); };
  const padL = (t, k = 1) => { tone(t, 'triangle', 196, .75 * k, .2); tone(t, 'sine', 98, .4 * k, .2); };   // low thump = left pad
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
            if (k === L) { const s = this.sil; at(t + spb + 2 * lag(), () => this.judge(s)); }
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
  const rkeys = () => S.game === 'tvanish' ? ['tmin', 'tmax'] : S.game === 'poly' ? ['pmin', 'pmax'] : ['gmin', 'gmax'];
  const tkey = () => S.game === 'tvanish' ? 'ttempo' : 'ptempo';
  const rndBpm = prev => { const [ka, kb] = rkeys(), lo = Math.min(S[ka], S[kb] - 10), hi = Math.max(S[kb], lo + 10), apart = Math.min(8, Math.floor((hi - lo) / 3)); let b, n = 0; do b = lo + 2 * Math.floor(Math.random() * ((hi - lo) / 2 + 1)); while (prev && Math.abs(b - prev) < apart && ++n < 50); return b; };
  function gamePoly(demo) {
    let spb = 60 / (demo ? Math.min(S.bpm, 60) : S.ptempo === 'rand' ? rndBpm(0) : S.bpm), T = 2 * spb;   // random mode: a new tempo for every round   // one cycle: 2 steady beats against 3 evenly spaced notes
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
        if (k % 12 === 0 && k > 0 && S.ptempo === 'rand') { spb = 60 / rndBpm(Math.round(60 / spb)); T = 2 * spb; this.spb = spb; this.T = T; }
        if (k % 12 === 0) {   // new round: the 2 and the 3 may swap hands
          this.run = this.run || { same: 0 }; let sw = S.swapOn !== false && Math.random() < .5; if (k === 0 && !this.first) { this.first = true; sw = false; } else if (S.swapOn !== false && sw === this.swap && this.run.same >= 1) sw = !sw; this.run.same = sw === this.swap ? this.run.same + 1 : 0; this.swap = sw;
          at(t, () => { if (R === this) { this.swapShown = sw; polyLabels(sw); } });
        }
        const L2 = [t, t + spb], L3 = [t, t + T / 3, t + 2 * T / 3];
        if (phase < 2) { L2.forEach((x, n) => click(x, n === 0)); if (S.buzz !== 'off') buzz(t, 30); if (S.buzz === 'all') buzz(t + spb, 15); }
        if (phase === 0) L3.forEach(x => wood(x));
        if (w === 0) {
          const tl = S.ptempo === 'rand' ? ' · ' + Math.round(60 / spb) + ' bpm' : '';
          at(t, () => say(['Both playing', 'Only the 2 plays', 'Silent'][phase], ['Copy it: left tap = 2, right tap = 3' + tl, 'Keep the 3 on your right, no help', 'Both from memory'][phase], null));   // keep the last round's result on screen
          if (phase === 1) this.res = { t0: t, spb, T, L: [], R: [] };
        }
        if (phase > 0) { this.res.L.push(...L2); this.res.R.push(...L3); }
        if (phase === 2 && w === 3) { const r = this.res; at(t + T + .15 + 2 * lag(), () => this.judge(r)); }
        return T;
      },
      judge(r) {
        const win = { L: r.spb * .3, R: r.T / 3 * .3 };
        const snap = this.taps.map(x => ({ t: x.t, side: x.side }));   // kept for the Visualise view
        const mt = (side, targets) => { const taps = snap.filter(x => x.side === side), used = new Set(); return targets.map(g => { let bi = -1, best = 0; taps.forEach((x, n) => { if (used.has(n)) return; const e = x.t - g; if (Math.abs(e) < win[side] && (bi < 0 || Math.abs(e) < Math.abs(best))) { bi = n; best = e; } }); if (bi < 0) return { t: g, e: null }; used.add(bi); return { t: g, e: best }; }); };
        LASTR = { game: 'poly', t0: r.t0, T: r.T, bpm: Math.round(60 / r.spb), L: mt('L', r.L), R: mt('R', r.R) }; $('#nVizBtn').hidden = false;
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
        if (w === 15) { const last = c.targets[c.targets.length - 1]; at(last + .9 * c.p + 2 * lag(), () => this.judge(c)); }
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

  /* ---------- triplet games ---------- */
  // match taps to targets (each tap counts once); errs[i] is the timing error of target i, or null if it was missed
  function match(g, targets, win, pad) {
    const errs = []; let hit = 0;
    const pd = pad || win * 2, taps = g.taps.filter(x => x > targets[0] - pd && x < targets[targets.length - 1] + pd);
    targets.forEach((tg, i) => { let best = null, bt = null;
      taps.forEach(x => { if (g.used.has(x)) return; const e = x - tg; if (Math.abs(e) < win && (best === null || Math.abs(e) < Math.abs(best))) { best = e; bt = x; } });
      if (bt !== null) { g.used.add(bt); errs[i] = best; hit++; } else errs[i] = null; });
    const extraTaps = taps.filter(x => !g.used.has(x)), extra = extraTaps.length;
    g.taps = g.taps.filter(x => x > targets[targets.length - 1] - win);
    return { hit, errs, extra, extraTaps };
  }
  const voice = t => tone(t, 'sine', 1100, .2, .04);   // the soft notes between the clicks

  // 1. Triplet vanish: click + three soft notes per beat, then the soft notes go (click stays), then everything goes
  function gameTVanish() {
    const rand = S.ttempo !== 'fixed'; let bpm0 = rand ? rndBpm(0) : S.bpm, spb = 60 / bpm0, u = spb / 3;
    const BL = [['Listen', 'The click and three notes in every beat. Let them settle in your body'],
      ['Click stays', 'The soft notes are gone. Tap all three in every beat: 1 2 3, 1 2 3…'],
      ['Listen', 'The click and three notes in every beat'],
      ['Silent', 'Only a soft tick on beat 1. Keep the triplets going in your head']];
    return {
      spb, i: 0, nextT: ctx.currentTime + .2, taps: [], used: new Set(), lines: [],
      step(t) {
        const i = this.i++, beat = Math.floor(i / 3), sub = i % 3, blk = Math.floor(beat / 8) % 4, bp = beat % 4;
        if (i % 96 === 0 && i > 0 && rand) { bpm0 = rndBpm(bpm0); spb = 60 / bpm0; u = spb / 3; this.spb = spb; }   // a new tempo every round
        if (i % 24 === 0) { this.cur = { blk, targets: [], slots: [], u, bpm: bpm0 }; at(t, () => say(BL[blk][0], BL[blk][1] + (rand ? ` · ${bpm0} bpm` : ''), null)); if (blk === 0) this.lines = []; }
        const c = this.cur;
        if (blk === 0 || blk === 2) { if (sub === 0) { click(t, bp === 0); if (bp === 0 ? S.buzz !== 'off' : S.buzz === 'all') buzz(t, bp === 0 ? 30 : 15); } else voice(t); }
        else {
          c.targets.push(t); c.slots.push({ t, on: true, k: sub, beat: beat % 8 });
          if (blk === 1 && sub === 0) { click(t, bp === 0); if (bp === 0 ? S.buzz !== 'off' : S.buzz === 'all') buzz(t, bp === 0 ? 30 : 15); }
          if (blk === 3 && i % 24 === 0) { tone(t, 'sine', 900, .22, .06); buzz(t, 30); }
        }
        if (i % 24 === 23 && c.targets.length) { const last = c.targets[c.targets.length - 1]; at(last + .9 * u + 2 * lag(), () => this.judge(c)); }
        return u;
      },
      judge(c) {
        const u = c.u, r = match(this, c.targets, u * .4, u * 1.5), n = c.targets.length, perfect = r.hit === n && !r.extra;
        let line = `${c.blk === 1 ? 'Click stays' : 'Silent'}${rand ? ' · ' + c.bpm + ' bpm' : ''}: ${r.hit} of ${n}${perfect ? ' ✨' : ''}${r.extra ? ` · ${r.extra} extra` : ''}`;
        const pos = [0, 1, 2].map(k => { const e = r.errs.filter((x, i) => i % 3 === k && x != null); return e.length >= 2 ? ms(mean(e)) : null; });
        if (pos.every(x => x != null)) { const worst = pos.reduce((a, x, k) => Math.abs(x) > Math.abs(pos[a]) ? k : a, 0);
          line += Math.abs(pos[worst]) < 25 ? ' · even' : ` · note ${worst + 1} was ${Math.abs(pos[worst])} ms ${pos[worst] > 0 ? 'late' : 'early'}`; }
        this.lines.push(line); say(null, null, this.lines.join('\n'));
        c.slots.forEach((sl, i) => { sl.e = r.errs[i]; });
        setViz({ game: 'tvanish', head: 'Triplet vanish · ' + (c.blk === 1 ? 'the click stays' : 'silent') + (rand ? ' · ' + c.bpm + ' bpm' : ''), u, slots: c.slots, extras: r.extraTaps });
        if (c.blk === 3 && perfect) celebrate();
      }
    };
  }

  // 3. Triplet pattern echo: hear a one-beat pattern on the three triplet notes, then tap it back
  // 20 levels. 1-3: one-beat patterns (hand-picked). 4-8: two-beat patterns. 9-20: one pattern across all four beats, built to fit the level's rules
  const TPAT = [[[1, 1, 1], [1, 0, 0], [1, 1, 0]], [[1, 0, 1], [0, 1, 1], [1, 1, 0]], [[0, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1]]];
  // L = slots (3 per beat), lo..hi = number of notes, anchor = starts on a note, maxDown = most notes allowed on the first triplet note of a beat, minDown = fewest
  const TLV = [null, null, null,
    { L: 6, lo: 2, hi: 3, anchor: 1 }, { L: 6, lo: 3, hi: 4, anchor: 1 }, { L: 6, lo: 3, hi: 4 }, { L: 6, lo: 2, hi: 3, maxDown: 1 }, { L: 6, lo: 3, hi: 5, maxDown: 1 },
    { L: 12, lo: 4, hi: 6, anchor: 1, minDown: 2 }, { L: 12, lo: 5, hi: 7, anchor: 1, minDown: 2 }, { L: 12, lo: 4, hi: 6, anchor: 1, minDown: 1 }, { L: 12, lo: 5, hi: 7, minDown: 1 },
    { L: 12, lo: 4, hi: 6, maxDown: 2 }, { L: 12, lo: 6, hi: 8, maxDown: 2 }, { L: 12, lo: 5, hi: 7, maxDown: 1 }, { L: 12, lo: 6, hi: 8, maxDown: 1 },
    { L: 12, lo: 4, hi: 6, maxDown: 0 }, { L: 12, lo: 6, hi: 8, maxDown: 0 }, { L: 12, lo: 6, hi: 8, maxDown: 1 }, { L: 12, lo: 8, hi: 10, maxDown: 1 },
    { L: 24, lo: 8, hi: 11, anchor: 1, minDown: 2 }, { L: 24, lo: 9, hi: 12, maxDown: 3 }, { L: 24, lo: 10, hi: 13, maxDown: 2 }, { L: 24, lo: 10, hi: 14, maxDown: 0 }];   // 21-24: a pattern two bars long
  const NLV = TLV.length;
  function tpat(lvl, last) {
    if (lvl < 3) { const lst = TPAT[lvl]; let p; do { p = rnd(lst); } while (lst.length > 1 && patTxt(p) === last); return p; }
    const c = TLV[lvl]; let p;
    for (let n = 0; n < 400; n++) {
      p = Array.from({ length: c.L }, () => 0); const k = c.lo + Math.floor(Math.random() * (c.hi - c.lo + 1));
      for (let m = 0; m < k;) { const x = Math.floor(Math.random() * c.L); if (!p[x]) { p[x] = 1; m++; } }
      const dn = p.filter((v, x) => v && x % 3 === 0).length;
      if (c.anchor && !p[0]) continue;
      if (c.maxDown != null && dn > c.maxDown) continue;
      if (c.minDown != null && dn < c.minDown) continue;
      if (c.L > 3 && p.slice(0, 3).join() === p.slice(3, 6).join() && (c.L === 6 || p.slice(0, 6).join() === p.slice(6).join())) continue;   // no pattern that is just a smaller one repeated
      if (c.L === 12 && p.slice(0, 6).join() === p.slice(6).join()) continue;
      if (c.L === 24 && (p.slice(0, 12).join() === p.slice(12).join() || p.slice(0, 6).join() === p.slice(6, 12).join())) continue;
      if (patTxt(p) === last) continue;
      return p;
    }
    return p;
  }
  const patTxt = p => p.map((x, k) => x ? k % 3 + 1 : '_').reduce((a, c, k) => a + (k && k % 3 === 0 ? '  ·  ' : k ? ' ' : '') + c, '');
  function gameTEcho() {
    let spb = 60 / S.bpm, u = spb / 3;
    const G = {
      get spb() { return spb; }, i: 0, nextT: ctx.currentTime + .2, taps: [], used: new Set(), lvl: Math.min(S.tl || 0, NLV - 1), good: 0, last: '', done: 0, perf: 0,
      c0: 0, cl: 30, W: 12, TS: 12, nb: null,
      step(t) {
        const rs = this.i - this.c0; this.i++;
        if (rs === 0) {   // a new round: tempo, level and the length of the round are fixed here
          if (this.nb) { S.bpm = this.nb; this.nb = null; save(); spb = 60 / S.bpm; u = spb / 3; paint(); }
          const retry = !!(S.erep && this.pat && this.miss && this.rl <= this.lvl);   // missed last time: the same pattern again
          if (!retry) { this.rl = S.emix ? Math.floor(Math.random() * (this.lvl + 1)) : this.lvl; const p0 = tpat(this.rl, this.last); this.last = patTxt(p0); this.pat = p0; }
          const p = this.pat; this.retry = retry; this.targets = []; this.slots = [];
          this.W = Math.max(12, p.length); this.TS = this.W + (S.ewait ? 12 : 0); this.cl = this.TS + this.W + 6; this.gone = S.eclick === 'gone';
          at(t, () => say(retry ? 'Listen · same again' : 'Listen', retry ? 'The same pattern once more, then play it back. Don\'t tap yet' : 'The pattern plays through, then you play it back. Don\'t tap yet', null));
          if (S.ewait) at(t + this.W * u, () => say('Hold it', 'Silence. Keep the pattern in your head', null));
          at(t + this.TS * u, () => say('Your turn', 'Tap the pattern back' + (this.gone ? ', no click' : ''), null));
          at(t + (this.TS + this.W) * u, () => say(null, 'Breathe. A new pattern is coming', null));
        }
        const { W, TS } = this, beat = Math.floor(rs / 3), sub = rs % 3, listen = rs < W, turn = rs >= TS && rs < TS + W;
        if (sub === 0 && (!this.gone || listen)) { const a = beat % 4 === 0; click(t, a); if (a ? S.buzz !== 'off' : S.buzz === 'all') buzz(t, a ? 30 : 15); }
        if (rs === TS) cue(t);
        if (listen) { if (this.pat[rs % this.pat.length]) wood(t); }
        else if (turn) { const k = rs - TS, on = !!this.pat[k % this.pat.length]; this.slots.push({ t, on, k: sub, beat: Math.floor(k / 3) }); if (on) this.targets.push(t); }
        if (rs === TS + W - 1) { const tg = this.targets, p = this.pat, lvl = this.rl, sl = this.slots;
          if (tg.length) at(t + .9 * u + 2 * lag(), () => this.judge(tg, p, lvl, sl)); }
        if (rs === this.cl - 1) this.c0 += this.cl;
        return u;
      },
      judge(tg, p, lvl, sl) {
        const r = match(this, tg, u * .4, u * 1.5), perfect = r.hit === tg.length && !r.extra;
        let q = 0; sl.forEach(x => { if (x.on) x.e = r.errs[q++]; });
        setViz({ game: 'techo', head: 'Triplet echo · level ' + (lvl + 1) + ' · ' + patTxt(p), u, slots: sl, extras: r.extraTaps });
        this.done++; if (perfect) this.perf++; this.miss = !perfect;
        let up = '';
        if (lvl === this.lvl) {   // only rounds at your level count towards moving up
          if (perfect) this.good++; else this.good = 0;
          if (this.good >= 2 && this.lvl < NLV - 1) { this.lvl++; this.good = 0; S.tl = this.lvl; save(); up = '\nLevel up: harder patterns next'; paint();
            if (S.eclimb) { const nb = Math.min(160, S.bpm + 4); if (nb !== S.bpm) { this.nb = nb; up += ' · ' + nb + ' bpm'; } } }
        }
        const miss = tg.length - r.hit;
        say(null, null, `${patTxt(p)}  ${perfect ? '✨' : ''}\n${r.hit} of ${tg.length}${r.extra ? ` · ${r.extra} extra` : ''}${miss && !r.extra ? ' · some notes missed' : ''} · level ${lvl + 1}/${NLV}${up}`);
        if (perfect && this.perf % 3 === 0) celebrate();
      }
    };
    return G;
  }

  // 4. Swap on cue: straight 8ths and triplets over the click. The cue (a low knock on beat 1) means: switch to the other grid
  function gameTSwap() {
    const spb = 60 / S.bpm, h = spb / 6;
    const GN = { e: 'straight 8ths', t: 'triplets' };
    return {
      spb, i: 0, nextT: ctx.currentTime + .2, taps: [], used: new Set(), lines: [],
      step(t) {
        const i = this.i++, cs = i % 96, beat = Math.floor(cs / 6), st = cs % 6, bar = Math.floor(beat / 4), bp = beat % 4;
        if (cs === 0) { this.X = Math.random() < .5 ? 'e' : 't'; this.cyc = []; }
        const X = this.X, Y = X === 'e' ? 't' : 'e', g = bar === 2 ? Y : X;
        const on = g === 't' ? (st === 0 || st === 2 || st === 4) : (st === 0 || st === 3);
        if (bp === 0 && st === 0) {
          this.bar = { bar, g, targets: [], lines: this.cyc, slots: [] };
          const msgs = [['Listen', `${GN[X]}: hear it`], ['Keep going', `Same grid, now the voice is gone`], ['Switch!', 'The knock means: the other grid'], ['Switch back!', 'The knock again: the other grid']];
          at(t, () => say(msgs[bar][0], msgs[bar][1], null));
          if (bar >= 2) wood(t);
        }
        if (st === 0) { click(t, bp === 0); if (bp === 0 ? S.buzz !== 'off' : S.buzz === 'all') buzz(t, bp === 0 ? 30 : 15); }
        if (bar === 0 && on && st !== 0) voice(t);
        if (bar > 0 && on) { this.bar.targets.push(t); this.bar.slots.push({ t, on: true, k: g === 't' ? st / 2 : (st === 0 ? 0 : 1), beat: bp }); }
        if (bp === 3 && st === 5 && bar > 0) { const b = this.bar, last = b.targets[b.targets.length - 1]; at(last + .9 * (spb / (b.g === 't' ? 3 : 2)) + 2 * lag(), () => this.judge(b)); }
        return h;
      },
      judge(b) {
        const p = spb / (b.g === 't' ? 3 : 2), r = match(this, b.targets, p * .4, p * 1.5), n = b.targets.length, perfect = r.hit === n && !r.extra;
        const lab = ['', 'Same grid', 'Switch', 'Switch back'][b.bar];
        b.slots.forEach((sl, i) => { sl.e = r.errs[i]; });
        setViz({ game: 'tswap', head: `Swap grid · ${lab.toLowerCase()} · ${GN[b.g]}`, u: p, slots: b.slots, extras: r.extraTaps });
        b.lines.push(`${lab} · ${GN[b.g]}: ${r.hit} of ${n}${perfect ? ' ✨' : ''}${r.extra ? ` · ${r.extra} extra` : ''}`);
        say(null, null, b.lines.join('\n'));
        if (b.bar === 3 && b.lines.length === 3 && b.lines.every(l => l.includes('✨'))) celebrate();
      }
    };
  }

  /* ---------- visualise the last 3 against 2 round ---------- */
  /* ---------- 7/4: the two pages (slashes and "Clap your hands") ---------- */
  // patterns as eighth-note positions inside one 7/4 bar (14 eighths)
  const SEV = { slash: { n: 'Slashes', hits: [0, 2, 4, 7, 9, 11], txt: '3½ + 3½', len: 14, cl: 2, kn: ['on the beat', 'the "and"'], kf: ee => ee % 2, bf: ee => Math.floor(ee / 2), nm: ee => 'beat ' + (Math.floor(ee / 2) + 1) + (ee % 2 ? ' (the "and")' : '') },
    clap: { n: 'Clap your hands', hits: [0, 4, 8, 11], txt: '2 + 2 + 1½ + 1½', len: 14, cl: 2, kn: ['on the beat', 'the "and"'], kf: ee => ee % 2, bf: ee => Math.floor(ee / 2), nm: ee => 'beat ' + (Math.floor(ee / 2) + 1) + (ee % 2 ? ' (the "and")' : '') },
    e11: { n: '11/8 clave', hits: [0, 3, 5, 7, 9], txt: '123 12 12 12 12', len: 11, cl: 1, kn: ['1', '2', '3'], kf: ee => ee - [0, 3, 5, 7, 9].filter(g => g <= ee).pop(), bf: ee => [0, 3, 5, 7, 9].filter(g => g <= ee).length - 1, nm: ee => 'group ' + ([0, 3, 5, 7, 9].indexOf(ee) + 1) } };
  const gcd = (a, b) => b ? gcd(b, a % b) : a, lcm = (a, b) => a * b / gcd(a, b);
  const SEVPH = { sclave: ['L', 'T'], svanish: ['L', 'T', 'L', 'S'] };
  const SEVNAME = { sclave: 'Clave: play with the click', svanish: 'Clave: keep it', shands: 'Clave: two hands', scomp: 'Clave: comp' };
    function sevenLabels(sw) {
    const L = $('#nPadL'), Rr = $('#nPadR');
    L.textContent = sw ? 'Pattern' : 'Pulse'; Rr.textContent = sw ? 'Pulse' : 'Pattern';
    L.style.borderColor = sw ? '#b58f4a' : '#4f6f8f'; Rr.style.borderColor = sw ? '#4f6f8f' : '#b58f4a';
    L.style.fontSize = Rr.style.fontSize = '26px';
  }
  // one hand: listen, tap it with the click, (listen again, keep it silent)
  function gameSeven(mode) {
    const spb = 60 / S.bpm, u = spb / 2, P = SEV[S.sc] || SEV.slash, hits = P.hits, LEN = P.len, cl = P.cl, BL = 2 * LEN, ph = SEVPH[mode];
    const TXT = { L: ['Listen', 'Click on every beat and the pattern (' + P.txt + '), two bars'], T: ['Your turn, click on', 'Tap the pattern in time with the click. Two bars'], S: ['Silent', 'Only a soft tick on beat 1 of each bar. Keep the pattern going'] };
    return {
      spb, i: 0, nextT: ctx.currentTime + .2, taps: [], used: new Set(), lines: [],
      step(t) {
        const i = this.i++, b = Math.floor(i / BL), e = i % BL, ee = e % LEN, p = ph[b % ph.length];
        if (e === 0) { this.cur = { p, targets: [], slots: [] }; if (b % ph.length === 0) this.lines = []; at(t, () => say(TXT[p][0], TXT[p][1], null)); if (p !== 'L') cue(t); }
        const cur = this.cur, hit = hits.includes(ee);
        if (ee % cl === 0) {
          if (p === 'S') { if (ee === 0) { tone(t, 'sine', 900, .22, .06); buzz(t, 30); } }
          else { click(t, ee === 0); buzz(t, ee === 0 ? 30 : 15); }
        }
        if (p === 'L') { if (hit) wood(t); }
        else { cur.slots.push({ t, on: hit, k: P.kf(ee), beat: P.bf(ee) }); if (hit) cur.targets.push(t); }
        if (e === BL - 1 && p !== 'L') { const last = cur.targets[cur.targets.length - 1]; at(last + .9 * u + 2 * lag(), () => this.judge(cur)); }
        return u;
      },
      judge(cur) {
        const r = match(this, cur.targets, u * .4, u * 1.5), n = cur.targets.length, perfect = r.hit === n && !r.extra;
        this.lines.push(`${cur.p === 'S' ? 'Silent' : 'Click on'}: ${r.hit} of ${n}${perfect ? ' ✨' : ''}${r.extra ? ` · ${r.extra} extra` : ''}`);
        say(null, null, this.lines.join('\n'));
        let q = 0; cur.slots.forEach(x => { if (x.on) x.e = r.errs[q++]; });
        setViz({ game: mode, head: `${SEVNAME[mode]} · ${P.n} · ${cur.p === 'S' ? 'silent' : 'click on'}`, u, slots: cur.slots, extras: r.extraTaps, kn: P.kn });
        if (perfect && (cur.p === 'S' || mode === 'sclave')) celebrate();
      }
    };
  }
  // non-stop: the clave never goes quiet. Click on every beat, pattern as bright wood, beat 1 marked. Nothing to score, just live in it
  function gameSevenLoop() {
    const spb = 60 / S.bpm, u = spb / 2, P = SEV[S.sc] || SEV.slash, hits = P.hits, LEN = P.len, cl = P.cl;
    return {
      spb, i: 0, nextT: ctx.currentTime + .2, taps: [], used: new Set(),
      step(t) {
        const i = this.i++, ee = i % LEN, bar = Math.floor(i / LEN) + 1;
        if (ee === 0) at(t, () => say('Clave non-stop · ' + P.n, 'Pattern ' + P.txt + '. It never stops. Count it, tap it, clap it. Round ' + bar, null));
        if (ee % cl === 0) { click(t, ee === 0); buzz(t, ee === 0 ? 30 : 15); }
        if (hits.includes(ee)) { wood(t); const k = hits.indexOf(ee) + 1; at(t, () => say(null, 'Hit ' + k + ' of ' + hits.length + ' · ' + P.nm(ee) + ' · round ' + bar, null)); }
        return u;
      }
    };
  }
  // comp: the whole clave plays, you are told which 1 or 2 hits are yours, then the clave goes quiet and you play only those
  function gameSevenComp() {
    const spb = 60 / S.bpm, u = spb / 2, P = SEV[S.sc] || SEV.slash, hits = P.hits, LEN = P.len, cl = P.cl, BL = 2 * LEN, PH = ['L', 'T', 'T', 'S'], nh = Math.max(1, Math.min(3, S.cm | 0));
    const nm = P.nm;
    let mine = [], prev = '';
    const pick = () => { let c, k = 0; do { const a = hits.slice().sort(() => Math.random() - .5).slice(0, nh).sort((x, y) => x - y); c = a; } while (c.join() === prev && ++k < 30); prev = c.join(); return c; };
    return {
      spb, i: 0, nextT: ctx.currentTime + .2, taps: [], used: new Set(), lines: [],
      step(t) {
        const i = this.i++, b = Math.floor(i / BL), e = i % BL, ee = e % LEN, ph = PH[b % 4];
        if (e === 0) {
          if (b % 4 === 0) { mine = pick(); this.lines = []; }
          const list = mine.map(nm).join(' and '), mm = mine.slice();
          this.cur = { ph, targets: [], slots: [], mine: mm };
          const TX = { L: ['Listen · yours: ' + list, 'Yours are the bright bell, the rest is soft wood. Listen to where the bell falls in the bar'], T: ['Your turn · play only: ' + list, 'Click on, clave silent. Tap just ' + (nh === 1 ? 'that one' : nh === 2 ? 'those two' : 'those three') + ' in every bar'], S: ['Silent · play only: ' + list, 'Only a tick on beat 1. Same hits, no click'] }[ph];
          at(t, () => say(TX[0], TX[1], null)); if (ph !== 'L') cue(t);
        }
        const cur = this.cur, hit = hits.includes(ee), my = cur.mine.includes(ee);
        if (ee % cl === 0) {
          if (ph === 'S') { if (ee === 0) { tone(t, 'sine', 900, .22, .06); buzz(t, 30); } }
          else { click(t, ee === 0); buzz(t, ee === 0 ? 30 : 15); }
        }
        if (ph === 'L') { if (hit) { if (my) { tone(t, 'sine', 1175, .55, .22); tone(t, 'sine', 2349, .18, .16); } else { tone(t, 'triangle', 392, .22, .08); } } }   // yours = a clear bell, the rest = a soft wood
        else { cur.slots.push({ t, on: my, k: P.kf(ee), beat: P.bf(ee) }); if (my) cur.targets.push(t); }
        if (e === BL - 1 && ph !== 'L') { const last = cur.targets[cur.targets.length - 1]; at(last + .9 * u + 2 * lag(), () => this.judge(cur)); }
        return u;
      },
      judge(cur) {
        const r = match(this, cur.targets, u * .4, u * 1.5), n = cur.targets.length, perfect = r.hit === n && !r.extra;
        this.lines.push(`${cur.ph === 'S' ? 'Silent' : 'Click on'} · ${cur.mine.map(nm).join(' + ')}: ${r.hit} of ${n}${perfect ? ' ✨' : ''}${r.extra ? ` · ${r.extra} extra` : ''}`);
        say(null, null, this.lines.join('\n'));
        let q = 0; cur.slots.forEach(x => { if (x.on) x.e = r.errs[q++]; });
        setViz({ game: 'scomp', head: `Clave comp · ${P.n} · ${cur.mine.map(nm).join(' + ')}`, u, slots: cur.slots, extras: r.extraTaps, kn: P.kn });
        if (perfect && cur.ph === 'S') celebrate();
      }
    };
  }
  // two hands: the pattern against a steady pulse that runs across the bar lines (swaps hands every other cycle)
  function gameSevenHands() {
    const spb = 60 / S.bpm, u = spb / 2, P = SEV[S.sc] || SEV.slash, hits = P.hits, pl = S.sp || 2, LEN = P.len, cl = P.cl, BL = lcm(LEN, 2 * pl), PH = ['L', 'T', 'S'], PN = { 1: 'quarter', 2: 'half', 4: 'whole' }[pl];
    const TXT = sw => ({
      L: ['Listen' + (sw ? ' · hands swapped' : ''), `Listen to the pattern (${P.txt}). In your turn you tap it with one thumb, and a steady ${PN}-note pulse with the other`],
      T: ['Your turn, click on', sw ? 'Left thumb: the pattern. Right thumb: the pulse' : 'Left thumb: the pulse. Right thumb: the pattern'],
      S: ['Silent', 'Only a tick on beat 1 of each bar. Keep both going'] });
    return {
      spb, i: 0, nextT: ctx.currentTime + .2, tapsL: [], tapsR: [], usedL: new Set(), usedR: new Set(), swapShown: false, sw: false, lines: [],
      step(t) {
        const i = this.i++, b = Math.floor(i / BL), e = i % BL, ee = e % LEN, ph = PH[b % 3], cyc = Math.floor(b / 3);
        if (e === 0) {
          if (b % 3 === 0) { const sw = S.swapOn !== false && cyc % 2 === 1; this.sw = sw; this.lines = []; at(t, () => { if (R === this) { this.swapShown = sw; sevenLabels(sw); } }); }
          this.cur = { ph, L: [], R: [], sL: [], sR: [] }; const sw0 = this.sw; at(t, () => say(...TXT(sw0)[ph], null)); if (ph !== 'L') cue(t);
        }
        const cur = this.cur, hp = hits.includes(ee), hl = e % (2 * pl) === 0;
        if (ee % cl === 0) {
          if (ph === 'S') { if (ee === 0) { tone(t, 'sine', 900, .22, .06); buzz(t, 30); } }
          else { click(t, ee === 0); buzz(t, ee === 0 ? 30 : 15); }
        }
        if (ph === 'L') { if (hp) wood(t); }
        else { cur.sR.push({ t, on: hp, k: P.kf(ee), beat: P.bf(ee) }); cur.sL.push({ t, on: hl, k: P.kf(ee), beat: P.bf(ee) }); if (hp) cur.R.push(t); if (hl) cur.L.push(t); }
        if (e === BL - 1 && ph !== 'L') { const last = Math.max(cur.R[cur.R.length - 1] || 0, cur.L[cur.L.length - 1] || 0); at(last + .9 * u + 2 * lag(), () => this.judge(cur)); }
        return u;
      },
      judge(cur) {
        const gL = { taps: this.tapsL, used: this.usedL }, gR = { taps: this.tapsR, used: this.usedR };
        const rL = match(gL, cur.L, u * .4, u * 1.5), rR = match(gR, cur.R, u * .4, u * 1.5); this.tapsL = gL.taps; this.tapsR = gR.taps;
        const perfect = rL.hit === cur.L.length && rR.hit === cur.R.length && !rL.extra && !rR.extra;
        this.lines.push(`${cur.ph === 'S' ? 'Silent' : 'Click on'} · pulse ${rL.hit}/${cur.L.length}${rL.extra ? ` (+${rL.extra})` : ''} · pattern ${rR.hit}/${cur.R.length}${rR.extra ? ` (+${rR.extra})` : ''}${perfect ? ' ✨' : ''}`);
        say(null, null, this.lines.join('\n'));
        let q = 0; cur.sR.forEach(x => { if (x.on) x.e = rR.errs[q++]; }); q = 0; cur.sL.forEach(x => { if (x.on) x.e = rL.errs[q++]; });
        const ds = [{ head: `Pattern · ${P.n}`, u, slots: cur.sR, extras: rR.extraTaps, kn: P.kn }, { head: `Pulse · ${PN} notes`, u, slots: cur.sL, extras: rL.extraTaps, kn: P.kn }];
        ds.forEach(d => { d.kind = 'grid'; d.t0 = d.slots[0].t; d.t1 = d.slots[d.slots.length - 1].t; });
        LASTR = { game: 'shands', kind: 'multi', head: `Clave two hands · ${cur.ph === 'S' ? 'silent' : 'click on'}`, list: ds }; $('#nVizBtn').hidden = false;
        if (perfect && cur.ph === 'S') celebrate();
      }
    };
  }

  let LASTR = null;
  const sg = e => (e > 0 ? '+' : '−') + Math.abs(e) + ' ms';
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  const feel = m => Math.abs(m) < 20 ? 'on the beat' : m < 0 ? 'a bit fast' : 'a bit slow';
  function drawRound(d) {
    $('#nVHead').textContent = 'Last round' + (S.ptempo === 'rand' && d.bpm ? ' · ' + d.bpm + ' bpm' : '');
    const half = { L: d.L.length / 2, R: d.R.length / 2 };
    const all = [...d.L, ...d.R].filter(p => p.e != null).map(p => Math.abs(p.e) * 1000);
    const Y = Math.max(60, Math.ceil(Math.max(0, ...all) / 20) * 20);
    const W = Math.max(280, Math.min(560, $('#nViewer').clientWidth - 24)), H = 236, pl = 40, pr = 8, pt = 22, pb = 34, iw = W - pl - pr, ih = H - pt - pb;
    const t1 = d.t0 + 8 * d.T, X = t => pl + (t - d.t0) / (t1 - d.t0) * iw, Yy = e => pt + ih / 2 - e / Y * (ih / 2);
    const hue = e => Math.abs(e) < 30 ? '#7fc29a' : e < 0 ? '#6f9fd8' : '#e0715a';   // green on the beat, blue early (fast), orange late (slow)
    let g = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block">`;
    g += `<rect x="${pl}" y="${Yy(30)}" width="${iw}" height="${Yy(-30) - Yy(30)}" fill="#1a1409"/>`;
    [Y, 0, -Y].forEach(v => { g += `<line x1="${pl}" x2="${W - pr}" y1="${Yy(v)}" y2="${Yy(v)}" stroke="${v ? '#2b2113' : '#4a3920'}"/><text x="${pl - 5}" y="${Yy(v) + 4}" text-anchor="end" font-size="10" fill="#6f5830">${v > 0 ? '+' + v : v < 0 ? '−' + -v : '0'}</text>`; });
    const xm = X(d.t0 + 4 * d.T);
    g += `<line x1="${xm}" x2="${xm}" y1="${pt - 6}" y2="${H - pb}" stroke="#4a3920" stroke-dasharray="3 4"/>`;
    g += `<text x="${(pl + xm) / 2}" y="12" text-anchor="middle" font-size="11" fill="#8a6d3b">only the 2 plays</text><text x="${(xm + W - pr) / 2}" y="12" text-anchor="middle" font-size="11" fill="#8a6d3b">silent</text>`;
    g += `<text x="6" y="${pt + 10}" font-size="10" fill="#6f5830">slow</text><text x="6" y="${H - pb - 4}" font-size="10" fill="#6f5830">fast</text>`;
    ['L', 'R'].forEach(s => {
      const pts = d[s].filter(p => p.e != null);
      g += `<polyline points="${pts.map(p => X(p.t) + ',' + Yy(p.e * 1000)).join(' ')}" fill="none" stroke="#6f5830" stroke-opacity=".4"/>`;
      pts.forEach(p => { const x = X(p.t), y = Yy(p.e * 1000), c = hue(p.e * 1000); g += s === 'L' ? `<circle cx="${x}" cy="${y}" r="4.5" fill="${c}"/>` : `<path d="M${x} ${y - 5.5}L${x + 5.5} ${y}L${x} ${y + 5.5}L${x - 5.5} ${y}Z" fill="${c}"/>`; });   // the 2 is a circle, the 3 a diamond
      d[s].forEach(p => { if (p.e == null) g += `<text x="${X(p.t)}" y="${H - pb + (s === 'L' ? 14 : 26)}" text-anchor="middle" font-size="13" fill="#8a6d3b">×</text>`; });
    });
    g += `</svg>`;
    $('#nVChart').innerHTML = g;
    const lines = [];
    [['L', 'The 2'], ['R', 'The 3']].forEach(([s, nmx]) => {
      [['with the 2 playing', 0, half[s]], ['silent', half[s], d[s].length]].forEach(([lab, a, b]) => {
        const seg = d[s].slice(a, b), ok = seg.filter(p => p.e != null).map(p => p.e * 1000);
        if (!ok.length) { lines.push(`<b>${nmx}</b>, ${lab}: no notes caught.`); return; }
        let tr = '';
        if (ok.length >= 6) { const h = Math.floor(ok.length / 2), dd = mean(ok.slice(h)) - mean(ok.slice(0, h)); tr = Math.abs(dd) < 25 ? ', steady' : dd > 0 ? ', slowing down' : ', speeding up'; }
        lines.push(`<b>${nmx}</b>, ${lab}: ${ok.length} of ${seg.length} · ${sg(Math.round(mean(ok)))} (${feel(mean(ok))}${tr})`);
      });
    });
    [['L', 'The 2', 2], ['R', 'The 3', 3]].forEach(([s, nmx, k]) => {
      const parts = [];
      for (let i = 0; i < k; i++) { const v = d[s].filter((p, n) => n % k === i && p.e != null).map(p => p.e * 1000); if (v.length) parts.push(`${['1st', '2nd', '3rd'][i]} ${sg(Math.round(mean(v)))}`); }
      if (parts.length) lines.push(`<b>${nmx}, note by note:</b> ${parts.join(' · ')}`);
    });
    $('#nVTxt').innerHTML = '● the 2 · ◆ the 3 · × missed<br><span style="color:#7fc29a">green</span> on the beat (within 30 ms) · <span style="color:#6f9fd8">blue</span> early, fast · <span style="color:#e0715a">orange</span> late, slow<br><br>' + lines.join('<br>') + '<br><br>Above the line = late (slow). Below = early (fast).';
  }
  const VIZ = ['poly', 'tvanish', 'techo', 'tswap', 'sclave', 'svanish', 'scomp', 'shands'];
  function setViz(d) { d.kind = 'grid'; d.t0 = d.slots[0].t; d.t1 = d.slots[d.slots.length - 1].t; LASTR = d; $('#nVizBtn').hidden = false; }
  // a grid round: the slots you should have hit (rings), where your taps landed (dots), and the timing error of each in ms
  function gridParts(d) {
    const W = Math.max(280, Math.min(560, $('#nViewer').clientWidth - 24)), pl = 40, pr = 10, iw = W - pl - pr, rr = Math.max(2.2, Math.min(7, iw / d.slots.length / 2.4)), er = Math.max(2, Math.min(4.5, rr * .75));
    const ex = d.extras || [], ta = Math.min(d.t0 - d.u * .6, ...ex.map(t => t - d.u * .2)), tb = Math.max(d.t1 + d.u * .6, ...ex.map(t => t + d.u * .2)), X = t => pl + (t - ta) / (tb - ta) * iw;
    const on = d.slots.filter(x => x.on), errs = on.filter(x => x.e != null).map(x => x.e * 1000);
    const Y = Math.max(60, Math.ceil(Math.max(0, ...errs.map(Math.abs)) / 20) * 20);
    const H1 = 84, ch0 = H1 + 22, ch = 140, H = ch0 + ch + 30, Yy = e => ch0 + ch / 2 - e / Y * (ch / 2);
    const hue = e => Math.abs(e) < 30 ? '#7fc29a' : e < 0 ? '#6f9fd8' : '#e0715a';
    let g = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block">`;
    d.slots.forEach(x => { if (x.k === 0) g += `<line x1="${X(x.t)}" x2="${X(x.t)}" y1="6" y2="${ch0 + ch}" stroke="#2b2113"/><text x="${X(x.t)}" y="${H1 - 2}" text-anchor="middle" font-size="10" fill="#6f5830">${x.beat + 1}</text>`; });
    g += `<text x="6" y="30" font-size="10" fill="#6f5830">should</text><text x="6" y="64" font-size="10" fill="#6f5830">you</text>`;
    d.slots.forEach(x => { g += x.on ? `<circle cx="${X(x.t)}" cy="30" r="${rr}" fill="none" stroke="#b58f4a" stroke-width="2"/>` : `<circle cx="${X(x.t)}" cy="30" r="2" fill="#4a3920"/>`; });
    on.forEach(x => { if (x.e == null) return; const px = X(x.t + x.e); g += `<line x1="${X(x.t)}" y1="37" x2="${px}" y2="58" stroke="#6f5830" stroke-opacity=".5"/><circle cx="${px}" cy="62" r="${er + .5}" fill="${hue(x.e * 1000)}"/>`; });
    (d.extras || []).forEach(t => { g += `<text x="${X(t)}" y="66" text-anchor="middle" font-size="14" fill="#8a6d3b">×</text>`; });
    g += `<rect x="${pl}" y="${Yy(30)}" width="${iw}" height="${Yy(-30) - Yy(30)}" fill="#1a1409"/>`;
    [Y, 0, -Y].forEach(v => { g += `<line x1="${pl}" x2="${W - pr}" y1="${Yy(v)}" y2="${Yy(v)}" stroke="${v ? '#2b2113' : '#4a3920'}"/><text x="${pl - 5}" y="${Yy(v) + 4}" text-anchor="end" font-size="10" fill="#6f5830">${v > 0 ? '+' + v : v < 0 ? '−' + -v : '0'}</text>`; });
    g += `<text x="6" y="${ch0 + 10}" font-size="10" fill="#6f5830">slow</text><text x="6" y="${ch0 + ch - 4}" font-size="10" fill="#6f5830">fast</text>`;
    g += `<polyline points="${on.filter(x => x.e != null).map(x => X(x.t) + ',' + Yy(x.e * 1000)).join(' ')}" fill="none" stroke="#6f5830" stroke-opacity=".4"/>`;
    on.forEach(x => { g += x.e != null ? `<circle cx="${X(x.t)}" cy="${Yy(x.e * 1000)}" r="${er}" fill="${hue(x.e * 1000)}"/>` : `<text x="${X(x.t)}" y="${ch0 + ch + 16}" text-anchor="middle" font-size="13" fill="#8a6d3b">×</text>`; });
    g += `</svg>`;
    const svg = g;
    const lines = [];
    if (errs.length) {
      const m = mean(errs); lines.push(`<b>Overall:</b> ${errs.length} of ${on.length} caught · ${sg(Math.round(m))} (${feel(m)})`);
      const ks = [...new Set(on.map(x => x.k))].sort(), per = ks.map(k => { const v = on.filter(x => x.k === k && x.e != null).map(x => x.e * 1000); return v.length ? `${(d.kn || ['1st', '2nd', '3rd'])[k]} ${sg(Math.round(mean(v)))}` : null; }).filter(Boolean);
      if (per.length > 1) lines.push(`<b>Note by note:</b> ${per.join(' · ')}`);
      const bs = [...new Set(on.map(x => x.beat))].sort((a, b) => a - b), pb = bs.map(b => { const v = on.filter(x => x.beat === b && x.e != null).map(x => x.e * 1000); return v.length ? sg(Math.round(mean(v))).replace(' ms', '') : '–'; });
      if (bs.length > 1) lines.push(`<b>Beat by beat:</b> ${pb.join(' · ')} ms`);
      if (errs.length >= 6) { const h = Math.floor(errs.length / 2), dd = mean(errs.slice(h)) - mean(errs.slice(0, h)); lines.push(Math.abs(dd) < 25 ? 'Steady from start to end.' : dd > 0 ? 'You were slowing down towards the end.' : 'You were speeding up towards the end.'); }
    } else lines.push('No notes caught that round.');
    if ((d.extras || []).length) lines.push(`${d.extras.length} extra tap${d.extras.length > 1 ? 's' : ''} (×) that were not on a note you should play.`);
    const legend = 'Rings: where the notes should land · dots: where your taps landed · × extra or missed<br><span style="color:#7fc29a">green</span> on time (within 30 ms) · <span style="color:#6f9fd8">blue</span> early · <span style="color:#e0715a">orange</span> late<br><br>', note = '<br><br>Chart: above the line = late (slow), below = early (fast).';
    return { head: d.head, svg, lines: lines.join('<br>'), legend, note, txt: legend + lines.join('<br>') + note };
  }
  function drawGrid(d) { const p = gridParts(d); $('#nVHead').textContent = p.head; $('#nVChart').innerHTML = p.svg; $('#nVTxt').innerHTML = p.txt; }
  function drawMulti(d) {
    const ps = d.list.map(gridParts); $('#nVHead').textContent = d.head;
    $('#nVChart').innerHTML = ps.map(p => `<div class="nvh" style="margin:10px 0 2px;font-size:15px">${p.head}</div>${p.svg}`).join('');
    $('#nVTxt').innerHTML = ps[0].legend + ps.map(p => `<b>${p.head}</b><br>${p.lines}`).join('<br><br>') + ps[0].note;
  }
  function openViz() { if (!LASTR) return; $('#nViewer').hidden = false; (LASTR.kind === 'multi' ? drawMulti : LASTR.kind === 'grid' ? drawGrid : drawRound)(LASTR); }

  function polyLabels(sw) {
    const L = $('#nPadL'), Rr = $('#nPadR');
    L.textContent = sw ? '3' : '2'; Rr.textContent = sw ? '2' : '3';
    L.style.borderColor = sw ? '#b58f4a' : '#4f6f8f'; Rr.style.borderColor = sw ? '#4f6f8f' : '#b58f4a';   // 2 = blue edge, 3 = gold edge
    L.style.fontSize = Rr.style.fontSize = '64px';
  }

  /* ---------- engine ---------- */
  const GAMES = { vanish: gameVanish, guess: gameGuess, poly: () => gamePoly(), double: gameDouble, tvanish: gameTVanish, techo: gameTEcho, tswap: gameTSwap, sloop: gameSevenLoop, sclave: () => gameSeven('sclave'), svanish: () => gameSeven('svanish'), shands: gameSevenHands, scomp: gameSevenComp, demo: () => gamePoly(true) };
  function pump() {
    if (!R) return;
    while (R.nextT != null && R.nextT < ctx.currentTime + .15) {
      const d = R.step(R.nextT);
      R.nextT = d == null ? null : R.nextT + d;
    }
  }
  function fullSet() { $('#night').classList.toggle('full', !!S.full); $('#nFull').textContent = S.full ? '⤡ Small pads' : '⤢ Big pads'; }
  S.full = false; fullSet();   // big pads are a per-visit choice, so the setup screen is always there on opening
  $('#nFull').onclick = () => { S.full = !S.full; fullSet(); };
  function begin(g) {
    gen++; audio(); $('#night').classList.add('run'); fullSet(); R = GAMES[g || S.game](); R.sound = S.sound; if ((g || S.game) === 'poly' || g === 'demo') polyLabels(false); else paint();
    timer = setInterval(pump, 25); pump();
    $('#nGo').textContent = 'Stop';
    try { navigator.wakeLock && navigator.wakeLock.request('screen').then(w => { wake = w; }).catch(() => {}); } catch (e) {}
  }
  function again() { if (!R) return; gen++; clearInterval(timer); const g = S.game; R = null; if (g === S.game && !$('#night').hidden) { begin(); } }
  function stop() {
    gen++; clearInterval(timer); timer = null; R = null; $('#night').classList.remove('run');
    try { bus && bus.disconnect(); } catch (e) {}
    try { wake && wake.release(); } catch (e) {} wake = null;
    $('#nGo').textContent = 'Start';
    say(...GAME_TXT[S.game], '');
  }
  const GAME_TXT = {
    vanish: ['Vanishing beat', 'The click plays, then goes silent. Keep tapping every beat, and see how far you drift'],
    guess: ['Tempo guess', 'It plays 8 beats. Then you tap the same tempo with no click'],
    poly: ['3 against 2', 'Left thumb taps 2 evenly, right thumb taps 3 evenly. Both land together on beat 1'],
    tvanish: ['Triplet vanish', 'Click plus three soft notes per beat. First the notes vanish, then the click too. Keep tapping all three'],
    techo: ['Triplet echo', 'A pattern on the triplet notes plays through. Then you tap it back. Pick your start level below'],
    tswap: ['Swap grid', 'Straight 8ths and triplets. When the knock sounds on beat 1, switch to the other grid'],
    sloop: ['Clave non-stop', 'The clave plays all the time with the click. No silent bars, no scoring. Listen, count, tap or clap along until it settles in'],
    sclave: ['Clave', 'Two bars to listen, then two bars to tap the pattern with the click. Pick the slashes or Clap your hands'],
    svanish: ['Clave: keep it', 'Listen, tap it with the click, listen again, then keep it going with only a tick on beat 1'],
    scomp: ['Clave: comp', 'The clave plays, and you are told which 1 or 2 hits are yours. Then the clave goes quiet and you play only those, in time'],
    shands: ['Clave: two hands', 'One thumb the pattern, the other a steady pulse that runs across the bar lines. The hands swap every other round'],
    double: ['Double time', 'The click stays put. You feel twice as fast: normal, then double with every tick, then half the ticks, then silent']
  };

  /* ---------- taps ---------- */
  function tap(ev, side) {
    if (!R) return;
    const heard = ctx.currentTime - Math.max(0, performance.now() - ev.timeStamp) / 1000;
    const t = heard - lag();
    if (S.game === 'poly') { const lg = R.swapShown ? (side === 'L' ? 'R' : 'L') : side; R.taps.push({ t, side: lg }); if (R.demo) (lg === 'R' ? padR : padL)(ctx.currentTime); }
    else if (S.game === 'shands') { const role = R.swapShown ? (side === 'L' ? 'R' : 'L') : side; (role === 'L' ? R.tapsL : R.tapsR).push(t); }
    else if (['vanish', 'double', 'tvanish', 'techo', 'tswap', 'sclave', 'svanish', 'scomp'].includes(S.game)) R.taps.push(t);
    else if (R.onTap) R.onTap(t, side);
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
    const prand = (S.game === 'poly' || S.game === 'tvanish') && S[tkey()] === 'rand', [ra, rb] = rkeys();
    document.querySelectorAll('#nPTempo button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S[tkey()]));
    document.querySelectorAll('#nSwap button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === (S.swapOn !== false ? '1' : '0')));
    const sev = ['sloop', 'sclave', 'svanish', 'shands', 'scomp'].includes(S.game);
    $('#nSwap').style.display = S.game === 'tvanish' ? 'none' : '';
    $('#nPTempoRow').style.display = S.game === 'poly' || S.game === 'shands' || S.game === 'tvanish' ? '' : 'none'; $('#nPTempo').style.display = S.game === 'poly' || S.game === 'tvanish' ? '' : 'none';
    $('#nSevenRow').style.display = sev ? '' : 'none'; $('#nSPulse').style.display = S.game === 'shands' ? '' : 'none'; $('#nSComp').style.display = S.game === 'scomp' ? '' : 'none';
    document.querySelectorAll('#nSComp button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === String(S.cm)));
    document.querySelectorAll('#nSPat button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.sc));
    document.querySelectorAll('#nSPulse button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === String(S.sp)));
    const te = S.game === 'techo'; $('#nEchoRow').style.display = te ? '' : 'none'; $('#nEchoOpt').style.display = te ? '' : 'none';
    $('#nEL').textContent = 'Start level ' + (Math.min(S.tl || 0, NLV - 1) + 1) + ' of ' + NLV;
    [['#nEClick', S.eclick], ['#nEWait', String(S.ewait)], ['#nEClimb', String(S.eclimb)], ['#nEMix', String(S.emix)], ['#nERep', String(S.erep)]].forEach(([q, v]) => document.querySelectorAll(q + ' button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)));
    $('#nTempoRow').style.display = S.game === 'guess' || prand ? 'none' : '';
    $('#nRange').style.display = S.game === 'guess' || prand ? '' : 'none';
    $('#nRMin').value = S[ra]; $('#nRMax').value = S[rb]; $('#nRMinV').textContent = S[ra] + ' bpm'; $('#nRMaxV').textContent = S[rb] + ' bpm';
    $('#nBars').style.display = S.game === 'vanish' ? '' : 'none';
    $('#nPadR').style.display = S.game === 'poly' || S.game === 'shands' ? '' : 'none';
    $('#nShow').style.display = S.game === 'poly' ? '' : 'none';
    $('#nVizBtn').style.display = VIZ.includes(S.game) ? '' : 'none'; $('#nVizBtn').hidden = !(LASTR && LASTR.game === S.game);
    $('#nPadL').textContent = S.game === 'poly' ? 'Left · 2' : 'Tap';
    $('#nPadR').textContent = 'Right · 3';
    ['#nPadL', '#nPadR'].forEach(q => { $(q).style.borderColor = ''; $(q).style.fontSize = ''; });
    if (S.game === 'poly') polyLabels(false);
    if (S.game === 'shands') sevenLabels(!!(R && R.swapShown));
  }
  document.querySelectorAll('#nGame button').forEach(b => b.onclick = () => { S.game = b.dataset.v; save(); if (R) stop(); paint(); say(...GAME_TXT[S.game], ''); });
  document.querySelectorAll('#nSound button').forEach(b => b.onclick = () => { S.sound = b.dataset.v === '1'; save(); if (bus) bus.gain.value = S.sound ? .8 : 0; paint(); });
  document.querySelectorAll('#nBuzz button').forEach(b => b.onclick = () => { S.buzz = b.dataset.v; save(); paint(); if (S.buzz !== 'off' && navigator.vibrate) navigator.vibrate(30); });
  document.querySelectorAll('#nBars button').forEach(b => b.onclick = () => { S.bars = +b.dataset.v; save(); if (R) { stop(); } paint(); });
  const rk = rkeys;
  $('#nRMin').oninput = e => { const [a, b] = rk(); S[a] = Math.min(+e.target.value, S[b] - 10); save(); paint(); };
  $('#nRMax').oninput = e => { const [a, b] = rk(); S[b] = Math.max(+e.target.value, S[a] + 10); save(); paint(); };
  document.querySelectorAll('#nSPat button').forEach(b => b.onclick = () => { S.sc = b.dataset.v; save(); if (R) stop(); paint(); });
  document.querySelectorAll('#nSComp button').forEach(b => b.onclick = () => { S.cm = +b.dataset.v; save(); if (R) stop(); paint(); });
  document.querySelectorAll('#nSPulse button').forEach(b => b.onclick = () => { S.sp = +b.dataset.v; save(); if (R) stop(); paint(); });
  document.querySelectorAll('#nSwap button').forEach(b => b.onclick = () => { S.swapOn = b.dataset.v === '1'; save(); paint(); });   // takes effect from the next round
  document.querySelectorAll('#nPTempo button').forEach(b => b.onclick = () => { S[tkey()] = b.dataset.v; save(); if (R) stop(); paint(); });
  const elSet = d => { S.tl = Math.min(NLV - 1, Math.max(0, (S.tl || 0) + d)); save(); if (R) stop(); paint(); };
  $('#nELDn').onclick = () => elSet(-1); $('#nELUp').onclick = () => elSet(1);
  [['#nEClick', 'eclick', v => v], ['#nEWait', 'ewait', v => +v], ['#nEClimb', 'eclimb', v => +v], ['#nEMix', 'emix', v => +v], ['#nERep', 'erep', v => +v]].forEach(([q, k, f]) => document.querySelectorAll(q + ' button').forEach(b => b.onclick = () => { S[k] = f(b.dataset.v); save(); if (R) stop(); paint(); }));
  const bpmSet = d => { S.bpm = Math.min(160, Math.max(40, S.bpm + d)); save(); if (R) { stop(); } paint(); };
  $('#nDn').onclick = () => bpmSet(-4); $('#nUp').onclick = () => bpmSet(4);
  $('#nGo').onclick = () => (R ? stop() : begin());
  $('#nVizBtn').onclick = () => { if (R) stop(); openViz(); };
  $('#nVBack').onclick = () => { $('#nViewer').hidden = true; };
  $('#nShow').onclick = () => { if (R) stop(); begin('demo'); };
  function open() {
    if ($('#play') && $('#play').classList.contains('on')) $('#play').click();
    if (window.Groove && window.Groove.on && $('#grooveBtn')) $('#grooveBtn').click();
    $('#night').hidden = false; $('#nightBtn').setAttribute('aria-pressed', 'true'); paint(); say(...GAME_TXT[S.game], '');
  }
  function close() { $('#nViewer').hidden = true; stop(); $('#night').hidden = true; $('#nightBtn').setAttribute('aria-pressed', 'false'); }
  $('#nightBtn').onclick = open; $('#nX').onclick = close;
  window.NightMode = { open, close, showRound: d => { d.game = 'poly'; LASTR = d; $('#nVizBtn').hidden = false; openViz(); } };
})();
