/* BERRYVALE — interactions, page transitions & scroll choreography */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  const page = document.body.dataset.page;
  const hasGSAP = !!(window.gsap && window.ScrollTrigger);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const motion = hasGSAP && !reduce;
  if (motion) root.classList.add('js');
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  /* ---------- fonts: never show the gate before the fonts are in ---------- */
  const fontsReady = new Promise(res => {
    const done = () => { root.classList.add('fonts-ready'); res(); };
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(done);
    setTimeout(done, 2000);
  });

  /* ---------- comic starbursts ---------- */
  $$('.burst').forEach((el, i) => {
    const n = +el.dataset.points || 14, pts = [];
    for (let k = 0; k < n * 2; k++) {
      const a = (Math.PI * k) / n - Math.PI / 2;
      const r = k % 2 ? 30 + ((k * 7 + i * 3) % 9) : 48 + ((k * 5 + i) % 4);
      pts.push((50 + r * Math.cos(a)).toFixed(1) + ',' + (50 + r * Math.sin(a)).toFixed(1));
    }
    const fill = el.classList.contains('loader__burst') ? '#FEF2DB' : '#C9341C';
    el.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><polygon points="${pts.join(' ')}" fill="${fill}" stroke="#0F3519" stroke-width="2.4" stroke-linejoin="round"/></svg>`;
  });

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    window.bvLenis = lenis;
    if (hasGSAP) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
    else { const raf = t => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
  }
  const scrollToEl = (t, imm) => lenis ? lenis.scrollTo(t, { offset: -20, immediate: !!imm }) : t.scrollIntoView({ behavior: imm ? 'auto' : 'smooth' });
  window.scrollTo(0, 0);

  /* ---------- page transition curtain ---------- */
  const curtain = $('.curtain');
  function leave(href) {
    if (!motion) { location.href = href; return; }
    gsap.fromTo(curtain, { yPercent: -110 }, { yPercent: 0, duration: .55, ease: 'power3.in', onComplete: () => (location.href = href) });
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a'); if (!a) return;
    const href = a.getAttribute('href') || '';
    if (href.startsWith('#')) {
      const t = href.length > 1 && $(href); if (!t) return;
      e.preventDefault(); closeMenu(); scrollToEl(t); return;
    }
    if (a.target || e.metaKey || e.ctrlKey || !/\.html(#.*)?$/.test(href) || /^https?:/.test(href)) return;
    e.preventDefault(); closeMenu(); closeCart();
    const url = new URL(href, location.href);
    if (url.pathname === location.pathname || (url.pathname.endsWith('/index.html') && location.pathname.endsWith('/'))) {
      const t = url.hash && $(url.hash);   // same page: just scroll, never drop the curtain
      if (t) scrollToEl(t); else scrollToEl(document.body);
      return;
    }
    leave(href);
  });
  addEventListener('pageshow', e => { if (e.persisted && hasGSAP) gsap.set(curtain, { yPercent: -110 }); });

  /* ---------- nav / menu / fizz meter ---------- */
  const nav = $('#nav'), burger = $('#burger'), menu = $('#mobilemenu');
  function closeMenu() { menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }
  burger.addEventListener('click', () => { const o = menu.classList.toggle('open'); burger.setAttribute('aria-expanded', o); });
  let lastY = 0; const meter = $('.fizzmeter');
  const onScroll = () => {
    const y = window.scrollY, max = document.documentElement.scrollHeight - innerHeight;
    nav.classList.toggle('scrolled', y > 60);
    nav.classList.toggle('hidden', y > lastY && y > 400 && !menu.classList.contains('open'));
    lastY = y; meter.style.setProperty('--p', Math.min(1, y / max).toFixed(3));
  };
  addEventListener('scroll', onScroll, { passive: true });

  /* ---------- lazy videos: load & play only while visible ---------- */
  const vio = new IntersectionObserver(es => es.forEach(en => {
    const v = en.target;
    if (en.isIntersecting) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); }
    else if (v.src) v.pause();
  }), { rootMargin: '200px' });
  $$('video[data-src]').forEach(v => vio.observe(v));

  /* ---------- basket + checkout (stored in localStorage) ---------- */
  const NAMES = { strawberry: 'Strawberry Fizz', watermelon: 'Watermelon Splash', blueberry: 'Blueberry Kiss', pineapple: 'Pineapple Paradise' };
  const FREE_SHIP = 30, SHIP = 4.99, TAX = .08;
  const r2 = n => Math.round(n * 100) / 100;
  const vnd = n => r2(n).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
  let cart = []; try { cart = JSON.parse(localStorage.getItem('bv-basket') || '[]'); } catch (_) { cart = []; }
  if (cart.some(i => i.price > 1000)) cart = [];   // basket saved before the switch to USD
  const cc = $('#cartcount'), cartEl = $('#cart'), coEl = $('#checkout');
  const totals = () => { const sub = r2(cart.reduce((s, i) => s + i.price * i.qty, 0)); const ship = sub === 0 || sub >= FREE_SHIP ? 0 : SHIP; return { sub, ship, total: r2(sub + ship), count: cart.reduce((s, i) => s + i.qty, 0) }; };
  function renderCart() {
    localStorage.setItem('bv-basket', JSON.stringify(cart));
    const t = totals();
    cc.textContent = t.count;
    $('#cartitems').innerHTML = cart.map((i, k) => `<li class="citem"><div class="citem__img"><img src="${i.img}" alt=""></div>
      <div><h4>${i.name}</h4><small>${vnd(i.price)} each</small><div class="qty"><button data-q="-1" data-k="${k}" aria-label="Fewer">−</button><span>${i.qty}</span><button data-q="1" data-k="${k}" aria-label="More">+</button></div></div>
      <div class="citem__right"><b>${vnd(i.price * i.qty)}</b><button class="citem__rm" data-rm="${k}">Remove</button></div></li>`).join('');
    const empty = cart.length === 0;
    $('#cartempty').hidden = !empty; $('#cartitems').hidden = empty; $('#cartfoot').hidden = empty;
    $('#csub').textContent = vnd(t.sub); $('#cship').textContent = t.ship ? vnd(t.ship) : 'Free'; $('#ctotal').textContent = vnd(t.total);
    $('#shipbar').style.width = Math.min(100, t.sub / FREE_SHIP * 100) + '%';
    $('#shipmsg').textContent = t.sub >= FREE_SHIP ? 'Yay — you’ve unlocked free delivery! 🎉' : `Add ${vnd(FREE_SHIP - t.sub)} more for free delivery`;
    // bill
    $('#billitems').innerHTML = cart.map(i => `<li><span>${i.qty} × ${i.name}</span><b>${vnd(i.price * i.qty)}</b><small>@ ${vnd(i.price)}</small></li>`).join('');
    $('#bsub').textContent = vnd(t.sub); $('#bship').textContent = t.ship ? vnd(t.ship) : 'Free';
    $('#bvat').textContent = vnd(t.total - t.total / (1 + TAX)); $('#btotal').textContent = vnd(t.total);
    $$('[data-total]').forEach(el => (el.textContent = vnd(t.total)));
  }
  const lockScroll = on => { document.body.classList.toggle('locked', on); if (lenis) on ? lenis.stop() : lenis.start(); };
  function openCart() { closeMenu(); cartEl.classList.add('open'); cartEl.setAttribute('aria-hidden', 'false'); lockScroll(true); setTimeout(() => $('.cart__x', cartEl).focus(), 300); }
  function closeCart() { if (!cartEl.classList.contains('open')) return; cartEl.classList.remove('open'); cartEl.setAttribute('aria-hidden', 'true'); lockScroll(false); }
  function openCheckout() {
    closeCart(); coEl.classList.remove('is-done'); $('#codone').hidden = true; $('#billno').textContent = 'Order summary'; $('#billdate').textContent = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    coEl.classList.add('open'); coEl.setAttribute('aria-hidden', 'false'); lockScroll(true);
  }
  function closeCheckout() { coEl.classList.remove('open'); coEl.setAttribute('aria-hidden', 'true'); lockScroll(false); if (coEl.classList.contains('is-done')) { cart = []; renderCart(); } }
  $('#cartbtn').addEventListener('click', openCart);
  cartEl.addEventListener('click', e => {
    if (e.target.closest('[data-close]')) return closeCart();
    const q = e.target.closest('[data-q]'), rm = e.target.closest('[data-rm]');
    if (q) { const i = cart[+q.dataset.k]; i.qty += +q.dataset.q; if (i.qty < 1) cart.splice(+q.dataset.k, 1); renderCart(); }
    if (rm) { cart.splice(+rm.dataset.rm, 1); renderCart(); }
  });
  $('#checkoutbtn').addEventListener('click', openCheckout);
  coEl.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeCheckout(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') { closeCart(); if (coEl.classList.contains('open')) closeCheckout(); } });
  const ORDERS_KEY = 'bv-orders';
  const loadOrders = () => { try { return JSON.parse(localStorage.getItem(ORDERS_KEY) || '[]').filter(o => o.total < 5000); } catch (_) { return []; } };
  $('#coform').addEventListener('submit', e => {
    e.preventDefault();
    const form = e.target, btn = $('.co-submit', form);
    if (!cart.length || btn.classList.contains('is-sending')) return;
    const fd = new FormData(form), t = totals(), no = 'BV-' + Date.now().toString().slice(-6);
    btn.classList.add('is-sending');
    // simulated round-trip to the order server
    setTimeout(() => {
      const order = { no, date: new Date().toISOString(), items: cart.map(i => ({ ...i })), ...t,
        customer: { name: fd.get('name'), phone: fd.get('phone'), email: fd.get('email'), address: fd.get('address'), city: fd.get('city'), slot: fd.get('slot'), note: fd.get('note') }, pay: fd.get('pay') };
      localStorage.setItem(ORDERS_KEY, JSON.stringify([order, ...loadOrders()]));
      btn.classList.remove('is-sending');
      $('#billno').textContent = 'Order #' + no; $('#billthanks').textContent = 'Thank you, ' + (order.customer.name || '').trim().split(' ').slice(-1)[0] + '!';
      $('#donemsg').textContent = `Order #${no} · ${order.pay}. A confirmation is on its way to ${order.customer.email}, and we’ll call ${order.customer.phone} before delivering to ${order.customer.address}, ${order.customer.city}.`;
      $('#codone').hidden = false; coEl.classList.add('is-done'); form.reset();
      cart = []; localStorage.setItem('bv-basket', '[]'); cc.textContent = 0;   // keep the printed bill, empty the basket
      if (hasGSAP) gsap.from('.done__burst', { scale: 0, rotate: -60, duration: .8, ease: 'back.out(2.5)' });
    }, 1400);
  });
  // order history page
  const olist = $('#orderlist');
  if (olist) {
    const orders = loadOrders(), STEPS = ['Received', 'Packed', 'On the way', 'Delivered'];
    const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    $('#ordersempty').hidden = orders.length > 0;
    olist.innerHTML = orders.map(o => {
      const mins = (Date.now() - new Date(o.date)) / 60000;
      const step = mins < 2 ? 0 : mins < 30 ? 1 : mins < 24 * 60 ? 2 : 3;   // simulated progress
      const d = new Date(o.date);
      return `<article class="ocard"><div class="ocard__main">
        <div class="ocard__top"><div><h3 class="ocard__no">Order #${esc(o.no)}</h3><span class="ocard__date">${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} · ${d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span></div>
          <span class="ostatus${step === 3 ? ' ostatus--done' : ''}">${STEPS[step]}</span></div>
        <ol class="otrack">${STEPS.map((s, k) => `<li class="${k <= step ? 'on' : ''}">${s}</li>`).join('')}</ol>
        <div class="ocard__ship"><b>Deliver to</b>${esc(o.customer.name)} · ${esc(o.customer.phone)}<br>${esc(o.customer.address)}, ${esc(o.customer.city)} · ${esc(o.customer.slot)}<br><b style="margin-top:10px">Payment</b>${esc(o.pay)}</div>
      </div><div class="bill"><div class="bill__paper"><img src="assets/logo.webp" alt="" class="bill__logo">
        <ul class="bill__items">${o.items.map(i => `<li><span>${i.qty} × ${esc(i.name)}</span><b>${vnd(i.price * i.qty)}</b></li>`).join('')}</ul>
        <div class="bill__row"><span>Subtotal</span><b>${vnd(o.sub)}</b></div><div class="bill__row"><span>Delivery</span><b>${o.ship ? vnd(o.ship) : 'Free'}</b></div>
        <div class="bill__row bill__row--total"><span>Total</span><b>${vnd(o.total)}</b></div></div></div></article>`;
    }).join('');
    if (hasGSAP) gsap.from('.ocard', { y: 60, opacity: 0, stagger: .1, duration: .7, ease: 'back.out(1.4)', delay: .9 });
  }
  $$('[data-qty]').forEach(q => { const inp = $('input', q), [m, p] = $$('button', q);
    const set = v => (inp.value = Math.max(+inp.min || 1, Math.min(+inp.max || 99, v | 0 || 1)));
    m.addEventListener('click', () => set(+inp.value - 1)); p.addEventListener('click', () => set(+inp.value + 1)); inp.addEventListener('change', () => set(+inp.value)); });
  $$('.addcart').forEach(b => b.addEventListener('click', e => {
    let { id, name, price, img } = b.dataset;
    if (b.hasAttribute('data-single')) { const k = b.closest('.product').querySelector('select').value; id = 'single-' + k; name = NAMES[k] + ' · single can'; img = `assets/can-${k}-front.webp`; }
    const qi = b.parentElement.querySelector('.qty input'), n = qi ? Math.max(1, +qi.value | 0) : 1;
    const ex = cart.find(i => i.id === id); if (ex) ex.qty += n; else cart.push({ id, name, price: +price, img, qty: n });
    renderCart(); cc.classList.remove('bump'); void cc.offsetWidth; cc.classList.add('bump');
    const s = document.createElement('span'); s.className = 'sfx'; s.textContent = '+' + n + '!';
    Object.assign(s.style, { position: 'fixed', left: e.clientX + 'px', top: e.clientY + 'px', fontSize: '42px', zIndex: 1600, pointerEvents: 'none' });
    document.body.appendChild(s);
    if (hasGSAP) gsap.to(s, { y: -90, rotate: -14, opacity: 0, duration: .9, ease: 'power2.out', onComplete: () => s.remove() }); else setTimeout(() => s.remove(), 600);
    const t = b.innerHTML; b.textContent = 'Added ✓'; setTimeout(() => (b.innerHTML = t), 1100);
    setTimeout(openCart, 450);
  }));
  renderCart();

  /* ---------- frame sequences (scroll-scrubbed banner, fruit explosions, 360° cans) ---------- */
  function seqLoader(base, n) {
    const imgs = new Array(n); let started = false;
    const s = {
      imgs, n, onload: null,
      load() {
        if (started) return; started = true;
        const ord = [];                                   // coarse frames first, then fill the gaps
        [8, 4, 2, 1].forEach(st => { for (let i = 0; i < n; i += st) if (!ord.includes(i)) ord.push(i); });
        ord.forEach(i => { const im = new Image(); im.decoding = 'async'; im.onload = () => { imgs[i] = im; s.onload && s.onload(i); }; im.src = base + String(i).padStart(2, '0') + '.webp'; });
      },
      nearest(i) {
        i = Math.max(0, Math.min(n - 1, i));
        if (imgs[i]) return imgs[i];
        for (let d = 1; d < n; d++) { if (imgs[i - d]) return imgs[i - d]; if (imgs[i + d]) return imgs[i + d]; }
        return null;
      }
    };
    return s;
  }
  function fitCanvas(cv) { const d = Math.min(devicePixelRatio || 1, 2); const w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } }
  function drawCover(ctx, im, W, H, bg, portraitZoom) {
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    let s = Math.max(W / im.width, H / im.height);
    if (W < H) s = Math.max(W / im.width * portraitZoom, H / im.height * .62);   // phones: keep the whole line-up in view
    const w = im.width * s, h = im.height * s;
    ctx.drawImage(im, (W - w) / 2, (H - h) / 2, w, h);
  }

  /* hero reel: 4 cans drop onto the stall, frame-scrubbed by scroll */
  const reel = $('.reel');
  const reelAPI = { f: 0, draw: null };
  if (reel && $('.reel__cv', reel)) {
    const cv = $('.reel__cv', reel), ctx = cv.getContext('2d'), sq = seqLoader(cv.dataset.seq, +cv.dataset.n);
    const draw = f => { reelAPI.f = f; const im = sq.nearest(Math.round(f)); if (!im) return; fitCanvas(cv); drawCover(ctx, im, cv.width, cv.height, '#F3E6CC', cv.width > cv.height * 1.3 ? 1.12 : 1.6); };
    reelAPI.draw = draw;
    sq.onload = i => { if (Math.abs(i - reelAPI.f) < 4 || i === 0) draw(reelAPI.f); };
    sq.load(); addEventListener('resize', () => draw(reelAPI.f));
  }

  /* hero fruit rain: a calm layer of fruit falling behind the copy and the cans, across the whole banner */
  const pin = $('.reel__pin');
  if (pin && window.gsap) {
    const rain = document.createElement('div'); rain.className = 'fruitrain'; rain.setAttribute('aria-hidden', 'true');
    pin.prepend(rain);
    const SRC = ['fr-strawberry', 'fr-strawhalf', 'fr-melonwedge', 'fr-blueberries', 'fr-pinewedge', 'fr-leaf', 'fr-pinering', 'fr-melon', 'fr-leaves'];
    const small = innerWidth < 820, N = small ? 10 : 18, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rnd = (a, b) => a + Math.random() * (b - a);
    const drops = [];
    for (let i = 0; i < N; i++) {
      const depth = i % 3;                     // 0 far, 1 mid, 2 near
      const im = new Image(); im.src = `assets/cv/${SRC[i % SRC.length]}.webp`; im.alt = '';
      im.className = `fruitrain__f fruitrain__f--${depth}`;
      rain.appendChild(im);
      drops.push({ im, depth, i, x: ((i * 7 % N) + .5) / N * 100 + rnd(-2, 2) });
    }
    const fall = (d, first) => {
      const H = pin.offsetHeight, dur = [11, 8.5, 6.5][d.depth] * rnd(.9, 1.15);
      gsap.set(d.im, { left: (first ? d.x : rnd(2, 96)) + '%', y: -160, rotate: rnd(-60, 60), opacity: 1 });
      gsap.to(d.im, { y: H + 160, rotate: `+=${rnd(-160, 160)}`, duration: first ? dur * .6 : dur, ease: first ? 'power1.in' : 'none',
        delay: first ? .2 + d.i * .14 : rnd(0, 1.2), onComplete: () => fall(d, false) });
      gsap.fromTo(d.im, { x: -14 }, { x: 14, duration: rnd(1.8, 2.8), yoyo: true, repeat: -1, ease: 'sine.inOut' });
    };
    if (still) drops.forEach(d => gsap.set(d.im, { left: d.x + '%', top: rnd(5, 85) + '%' }));
    else drops.forEach(d => fall(d, true));
  }

  /* hero 3D stage: tilt toward the pointer, cans and fruit sit at different depths */
  const drop = $('[data-drop]');
  if (drop && matchMedia('(hover: hover)').matches) {
    let rx = 0, ry = 0, tx = 0, ty = 0, raf = 0;
    const tick = () => { rx += (tx - rx) * .08; ry += (ty - ry) * .08; drop.style.setProperty('--rx', rx.toFixed(2) + 'deg'); drop.style.setProperty('--ry', ry.toFixed(2) + 'deg');
      raf = Math.abs(tx - rx) + Math.abs(ty - ry) > .02 ? requestAnimationFrame(tick) : 0; };
    addEventListener('pointermove', e => { const r = drop.getBoundingClientRect(); if (r.bottom < 0) return;
      ty = ((e.clientX - r.left) / r.width - .5) * 14; tx = -((e.clientY - r.top) / r.height - .5) * 8; if (!raf) raf = requestAnimationFrame(tick); });
  }

  /* product films: autoplay in view, tabs switch flavour, each film rolls on to the next */
  const film = $('[data-film]');
  if (film) {
    const tabs = $$('.xfilm__tab'), bar = $('[data-film-bar]'), name = $('[data-film-name]');
    const hd = innerWidth > 900;
    let cur = 0, inView = false;
    const set = (i, play) => {
      cur = (i + tabs.length) % tabs.length;
      tabs.forEach((t, j) => { t.classList.toggle('is-on', j === cur); t.setAttribute('aria-selected', j === cur); $('.xfilm__p i', t).style.width = '0%'; });
      const k = tabs[cur].dataset.filmK;
      film.poster = `assets/film/${k}.jpg`;
      film.src = `assets/film/${k}${hd ? '' : '-720'}.mp4`;
      name.textContent = tabs[cur].dataset.name;
      film.closest('.xfilm__screen').classList.remove('is-cut'); void film.offsetWidth; film.closest('.xfilm__screen').classList.add('is-cut');
      if (play) film.play().catch(() => {});
    };
    const sb = document.createElement('button'); sb.type = 'button'; sb.className = 'xfilm__snd';
    const paintS = () => { sb.innerHTML = film.muted ? '<i>🔇</i> Tap for sound' : '<i>🔊</i> Sound on'; sb.setAttribute('aria-pressed', !film.muted); };
    sb.addEventListener('click', () => { film.muted = !film.muted; paintS(); film.play().catch(() => {}); });
    film.closest('.xfilm__screen').appendChild(sb); paintS();
    tabs.forEach((t, i) => t.addEventListener('click', () => set(i, true)));
    film.addEventListener('timeupdate', () => {
      const p = film.duration ? film.currentTime / film.duration * 100 : 0;
      bar.style.width = p + '%'; const ti = $('.xfilm__p i', tabs[cur]); if (ti) ti.style.width = p + '%';
    });
    film.addEventListener('ended', () => set(cur + 1, inView));
    set(0, false);
    new IntersectionObserver(es => { inView = es[0].isIntersecting; inView ? film.play().catch(() => {}) : film.pause(); }, { threshold: .45 }).observe(film);
    if (window.gsap) gsap.from('.xfilm__tab', { x: 60, opacity: 0, stagger: .1, duration: .7, ease: 'power3.out', scrollTrigger: { trigger: '.xfilm__grid', start: 'top 80%' } });
  }

  /* fruit explosions: three clips chained along one pinned scroll */
  const boom = $('.boom');
  const boomAPI = { draw: null };
  if (boom) {
    const cv = $('.boom__cv', boom), ctx = cv.getContext('2d');
    const BOOM = [
      { k: 'strawberry', bg: '#E6BA96', word: 'Real <span class="red">fruit.</span>', lead: 'Sun-ripened strawberries, basil &amp; mint.' },
      { k: 'watermelon', bg: '#E9B9A4', word: 'Juicy <span class="red">watermelon.</span>', lead: 'Sun-ripened watermelon, basil &amp; mint.' },
      { k: 'blueberry', bg: '#AFD1E0', word: 'Wild <span class="red">berries.</span>', lead: 'Hand-picked blueberries &amp; rosemary.' },
      { k: 'pineapple', bg: '#879877', word: 'Golden <span class="red">pineapple.</span>', lead: 'Ripe pineapple, orange zest &amp; amaro.' }
    ];
    const NB = BOOM.length;
    BOOM.forEach(b => (b.sq = seqLoader(`assets/seq/boom-${b.k}/`, 64)));
    let seg = -1, last = 0;
    const draw = p => {
      last = p;
      const s = Math.min(NB - 1, Math.floor(p * NB)), local = Math.min(1, p * NB - s), b = BOOM[s];
      if (s !== seg) {
        seg = s; boom.style.backgroundColor = b.bg;
        $('.boom__word', boom).innerHTML = b.word; $('.boom__lead', boom).innerHTML = b.lead;
        $$('.boom__steps b', boom).forEach((el, i) => el.classList.toggle('is-on', i === s)); $$('.boom__panel', boom).forEach((el, i) => el.classList.toggle('is-on', i === s));
        if (window.gsap) gsap.fromTo('.boom__copy .display', { scale: .7, rotate: -4 }, { scale: 1, rotate: 0, duration: .6, ease: 'back.out(3)' });
      }
      if (window.BVBoom && boom.classList.contains('is-3d')) {   // clean 3D can + fruit burst instead of the clip
        window.BVBoom(s, local); boomFx(s, local);
        if (window.gsap) { const on = local > .18 && local < .55; gsap.to('.boom__sfx', { opacity: on ? 1 : 0, scale: on ? 1 : 0, rotate: on ? -8 : -40, duration: .22, ease: on ? 'back.out(3)' : 'power2.in', overwrite: 'auto' }); }
        return;
      }
      const im = b.sq.nearest(Math.round(local * 63)); if (!im) return;
      fitCanvas(cv);
      const W = cv.width, H = cv.height;
      if (W > H * 1.15) {   // desktop: zoom in a touch and park the can in the right half, clear of the copy card
        ctx.imageSmoothingQuality = 'high'; ctx.fillStyle = b.bg; ctx.fillRect(0, 0, W, H);
        const sc = Math.max(W / im.width, H / im.height) * 1.22, w = im.width * sc, h = im.height * sc;
        ctx.drawImage(im, Math.min(0, W * .64 - w / 2), (H - h) / 2, w, h);
      } else drawCover(ctx, im, W, H, b.bg, 1.7);
      if (window.gsap) { const on = local > .22 && local < .62; gsap.to('.boom__sfx', { opacity: on ? 1 : 0, scale: on ? 1 : 0, rotate: on ? -8 : -40, duration: .35, ease: on ? 'back.out(3)' : 'power2.in', overwrite: 'auto' }); }
    };
    /* fruit burst around the 3D can: each flavour throws its own fruit out from the can and lets it drift */
    const FX = {
      strawberry: ['fr-strawberry', 'fr-strawhalf', 'fr-leaf', 'fr-strawberry', 'fr-leaves', 'fr-strawhalf', 'fr-flower', 'fr-strawberry', 'fr-leaf', 'fr-strawhalf', 'fr-leaves', 'fr-strawberry'],
      watermelon: ['fr-melonwedge', 'fr-melon', 'fr-leaf', 'fr-melonwedge', 'fr-leaves', 'fr-melonwedge', 'fr-sprig', 'fr-melon', 'fr-leaf', 'fr-melonwedge', 'fr-leaves', 'fr-melonwedge'],
      blueberry: ['fr-blueberries', 'fr-leaf', 'fr-flower2', 'fr-blueberries', 'fr-sprig', 'fr-blueberries', 'fr-leaves', 'fr-flower2', 'fr-blueberries', 'fr-leaf', 'fr-blueberries', 'fr-sprig'],
      pineapple: ['fr-pinewedge', 'fr-pinering', 'fr-leaves', 'fr-pinewedge', 'fr-leaf', 'fr-pinering', 'fr-pinewedge', 'fr-sprig', 'fr-pinering', 'fr-leaves', 'fr-pinewedge', 'fr-pinering']
    };
    const fxBack = $('.boomfx--back', boom), fxFront = $('.boomfx--front', boom);
    const bits = [];
    if (fxBack) for (let i = 0; i < 12; i++) {
      const im = new Image(); im.alt = ''; im.className = 'boomfx__f';
      (i % 3 === 0 ? fxFront : fxBack).appendChild(im);
      const a = (i / 12) * Math.PI * 2 + (i % 2 ? .25 : -.15);
      bits.push({ im, a, d: .62 + (i * 37 % 10) / 22, r: (i * 53 % 90) - 45, s: .75 + (i * 29 % 10) / 18, spin: (i % 2 ? 1 : -1) * (40 + i * 9) });
    }
    let fxSeg = -1;
    const boomFx = (s, local) => {
      if (!bits.length) return;
      if (s !== fxSeg) { fxSeg = s; bits.forEach((b, i) => (b.im.src = `assets/cv/${FX[BOOM[s].k][i]}.webp`)); }
      const wide = innerWidth > innerHeight * 1.15, cx = wide ? 64 : 50, cy = wide ? 50 : 30;
      const t = Math.min(1, Math.max(0, (local - .1) / .38)), e = 1 - Math.pow(1 - t, 3);
      const out = s === NB - 1 ? 0 : Math.min(1, Math.max(0, (local - .93) / .07));
      const R = Math.min(innerWidth, innerHeight) * (wide ? .42 : .48);
      bits.forEach(b => {
        const dist = R * b.d * (e + local * .18), x = Math.cos(b.a) * dist, y = Math.sin(b.a) * dist * .8 + out * 120;
        b.im.style.left = cx + '%'; b.im.style.top = cy + '%';
        b.im.style.transform = `translate(-50%,-50%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${(b.r + b.spin * local).toFixed(1)}deg) scale(${(b.s * (.3 + .7 * e)).toFixed(3)})`;
        b.im.style.opacity = (t > 0 ? 1 - out : 0).toFixed(3);
      });
    };
    boomAPI.draw = draw;
    window.BVBoomRefresh = () => { seg = -1; draw(last); };
    BOOM.forEach((b, i) => (b.sq.onload = () => { if (Math.min(NB - 1, Math.floor(last * NB)) === i) draw(last); }));
    new IntersectionObserver((en, o) => { if (en[0].isIntersecting) { BOOM.forEach(b => b.sq.load()); o.disconnect(); } }, { rootMargin: '150% 0px' }).observe(boom);
    addEventListener('resize', () => draw(last));
  }

  /* 360° cans: 72 cut-out frames per flavour — auto-spin, drag to turn, chips to swap */
  $$('[data-seqspin]').forEach(st => {
    const cv = $('.seqcan', st), ctx = cv.getContext('2d'), seqs = {};
    const get = k => seqs[k] || (seqs[k] = seqLoader(`assets/seq/${k}/`, 72));
    let key = st.dataset.k || 'strawberry', f = 0, vel = .32, drag = null, visible = false, lastDrawn = -1;
    cv.width = 460; cv.height = 1020;
    const draw = () => {
      const i = ((Math.round(f) % 72) + 72) % 72, im = get(key).nearest(i);
      if (!im || (i === lastDrawn && !drag)) return; lastDrawn = i;
      ctx.clearRect(0, 0, cv.width, cv.height);
      let h = cv.height, w = im.width * h / im.height; if (w > cv.width) { w = cv.width; h = im.height * w / im.width; } ctx.drawImage(im, (cv.width - w) / 2, cv.height - h, w, h);
    };
    const tick = () => { if (!visible) return; if (!drag) { f += vel; vel += (.32 - vel) * .03; } draw(); requestAnimationFrame(tick); };
    new IntersectionObserver(en => { const was = visible; visible = en[0].isIntersecting; if (visible) { get(key).load(); if (!was) requestAnimationFrame(tick); } }, { rootMargin: '200px' }).observe(st);
    cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, f: f, lx: e.clientX, t: performance.now() }; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', e => { if (!drag) return; f = drag.f - (e.clientX - drag.x) * .28; const now = performance.now(); vel = -(e.clientX - drag.lx) * .28 / Math.max(1, (now - drag.t) / 16.7); drag.lx = e.clientX; drag.t = now; lastDrawn = -1; });
    const end = () => { if (!drag) return; drag = null; vel = Math.max(-6, Math.min(6, vel)); };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    $$('.spin__chips .chip', st).forEach(b => b.addEventListener('click', () => {
      if (b.dataset.k === key) return;
      key = b.dataset.k; st.dataset.k = key; lastDrawn = -1; get(key).load();
      $$('.spin__chips .chip', st).forEach(c => c.classList.toggle('is-on', c === b));
      $$('.xspin__ring', st).forEach(r => r.classList.toggle('is-on', r.dataset.k === key));
      const sp = $(`.xspin__ring[data-k="${key}"]`, st);
      vel = 5; if (!sp) return;
      if (window.gsap) { gsap.fromTo(sp, { scale: .6, rotate: -20 }, { scale: 1, rotate: 0, duration: 1, ease: 'elastic.out(1,.6)' }); gsap.fromTo(cv, { y: 40, scale: .9 }, { y: 0, scale: 1, duration: .7, ease: 'back.out(2)' }); }
    }));
  });


  /* ---------- product viewer: artwork · 360° · label, one stage per flavour ---------- */
  $$('[data-viewer]').forEach(vw => {
    const panes = $$('.xpd__pane', vw), modes = $$('.xpd__mode', vw), can = $('.xpd__can', vw), k = vw.dataset.k;
    const VIEWS = ['front', 'story', 'back']; let view = 'front';
    const anim = () => window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    VIEWS.forEach(v => { const i = new Image(); i.src = `assets/can-${k}-${v}.webp`; });
    modes.forEach(m => m.addEventListener('click', () => {
      modes.forEach(x => x.classList.toggle('is-on', x === m));
      const pane = $(`.xpd__pane--${m.dataset.mode}`, vw);
      panes.forEach(p => p.classList.toggle('is-on', p === pane));
      if (anim()) gsap.fromTo(pane, { opacity: 0, scale: .94 }, { opacity: 1, scale: 1, duration: .5, ease: 'back.out(1.8)', clearProps: 'transform' });
    }));
    const setView = (v, dir) => {
      if (v === view) return; view = v;
      const swap = () => { can.src = `assets/can-${k}-${v}.webp`; can.alt = `${k} can — ${v} label`; };
      if (anim()) gsap.timeline().to(can, { rotateY: 90 * dir, scaleX: .85, duration: .2, ease: 'power2.in', onComplete: swap }).fromTo(can, { rotateY: -90 * dir }, { rotateY: 0, scaleX: 1, duration: .45, ease: 'back.out(1.8)' });
      else swap();
      $$('.xpd__views .chip', vw).forEach(c => c.classList.toggle('is-on', c.dataset.view === v));
    };
    $$('.xpd__views .chip', vw).forEach(c => c.addEventListener('click', () => setView(c.dataset.view, VIEWS.indexOf(c.dataset.view) > VIEWS.indexOf(view) ? 1 : -1)));
    let dx = null;
    can.addEventListener('pointerdown', e => { dx = e.clientX; can.setPointerCapture(e.pointerId); });
    can.addEventListener('pointerup', e => {
      if (dx === null) return; const d = e.clientX - dx; dx = null; if (Math.abs(d) < 30) return;
      setView(VIEWS[(VIEWS.indexOf(view) + (d < 0 ? 1 : -1) + 3) % 3], d < 0 ? 1 : -1);
    });
  });

  /* ---------- ritual video player: framed clips that play one after another ---------- */
  $$('[data-player]').forEach(pl => {
    const tabs = $$('.xplayer__tab', pl), vids = $$('.xplayer__v', pl), caps = $$('.xplayer__cap', pl), sfx = $$('.xplayer__sfx', pl), tips = $$('.xplayer__tips .tips', pl);
    let cur = 0, seen = false;
    const go = i => {
      cur = (i + vids.length) % vids.length;
      [tabs, vids, caps, sfx, tips].forEach(list => list.forEach((el, j) => el.classList.toggle('is-on', j === cur)));
      tabs.forEach((t, j) => j !== cur && t.style.setProperty('--p', 0));
      vids.forEach((v, j) => { if (j !== cur) v.pause(); });
      const v = vids[cur]; if (!v.src) v.src = v.dataset.psrc; try { v.currentTime = 0; } catch (_) {} if (seen) v.play().catch(() => {});
      const SND = ['ice', 'add', 'pour', 'clink'];
      if (seen && window.__bvGesture && window.BVSfx && pl.closest('.xritual, .xserves')) setTimeout(() => { if (vids[cur] === v && !v.paused) window.BVSfx(SND[cur % 4]); }, 450);
      const nx = vids[(cur + 1) % vids.length]; if (!nx.src) { nx.preload = 'auto'; nx.src = nx.dataset.psrc; }
      if (window.gsap) { gsap.fromTo(sfx[cur], { scale: 0, rotate: -40 }, { scale: 1, rotate: -8, duration: .6, delay: .5, ease: 'back.out(3)' }); gsap.fromTo(caps[cur], { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'power3.out' }); }
    };
    vids.forEach((v, j) => {
      v.addEventListener('timeupdate', () => { if (j === cur && v.duration) tabs[j].style.setProperty('--p', v.currentTime / v.duration); });
      v.addEventListener('ended', () => { if (j === cur) go(cur + 1); });
    });
    tabs.forEach((t, j) => t.addEventListener('click', () => { seen = true; go(j); }));
    new IntersectionObserver(en => {
      const on = en[0].isIntersecting, v = vids[cur];
      if (on) { if (!seen) { seen = true; go(cur); } else v.play().catch(() => {}); } else v.pause();
    }, { threshold: .3 }).observe(pl);
  });

  /* ---------- storybook: 3D page turns ---------- */
  /* product block: thumbnails, arrows and favourites drive the viewer's own mode / label buttons */
  $$('.xpd2').forEach(row => {
    const vw = $('[data-viewer]', row), thumbs = $$('.xthumb', row);
    const go = t => {
      thumbs.forEach(x => x.classList.toggle('is-on', x === t));
      $(`.xpd__mode[data-mode="${t.dataset.go}"]`, vw)?.click();
      if (t.dataset.v) setTimeout(() => $(`.chip[data-view="${t.dataset.v}"]`, vw)?.click(), 30);
    };
    thumbs.forEach(t => t.addEventListener('click', () => go(t)));
    $$('.xpd2__arr', row).forEach(b => b.addEventListener('click', () => {
      const i = thumbs.findIndex(x => x.classList.contains('is-on')), n = thumbs.length;
      go(thumbs[(i + +b.dataset.step + n) % n]);
    }));
    $$('.xpd__mode', vw).forEach(m => m.addEventListener('click', e => {
      if (!e.isTrusted) return;
      thumbs.forEach(x => x.classList.toggle('is-on', x.dataset.go === m.dataset.mode && (!x.dataset.v || x.dataset.v === 'front')));
    }));
    $('.xheart', row)?.addEventListener('click', e => { const b = e.currentTarget; b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); });
  });

  const book = $('[data-book]');
  if (book) {
    const leaves = $$('.bleaf', book), N = leaves.length, prev = $('[data-bprev]'), next = $('[data-bnext]'), cnt = $('[data-bcount]');
    const ov = $('#book'), body = $('.book__body', book);
    const FIRST = 1, LAST = N - 1;   // the book always shows an open spread: pages 1–2 … 9–10
    let at = FIRST, live = false, tmr = [];
    const later = (f, ms) => tmr.push(setTimeout(f, ms));
    const flat = () => matchMedia('(max-width: 820px)').matches;
    const show = () => {   // reveal only the two pages of the current spread
      $$('.bpage', book).forEach(p => p.classList.remove('is-shown'));
      if (!live || flat()) return;
      const l = leaves[at - 1] && $('.bface--back .bpage', leaves[at - 1]), r = leaves[at] && $('.bface--front .bpage', leaves[at]);
      [l, r].forEach(p => p && p.classList.add('is-shown'));
    };
    const render = () => {
      leaves.forEach((l, i) => { l.classList.toggle('turned', i < at); l.style.zIndex = i < at ? i + 1 : N - i + 1; });
      book.classList.add('is-open'); book.classList.remove('is-end');
      prev.disabled = at === FIRST;
      next.innerHTML = at === LAST ? 'Start again ↺' : 'Turn the page →';
      cnt.textContent = `Spread ${at} of ${LAST}`;
      show();
    };
    const turn = d => {
      if (flat()) {   // phones: jump exactly one page and centre it (no half-pages)
        const fs = $$('.bface', book).filter(f => f.offsetWidth);
        const br = body.getBoundingClientRect(), mid = br.left + body.clientWidth / 2;
        let i = 0, best = 1e9;
        fs.forEach((f, k) => { const r = f.getBoundingClientRect(), dd = Math.abs(r.left + r.width / 2 - mid); if (dd < best) { best = dd; i = k; } });
        const t = fs[Math.min(fs.length - 1, Math.max(0, i + d))]; if (!t) return;
        const tr = t.getBoundingClientRect();
        body.scrollTo({ left: body.scrollLeft + tr.left + tr.width / 2 - mid, behavior: 'smooth' });
        return; }
      at = d > 0 ? (at >= LAST ? FIRST : at + 1) : Math.max(FIRST, at - 1); render();
    };
    prev.addEventListener('click', () => turn(-1)); next.addEventListener('click', () => turn(1));
    let sx = null, moved = false;
    book.addEventListener('pointerdown', e => { sx = e.clientX; moved = false; });
    book.addEventListener('pointerup', e => {
      if (sx === null || flat()) return; const d = e.clientX - sx; sx = null;
      if (Math.abs(d) > 50) { moved = true; turn(d < 0 ? 1 : -1); }
    });
    leaves.forEach((l, i) => l.addEventListener('click', e => { if (flat() || moved || e.target.closest('a')) return; turn(i < at ? -1 : 1); }));
    // phones: pages slide sideways, each one fades its content in as it scrolls into view
    const io = new IntersectionObserver(en => en.forEach(x => { if (x.isIntersecting && live && flat()) $('.bpage', x.target)?.classList.add('is-shown'); }), { root: body, threshold: .55 });
    $$('.bface', book).forEach(f => io.observe(f));
    addEventListener('keydown', e => {
      if (!ov.classList.contains('is-on')) return;
      if (e.key === 'Escape') { close(); return; }
      if (flat()) return;
      if (e.key === 'ArrowRight') turn(1); if (e.key === 'ArrowLeft') turn(-1);
    });
    const open = () => {
      tmr.forEach(clearTimeout); tmr = []; live = false;
      at = FIRST; render(); body.scrollLeft = 0;
      ov.classList.remove('is-lift'); ov.setAttribute('aria-hidden', 'false');
      document.documentElement.classList.add('book-lock'); if (lenis) lenis.stop();
      ov.classList.add('is-on');
      requestAnimationFrame(() => requestAnimationFrame(() => ov.classList.add('is-drop')));   // logo curtain drops over the screen
      later(() => { ov.classList.add('is-lift'); ov.classList.remove('is-drop'); }, 1500);       // …and lifts on the open book
      later(() => { live = true; render(); if (flat()) $$('.bface', book).forEach(f => { const r = f.getBoundingClientRect(); if (r.left < innerWidth && r.right > 0) $('.bpage', f)?.classList.add('is-shown'); }); next.focus({ preventScroll: true }); }, 2250);
    };
    const close = () => {
      tmr.forEach(clearTimeout); tmr = [];
      ov.classList.remove('is-lift'); ov.classList.add('is-drop');
      later(() => { live = false; ov.classList.remove('is-on'); ov.setAttribute('aria-hidden', 'true'); show();
        document.documentElement.classList.remove('book-lock'); if (lenis) lenis.start(); }, 900);
      later(() => ov.classList.add('is-lift'), 950);
      later(() => ov.classList.remove('is-drop', 'is-lift'), 2000);
    };
    $$('[data-openbook]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); open(); }));
    $$('[data-bclose]').forEach(b => b.addEventListener('click', close));
    if (location.hash === '#book') setTimeout(open, 600);
    render();
  }

  /* ---------- 3D can video with the cream studio background keyed out ---------- */
  $$('canvas.can3d[data-src]').forEach(cv => {
    const v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'none';
    const SX = 420, SW = 440, BG = [239, 224, 196], T = 26;   // crop window in the 1280×720 clip
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    cv.width = SW; cv.height = 720;
    let running = false;
    const L = new Int16Array(720), R = new Int16Array(720);
    function frame() {
      if (!running) return;
      ctx.drawImage(v, SX, 0, SW, 720, 0, 0, SW, 720);
      const img = ctx.getImageData(0, 0, SW, 720), d = img.data;
      const off = i => Math.abs(d[i] - BG[0]) + Math.abs(d[i + 1] - BG[1]) + Math.abs(d[i + 2] - BG[2]) > T;
      for (let y = 0; y < 720; y++) {
        const row = y * SW * 4; let l = -1, r = -1;
        for (let x = 0; x < SW - 2; x++) { const i = row + x * 4; if (off(i) && off(i + 4) && off(i + 8)) { l = x; break; } }
        if (l >= 0) for (let x = SW - 1; x > 1; x--) { const i = row + x * 4; if (off(i) && off(i - 4) && off(i - 8)) { r = x; break; } }
        L[y] = l; R[y] = r;
      }
      for (let y = 0; y < 720; y++) {
        // reject isolated noisy rows
        let l = L[y], r = R[y];
        if (l >= 0 && (L[y - 1] ?? -1) < 0 && (L[y + 1] ?? -1) < 0) l = -1;
        const row = y * SW * 4;
        for (let x = 0; x < SW; x++) {
          const i = row + x * 4 + 3;
          if (l < 0 || x < l - 1 || x > r + 1) d[i] = 0;
          else if (x <= l + 1 || x >= r - 1) d[i] = 150;
        }
      }
      ctx.putImageData(img, 0, 0);
      v.requestVideoFrameCallback ? v.requestVideoFrameCallback(frame) : requestAnimationFrame(frame);
    }
    new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting) { if (!v.src) v.src = cv.dataset.src; v.play().then(() => { if (!running) { running = true; frame(); } }).catch(() => {}); }
      else { running = false; v.pause(); }
    }), { rootMargin: '150px' }).observe(cv);
  });

  /* ---------- forms / faq ---------- */
  $$('.qa').forEach(d => d.addEventListener('toggle', () => { if (d.open) $$('.qa').forEach(o => o !== d && (o.open = false)); }));
  const nl = $('#newsletter'); if (nl) nl.addEventListener('submit', e => { e.preventDefault(); nl.hidden = true; $('.newsletter__ok').hidden = false; });
  const cf = $('#cform'); if (cf) cf.addEventListener('submit', e => { e.preventDefault(); $$('label,input,select,textarea,button', cf).forEach(x => (x.hidden = true)); $('.cform__ok', cf).hidden = false; });

  /* ---------- crew cards ---------- */
  $$('#batchchips .chip').forEach(b => b.addEventListener('click', () => {
    $$('#batchchips .chip').forEach(c => c.classList.toggle('is-on', c === b));
    $$('.xbatch__grid').forEach(g => g.classList.toggle('is-on', g.dataset.k === b.dataset.k));
  }));
  $$('.hotspot').forEach(h => h.addEventListener('click', () => { const on = !h.classList.contains('on'); $$('.hotspot').forEach(x => x.classList.remove('on')); h.classList.toggle('on', on); }));
  const crack = $('.xcrack'); const crackAPI = { draw: null };
  if (crack) {
    const cv = $('.xcrack__cv', crack), ctx = cv.getContext('2d'), sq = seqLoader(cv.dataset.seq, +cv.dataset.n); let last = 0;
    const draw = p => { last = p; const im = sq.nearest(Math.round(p * (sq.n - 1))); if (!im) return; fitCanvas(cv); drawCover(ctx, im, cv.width, cv.height, '#7a1d14', 1.8); };
    crackAPI.draw = draw; sq.onload = () => draw(last);
    new IntersectionObserver((en, o) => { if (en[0].isIntersecting) { sq.load(); o.disconnect(); } }, { rootMargin: '150% 0px' }).observe(crack);
    addEventListener('resize', () => draw(last));
  }
  $$('.tcard, .xcard').forEach(c => {
    const flip = () => c.classList.toggle('flipped');
    c.addEventListener('click', flip);
    c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
  });

  /* ---------- quiz ---------- */
  const QUIZ = {
    strawberry: ['Strawberry Fizz', 'Sweet, bubbly and the life of every market day — just like Rosie.', 'var(--straw)'],
    watermelon: ['Watermelon Splash', 'Fresh, easy-going and everyone’s favourite picnic buddy — just like Mel.', 'var(--melon)'],
    blueberry: ['Blueberry Kiss', 'Sharp, balanced and quietly clever — just like Blu.', 'var(--blue)'],
    pineapple: ['Pineapple Paradise', 'Bold, sunny and always first to say yes to an adventure — just like Pina.', 'var(--pine)'],
  };
  const qbox = $('.quiz__box');
  if (qbox) {
    let score = {}, step = 0; const steps = $$('.quiz__step', qbox), res = $('#qresult');
    const show = i => { steps.forEach((s, k) => s.classList.toggle('on', k === i)); if (hasGSAP && steps[i]) gsap.from($$('.qopt', steps[i]), { y: 30, opacity: 0, stagger: .06, duration: .4, ease: 'back.out(2)' }); };
    $$('.qopt', qbox).forEach(o => o.addEventListener('click', () => {
      score[o.dataset.v] = (score[o.dataset.v] || 0) + 1; step++;
      if (step < steps.length) return show(step);
      steps.forEach(s => s.classList.remove('on'));
      const k = Object.entries(score).sort((a, b) => b[1] - a[1])[0][0];
      $('#qimg').src = `assets/can-${k}-front.webp`; $('#qname').textContent = QUIZ[k][0]; $('#qname').style.setProperty('--c', QUIZ[k][2]);
      $('#qdesc').textContent = QUIZ[k][1]; $('#qlink').href = `#p-${k}`;
      res.classList.add('on');
      if (hasGSAP) gsap.from('#qimg', { scale: 0, rotate: -40, duration: .8, ease: 'back.out(2)' });
    }));
    $('#qagain').addEventListener('click', () => { score = {}; step = 0; res.classList.remove('on'); show(0); });
  }

  /* ---------- can viewer (products) ---------- */
  const flip = $('#canflip');
  if (flip) {
    const ING = {
      strawberry: ['Wild Berry Apéritif', 'Sparkling water, craft spirit, natural strawberry juice, botanical herb extracts (basil, rosemary, mint), natural flavours.', '#F6D3B3'],
      watermelon: ['Melon & Herbal Spritz', 'Sparkling water, craft spirit, natural watermelon juice, botanical herb extracts (basil, mint), natural flavours.', '#EE8C74'],
      blueberry: ['Blueberry Botanical', 'Sparkling water, craft spirit, natural blueberry juice, botanical herb extracts (mint, rosemary), natural flavours, citric acid.', '#BFD7EE'],
      pineapple: ['Pineapple & Amaro', 'Sparkling water, craft spirit, natural pineapple juice, Amaro, botanical herb extracts, natural flavours.', '#AFC47E'],
    };
    const VIEWS = ['front', 'story', 'back']; let cur = { f: 'strawberry', v: 'front' }; const img = $('#canimg');
    Object.keys(ING).forEach(f => VIEWS.forEach(v => { const i = new Image(); i.src = `assets/can-${f}-${v}.webp`; }));
    const setCan = (f, v, dir = 1) => {
      if (f === cur.f && v === cur.v) return; cur = { f, v };
      const swap = () => { img.src = `assets/can-${f}-${v}.webp`; img.alt = `${f} can, ${v}`; };
      if (motion) gsap.timeline().to(img, { rotateY: 90 * dir, scaleX: .85, duration: .22, ease: 'power2.in', onComplete: swap }).fromTo(img, { rotateY: -90 * dir }, { rotateY: 0, scaleX: 1, duration: .45, ease: 'back.out(1.8)' });
      else swap();
      $$('.can__views .chip').forEach(c => c.classList.toggle('is-on', c.dataset.view === v));
      $$('.ctab').forEach(c => c.classList.toggle('is-on', c.dataset.f === f));
      $('#fstyle').textContent = ING[f][0]; $('#fing').textContent = ING[f][1]; $('#canhalo').style.backgroundColor = ING[f][2];
    };
    $$('.can__views .chip').forEach(c => c.addEventListener('click', () => setCan(cur.f, c.dataset.view, VIEWS.indexOf(c.dataset.view) > VIEWS.indexOf(cur.v) ? 1 : -1)));
    $$('.ctab').forEach(c => c.addEventListener('click', () => setCan(c.dataset.f, 'front')));
    let dx = null;
    flip.addEventListener('pointerdown', e => { dx = e.clientX; flip.setPointerCapture(e.pointerId); });
    flip.addEventListener('pointerup', e => {
      if (dx === null) return; const d = e.clientX - dx; dx = null; if (Math.abs(d) < 30) return;
      setCan(cur.f, VIEWS[(VIEWS.indexOf(cur.v) + (d < 0 ? 1 : -1) + 3) % 3], d < 0 ? 1 : -1);
    });
  }

  /* ---------- age gate + intro sequencing ---------- */
  const gate = $('#agegate'), loader = $('#loader');
  const passed = sessionStorage.getItem('bv-age') === 'yes';
  const goToHash = () => { if (location.hash) { const t = $(location.hash); if (t) setTimeout(() => { if (window.ScrollTrigger) ScrollTrigger.refresh(); scrollToEl(t, true); }, 80); } };

  if (!motion) {
    loader.remove(); root.classList.remove('curtain-in'); curtain.style.display = 'none';
    if (!passed) { gate.classList.remove('hide'); document.body.classList.add('locked'); }
    gate.addEventListener('click', e => {
      const b = e.target.closest('[data-age]'); if (!b) return;
      if (b.dataset.age === 'yes') { sessionStorage.setItem('bv-age', 'yes'); gate.classList.add('hide'); document.body.classList.remove('locked'); }
      else $('.ticket__no').hidden = false;
    });
    $$('.stat b').forEach(b => (b.textContent = b.dataset.count));
    if (crackAPI.draw) crackAPI.draw(1);
    if (reelAPI.draw) { reelAPI.draw(95); $$('.reel__st').forEach(s => { s.style.opacity = 1; s.style.scale = 1; }); }
    if (boomAPI.draw) boomAPI.draw(0);
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.clearScrollMemory('manual');

  /* initial states for intros */
  const isHome = page === 'home';
  if (isHome) {
    gsap.set('.hero__logo', { y: -260, rotate: -12, opacity: 0 });
    gsap.set('.hero__ribbon', { scaleX: 0 });
    gsap.set('.hero__title .line > span', { yPercent: 110 });
    gsap.set('.hero__sub', { opacity: 0, y: 20 });
    gsap.set('.reel__title', { y: -60, scale: .7, opacity: 0 });
    gsap.set('.reel__ribbon', { scaleX: 0 });
    gsap.set('.reel__ctas .btn', { y: 60, opacity: 0 });
    gsap.set('.reel__head .xtag, .reel__lead', { y: 30, opacity: 0 });
    gsap.set('.reel__media', { opacity: 0, x: 60 });
    gsap.set('.reel__st', { scale: 0, opacity: 0 });
  } else {
    gsap.set('.xhero__copy > *', { y: 60, opacity: 0 });
    gsap.set('.xhero__l > *', { xPercent: -120 }); gsap.set('.xhero__r > *', { xPercent: 120 });
    gsap.set('.xshero__img', { scale: 1.15, opacity: 0 });
    gsap.set('.xshero__tag, .xshero__h span, .xshero__p, .xshero__open', { y: 40, opacity: 0 });
  }
  gsap.set('.loader__img', { scale: 1.35, opacity: 0 });

  function intro() {
    const tl = gsap.timeline();
    if (isHome) {
      // four real cans drop onto the counter, bounce, and the fruit bursts out behind them
      window.__bvHero = true; dispatchEvent(new Event('bv:hero'));
      const cans = $$('.dcan'), fr = $$('.dfruit');
      gsap.set(cans, { y: () => -innerHeight * 1.2, rotate: i => [-24, 16, -12, 22][i] });
      gsap.set('.dcan__sh', { scale: .2, opacity: 0 });
      gsap.set(fr, { scale: 0, opacity: 0, x: 0, y: 60 });
      cans.forEach((c, i) => {
        const t = .35 + i * .2;
        tl.to(c, { y: 0, rotate: 0, duration: .95, ease: 'bounce.out' }, t)
          .to($('.dcan__sh', c), { scale: 1, opacity: 1, duration: .95, ease: 'power2.in' }, t)
          .fromTo($('.dcan__body', c), { scaleY: 1, scaleX: 1 }, { scaleY: .9, scaleX: 1.06, duration: .09, yoyo: true, repeat: 1, ease: 'power1.out', transformOrigin: '50% 100%' }, t + .5);
      });
      tl.to(fr, { scale: 1, opacity: 1, x: 0, y: 0, duration: .8, stagger: .05, ease: 'back.out(2.2)' }, 1.25)
        .add(() => $('[data-drop]')?.classList.add('is-idle'), 2.3)
        .to('.reel__sfx--a', { opacity: 1, scale: 1, rotate: -10, duration: .35, ease: 'back.out(3)' }, .9)
        .to('.reel__sfx--a', { opacity: 0, scale: .4, duration: .3 }, 1.9)
        .to('.reel__sfx--b', { opacity: 1, scale: 1, rotate: 8, duration: .35, ease: 'back.out(3)' }, 1.75)
        .to('.reel__sfx--b', { opacity: 0, scale: .4, duration: .3 }, 2.7)
        .to('.reel__st', { opacity: 1, scale: 1, stagger: .12, duration: .45, ease: 'back.out(3)' }, 1.5)
        .to('.reel__media', { opacity: 1, x: 0, duration: .9, ease: 'power3.out' }, 0)
        .to('.reel__head .xtag', { y: 0, opacity: 1, duration: .5, ease: 'back.out(2)' }, .2)
        .to('.reel__title', { y: 0, scale: 1, opacity: 1, duration: .8, ease: 'back.out(1.8)' }, .35)
        .to('.reel__ribbon', { scaleX: 1, duration: .55, ease: 'back.out(2)' }, .75)
        .to('.reel__lead', { y: 0, opacity: 1, duration: .6, ease: 'power3.out' }, .95)
        .to('.reel__ctas .btn', { y: 0, opacity: 1, stagger: .1, duration: .6, ease: 'back.out(2)' }, 1.15);
    } else {
      tl.to('.xhero__copy > *', { y: 0, opacity: 1, stagger: .1, duration: .7, ease: 'back.out(1.6)' })
        .to('.xhero__l > *, .xhero__r > *', { xPercent: 0, stagger: .08, duration: .9, ease: 'back.out(1.4)' }, '-=.7')
        .to('.xshero__img', { scale: 1, opacity: 1, duration: 1.1, ease: 'power3.out' }, 0)
        .to('.xshero__tag', { y: 0, opacity: 1, duration: .5, ease: 'back.out(2)' }, .6)
        .to('.xshero__h span', { y: 0, opacity: 1, stagger: .18, duration: .7, ease: 'back.out(1.6)' }, .8)
        .to('.xshero__p', { y: 0, opacity: 1, duration: .6, ease: 'power3.out' }, 1.25)
        .to('.xshero__open', { y: 0, opacity: 1, duration: .6, ease: 'back.out(2.2)', clearProps: 'transform' }, 1.45);
    }
    goToHash();
    return tl;
  }

  function loaderThen(next) {   // red rays fill the screen, then the PSSHT! badge pops from tiny to big and flings fruit
    gsap.set(loader, { clipPath: 'circle(150% at 50% 50%)', display: 'grid' });
    gsap.set('.loader__burst2', { scale: 0, rotate: -25 });
    gsap.set('.loader__fr', { x: 0, y: 0, scale: .2, opacity: 0, rotate: 0 });
    gsap.timeline()
      .fromTo('.loader__rays, .loader__dots', { opacity: 0 }, { opacity: 1, duration: .25, ease: 'none' })
      .to('.loader__burst2', { scale: 1, rotate: -6, duration: .6, ease: 'back.out(2.6)' }, '+=.05')
      .add(() => window.BVSfx && window.BVSfx('add'), '<')
      .to('.loader__fr', { x: i => getComputedStyle($$('.loader__fr')[i]).getPropertyValue('--x'), y: i => getComputedStyle($$('.loader__fr')[i]).getPropertyValue('--y'),
        rotate: i => getComputedStyle($$('.loader__fr')[i]).getPropertyValue('--r'), scale: 1, opacity: 1, duration: .6, stagger: .03, ease: 'back.out(1.8)' }, '<+.1')
      .to('.loader__burst2', { x: 6, duration: .05, repeat: 7, yoyo: true, ease: 'none' })
      .to('.loader__burst2', { scale: 1.1, duration: .5, ease: 'sine.out' }, '<')
      .to(loader, { clipPath: 'circle(0% at 50% 50%)', duration: .65, ease: 'power3.inOut' }, '+=.2')
      .set(loader, { display: 'none' })
      .add(next, '-=.35');
  }

  if (passed) {
    loader.style.display = 'none';
    gsap.set(curtain, { yPercent: 0 }); root.classList.remove('curtain-in');
    gsap.to(curtain, { yPercent: -110, duration: .75, ease: 'power3.inOut', delay: .1, onComplete: intro });
  } else {
    gsap.set(curtain, { yPercent: -110 }); root.classList.remove('first-visit');
    loader.style.visibility = 'hidden';
    gate.classList.remove('hide'); document.body.classList.add('locked');
    fontsReady.then(() => {
      gsap.from('.agegate__bg', { scale: 1.12, duration: 1.4, ease: 'power3.out' });
      gsap.from('.ticket', { y: 140, rotate: -8, scale: .75, opacity: 0, duration: 1, delay: .2, ease: 'back.out(1.6)' });
      gsap.to('.ticket', { y: -8, rotate: .8, duration: 1.8, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 1.3 });
    });
    gate.addEventListener('click', e => {
      const b = e.target.closest('[data-age]'); if (!b) return;
      if (b.dataset.age !== 'yes') {
        $('.ticket__no').hidden = false; gsap.fromTo('.ticket', { x: -12 }, { x: 0, duration: .5, ease: 'elastic.out(1,.3)' }); return;
      }
      sessionStorage.setItem('bv-age', 'yes');
      loader.style.visibility = 'visible';
      gsap.killTweensOf('.ticket');
      gsap.timeline()
        .to('.ticket', { scale: .6, rotate: -10, opacity: 0, duration: .4, ease: 'back.in(2)' })
        .to('.agegate__bg', { scale: 1.2, opacity: 0, duration: .4 }, '<')
        .add(() => { gate.classList.add('hide'); document.body.classList.remove('locked'); loaderThen(intro); });
    });
  }

  /* ---------- shared scroll motion ---------- */
  $$('.reveal').forEach(el => gsap.fromTo(el, { opacity: 0, y: 50, rotate: 2 }, { opacity: 1, y: 0, rotate: 0, duration: .7, ease: 'power4.out', scrollTrigger: { trigger: el.closest('section') || el, start: 'top 92%', once: true } }));
  $$('main .tag, main .xtag, .tapelabel').filter(el => !el.closest('.phero, .xhero, .flavors, .boom, .xcrack')).forEach(el => gsap.from(el, { scale: 0, rotate: -20, duration: .6, ease: 'back.out(2.5)', scrollTrigger: { trigger: el, start: 'top 90%' } }));
  $$('[data-speed]').forEach(el => gsap.to(el, { yPercent: +el.dataset.speed, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));
  ScrollTrigger.create({ onUpdate: s => { const v = Math.min(3, 1 + Math.abs(s.getVelocity()) / 1200); $$('.marquee__track').forEach(t => t.getAnimations().forEach(a => (a.playbackRate = v))); } });
  $$('.stat b').forEach(b => { const end = +b.dataset.count, o = { v: 0 }; ScrollTrigger.create({ trigger: b, start: 'top 90%', once: true, onEnter: () => gsap.to(o, { v: end, duration: 1.4, ease: 'power2.out', onUpdate: () => (b.textContent = Math.round(o.v)) }) }); });
  if ($('.numbers')) gsap.from('.stat', { scale: 0, rotate: -30, stagger: .08, duration: .6, ease: 'back.out(2.5)', scrollTrigger: { trigger: '.numbers', start: 'top 80%' } });
  $$('.nextpage .display').forEach(el => gsap.from(el, { xPercent: 20, opacity: 0, duration: 1, ease: 'power4.out', scrollTrigger: { trigger: el, start: 'top 90%' } }));
  gsap.fromTo('.footer__big', { xPercent: 4 }, { xPercent: -4, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  if ($('.xfind__cans')) gsap.from('.xfind__cans img', { y: 200, scale: .85, opacity: 0, duration: 1.1, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.xfind', start: 'top 75%' } });
  if ($('.find__cans')) {
    gsap.from('.fc', { y: 400, stagger: .1, duration: 1, ease: 'back.out(1.3)', scrollTrigger: { trigger: '.find__cans', start: 'top 85%' } });
    gsap.from('.sticker--age', { scale: 0, rotate: -90, duration: .7, delay: .6, ease: 'back.out(2.5)', scrollTrigger: { trigger: '.find__cans', start: 'top 85%' } });
  }
  $$('.xspin__stage').forEach(st => { gsap.from($$('.xspin__ring', st), { scale: .4, rotate: -40, opacity: 0, duration: 1.2, ease: 'elastic.out(1,.6)', scrollTrigger: { trigger: st, start: 'top 75%' } }); gsap.from($('.seqcan', st), { y: 200, opacity: 0, duration: 1, ease: 'back.out(1.5)', scrollTrigger: { trigger: st, start: 'top 75%' } }); });
  $$('.spin__stage').forEach(st => { gsap.from($('.spin__splash', st), { scale: 0, rotate: -90, duration: 1.2, ease: 'elastic.out(1,.6)', scrollTrigger: { trigger: st, start: 'top 75%' } }); gsap.from($('.can3d', st), { y: 200, opacity: 0, duration: 1, ease: 'back.out(1.5)', scrollTrigger: { trigger: st, start: 'top 75%' } }); });
  $$('.vclip').forEach(v => gsap.from(v, { clipPath: 'inset(0 100% 0 0)', duration: .9, ease: 'power3.inOut', scrollTrigger: { trigger: v, start: 'top 85%' } }));
  $$('.sfxbox').filter(s => !s.closest('.hero, .reel, .boom, .xcrack, .done')).forEach(s => gsap.from(s, { scale: 0, rotate: -40, duration: .6, delay: .4, ease: 'back.out(3)', scrollTrigger: { trigger: s, start: 'top 90%' } }));

  /* ---------- HOME ---------- */
  if (isHome) {
    reelAPI.draw && reelAPI.draw(0);
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.reel', start: 'top top', end: 'bottom top', scrub: .6, onUpdate: s => gsap.set('.reel__bar i', { scaleX: s.progress }) } })
      .to('.reel__media', { yPercent: 6, duration: 1 }, 0)
      .to('.reel__head', { yPercent: -30, duration: 1 }, 0);
    if (boomAPI.draw) {
      boomAPI.draw(0);
      ScrollTrigger.create({ trigger: '.boom', start: 'top top', end: 'bottom bottom', scrub: .5, onUpdate: s => boomAPI.draw(s.progress) });
      gsap.from('.boom__copy', { x: -120, opacity: 0, duration: .9, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.boom', start: 'top 60%' } });
      gsap.from('.boom__steps b', { x: 80, opacity: 0, stagger: .08, duration: .6, ease: 'back.out(2)', scrollTrigger: { trigger: '.boom', start: 'top 60%' } });
    }
    gsap.from('.xlcard img', { y: 180, rotate: i => [-10, 5, -5, 10][i], opacity: 0, stagger: .12, duration: 1, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.xlineup__grid', start: 'top 85%' } });
    gsap.fromTo('.xfarm__img', { scale: 1.12 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.xfarm', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from('.xfarm__card', { y: 120, rotate: -5, opacity: 0, duration: 1, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.xfarm', start: 'top 45%' } });
    gsap.from('.hotspot', { scale: 0, stagger: .15, duration: .6, ease: 'back.out(3)', scrollTrigger: { trigger: '.xfarm', start: 'top 50%' } });
    gsap.from('.xritual .xplayer', { y: 120, rotate: -2, opacity: 0, duration: 1, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.xritual .xplayer', start: 'top 88%' } });
    gsap.from('.xreviews__feat', { y: 100, rotate: -2, opacity: 0, duration: 1, ease: 'back.out(1.4)', clearProps: 'transform', scrollTrigger: { trigger: '.xreviews__feat', start: 'top 88%' } });
    gsap.from('.xreviews__rail', { x: 200, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: '.xreviews__rail', start: 'top 90%', once: true } });
    gsap.from('.xstats img', { clipPath: 'inset(0 100% 0 0)', duration: 1.1, ease: 'power3.inOut', scrollTrigger: { trigger: '.xstats', start: 'top 80%' } });
  }

  /* ---------- seams: stitch neighbouring sections together with a scalloped ink edge + fruit badge ---------- */
  (() => {
    const ic = ['fr-strawberry', 'fr-melon', 'fr-blueberries', 'fr-pinering']; let n = 0;
    $$('main > section + section, main > section + nav + section').forEach(sec => {
      if (sec.querySelector(':scope > .xawning') || sec.classList.contains('xvalues') || sec.previousElementSibling.tagName === 'NAV' || sec.classList.contains('xrange')) return;
      const d = document.createElement('div'); d.className = 'seam'; d.setAttribute('aria-hidden', 'true');
      d.innerHTML = `<span class="seam__edge"></span><span class="seam__badge"><img src="assets/cv/${ic[n++ % 4]}.webp" alt=""></span>`;
      (sec.previousElementSibling.tagName === 'NAV' ? sec.previousElementSibling : sec).before(d);
      if (window.gsap) gsap.from(d.querySelector('.seam__badge'), { scale: 0, rotate: -120, duration: .7, ease: 'back.out(2.4)', scrollTrigger: { trigger: d, start: 'top 90%', once: true } });
    });
  })();

  /* ---------- universal scroll reveal: anything not already choreographed pops in as it enters ---------- */
  setTimeout(() => {
    const SEL = ['main section h2', 'main section h3:not(.bcover__title):not(.btitle)', 'main section .lead', 'main section .xtag', 'main section .kicker',
      'main section p:not(.bpage p)', 'main section .btn', 'main section img:not(.bpage img):not(.bcover img):not(.xrev img):not(.pcan):not(.reel__title):not(.reel__ribbon)',
      'main section .xpd__char', 'main section .xspecs > div', 'main section .note', 'main section .xpd__meta > div', 'main section .qty',
      'main section .xfaq__item', 'main section details', 'main section li', 'main section figure', 'main section .card', 'main section table tr'].join(',');
    const els = $$(SEL).filter(el => !el.closest('.reel, .xhero, .xshero, .xbook, .boom__pin, .xreviews__rail, header, footer, .marquee, .xjump, .cartdrawer, .modal, .product__buy, .xpd__buy, .xfilm__tabs, .xpack__img, .xpack__pick, .xrev, .xpd__stage, .xpd__viewer, .xpd__views, .xnibble__box, .xrecipe, .xpack, .quiz__box, .xcompare__wrap')
      && !gsap.getTweensOf(el).length && !(el.parentElement && gsap.getTweensOf(el.parentElement).length) && el.getBoundingClientRect().top > innerHeight * .9);
    const ph = innerWidth < 820;   // phones: quicker, earlier pops so nothing looks empty while scrolling
    gsap.set(els, { opacity: 0, y: ph ? 24 : 46 });
    ScrollTrigger.batch(els, { start: ph ? 'top 100%' : 'top 92%', once: true,
      onEnter: b => gsap.to(b, { opacity: 1, y: 0, duration: ph ? .45 : .75, stagger: ph ? .03 : .07, ease: 'power3.out', overwrite: true, clearProps: 'transform' }) });
    ScrollTrigger.refresh();
  }, 60);

  /* ---------- STORY ---------- */
  if (page === 'story') {
    gsap.from('.xvalues__grid > div', { scale: 0, rotate: -20, stagger: .1, duration: .6, ease: 'back.out(2.5)', scrollTrigger: { trigger: '.xvalues', start: 'top 85%' } });
  }

  /* ---------- PRODUCTS ---------- */
  if (page === 'products') {
    gsap.from('.pfan__card', { y: 260, opacity: 0, stagger: .12, duration: 1, delay: .5, ease: 'back.out(1.4)', clearProps: 'transform,opacity' }); gsap.from('.xhero__ctas .btn', { y: 40, opacity: 0, stagger: .1, duration: .6, delay: 1.1, ease: 'back.out(2)', clearProps: 'transform,opacity' });
    $$('.xpd').forEach((r, i) => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: r, start: 'top 78%' } });
      tl.from($('.xpd__stage', r), { x: i % 2 ? 140 : -140, rotate: i % 2 ? 4 : -4, opacity: 0, duration: 1, ease: 'back.out(1.3)', clearProps: 'transform' })
        .from($$('.xpd__info > *', r), { y: 36, opacity: 0, stagger: .06, duration: .55, ease: 'power3.out', clearProps: 'transform' }, '-=.75')
        .from($$('.xspecs div', r), { scale: 0, stagger: .07, duration: .45, ease: 'back.out(3)', clearProps: 'transform' }, '-=.5');
    });
    const jl = $$('.xjump a[href^="#p-"]');
    jl.forEach(a => ScrollTrigger.create({ trigger: a.getAttribute('href'), start: 'top 50%', end: 'bottom 50%', onToggle: s => s.isActive && jl.forEach(x => x.classList.toggle('on', x === a)) }));
    gsap.from('.xcompare__t tbody tr', { x: -80, opacity: 0, stagger: .1, duration: .6, ease: 'power3.out', scrollTrigger: { trigger: '.xcompare__wrap', start: 'top 80%' } });
    gsap.from('.xcompare .bar', { scaleX: 0, transformOrigin: '0 50%', stagger: .03, duration: .8, ease: 'power2.out', scrollTrigger: { trigger: '.xcompare__wrap', start: 'top 75%' } });
    gsap.from('.quiz__box', { y: 100, rotate: -3, opacity: 0, duration: .9, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.quiz__box', start: 'top 85%' } });
    gsap.from('.xpack', { y: 160, rotate: i => [-6, 0, 6][i], opacity: 0, stagger: .14, duration: .9, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.xshop__grid', start: 'top 82%' } });
    gsap.from('.xperks div', { y: 50, opacity: 0, stagger: .08, duration: .6, scrollTrigger: { trigger: '.xperks', start: 'top 90%' } });
  }

  /* ---------- SERVE ---------- */
  if (page === 'serve') {
    if (crackAPI.draw) {
      crackAPI.draw(0);
      ScrollTrigger.create({ trigger: '.xcrack', start: 'top top', end: 'bottom bottom', scrub: .4, onUpdate: s => {
        crackAPI.draw(s.progress); const on = s.progress > .45 && s.progress < .9;
        gsap.to('.xcrack__sfx', { opacity: on ? 1 : 0, scale: on ? 1 : .3, rotate: on ? -8 : -40, duration: .3, ease: on ? 'back.out(3)' : 'power2.in', overwrite: 'auto' }); } });
      gsap.from('.xcrack__copy', { x: -120, opacity: 0, duration: .9, ease: 'back.out(1.5)', scrollTrigger: { trigger: '.xcrack', start: 'top 50%' } });
    }
    gsap.from('.xserves .xplayer', { y: 120, opacity: 0, duration: 1, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.xserves .xplayer', start: 'top 88%' } });
    gsap.from('.xrecipe', { y: 140, rotate: i => [-6, 3, -3, 6][i], opacity: 0, stagger: .12, duration: .9, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.xrecipes__grid', start: 'top 82%' } });
    gsap.from('.xnibble__box', { y: 100, scale: .9, opacity: 0, duration: .9, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.xnibble__box', start: 'top 85%' } });
  }

  /* ---------- FAQ ---------- */
  if (page === 'faq') {
    gsap.from('.xfaq__pina', { x: -300, rotate: -10, duration: 1.2, ease: 'back.out(1.2)', scrollTrigger: { trigger: '.xfaq', start: 'top 70%' } });
    gsap.from('.xbubble', { scale: 0, rotate: 20, duration: .6, delay: .5, ease: 'back.out(3)', scrollTrigger: { trigger: '.xfaq', start: 'top 70%' } });
    $$('.qa').forEach(q => gsap.fromTo(q, { x: 50, opacity: 0 }, { x: 0, opacity: 1, duration: .55, ease: 'power3.out', clearProps: 'transform', scrollTrigger: { trigger: q, start: 'top 98%', once: true } }));
    gsap.from('.where div', { x: -60, opacity: 0, stagger: .1, duration: .6, ease: 'back.out(2)', scrollTrigger: { trigger: '.where', start: 'top 85%' } });
    gsap.from('.cform', { y: 100, rotate: 4, opacity: 0, duration: .9, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.cform', start: 'top 85%' } });
  }

  addEventListener('load', () => ScrollTrigger.refresh());
})();

/* products: every flavour block fits one desktop screen — scale the whole block down if it is taller than the view */
(() => {
  const arts = [...document.querySelectorAll('.xpd2')];
  if (!arts.length) return;
  const fit = () => {
    const wide = innerWidth > 1100;
    const hdr = document.querySelector('header');
    const hb = hdr ? Math.max(96, (parseFloat(getComputedStyle(hdr).top) || 0) + hdr.offsetHeight + 14) : 110;
    arts.forEach(a => {
      a.style.zoom = ''; a.style.paddingTop = ''; a.style.paddingBottom = ''; a.style.minHeight = '';
      if (!wide) return;
      const cols = [...a.children].filter(c => c.matches('.xpd2__left, .xpd2__right'));
      const need = Math.max(...cols.map(c => c.scrollHeight)) + 8;
      const top = hb + 18, bot = 22, avail = innerHeight - top - bot;
      const z = Math.max(.6, Math.min(1, avail / need));
      a.style.zoom = z;
      a.style.setProperty('padding-top', (top / z) + 'px', 'important');
      a.style.setProperty('padding-bottom', (bot / z) + 'px', 'important');
      a.style.setProperty('min-height', (innerHeight / z) + 'px', 'important');
    });
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  };
  let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(fit, 150); });
  if (document.readyState === 'complete') fit(); else addEventListener('load', fit);
  document.fonts && document.fonts.ready.then(fit);
})();

/* shop: flavour picker swaps the box photo and what goes into the basket; the single can follows its dropdown */
(() => {
  const NM = { strawberry: 'Strawberry Fizz', watermelon: 'Watermelon Splash', blueberry: 'Blueberry Kiss', pineapple: 'Pineapple Paradise', variety: 'Mix' };
  const BASE = { pack4: '4-Pack', pack12: 'Market Crate 12', pack24: '24 Carton' };
  document.querySelectorAll('.xpack').forEach(card => {
    const img = card.querySelector('.xpack__img img'), add = card.querySelector('.addcart');
    const swap = src => { if (!img || img.getAttribute('src') === src) return; img.style.opacity = 0; const n = new Image(); n.onload = () => { img.src = src; img.style.opacity = 1; }; n.src = src; };
    const sel = card.querySelector('.product__sel');
    if (sel && img && img.hasAttribute('data-single-img')) sel.addEventListener('change', () => { swap(`assets/soc/ph-${sel.value}.webp`); img.alt = `A can of ${NM[sel.value]}`; });
    const opts = card.querySelectorAll('.xpack__opt');
    if (!opts.length || !add) return;
    const base = add.dataset.id.split('-')[0];
    opts.forEach(o => o.addEventListener('click', () => {
      opts.forEach(x => x.classList.toggle('is-on', x === o));
      const k = o.dataset.k;
      swap(o.dataset.img);
      add.dataset.id = k === 'variety' ? base : `${base}-${k}`;
      add.dataset.name = `${BASE[base]} · ${NM[k]}`;
      add.dataset.img = o.dataset.img;
      if (img) img.alt = `Berryvale ${BASE[base]} — ${NM[k]}`;
    }));
  });
})();
