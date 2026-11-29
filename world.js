/* Night-time 1950s Maine world around the giant robot: sky, terrain, forest, village, lighthouse, mist.
   buildWorld(THREE, scene, { assetBase }) -> { terrain, moonDir, lightDir, heightAt, update(t, dark) } */
(function (global) {
  'use strict';

  var TAU = Math.PI * 2;
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function rng(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hash2(ix, iz) { var h = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453; return h - Math.floor(h); }
  function vnoise(x, z) {
    var ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz;
    var u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
    var a = hash2(ix, iz), b = hash2(ix + 1, iz), c = hash2(ix, iz + 1), d = hash2(ix + 1, iz + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, z, oct) {
    var s = 0, a = 0.5, f = 1, n = 0;
    for (var i = 0; i < oct; i++) { s += a * vnoise(x * f, z * f); n += a; a *= 0.5; f *= 2.03; }
    return s / n;
  }
  function angDist(a, b) { var d = Math.abs(a - b) % TAU; return d > Math.PI ? TAU - d : d; }
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

  global.buildWorld = function (THREE, scene, opts) {
    opts = opts || {};
    var base = opts.assetBase || 'assets/env/';
    var darkables = [];

    // ── Moon direction (matches the photographed moon in the sky texture) ─────
    var MOON_EL = 14.4 * Math.PI / 180;
    var moonAz = Math.atan2(-0.91, -0.42);
    var moonDir = new THREE.Vector3(Math.cos(moonAz) * Math.cos(MOON_EL), Math.sin(MOON_EL), Math.sin(moonAz) * Math.cos(MOON_EL));
    var LIGHT_EL = 34 * Math.PI / 180;
    var lightDir = new THREE.Vector3(Math.cos(moonAz) * Math.cos(LIGHT_EL), Math.sin(LIGHT_EL), Math.sin(moonAz) * Math.cos(LIGHT_EL));

    var FOG_C = new THREE.Color(0x101820);
    scene.fog = new THREE.FogExp2(FOG_C.clone(), 0.0072);

    // ── Sky dome ─────────────────────────────────────────────────────────────
    var skyTex = new THREE.TextureLoader().load(base + 'night-sky.jpg', function () { if (opts.onSkyLoad) opts.onSkyLoad(); });
    skyTex.wrapS = THREE.RepeatWrapping;
    var phiMoon = Math.atan2(moonDir.z, -moonDir.x); if (phiMoon < 0) phiMoon += TAU;
    var skyUni = {
      map: { value: skyTex }, uOff: { value: 0.5996 - phiMoon / TAU }, uGain: { value: 0.48 },
      uFog: { value: FOG_C.clone() }, uDark: { value: 0 }
    };
    var sky = new THREE.Mesh(new THREE.SphereGeometry(450, 64, 32), new THREE.ShaderMaterial({
      uniforms: skyUni, side: THREE.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying vec2 vUv; varying float vY; void main() { vUv = uv; vY = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform sampler2D map; uniform float uOff; uniform float uGain; uniform vec3 uFog; uniform float uDark; varying vec2 vUv; varying float vY;' +
        'void main() { vec3 c = texture2D(map, vec2(vUv.x + uOff, vUv.y)).rgb * uGain;' +
        ' float warm = max(0.0, c.r - c.b); c.r -= warm * 0.7; c.g -= warm * 0.3;' +
        ' c *= vec3(0.85, 0.90, 0.98);' +
        ' c = mix(uFog, max(c, vec3(0.0)), smoothstep(-0.02, 0.14, vY));' +
        ' float up = smoothstep(0.02, 0.65, vY);' +
        ' c = mix(c, uFog * 0.35, up * 0.72);' +
        ' c *= mix(0.85, 0.42, up);' +
        ' gl_FragColor = vec4(c * (1.0 - uDark), 1.0); }'
    }));
    sky.renderOrder = -2;
    scene.add(sky);

    // ── Shown moon — cool silver disc (not a warm sun bloom). Fog-free sprites. ─
    function moonDiscTex() {
      var c = canvas(256, 256), g = c.getContext('2d'), i, j, n;
      g.clearRect(0, 0, 256, 256);
      // base lunar grey — cool, not cream/yellow
      var disc = g.createRadialGradient(108, 108, 6, 128, 128, 78);
      disc.addColorStop(0.00, '#e8edf4');
      disc.addColorStop(0.45, '#c5ceda');
      disc.addColorStop(0.82, '#9aa7b8');
      disc.addColorStop(1.00, '#7e8b9c');
      g.beginPath(); g.arc(128, 128, 78, 0, TAU); g.fillStyle = disc; g.fill();
      // maria / craters
      g.globalCompositeOperation = 'multiply';
      [[118,130,28,'rgba(90,100,120,0.35)'],[155,112,16,'rgba(85,95,115,0.4)'],
        [100,108,12,'rgba(70,80,100,0.38)'],[145,155,10,'rgba(80,90,110,0.35)'],
        [168,140,7,'rgba(70,78,95,0.4)'],[112,158,8,'rgba(75,85,105,0.32)']].forEach(function (r) {
        g.fillStyle = r[3]; g.beginPath(); g.arc(r[0], r[1], r[2], 0, TAU); g.fill();
      });
      // fine crater speckles
      for (i = 0; i < 40; i++) {
        n = (Math.sin(i * 12.9898) * 43758.5453); n = n - Math.floor(n);
        var n2 = (Math.sin(i * 78.233) * 43758.5453); n2 = n2 - Math.floor(n2);
        var px = 128 + (n - 0.5) * 130, py = 128 + (n2 - 0.5) * 130;
        if ((px - 128) * (px - 128) + (py - 128) * (py - 128) > 70 * 70) continue;
        g.fillStyle = 'rgba(60,70,90,' + (0.15 + n * 0.25) + ')';
        g.beginPath(); g.arc(px, py, 1 + n2 * 3, 0, TAU); g.fill();
      }
      // soft terminator — gibbous, not a full lamp
      var term = g.createRadialGradient(168, 120, 10, 168, 120, 120);
      term.addColorStop(0.00, 'rgba(18,24,40,0)');
      term.addColorStop(0.45, 'rgba(18,24,40,0.15)');
      term.addColorStop(1.00, 'rgba(12,16,28,0.72)');
      g.globalCompositeOperation = 'source-over';
      g.fillStyle = term; g.beginPath(); g.arc(128, 128, 78, 0, TAU); g.fill();
      // thin cool rim light on the lit limb
      g.strokeStyle = 'rgba(210,220,235,0.55)'; g.lineWidth = 2.5;
      g.beginPath(); g.arc(128, 128, 76.5, -1.1, 1.35); g.stroke();
      return new THREE.CanvasTexture(c);
    }
    function moonHaloTex() {
      var c = canvas(256, 256), g = c.getContext('2d');
      var grd = g.createRadialGradient(128, 128, 50, 128, 128, 128);
      // cool, quiet halo — no warm solar bloom
      grd.addColorStop(0.00, 'rgba(180,195,220,0.28)');
      grd.addColorStop(0.40, 'rgba(140,160,190,0.10)');
      grd.addColorStop(1.00, 'rgba(100,130,170,0)');
      g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
      return new THREE.CanvasTexture(c);
    }
    var moonMat = new THREE.SpriteMaterial({
      map: moonDiscTex(), color: 0xffffff, transparent: true, depthWrite: false,
      fog: false, opacity: 1
    });
    var moonGlowMat = new THREE.SpriteMaterial({
      map: moonHaloTex(), color: 0xb8c8e0, transparent: true, depthWrite: false,
      fog: false, blending: THREE.NormalBlending, opacity: 0.75
    });
    var moonSpr = new THREE.Sprite(moonMat);
    var moonGlow = new THREE.Sprite(moonGlowMat);
    moonSpr.position.copy(moonDir).multiplyScalar(420);
    moonGlow.position.copy(moonDir).multiplyScalar(418);
    moonSpr.scale.set(22, 22, 1);   // readable disc, not a dominating sun
    moonGlow.scale.set(40, 40, 1);
    moonSpr.renderOrder = -1; moonGlow.renderOrder = -1;
    scene.add(moonGlow); scene.add(moonSpr);
    // ── Distant ridge silhouettes, hazier with distance ───────────────────────
    var ridgeMats = [];
    [
      { r: 400, h: 62, k: 0.020, mix: 0.18, seed: 3 },
      { r: 340, h: 48, k: 0.028, mix: 0.36, seed: 8 },
      { r: 285, h: 36, k: 0.037, mix: 0.56, seed: 14 }
    ].forEach(function (L, li) {
      var SEG = 320, pos = [], col = [], idx = [];
      var far = new THREE.Color(0x4a5d78), near = new THREE.Color(0x141c28);
      var base = far.clone().lerp(near, L.mix), topC = base.clone().lerp(FOG_C, 0.45);
      for (var i = 0; i <= SEG; i++) {
        var th = i / SEG * TAU, cx = Math.cos(th), cz = Math.sin(th);
        var n = fbm(cx * L.k * L.r + L.seed, cz * L.k * L.r - L.seed, 5);
        var rg = 1 - Math.abs(2 * fbm(cx * L.k * L.r * 1.7 - L.seed, cz * L.k * L.r * 1.7 + 3, 4) - 1);
        var open = 0.45 + 0.55 * smooth(0.0, 1.2, angDist(th, moonAz));
        var hh = (6 + (n * 0.55 + Math.pow(rg, 1.5) * 0.9) * L.h) * open;
        pos.push(cx * L.r, -40, cz * L.r, cx * L.r, hh, cz * L.r);
        col.push(base.r, base.g, base.b, topC.r, topC.g, topC.b);
        if (i < SEG) { var b = i * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
      }
      var rgeo = new THREE.BufferGeometry();
      rgeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      rgeo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      rgeo.setIndex(idx);
      var rm = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false });
      var rmesh = new THREE.Mesh(rgeo, rm);
      rmesh.renderOrder = -1; rmesh.frustumCulled = false;
      scene.add(rmesh); ridgeMats.push(rm);
    });

    // ── Height field: flat meadow around the track, rolling hills, misty ridges ──
    var pads = [];
    function H0(x, z) {
      var d = Math.sqrt(x * x + z * z), a = Math.atan2(z, x);
      var valley = 1 - smooth(0.0, 1.0, angDist(a, moonAz));
      var n1 = fbm(x * 0.03 + 11, z * 0.03 + 5, 4);
      var hills = smooth(24, 40, d) * (0.8 + n1 * 6.5) * (1 - 0.55 * valley);
      var ridge = 1 - Math.abs(2 * fbm(x * 0.011 - 4, z * 0.011 + 9, 4) - 1);
      var mt = smooth(55, 118, d) * (Math.pow(ridge, 1.6) * 36 + n1 * 8) * (1 - 0.82 * valley);
      return (hills + mt) * (1 - smooth(135, 170, d));
    }
    function heightAt(x, z) {
      var h = H0(x, z);
      for (var i = 0; i < pads.length; i++) {
        var p = pads[i], dd = Math.sqrt((x - p.x) * (x - p.x) + (z - p.z) * (z - p.z));
        h += (p.h - h) * (1 - smooth(p.r, p.r + p.fall, dd));
      }
      return h;
    }
    function addPad(x, z, r) { pads.push({ x: x, z: z, r: r, fall: 5, h: H0(x, z) }); }
    function nearPad(x, z, extra) {
      for (var i = 0; i < pads.length; i++) {
        var p = pads[i]; if (Math.hypot(x - p.x, z - p.z) < p.r + extra) return true;
      }
      return false;
    }

    // ── Placements (polar angle, radius, kind) ────────────────────────────────
    var places = [
      { k: 'farm',   a: -1.25, r: 40, wall: 'white',  roof: 0x33363d, ridgeX: true,  floors: 2, porch: true, antenna: true },
      { k: 'barn',   a: -1.42, r: 47 },
      { k: 'farm',   a: -0.95, r: 35, wall: 'butter', roof: 0x40302c, ridgeX: false, floors: 2, porch: false, chimney: true },
      { k: 'church', a: -0.55, r: 47 },
      { k: 'farm',   a: -0.78, r: 41, wall: 'sage',   roof: 0x2e3238, ridgeX: true,  floors: 1, porch: true },
      { k: 'farm',   a: -2.75, r: 41, wall: 'blue',   roof: 0x3a3a42, ridgeX: true,  floors: 2, porch: true },
      { k: 'barn',   a: -2.95, r: 49 },
      { k: 'farm',   a: -3.1,  r: 36, wall: 'white',  roof: 0x3b2f2c, ridgeX: false, floors: 2, porch: false, antenna: true },
      { k: 'farm',   a: 2.35,  r: 38, wall: 'butter', roof: 0x2e3238, ridgeX: true,  floors: 2, porch: true },
      { k: 'farm',   a: 2.1,   r: 45, wall: 'white',  roof: 0x40302c, ridgeX: false, floors: 1, porch: false },
      { k: 'farm',   a: 0.85,  r: 42, wall: 'sage',   roof: 0x33363d, ridgeX: true,  floors: 2, porch: true, antenna: true },
      { k: 'light',  a: -1.94,  r: 74 }
    ];
    var placeCache = [];
    places.forEach(function (p) {
      var x = Math.cos(p.a) * p.r, z = Math.sin(p.a) * p.r;
      var pr = p.k === 'barn' ? 4.6 : p.k === 'church' ? 4.4 : p.k === 'light' ? 9 : 3.4;
      addPad(x, z, pr);
      placeCache.push({ p: p, x: x, z: z, pr: pr, sc: p.k === 'light' ? 1.9 : p.k === 'church' ? 1.35 : 1.3 });
    });

    // ── Terrain mesh ─────────────────────────────────────────────────────────
    var SIZE = 360, SEG = 240;
    var tg = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG);
    tg.rotateX(-Math.PI / 2);
    var tp = tg.attributes.position;
    for (var i = 0; i < tp.count; i++) tp.setY(i, heightAt(tp.getX(i), tp.getZ(i)));
    tg.computeVertexNormals();
    var tn = tg.attributes.normal, colArr = new Float32Array(tp.count * 3);
    var cMeadow = new THREE.Color(0.075, 0.13, 0.12), cForest = new THREE.Color(0.035, 0.07, 0.065),
        cRock = new THREE.Color(0.16, 0.18, 0.21), cTmp = new THREE.Color();
    for (var vi = 0; vi < tp.count; vi++) {
      var vx = tp.getX(vi), vz = tp.getZ(vi), vh = tp.getY(vi), ny = tn.getY(vi);
      var fm = fbm(vx * 0.045 + 3, vz * 0.045 - 8, 3);
      cTmp.copy(cMeadow).lerp(cForest, smooth(0.42, 0.58, fm));
      var rockK = Math.max(smooth(0.86, 0.6, ny), smooth(24, 38, vh) * 0.8);
      cTmp.lerp(cRock, rockK);
      var gr = 0.9 + 0.2 * vnoise(vx * 0.9, vz * 0.9);
      colArr[vi * 3] = cTmp.r * gr; colArr[vi * 3 + 1] = cTmp.g * gr; colArr[vi * 3 + 2] = cTmp.b * gr;
    }
    tg.setAttribute('color', new THREE.BufferAttribute(colArr, 3));

    var gc = canvas(256, 256), gx = gc.getContext('2d'), gr0 = rng(3);
    gx.fillStyle = '#b5b5b5'; gx.fillRect(0, 0, 256, 256);
    for (var gi = 0; gi < 5200; gi++) {
      var l = 120 + Math.floor(gr0() * 120);
      gx.strokeStyle = 'rgba(' + l + ',' + l + ',' + l + ',0.55)';
      gx.lineWidth = 1 + gr0();
      var sx = gr0() * 256, sy = gr0() * 256;
      gx.beginPath(); gx.moveTo(sx, sy); gx.lineTo(sx + (gr0() - 0.5) * 3, sy - 3 - gr0() * 7); gx.stroke();
    }
    var grassTex = new THREE.CanvasTexture(gc);
    grassTex.wrapS = grassTex.wrapT = THREE.RepeatWrapping;
    grassTex.repeat.set(110, 110);
    grassTex.anisotropy = 8;
    var terrain = new THREE.Mesh(tg, new THREE.MeshStandardMaterial({
      color: 0xffffff, vertexColors: true, map: grassTex, roughness: 1, metalness: 0
    }));
    terrain.name = 'sceneFloor';
    terrain.receiveShadow = true;
    scene.add(terrain);

    // ── Conifers ─────────────────────────────────────────────────────────────
    function branchTexture() {
      var c = canvas(256, 256), g = c.getContext('2d'), r = rng(11);
      g.lineCap = 'round';
      g.strokeStyle = '#33261a'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(128, 256); g.lineTo(128, 6); g.stroke();
      for (var n = 0; n < 1500; n++) {
        var f = Math.pow(r(), 0.85), y = 250 - f * 244;
        var prof = Math.pow(Math.sin(Math.PI * (0.06 + 0.88 * (1 - f * 0.92))), 0.9);
        var side = r() < 0.5 ? -1 : 1, L = (24 + r() * 100) * prof + 4;
        var ang = (30 + r() * 32) * Math.PI / 180;
        var x1 = 128 + side * Math.sin(ang) * L, y1 = y - Math.cos(ang) * L * 0.5;
        var lum = 9 + r() * 13 + f * 5;
        g.strokeStyle = 'hsl(' + (140 + r() * 24) + ',' + (28 + r() * 14) + '%,' + lum + '%)';
        g.lineWidth = 1.6 + r() * 1.8;
        g.beginPath(); g.moveTo(128 + side * 2, y); g.lineTo(x1, y1); g.stroke();
        g.lineWidth = 1;
        for (var k = 0; k < 3; k++) {
          var tt = 0.35 + 0.3 * k, bx = lerp(128, x1, tt), by = lerp(y, y1, tt);
          g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + side * 7 + (r() - 0.5) * 6, by - 8 - r() * 5); g.stroke();
        }
      }
      var t = new THREE.CanvasTexture(c);
      t.anisotropy = 4;
      return t;
    }
    var twigTex = branchTexture();

    function buildConifer(seed, fat) {
      var r = rng(seed), pos = [], nor = [], uv = [], col = [], idx = [];
      var tiers = 20;
      for (var i = 0; i < tiers; i++) {
        var t = i / (tiers - 1);
        var y0 = 0.1 + 0.88 * t;
        var R = fat * Math.pow(1 - t, 0.92) + 0.035;
        var K = 6 + Math.round(5 * (1 - t));
        var phase = r() * TAU;
        for (var k = 0; k < K; k++) {
          var ang = phase + (k / K + (r() - 0.5) * 0.12) * TAU;
          var ca = Math.cos(ang), sa = Math.sin(ang);
          var L = R * (1.0 + r() * 0.25), hw = R * (0.55 + r() * 0.12);
          var droop = lerp(0.24, -0.4, t * t) * L;
          var shade = (0.2 + 0.16 * Math.pow(t, 0.7)) * (0.85 + r() * 0.3);
          var base = pos.length / 3;
          var segs = [0, 0.5, 1], wm = [0.55, 1.0, 0.75];
          for (var s = 0; s < 3; s++) {
            var rr = lerp(0.03, L, segs[s]);
            var yy = y0 - (s === 0 ? 0 : s === 1 ? -0.01 * L + droop * 0.25 : droop);
            var cx = ca * rr, cz = sa * rr, w = hw * wm[s];
            var nx = ca * 0.8, ny = 0.45, nz = sa * 0.8, nl = Math.hypot(nx, ny, nz);
            for (var sd = 0; sd < 2; sd++) {
              var sgn = sd === 0 ? -1 : 1;
              pos.push(cx - sa * w * sgn, yy, cz + ca * w * sgn);
              nor.push(nx / nl, ny / nl, nz / nl);
              uv.push(sd, segs[s]);
              col.push(shade, shade, shade);
            }
          }
          for (var q = 0; q < 2; q++) {
            var a0 = base + q * 2;
            idx.push(a0, a0 + 1, a0 + 2, a0 + 1, a0 + 3, a0 + 2);
          }
        }
      }
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      g.setIndex(idx);
      return g;
    }
    var foliageMat = new THREE.MeshStandardMaterial({
      map: twigTex, alphaTest: 0.5, side: THREE.DoubleSide, vertexColors: true, roughness: 0.95, metalness: 0
    });
    var trunkGeo = new THREE.CylinderGeometry(0.008, 0.026, 0.9, 5, 1, true);
    trunkGeo.translate(0, 0.45, 0);
    var trunkMat = new THREE.MeshStandardMaterial({ color: 0x120d09, roughness: 1 });

    var treeKinds = [{ geo: buildConifer(21, 0.36), list: [] }, { geo: buildConifer(77, 0.46), list: [] }];
    var rt = rng(5), placed = 0;
    for (var tries = 0; tries < 22000 && placed < 3000; tries++) {
      var ta = rt() * TAU, td = 27 + Math.pow(rt(), 0.9) * 105;
      var tx = Math.cos(ta) * td, tz = Math.sin(ta) * td;
      if (nearPad(tx, tz, 3.2)) continue;
      var valleyK = 1 - smooth(0.0, 0.55, angDist(ta, moonAz));
      if (td > 62 && rt() < valleyK * 0.85) continue;
      var tf = fbm(tx * 0.045 + 3, tz * 0.045 - 8, 3);
      if (tf < 0.43 && rt() > 0.1) continue;
      var th = heightAt(tx, tz);
      if (th > 32) continue;
      if (td < 38 && rt() > smooth(27, 38, td)) continue;
      var sc = (3.3 + rt() * 2.4) * (1 + smooth(55, 130, td) * 0.65) * (1 - 0.35 * smooth(20, 34, th));
      treeKinds[rt() < 0.5 ? 0 : 1].list.push({ x: tx, y: th - 0.08, z: tz, s: sc, ry: rt() * TAU, sq: 0.8 + rt() * 0.35, tint: rt() });
      placed++;
    }
    var dummy = new THREE.Object3D(), tcol = new THREE.Color();
    treeKinds.forEach(function (kind) {
      var n = kind.list.length;
      var im = new THREE.InstancedMesh(kind.geo, foliageMat, n);
      var tm = new THREE.InstancedMesh(trunkGeo, trunkMat, n);
      kind.list.forEach(function (it, ii) {
        dummy.position.set(it.x, it.y, it.z);
        dummy.rotation.set(0, it.ry, 0);
        dummy.scale.set(it.s * it.sq, it.s, it.s * it.sq);
        dummy.updateMatrix();
        im.setMatrixAt(ii, dummy.matrix);
        tm.setMatrixAt(ii, dummy.matrix);
        tcol.setRGB(0.6 + it.tint * 0.3, 0.72 + it.tint * 0.2, 0.7 + it.tint * 0.26);
        im.setColorAt(ii, tcol);
      });
      im.frustumCulled = false; tm.frustumCulled = false;
      scene.add(im, tm);
    });

    // ── Boulders ─────────────────────────────────────────────────────────────
    var rockGeo = new THREE.IcosahedronGeometry(1, 2), rp = rockGeo.attributes.position;
    for (var ri = 0; ri < rp.count; ri++) {
      var rx = rp.getX(ri), ry = rp.getY(ri), rz = rp.getZ(ri), k2 = 0.78 + 0.5 * vnoise(rx * 2.1 + 3, rz * 2.1 + ry * 2.1);
      rp.setXYZ(ri, rx * k2, ry * k2 * 0.7, rz * k2);
    }
    rockGeo.computeVertexNormals();
    var rockMesh = new THREE.InstancedMesh(rockGeo, new THREE.MeshStandardMaterial({ color: 0x2c343c, roughness: 1 }), 70);
    var rr2 = rng(31), rc = 0;
    for (var rtries = 0; rtries < 600 && rc < 70; rtries++) {
      var ra = rr2() * TAU, rd = 25.5 + rr2() * 30, rx2 = Math.cos(ra) * rd, rz2 = Math.sin(ra) * rd;
      if (nearPad(rx2, rz2, 1)) continue;
      var rs = 0.18 + rr2() * rr2() * 0.9;
      dummy.position.set(rx2, heightAt(rx2, rz2) + rs * 0.12, rz2);
      dummy.rotation.set(rr2(), rr2() * TAU, rr2() * 0.4);
      dummy.scale.set(rs * (1 + rr2()), rs, rs * (1 + rr2()));
      dummy.updateMatrix();
      rockMesh.setMatrixAt(rc++, dummy.matrix);
    }
    rockMesh.count = rc;
    rockMesh.frustumCulled = false;
    scene.add(rockMesh);

    // ── Meadow grass tufts (crossed alpha cards) ──────────────────────────────
    var grC = canvas(128, 128), grG = grC.getContext('2d'), grR = rng(17);
    grG.lineCap = 'round';
    for (var bl = 0; bl < 90; bl++) {
      var bx = 14 + grR() * 100, tip = 6 + grR() * 80, lean = (grR() - 0.5) * 46;
      grG.strokeStyle = 'hsl(' + (100 + grR() * 35) + ',' + (24 + grR() * 14) + '%,' + (9 + grR() * 10) + '%)';
      grG.lineWidth = 1 + grR() * 1.4;
      grG.beginPath(); grG.moveTo(bx, 128); grG.quadraticCurveTo(bx + lean * 0.3, 128 - (128 - tip) * 0.55, bx + lean, tip); grG.stroke();
    }
    var grassCardTex = new THREE.CanvasTexture(grC);
    var tuftGeo = new THREE.BufferGeometry(), tp2 = [], tu2 = [], tn2 = [], ti2 = [];
    [0, Math.PI / 2].forEach(function (rot, q) {
      var cx = Math.cos(rot) * 0.5, cz = Math.sin(rot) * 0.5, b0 = q * 4;
      tp2.push(-cx, 0, -cz, cx, 0, cz, -cx, 1, -cz, cx, 1, cz);
      tu2.push(0, 0, 1, 0, 0, 1, 1, 1);
      for (var nn = 0; nn < 4; nn++) tn2.push(0, 1, 0);
      ti2.push(b0, b0 + 1, b0 + 2, b0 + 1, b0 + 3, b0 + 2);
    });
    tuftGeo.setAttribute('position', new THREE.Float32BufferAttribute(tp2, 3));
    tuftGeo.setAttribute('normal', new THREE.Float32BufferAttribute(tn2, 3));
    tuftGeo.setAttribute('uv', new THREE.Float32BufferAttribute(tu2, 2));
    tuftGeo.setIndex(ti2);
    var TUFTS = 50000;
    var tuftMesh = new THREE.InstancedMesh(tuftGeo, new THREE.MeshStandardMaterial({ map: grassCardTex, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 1 }), TUFTS);
    var rg2 = rng(23), tc2 = 0, tcol2 = new THREE.Color();
    for (var gt = 0; gt < 90000 && tc2 < TUFTS; gt++) {
      var ga = rg2() * TAU, gd = Math.sqrt(26 + rg2() * (58 * 58 - 26)), gx2 = Math.cos(ga) * gd, gz2 = Math.sin(ga) * gd;
      if (nearPad(gx2, gz2, 0.5)) continue;
      if (fbm(gx2 * 0.045 + 3, gz2 * 0.045 - 8, 3) > 0.6 && rg2() > 0.3) continue;
      var gs2 = (0.14 + rg2() * 0.2) * (1 + gd / 90);
      dummy.position.set(gx2, heightAt(gx2, gz2) - 0.01, gz2);
      dummy.rotation.set(0, rg2() * TAU, 0);
      dummy.scale.set(gs2 * 0.95, gs2 * 0.62, gs2 * 0.95);
      dummy.updateMatrix();
      tuftMesh.setMatrixAt(tc2, dummy.matrix);
      var gv = 0.34 + rg2() * 0.14; tcol2.setRGB(gv * 0.9, gv, gv * 0.92);
      tuftMesh.setColorAt(tc2, tcol2);
      tc2++;
    }
    tuftMesh.count = tc2;
    tuftMesh.frustumCulled = false;
    scene.add(tuftMesh);

    // ── Building textures and materials ───────────────────────────────────────
    function clapTexture(hex, vertical) {
      var c = canvas(128, 128), g = c.getContext('2d'), n = 8, step = 128 / n;
      g.fillStyle = hex; g.fillRect(0, 0, 128, 128);
      for (var i = 0; i < n; i++) {
        var grad = g.createLinearGradient(0, i * step, 0, (i + 1) * step);
        grad.addColorStop(0, 'rgba(255,255,255,0.22)'); grad.addColorStop(0.18, 'rgba(255,255,255,0)');
        grad.addColorStop(0.85, 'rgba(0,0,0,0)'); grad.addColorStop(1, 'rgba(0,0,0,0.38)');
        g.fillStyle = grad; g.fillRect(0, i * step, 128, step);
      }
      var rn = rng(4);
      for (var j = 0; j < 400; j++) { g.fillStyle = 'rgba(0,0,0,' + rn() * 0.05 + ')'; g.fillRect(rn() * 128, rn() * 128, 10 + rn() * 30, 1); }
      var t = new THREE.CanvasTexture(c);
      t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
      if (vertical) t.rotation = Math.PI / 2;
      return t;
    }
    var WALLS = { white: '#d9d6cb', butter: '#d4c27c', sage: '#9fb09a', blue: '#8fa3b8', red: '#8a2a22' };
    var wallMats = {};
    function wallMat(name) {
      return wallMats[name] || (wallMats[name] = new THREE.MeshStandardMaterial({ map: clapTexture(WALLS[name]), roughness: 0.9 }));
    }
    var roofTexC = canvas(128, 128), rg = roofTexC.getContext('2d'), rn2 = rng(8);
    rg.fillStyle = '#9a9a9a'; rg.fillRect(0, 0, 128, 128);
    for (var rrw = 0; rrw < 8; rrw++) {
      for (var rcl = 0; rcl < 8; rcl++) {
        var off = (rrw % 2) * 8, lm = 140 + rn2() * 60;
        rg.fillStyle = 'rgb(' + lm + ',' + lm + ',' + lm + ')'; rg.fillRect(rcl * 16 + off, rrw * 16, 15, 14);
      }
    }
    var roofTex = new THREE.CanvasTexture(roofTexC);
    roofTex.wrapS = roofTex.wrapT = THREE.RepeatWrapping;
    var roofMats = {};
    function roofMat(hex) { return roofMats[hex] || (roofMats[hex] = new THREE.MeshStandardMaterial({ color: hex, map: roofTex, roughness: 0.85 })); }
    var trimMat = new THREE.MeshStandardMaterial({ color: 0xe4e1d6, roughness: 0.8 });
    var brickMat = new THREE.MeshStandardMaterial({ color: 0x6e3b30, roughness: 1 });
    var darkMat = new THREE.MeshStandardMaterial({ color: 0x1b1d22, roughness: 0.9 });

    function windowTexture(lit, arch) {
      var c = canvas(96, 144), g = c.getContext('2d');
      g.fillStyle = '#ebe8de'; g.fillRect(0, 0, 96, 144);
      var gl = g.createLinearGradient(0, 8, 0, 136);
      if (lit) { gl.addColorStop(0, '#ffe2a0'); gl.addColorStop(1, '#e79a3c'); } else { gl.addColorStop(0, '#26384f'); gl.addColorStop(1, '#0d1620'); }
      g.fillStyle = gl; g.fillRect(8, 8, 80, 128);
      if (lit) { g.fillStyle = 'rgba(70,30,10,0.35)'; g.fillRect(8, 8, 80, 18); }
      else { g.fillStyle = 'rgba(160,190,230,0.14)'; g.beginPath(); g.moveTo(8, 8); g.lineTo(52, 8); g.lineTo(8, 70); g.fill(); }
      g.fillStyle = '#ebe8de'; g.fillRect(45, 8, 6, 128);
      g.fillRect(8, 48, 80, 5); g.fillRect(8, 92, 80, 5);
      return new THREE.CanvasTexture(c);
    }
    var winLit = new THREE.MeshBasicMaterial({ map: windowTexture(true) });
    var winLit2 = new THREE.MeshBasicMaterial({ map: windowTexture(true), color: 0xcfa070 });
    var winOff = new THREE.MeshStandardMaterial({ map: windowTexture(false), roughness: 0.3, metalness: 0.2 });
    darkables.push(winLit, winLit2);
    var shutterMat = new THREE.MeshStandardMaterial({ color: 0x24402f, roughness: 0.9 });
    var doorMat = new THREE.MeshStandardMaterial({ color: 0x6b1f1c, roughness: 0.8 });

    function scaleBoxUV(geo, w, h, d, unit) {
      var uv = geo.attributes.uv;
      var sizes = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
      for (var i = 0; i < uv.count; i++) {
        var sz = sizes[Math.floor(i / 4)];
        uv.setXY(i, uv.getX(i) * sz[0] / unit, uv.getY(i) * sz[1] / unit);
      }
      return geo;
    }
    function texBox(w, h, d, mat, unit) {
      return new THREE.Mesh(scaleBoxUV(new THREE.BoxGeometry(w, h, d), w, h, d, unit || 0.5), mat);
    }
    function plane(w, h, mat, x, y, z, ry) {
      var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
      m.position.set(x, y, z); m.rotation.y = ry || 0;
      return m;
    }
    function gableShape(span, rh, y0, mat, unit) {
      var sh = new THREE.Shape();
      sh.moveTo(-span / 2, 0); sh.lineTo(span / 2, 0); sh.lineTo(0, rh); sh.lineTo(-span / 2, 0);
      var geo = new THREE.ShapeGeometry(sh), uv = geo.attributes.uv, pp = geo.attributes.position;
      for (var i = 0; i < uv.count; i++) uv.setXY(i, pp.getX(i) / unit, pp.getY(i) / unit);
      var m = new THREE.Mesh(geo, mat); m.position.y = y0;
      return m;
    }
    // Pitched roof over a W (x) by D (z) body, ridge along x
    function roofAlongX(W, D, wh, rh, rmat, wmat) {
      var g = new THREE.Group(), oh = 0.1, half = D / 2, th = Math.atan2(rh, half);
      var s = half + oh, L = s / Math.cos(th), yPeak = wh + rh, yEdge = wh + rh * (1 - s / half);
      [1, -1].forEach(function (sg) {
        var slab = texBox(W + oh * 2, 0.05, L + 0.04, rmat, 0.5);
        slab.position.set(0, (yPeak + yEdge) / 2 + 0.02, sg * s / 2);
        slab.rotation.x = sg * th;
        g.add(slab);
      });
      [1, -1].forEach(function (sg) {
        var gb = gableShape(D, rh, wh, wmat, 0.5);
        gb.rotation.y = sg * Math.PI / 2; gb.position.x = sg * (W / 2 + 0.002);
        g.add(gb);
      });
      return g;
    }

    function makeHouse(o, rand) {
      var g = new THREE.Group();
      var W = o.ridgeX ? 2.1 : 1.5, D = o.ridgeX ? 1.35 : 1.9;
      var wh = 0.74 * o.floors + 0.1, rh = (o.ridgeX ? D : W) * 0.34;
      var wm = wallMat(o.wall), rm = roofMat(o.roof);
      var body = texBox(W, wh, D, wm, 0.5); body.position.y = wh / 2; g.add(body);
      var found = texBox(W + 0.04, 0.12, D + 0.04, brickMat, 0.5); found.position.y = 0.06; g.add(found);
      var roofGroup;
      if (o.ridgeX) roofGroup = roofAlongX(W, D, wh, rh, rm, wm);
      else { roofGroup = roofAlongX(D, W, wh, rh, rm, wm); roofGroup.rotation.y = Math.PI / 2; }
      g.add(roofGroup);
      if (o.chimney !== false) {
        var ch = texBox(0.2, rh + 0.5, 0.2, brickMat, 0.4);
        ch.position.set(o.ridgeX ? W * 0.28 : 0.3, wh + (rh + 0.5) * 0.4, o.ridgeX ? 0 : -D * 0.15); g.add(ch);
        var cap = texBox(0.26, 0.04, 0.26, trimMat, 0.4); cap.position.set(ch.position.x, ch.position.y + (rh + 0.5) / 2, ch.position.z); g.add(cap);
      }
      function win(x, y, z, ry, lit) {
        var m = lit ? (rand() < 0.5 ? winLit : winLit2) : winOff;
        var wd = plane(0.2, 0.3, m, x, y, z, ry); g.add(wd);
        if (o.shutters !== false) {
          var nx = Math.cos(ry || 0), nz = -Math.sin(ry || 0);
          [-1, 1].forEach(function (sg) {
            g.add(plane(0.06, 0.3, shutterMat, x + nx * sg * 0.14, y, z + nz * sg * 0.14, ry));
          });
        }
      }
      var litP = o.lit === undefined ? 0.55 : o.lit;
      var fz = D / 2 + 0.006;
      var nCol = o.ridgeX ? 4 : 2;
      for (var fl = 0; fl < o.floors; fl++) {
        var wy = 0.52 + fl * 0.74;
        for (var c = 0; c < nCol; c++) {
          var wx = (c - (nCol - 1) / 2) * (W / nCol) * 0.92;
          if (fl === 0 && ((o.ridgeX && c === 1) || (!o.ridgeX && c === 0)) && o.floors > 0) {
            g.add(plane(0.24, 0.5, doorMat, wx, 0.31, fz, 0));
            continue;
          }
          win(wx, wy, fz, 0, rand() < litP);
        }
        for (var sc = 0; sc < 2; sc++) {
          var depthCols = o.ridgeX ? 2 : 3;
          for (var dz = 0; dz < depthCols; dz++) {
            var zz = (dz - (depthCols - 1) / 2) * (D / depthCols) * 0.9;
            win(sc ? -W / 2 - 0.006 : W / 2 + 0.006, wy, zz, sc ? -Math.PI / 2 : Math.PI / 2, rand() < litP * 0.8);
          }
        }
      }
      if (o.porch) {
        var pw = o.ridgeX ? W * 0.55 : W * 0.9, pd = 0.46;
        var floor = texBox(pw, 0.06, pd, trimMat, 0.5); floor.position.set(0, 0.07, D / 2 + pd / 2); g.add(floor);
        var proof = texBox(pw + 0.12, 0.04, pd + 0.16, rm, 0.5);
        proof.position.set(0, 0.74, D / 2 + pd / 2 + 0.04); proof.rotation.x = 0.14; g.add(proof);
        [-1, 1].forEach(function (sg) {
          [0.04, pd - 0.04].forEach(function (pz) {
            var post = texBox(0.045, 0.66, 0.045, trimMat, 0.5);
            post.position.set(sg * (pw / 2 - 0.04), 0.4, D / 2 + pz); g.add(post);
          });
        });
      }
      if (o.antenna) {
        var ax = o.ridgeX ? -W * 0.25 : -0.25, ay = wh + rh;
        var mast = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.6, 4), darkMat); mast.position.set(ax, ay + 0.3, 0); g.add(mast);
        for (var ai = 0; ai < 4; ai++) {
          var bar = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.36 - ai * 0.05, 4), darkMat);
          bar.rotation.z = Math.PI / 2; bar.rotation.y = 0.3; bar.position.set(ax, ay + 0.2 + ai * 0.1, 0); g.add(bar);
        }
      }
      return g;
    }

    function makeBarn() {
      var g = new THREE.Group(), Dep = 2.7, W = 2.0;
      var prof = [[-1, 0], [1, 0], [1, 0.92], [0.64, 1.42], [0, 1.8], [-0.64, 1.42], [-1, 0.92]];
      var sh = new THREE.Shape();
      prof.forEach(function (p, i) { i ? sh.lineTo(p[0], p[1]) : sh.moveTo(p[0], p[1]); });
      var barnTexC = canvas(128, 128), bg = barnTexC.getContext('2d'), brn = rng(9);
      bg.fillStyle = '#7d2820'; bg.fillRect(0, 0, 128, 128);
      for (var bi = 0; bi < 16; bi++) {
        bg.fillStyle = 'rgba(0,0,0,0.28)'; bg.fillRect(bi * 8, 0, 1.5, 128);
        bg.fillStyle = 'rgba(255,255,255,0.05)'; bg.fillRect(bi * 8 + 2, 0, 1, 128);
      }
      for (var bj = 0; bj < 300; bj++) { bg.fillStyle = 'rgba(0,0,0,' + brn() * 0.07 + ')'; bg.fillRect(brn() * 128, brn() * 128, 1, 8 + brn() * 20); }
      var barnTex = new THREE.CanvasTexture(barnTexC);
      barnTex.wrapS = barnTex.wrapT = THREE.RepeatWrapping; barnTex.repeat.set(1.6, 1.6);
      var body = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: Dep, bevelEnabled: false }), new THREE.MeshStandardMaterial({ map: barnTex, roughness: 0.95 }));
      body.position.z = -Dep / 2; g.add(body);
      var metal = new THREE.MeshStandardMaterial({ color: 0x4d535c, roughness: 0.55, metalness: 0.5 });
      for (var pi = 2; pi < prof.length; pi++) {
        var a = prof[pi - 1], b = prof[pi];
        if (pi === 2 || pi === 3 || pi === 4 || pi === 5) {
          var p0 = prof[pi - 1], p1 = prof[pi], dx = p1[0] - p0[0], dy = p1[1] - p0[1], len = Math.hypot(dx, dy);
          var slab = new THREE.Mesh(new THREE.BoxGeometry(len + 0.04, 0.035, Dep + 0.14), metal);
          slab.position.set((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 + 0.015, 0);
          slab.rotation.z = Math.atan2(dy, dx);
          var nrm = new THREE.Vector2(-dy, dx).normalize();
          if (nrm.y < 0) nrm.multiplyScalar(-1);
          slab.position.x += nrm.x * 0.02; slab.position.y += nrm.y * 0.02;
          g.add(slab);
        }
      }
      var dc = canvas(128, 128), dg = dc.getContext('2d');
      dg.fillStyle = '#7d2820'; dg.fillRect(0, 0, 128, 128);
      dg.strokeStyle = '#ece8dc'; dg.lineWidth = 7; dg.strokeRect(6, 6, 116, 116);
      dg.beginPath(); dg.moveTo(6, 6); dg.lineTo(122, 122); dg.moveTo(122, 6); dg.lineTo(6, 122); dg.stroke();
      var bigDoor = new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(dc), roughness: 0.9 });
      [-1, 1].forEach(function (sg) { g.add(plane(0.48, 0.74, bigDoor, sg * 0.25, 0.4, Dep / 2 + 0.006, 0)); });
      g.add(plane(0.3, 0.3, winLit2, 0, 1.18, Dep / 2 + 0.006, 0));
      var silo = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 2.3, 18), new THREE.MeshStandardMaterial({ color: 0x8a949c, roughness: 0.55, metalness: 0.45 }));
      silo.position.set(1.38, 1.15, -0.5); g.add(silo);
      var dome = new THREE.Mesh(new THREE.SphereGeometry(0.36, 18, 8, 0, TAU, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x5b6169, roughness: 0.5, metalness: 0.5 }));
      dome.position.set(1.38, 2.3, -0.5); g.add(dome);
      return g;
    }

    function makeChurch(rand) {
      var g = new THREE.Group(), W = 1.5, D = 2.8, wh = 1.15, rh = 0.55;
      var wm = wallMat('white'), rm = roofMat(0x2e3238);
      var nave = texBox(W, wh, D, wm, 0.5); nave.position.y = wh / 2; g.add(nave);
      var roof = roofAlongX(D, W, wh, rh, rm, wm); roof.rotation.y = Math.PI / 2; g.add(roof);
      var tower = texBox(0.8, 2.0, 0.8, wm, 0.5); tower.position.set(0, 1.0, D / 2 + 0.35); g.add(tower);
      var belfry = texBox(0.74, 0.52, 0.74, wm, 0.5); belfry.position.set(0, 2.26, D / 2 + 0.35); g.add(belfry);
      [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(function (v) {
        g.add(plane(0.22, 0.34, darkMat, v[0] * 0.372, 2.26, D / 2 + 0.35 + v[1] * 0.372, Math.atan2(v[0], v[1])));
      });
      var steeple = new THREE.Mesh(new THREE.ConeGeometry(0.58, 1.5, 4), roofMat(0x2b2f36));
      steeple.rotation.y = Math.PI / 4; steeple.position.set(0, 3.27, D / 2 + 0.35); g.add(steeple);
      var cv = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.34, 0.03), trimMat); cv.position.set(0, 4.2, D / 2 + 0.35); g.add(cv);
      var ch = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.03, 0.03), trimMat); ch.position.set(0, 4.25, D / 2 + 0.35); g.add(ch);
      g.add(plane(0.3, 0.5, doorMat, 0, 0.31, D / 2 + 0.756, 0));
      for (var i = 0; i < 3; i++) {
        var zz = -0.8 + i * 0.85;
        [-1, 1].forEach(function (sg) {
          g.add(plane(0.22, 0.46, rand() < 0.8 ? winLit : winLit2, sg * (W / 2 + 0.006), 0.6, zz, sg * Math.PI / 2));
        });
      }
      return g;
    }

    var beam = null, glowSprites = [], lanternApi = null, lanternSpin = true;
    function glowTexture(hex) {
      var c = canvas(128, 128), g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      var col = new THREE.Color(hex == null ? 0xffe3a0 : hex);
      var r = Math.round(col.r * 255), gg = Math.round(col.g * 255), b = Math.round(col.b * 255);
      gr.addColorStop(0, 'rgba(' + r + ',' + gg + ',' + b + ',1)');
      gr.addColorStop(0.25, 'rgba(' + r + ',' + gg + ',' + b + ',0.55)');
      gr.addColorStop(1, 'rgba(' + r + ',' + gg + ',' + b + ',0)');
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
      return new THREE.CanvasTexture(c);
    }
    function makeBeamMap(hex) {
      var col = new THREE.Color(hex), r = Math.round(col.r * 255), gg = Math.round(col.g * 255), b = Math.round(col.b * 255);
      var bc = canvas(256, 32), bgx = bc.getContext('2d'), bgr = bgx.createLinearGradient(0, 0, 256, 0);
      bgr.addColorStop(0, 'rgba(' + r + ',' + gg + ',' + b + ',0.55)'); bgr.addColorStop(1, 'rgba(' + r + ',' + gg + ',' + b + ',0)');
      bgx.fillStyle = bgr; bgx.fillRect(0, 0, 256, 32);
      var edge = bgx.createLinearGradient(0, 0, 0, 32);
      edge.addColorStop(0, 'rgba(0,0,0,1)'); edge.addColorStop(0.5, 'rgba(0,0,0,0)'); edge.addColorStop(1, 'rgba(0,0,0,1)');
      bgx.globalCompositeOperation = 'destination-out'; bgx.fillStyle = edge; bgx.fillRect(0, 0, 256, 32);
      return new THREE.CanvasTexture(bc);
    }
    function makeLighthouse() {
      var g = new THREE.Group();
      var tc = canvas(64, 256), tg2 = tc.getContext('2d');
      tg2.fillStyle = '#d8d6cc'; tg2.fillRect(0, 0, 64, 256);
      tg2.fillStyle = '#8a2a24'; tg2.fillRect(0, 96, 64, 44);
      var shade = tg2.createLinearGradient(0, 0, 64, 0);
      shade.addColorStop(0, 'rgba(0,0,0,0.28)'); shade.addColorStop(0.5, 'rgba(0,0,0,0)'); shade.addColorStop(1, 'rgba(0,0,0,0.35)');
      tg2.fillStyle = shade; tg2.fillRect(0, 0, 64, 256);
      var tower = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.6, 5.4, 24), new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(tc), roughness: 0.85 }));
      tower.position.y = 2.7; g.add(tower);
      var gal = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.46, 0.1, 24), darkMat); gal.position.y = 5.45; g.add(gal);
      var lant = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.6, 16), new THREE.MeshBasicMaterial({ color: 0xffe3a0 }));
      lant.position.y = 5.78; g.add(lant); darkables.push(lant.material);
      lant.userData.isLantern = true;
      // Invisible larger click target around the lantern room
      var hit = new THREE.Mesh(new THREE.SphereGeometry(0.85, 12, 12), new THREE.MeshBasicMaterial({ visible: false }));
      hit.position.y = 5.78; g.add(hit); hit.userData.isLantern = true;
      var cap = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.5, 16), new THREE.MeshStandardMaterial({ color: 0x8a2a24, roughness: 0.7 }));
      cap.position.y = 6.33; g.add(cap);
      var spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(0xffe3a0), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      spr.position.y = 5.78; spr.scale.set(3.6, 3.6, 1); g.add(spr); glowSprites.push(spr);
      var bgeo = new THREE.PlaneGeometry(40, 2.4); bgeo.translate(20, 0, 0); bgeo.rotateX(-Math.PI / 2);
      beam = new THREE.Mesh(bgeo, new THREE.MeshBasicMaterial({ map: makeBeamMap(0xffe3a0), transparent: true, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
      beam.position.y = 5.78; g.add(beam);
      var _lp = new THREE.Vector3();
      lanternApi = {
        root: g, lant: lant, glow: spr, beam: beam, hitMeshes: [hit, lant, gal, cap],
        getWorldPos: function (out) { out = out || _lp; lant.getWorldPosition(out); return out; },
        setColor: function (hex) {
          lant.material.color.setHex(hex);
          if (!lant.userData.base) lant.userData.base = lant.material.color.clone();
          else lant.userData.base.setHex(hex);
          spr.material.map = glowTexture(hex); spr.material.map.needsUpdate = true; spr.material.needsUpdate = true;
          beam.material.map = makeBeamMap(hex); beam.material.map.needsUpdate = true; beam.material.needsUpdate = true;
        },
        setOn: function (on) {
          lant.visible = true;
          lant.material.opacity = 1;
          spr.visible = !!on; beam.visible = !!on;
          if (!on) { spr.material.opacity = 0; beam.material.opacity = 0; }
          else { spr.material.opacity = 1; beam.material.opacity = 1; }
        },
        aimAt: function (worldTarget) {
          lanternSpin = false;
          var p = this.getWorldPos(_lp);
          var dx = worldTarget.x - p.x, dz = worldTarget.z - p.z;
          // beam lives in lighthouse local space; account for root yaw
          var worldYaw = Math.atan2(dx, dz);
          var rootYaw = g.getWorldQuaternion(new THREE.Quaternion());
          // Extract parent yaw roughly from world matrix
          g.updateMatrixWorld(true);
          var e = new THREE.Euler().setFromQuaternion(g.getWorldQuaternion(new THREE.Quaternion()), 'YXZ');
          beam.rotation.y = worldYaw - e.y;
        },
        freeSpin: function () { lanternSpin = true; }
      };
      return g;
    }

    var buildRand = rng(101);
    placeCache.forEach(function (pc) {
      var p = pc.p, obj;
      if (p.k === 'farm') obj = makeHouse(p, buildRand);
      else if (p.k === 'barn') obj = makeBarn();
      else if (p.k === 'church') obj = makeChurch(buildRand);
      else {
        obj = makeLighthouse();
        var kh = makeHouse({ wall: 'white', roof: 0x7a2a24, ridgeX: true, floors: 1, porch: false, lit: 0.9 }, buildRand);
        kh.position.set(1.6, 0, 0.9); obj.add(kh);
      }
      obj.position.set(pc.x, heightAt(pc.x, pc.z), pc.z);
      obj.rotation.y = Math.atan2(-pc.x, -pc.z) + (buildRand() - 0.5) * 0.5;
      obj.scale.setScalar(pc.sc);
      scene.add(obj);
    });

    // ── Telephone poles with sagging wires ────────────────────────────────────
    var poleMat = new THREE.MeshStandardMaterial({ color: 0x3a2d22, roughness: 1 });
    var wireMat = new THREE.LineBasicMaterial({ color: 0x0b0e13, transparent: true, opacity: 0.8 });
    var poleTops = [];
    for (var pi2 = 0; pi2 < 11; pi2++) {
      var pa = -1.6 + pi2 * 0.19, pdst = 31 + Math.sin(pi2 * 0.7) * 2.5 + pi2 * 0.5;
      var px = Math.cos(pa) * pdst, pz = Math.sin(pa) * pdst, py = heightAt(px, pz);
      var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.032, 2.1, 6), poleMat);
      pole.position.set(px, py + 1.05, pz); scene.add(pole);
      var tang = Math.atan2(Math.cos(pa), -Math.sin(pa));
      [2.0, 1.78].forEach(function (hy, ai) {
        var arm = new THREE.Mesh(new THREE.BoxGeometry(0.5 - ai * 0.12, 0.025, 0.03), poleMat);
        arm.position.set(px, py + hy, pz); arm.rotation.y = -tang + Math.PI / 2; scene.add(arm);
      });
      poleTops.push({ x: px, y: py + 2.0, z: pz, t: tang });
    }
    for (var wi = 1; wi < poleTops.length; wi++) {
      var A = poleTops[wi - 1], B = poleTops[wi];
      [-0.2, 0.2].forEach(function (off) {
        var pts = [];
        for (var s = 0; s <= 12; s++) {
          var u = s / 12;
          pts.push(new THREE.Vector3(lerp(A.x, B.x, u) + Math.cos(A.t - Math.PI / 2) * off, lerp(A.y, B.y, u) - Math.sin(u * Math.PI) * 0.16, lerp(A.z, B.z, u) + Math.sin(A.t - Math.PI / 2) * off));
        }
        scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wireMat));
      });
    }

    // ── Ground mist ──────────────────────────────────────────────────────────
    var mc = canvas(256, 256), mg = mc.getContext('2d'), mimg = mg.createImageData(256, 256);
    for (var my = 0; my < 256; my++) {
      for (var mx = 0; mx < 256; mx++) {
        var nv = fbm(mx / 256 * 6, my / 256 * 6, 4), idx2 = (my * 256 + mx) * 4;
        mimg.data[idx2] = mimg.data[idx2 + 1] = mimg.data[idx2 + 2] = 255;
        mimg.data[idx2 + 3] = Math.floor(clamp((nv - 0.35) * 3.2, 0, 1) * 255);
      }
    }
    mg.putImageData(mimg, 0, 0);
    var mistTex = new THREE.CanvasTexture(mc);
    mistTex.wrapS = mistTex.wrapT = THREE.RepeatWrapping;
    function mistLayer(y, speed, scale, opacity) {
      var u = { map: { value: mistTex }, uOff: { value: new THREE.Vector2() }, uScale: { value: scale }, uOp: { value: opacity }, uTint: { value: new THREE.Color(0x4a5a70) }, uDark: { value: 0 } };
      var m = new THREE.Mesh(new THREE.RingGeometry(23, 150, 96, 1), new THREE.ShaderMaterial({
        uniforms: u, transparent: true, depthWrite: false,
        vertexShader: 'varying vec3 vP; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
        fragmentShader: 'uniform sampler2D map; uniform vec2 uOff; uniform float uScale; uniform float uOp; uniform vec3 uTint; uniform float uDark; varying vec3 vP;' +
          'void main() { float r = length(vP.xz); float a = texture2D(map, vP.xz * uScale + uOff).a;' +
          ' a *= smoothstep(23.0, 40.0, r) * (1.0 - smoothstep(110.0, 150.0, r)) * uOp * (1.0 - uDark);' +
          ' gl_FragColor = vec4(uTint, a); }'
      }));
      m.rotation.x = -Math.PI / 2; m.position.y = y; m.renderOrder = 3;
      scene.add(m);
      return { mesh: m, u: u, speed: speed };
    }
    var mists = [mistLayer(0.7, 1, 0.011, 0.55), mistLayer(2.4, -0.6, 0.0075, 0.4)];

    // ── Per-frame update ─────────────────────────────────────────────────────
    var tmpC = new THREE.Color();
    function update(t, dark) {
      skyUni.uDark.value = dark;
      tmpC.copy(FOG_C).multiplyScalar(1 - dark);
      scene.fog.color.copy(tmpC); skyUni.uFog.value.copy(tmpC);
      ridgeMats.forEach(function (m) { m.color.setRGB(1 - dark, 1 - dark, 1 - dark); });
      var k = lerp(1, 0.03, dark);
      terrain.material.color.setRGB(k, k, k);
      var wl = 1 - 0.97 * dark;
      darkables.forEach(function (m) { if (!m.userData.base) m.userData.base = m.color.clone(); m.color.copy(m.userData.base).multiplyScalar(wl); });
      glowSprites.forEach(function (s) { if (s.visible) s.material.opacity = 1 - dark; });
      if (beam && beam.visible) {
        if (lanternSpin) beam.rotation.y = t * 0.7;
        beam.material.opacity = 1 - dark;
      }
      mists.forEach(function (m) {
        m.u.uOff.value.set(t * 0.002 * m.speed, t * 0.0013 * m.speed); m.u.uDark.value = dark;
      });
      moonMat.opacity = 1 - dark;
      moonGlowMat.opacity = 0.75 * (1 - dark);
    }

    return { terrain: terrain, moonDir: moonDir, lightDir: lightDir, heightAt: heightAt, update: update, sky: sky, lantern: lanternApi };
  };
})(window);
