/* Berryvale home hero: four real cans (360° labels unwrapped from the product renders)
   drop onto a market-stall turntable, bounce, then the stall spins. Drag to spin, click a can to shop it. */
(() => {
  const cv = document.querySelector('[data-can3d]');
  if (!cv || !window.THREE) return;
  const stage = cv.closest('.drop3d');
  const T = THREE;
  let renderer;
  try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch (e) { return; }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMapping = T.NoToneMapping;
  renderer.toneMappingExposure = .92;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));

  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(28, 1, .1, 60);
  const target = new T.Vector3(0, .7, 0);

  /* soft studio reflections: a warm room with a few bright softboxes */
  const pm = new T.PMREMGenerator(renderer);
  const room = new T.Scene();
  room.background = new T.Color('#e9dcc2');
  const box = (col, k, x, y, z, w, h) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(col).multiplyScalar(k), side: T.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m);
  };
  box('#ffffff', 1.8, -5, 3, 4, 2, 6); box('#fff4dc', 1.3, 6, 2, 2, 1.5, 6); box('#ffffff', 1.2, 0, 7, 0, 5, 2); box('#f6cb46', 1.2, 0, 1, -7, 8, 3);
  scene.environment = pm.fromScene(room, .03).texture;

  scene.add(new T.HemisphereLight(0xfff6e6, 0x9a7a4c, .35));
  const key = new T.DirectionalLight(0xfff1dc, 1.05);
  key.position.set(3.2, 7, 4.5); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 6; key.shadow.bias = -.0008;
  Object.assign(key.shadow.camera, { left: -3.5, right: 3.5, top: 3.5, bottom: -3.5, near: 1, far: 20 });
  scene.add(key);
  const rim = new T.DirectionalLight(0xffd88a, .9); rim.position.set(-4, 3, -4); scene.add(rim);

  /* ---------- procedural textures in the brand palette ---------- */
  const canvasTex = (w, h, draw) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t;
  };
  const lidTex = canvasTex(512, 512, (g, w) => {
    const r = w / 2, gr = g.createRadialGradient(r * .8, r * .7, 10, r, r, r);
    gr.addColorStop(0, '#fbfbfb'); gr.addColorStop(.55, '#c9ccd0'); gr.addColorStop(.86, '#a9adb3'); gr.addColorStop(1, '#e8e9eb');
    g.fillStyle = gr; g.fillRect(0, 0, w, w);
    g.strokeStyle = 'rgba(80,85,92,.45)'; g.lineWidth = 6;
    [.93, .8].forEach(k => { g.beginPath(); g.arc(r, r, r * k, 0, 7); g.stroke(); });
    g.fillStyle = '#b4b8be'; g.strokeStyle = 'rgba(60,64,70,.6)'; g.lineWidth = 5;
    g.beginPath(); g.roundRect(r - 62, r - 150, 124, 210, 56); g.fill(); g.stroke();
    g.fillStyle = '#7d8289'; g.beginPath(); g.ellipse(r, r - 95, 34, 30, 0, 0, 7); g.fill();
    g.fillStyle = '#d7dadd'; g.beginPath(); g.arc(r, r + 10, 16, 0, 7); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(70,74,80,.35)'; g.lineWidth = 4; g.beginPath(); g.ellipse(r, r + 140, 110, 70, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
  });
  const woodTex = canvasTex(1024, 1024, (g, w) => {
    g.fillStyle = '#e3c692'; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 8; i++) {
      g.fillStyle = `hsl(36,${42 + (i % 3) * 6}%,${68 + ((i * 7) % 5) * 2}%)`; g.fillRect(i * 128, 0, 128, w);
      g.fillStyle = 'rgba(110,70,30,.45)'; g.fillRect(i * 128, 0, 3, w);
    }
    for (let i = 0; i < 260; i++) {
      g.strokeStyle = `rgba(130,85,40,${.05 + Math.random() * .1})`; g.lineWidth = 1 + Math.random() * 2;
      const x = Math.random() * w; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 18, w * .3, x - 18, w * .6, x + 6, w); g.stroke();
    }
    const v = g.createRadialGradient(w / 2, w / 2, w * .3, w / 2, w / 2, w / 2);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(90,55,20,.28)'); g.fillStyle = v; g.fillRect(0, 0, w, w);
  });
  const stripeTex = canvasTex(2048, 128, (g, w, h) => {
    const n = 32, s = w / n;
    for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? '#f6eedc' : '#d0412a'; g.fillRect(i * s, 0, s, h); }
    g.fillStyle = '#1e4a2d'; g.fillRect(0, 0, w, 10); g.fillRect(0, h - 10, w, 10);
  });
  stripeTex.wrapS = T.RepeatWrapping;

  /* ---------- the stall turntable ---------- */
  const world = new T.Group(); scene.add(world);
  const spin = new T.Group(); world.add(spin);
  const TR = 1.72, TH = .2;
  const table = new T.Mesh(new T.CylinderGeometry(TR, TR * .97, TH, 96, 1),
    [new T.MeshStandardMaterial({ map: stripeTex, roughness: .55 }), new T.MeshStandardMaterial({ map: woodTex, roughness: .7 }), new T.MeshStandardMaterial({ color: '#8a5a2b' })]);
  table.position.y = -TH / 2; table.receiveShadow = true; table.castShadow = true; spin.add(table);
  const lip = new T.Mesh(new T.TorusGeometry(TR, .035, 12, 128), new T.MeshStandardMaterial({ color: '#1e4a2d', roughness: .8, envMapIntensity: .15 }));
  lip.rotation.x = Math.PI / 2; spin.add(lip);
  const base = new T.Mesh(new T.CylinderGeometry(TR * .55, TR * .62, .34, 64), new T.MeshStandardMaterial({ color: '#f6cb46', roughness: .35, metalness: .3 }));
  base.position.y = -TH - .17; base.castShadow = true; world.add(base);
  const floor = new T.Mesh(new T.PlaneGeometry(14, 14), new T.ShadowMaterial({ opacity: .16 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -TH - .34; floor.receiveShadow = true; world.add(floor);

  /* ---------- cans ---------- */
  const KEYS = ['strawberry', 'blueberry', 'pineapple', 'watermelon'];
  const cans = [];
  const loader = new T.TextureLoader();
  const load = url => new Promise(res => loader.load(url, res, undefined, () => res(null)));

  const build = async () => {
    const prof = await fetch('assets/3d/profile.json').then(r => r.json()).catch(() => null);
    if (!prof) return false;
    let pts = prof.profile;
    let a = pts.findIndex(p => p[1] > .86), b = pts.length - 1;
    while (b > a && pts[b][1] < .8) b--;
    pts = pts.slice(a, b + 1);
    const yt = pts[0][0], yb = pts[pts.length - 1][0];
    const R = .34, H = prof.aspect * 2 * R * (yb - yt);
    const lathe = pts.slice().reverse().map(p => new T.Vector2(Math.max(.001, p[1] * R), (yb - p[0]) / (yb - yt) * H));
    const geo = new T.LatheGeometry(lathe, 128);
    const topR = pts[0][1] * R, botR = pts[pts.length - 1][1] * R;
    const metal = new T.MeshStandardMaterial({ color: '#d9dbde', metalness: .95, roughness: .26 });
    const lidGeo = new T.CircleGeometry(topR * .97, 64), rimGeo = new T.TorusGeometry(topR * .97, .016, 10, 64);
    const maps = await Promise.all(KEYS.map(k => load(`assets/3d/label-${k}.webp`)));
    if (maps.some(m => !m)) return false;
    KEYS.forEach((k, i) => {
      const map = maps[i];
      map.encoding = T.sRGBEncoding; map.anisotropy = renderer.capabilities.getMaxAnisotropy();
      map.wrapS = T.RepeatWrapping; map.offset.set(.25, 1 - yb); map.repeat.set(1, yb - yt);
      const body = new T.Mesh(geo, new T.MeshPhysicalMaterial({ map, roughness: .42, metalness: .05, clearcoat: .35, clearcoatRoughness: .3, envMapIntensity: .55 }));
      body.castShadow = true;
      const lid = new T.Mesh(lidGeo, new T.MeshStandardMaterial({ map: lidTex, metalness: .9, roughness: .3 }));
      lid.rotation.x = -Math.PI / 2; lid.position.y = H - .012;
      const rimM = new T.Mesh(rimGeo, metal); rimM.rotation.x = Math.PI / 2; rimM.position.y = H;
      const bot = new T.Mesh(new T.CircleGeometry(botR, 48), metal); bot.rotation.x = Math.PI / 2; bot.position.y = .002;
      const can = new T.Group(); can.add(body, lid, rimM, bot);
      const pivot = new T.Group(); pivot.add(can);
      const ang = i * Math.PI / 2 + Math.PI / 4;
      pivot.position.set(Math.sin(ang) * .98, 0, Math.cos(ang) * .98);
      pivot.rotation.y = ang;
      body.userData.key = k;
      spin.add(pivot);
      cans.push({ key: k, pivot, can, body, lift: 0 });
    });
    return true;
  };

  /* ---------- framing ---------- */
  let W = 1, Hh = 1;
  const frame = () => {
    const r = stage.getBoundingClientRect(); W = Math.max(1, r.width); Hh = Math.max(1, r.height);
    renderer.setSize(W, Hh, false); cam.aspect = W / Hh;
    const vf = T.MathUtils.degToRad(cam.fov), hf = 2 * Math.atan(Math.tan(vf / 2) * cam.aspect);
    const portrait = cam.aspect < 1, needW = portrait ? 5.1 : 4.35, needH = 3.0;
    const d = Math.max((needW / 2) / Math.tan(hf / 2), (needH / 2) / Math.tan(vf / 2));
    cam.userData.d = d; cam.updateProjectionMatrix();
  };
  frame();
  new ResizeObserver(frame).observe(stage);

  /* ---------- motion state ---------- */
  const S = { tilt: .2, spinVel: 0, baseVel: reduce ? 0 : .32, drag: false, lastX: 0, moved: 0, scroll: 0, px: 0, py: 0, sx: 0, sy: 0 };
  spin.rotation.y = -.35;

  const ray = new T.Raycaster(), ndc = new T.Vector2();
  let hover = null;
  const pick = e => {
    const r = cv.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    const hit = ray.intersectObjects(cans.map(c => c.body), false)[0];
    return hit ? cans.find(c => c.body === hit.object) : null;
  };
  cv.addEventListener('pointerdown', e => { S.drag = true; S.lastX = e.clientX; S.moved = 0; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => {
    const r = cv.getBoundingClientRect(); S.px = (e.clientX - r.left) / r.width - .5; S.py = (e.clientY - r.top) / r.height - .5;
    if (S.drag) { const dx = e.clientX - S.lastX; S.lastX = e.clientX; S.moved += Math.abs(dx); S.spinVel = dx * .012 / Math.max(1 / 60, 1 / 60); spin.rotation.y += dx * .008; }
    else { hover = pick(e); cv.style.cursor = hover ? 'pointer' : 'grab'; }
  });
  const up = e => {
    if (!S.drag) return; S.drag = false;
    if (S.moved < 6) { const c = pick(e); if (c) location.href = `products.html#p-${c.key}`; }
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('pointerleave', () => { hover = null; });
  addEventListener('scroll', () => { S.scroll = Math.min(1, scrollY / innerHeight); }, { passive: true });

  /* ---------- intro: stall pops, cans drop one by one and bounce ---------- */
  const animated = !!window.gsap && !reduce;
  const intro = () => {
    if (!animated || S.played) return; S.played = true;
    gsap.to(world.scale, { x: 1, y: 1, z: 1, duration: .7, ease: 'back.out(1.8)' });
    gsap.fromTo(S, { tilt: .55 }, { tilt: .2, duration: 1.8, ease: 'power3.out' });
    cans.forEach((c, i) => {
      const t = .35 + i * .17;
      gsap.to(c.can.position, { y: 0, duration: 1, delay: t, ease: 'bounce.out' });
      gsap.to(c.can.rotation, { z: 0, duration: 1, delay: t, ease: 'power2.out' });
      gsap.fromTo(c.can.scale, { y: 1, x: 1, z: 1 }, { y: .9, x: 1.06, z: 1.06, duration: .08, delay: t + .45, yoyo: true, repeat: 1, ease: 'power1.out' });
    });
    gsap.fromTo(S, { baseVel: 2.6 }, { baseVel: .32, duration: 2.4, delay: 1.1, ease: 'power2.out' });
  };

  /* ---------- render loop (only while on screen) ---------- */
  let visible = true, last = performance.now();
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) { last = performance.now(); requestAnimationFrame(tick); } }).observe(stage);
  function tick(now) {
    if (!visible) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!S.drag) { S.spinVel += (S.baseVel - S.spinVel) * Math.min(1, dt * 1.6); spin.rotation.y += S.spinVel * dt; }
    S.sx += (S.px - S.sx) * .06; S.sy += (S.py - S.sy) * .06;
    const tilt = S.tilt + S.sy * .12 + S.scroll * .35, d = cam.userData.d * (1 + S.scroll * .1);
    const yaw = S.sx * .25;
    cam.position.set(Math.sin(yaw) * d * Math.cos(tilt), target.y + Math.sin(tilt) * d, Math.cos(yaw) * d * Math.cos(tilt));
    cam.lookAt(target);
    world.position.y = -S.scroll * .6;
    cans.forEach(c => {
      c.lift += ((hover === c ? .16 : 0) - c.lift) * .15;
      c.pivot.position.y = c.lift;
    });
    renderer.render(scene, cam);
    requestAnimationFrame(tick);
  }

  build().then(ok => {
    if (!ok) return;
    stage.classList.add('is-3d');
    frame();
    if (animated) {
      world.scale.setScalar(.01);
      cans.forEach((c, i) => { c.can.position.y = 5.5; c.can.rotation.z = [-.5, .4, -.3, .45][i]; });
      if (window.__bvHero) intro(); else addEventListener('bv:hero', intro, { once: true });
      setTimeout(intro, 4000);
    }
    requestAnimationFrame(tick);
  });
})();

/* "Inside every can" scroll section: one clean 3D can that spins as you scroll,
   swapping to each flavour's 360° label (replaces the generated clip, whose label text was garbled). */
(() => {
  const cv = document.querySelector('[data-boom3d]');
  if (!cv || !window.THREE) return;
  const T = THREE, boom = cv.closest('.boom'), pin = cv.closest('.boom__pin');
  let renderer;
  try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { return; }
  renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.NoToneMapping;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(22, 1, .1, 50);
  const pm = new T.PMREMGenerator(renderer), room = new T.Scene();
  room.background = new T.Color('#eadfca');
  [['#ffffff', 1.8, -5, 3, 4, 2, 6], ['#fff4dc', 1.3, 6, 2, 2, 1.5, 6], ['#ffffff', 1.2, 0, 7, 0, 5, 2]].forEach(([c, k, x, y, z, w, h]) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m);
  });
  scene.environment = pm.fromScene(room, .03).texture;
  scene.add(new T.HemisphereLight(0xfff6e6, 0x9a7a4c, .4));
  const key = new T.DirectionalLight(0xfff1dc, 1.05); key.position.set(-3, 5, 6); scene.add(key);
  const rim = new T.DirectionalLight(0xffe2a8, .8); rim.position.set(4, 2, -3); scene.add(rim);

  const KEYS = ['strawberry', 'watermelon', 'blueberry', 'pineapple'];
  const holder = new T.Group(); scene.add(holder);
  const can = new T.Group(); holder.add(can);
  let body, maps = [], H = 1, cur = -1;
  const loader = new T.TextureLoader();
  const load = u => new Promise(r => loader.load(u, r, undefined, () => r(null)));

  const ready = (async () => {
    const prof = await fetch('assets/3d/profile.json').then(r => r.json()).catch(() => null);
    if (!prof) return false;
    let pts = prof.profile, a = pts.findIndex(p => p[1] > .86), b = pts.length - 1;
    while (b > a && pts[b][1] < .8) b--;
    pts = pts.slice(a, b + 1);
    const yt = pts[0][0], yb = pts[pts.length - 1][0], R = .34;
    H = prof.aspect * 2 * R * (yb - yt);
    const geo = new T.LatheGeometry(pts.slice().reverse().map(p => new T.Vector2(Math.max(.001, p[1] * R), (yb - p[0]) / (yb - yt) * H)), 128);
    maps = await Promise.all(KEYS.map(k => load(`assets/3d/label-${k}.webp`)));
    if (maps.some(m => !m)) return false;
    maps.forEach(m => { m.encoding = T.sRGBEncoding; m.anisotropy = renderer.capabilities.getMaxAnisotropy(); m.wrapS = T.RepeatWrapping; m.offset.set(.25, 1 - yb); m.repeat.set(1, yb - yt); });
    body = new T.Mesh(geo, new T.MeshPhysicalMaterial({ map: maps[0], roughness: .4, metalness: .05, clearcoat: .4, clearcoatRoughness: .28, envMapIntensity: .55 }));
    const metal = new T.MeshStandardMaterial({ color: '#d9dbde', metalness: .95, roughness: .26 });
    const topR = pts[0][1] * R;
    const lid = new T.Mesh(new T.CircleGeometry(topR * .97, 64), metal); lid.rotation.x = -Math.PI / 2; lid.position.y = H - .01;
    const rimM = new T.Mesh(new T.TorusGeometry(topR * .97, .016, 10, 64), metal); rimM.rotation.x = Math.PI / 2; rimM.position.y = H;
    can.add(body, lid, rimM); can.position.y = -H / 2;
    boom.classList.add('is-3d');
    frame();
    return true;
  })();

  let W = 1, Hh = 1;
  function frame() {
    const r = pin.getBoundingClientRect(); W = Math.max(1, r.width); Hh = Math.max(1, r.height);
    renderer.setSize(W, Hh, false); cam.aspect = W / Hh; cam.position.set(0, .25, 9); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix();
    const visH = 2 * Math.tan(T.MathUtils.degToRad(cam.fov / 2)) * 9, visW = visH * cam.aspect;
    const wide = W > Hh * 1.15;
    const want = (wide ? .6 : .32) * visH;            // can height on screen
    holder.scale.setScalar(want / H);
    holder.position.set(wide ? (.64 - .5) * visW : 0, wide ? -visH * .03 : visH * .2, 0);
  }
  new ResizeObserver(frame).observe(pin);

  const st = { s: 0, local: 0, pop: 1 };
  const render = () => {
    if (!body) return;
    const l = st.local;
    can.rotation.y = -Math.PI * 2 * l * 1.15 + .15;
    holder.rotation.z = Math.sin(l * Math.PI * 2) * .07;
    holder.rotation.x = .06;
    can.position.y = -H / 2 + Math.sin(l * Math.PI) * .12;
    can.scale.setScalar(st.pop);
    renderer.render(scene, cam);
  };
  window.BVBoom = (s, local) => {
    st.local = local;
    if (s !== cur && body) {
      cur = s; body.material.map = maps[s]; body.material.needsUpdate = true;
      if (window.gsap) gsap.fromTo(st, { pop: .82 }, { pop: 1, duration: .7, ease: 'back.out(2.2)', onUpdate: render });
    }
    render();
  };
  ready.then(ok => { if (ok && window.BVBoomRefresh) window.BVBoomRefresh(); });
})();
