/* Berryvale UI sounds — synthesised with Web Audio (no files): soft tick on hover, wooden pop on click,
   can crack + fizz on add-to-basket, paper page turn in the storybook. Toggle bottom-left, remembered. */
(() => {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  let ctx = null, master = null, noiseBuf = null;
  let on = localStorage.getItem('bv-sound') !== 'off';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const init = () => {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    try { ctx = new AC(); } catch (e) { return false; }
    try { const b = ctx.createBuffer(1, 1, 22050), s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(0); } catch (e) {}
    master = ctx.createGain(); master.gain.value = .55; master.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 1.2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return true;
  };
  const env = (g, t, a, peak, dec) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); };
  const tone = (f0, f1, dur, peak, type = 'sine', delay = 0) => {
    const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    env(g, t, .004, peak, dur); o.connect(g).connect(master); o.start(t); o.stop(t + dur + .05);
  };
  const noise = (dur, peak, type, f, q, delay = 0, f1) => {
    const t = ctx.currentTime + delay, s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; fl.type = type; fl.frequency.setValueAtTime(f, t); if (f1) fl.frequency.exponentialRampToValueAtTime(f1, t + dur); fl.Q.value = q;
    env(g, t, .006, peak, dur); s.connect(fl).connect(g).connect(master); s.start(t, Math.random() * .3); s.stop(t + dur + .05);
  };
  const S = {
    hover() { tone(1900, 1500, .05, .05, 'sine'); },
    click() { tone(520, 180, .09, .22, 'triangle'); noise(.03, .08, 'bandpass', 2400, 1.2); },
    add() {   // pssht-clink: can tab, gas release, bubbles
      noise(.025, .35, 'highpass', 3000, .7); tone(2600, 2100, .06, .1, 'sine', .01);
      noise(.55, .22, 'bandpass', 5200, .8, .03, 2600);
      for (let i = 0; i < 7; i++) tone(700 + Math.random() * 900, 1400 + Math.random() * 900, .04, .05, 'sine', .2 + i * .06 + Math.random() * .03);
      tone(660, 660, .16, .08, 'triangle', .34); tone(990, 990, .22, .07, 'triangle', .42);
    },
    flip() { noise(.32, .2, 'bandpass', 900, .6, 0, 3200); noise(.07, .12, 'highpass', 2500, .5, .26); },
    whoosh() { noise(.6, .16, 'bandpass', 300, .7, 0, 1800); },
    ice() { for (let i = 0; i < 6; i++) { const d = i * .09 + Math.random() * .05; tone(2400 + Math.random() * 1800, 1800 + Math.random() * 900, .12, .09, 'sine', d); noise(.03, .07, 'highpass', 4000, .8, d); } },
    pour() { noise(1.3, .2, 'bandpass', 700, .9, 0, 1300); for (let i = 0; i < 10; i++) tone(500 + Math.random() * 700, 900 + Math.random() * 600, .05, .04, 'sine', .15 + i * .11); },
    clink() { tone(1760, 1740, .9, .16, 'sine'); tone(2637, 2600, .7, .09, 'sine', .003); tone(3520, 3500, .5, .05, 'triangle', .006); tone(1760, 1745, .7, .1, 'sine', .14); }
  };
  const play = k => { if (!on || reduce && k === 'hover') return; if (init()) S[k](); };
  window.BVSfx = play;
  window.BVSoundOn = () => on;

  // toggle
  const btn = document.createElement('button');
  btn.className = 'sndtog'; btn.type = 'button';
  const paint = () => { btn.setAttribute('aria-pressed', on); btn.setAttribute('aria-label', on ? 'Mute sounds' : 'Turn sounds on'); btn.innerHTML = on
    ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none"/></svg>'
    : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l5 6M22 9l-5 6" fill="none"/></svg>'; };
  btn.addEventListener('click', () => { on = !on; localStorage.setItem('bv-sound', on ? 'on' : 'off'); paint(); if (on) play('click'); });
  paint();
  const mount = () => {   // lives in the nav next to the menu button, never over the content
    const nr = document.querySelector('.nav__right'), bg = document.querySelector('#burger');
    if (nr) { btn.classList.add('sndtog--nav'); nr.insertBefore(btn, bg && bg.parentElement === nr ? bg : null); }
    else document.body.appendChild(btn);
  };
  if (document.body) mount(); else addEventListener('DOMContentLoaded', mount);

  // wiring
  const SEL = 'a, button, .xlcard, .xthumb, [role="button"], summary, label.chip';
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  let lastHover = null, lastT = 0;
  document.addEventListener('pointerover', e => {
    if (!fine.matches) return;
    const el = e.target.closest && e.target.closest(SEL);
    if (!el || el === lastHover || el === btn) { if (!el) lastHover = null; return; }
    lastHover = el; const n = performance.now(); if (n - lastT < 70) return; lastT = n; play('hover');
  }, { passive: true });
  document.addEventListener('click', e => {
    const el = e.target.closest && e.target.closest(SEL);
    if (!el || el === btn) return;
    if (el.closest('.addcart')) play('add');
    else if (el.matches('[data-bnext], [data-bprev]') || el.closest('.bleaf')) play('flip');
    else if (el.matches('[data-openbook]')) play('whoosh');
    else play('click');
  }, true);
  // unlock the context on the first gesture so the very first sound is not swallowed
  const unlock = () => { if (on) init(); ['pointerdown', 'touchend', 'click', 'keydown'].forEach(ev => removeEventListener(ev, unlock, true)); window.__bvGesture = true; };
  ['pointerdown', 'touchend', 'click', 'keydown'].forEach(ev => addEventListener(ev, unlock, true));
})();
