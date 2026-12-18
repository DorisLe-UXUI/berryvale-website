"""Berryvale static site builder — v2 (matches the Canva boards).
Edit the content here, then run:  python3 build/build.py
It writes the 7 pages into ../site/
"""
import os
OUT = os.path.join(os.path.dirname(__file__), '..', 'site')
import time as _t; V = str(int(_t.time()))  # cache-busting: changes every build so phones never keep old css/js

FLAVORS = [
    dict(key='strawberry', no='01', name='Strawberry Fizz', l1='Strawberry', l2='Fizz', style='Wild Berry Apéritif', emoji='🍓', c='#B4252F', bg='#F2C9B4',
         char='Rosie', role='The Market Daydreamer', stats=dict(Sweet=5, Fizz=4, Herbal=3, Zest=3),
         desc='Sweet sun-ripened strawberries meet garden-fresh basil and cool mint — a crisp, sparkling 5% countryside aperitivo made to be served chilled.',
         notes=['Sun-ripened strawberry', 'Fresh basil &amp; mint', '5% ABV · serve chilled'],
         tastes='Market stalls in June', pair='Burrata, salty crisps', glass='Tall glass, lots of ice', quote='Berry picking? I’d rather be berry sipping.',
         bio='Rosie runs the busiest strawberry stall in the valley — and somehow still finds time to dance between the crates.',
         ingr='Sparkling water, craft spirit, natural strawberry juice, botanical herb extracts (basil, rosemary, mint), natural flavours.',
         word='Real <span class="red">fruit.</span>', lead='Sun-ripened strawberries, basil &amp; mint.',
         inside=[('fr-strawberry', '100% wild strawberries', 'Sun-ripened &amp; sweet'), ('fr-leaf', 'Fresh basil', 'Garden-fresh &amp; peppery'), ('fr-leaves', 'Garden mint', 'Crisp &amp; cool')]),
    dict(key='watermelon', no='02', name='Watermelon Splash', l1='Watermelon', l2='Splash', style='Melon &amp; Herbal Spritz', emoji='🍉', c='#D0473A', bg='#F4B7A6',
         char='Mel', role='The Picnic Captain', stats=dict(Sweet=4, Fizz=4, Herbal=4, Zest=2),
         desc='Juicy sun-ripened watermelon, garden-fresh basil and mint, and a whisper of crisp botanical herbs. A refreshing, crushable spritz for long, lazy afternoons.',
         notes=['Juicy watermelon', 'Basil · mint · herbs', '5% ABV · serve chilled'],
         tastes='A picnic that ran late', pair='Feta salad, grilled prawns', glass='Copper mug, crushed ice', quote='One more slice of summer, coming right up!',
         bio='Mel never shows up to a picnic without a watermelon under one arm and a cold can in the other hand.',
         ingr='Sparkling water, craft spirit, natural watermelon juice, botanical herb extracts (basil, mint), natural flavours.',
         word='Juicy <span class="red">watermelon.</span>', lead='Sun-ripened watermelon, basil &amp; mint.',
         inside=[('fr-melon', '100% fresh watermelon', 'Sun-ripened &amp; juicy'), ('fr-leaf', 'Garden basil', 'Crisp &amp; herbaceous'), ('fr-leaves', 'Cool mint', 'Refreshing &amp; bright')]),
    dict(key='blueberry', no='03', name='Blueberry Kiss', l1='Blueberry', l2='Kiss', style='Blueberry Botanical', emoji='🫐', c='#353A7A', bg='#C9D6EE',
         char='Blu', role='The Botanical Café Regular', stats=dict(Sweet=2, Fizz=3, Herbal=5, Zest=4),
         desc='Plump wild blueberries meet garden-fresh mint and crisp botanical herbs — an unhurried, slightly sharp and perfectly balanced 5% aperitivo, served cold.',
         notes=['Wild blueberry', 'Fresh mint &amp; herbs', '5% ABV · serve chilled'],
         tastes='A quiet botanical café', pair='Goat cheese, dark chocolate', glass='Wine glass, a splash of tonic', quote='Slightly sharp. Perfectly balanced. Like me.',
         bio='A witty, mysterious regular of the valley’s botanical cafés. Blu prefers her aperitivo unhurried and her company clever.',
         ingr='Sparkling water, craft spirit, natural blueberry juice, botanical herb extracts (mint, rosemary), natural flavours, citric acid.',
         word='Wild <span class="red">berries.</span>', lead='Hand-picked blueberries &amp; rosemary.',
         inside=[('fr-blueberries', '100% wild blueberries', 'Plump, sweet &amp; tart'), ('fr-sprig', 'Fresh rosemary', 'Woodsy &amp; aromatic'), ('fr-leaves', 'Botanical herbs', 'Crisp &amp; balanced')]),
    dict(key='pineapple', no='04', name='Pineapple Paradise', l1='Pineapple', l2='Paradise', style='Pineapple &amp; Amaro', emoji='🍍', c='#C9542C', bg='#F3D98A',
         char='Pina', role='The Adventurer', stats=dict(Sweet=4, Fizz=3, Herbal=2, Zest=5),
         desc='Sweet sun-ripened pineapple, garden-fresh herbs and a touch of Amaro. An adventurous spritz — just like Pina, who cycles the countryside markets hunting exotic botanicals.',
         notes=['Ripe pineapple', 'A touch of Amaro', '5% ABV · serve chilled'],
         tastes='A bike ride to nowhere', pair='Spicy tacos, BBQ', glass='Highball, orange twist', quote='Grab your hat — we’re going on an adventure!',
         bio='Pina travels through tropical countryside markets on her trusty bicycle, always discovering something fresh.',
         ingr='Sparkling water, craft spirit, natural pineapple juice, Amaro, botanical herb extracts, natural flavours.',
         word='Golden <span class="red">pineapple.</span>', lead='Ripe pineapple, orange zest &amp; amaro.',
         inside=[('fr-pinering', 'Sun-ripened pineapple', 'Sweet, juicy &amp; tropical'), ('fr-pinewedge', 'Orange zest', 'Bright, zesty &amp; citrus'), ('fr-sprig', 'Botanical amaro', 'Herbal, complex &amp; aromatic')]),
]
F = {f['key']: f for f in FLAVORS}
HERB = {'strawberry': 'Basil &amp; mint', 'watermelon': 'Basil &amp; mint', 'blueberry': 'Mint &amp; rosemary', 'pineapple': 'Rosemary &amp; amaro'}
BADGE = {'strawberry': 'Best<br>seller', 'watermelon': 'Summer<br>pick', 'blueberry': 'Staff<br>pick', 'pineapple': 'Bold<br>pick'}
ICON = {'strawberry': 'fr-strawberry', 'watermelon': 'fr-melon', 'blueberry': 'fr-blueberries', 'pineapple': 'fr-pinering'}

NAV = [('story.html', 'Our Story'), ('products.html', 'Products'), ('serve.html', 'How to Serve'), ('faq.html', 'FAQ')]
A = 'assets/cv/'


def burst(points=14, cls=''):
    return f'<div class="burst {cls}" data-points="{points}"></div>'


def head(title, desc):
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#F6EEDC">
<link rel="icon" href="assets/logo.webp">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Alfa+Slab+One&family=Archivo:wght@400;500;600;700&family=Bangers&family=Fraunces:opsz,wght,SOFT,WONK@9..144,600..900,0..100,0..1&family=Oswald:wght@500;600;700&family=Rye&family=Caveat:wght@600&display=swap" rel="stylesheet">
<link rel="preload" as="image" href="{A}curtain.webp">
<link rel="stylesheet" href="styles.css?v={V}">
<link rel="stylesheet" href="v2.css?v={V}">
<script>document.documentElement.classList.add(sessionStorage.getItem('bv-age')==='yes'?'curtain-in':'first-visit');</script>
</head>
'''


def tag(t, cls=''):
    return f'<span class="xtag {cls}"><i></i>{t}</span>'


def sprigs(h):
    return f'<div class="sprigs"><img src="{A}deco-sprig.webp" alt="" class="sprig sprig--l">{h}<img src="{A}deco-sprig.webp" alt="" class="sprig sprig--r"></div>'


_SID = [0]


def stamp(kind='natural', cls=''):
    """Crisp vector postage stamp (replaces the blurry cropped bitmaps)."""
    _SID[0] += 1; i = _SID[0]
    top, mid, bot = {'natural': ('5.0% ABV', 'ALL NATURAL', 'NO ARTIFICIALS'), 'abv': ('BERRYVALE VALLEY', '5.0%', 'CRAFTED WITH CARE')}[kind]
    midsz = 17 if kind == 'natural' else 30
    sub = '' if kind == 'natural' else '<text x="100" y="122" text-anchor="middle" class="st-s">ABV</text>'
    band = '<rect x="22" y="84" width="156" height="30" class="st-band"/>' if kind == 'natural' else ''
    return f'''<svg class="xstamp {cls}" viewBox="0 0 230 200" aria-hidden="true"><defs>
<path id="stt{i}" d="M40,100 a60,60 0 1,1 120,0"/><path id="stb{i}" d="M34,100 a66,66 0 1,0 132,0"/></defs>
<g class="st-lines"><path d="M150 70 q20 -8 40 0 t40 0"/><path d="M150 84 q20 -8 40 0 t40 0"/><path d="M150 98 q20 -8 40 0 t40 0"/><path d="M150 112 q20 -8 40 0 t40 0"/></g>
<circle cx="100" cy="100" r="86" class="st-ring"/><circle cx="100" cy="100" r="78" class="st-ring st-thin"/><circle cx="100" cy="100" r="50" class="st-ring st-thin"/>
{band}<text class="st-t"><textPath href="#stt{i}" startOffset="50%" text-anchor="middle">{top}</textPath></text>
<text class="st-t"><textPath href="#stb{i}" startOffset="50%" text-anchor="middle" side="left">{bot}</textPath></text>
<text x="100" y="{106 if kind == 'natural' else 108}" text-anchor="middle" class="st-m" style="font-size:{midsz}px">{mid}</text>{sub}
<circle cx="24" cy="100" r="3" class="st-dot"/><circle cx="176" cy="100" r="3" class="st-dot"/></svg>'''


def chrome(active, page):
    act = ' class="active"'
    links = ''.join(f'<a href="{h}"{act if h == active else ""}>{t}</a>' for h, t in NAV)
    mlinks = '<a href="index.html">Home</a>' + ''.join(f'<a href="{h}">{t}</a>' for h, t in NAV) + '<a href="orders.html">My orders</a>'
    return f'''<body data-page="{page}">
<div class="agegate hide" id="agegate" role="dialog" aria-modal="true" aria-labelledby="ag-title">
  <img class="agegate__bg" src="{A}age-bg.webp" alt="">
  <div class="ticket ticket--img">
    <img class="ticket__art" src="{A}age-card.webp" alt="Berryvale — Admit one to the valley">
    <h2 id="ag-title" class="sr">Are you 18 or older?</h2>
    <button class="ticket__hit ticket__hit--yes" data-age="yes" aria-label="Yes, pour me one!"></button>
    <button class="ticket__hit ticket__hit--no" data-age="no" aria-label="Not yet"></button>
  </div>
  <p class="ticket__no" hidden>Come back when you’re 18 — the valley will wait for you. 🍓</p>
</div>
<div class="loader" id="loader" aria-hidden="true"><div class="loader__rays"></div><div class="loader__dots"></div><div class="loader__pop"><img class="loader__fr" src="{A}fr-strawberry.webp" alt="" style="--x:-30vmin;--y:-22vmin;--r:-24deg"><img class="loader__fr" src="{A}fr-melonwedge.webp" alt="" style="--x:30vmin;--y:-20vmin;--r:18deg"><img class="loader__fr" src="{A}fr-blueberries.webp" alt="" style="--x:-33vmin;--y:16vmin;--r:12deg"><img class="loader__fr" src="{A}fr-pinewedge.webp" alt="" style="--x:32vmin;--y:17vmin;--r:-14deg"><img class="loader__fr" src="{A}fr-leaf.webp" alt="" style="--x:-14vmin;--y:30vmin;--r:40deg"><img class="loader__fr" src="{A}fr-strawhalf.webp" alt="" style="--x:16vmin;--y:-31vmin;--r:-30deg"><img class="loader__burst2" src="{A}pssht.webp" alt=""></div></div>
<div class="curtain" aria-hidden="true"><img src="{A}curtain.webp" alt=""></div>
<div class="grain" aria-hidden="true"></div>
<div class="fizzmeter" aria-hidden="true"><div class="fizzmeter__liquid"></div></div>

<header class="nav" id="nav">
  <a href="index.html" class="nav__logo"><img src="assets/logo.webp" alt="Berryvale home"></a>
  <nav class="nav__links" aria-label="Main">{links}</nav>
  <div class="nav__right">
    <a href="products.html#shop" class="nav__shop">Shop</a>
    <button class="btn btn--sm btn--red cartbtn" id="cartbtn" aria-label="Open basket"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M3 9h18l-2 11H5L3 9zm5 0l4-6 4 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>Basket <span class="cartcount" id="cartcount">0</span></button>
    <button class="nav__burger" id="burger" aria-label="Open menu" aria-expanded="false"><span></span><span></span><span></span></button>
  </div>
</header>
<div class="mobilemenu" id="mobilemenu">{mlinks}</div>
<aside class="cart" id="cart" aria-hidden="true">
  <div class="cart__scrim" data-close></div>
  <div class="cart__panel" role="dialog" aria-modal="true" aria-labelledby="cart-title">
    <header class="cart__head"><h3 id="cart-title">Your basket</h3><button class="cart__x" data-close aria-label="Close basket">×</button></header>
    <div class="cart__ship"><span id="shipmsg">Free delivery on orders over $30</span><i><b id="shipbar"></b></i></div>
    <ul class="cart__items" id="cartitems"></ul>
    <div class="cart__empty" id="cartempty"><img src="assets/char-pineapple.webp" alt=""><p>Your basket is empty — the valley is waiting!</p><a class="btn btn--red btn--sm" href="products.html#shop">Shop the range</a></div>
    <footer class="cart__foot" id="cartfoot">
      <div class="crow"><span>Subtotal</span><b id="csub">$0.00</b></div>
      <div class="crow"><span>Delivery</span><b id="cship">$0.00</b></div>
      <div class="crow crow--total"><span>Total</span><b id="ctotal">$0.00</b></div>
      <button class="btn btn--red cart__go" id="checkoutbtn">Checkout <span class="arrow">→</span></button>
      <p class="cart__note">18+ only · ID may be checked on delivery</p>
    </footer>
  </div>
</aside>
<div class="checkout" id="checkout" aria-hidden="true">
  <div class="checkout__scrim" data-close></div>
  <div class="checkout__box" role="dialog" aria-modal="true" aria-labelledby="co-title">
    <button class="cart__x checkout__x" data-close aria-label="Close checkout">×</button>
    <form class="checkout__form" id="coform">
      <span class="kicker" style="color:var(--red)">Step 1 of 1</span>
      <h3 id="co-title" class="display display--md">Checkout</h3>
      <div class="cogrid">
        <label>Full name<input name="name" autocomplete="name" required></label>
        <label>Phone<input name="phone" type="tel" autocomplete="tel" required pattern="[0-9 +]{{9,14}}"></label>
        <label class="full">Email<input name="email" type="email" autocomplete="email" required></label>
        <label class="full">Delivery address<input name="address" autocomplete="street-address" required></label>
        <label>City / State / ZIP<input name="city" autocomplete="address-level2" required></label>
        <label>Delivery time<select name="slot"><option>Anytime</option><option>Morning (8am–12pm)</option><option>Afternoon (1–5pm)</option><option>Evening (6–9pm)</option></select></label>
        <label class="full">Note for the courier<textarea name="note" rows="2"></textarea></label>
      </div>
      <fieldset class="paym"><legend>Payment</legend>
        <label class="payopt"><input type="radio" name="pay" value="Cash on delivery" checked><span><b>Cash on delivery</b><small>Pay the courier when your Berryvale arrives</small></span></label>
        <label class="payopt"><input type="radio" name="pay" value="Bank transfer"><span><b>Bank transfer</b><small>We’ll send transfer details with your order email</small></span></label>
      </fieldset>
      <label class="agecheck"><input type="checkbox" required> I confirm I am 18 or older and will drink responsibly.</label>
      <button class="btn btn--red co-submit" type="submit"><span class="co-label">Place order · <span data-total>$0.00</span></span><span class="co-wait">Sending your order<i></i></span></button>
    </form>
    <div class="bill" id="bill">
      <div class="bill__paper">
        <img src="assets/logo.webp" alt="Berryvale" class="bill__logo">
        <div class="bill__meta"><span id="billno">Order summary</span><span id="billdate"></span></div>
        <ul class="bill__items" id="billitems"></ul>
        <div class="bill__row"><span>Subtotal</span><b id="bsub"></b></div>
        <div class="bill__row"><span>Delivery</span><b id="bship"></b></div>
        <div class="bill__row"><span>Sales tax (incl.)</span><b id="bvat"></b></div>
        <div class="bill__row bill__row--total"><span>Total</span><b id="btotal"></b></div>
        <div class="bill__thanks" id="billthanks">Taste the valley!</div>
      </div>
    </div>
    <div class="done" id="codone" hidden>
      <div class="sfxbox done__burst">{burst(16)}<span class="sfx">CHEERS!</span></div>
      <h3 class="display display--md">Order received!</h3>
      <p id="donemsg"></p>
      <div class="done__btns"><a class="btn btn--red" href="orders.html">Track my orders</a><button class="btn" data-close>Keep shopping</button></div>
    </div>
  </div>
</div>
<main>
'''


def bunting(n=16):
    return '<div class="xbunting" aria-hidden="true"><div class="xbunting__lights">' + '<i></i>' * 14 + '</div><div class="xbunting__flags">' + '<b></b>' * n + '</div></div>'


def awning():
    return '<div class="xawning" aria-hidden="true"></div>'


def nextpage(href, label, kicker='Next up'):
    return f'''<a class="nextpage" href="{href}"><div class="dotsbg"></div><small>{kicker} →</small><div class="display">{label}</div></a>'''


FOOT = f'''</main>
<footer class="footer">
  <img src="{A}foot-orn.webp" alt="" class="footer__orn footer__orn--l"><img src="{A}foot-orn.webp" alt="" class="footer__orn footer__orn--r">
  <div class="footer__inner wrap">
    <img src="assets/logo.webp" alt="Berryvale" class="footer__logo">
    <div class="footer__cols">
      <div><h4>Explore</h4><a href="story.html">Our story</a><a href="products.html">Products &amp; flavours</a><a href="serve.html">How to serve</a><a href="faq.html">FAQ &amp; contact</a><a href="orders.html">My orders</a></div>
      <div><h4>Contact</h4><a href="tel:19008888">Hotline 1900 8888</a><a href="https://www.berryvale.com">www.berryvale.com</a><a href="#">@berryvalecraft</a></div>
      <div><h4>Produced &amp; canned by</h4><p>Berryvale Craft Cocktails<br>Berryvale Farm</p></div>
    </div>
  </div>
  <div class="footer__big" aria-hidden="true"><span>★</span> Taste the Valley <span>★</span></div>
  <div class="footer__legal wrap"><span>© 2026 Berryvale Craft Cocktails</span><span>18+ only · Please drink responsibly · Do not drink and drive</span></div>
</footer>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js"></script>
<script src="sfx.js?v={V}"></script>
<script src="main.js?v={V}"></script>
</body>
</html>
'''


def marquee():
    a = '<span>100% Natural Fruit</span><em>✦</em><span>5.0% Alc. Vol.</span><em>✦</em><span>Naturally Refreshing</span><em>✦</em><span>Small Batch</span><em>✦</em><span>Craft Cocktails</span><em>✦</em>'
    b = ''.join(f'<span>{f["name"]}</span><em>✦</em>' for f in FLAVORS)
    return f'''<div class="marquee marquee--green" aria-hidden="true"><div class="marquee__track">{a*3}</div></div>
<div class="marquee marquee--red marquee--rev" aria-hidden="true"><div class="marquee__track">{b*4}</div></div>'''


def xhero(cls, tagtxt, h1, lead, cta='', left='', right='', rays='peach'):
    return f'''<section class="xhero xhero--{cls}" data-rays="{rays}">
  <div class="xhero__rays"></div><div class="xhero__dots"></div>
  {awning()}{bunting()}
  <div class="xhero__l" aria-hidden="true">{left}</div><div class="xhero__r" aria-hidden="true">{right}</div>
  <div class="xhero__copy">
    {tag(tagtxt)}
    <h1 class="rye">{h1}</h1>
    <p class="xhero__lead">{lead}</p>
    {cta}
  </div>
  <img src="{A}fr-star.webp" alt="" class="twinkle" style="left:32%;top:40%"><img src="{A}fr-star.webp" alt="" class="twinkle" style="right:30%;top:34%;animation-delay:-1.2s">
</section>'''


def find_block():
    return f'''<section class="xfind">
  {awning()}
  <div class="wrap xfind__grid">
    <div class="xfind__copy">
      <h2 class="display display--xl">Available at <span class="red">supermarkets &amp; convenience stores</span> nationwide.</h2>
      <p class="lead">Discover more at <b>www.berryvale.com</b> ✦ Hotline <b>1900 8888</b> ✦ Try it today!</p>
      <form class="newsletter" id="newsletter"><label for="email" class="sr">Email</label>
        <input id="email" type="email" placeholder="your@email.com" required><button class="btn btn--red" type="submit">Join the valley <span class="arrow">→</span></button></form>
      <p class="xnote">✦ Receive fresh news &amp; recipes from the valley!</p>
      <p class="newsletter__ok" hidden>You’re on the list! Fresh news from the orchard, coming soon. 🍓</p>
    </div>
    <div class="xfind__cans"><img src="{A}avail-cans.webp" alt="The four Berryvale cans with fresh fruit"></div>
  </div>
</section>'''


RIT = [
    ('chill', 'Chill it', 'Ice-cold for 30 mins', 'BRRR!', 'Cold is non-negotiable. A Berryvale is at its crispest between 2–4 °C.',
     ['Fridge for at least 2 hours', 'In a hurry? 15 minutes in an ice bucket', 'Never freeze the can']),
    ('crack', 'Crack it', 'Hear the fizz', 'PSSHT!', 'Listen for the fizz — that’s the sound of the valley waking up.',
     ['Open just before serving', 'Hold upright to keep every bubble', 'Smell it first: fruit, then herbs']),
    ('pour', 'Pour it', 'Over fresh ice', 'GLUG!', 'Over plenty of ice, slowly down the side of the glass to keep the sparkle.',
     ['Tall glass, lots of ice', 'Pour at an angle', 'Garnish with mint, basil or fresh fruit']),
    ('cheers', 'Cheers!', 'Share the moment', 'CLINK!', 'Share it. Golden hour is better with company.',
     ['Pair with something salty', 'Sip slowly, it’s an aperitivo', 'Drink responsibly — never drink and drive']),
]


def ritual_player(big=False):
    tabs = ''.join(f'<button class="xplayer__tab{" is-on" if i == 0 else ""}" data-i="{i}"><b>{i+1:02d}</b><span>{t}<small>{s}</small></span><i class="xplayer__bar"></i></button>' for i, (v, t, s, sfx, d, tips) in enumerate(RIT))
    vids = ''.join(f'<video class="xplayer__v{" is-on" if i == 0 else ""}" data-psrc="assets/video/{v}.mp4" muted playsinline preload="none" aria-label="{t}"></video>' for i, (v, t, s, sfx, d, tips) in enumerate(RIT))
    caps = ''.join(f'<div class="xplayer__cap{" is-on" if i == 0 else ""}"><b>{i+1:02d} · {t}</b><span>{d}</span></div>' for i, (v, t, s, sfx, d, tips) in enumerate(RIT))
    sfx = ''.join(f'<span class="xplayer__sfx{" is-on" if i == 0 else ""}">{x[3]}</span>' for i, x in enumerate(RIT))
    tipbox = ''
    if big:
        tipbox = '<div class="xplayer__tips">' + ''.join(f'<ul class="tips{" is-on" if i == 0 else ""}">' + ''.join(f'<li>{x}</li>' for x in tips) + '</ul>' for i, (v, t, s, sfx_, d, tips) in enumerate(RIT)) + '</div>'
    return f'''<div class="xplayer{" xplayer--big" if big else ""}" data-player>
      <div class="xplayer__tabs" role="tablist">{tabs}</div>
      <div class="xplayer__frame"><i class="xplayer__tape"></i>
        <div class="xplayer__screen">{vids}<div class="xplayer__sfxwrap">{sfx}</div></div>
        <div class="xplayer__caps">{caps}</div>
      </div>{tipbox}
    </div>'''


def viewer(f, i):
    k = f['key']
    labels = ''.join(f'<button class="chip{" is-on" if j == 0 else ""}" data-view="{v}">{v.title()}</button>' for j, v in enumerate(['front', 'story', 'back']))
    return f'''<div class="xpd__viewer" data-viewer data-k="{k}">
    <div class="xpd__modes" role="tablist">
      <button class="xpd__mode is-on" data-mode="art"><span>✦</span>Artwork</button>
      <button class="xpd__mode" data-mode="spin"><span>↻</span>360° 3D</button>
      <button class="xpd__mode" data-mode="label"><span>▤</span>Label</button>
    </div>
    <div class="xpd__stage">
      <span class="xpd__no">No. {f['no']}</span>
      <span class="xpd2__badge">{BADGE[k]}</span><button class="xpd2__arr xpd2__arr--l" data-step="-1" aria-label="Previous view">‹</button><button class="xpd2__arr xpd2__arr--r" data-step="1" aria-label="Next view">›</button>
      <div class="xpd__pane xpd__pane--art is-on"><img src="{A}art-{k}.webp" alt="{f['name']} can bursting with {f['l1'].lower()} and garden herbs" loading="{"eager" if i == 0 else "lazy"}"></div>
      <div class="xpd__pane xpd__pane--spin" data-seqspin data-k="{k}">
        <img class="xpd__ring" src="{A}ring2-{k}.webp" alt="">
        <canvas class="seqcan" width="460" height="1020" aria-label="{f['name']} can rotating 360 degrees — drag to turn"></canvas>
        <span class="xpd__hint">↻ drag to spin</span>
      </div>
      <div class="xpd__pane xpd__pane--label">
        <div class="xpd__halo" style="--c:{f['bg']}"></div>
        <img class="xpd__can" src="assets/can-{k}-front.webp" alt="{f['name']} can — front label" data-k="{k}">
        <div class="xpd__views">{labels}</div>
      </div>
    </div>
  </div>'''


# Sample social posts for the layout. Replace names, words and photos with real,
# permission-cleared customer posts before going live (no invented reviews in production).
REVIEWS = [
    (1, 'Hannah R.', 'Portland, OR', 'watermelon', '2 days ago', 'Grabbed a Watermelon Splash at the Saturday market and honestly forgot every other drink exists. Tastes like actual watermelon, not candy. 🍉', 214, 31, '50% 30%'),
    (2, 'Daniel K.', 'Austin, TX', 'strawberry', '5 days ago', 'Strawberry Fizz with a basil leaf on the patio = my new Friday ritual. Light, crisp, not too sweet.', 187, 22, '55% 25%'),
    (3, 'Marco T.', 'Brooklyn, NY', 'blueberry', '1 week ago', 'Blueberry Kiss is the grown-up one. Herbal, a little sharp, super refreshing over ice. Blu on the can is a whole mood. 💙', 162, 18, '60% 22%'),
    (7, 'The Okafor crew', 'Atlanta, GA', 'pineapple', '1 week ago', 'Brought the Taste the Valley 4-Pack to a birthday — everyone picked a different flavour and then fought over the last Pineapple Paradise. 😂', 341, 57, '50% 30%'),
    (5, 'Claire M.', 'Denver, CO', 'strawberry', '2 weeks ago', 'Real fruit, 5%, zero weird aftertaste. Strawberry Fizz is going in my picnic bag all summer. 🍓', 128, 14, '45% 30%'),
    (6, 'Sam & friends', 'Asheville, NC', 'watermelon', '2 weeks ago', 'Picnic essentials: blanket, baguette, a 12-pack of Berryvale. The cans are almost too pretty to open.', 276, 40, '50% 60%'),
    (9, 'Lena & Josh', 'San Diego, CA', 'pineapple', '3 weeks ago', 'She’s team Strawberry, I’m team Pineapple. The bittersweet amaro finish is so good. Already ordered the crate.', 198, 26, '45% 30%'),
    (8, 'Ryan P.', 'Chicago, IL', 'watermelon', '3 weeks ago', 'Took a can to a backyard dinner — three people asked where to buy it before dessert. 🍉✨', 153, 19, '50% 22%'),
    (10, 'Ava & Ben', 'Nashville, TN', 'blueberry', '1 month ago', 'Golden hour, garden table, Strawberry Fizz and Blueberry Kiss side by side. This is what the label promised. 🌿', 221, 28, '50% 55%'),
]


POST = {'strawberry': ['pos-straw-berry', 'pos-straw-good', 'soc-straw-box', 'pos-straw-world', 'pos-ed-straw'],
        'watermelon': ['pos-melon-summer', 'soc-melon-box', 'pos-melon-splash', 'pos-ed-melon'],
        'blueberry': ['pos-blue-magic', 'soc-blue-box', 'pos-blue-dream', 'pos-ed-blue'],
        'pineapple': ['pos-pine-find', 'soc-pine-box', 'pos-pine-paradise', 'pos-ed-pine']}


def reviews():
    cards = ''
    used = {k: 0 for k in POST}
    for img, name, city, k, when, txt, likes, comm, pos in REVIEWS:
        f = F[k]
        post = POST[k][used[k] % len(POST[k])]; used[k] += 1
        cards += f'''<article class="xrev" style="--c:{f['c']}">
  <header class="xrev__head"><span class="xrev__av xrev__av--char" style="background-image:url(assets/char-{k}.webp)"></span>
    <div><b>{name}</b><small>{when} · {city} · 🌐</small></div><span class="xrev__dots">•••</span></header>
  <p class="xrev__stars" aria-label="5 out of 5"><span>★★★★★</span> recommends <b>{f['name']}</b></p>
  <p class="xrev__txt">{txt}</p>
  <figure class="xrev__img"><img src="assets/soc/{post}.webp" alt="{f['name']} campaign poster" loading="lazy"><span class="xrev__tag"><img src="{A}{ICON[k]}.webp" alt="">{f['name']}</span></figure>
  <footer class="xrev__foot"><span class="xrev__react"><i>👍</i><i>❤️</i><i>😋</i> {likes}</span><span>{comm} comments</span></footer>
  <div class="xrev__acts"><span>👍 Like</span><span>💬 Comment</span><span>↗ Share</span></div>
</article>'''
    return f'''<section class="xreviews" id="reviews">
  <div class="wrap">
    <div class="xhead center">{tag('#TasteTheValley')}
      {sprigs('<h2 class="display display--xl reveal">Straight from<br><span class="red">the valley crowd.</span></h2>')}
      <p class="lead">Picnics, patios and backyard parties — here’s how Berryvale fans are sipping. Share yours with <b>#TasteTheValley</b> and tag <b>@berryvalecraft</b>.</p></div>
    <div class="xreviews__feat"><img src="assets/soc/ph-variety-life.webp" alt="The Berryvale 4-pack carrier on a market table" loading="lazy">
      <div><span class="kicker">Rated by the valley</span><b class="xreviews__score">★★★★★</b><p>“Real fruit, real herbs, really good.”</p><a href="products.html#shop" class="btn btn--red btn--sm">Try the 4-Pack <span class="arrow">→</span></a></div></div>
    <div class="xreviews__rail" data-rail><div class="xreviews__track">{cards}{cards.replace('<article class="xrev"', '<article aria-hidden="true" class="xrev"')}</div></div>
    <p class="xreviews__hint">← Swipe or hover to pause →</p>
  </div>
</section>'''


# =========================== HOME ===========================
def page_home():
    cards = ''.join(f'''<a class="xlcard" href="products.html#p-{f['key']}" data-theme="{f['key']}"><img src="{A}lc-{f['key']}.webp" alt="{f['name']} — {f['style']}"></a>''' for f in FLAVORS)
    inside = ''
    for i, f in enumerate(FLAVORS):
        rows = ''.join(f'<li><img src="{A}{ic}.webp" alt=""><div><b>{t}</b><span>{s}</span></div></li>' for ic, t, s in f['inside'])
        inside += f'<div class="boom__panel{" is-on" if i == 0 else ""}" data-i="{i}"><ul class="boom__list">{rows}</ul></div>'
    steps = ''.join(f'<b class="{"is-on" if i == 0 else ""}"><img src="{A}{ICON[f["key"]]}.webp" alt="">{f["l1"]}</b>' for i, f in enumerate(FLAVORS))
    return head('Berryvale — Premium Craft Cocktail · A Little Sip of Happiness', 'Berryvale premium craft cocktails. 100% natural fruit, 5% alc. vol., naturally refreshing.') + chrome('', 'home') + f'''
<section class="reel" id="hero">
  <div class="reel__bg" aria-hidden="true"><div class="xhero__rays"></div><div class="xhero__dots"></div></div>
  {awning()}{bunting()}
  <div class="reel__pin">
    <div class="reel__media">
      <div class="drop3d" data-drop role="img" aria-label="Four Berryvale cans drop onto the market stall counter">
        <div class="drop3d__glow"></div>
        <div class="drop3d__counter"><span></span></div>
        <canvas class="bv3d" data-can3d aria-hidden="true"></canvas>
        <img class="dfruit dfruit--0" src="{A}fr-strawberry.webp" alt=""><img class="dfruit dfruit--1" src="{A}fr-strawhalf.webp" alt=""><img class="dfruit dfruit--2" src="{A}fr-melonwedge.webp" alt=""><img class="dfruit dfruit--3" src="{A}fr-blueberries.webp" alt=""><img class="dfruit dfruit--4" src="{A}fr-pinewedge.webp" alt=""><img class="dfruit dfruit--5" src="{A}fr-leaf.webp" alt=""><img class="dfruit dfruit--6" src="{A}fr-pinering.webp" alt=""><img class="dfruit dfruit--7" src="{A}fr-melon.webp" alt=""><img class="dfruit dfruit--8" src="{A}fr-leaves.webp" alt=""><img class="dfruit dfruit--9" src="{A}fr-strawberry.webp" alt=""><div class="dcan dcan--0" data-k="pineapple"><span class="dcan__sh"></span><div class="dcan__body"><img class="dcan__img" src="assets/can-pineapple-front.webp" alt=""><span class="dcan__gloss" style="-webkit-mask-image:url(assets/can-pineapple-front.webp);mask-image:url(assets/can-pineapple-front.webp)"></span></div></div><div class="dcan dcan--1" data-k="strawberry"><span class="dcan__sh"></span><div class="dcan__body"><img class="dcan__img" src="assets/can-strawberry-front.webp" alt=""><span class="dcan__gloss" style="-webkit-mask-image:url(assets/can-strawberry-front.webp);mask-image:url(assets/can-strawberry-front.webp)"></span></div></div><div class="dcan dcan--2" data-k="blueberry"><span class="dcan__sh"></span><div class="dcan__body"><img class="dcan__img" src="assets/can-blueberry-front.webp" alt=""><span class="dcan__gloss" style="-webkit-mask-image:url(assets/can-blueberry-front.webp);mask-image:url(assets/can-blueberry-front.webp)"></span></div></div><div class="dcan dcan--3" data-k="watermelon"><span class="dcan__sh"></span><div class="dcan__body"><img class="dcan__img" src="assets/can-watermelon-front.webp" alt=""><span class="dcan__gloss" style="-webkit-mask-image:url(assets/can-watermelon-front.webp);mask-image:url(assets/can-watermelon-front.webp)"></span></div></div>
      </div>
      <div class="sfxbox reel__sfx reel__sfx--a">{burst(14)}<span class="sfx">THUD!</span></div>
      <div class="sfxbox reel__sfx reel__sfx--b">{burst(12)}<span class="sfx">FIZZ!</span></div>
    </div>
    <div class="reel__head">
      {tag('Premium craft cocktail · 330 ml')}
      <h1 class="sr">A little sip of happiness — Berryvale premium craft cocktails</h1>
      <img class="reel__title" src="{A}title-happy.webp" alt="">
      <img class="reel__ribbon" src="{A}ribbon.webp" alt="Fresh flavours. Playful moments.">
      <p class="reel__lead">Four sparkling countryside aperitivos made with sun-ripened fruit and fresh garden herbs. Crack one open, golden hour starts now.</p>
      <div class="reel__ctas"><a href="products.html" class="btn btn--red btn--lg">Meet the flavours <span class="arrow">→</span></a><a href="products.html#shop" class="btn btn--lg">Shop the range</a></div>
      <ul class="reel__facts"><li class="reel__st"><b>5%</b><span>alc. / vol.</span></li><li class="reel__st"><b>100%</b><span>real fruit</span></li><li class="reel__st"><b>0</b><span>artificial</span></li></ul>
    </div>
  </div>
</section>
{marquee()}

<section class="xlineup">
  <div class="wrap">
    <div class="xhead center">{tag('The line-up')}
      {sprigs('<h2 class="display display--xl reveal">Pick your <span class="red">flavour.</span></h2>')}
      <p class="lead">Four cans, four characters, four little stories from the valley. Tap one to see it up close.</p></div>
    <div class="xlineup__grid">{cards}</div>
  </div>
  <img src="{A}deco-flower.webp" class="xdeco" style="left:3%;top:18%;width:70px" alt=""><img src="{A}deco-berries.webp" class="xdeco" style="right:3%;top:12%;width:120px" alt="">
</section>

<section class="boom" id="boom">
  <div class="boom__pin">
    <canvas class="boom__cv" aria-label="Berryvale cans bursting with fresh fruit"></canvas>
    <div class="boomfx boomfx--back" aria-hidden="true"></div>
    <canvas class="bvboom3d" data-boom3d aria-hidden="true"></canvas>
    <div class="boomfx boomfx--front" aria-hidden="true"></div>
    <div class="boom__copy">
      {tag('Inside every can')}
      <h2 class="display display--xxl boom__word">Real <span class="red">fruit.</span></h2>
      <p class="boom__lead">Sun-ripened strawberries, basil &amp; mint.</p>
      <div class="boom__panels">{inside}</div>
      {stamp('natural', 'boom__stamp')}
    </div>
    <div class="boom__steps">{steps}</div>
    <div class="sfxbox boom__sfx">{burst(14)}<span class="sfx">BOOM!</span></div>
  </div>
</section>

<section class="xfarm">
  <div class="xfarm__art">
    <img src="{A}farm.webp" alt="Berryvale farm: market stalls, orchards and the farmhouse at golden hour" class="xfarm__img">
    <button class="hotspot" style="left:56%;top:47.5%" data-tip="Rosie’s fruit stall — strawberries picked at sunrise, sold by noon."><span>+</span></button>
    <button class="hotspot" style="left:79.3%;top:62.2%" data-tip="The berry rows — blueberries, raspberries and wild strawberries."><span>+</span></button>
    <button class="hotspot" style="left:24%;top:42%" data-tip="The old herb stall — basil, mint and rosemary, crushed fresh."><span>+</span></button>
    <a class="xfarm__link" href="story.html#book" aria-label="Read our story — open the storybook"></a>
    <div class="xfarm__card">
      <span class="kicker">The Berryvale story</span>
      <h2>Born on the edge of an orchard.</h2>
      <p>Great cocktails shouldn’t wait for a rooftop bar or a Friday night. Berryvale began at a wooden table on the edge of our orchard — armed with crushed garden herbs, sun-warmed fruit and a stubborn refusal to use anything artificial.</p>
      <ul><li>🍓 100% real fruit</li><li>▦ Small batch</li><li>✿ Zero artificial</li></ul>
      <a href="story.html#book" class="btn btn--red btn--sm">Open the storybook <span class="arrow">→</span></a>
      {stamp('natural', 'xfarm__stamp')}
    </div>
  </div>
</section>

<section class="xstats"><div class="xstats__track"><img src="{A}statsband.webp" alt="100% natural fruit · 5% alc. vol. · 0 artificial anything · 330 ml of golden hour · 4 characters to collect"><img class="xstats__dup" src="{A}statsband.webp" alt="" aria-hidden="true"></div></section>

<section class="xritual">
  <div class="wrap">
    <div class="xhead center">{tag('The golden-hour ritual')}
      {sprigs('<h2 class="display display--xl reveal">Chill. Crack. Pour.<br><span class="red">Cheers.</span></h2>')}
      <p class="lead">Four simple rituals to unlock the flavour of the valley. Press play — or pick a step.</p></div>
    {ritual_player(False)}
    <div class="xritual__foot"><span class="xlabel">Best served chilled<br>with fresh herbs 🌿</span><a href="serve.html" class="btn btn--red">Signature serves <span class="arrow">→</span></a>{stamp('abv', 'xritual__stamp')}</div>
  </div>
</section>
{reviews()}
{find_block()}
''' + FOOT


# =========================== STORY ===========================
def page_story():
    CH = {1: 'I · The origin', 2: 'I · The origin', 3: 'I · The origin', 4: 'I · The origin', 5: 'I · The origin',
          6: 'II · Farm to can', 7: 'II · Farm to can', 8: 'II · Farm to can', 9: 'II · Farm to can', 10: 'III · Three rules'}
    def pg(inner, n, cls=''):
        tone = 'c1' if n <= 5 else 'c2' if n <= 9 else 'c3'
        side = 'l' if n % 2 == 0 else 'r'
        return (f'<div class="bpage bpage--{tone} bpage--{side} {cls}"><span class="bpage__corner bpage__corner--tl"></span><span class="bpage__corner bpage__corner--tr"></span>'
                f'<span class="bpage__corner bpage__corner--bl"></span><span class="bpage__corner bpage__corner--br"></span>'
                
                f'<div class="bpage__in">{inner}</div><span class="bpage__n">{n}</span></div>')
    def step(i, t):
        return f'<figure class="bstep"><img src="{A}step-{i}.webp" alt="{t}"></figure>'
    cover = f'''<div class="bcover"><div class="bcover__frame">
      <img src="assets/logo.webp" alt="Berryvale" class="bcover__logo">
      <span class="bcover__kick">The Berryvale</span>
      <h3 class="bcover__title">Storybook</h3>
      <span class="bcover__sub">Wild at heart · Crafted by hand</span>
      <div class="bcover__chars"><img src="assets/char-strawberry.webp" alt=""><img src="assets/char-watermelon.webp" alt=""><img src="assets/char-blueberry.webp" alt=""><img src="assets/char-pineapple.webp" alt=""></div>
      <span class="bcover__open">Tap to open ↻</span></div></div>'''
    back = f'''<div class="bcover bcover--back"><div class="bcover__frame"><img src="assets/logo.webp" alt="" class="bcover__logo"><span class="bcover__sub">Taste the valley ✦ 18+ · Drink responsibly</span>{stamp('abv', 'bcover__stamp')}</div></div>'''
    BB = [('Born at the edge of an orchard', 'Our story'), ('Five honest steps from field to fizz', 'Farm to can'), ('Real fruit. Real herbs. Real good times.', 'Mission & vision'),
          ('If Berryvale walked into a party', 'Personality'), ('Three lines we live by', 'Taglines'), ('Four friends, four flavours', 'The crew'),
          ('Rosie & Mel', 'Characters'), ('Blu & Pina', 'Characters'), ('Strawberry Fizz', 'Flavour No. 01'), ('Watermelon Splash', 'Flavour No. 02'),
          ('Blueberry Kiss', 'Flavour No. 03'), ('Pineapple Paradise', 'Flavour No. 04'), ('Every can is a tiny storybook', 'Packaging'),
          ('Chill. Crack. Pour. Cheers.', 'The serve'), ('Come say hello at the valley', 'Taste the valley')]
    def bb(n, side, alt):
        return (f'<div class="bpage bpage--img bpage--{"l" if side == "l" else "r"}"><img src="assets/book/s{n:02d}-{side}.webp" alt="{alt}" decoding="async" draggable="false">'
                f'<span class="bpage__gut"></span></div>')
    P = [cover]
    for n, (t, k) in enumerate(BB, 1):
        P += [bb(n, 'l', f'{k}: {t} (left page)'), bb(n, 'r', f'{k}: {t} (right page)')]
    P += [back]
    leaves = ''
    for j in range(0, len(P), 2):
        leaves += f'<div class="bleaf" data-i="{j // 2}"><div class="bface bface--front">{P[j]}</div><div class="bface bface--back">{P[j + 1]}</div></div>'
    return head('Our Story — Berryvale', 'How Berryvale began at a wooden table on the edge of an orchard.') + chrome('story.html', 'story') + f'''
<section class="xshero">
  {awning()}
  <div class="xshero__art">
    <img src="{A}story-hero-clean.webp" alt="" class="xshero__img">
    <div class="xshero__copy">
      <span class="xshero__tag">Premium craft cocktails</span>
      <h1 class="xshero__h"><span class="l1">Wild at heart.</span><span class="l2">Crafted by hand.</span></h1>
      <p class="xshero__p">Somewhere between the orchard and the market stall, four little cocktails were born.</p>
      <a href="#book" class="xshero__open" data-openbook><span>📖</span> Open the storybook <i>→</i></a>
    </div>
  </div>
</section>

<div class="xbook" id="book" role="dialog" aria-modal="true" aria-label="The Berryvale storybook" aria-hidden="true">
  <div class="xbook__stage">
    <div class="xbook__lights" aria-hidden="true"></div>
    <header class="xbook__top"><span class="xbook__kick">✦ The Berryvale Storybook ✦</span><button class="xbook__close" data-bclose aria-label="Close the storybook">✕ Close</button></header>
    <div class="book" data-book data-n="{len(P) // 2}">
      <div class="book__body">{leaves}</div>
    </div>
    <div class="book__ctrl">
      <button class="book__btn" data-bprev aria-label="Previous page">← Back</button>
      <span class="book__count" data-bcount>Cover</span>
      <button class="book__btn book__btn--go" data-bnext aria-label="Next page">Open the book →</button>
    </div>
  </div>
  <div class="bdrop" aria-hidden="true"><img src="{A}curtain.webp" alt=""></div>
</div>

<section class="xvalues">
  <div class="wrap xvalues__grid">
    <div><b>100%</b><span>natural fruit</span></div>
    <div><b>5.0%</b><span>alc. / vol.</span></div>
    <div><b>0</b><span>artificial anything</span></div>
    <div><b>4</b><span>friends to meet</span></div>
  </div>
</section>
{nextpage('products.html', 'Meet the flavours')}
''' + FOOT


def page_flavours():
    """Flavours now live on the Products page — keep old links working."""
    return '''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Flavours — Berryvale</title>
<meta http-equiv="refresh" content="0; url=products.html"><link rel="canonical" href="products.html">
<script>location.replace('products.html' + (location.hash ? '#p-' + location.hash.slice(1).replace(/^p-/, '') : ''));</script></head>
<body><a href="products.html">Our flavours are on the Products page →</a></body></html>'''


# =========================== PRODUCTS ===========================
def qty(mx=48):
    return f'<div class="qty" data-qty><button type="button" aria-label="Less">−</button><input type="number" min="1" max="{mx}" value="1" aria-label="Quantity"><button type="button" aria-label="More">+</button></div>'


def page_products():
    rows = ''
    for i, f in enumerate(FLAVORS):
        k = f['key']
        notes = ''.join(f'<span class="note{" note--hot" if j == 2 else ""}">{n}</span>' for j, n in enumerate(f['notes']))
        others = ''.join(f'<a href="#p-{o["key"]}" class="xalso__card" style="--c:{o["c"]}"><img src="assets/can-{o["key"]}-front.webp" alt=""><img class="xalso__fruit" src="{A}{ICON[o["key"]]}.webp" alt=""><span><b>{o["name"]}</b><em>$4.99</em></span><i>→</i></a>' for o in FLAVORS if o['key'] != k)
        why = ''.join(f'<li>{ic}<b>{t}</b></li>' for ic, t in [
            (f'<img src="{A}{ICON[k]}.webp" alt="">', f'Real {f["l1"].lower()} taste'),
            (f'<img src="{A}fr-leaf.webp" alt="">', HERB[k]),
            ('<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="13" cy="27" r="7"/><circle cx="26" cy="14" r="5"/><circle cx="29" cy="30" r="3.5"/><circle cx="15" cy="9" r="2.5"/></svg>', 'Lightly sparkling'),
            ('<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 6h10l-1 10a4 4 0 0 1-8 0zM13 20v12M9 33h8M22 6h10l-1 10a4 4 0 0 1-8 0zM27 20v12M23 33h8"/></svg>', 'Made for sharing')])
        thumbs = (f'<button class="xthumb is-on" data-go="art"><img src="{A}art-{k}.webp" alt="Artwork"></button>'
                  f'<button class="xthumb" data-go="spin"><img src="assets/can-{k}-front.webp" alt="360°"><span>360°</span></button>'
                  f'<button class="xthumb" data-go="label" data-v="front"><img src="assets/can-{k}-front.webp" alt="Front label"><span>Front</span></button>'
                  f'<button class="xthumb" data-go="label" data-v="story"><img src="assets/can-{k}-story.webp" alt="Story label"><span>Story</span></button>'
                  f'<button class="xthumb" data-go="label" data-v="back"><img src="assets/can-{k}-back.webp" alt="Back label"><span>Back</span></button>')
        rows += f"""<article class="xpd xpd2{" xpd--rev" if i % 2 else ""}" id="p-{k}" data-theme="{k}" style="--c:{f['c']};--bgc:{f['bg']}">
  <div class="xpd2__left">
    {viewer(f, i)}
    <div class="xthumbs">{thumbs}</div>
    <div class="xwhy"><img class="xwhy__char" src="assets/char-{k}.webp" alt="{f['char']}"><div class="xwhy__box"><h3>Why you’ll <span>love it</span></h3><ul>{why}</ul></div></div>
  </div>
  <div class="xpd2__right">
  <div class="xpd__info">
    <img class="xpd2__deco" src="{A}{ICON[k]}.webp" alt="">
    <span class="tapelabel">Flavour No. {f['no']} · {f['style']}</span>
    <h2 class="ftitle">{f['l1']} <span>{f['l2']}</span></h2>
    <p class="xpd__desc">{f['desc']}</p>
    <div class="xpd__char"><img src="assets/char-{k}.webp" alt="{f['char']}"><div><b>{f['char']} · <i>{f['role']}</i></b><q>{f['quote']}</q></div><span class="xpd2__stars" aria-label="Rated 5 out of 5">★★★★★<small>Fan favourite</small></span></div>
    <div class="notes">{notes}</div>
    <div class="xspecs"><div><b>330</b><span>ml</span></div><div><b>5.0%</b><span>alc./vol.</span></div><div><b><img src="{A}{ICON[k]}.webp" alt=""></b><span>real fruit</span></div><div><b>0</b><span>artificial</span></div></div>
    <dl class="xpd__meta xpd2__meta"><div><dt><i>🍴</i>Tastes like</dt><dd>{f['tastes']}</dd></div><div><dt><i>🧺</i>Pair with</dt><dd>{f['pair']}</dd></div><div><dt><i>🥂</i>Serve in</dt><dd>{f['glass']}</dd></div></dl>
    <p class="ingr"><b>Ingredients:</b> {f['ingr']}</p>
    <div class="xpd__buy">
      <span class="price">$4.99 <small>/ can</small></span>
      {qty()}
      <button class="btn btn--red addcart" data-id="{k}" data-name="{f['name']}" data-price="4.99" data-img="assets/can-{k}-front.webp">Add to basket +</button>
      <button class="xheart" type="button" aria-pressed="false" aria-label="Save {f['name']} to favourites">♥</button>
    </div>
  </div>
  <div class="xalso"><h3 class="xalso__h">You may also <span>like</span></h3><div class="xalso__row">{others}</div></div>
  </div>
</article>"""
    jump = ''.join(f'<a href="#p-{f["key"]}" style="--c:{f["c"]}"><img src="{A}{ICON[f["key"]]}.webp" alt="">{f["name"]}</a>' for f in FLAVORS)
    cmp_rows = ''
    for f in FLAVORS:
        bars = ''.join(f'<td data-l="{n}"><i class="bar" style="--v:{v};--c:{f["c"]}"></i></td>' for n, v in f['stats'].items())
        cmp_rows += f'<tr><th><img src="assets/can-{f["key"]}-front.webp" alt=""><span><b style="color:{f["c"]}">{f["name"]}</b><small>{f["style"]}</small></span></th>{bars}<td data-l="Pair with">{f["pair"]}</td><td><a href="#p-{f["key"]}" class="xlink">See it →</a></td></tr>'
    qimg = ['quiz-1', 'quiz-2', 'quiz-3', 'quiz-4']
    qs = [
        ('Your perfect afternoon?', [('strawberry', 'Market stroll', 'Browsing stalls, tasting everything'), ('watermelon', 'Picnic in the park', 'Blanket, friends, no plans'),
                                    ('blueberry', 'Quiet café', 'A good book and a corner table'), ('pineapple', 'Bike ride', 'Somewhere you’ve never been')]),
        ('Pick a snack.', [('strawberry', 'Burrata &amp; crisps', 'Creamy meets crunchy'), ('watermelon', 'Feta salad', 'Fresh, salty, summery'),
                           ('blueberry', 'Dark chocolate', 'A little bittersweet'), ('pineapple', 'Spicy tacos', 'Bring the heat')]),
        ('Your vibe?', [('strawberry', 'Sweet &amp; bubbly', 'Life of the party'), ('watermelon', 'Fresh &amp; easy-going', 'Everyone’s favourite'),
                        ('blueberry', 'Sharp &amp; balanced', 'Quietly clever'), ('pineapple', 'Bold &amp; adventurous', 'First to say yes')]),
    ]
    qsteps = ''
    for i, (q, opts) in enumerate(qs):
        o = ''.join(f'<button class="qopt" data-v="{k}"><img src="{A}{qimg[j] if i == 0 else ICON[k]}.webp" alt="" class="{"" if i == 0 else "qopt__ico"}"><span class="qopt__t"><b>{t}</b><small>{s}</small></span></button>' for j, (k, t, s) in enumerate(opts))
        dots = ''.join(f'<i class="{"on" if d <= i else ""}"></i>' for d in range(3))
        qsteps += f'<div class="quiz__step{" on" if i == 0 else ""}"><div class="quiz__count">Question {i+1} / 3 <span class="qdots">{dots}</span></div><h3 class="quiz__q">{q}</h3><div class="quiz__opts">{o}</div></div>'
    left = ''
    right = ('<div class="pfan">' + ''.join(
        f'<a href="#p-{f["key"]}" class="pfan__card pfan__card--{i}" style="--c:{f["c"]}"><img src="{A}lc-{f["key"]}.webp" alt="{f["name"]}"><span class="pfan__price">$4.99</span></a>'
        for i, f in enumerate(FLAVORS)) + '</div>')
    return head('Products & Flavours — Berryvale', 'The Berryvale range: four 330ml craft cocktail cans, 5% alc. vol. Artwork, 360° view and full label for every flavour.') + chrome('products.html', 'products') + f'''
{xhero('products', 'Products &amp; flavours', 'The<br><span class="red">range.</span>', 'Four slim 330 ml cans of sparkling countryside aperitivo. 5% alc. vol., 100% natural fruit, zero artificial anything.',
       '<div class="xhero__facts"><span>330 ml</span><span>5.0% alc./vol.</span><span>100% natural fruit</span><span>0 artificial</span></div><div class="xhero__ctas"><a href="#shop" class="btn btn--red btn--lg">Shop the 4-pack · $17.99 <span class="arrow">→</span></a><a href="#p-strawberry" class="btn btn--lg">Explore flavours</a></div>', left, right, 'peach')}
<nav class="xjump" aria-label="Jump to a flavour"><div class="xjump__in">{jump}<a href="#shop" class="xjump__packs">Packs &amp; crates</a></div></nav>

<section class="xrange"><div class="wrap">
  <p class="xrange__hint">For every can: <b>✦ Artwork</b> · <b>↻ 360° 3D</b> (drag to spin) · <b>▤ Label</b> (front, story &amp; back)</p>
  {rows}
</div></section>

<section class="xcompare">
  <div class="wrap">
    <div class="xhead center">{tag('Side by side')}
      {sprigs('<h2 class="display display--xl reveal">Find your <span class="red">favourite.</span></h2>')}
      <p class="lead">Same 330 ml, same 5% — four very different moods. Here’s how they stack up.</p></div>
    <div class="xcompare__wrap"><table class="xcompare__t">
      <thead><tr><th>Flavour</th><th>Sweet</th><th>Fizz</th><th>Herbal</th><th>Zest</th><th>Pair with</th><th></th></tr></thead>
      <tbody>{cmp_rows}</tbody></table></div>
  </div>
</section>

<section class="xquiz">
  <div class="wrap">
    <div class="xhead center">{tag('60-second quiz')}
      {sprigs('<h2 class="display display--xl reveal">Still can’t <span class="red">choose?</span></h2>')}
      <p class="lead">Three quick questions and we’ll match you with your Berryvale.</p></div>
    <div class="quiz__box xquiz__box">
      <i class="xquiz__tape"></i>
      {qsteps}
      <div class="quiz__result" id="qresult">
        <img src="assets/can-strawberry-front.webp" alt="" id="qimg">
        <div><div class="quiz__count">You are…</div><h3 class="ftitle" id="qname" style="--c:var(--red)">Strawberry Fizz</h3>
          <p id="qdesc"></p><a href="#p-strawberry" class="btn btn--red" id="qlink">See my can <span class="arrow">→</span></a><button class="quiz__again" id="qagain">Try again</button></div>
      </div>
    </div>
  </div>
</section>

<section class="xfilm" id="films">
  <div class="wrap">
    <div class="xhead center">{tag('Shot on the farm')}
      {sprigs('<h2 class="display display--xl cream reveal">Pour one with us.</h2>')}
      <p class="xfilm__sub">Four short films, one for each character. Pick a flavour and roll the tape.</p></div>
    <div class="xfilm__grid">
      <div class="xfilm__screen">
        <video class="xfilm__v" muted playsinline preload="none" poster="assets/film/strawberry.jpg" aria-label="Berryvale product film" data-film></video>
        <span class="xfilm__rec"><i></i> Now pouring</span>
        <span class="xfilm__now" data-film-name>Strawberry Fizz</span>
        <div class="xfilm__bar"><i data-film-bar></i></div>
      </div>
      <ul class="xfilm__tabs" role="tablist">
        {''.join(f"""<li><button class="xfilm__tab{' is-on' if i == 0 else ''}" role="tab" aria-selected="{'true' if i == 0 else 'false'}" data-film-k="{k}" data-name="{n}">
          <img src="assets/soc/ph-{k}.webp" alt="{n} can with fresh {fr}" loading="lazy">
          <span class="xfilm__t"><b>{n}</b><small>{line}</small></span><span class="xfilm__p"><i></i></span></button></li>""" for i, (k, n, fr, line) in enumerate([
            ('strawberry', 'Strawberry Fizz', 'strawberries', 'Wild berry apéritif, poured over crystal.'),
            ('watermelon', 'Watermelon Splash', 'watermelon', 'Sliced on the farm, served over ice.'),
            ('blueberry', 'Blueberry Kiss', 'blueberries', 'Blueberries drop in. Bubbles rise.'),
            ('pineapple', 'Pineapple Paradise', 'pineapple', 'A fresh cut, a touch of Amaro.')]))}
      </ul>
    </div>
  </div>
</section>
<section class="xshop" id="shop">
  <img src="{A}orn-cream.webp" alt="" class="xcrew__orn xcrew__orn--l"><img src="{A}orn-cream.webp" alt="" class="xcrew__orn xcrew__orn--r">
  <div class="wrap">
    <div class="xhead center">{tag('The market stall')}
      {sprigs('<h2 class="display display--xl cream reveal">Grab a pack.</h2>')}</div>
    <div class="xshop__grid">
      <article class="product xpack">
        <span class="xpack__badge">Try one</span>
        <div class="xpack__img"><img src="assets/soc/ph-strawberry.webp" alt="A can of Strawberry Fizz with fresh strawberries" data-single-img></div>
        <h3>The Single</h3><p>One 330 ml can, any flavour. For the curious.</p>
        <select class="product__sel" aria-label="Choose flavour">{''.join(f'<option value="{f["key"]}">{f["name"]}</option>' for f in FLAVORS)}</select>
        <div class="product__buy"><span class="price">$4.99</span>{qty()}<button class="btn btn--red btn--sm addcart" data-single data-price="4.99">Add +</button></div>
      </article>
      <article class="product xpack xpack--hero">
        <span class="xpack__ribbon">Best seller</span>
        <div class="xpack__img"><img src="assets/soc/pk4-variety.webp" alt="Berryvale 4-pack carry box"></div>
        <h3>The 4-Pack</h3><p>Four cans in a kraft carry box — mix all four or pick your favourite.</p>
        <div class="xpack__pick" role="group" aria-label="Choose a 4-pack"><button type="button" class="xpack__opt is-on" data-k="variety" data-img="assets/soc/pk4-variety.webp">Mix</button>{''.join(f'<button type="button" class="xpack__opt" data-k="{f["key"]}" data-img="assets/soc/pk4-{f["key"]}.webp" aria-label="{f["name"]}"><img src="{A}{ICON[f["key"]]}.webp" alt=""></button>' for f in FLAVORS)}</div>
        <div class="product__buy"><span class="price">$17.99 <s>$19.96</s></span>{qty(24)}<button class="btn btn--red btn--sm addcart" data-id="pack4" data-name="4-Pack · Mix" data-price="17.99" data-img="assets/soc/pk4-variety.webp">Add +</button></div>
      </article>
      <article class="product xpack">
        <span class="xpack__badge">Party mode</span>
        <div class="xpack__img"><img src="assets/cv/box-12.webp" alt="Berryvale 12-can market crate"></div>
        <h3>Market Crate · 12</h3><p>Twelve cans — mix all four or stock up on one. For picnics and long tables.</p>
        <div class="xpack__pick" role="group" aria-label="Choose a crate"><button type="button" class="xpack__opt is-on" data-k="variety" data-img="assets/cv/box-12.webp">Mix</button>{''.join(f'<button type="button" class="xpack__opt" data-k="{f["key"]}" data-img="assets/soc/pk12-{f["key"]}.webp" aria-label="{f["name"]}"><img src="{A}{ICON[f["key"]]}.webp" alt=""></button>' for f in FLAVORS)}</div>
        <span class="xpack__save">Save 17%</span>
        <div class="product__buy"><span class="price">$49.99 <s>$59.88</s></span>{qty(10)}<button class="btn btn--red btn--sm addcart" data-id="pack12" data-name="Market Crate 12 · Mix" data-price="49.99" data-img="assets/cv/box-12.webp">Add +</button></div>
      </article>
      <article class="product xpack">
        <span class="xpack__badge">Best value</span>
        <div class="xpack__img"><img src="assets/cv/box-24.webp" alt="Berryvale 24-can carton"></div>
        <h3>The 24 Carton</h3><p>Twenty-four cans — the full mix or one flavour all season.</p>
        <div class="xpack__pick" role="group" aria-label="Choose a carton"><button type="button" class="xpack__opt is-on" data-k="variety" data-img="assets/cv/box-24.webp">Mix</button>{''.join(f'<button type="button" class="xpack__opt" data-k="{f["key"]}" data-img="assets/soc/pk24-{f["key"]}.webp" aria-label="{f["name"]}"><img src="{A}{ICON[f["key"]]}.webp" alt=""></button>' for f in FLAVORS)}</div>
        <span class="xpack__save">Save 21%</span>
        <div class="product__buy"><span class="price">$94.99 <s>$119.76</s></span>{qty(6)}<button class="btn btn--red btn--sm addcart" data-id="pack24" data-name="24 Carton · Mix" data-price="94.99" data-img="assets/cv/box-24.webp">Add +</button></div>
      </article>
    </div>
    <div class="xperks">
      <div><b>🚚</b><span><strong>Free delivery</strong> on orders over $30</span></div>
      <div><b>❄️</b><span><strong>Chill-ready</strong> — fridge 2 hours and go</span></div>
      <div><b>💵</b><span><strong>Cash on delivery</strong> or bank transfer</span></div>
      <div><b>🔞</b><span><strong>ID checked</strong> on delivery · drink responsibly</span></div>
    </div>
    <p class="shop__note">Sold only to adults aged 18+ (21+ where required by law). Prices in USD, sales tax included.</p>
  </div>
</section>
{find_block()}
''' + FOOT


# =========================== SERVE ===========================
def page_serve():
    R = [
        ('strawberry', 'Garden Spritz', 'Tall glass', ['Fill a tall glass with ice', 'Pour in a chilled Strawberry Fizz', 'Slap a basil leaf and drop it in', 'Finish with a strawberry slice']),
        ('watermelon', 'Melon Cooler', 'Copper mug', ['Fill a mug with crushed ice', 'Pour in Watermelon Splash', 'Squeeze in a wedge of lime', 'Top with a big mint sprig']),
        ('blueberry', 'Blu Botanical', 'Wine glass', ['Add ice and a few blueberries', 'Pour in Blueberry Kiss', 'Add a splash of tonic', 'Garnish with rosemary']),
        ('pineapple', 'Paradise Highball', 'Highball', ['Fill a highball with ice', 'Pour in Pineapple Paradise', 'Express an orange twist over it', 'Hang a pineapple wedge on the rim']),
    ]
    rc = ''
    for i, (k, n, g, st) in enumerate(R):
        li = ''.join(f'<li>{x}</li>' for x in st)
        rc += f'''<article class="xrecipe" style="--c:{F[k]['c']}"><div class="xrecipe__img"><img src="assets/soc/ph-{k}.webp" alt="{F[k]['name']} with fresh fruit"></div>
  <div class="xrecipe__body"><small>with {F[k]['name']}</small><h3>{n}</h3><ol>{li}</ol><span class="xrecipe__glass">{g}</span></div></article>'''
    pt = ''.join(f'<div style="--c:{f["c"]}"><h4><img src="{A}{ICON[f["key"]]}.webp" alt="">{f["l1"]}</h4><ul>' + ''.join(f'<li>{x}</li>' for x in p) + f'</ul><img src="{A}{ICON[f["key"]]}.webp" alt="" class="xnibble__ico"></div>' for f, p in zip(FLAVORS, [
        ['Burrata &amp; tomatoes', 'Salty potato crisps', 'Prosciutto &amp; melon'], ['Feta &amp; olive salad', 'Grilled prawns', 'Fresh spring rolls'],
        ['Goat cheese toast', 'Dark chocolate', 'Charcuterie board'], ['Spicy tacos', 'BBQ skewers', 'Coconut curry']]))
    left = '<img src="assets/char-strawberry.webp" alt="" class="xhero__char">'
    right = '<img src="assets/char-watermelon.webp" alt="" class="xhero__char">'
    return head('How to Serve — Berryvale', 'Chill, crack, pour, cheers. Signature serves and food pairings.') + chrome('serve.html', 'serve') + f'''
{xhero('serve', 'How to serve', 'Chill. Crack.<br><span class="red">Pour. Cheers.</span>', 'The golden-hour ritual in four panels — plus our favourite signature serves and snacks to go with them.', '', left, right, 'blue')}

<section class="xcrack" id="crack">
  <div class="xcrack__pin">
    <canvas class="xcrack__cv" data-seq="assets/seq/crack/" data-n="64" aria-label="A finger cracks open a cold Berryvale can"></canvas>
    <div class="xcrack__copy">
      {tag('Crack it open')}
      <h2 class="display display--xxl cream">The sound of the<br><span class="red-on-green">valley waking up.</span></h2>
      <p class="lead">Cold can, one finger, one second. Scroll to crack it open.</p>
    </div>
    <div class="sfxbox xcrack__sfx">{burst(16)}<span class="sfx">PSSHT!</span></div>
  </div>
</section>

<section class="xserves">
  <div class="wrap">
    <div class="xhead center">{tag('Step by step')}
      {sprigs('<h2 class="display display--xl reveal">Four steps to<br><span class="red">golden hour.</span></h2>')}
      <p class="lead">Watch each step in motion — the tips change with every clip.</p></div>
    {ritual_player(True)}
  </div>
</section>

<section class="xrecipes">
  <div class="wrap">
    <div class="xhead center">{tag('Signature serves')}
      {sprigs('<h2 class="display display--xl reveal">Dress it up<br><span class="red">(a little).</span></h2>')}
      <p class="lead">Perfect straight from the can. Even better with ice and a garnish from the garden.</p></div>
    <div class="xrecipes__grid">{rc}</div>
  </div>
</section>

<section class="xnibble">
  <img src="{A}orn-cream.webp" alt="" class="xcrew__orn xcrew__orn--l"><img src="{A}orn-cream.webp" alt="" class="xcrew__orn xcrew__orn--r">
  <div class="wrap">
    <div class="xhead center">{tag('Pairing guide')}
      {sprigs('<h2 class="display display--xl cream reveal">What to <span class="red-on-green">nibble.</span></h2>')}</div>
    <div class="xnibble__box"><div class="xnibble__grid">{pt}</div></div>
  </div>
</section>
{nextpage('faq.html', 'Questions?')}
''' + FOOT


# =========================== FAQ ===========================
def page_faq():
    cats = [
        ('The drink', [('What’s actually inside a Berryvale?', 'Sparkling water, craft spirit, natural fruit juice and botanical herb extracts. No artificial colours, no artificial flavours, no shortcuts.'),
                       ('How strong is it?', 'Every can is 5.0% alc./vol. — light enough for a long afternoon, crisp enough to feel like a proper cocktail.'),
                       ('Does Pineapple Paradise really contain Amaro?', 'Yes — a touch of Amaro gives it a gentle bittersweet finish that balances the ripe pineapple.')]),
        ('Serving &amp; storage', [('How should I serve it?', 'Ice-cold. Pour over plenty of ice with a sprig of mint or a slice of fruit, or enjoy straight from the can.'),
                                   ('How should I store it?', 'Store in a cool, dry place away from direct sunlight. Chill before serving. Do not freeze.')]),
        ('Buying', [('Where can I buy it?', 'Berryvale is available at supermarkets and convenience stores nationwide, and right here in our online shop.'),
                    ('Who can buy Berryvale?', 'Berryvale contains alcohol and is sold only to adults aged 18 and over. Please drink responsibly — never drink and drive.'),
                    ('Do you do events or wholesale?', 'We’d love to! Send us a message below with your event or venue details and our team will get back to you.')]),
    ]
    faq = ''
    for c, qs in cats:
        faq += f'<div class="faq__cat">{c}</div>' + ''.join(f'<details class="qa xqa"><summary>{q}<i></i></summary><p>{a}</p></details>' for q, a in qs)
    right = '<img src="assets/char-blueberry.webp" alt="" class="xhero__char">'
    return head('FAQ & Contact — Berryvale', 'Questions about Berryvale, where to buy and how to get in touch.') + chrome('faq.html', 'faq') + f'''
{xhero('faq', 'FAQ &amp; contact', 'Ask the<br><span class="red">valley.</span>', 'Everything you wanted to know about Berryvale — and how to reach the team behind the stall.', '', '', right, 'green')}
<section class="xfaq"><div class="wrap xfaq__grid">
  <div class="xfaq__side">
    {tag('Questions from the stall')}
    <h2 class="display display--lg red-title">Can’t find your answer?</h2>
    <div class="xbubble">Ring us on 1900 8888 or drop a note below!</div>
    <img src="{A}pina-bike.webp" alt="Pina on her bicycle" class="xfaq__pina">
  </div>
  <div class="faq__list">{faq}</div>
</div></section>
<section class="xcontact">
  <div class="wrap xcontact__grid">
    <div>
      {tag('Say hello')}
      <h2 class="display display--xl">Find us &amp;<br><span class="red">get in touch.</span></h2>
      <div class="where xwhere">
        <div><b>🛒</b><span>Supermarkets &amp; convenience stores nationwide</span></div>
        <div><b>☎️</b><span>Hotline 1900 8888</span></div>
        <div><b>🌐</b><span>www.berryvale.com</span></div>
        <div><b>📷</b><span>@berryvalecraft — taste the valley</span></div>
      </div>
    </div>
    <form class="cform xform" id="cform">
      <label for="cn">Your name</label><input id="cn" required>
      <label for="ce">Email</label><input id="ce" type="email" required>
      <label for="ct">Topic</label><select id="ct"><option>General question</option><option>Where to buy</option><option>Events &amp; wholesale</option><option>Press</option></select>
      <label for="cm">Message</label><textarea id="cm" required></textarea>
      <button class="btn btn--red" type="submit">Send it <span class="arrow">→</span></button>
      <p class="cform__ok" hidden>Thanks! Your note is on its way to the valley. 🍉</p>
    </form>
  </div>
</section>
{find_block()}
''' + FOOT


def page_orders():
    left = '<img src="assets/char-strawberry.webp" alt="" class="xhero__char">'
    return head('My Orders — Berryvale', 'Your Berryvale order history.') + chrome('', 'orders') + f"""
{xhero('orders', 'Order history', 'My<br><span class="red">orders.</span>', 'Every Berryvale you’ve ordered on this device — with its bill and delivery status.', '', left, '', 'peach')}
<section class="orders"><div class="wrap">
  <div class="orders__list" id="orderlist"></div>
  <div class="orders__empty" id="ordersempty" hidden>
    <img src="assets/char-strawberry.webp" alt="">
    <h2 class="display display--md">No orders yet</h2>
    <p class="lead">Your basket is waiting — pick a flavour and we’ll get it chilled.</p>
    <a class="btn btn--red" href="products.html#shop">Shop the range <span class="arrow">→</span></a>
  </div>
</div></section>
""" + FOOT


PAGES = {'orders.html': page_orders, 'index.html': page_home, 'story.html': page_story, 'flavours.html': page_flavours, 'products.html': page_products, 'serve.html': page_serve, 'faq.html': page_faq}
for name, fn in PAGES.items():
    with open(os.path.join(OUT, name), 'w', encoding='utf-8') as fh:
        html = fn()
        if name == 'index.html':  # the home hero renders real 3D cans with three.js
            html = html.replace('<script src="main.js', '<script src="https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js"></script>\n<script src="can3d.js?v=' + V + '"></script>\n<script src="main.js', 1)
        fh.write(html)
    print('wrote', name)
