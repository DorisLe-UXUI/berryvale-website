"""Berryvale static site builder.
Edit the content here, then run:  python3 build/build.py
It writes the 6 pages into ../site/
"""
import os
OUT = os.path.join(os.path.dirname(__file__), '..', 'site')
V = '24'  # cache-busting version for css/js

FLAVORS = [
    dict(key='strawberry', no='01', name='Strawberry Fizz', l1='Strawberry', l2='Fizz', style='Wild Berry Apéritif', emoji='🍓',
         char='Rosie', role='The Market Daydreamer', stats=dict(Sweet=5, Fizz=4, Herbal=3, Zest=3),
         desc='Sweet sun-ripened strawberries meet garden-fresh basil and cool mint — a crisp, sparkling 5% countryside aperitivo made to be served chilled.',
         notes=['Sun-ripened strawberry', 'Fresh basil &amp; mint', '5% ABV · serve chilled'],
         tastes='Market stalls in June', pair='Burrata, salty crisps', quote='Berry picking? I’d rather be berry sipping.',
         bio='Rosie runs the busiest strawberry stall in the valley — and somehow still finds time to dance between the crates.',
         ingr='Sparkling water, craft spirit, natural strawberry juice, botanical herb extracts (basil, rosemary, mint), natural flavours.'),
    dict(key='watermelon', no='02', name='Watermelon Splash', l1='Watermelon', l2='Splash', style='Melon &amp; Herbal Spritz', emoji='🍉',
         char='Mel', role='The Picnic Captain', stats=dict(Sweet=4, Fizz=4, Herbal=4, Zest=2),
         desc='Juicy sun-ripened watermelon, garden-fresh basil and mint, and a whisper of crisp botanical herbs. A refreshing, crushable spritz for long, lazy afternoons.',
         notes=['Juicy watermelon', 'Basil · mint · herbs', '5% ABV · serve chilled'],
         tastes='A picnic that ran late', pair='Feta salad, grilled prawns', quote='One more slice of summer, coming right up!',
         bio='Mel never shows up to a picnic without a watermelon under one arm and a cold can in the other hand.',
         ingr='Sparkling water, craft spirit, natural watermelon juice, botanical herb extracts (basil, mint), natural flavours.'),
    dict(key='blueberry', no='03', name='Blueberry Kiss', l1='Blueberry', l2='Kiss', style='Blueberry Botanical', emoji='🫐',
         char='Blu', role='The Botanical Café Regular', stats=dict(Sweet=2, Fizz=3, Herbal=5, Zest=4),
         desc='Plump wild blueberries meet garden-fresh mint and crisp botanical herbs — an unhurried, slightly sharp and perfectly balanced 5% aperitivo, served cold.',
         notes=['Wild blueberry', 'Fresh mint &amp; herbs', '5% ABV · serve chilled'],
         tastes='A quiet botanical café', pair='Goat cheese, dark chocolate', quote='Slightly sharp. Perfectly balanced. Like me.',
         bio='A witty, mysterious regular of the valley’s botanical cafés. Blu prefers her aperitivo unhurried and her company clever.',
         ingr='Sparkling water, craft spirit, natural blueberry juice, botanical herb extracts (mint, rosemary), natural flavours, citric acid.'),
    dict(key='pineapple', no='04', name='Pineapple Paradise', l1='Pineapple', l2='Paradise', style='Pineapple &amp; Amaro', emoji='🍍',
         char='Pina', role='The Adventurer', stats=dict(Sweet=4, Fizz=3, Herbal=2, Zest=5),
         desc='Sweet sun-ripened pineapple, garden-fresh herbs and a touch of Amaro. An adventurous spritz — just like Pina, who cycles the countryside markets hunting exotic botanicals.',
         notes=['Ripe pineapple', 'A touch of Amaro', '5% ABV · serve chilled'],
         tastes='A bike ride to nowhere', pair='Spicy tacos, BBQ', quote='Grab your hat — we’re going on an adventure!',
         bio='Pina travels through tropical countryside markets on her trusty bicycle, always discovering something fresh.',
         ingr='Sparkling water, craft spirit, natural pineapple juice, Amaro, botanical herb extracts, natural flavours.'),
]
F = {f['key']: f for f in FLAVORS}

NAV = [('story.html', 'Our Story'), ('flavours.html', 'Flavours'), ('products.html', 'Products'), ('serve.html', 'How to Serve'), ('faq.html', 'FAQ')]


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
<link rel="icon" href="assets/logo.webp">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700&family=Bangers&family=Fraunces:opsz,wght,SOFT,WONK@9..144,600..900,0..100,0..1&family=Oswald:wght@500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="styles.css?v={V}">
<script>document.documentElement.classList.add(sessionStorage.getItem('bv-age')==='yes'?'curtain-in':'first-visit');</script>
</head>
'''


def chrome(active, page):
    act = ' class="active"'
    links = ''.join(f'<a href="{h}"{act if h == active else ""}>{t}</a>' for h, t in NAV)
    mlinks = '<a href="index.html">Home</a>' + ''.join(f'<a href="{h}">{t}</a>' for h, t in NAV)
    crew = ''.join(f'<img src="assets/char-{k}.webp" alt="">' for k in ['strawberry', 'watermelon', 'blueberry', 'pineapple'])
    return f'''<body data-page="{page}">
<div class="agegate hide" id="agegate" role="dialog" aria-modal="true" aria-labelledby="ag-title">
  <div class="agegate__rays"></div><div class="agegate__dots"></div>
  <div class="awning"></div>
  <div class="agegate__crew" aria-hidden="true">{crew}</div>
  <div class="ticket">
    <div class="sticker ticket__stamp"><b>18+</b><span>Only</span></div>
    <img src="assets/logo.webp" alt="Berryvale" class="ticket__logo">
    <div class="ticket__kicker">Admit one · to the valley</div>
    <h2 id="ag-title" class="ticket__q">Are you <span>18</span><br>or older?</h2>
    <div class="ticket__perf"></div>
    <div class="ticket__btns">
      <button class="btn btn--red" data-age="yes">Yes, pour me one!</button>
      <button class="btn" data-age="no">Not yet</button>
    </div>
    <p class="ticket__no" hidden>Come back when you’re 18 — the valley will wait for you. 🍓</p>
    <p class="fine">Please drink responsibly. Do not drink and drive.</p>
  </div>
</div>
<div class="loader" id="loader" aria-hidden="true">{burst(18, 'loader__burst')}<span class="loader__sfx sfx">PSSHT!</span></div>
<div class="curtain" aria-hidden="true"><img src="assets/logo.webp" alt=""></div>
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
    <div class="cart__ship"><span id="shipmsg">Free delivery on orders over 300.000₫</span><i><b id="shipbar"></b></i></div>
    <ul class="cart__items" id="cartitems"></ul>
    <div class="cart__empty" id="cartempty"><img src="assets/char-pineapple.webp" alt=""><p>Your basket is empty — the valley is waiting!</p><a class="btn btn--red btn--sm" href="products.html#shop">Shop the range</a></div>
    <footer class="cart__foot" id="cartfoot">
      <div class="crow"><span>Subtotal</span><b id="csub">0₫</b></div>
      <div class="crow"><span>Delivery</span><b id="cship">0₫</b></div>
      <div class="crow crow--total"><span>Total</span><b id="ctotal">0₫</b></div>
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
        <label>City / Province<input name="city" autocomplete="address-level1" required></label>
        <label>Delivery time<select name="slot"><option>Anytime</option><option>Morning (8–12h)</option><option>Afternoon (13–17h)</option><option>Evening (18–21h)</option></select></label>
        <label class="full">Note for the courier<textarea name="note" rows="2"></textarea></label>
      </div>
      <fieldset class="paym"><legend>Payment</legend>
        <label class="payopt"><input type="radio" name="pay" value="Cash on delivery" checked><span><b>Cash on delivery</b><small>Pay the courier when your Berryvale arrives</small></span></label>
        <label class="payopt"><input type="radio" name="pay" value="Bank transfer"><span><b>Bank transfer</b><small>We’ll send transfer details with your order email</small></span></label>
      </fieldset>
      <label class="agecheck"><input type="checkbox" required> I confirm I am 18 or older and will drink responsibly.</label>
      <button class="btn btn--red co-submit" type="submit"><span class="co-label">Place order · <span data-total>0₫</span></span><span class="co-wait">Sending your order<i></i></span></button>
    </form>
    <div class="bill" id="bill">
      <div class="bill__paper">
        <img src="assets/logo.webp" alt="Berryvale" class="bill__logo">
        <div class="bill__meta"><span id="billno">Order summary</span><span id="billdate"></span></div>
        <ul class="bill__items" id="billitems"></ul>
        <div class="bill__row"><span>Subtotal</span><b id="bsub"></b></div>
        <div class="bill__row"><span>Delivery</span><b id="bship"></b></div>
        <div class="bill__row"><span>VAT (incl.)</span><b id="bvat"></b></div>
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


def bunting(n=14):
    return '<div class="bunting" aria-hidden="true">' + '<i></i>' * n + '</div>'


def nextpage(href, label, kicker='Next up'):
    return f'''<a class="nextpage" href="{href}"><div class="dotsbg"></div><small>{kicker} →</small><div class="display">{label}</div></a>'''


FOOT = f'''</main>
<footer class="footer">
  <div class="footer__inner wrap">
    <img src="assets/logo.webp" alt="Berryvale" class="footer__logo">
    <div class="footer__cols">
      <div><h4>Explore</h4><a href="story.html">Our story</a><a href="flavours.html">Flavours</a><a href="products.html">Products</a><a href="serve.html">How to serve</a><a href="faq.html">FAQ &amp; contact</a><a href="orders.html">My orders</a></div>
      <div><h4>Contact</h4><a href="tel:19008888">Hotline 1900 8888</a><a href="https://www.berryvale.com">www.berryvale.com</a><a href="#">@berryvalecraft</a></div>
      <div><h4>Produced &amp; canned by</h4><p>Berryvale Craft Cocktails<br>Berryvale Farm</p></div>
    </div>
  </div>
  <div class="footer__big" aria-hidden="true">Taste the Valley</div>
  <div class="footer__legal wrap"><span>© 2026 Berryvale Craft Cocktails</span><span>18+ only · Please drink responsibly · Do not drink and drive</span></div>
</footer>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js"></script>
<script src="main.js?v={V}"></script>
</body>
</html>
'''


def marquee():
    a = '<span>Taste the Valley</span><em>✦</em><span>100% Natural Fruit</span><em>✦</em><span>5% Alc. Vol.</span><em>✦</em><span>Naturally Refreshing</span><em>✦</em><span>Small Batch</span><em>✦</em>'
    b = ''.join(f'<span>{f["name"]}</span><em>{f["emoji"]}</em>' for f in FLAVORS)
    return f'''<div class="marquee marquee--green" aria-hidden="true"><div class="marquee__track">{a*2}</div></div>
<div class="marquee marquee--red marquee--rev" aria-hidden="true"><div class="marquee__track">{b*2}</div></div>'''


def vclip(name, poster):
    return f'<div class="vclip"><video data-src="assets/video/{name}.mp4" poster="assets/{poster}.webp" muted loop playsinline preload="none"></video></div>'


def phero(title_html, lead, kicker, c1='#F9D9B5', extra=''):
    return f'''<section class="phero" style="--c1:{c1}">
  <div class="awning"></div><div class="phero__rays"></div>{bunting()}
  {extra}
  <div class="wrap">
    <span class="tag">{kicker}</span>
    <h1 class="display hero-split">{title_html}</h1>
    <p class="lead">{lead}</p>
  </div>
</section>'''


# =========================== HOME ===========================
def page_home():
    cans = ''.join(f'<div class="hcan hcan--{i+1}"><img class="hcan__splash" src="assets/splash-{f["key"]}.webp" alt=""><img class="hcan__can" src="assets/can-{f["key"]}-front.webp" alt="{f["name"]} can"></div>' for i, f in enumerate(FLAVORS))
    cards = ''
    for f in FLAVORS:
        cards += f'''<a class="lcard" data-theme="{f['key']}" href="flavours.html#{f['key']}">
  <div class="lcard__dots dotsbg"></div><span class="lcard__no">No. {f['no']}</span>
  <img class="lcard__burst" src="assets/burst-{f['key']}.webp" alt="{f['name']} can bursting with fruit">
  <img class="lcard__char" src="assets/char-{f['key']}.webp" alt="">
  <div class="lcard__label"><div><h3>{f['name']}</h3><small>{f['style']}</small></div><span class="lcard__go">→</span></div>
</a>'''
    rit = ''
    for i, (v, p, t) in enumerate([('chill', 'panel-chill', 'Chill it'), ('crack', 'panel-crack', 'Crack it'), ('pour', 'panel-pour', 'Pour it'), ('cheers', 'panel-cheers', 'Cheers!')]):
        rit += f'<div class="rmini"><span class="rno">{i+1}</span>{vclip(v, p)}<h3>{t}</h3></div>'
    return head('Berryvale — Premium Craft Cocktail · Taste the Valley', 'Berryvale premium craft cocktails. 100% natural fruit, 5% alc. vol., naturally refreshing.') + chrome('', 'home') + f'''
<section class="reel" id="hero">
  <div class="reel__pin">
    <canvas class="reel__cv" data-seq="assets/seq/hero/" data-n="72" aria-label="Four Berryvale cans drop onto the market stall"></canvas>
    <div class="reel__vignette"></div>
    <div class="reel__intro">
      <img src="assets/logo.webp" alt="Berryvale — Premium Craft Cocktail" class="hero__logo">
      <div class="ribbon hero__ribbon"><span>100% Natural Fruit · 5% Alc. Vol. · Naturally Refreshing</span></div>
      <h1 class="hero__title display">
        <span class="line"><span>Wild at heart.</span></span>
        <span class="line"><span class="red">Crafted by hand.</span></span>
      </h1>
      <p class="hero__sub">Four sparkling countryside aperitivos, made in small batches from sun-ripened fruit and garden herbs.</p>
      <div class="hero__ctas"><a href="flavours.html" class="btn btn--red">Meet the flavours <span class="arrow">→</span></a><a href="products.html" class="btn">Shop the range</a></div>
    </div>
    <div class="sfxbox reel__sfx reel__sfx--a">{burst(14)}<span class="sfx">THUD!</span></div>
    <div class="sfxbox reel__sfx reel__sfx--b">{burst(12)}<span class="sfx">FIZZ!</span></div>
    <div class="sticker reel__st reel__st--1"><b>5%</b><span>ABV</span></div>
    <div class="sticker reel__st reel__st--2"><span>Zero</span><b>artificial</b></div>
    <div class="reel__bar"><i></i></div>
    <div class="scrollhint" aria-hidden="true"><span>Scroll</span><i></i></div>
  </div>
</section>
{marquee()}

<section class="lineup">
  <div class="wrap">
    <div class="section-head center"><span class="tag">The line-up</span>
      <h2 class="display display--lg reveal">Pick your <span class="red">flavour.</span></h2>
      <p class="lead">Four cans, four characters, four little stories from the valley. Hover to meet them.</p></div>
    <div class="lineup__grid">{cards}</div>
  </div>
</section>

<section class="boom" id="boom">
  <div class="boom__pin">
    <canvas class="boom__cv" aria-label="Berryvale cans exploding with fresh fruit"></canvas>
    <div class="boom__copy">
      <span class="tag">Inside every can</span>
      <h2 class="display display--lg"><span class="boom__word">Real fruit.</span></h2>
      <p class="lead boom__lead">Sun-ripened strawberries, basil &amp; mint.</p>
    </div>
    <div class="boom__steps"><b class="is-on">Strawberry</b><b>Blueberry</b><b>Pineapple</b></div>
    <div class="sfxbox boom__sfx">{burst(14)}<span class="sfx">BOOM!</span></div>
  </div>
</section>

<section class="spin spin--home">
  <div class="dotsbg"></div><div class="torn torn--top torn--kraft"></div>
  <div class="wrap spin__grid">
    <div>
      <span class="tag">Fresh out of the valley</span>
      <h2 class="display display--lg reveal">Spin the can. <span class="red">Feel the fizz.</span></h2>
      <p class="lead">A slim 330 ml can wrapped in a hand-illustrated label — Rosie’s strawberry stall on the front, the Berryvale story on the side, all the facts on the back.</p>
      <a href="products.html" class="btn btn--red">Explore the range <span class="arrow">→</span></a>
    </div>
    <div class="spin__stage" data-seqspin>
      <div class="spin__ring"></div>
      <img class="spin__splash" src="assets/splash-strawberry.webp" alt="">
      <canvas class="can3d seqcan" width="300" height="640" aria-label="Berryvale can rotating 360 degrees — drag to turn"></canvas>
      <div class="sticker spin__badge"><b>360°</b><span>Drag me</span></div>
      <div class="spin__chips">{''.join(f'<button class="chip{" is-on" if i==0 else ""}" data-k="{f["key"]}">{f["l1"]}</button>' for i,f in enumerate(FLAVORS))}</div>
    </div>
  </div>
</section>

<section class="valleyband">
  <div class="valleyband__bg" data-speed="-12"></div>
  <div class="bubble" style="right:8vw;top:16vh;width:220px">Welcome to Berryvale Farm! Mind the chickens.</div>
  <div class="valleyband__card panel">
    <div class="tape"></div>
    <span class="kicker" style="color:var(--red)">The Berryvale story</span>
    <h2 class="display display--md">Born on the edge of an orchard.</h2>
    <p>Great cocktails shouldn’t wait for a rooftop bar or a Friday night. Berryvale began at a wooden table on the edge of our orchard — armed with crushed garden herbs, sun-warmed fruit and a stubborn refusal to use anything artificial.</p>
    <a href="story.html" class="btn btn--red">Read our story <span class="arrow">→</span></a>
  </div>
</section>

<section class="numbers"><div class="wrap numbers__grid">
  <div class="stat"><b data-count="100">0</b><i>%</i><span>natural fruit</span></div>
  <div class="stat"><b data-count="5">0</b><i>%</i><span>alc. vol. — easy-going</span></div>
  <div class="stat"><b data-count="0">0</b><i></i><span>artificial anything</span></div>
  <div class="stat"><b data-count="330">0</b><i>ml</i><span>of golden hour</span></div>
  <div class="stat"><b data-count="4">0</b><i></i><span>characters to collect</span></div>
</div></section>

<section class="ritualmini">
  <div class="wrap">
    <div class="section-head center"><span class="tag">The golden-hour ritual</span>
      <h2 class="display display--lg reveal">Chill. Crack. <span class="red">Pour. Cheers.</span></h2></div>
    <div class="ritualmini__grid">{rit}</div>
    <p style="text-align:center;margin-top:70px"><a href="serve.html" class="btn btn--red">How to serve <span class="arrow">→</span></a></p>
  </div>
</section>
{find_block()}
''' + FOOT


def find_block():
    return f'''<section class="find">
  <div class="awning"></div>
  <div class="wrap find__grid">
    <div class="find__copy">
      <h2 class="display display--xl">Available at supermarkets &amp; <span class="red">convenience stores</span> nationwide.</h2>
      <p class="lead">Discover more at <b>www.berryvale.com</b> · Hotline <b>1900 8888</b> · Try it today!</p>
      <form class="newsletter" id="newsletter"><label for="email" class="sr">Email</label>
        <input id="email" type="email" placeholder="your@email.com" required><button class="btn btn--red" type="submit">Join the valley</button></form>
      <p class="newsletter__ok" hidden>You’re on the list! Fresh news from the orchard, coming soon. 🍓</p>
    </div>
    <div class="find__cans">
      <img src="assets/can-pineapple-front.webp" alt="" class="fc fc1"><img src="assets/can-blueberry-front.webp" alt="" class="fc fc2">
      <img src="assets/can-strawberry-front.webp" alt="" class="fc fc3"><img src="assets/can-watermelon-front.webp" alt="" class="fc fc4">
      <div class="sticker sticker--age"><b>18+</b><span>Please drink responsibly</span></div>
    </div>
  </div>
</section>'''


# =========================== STORY ===========================
def page_story():
    steps = [
        ('Pick', 'panel-market', 'At sunrise we hand-pick fruit at its sun-ripened best — straight from the valley’s orchards and fields.'),
        ('Press', 'panel-crack2', 'Fresh fruit is pressed for real juice. No concentrates, no syrups, no shortcuts.'),
        ('Steep', 'panel-chill2', 'Basil, mint and rosemary from our garden are steeped into natural botanical extracts.'),
        ('Blend', 'panel-pour', 'Juice and botanicals meet a smooth craft spirit, balanced to an easy 5% alc. vol.'),
        ('Fizz &amp; seal', 'panel-cheers', 'A sparkle of bubbles, a crisp can, and that golden-hour feeling sealed inside.'),
    ]
    tl = ''.join(f'''<div class="tstep"><div class="tstep__no">{burst(12)}<span>{i+1}</span></div>
      <div class="vclip"><img src="assets/{img}.webp" alt=""></div><h3>{t}</h3><p>{d}</p></div>''' for i, (t, img, d) in enumerate(steps))
    return head('Our Story — Berryvale', 'How Berryvale began at a wooden table on the edge of an orchard.') + chrome('story.html', 'story') + f'''
<section class="phero phero--valley">
  <div class="phero__bg" data-speed="-10"></div><div class="awning"></div>
  <div class="wrap">
    <span class="tag">Issue No. 01 · The Berryvale Story</span>
    <h1 class="display">Wild at heart.<br>Crafted by hand.</h1>
    <p class="lead">Somewhere between the orchard and the market stall, four little cocktails were born.</p>
  </div>
</section>

<section class="story">
  <div class="torn torn--top"></div>
  <div class="wrap">
    <div class="section-head"><span class="tag">Chapter one</span>
      <h2 class="display display--lg reveal">Great cocktails shouldn’t wait for a <span class="red">rooftop bar.</span></h2></div>
    <div class="comic">
      <figure class="cpanel cpanel--a"><div class="cpanel__img" style="background-image:url(assets/valley.webp)"></div>
        <figcaption class="caption">It started at a wooden table on the edge of our orchard…</figcaption></figure>
      <figure class="cpanel cpanel--b"><div class="cpanel__img" style="background-image:url(assets/panel-market.webp)"></div>
        <figcaption class="caption caption--bl">…armed with crushed garden herbs and sun-warmed fruit.</figcaption></figure>
      <figure class="cpanel cpanel--c"><div class="cpanel__img" style="background-image:url(assets/panel-chill2.webp)"></div>
        <figcaption class="caption caption--bl">Plus a stubborn refusal to use <u>anything</u> artificial.</figcaption>
        <div class="bubble">No syrups.<br>No shortcuts!</div></figure>
      <figure class="cpanel cpanel--d"><div class="cpanel__img" style="background-image:url(assets/panel-crack.webp)"></div>
        <figcaption class="caption caption--bl">So we sealed that golden-hour magic into every crisp 5% spritz.</figcaption>
        <div class="sfxbox">{burst(16)}<span class="sfx">PSSHT!</span></div></figure>
    </div>
  </div>
</section>

<section class="values">
  <div class="wrap">
    <div class="section-head center"><span class="tag">What we promise</span>
      <h2 class="display display--lg reveal">Three rules. <span class="red">No exceptions.</span></h2></div>
    <div class="values__grid">
      <article class="vcard panel"><span class="vcard__no">1</span><div class="vcard__img vcard__img--splash" style="--bg:var(--straw-bg);background-image:url(assets/burst-strawberry.webp)"></div>
        <h3>100% natural fruit</h3><p>Real juice from sun-ripened fruit. If it didn’t grow, it doesn’t go in.</p></article>
      <article class="vcard panel"><span class="vcard__no">2</span><div class="vcard__img vcard__img--splash" style="--bg:var(--blue-bg);background-image:url(assets/burst-blueberry.webp)"></div>
        <h3>Garden herbs</h3><p>Basil, mint and rosemary — botanical extracts that make every sip taste like a walk through the garden.</p></article>
      <article class="vcard panel"><span class="vcard__no">3</span><div class="vcard__img vcard__img--splash" style="--bg:var(--pine-bg);background-image:url(assets/burst-pineapple.webp)"></div>
        <h3>Small batch</h3><p>Crafted in small batches so every can tastes exactly like the first one we ever opened.</p></article>
    </div>
  </div>
</section>

<section class="timeline">
  <div class="dotsbg"></div>
  <div class="timeline__pin">
    <div class="timeline__head"><span class="tag">From orchard to can</span><h2 class="display display--md">Five steps to golden hour.</h2></div>
    <div class="timeline__line"></div>
    <div class="timeline__track">{tl}</div>
  </div>
</section>
{nextpage('flavours.html', 'Meet the flavours')}
''' + FOOT


# =========================== FLAVOURS ===========================
def page_flavours():
    slides = ''
    for f in FLAVORS:
        notes = ''.join(f'<span class="note">{n}</span>' for n in f['notes'])
        slides += f'''<article class="fslide" id="{f['key']}" data-theme="{f['key']}">
  <div class="fslide__bg gingham"></div>
  <div class="fslide__stage">
    <img class="fslide__burst" src="assets/burst-{f['key']}.webp" alt="Berryvale {f['name']} can">
    <img class="fslide__char" src="assets/char-{f['key']}.webp" alt="{f['char']}">
    <div class="bubble bubble--r fslide__char-bubble">{f['quote']}</div>
  </div>
  <div class="fslide__copy">
    <span class="tapelabel">Flavour No. {f['no']} · {f['style']}</span>
    <h2 class="ftitle">{f['l1']}<br>{f['l2']}</h2>
    <p class="fdesc">{f['desc']}</p>
    <div class="notes">{notes}</div>
    <dl class="fmeta"><div><dt>Tastes like</dt><dd>{f['tastes']}</dd></div><div><dt>Pair with</dt><dd>{f['pair']}</dd></div></dl>
    <a href="products.html#p-{f['key']}" class="btn btn--sm btn--red">See the can <span class="arrow">→</span></a>
  </div>
</article>'''
    cards = ''
    for f in FLAVORS:
        stats = ''.join(f'<div class="stat-row"><span>{k}</span><i style="--v:{v}"></i></div>' for k, v in f['stats'].items())
        cards += f'''<div class="tcard" data-theme="{f['key']}" tabindex="0" role="button" aria-label="Flip {f['char']}'s card">
  <div class="tcard__inner">
    <div class="tcard__face tcard__front">
      <div class="tcard__top"><span class="tcard__name">{f['char']}</span><span class="tcard__hp">No. {f['no']}</span></div>
      <div class="tcard__art"><img src="assets/char-{f['key']}.webp" alt="{f['char']}"></div>
      <div class="tcard__role">{f['role']}</div>
      <div class="stats">{stats}</div>
    </div>
    <div class="tcard__face tcard__back">
      <div class="tcard__top"><span class="tcard__name">{f['l1']}</span><span class="tcard__hp">5% ABV</span></div>
      <div class="tcard__art"><img src="assets/can-{f['key']}-front.webp" alt="{f['name']} can"></div>
      <p>{f['bio']}</p>
    </div>
  </div>
  <span class="tcard__flip">↻</span>
</div>'''
    qs = [
        ('Your perfect afternoon?', [('strawberry', 'Market stroll', 'Browsing stalls, tasting everything'), ('watermelon', 'Picnic in the park', 'Blanket, friends, no plans'),
                                    ('blueberry', 'Quiet café', 'A good book and a corner table'), ('pineapple', 'Bike ride', 'Somewhere you’ve never been')]),
        ('Pick a snack.', [('strawberry', 'Burrata &amp; crisps', 'Creamy meets crunchy'), ('watermelon', 'Feta salad', 'Fresh, salty, summery'),
                           ('blueberry', 'Dark chocolate', 'A little bittersweet'), ('pineapple', 'Spicy tacos', 'Bring the heat')]),
        ('Your vibe?', [('strawberry', 'Sweet &amp; bubbly', 'Life of the party'), ('watermelon', 'Fresh &amp; easy-going', 'Everyone’s favourite'),
                        ('blueberry', 'Sharp &amp; balanced', 'Quietly clever'), ('pineapple', 'Bold &amp; adventurous', 'First to say yes')]),
    ]
    steps = ''
    for i, (q, opts) in enumerate(qs):
        o = ''.join(f'<button class="qopt" data-v="{k}">{t}<span>{s}</span></button>' for k, t, s in opts)
        steps += f'<div class="quiz__step{" on" if i == 0 else ""}"><div class="quiz__count">Question {i+1} / 3</div><h3 class="quiz__q">{q}</h3><div class="quiz__opts">{o}</div></div>'
    return head('Flavours — Berryvale', 'Strawberry Fizz, Watermelon Splash, Blueberry Kiss and Pineapple Paradise.') + chrome('flavours.html', 'flavours') + f'''
{phero('Four flavours.<br><span class="red">Four stories.</span>', 'Every Berryvale has its own fruit, its own herbs — and its own character on the can.', 'The line-up', '#F6D3B3',
       '<img class="phero__deco" src="assets/char-watermelon.webp" alt="" style="left:4vw;bottom:-20px;height:300px"><img class="phero__deco" src="assets/char-blueberry.webp" alt="" style="right:5vw;bottom:-20px;height:300px">')}
<section class="flavors" id="flavors">
  <div class="flavors__pin">
    <div class="flavors__track">{slides}</div>
    <div class="flavors__progress" aria-hidden="true"><span class="active">01</span><span>02</span><span>03</span><span>04</span></div>
  </div>
</section>

<section class="crew">
  <div class="dotsbg"></div>
  <div class="wrap">
    <div class="section-head center"><span class="tag">Collect them all</span>
      <h2 class="display display--lg cream reveal">Meet the <span class="red-on-green">valley crew.</span></h2></div>
    <div class="crew__grid">{cards}</div>
    <p class="crew__hint">Tap a card to flip it</p>
  </div>
</section>

<section class="quiz">
  <div class="gingham"></div>
  <div class="wrap">
    <div class="section-head center"><span class="tag">60-second quiz</span>
      <h2 class="display display--lg reveal">Which Berryvale <span class="red">are you?</span></h2></div>
    <div class="quiz__box panel">
      {steps}
      <div class="quiz__result" id="qresult">
        <img src="assets/can-strawberry-front.webp" alt="" id="qimg">
        <div><div class="quiz__count">You are…</div><h3 class="ftitle" id="qname" style="--c:var(--red)">Strawberry Fizz</h3>
          <p id="qdesc"></p><a href="products.html" class="btn btn--red" id="qlink">Get yours <span class="arrow">→</span></a><button class="quiz__again" id="qagain">Try again</button></div>
      </div>
    </div>
  </div>
</section>
{nextpage('products.html', 'Shop the range')}
''' + FOOT


# =========================== PRODUCTS ===========================
def page_products():
    rows = ''
    for f in FLAVORS:
        k = f['key']
        rows += f'''<article class="prow" id="p-{k}" data-theme="{k}">
  <div class="prow__stage"><div class="dotsbg"></div><span class="prow__no">No. {f['no']}</span>
    <img class="prow__burst" src="assets/burst-{k}.webp" alt="{f['name']} front">
    <img class="prow__side prow__side--l" src="assets/can-{k}-story.webp" alt="{f['name']} story side">
    <img class="prow__side prow__side--r" src="assets/can-{k}-back.webp" alt="{f['name']} back">
  </div>
  <div class="prow__info">
    <span class="tapelabel">{f['style']}</span>
    <h2 class="ftitle" style="--c:var(--{ {'strawberry':'straw','watermelon':'melon','blueberry':'blue','pineapple':'pine'}[k] })">{f['l1']}<br>{f['l2']}</h2>
    <p>{f['desc']}</p>
    <div class="specs"><div><b>330</b><span>ml</span></div><div><b>5.0%</b><span>alc./vol.</span></div><div><b>{f['emoji']}</b><span>real fruit</span></div><div><b>0</b><span>artificial</span></div></div>
    <p class="ingr"><b>Ingredients:</b> {f['ingr']}</p>
    <div class="prow__buy"><span class="price">45.000₫</span><button class="btn btn--red addcart" data-id="{k}" data-name="{f['name']}" data-price="45000" data-img="assets/can-{k}-front.webp">Add to basket +</button><a class="btn btn--sm" href="flavours.html#{k}">Meet {f['char']}</a></div>
  </div>
</article>'''
    tabs = ''.join(f'<button class="ctab{" is-on" if i == 0 else ""}" data-f="{f["key"]}"><img src="assets/can-{f["key"]}-front.webp" alt="">{f["l1"]}</button>' for i, f in enumerate(FLAVORS))
    return head('Products — Berryvale', 'The Berryvale range: four 330ml craft cocktail cans, 5% alc. vol.') + chrome('products.html', 'products') + f'''
{phero('The <span class="red">range.</span>', 'Four slim 330 ml cans of sparkling countryside aperitivo. 5% alc. vol., 100% natural fruit, zero artificial anything.', 'Products',  '#F9D9B5',
       '<img class="phero__deco" src="assets/can-strawberry-front.webp" alt="" style="left:6vw;bottom:-60px;height:340px;transform:rotate(-14deg)"><img class="phero__deco" src="assets/can-pineapple-front.webp" alt="" style="right:6vw;bottom:-60px;height:340px;transform:rotate(12deg)">')}
<section class="range"><div class="wrap">{rows}</div></section>

<section class="spin">
  <div class="dotsbg"></div><div class="torn torn--top torn--kraft"></div>
  <div class="wrap spin__grid">
    <div class="spin__stage" data-seqspin>
      <div class="spin__ring"></div>
      <img class="spin__splash" src="assets/splash-strawberry.webp" alt="">
      <canvas class="can3d seqcan" width="300" height="640" aria-label="Berryvale can rotating 360 degrees — drag to turn"></canvas>
      <div class="sticker spin__badge"><b>360°</b><span>Drag me</span></div>
      <div class="spin__chips">{''.join(f'<button class="chip{" is-on" if i==0 else ""}" data-k="{f["key"]}">{f["l1"]}</button>' for i,f in enumerate(FLAVORS))}</div>
    </div>
    <div>
      <span class="tag">In full 3D</span>
      <h2 class="display display--lg reveal">See it from <span class="red">every angle.</span></h2>
      <p class="lead">Brushed aluminium, a slim 330 ml silhouette and a hand-illustrated label that wraps all the way around — front, story and the facts on the back.</p>
    </div>
  </div>
</section>

<section class="can" id="can">
  <div class="wrap can__grid">
    <div class="can__stage">
      <div class="can__halo" id="canhalo"></div>
      <div class="can__flip" id="canflip"><img id="canimg" src="assets/can-strawberry-front.webp" alt="Strawberry Fizz can, front"></div>
      <div class="can__views"><button class="chip is-on" data-view="front">Front</button><button class="chip" data-view="story">Story</button><button class="chip" data-view="back">Back</button></div>
      <p class="can__hint">↔ drag the can to turn it</p>
    </div>
    <div class="can__info">
      <span class="tag">Inspect the goods</span>
      <h2 class="display display--lg reveal">Every can is a <span class="red">tiny storybook.</span></h2>
      <p class="lead">Spin it around to read the story, then flip to the facts.</p>
      <div class="can__tabs">{tabs}</div>
      <div class="facts panel">
        <div class="facts__row"><span>Volume</span><b>330 ml</b></div>
        <div class="facts__row"><span>Strength</span><b>5.0% alc./vol.</b></div>
        <div class="facts__row"><span>Style</span><b id="fstyle">Wild Berry Apéritif</b></div>
        <div class="facts__row"><span>Artificial stuff</span><b>None. Ever.</b></div>
        <div class="facts__ing"><span>Ingredients</span><p id="fing">{FLAVORS[0]['ingr']}</p></div>
      </div>
    </div>
  </div>
</section>

<section class="shop" id="shop">
  <div class="torn torn--top torn--green"></div>
  <div class="wrap">
    <div class="section-head center"><span class="tag">The market stall</span><h2 class="display display--lg cream reveal">Grab a <span class="red-on-green">pack.</span></h2></div>
    <div class="shop__grid">
      <article class="product panel">
        <div class="product__img"><img src="assets/can-strawberry-front.webp" alt="Single can"></div><span class="product__badge">Try one</span>
        <h3>The Single</h3><p>One 330 ml can, any flavour. For the curious.</p>
        <select class="product__sel" aria-label="Choose flavour">{''.join(f'<option value="{f["key"]}">{f["name"]}</option>' for f in FLAVORS)}</select>
        <div class="product__buy"><span class="price">45.000₫</span><button class="btn btn--red btn--sm addcart" data-single data-price="45000">Add +</button></div>
      </article>
      <article class="product product--hero panel">
        <div class="product__img product__img--pack">{''.join(f'<img src="assets/can-{f["key"]}-front.webp" alt="">' for f in FLAVORS)}</div><span class="product__badge product__badge--red">Best seller</span>
        <h3>Taste the Valley 4-Pack</h3><p>All four characters in one box. The perfect intro to Berryvale.</p>
        <div class="product__buy"><span class="price">169.000₫</span><button class="btn btn--red btn--sm addcart" data-id="pack4" data-name="Taste the Valley 4-Pack" data-price="169000" data-img="assets/can-strawberry-front.webp">Add +</button></div>
      </article>
      <article class="product panel">
        <div class="product__img product__img--crate"><span>12×</span><img src="assets/can-pineapple-front.webp" alt="Crate of 12 cans"></div><span class="product__badge">Party mode</span>
        <h3>The Market Crate</h3><p>12 cans, mix &amp; match. For picnics, rooftops and long tables.</p>
        <div class="product__buy"><span class="price">479.000₫</span><button class="btn btn--red btn--sm addcart" data-id="crate12" data-name="The Market Crate · 12 cans" data-price="479000" data-img="assets/can-pineapple-front.webp">Add +</button></div>
      </article>
    </div>
    <p class="shop__note">Sold only to adults aged 18+. Prices include VAT.</p>
  </div>
</section>
{nextpage('serve.html', 'How to serve')}
''' + FOOT


# =========================== SERVE ===========================
def page_serve():
    S = [
        ('chill', 'panel-chill', 'BRRR!', 'Chill it', 'Cold is non-negotiable. A Berryvale is at its crispest between 2–4 °C.',
         ['Fridge for at least 2 hours', 'In a hurry? 15 minutes in an ice bucket', 'Never freeze the can']),
        ('crack', 'panel-crack', 'PSSHT!', 'Crack it', 'Listen for the fizz — that’s the sound of the valley waking up.',
         ['Open just before serving', 'Hold upright to keep every bubble', 'Smell it first: fruit, then herbs']),
        ('pour', 'panel-pour', 'GLUG!', 'Pour it', 'Over plenty of ice, slowly down the side of the glass to keep the sparkle.',
         ['Tall glass, lots of ice', 'Pour at an angle', 'Garnish with mint, basil or fresh fruit']),
        ('cheers', 'panel-cheers', 'CLINK!', 'Cheers!', 'Share it. Golden hour is better with company.',
         ['Pair with something salty', 'Sip slowly, it’s an aperitivo', 'Drink responsibly — never drink and drive']),
    ]
    steps = ''
    for i, (v, p, sfx, t, d, tips) in enumerate(S):
        li = ''.join(f'<li>{x}</li>' for x in tips)
        steps += f'''<div class="sstep">
  <div class="sstep__media">{vclip(v, p)}<div class="sfxbox">{burst(14)}<span class="sfx">{sfx}</span></div></div>
  <div><span class="sstep__no">0{i+1}</span><h2 class="display display--lg">{t}</h2><p class="lead">{d}</p><ul class="tips">{li}</ul></div>
</div>'''
    R = [
        ('strawberry', 'Garden Spritz', 'Tall glass', ['Fill a tall glass with ice', 'Pour in a chilled Strawberry Fizz', 'Slap a basil leaf and drop it in', 'Finish with a strawberry slice']),
        ('watermelon', 'Melon Cooler', 'Copper mug', ['Fill a mug with crushed ice', 'Pour in Watermelon Splash', 'Squeeze in a wedge of lime', 'Top with a big mint sprig']),
        ('blueberry', 'Blu Botanical', 'Wine glass', ['Add ice and a few blueberries', 'Pour in Blueberry Kiss', 'Add a splash of tonic', 'Garnish with rosemary']),
        ('pineapple', 'Paradise Highball', 'Highball', ['Fill a highball with ice', 'Pour in Pineapple Paradise', 'Express an orange twist over it', 'Hang a pineapple wedge on the rim']),
    ]
    rc = ''
    for k, n, g, st in R:
        li = ''.join(f'<li>{x}</li>' for x in st)
        rc += f'''<article class="rcard" data-theme="{k}"><div class="rcard__top"><img class="burst-img" src="assets/burst-{k}.webp" alt=""></div>
  <div class="rcard__body"><small>with {F[k]['name']}</small><h3>{n}</h3><ol>{li}</ol><span class="rcard__glass">{g}</span></div></article>'''
    pt = ''.join(f'<div><h4>{f["emoji"]} {f["l1"]}</h4><ul>' + ''.join(f'<li>{x}</li>' for x in p) + '</ul></div>' for f, p in zip(FLAVORS, [
        ['Burrata &amp; tomatoes', 'Salty potato crisps', 'Prosciutto & melon'], ['Feta &amp; olive salad', 'Grilled prawns', 'Fresh spring rolls'],
        ['Goat cheese toast', 'Dark chocolate', 'Charcuterie board'], ['Spicy tacos', 'BBQ skewers', 'Coconut curry']]))
    return head('How to Serve — Berryvale', 'Chill, crack, pour, cheers. Signature serves and food pairings.') + chrome('serve.html', 'serve') + f'''
{phero('Chill. Crack.<br><span class="red">Pour. Cheers.</span>', 'The golden-hour ritual in four panels — plus our favourite signature serves and snacks to go with them.', 'How to serve', '#BFD7EE',
       '<img class="phero__deco" src="assets/char-strawberry.webp" alt="" style="left:5vw;bottom:-20px;height:300px"><img class="phero__deco" src="assets/char-watermelon.webp" alt="" style="right:5vw;bottom:-20px;height:300px">')}
<section class="steps"><div class="wrap">{steps}</div></section>
<section class="recipes">
  <div class="torn torn--top"></div>
  <div class="wrap">
    <div class="section-head center"><span class="tag">Signature serves</span><h2 class="display display--lg reveal">Dress it up <span class="red">(a little).</span></h2>
      <p class="lead">Perfect straight from the can. Even better with ice and a garnish from the garden.</p></div>
    <div class="recipes__grid">{rc}</div>
  </div>
</section>
<section class="pairings"><div class="wrap">
  <div class="section-head center"><span class="tag">Snack pairings</span><h2 class="display display--lg cream reveal">What to <span class="red-on-green">nibble.</span></h2></div>
  <div class="ptable">{pt}</div>
</div></section>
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
        faq += f'<div class="faq__cat">{c}</div>' + ''.join(f'<details class="qa"><summary>{q}</summary><p>{a}</p></details>' for q, a in qs)
    return head('FAQ & Contact — Berryvale', 'Questions about Berryvale, where to buy and how to get in touch.') + chrome('faq.html', 'faq') + f'''
{phero('Ask the <span class="red">valley.</span>', 'Everything you wanted to know about Berryvale — and how to reach the team behind the stall.', 'FAQ &amp; contact', '#AFC47E',
       '<img class="phero__deco" src="assets/char-blueberry.webp" alt="" style="right:6vw;bottom:-20px;height:300px">')}
<section class="faq"><div class="wrap faq__grid">
  <div class="faq__side">
    <span class="tag">Questions from the stall</span>
    <h2 class="display display--md">Can’t find your answer?</h2>
    <div class="bubble">Ring us on <b>1900 8888</b> or drop a note below!</div><br>
    <img src="assets/char-pineapple.webp" alt="Pina">
  </div>
  <div class="faq__list">{faq}</div>
</div></section>
<section class="contact">
  <div class="gingham"></div>
  <div class="wrap contact__grid">
    <div>
      <span class="tag">Say hello</span>
      <h2 class="display display--lg">Find us &amp; <span class="red">get in touch.</span></h2>
      <div class="where">
        <div><b>🛒</b><span>Supermarkets &amp; convenience stores nationwide</span></div>
        <div><b>☎</b><span>Hotline 1900 8888</span></div>
        <div><b>🌐</b><span>www.berryvale.com</span></div>
        <div><b>📷</b><span>@berryvalecraft — taste the valley</span></div>
      </div>
    </div>
    <form class="cform panel" id="cform">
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
    return head('My Orders — Berryvale', 'Your Berryvale order history.') + chrome('', 'orders') + f"""
{phero('My <span class="red">orders.</span>', 'Every Berryvale you’ve ordered on this device — with its bill and delivery status.', 'Order history', '#F6D3B3')}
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
        fh.write(fn())
    print('wrote', name)
