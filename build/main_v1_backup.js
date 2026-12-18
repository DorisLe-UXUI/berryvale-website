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
  const FREE_SHIP = 300000, SHIP = 25000;
  const vnd = n => n.toLocaleString('vi-VN') + '₫';
  let cart = []; try { cart = JSON.parse(localStorage.getItem('bv-basket') || '[]'); } catch (_) { cart = []; }
  const cc = $('#cartcount'), cartEl = $('#cart'), coEl = $('#checkout');
  const totals = () => { const sub = cart.reduce((s, i) => s + i.price * i.qty, 0); const ship = sub === 0 || sub >= FREE_SHIP ? 0 : SHIP; return { sub, ship, total: sub + ship, count: cart.reduce((s, i) => s + i.qty, 0) }; };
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
    $('#bvat').textContent = vnd(Math.round(t.total - t.total / 1.1)); $('#btotal').textContent = vnd(t.total);
    $$('[data-total]').forEach(el => (el.textContent = vnd(t.total)));
  }
  const lockScroll = on => { document.body.classList.toggle('locked', on); if (lenis) on ? lenis.stop() : lenis.start(); };
  function openCart() { closeMenu(); cartEl.classList.add('open'); cartEl.setAttribute('aria-hidden', 'false'); lockScroll(true); setTimeout(() => $('.cart__x', cartEl).focus(), 300); }
  function closeCart() { if (!cartEl.classList.contains('open')) return; cartEl.classList.remove('open'); cartEl.setAttribute('aria-hidden', 'true'); lockScroll(false); }
  function openCheckout() {
    closeCart(); coEl.classList.remove('is-done'); $('#codone').hidden = true; $('#billno').textContent = 'Order summary'; $('#billdate').textContent = new Date().toLocaleDateString('vi-VN');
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
  const loadOrders = () => { try { return JSON.parse(localStorage.getItem(ORDERS_KEY) || '[]'); } catch (_) { return []; } };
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
        <div class="ocard__top"><div><h3 class="ocard__no">Order #${esc(o.no)}</h3><span class="ocard__date">${d.toLocaleDateString('vi-VN')} · ${d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</span></div>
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
  $$('.addcart').forEach(b => b.addEventListener('click', e => {
    let { id, name, price, img } = b.dataset;
    if (b.hasAttribute('data-single')) { const k = b.closest('.product').querySelector('select').value; id = 'single-' + k; name = NAMES[k] + ' · single can'; img = `assets/can-${k}-front.webp`; }
    const ex = cart.find(i => i.id === id); if (ex) ex.qty++; else cart.push({ id, name, price: +price, img, qty: 1 });
    renderCart(); cc.classList.remove('bump'); void cc.offsetWidth; cc.classList.add('bump');
    const s = document.createElement('span'); s.className = 'sfx'; s.textContent = '+1!';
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
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    let s = Math.max(W / im.width, H / im.height);
    if (W < H) s = Math.max(W / im.width * portraitZoom, H / im.height * .62);   // phones: keep the whole line-up in view
    const w = im.width * s, h = im.height * s;
    ctx.drawImage(im, (W - w) / 2, (H - h) / 2, w, h);
  }

  /* hero reel: 4 cans drop onto the stall, frame-scrubbed by scroll */
  const reel = $('.reel');
  const reelAPI = { f: 0, draw: null };
  if (reel) {
    const cv = $('.reel__cv', reel), ctx = cv.getContext('2d'), sq = seqLoader(cv.dataset.seq, +cv.dataset.n);
    const draw = f => { reelAPI.f = f; const im = sq.nearest(Math.round(f)); if (!im) return; fitCanvas(cv); drawCover(ctx, im, cv.width, cv.height, '#EEE2C6', 1.9); };
    reelAPI.draw = draw;
    sq.onload = i => { if (Math.abs(i - reelAPI.f) < 4 || i === 0) draw(reelAPI.f); };
    sq.load(); addEventListener('resize', () => draw(reelAPI.f));
  }

  /* fruit explosions: three clips chained along one pinned scroll */
  const boom = $('.boom');
  const boomAPI = { draw: null };
  if (boom) {
    const cv = $('.boom__cv', boom), ctx = cv.getContext('2d');
    const BOOM = [
      { k: 'strawberry', bg: '#E6BA96', word: 'Real <span class="red">fruit.</span>', lead: 'Sun-ripened strawberries, basil &amp; mint.' },
      { k: 'blueberry', bg: '#AFD1E0', word: 'Wild <span class="red">berries.</span>', lead: 'Hand-picked blueberries &amp; rosemary.' },
      { k: 'pineapple', bg: '#879877', word: 'Golden <span class="red">pineapple.</span>', lead: 'Ripe pineapple, orange zest &amp; amaro.' }
    ];
    BOOM.forEach(b => (b.sq = seqLoader(`assets/seq/boom-${b.k}/`, 64)));
    let seg = -1, last = 0;
    const draw = p => {
      last = p;
      const s = Math.min(2, Math.floor(p * 3)), local = Math.min(1, p * 3 - s), b = BOOM[s];
      if (s !== seg) {
        seg = s; boom.style.backgroundColor = b.bg;
        $('.boom__word', boom).innerHTML = b.word; $('.boom__lead', boom).innerHTML = b.lead;
        $$('.boom__steps b', boom).forEach((el, i) => el.classList.toggle('is-on', i === s));
        if (window.gsap) gsap.fromTo('.boom__copy .display', { scale: .7, rotate: -4 }, { scale: 1, rotate: 0, duration: .6, ease: 'back.out(3)' });
      }
      const im = b.sq.nearest(Math.round(local * 63)); if (!im) return;
      fitCanvas(cv); drawCover(ctx, im, cv.width, cv.height, b.bg, 1.7);
      if (window.gsap) { const on = local > .22 && local < .62; gsap.to('.boom__sfx', { opacity: on ? 1 : 0, scale: on ? 1 : 0, rotate: on ? -8 : -40, duration: .35, ease: on ? 'back.out(3)' : 'power2.in', overwrite: 'auto' }); }
    };
    boomAPI.draw = draw;
    BOOM.forEach((b, i) => (b.sq.onload = () => { if (Math.min(2, Math.floor(last * 3)) === i) draw(last); }));
    new IntersectionObserver((en, o) => { if (en[0].isIntersecting) { BOOM.forEach(b => b.sq.load()); o.disconnect(); } }, { rootMargin: '150% 0px' }).observe(boom);
    addEventListener('resize', () => draw(last));
  }

  /* 360° cans: 72 cut-out frames per flavour — auto-spin, drag to turn, chips to swap */
  $$('[data-seqspin]').forEach(st => {
    const cv = $('.seqcan', st), ctx = cv.getContext('2d'), seqs = {};
    const get = k => seqs[k] || (seqs[k] = seqLoader(`assets/seq/${k}/`, 72));
    let key = 'strawberry', f = 0, vel = .32, drag = null, visible = false, lastDrawn = -1;
    cv.width = 450; cv.height = 960;
    const draw = () => {
      const i = ((Math.round(f) % 72) + 72) % 72, im = get(key).nearest(i);
      if (!im || (i === lastDrawn && !drag)) return; lastDrawn = i;
      ctx.clearRect(0, 0, cv.width, cv.height);
      const h = cv.height, w = im.width * h / im.height; ctx.drawImage(im, (cv.width - w) / 2, 0, w, h);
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
      const sp = $('.spin__splash', st); sp.src = `assets/splash-${key}.webp`;
      vel = 5;
      if (window.gsap) { gsap.fromTo(sp, { scale: .3, rotate: -60 }, { scale: 1, rotate: 0, duration: 1, ease: 'elastic.out(1,.6)' }); gsap.fromTo(cv, { y: 40, scale: .9 }, { y: 0, scale: 1, duration: .7, ease: 'back.out(2)' }); }
    }));
  });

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
  $$('.tcard').forEach(c => {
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
      $('#qdesc').textContent = QUIZ[k][1]; $('#qlink').href = `products.html#p-${k}`;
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
      $('#fstyle').textContent = ING[f][0]; $('#fing').textContent = ING[f][1]; $('#canhalo').style.background = ING[f][2];
    };
    $$('.chip').forEach(c => c.addEventListener('click', () => setCan(cur.f, c.dataset.view, VIEWS.indexOf(c.dataset.view) > VIEWS.indexOf(cur.v) ? 1 : -1)));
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
    if (reelAPI.draw) { reelAPI.draw(71); $$('.reel__st').forEach(s => { s.style.opacity = 1; s.style.scale = 1; }); }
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
    gsap.set('.reel__intro', { opacity: 0, y: 80 });
  } else {
    gsap.set('.phero .display, .phero .lead, .phero .tag', { y: 60, opacity: 0 });
    gsap.set('.phero__deco', { y: 300 });
  }
  gsap.set('.loader__burst', { scale: 0, rotate: -40 });
  gsap.set('.loader__sfx', { scale: 0 });

  function intro() {
    const tl = gsap.timeline();
    if (isHome) {
      const rs = { f: 0 };
      tl.to(rs, { f: 71, duration: 3.2, ease: 'power1.inOut', onUpdate: () => reelAPI.draw && reelAPI.draw(rs.f) })
        .to('.reel__sfx--a', { opacity: 1, scale: 1, rotate: -10, duration: .35, ease: 'back.out(3)' }, 1.05)
        .to('.reel__sfx--a', { opacity: 0, scale: .4, duration: .3 }, 1.9)
        .to('.reel__sfx--b', { opacity: 1, scale: 1, rotate: 8, duration: .35, ease: 'back.out(3)' }, 1.75)
        .to('.reel__sfx--b', { opacity: 0, scale: .4, duration: .3 }, 2.7)
        .to('.reel__st', { opacity: 1, scale: 1, stagger: .12, duration: .45, ease: 'back.out(3)' }, 2.7)
        .fromTo('.reel__intro', { y: 80, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)' }, 2.5)
        .to('.hero__ribbon', { scaleX: 1, duration: .5, ease: 'back.out(2)' }, 2.9)
        .to('.hero__title .line > span', { yPercent: 0, stagger: .12, duration: .8, ease: 'power4.out' }, 2.8)
        .to('.hero__sub', { opacity: 1, y: 0, duration: .5 }, 3.1);
    } else {
      tl.to('.phero .tag', { y: 0, opacity: 1, duration: .5, ease: 'back.out(2)' })
        .to('.phero .display', { y: 0, opacity: 1, duration: .8, ease: 'power4.out' }, '-=.3')
        .to('.phero .lead', { y: 0, opacity: 1, duration: .6 }, '-=.5')
        .to('.phero__deco', { y: 0, stagger: .12, duration: .9, ease: 'back.out(1.6)' }, '-=.6');
    }
    goToHash();
    return tl;
  }

  function loaderThen(next) {
    gsap.timeline()
      .to('.loader__burst', { scale: 1, rotate: 0, duration: .5, ease: 'back.out(2.2)' })
      .to('.loader__sfx', { scale: 1, duration: .45, ease: 'elastic.out(1,.45)' }, '-=.3')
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
      gsap.from('.ticket', { y: 120, rotate: -8, scale: .8, opacity: 0, duration: .9, ease: 'back.out(1.6)' });
      gsap.from('.agegate__crew img', { y: '110%', stagger: .12, duration: .9, delay: .3, ease: 'back.out(1.6)' });
      gsap.from('.agegate .awning', { yPercent: -100, duration: .8, ease: 'bounce.out' });
      gsap.to('.agegate__crew img', { y: -14, duration: 1.4, yoyo: true, repeat: -1, ease: 'sine.inOut', stagger: .25, delay: 1.3 });
    });
    gate.addEventListener('click', e => {
      const b = e.target.closest('[data-age]'); if (!b) return;
      if (b.dataset.age !== 'yes') {
        $('.ticket__no').hidden = false; gsap.fromTo('.ticket', { x: -12 }, { x: 0, duration: .5, ease: 'elastic.out(1,.3)' }); return;
      }
      sessionStorage.setItem('bv-age', 'yes');
      loader.style.visibility = 'visible';
      gsap.killTweensOf('.agegate__crew img');
      gsap.timeline()
        .to('.agegate__crew img', { y: '120%', stagger: .06, duration: .4, ease: 'back.in(2)' })
        .to('.ticket', { scale: .6, rotate: -10, opacity: 0, duration: .4, ease: 'back.in(2)' }, '<')
        .add(() => { gate.classList.add('hide'); document.body.classList.remove('locked'); loaderThen(intro); });
    });
  }

  /* ---------- shared scroll motion ---------- */
  $$('.reveal').forEach(el => gsap.fromTo(el, { opacity: 0, y: 70, rotate: 2 }, { opacity: 1, y: 0, rotate: 0, duration: 1, ease: 'power4.out', scrollTrigger: { trigger: el, start: 'top 85%' } }));
  $$('main .tag, .tapelabel').filter(el => !el.closest('.phero')).forEach(el => gsap.from(el, { scale: 0, rotate: -20, duration: .6, ease: 'back.out(2.5)', scrollTrigger: { trigger: el, start: 'top 90%' } }));
  $$('[data-speed]').forEach(el => gsap.to(el, { yPercent: +el.dataset.speed, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));
  ScrollTrigger.create({ onUpdate: s => { const v = Math.min(3, 1 + Math.abs(s.getVelocity()) / 1200); $$('.marquee__track').forEach(t => t.getAnimations().forEach(a => (a.playbackRate = v))); } });
  $$('.stat b').forEach(b => { const end = +b.dataset.count, o = { v: 0 }; ScrollTrigger.create({ trigger: b, start: 'top 90%', once: true, onEnter: () => gsap.to(o, { v: end, duration: 1.4, ease: 'power2.out', onUpdate: () => (b.textContent = Math.round(o.v)) }) }); });
  if ($('.numbers')) gsap.from('.stat', { scale: 0, rotate: -30, stagger: .08, duration: .6, ease: 'back.out(2.5)', scrollTrigger: { trigger: '.numbers', start: 'top 80%' } });
  $$('.nextpage .display').forEach(el => gsap.from(el, { xPercent: 20, opacity: 0, duration: 1, ease: 'power4.out', scrollTrigger: { trigger: el, start: 'top 90%' } }));
  gsap.fromTo('.footer__big', { xPercent: 12 }, { xPercent: -12, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  if ($('.find__cans')) {
    gsap.from('.fc', { y: 400, stagger: .1, duration: 1, ease: 'back.out(1.3)', scrollTrigger: { trigger: '.find__cans', start: 'top 85%' } });
    gsap.from('.sticker--age', { scale: 0, rotate: -90, duration: .7, delay: .6, ease: 'back.out(2.5)', scrollTrigger: { trigger: '.find__cans', start: 'top 85%' } });
  }
  $$('.spin__stage').forEach(st => { gsap.from($('.spin__splash', st), { scale: 0, rotate: -90, duration: 1.2, ease: 'elastic.out(1,.6)', scrollTrigger: { trigger: st, start: 'top 75%' } }); gsap.from($('.can3d', st), { y: 200, opacity: 0, duration: 1, ease: 'back.out(1.5)', scrollTrigger: { trigger: st, start: 'top 75%' } }); });
  $$('.vclip').forEach(v => gsap.from(v, { clipPath: 'inset(0 100% 0 0)', duration: .9, ease: 'power3.inOut', scrollTrigger: { trigger: v, start: 'top 85%' } }));
  $$('.sfxbox').filter(s => !s.closest('.hero, .reel, .boom')).forEach(s => gsap.from(s, { scale: 0, rotate: -40, duration: .6, delay: .4, ease: 'back.out(3)', scrollTrigger: { trigger: s, start: 'top 90%' } }));

  /* ---------- HOME ---------- */
  if (isHome) {
    reelAPI.draw && reelAPI.draw(0);
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.reel', start: 'top top', end: 'bottom top', scrub: .6, onUpdate: s => gsap.set('.reel__bar i', { scaleX: s.progress }) } })
      .to('.reel__cv', { scale: 1.14, yPercent: 4, duration: 1 }, 0)
      .to('.reel .scrollhint', { opacity: 0, duration: .1 }, 0)
      .to('.reel__intro', { y: 120, opacity: 0, duration: .45 }, .2)
      .to('.reel__st--1', { x: -160, duration: .6 }, 0).to('.reel__st--2', { x: 160, duration: .6 }, 0);
    if (boomAPI.draw) {
      boomAPI.draw(0);
      ScrollTrigger.create({ trigger: '.boom', start: 'top top', end: 'bottom bottom', scrub: .5, onUpdate: s => boomAPI.draw(s.progress) });
      gsap.from('.boom__copy', { x: -120, opacity: 0, duration: .9, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.boom', start: 'top 60%' } });
      gsap.from('.boom__steps b', { x: 80, opacity: 0, stagger: .08, duration: .6, ease: 'back.out(2)', scrollTrigger: { trigger: '.boom', start: 'top 60%' } });
    }
    gsap.from('.lcard', { y: 160, rotate: i => [-8, 4, -4, 8][i], opacity: 0, stagger: .12, duration: 1, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.lineup__grid', start: 'top 85%' } });
    gsap.from('.valleyband__card', { y: 120, rotate: -6, opacity: 0, duration: 1, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.valleyband', start: 'top 55%' } });
    gsap.from('.valleyband .bubble', { scale: 0, rotate: 20, duration: .6, ease: 'back.out(3)', scrollTrigger: { trigger: '.valleyband', start: 'top 45%' } });
    gsap.from('.rmini', { y: 120, opacity: 0, stagger: .12, duration: .9, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.ritualmini__grid', start: 'top 85%' } });
  }

  /* ---------- STORY ---------- */
  if (page === 'story') {
    const ctl = gsap.timeline({ scrollTrigger: { trigger: '.comic', start: 'top 75%' } });
    $$('.cpanel').forEach((p, i) => {
      ctl.from(p, { clipPath: 'inset(0 100% 0 0)', duration: .6, ease: 'power3.inOut' }, i * .28)
        .from($('.cpanel__img', p), { scale: 1.5, duration: 1.2, ease: 'power3.out' }, i * .28)
        .from($('.caption', p), { y: -30, opacity: 0, rotate: -6, duration: .4, ease: 'back.out(2)' }, i * .28 + .4);
      const s = $('.bubble, .sfxbox', p); if (s) ctl.from(s, { scale: 0, rotate: -30, duration: .5, ease: 'back.out(3)' }, i * .28 + .5);
    });
    gsap.from('.vcard', { y: 140, rotate: i => [-6, 0, 6][i], opacity: 0, stagger: .14, duration: .9, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.values__grid', start: 'top 82%' } });
    ScrollTrigger.matchMedia({
      '(min-width: 821px)': () => {
        const tr = $('.timeline__track');
        gsap.to(tr, { x: () => -(tr.scrollWidth - innerWidth), ease: 'none', scrollTrigger: { trigger: '.timeline__pin', start: 'top top', end: () => '+=' + (tr.scrollWidth - innerWidth), pin: true, scrub: .8, invalidateOnRefresh: true } });
      }
    });
  }

  /* ---------- FLAVOURS ---------- */
  if (page === 'flavours') {
    ScrollTrigger.matchMedia({
      '(min-width: 821px)': () => {
        const track = $('.flavors__track'), slides = $$('.fslide'), dots = $$('.flavors__progress span');
        const horiz = gsap.to(track, { xPercent: -75, ease: 'none', scrollTrigger: {
          trigger: '.flavors__pin', start: 'top top', end: () => '+=' + innerWidth * 3, pin: true, scrub: .8, invalidateOnRefresh: true,
          snap: { snapTo: 1 / 3, duration: { min: .2, max: .6 }, ease: 'power2.inOut' },
          onUpdate: s => { const i = Math.round(s.progress * 3); dots.forEach((d, k) => d.classList.toggle('active', k === i)); } } });
        slides.forEach((sl, i) => {
          const st = (start, end) => ({ trigger: sl, containerAnimation: horiz, start, end, scrub: true });
          gsap.fromTo($('.fslide__burst', sl), { scale: .88, rotate: -6 }, { scale: 1.02, rotate: 3, ease: 'none', scrollTrigger: st('left right', 'right left') });
          if (i > 0) gsap.from($('.ftitle', sl), { xPercent: 30, ease: 'none', scrollTrigger: st('left 85%', 'left 10%') });
          gsap.from($('.fslide__char', sl), { xPercent: 120, rotate: 10, ease: 'none', scrollTrigger: st('left 60%', 'left 0%') });
          gsap.from($('.fslide__char-bubble', sl), { scale: 0, rotate: 20, duration: .5, ease: 'back.out(3)', scrollTrigger: { trigger: sl, containerAnimation: horiz, start: 'left 30%', toggleActions: 'play none none reverse' } });
          gsap.from($$('.note', sl), { y: 40, opacity: 0, stagger: .1, duration: .5, ease: 'back.out(2)', scrollTrigger: { trigger: sl, containerAnimation: horiz, start: 'left 45%', toggleActions: 'play none none reverse' } });
        });
      },
      '(max-width: 820px)': () => {
        $$('.fslide').forEach(sl => gsap.from($('.fslide__burst', sl), { scale: .4, rotate: -25, duration: 1, ease: 'back.out(1.6)', scrollTrigger: { trigger: sl, start: 'top 75%' } }));
      }
    });
    gsap.from('.tcard', { y: 160, rotateY: 90, opacity: 0, stagger: .14, duration: 1, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.crew__grid', start: 'top 82%' } });
    gsap.from('.quiz__box', { y: 100, rotate: -3, opacity: 0, duration: .9, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.quiz__box', start: 'top 85%' } });
  }

  /* ---------- PRODUCTS ---------- */
  if (page === 'products') {
    $$('.prow').forEach(r => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: r, start: 'top 75%' } });
      tl.fromTo($('.prow__stage', r), { clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(75% at 50% 50%)', duration: .9, ease: 'power3.inOut' })
        .fromTo($('.prow__burst', r), { scale: .3, rotate: -30 }, { scale: 1, rotate: 0, duration: 1.1, ease: 'back.out(1.4)' }, '-=.5')
        .fromTo($$('.prow__side', r), { y: 260 }, { y: 0, stagger: .1, duration: .8, ease: 'back.out(1.6)' }, '-=.8')
        .from($$('.prow__info > *', r), { x: 60, opacity: 0, stagger: .06, duration: .6, ease: 'power3.out' }, '-=.9');
    });

    gsap.from('.can__halo', { scale: 0, duration: 1, ease: 'elastic.out(1,.6)', scrollTrigger: { trigger: '.can', start: 'top 70%' } });
    gsap.from('#canflip', { y: 200, rotate: -20, opacity: 0, duration: 1, ease: 'back.out(1.5)', scrollTrigger: { trigger: '.can', start: 'top 65%' } });
    gsap.from('.product', { y: 140, rotate: i => [-6, 0, 6][i], opacity: 0, stagger: .14, duration: .9, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.shop__grid', start: 'top 82%' } });
  }

  /* ---------- SERVE ---------- */
  if (page === 'serve') {
    $$('.sstep').forEach(s => {
      gsap.from($('.sstep__no', s), { yPercent: 60, opacity: 0, duration: .8, ease: 'back.out(2)', scrollTrigger: { trigger: s, start: 'top 75%' } });
      gsap.from($$('.tips li', s), { x: 40, opacity: 0, stagger: .08, duration: .5, scrollTrigger: { trigger: s, start: 'top 65%' } });
    });
    gsap.from('.rcard', { y: 140, rotate: i => [-6, 3, -3, 6][i], opacity: 0, stagger: .12, duration: .9, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.recipes__grid', start: 'top 82%' } });
    gsap.from('.ptable > div', { y: 60, opacity: 0, stagger: .1, duration: .7, scrollTrigger: { trigger: '.ptable', start: 'top 85%' } });
  }

  /* ---------- FAQ ---------- */
  if (page === 'faq') {
    gsap.from('.qa', { x: 80, opacity: 0, stagger: .06, duration: .6, ease: 'power3.out', scrollTrigger: { trigger: '.faq__list', start: 'top 80%' } });
    gsap.from('.where div', { x: -60, opacity: 0, stagger: .1, duration: .6, ease: 'back.out(2)', scrollTrigger: { trigger: '.where', start: 'top 85%' } });
    gsap.from('.cform', { y: 100, rotate: 4, opacity: 0, duration: .9, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.cform', start: 'top 85%' } });
  }

  addEventListener('load', () => ScrollTrigger.refresh());
})();
