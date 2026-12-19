// ##################################################################################################
// #  SCENE   "Nivel 1" : arène, un héros sans pouvoir qui monte de niveau à chaque coup reçu.       #
// ##################################################################################################
const stage = makeStage({ sky: '#86c8ff', sun: 1.9, hemi: 1.25, ground: '#e9cf9f', shadow: [-26, 26, 22, -30], sunFrom: [-10, 24, 16] }), { scene, camera } = stage;
const S = SPEC.scenes;                       // scene start times
const T_PUNCH = S.s3 + 2.3;                  // big punch
const HITS = SPEC.hits;                      // repeated hits in s5
const T_POKE = S.s6 + 1.75, T_POP = T_POKE + .12;
const LEVELS = [2, 12, 87, 340, 999];

// ---------------------------------------------------------------- arena
FACES.sad = { eyes: 'closed', brow: -22, lift: 8, mouth: 'wavy' };
FACES.smug = { eyes: 'dot', brow: 14, lift: -4, mouth: 'side', look: [10, 0] };
FACES.stare = { eyes: 'wide', brow: -10, lift: 16, mouth: 'line' };
const arena = group(scene);
const floorTex = paint(1024, 1024, (g, w) => {
  g.fillStyle = '#e7c690'; g.fillRect(0, 0, w, w); const c = w / 2, r = rng(4);
  for (let i = 1; i < 16; i++) { g.strokeStyle = 'rgba(120,80,40,.28)'; g.lineWidth = 3; g.beginPath(); g.arc(c, c, i * 34, 0, TAU); g.stroke();
    const n = 6 + i * 4; for (let j = 0; j < n; j++) { const a = (j + (i % 2) * .5) / n * TAU; g.beginPath(); g.moveTo(c + Math.cos(a) * (i - 1) * 34, c + Math.sin(a) * (i - 1) * 34); g.lineTo(c + Math.cos(a) * i * 34, c + Math.sin(a) * i * 34); g.stroke(); }
    for (let j = 0; j < n; j++) { if (r() > .35) continue; const a = (j + .5 + (i % 2) * .5) / n * TAU, rr = (i - .5) * 34; g.fillStyle = `rgba(${r() > .5 ? '255,240,210' : '140,90,40'},.18)`; g.beginPath(); g.arc(c + Math.cos(a) * rr, c + Math.sin(a) * rr, 12, 0, TAU); g.fill(); } }
});
const fl = new THREE.Mesh(new THREE.CircleGeometry(15, 96), new THREE.MeshStandardMaterial({ map: floorTex, roughness: .85 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; arena.add(fl);
add(arena, tube(15.4, 1, { seg: 96 }), '#b98a52', 0, -.52, 0);
add(arena, tube(60, .4, { seg: 64 }), '#c9a06a', 0, -1.1, 0).castShadow = false;
const ring = new THREE.Mesh(new THREE.TorusGeometry(10, .14, 8, 120), glowing('#ffcf4a', 1.25)); ring.rotation.x = Math.PI / 2; ring.position.y = .03; arena.add(ring);
const ring2 = new THREE.Mesh(new THREE.TorusGeometry(10.6, .06, 8, 120), plastic('#e3a93a')); ring2.rotation.x = Math.PI / 2; ring2.position.y = .03; arena.add(ring2);
// stands: tiers on an arc behind and around
const TIERS = 5, A0 = -112, A1 = 112, STEP_A = 7;
const crowd = [];
for (let a = A0; a <= A1; a += STEP_A) {
  for (let i = 0; i < TIERS; i++) {
    const R = 18.5 + i * 2.2, h = 1.2 + i * 1.5, x = Math.sin(a * D) * R, z = -Math.cos(a * D) * R;
    const seg = add(arena, block(2 * R * Math.sin(STEP_A / 2 * D) + .1, h, 2.3, { r: .08 }), i % 2 ? '#d6b07c' : '#c99f69', x, h / 2, z, 0, -a, 0); seg.castShadow = false;
    for (const off of [-.6, .6]) { const ax = a + off * STEP_A / 2; crowd.push({ x: Math.sin(ax * D) * (R - .1), z: -Math.cos(ax * D) * (R - .1), y: h, yaw: -ax, tier: i }); }
  }
}
// crowd: instanced bodies + heads + arms
const rc = rng(9), SHIRTS = ['#ff5040', '#2f7be0', '#22c08b', '#ffc928', '#ff6f91', '#8d4dff', '#16b3c9', '#f08a24', '#ffffff', '#3a3f55'], SKINS = ['#f5c79f', '#e2a477', '#a56b46', '#7a4c34', '#f0bb8c'];
crowd.forEach((c, i) => { c.shirt = SHIRTS[Math.floor(rc() * SHIRTS.length)]; c.skin = SKINS[Math.floor(rc() * SKINS.length)]; c.hair = rc() > .3 ? ['#2a1d1a', '#5a3520', '#f2b632', '#1f1715', '#c9502a'][Math.floor(rc() * 5)] : null; c.ph = rc() * 6; c.sp = 7 + rc() * 5; c.arms = rc() > .35; });
const cBody = new THREE.InstancedMesh(block(1.35, 1.35, .8, { r: .12 }), new THREE.MeshStandardMaterial({ roughness: .55, vertexColors: true }), crowd.length);
const cHead = new THREE.InstancedMesh(block(.95, .95, .9, { r: .3 }), new THREE.MeshStandardMaterial({ roughness: .55, vertexColors: true }), crowd.length);
const cHair = new THREE.InstancedMesh(block(1.0, .35, .95, { r: .15 }), new THREE.MeshStandardMaterial({ roughness: .7, vertexColors: true }), crowd.length);
const cArm = new THREE.InstancedMesh(block(.42, 1.15, .42, { r: .12 }), new THREE.MeshStandardMaterial({ roughness: .55, vertexColors: true }), crowd.length * 2);
crowd.forEach((c, i) => { cBody.setColorAt(i, new THREE.Color(c.shirt)); cHead.setColorAt(i, new THREE.Color(c.skin)); cHair.setColorAt(i, new THREE.Color(c.hair || c.skin)); cArm.setColorAt(2 * i, new THREE.Color(c.shirt)); cArm.setColorAt(2 * i + 1, new THREE.Color(c.shirt)); });
for (const m of [cBody, cHead, cHair, cArm]) { m.frustumCulled = false; m.castShadow = false; m.receiveShadow = true; arena.add(m); }
const _M = new THREE.Matrix4(), _Q = new THREE.Quaternion(), _E = new THREE.Euler(), _P = new THREE.Vector3(), _Z = new THREE.Vector3(1, 1, 1), _O = new THREE.Object3D();
function crowdAt(t, excite) {
  crowd.forEach((c, i) => {
    const b = Math.abs(Math.sin(t * c.sp * (.6 + .5 * excite) + c.ph)) * (.15 + .45 * excite);
    _O.position.set(c.x, c.y + .68 + b, c.z); _O.rotation.set(0, c.yaw * D, 0); _O.updateMatrix(); cBody.setMatrixAt(i, _O.matrix);
    _O.position.set(c.x, c.y + 1.85 + b, c.z); _O.rotation.set(0, (c.yaw + 10 * Math.sin(t * 2 + c.ph)) * D, 0); _O.updateMatrix(); cHead.setMatrixAt(i, _O.matrix);
    _O.position.set(c.x, c.y + 2.25 + b, c.z); _O.updateMatrix(); cHair.setMatrixAt(i, _O.matrix);
    for (const s of [-1, 1]) {
      const up = c.arms ? excite * (.7 + .3 * Math.sin(t * c.sp + c.ph + s)) : .1 * excite;
      const ang = s * (20 + 140 * up) * D, px = .82 * s, py = 1.2;
      const lx = px + Math.sin(ang) * .5, ly = py - Math.cos(ang) * .5 * (1) ;
      const ca = Math.cos(c.yaw * D), sa = Math.sin(c.yaw * D);
      _O.position.set(c.x + lx * ca, c.y + ly + b + (up > .5 ? .1 : 0), c.z - lx * sa); _O.rotation.set(0, c.yaw * D, 0); _O.rotateZ(ang); _O.updateMatrix(); cArm.setMatrixAt(2 * i + (s > 0 ? 1 : 0), _O.matrix);
    }
  });
  for (const m of [cBody, cHead, cHair, cArm]) m.instanceMatrix.needsUpdate = true;
}
// castle wall, towers, flags, banners
const WR = 31.5;
for (let a = -120; a <= 120; a += 8) { const x = Math.sin(a * D) * WR, z = -Math.cos(a * D) * WR; add(arena, block(2 * WR * Math.sin(4 * D) + .2, 11, 2, { r: .1 }), '#e9dcc4', x, 5.5, z, 0, -a, 0).castShadow = false; for (const o of [-.25, .25]) add(arena, block(1.6, 1.4, 2, { r: .1 }), '#e9dcc4', x + Math.cos(a * D) * o * 8 * .9, 11.6, z + Math.sin(a * D) * o * 8 * .9, 0, -a, 0).castShadow = false; }
const banner = (x, z, yaw, c1, c2) => { const g = group(arena, x, 0, z); g.rotation.y = yaw * D; add(g, block(2.6, 5.4, .15, { r: .03 }), c1, 0, 6.4, .2); add(g, block(2.6, .5, .2, { r: .05 }), '#ffc928', 0, 9.2, .2); const s = add(g, block(1.2, 1.2, .1, { r: .05 }), c2, 0, 6.8, .3, 0, 0, 45); return g; };
for (const a of [-52, -28, 28, 52]) banner(Math.sin(a * D) * (WR - 1.1), -Math.cos(a * D) * (WR - 1.1), -a, a % 2 ? '#d8262f' : '#2f5fd0', '#ffc928');
function tower(a, r, h, roof) {
  const x = Math.sin(a * D) * r, z = -Math.cos(a * D) * r, g = group(arena, x, 0, z);
  add(g, tube(3.2, h, { seg: 24 }), '#efe4cf', 0, h / 2, 0).castShadow = false; add(g, tube(3.6, 1.2, { seg: 24 }), '#e2d3b8', 0, h + .6, 0);
  add(g, once('cone' + roof, () => shaded(new THREE.ConeGeometry(3.9, 6, 24), .25)), roof, 0, h + 4.2, 0);
  add(g, tube(.08, 3), '#8a5a35', 0, h + 8.4, 0); const f = add(g, block(2.2, 1.2, .06, { r: .02 }), '#ff4b3e', 1.1, h + 9.2, 0); f.userData.flag = true; g.userData.flag = f;
  for (let i = 0; i < 4; i++) add(g, block(.9, 1.3, .2, { r: .08 }), '#5b7fd6', Math.sin(i * 90 * D) * 3.22, h * .6, Math.cos(i * 90 * D) * 3.22, 0, i * 90, 0);
  return g;
}
const towers = [[-72, 34, 16, '#2f5fd0'], [-36, 35, 19, '#d8262f'], [0, 36, 22, '#2f5fd0'], [36, 35, 19, '#d8262f'], [72, 34, 16, '#2f5fd0']].map((p) => tower(...p));
const arenaSign = paint(512, 160, (g, w, h) => { g.fillStyle = '#2f5fd0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffc928'; g.lineWidth = 12; g.strokeRect(6, 6, w - 12, h - 12); chalk(g, 'ARENA', w / 2, h * .26, h * .5, '#ffffff', 5); });
{ const g = group(arena, 0, 12.4, -WR + .6); add(g, block(8.6, 2.8, .3, { r: .08 }), '#2f5fd0'); const m = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 2.5), new THREE.MeshStandardMaterial({ map: arenaSign, roughness: .7 })); m.position.z = .17; g.add(m); }
// pennant strings
for (const [a0, a1] of [[-60, -10], [10, 60]]) { const n = 14; for (let i = 0; i < n; i++) { const k = (i + .5) / n, a = lerp(a0, a1, k), r = WR - 2, x = Math.sin(a * D) * r, z = -Math.cos(a * D) * r, y = 15.5 - 1.6 * Math.sin(Math.PI * k); const s = new THREE.Mesh(once('pen', () => { const g = new THREE.ConeGeometry(.55, 1.3, 3); g.rotateX(Math.PI); return shaded(g, .2); }), plastic(['#ff5040', '#ffc928', '#22c08b', '#2f7be0', '#ff6f91'][i % 5])); s.position.set(x, y, z); s.rotation.y = -a * D; arena.add(s); } }
for (const [x, y, z, s] of [[-26, 30, -48, 2.2], [14, 34, -52, 2.6], [36, 26, -44, 1.8], [-6, 40, -60, 2]]) PROPS.cloud(scene, x, y, z, s);

// ---------------------------------------------------------------- people
const HERO_S = { shirt: '#19b39b', hoodie: true, string: '#ffffff', pants: '#2a3350', shoes: '#ffffff', sole: '#ff4b3e', hair: ['curly', '#1d1412'], skin: '#eab48a', face: { blush: true, brow: '#1d1412' } };
const hero = makeKid(HERO_S); scene.add(hero.root);
const CHAMP_S = { shirt: '#d8262f', collar: '#ffc928', pants: '#1f1f2a', shoes: '#ffc928', sole: '#1f1f2a', hair: ['spiky', '#141018'], skin: '#c98d5f', badge: ['star', '#ffc928'], sleeveBand: '#ffc928', face: { brow: '#141018' } };
const champ = makeKid(CHAMP_S); scene.add(champ.root); const CS = 1.3;
// crown
const crown = (K) => { const g = group(K.head, 0, .78, 0); add(g, tube(.62, .3, { seg: 24 }), '#ffc928', 0, 0, 0); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; add(g, once('spk', () => shaded(new THREE.ConeGeometry(.16, .42, 4), .1)), '#ffc928', Math.sin(a) * .55, .32, Math.cos(a) * .55); } add(g, ball(.1), glowing('#ff3355', 1.4), 0, .02, .62); return g; };
crown(champ);
const champPieces = makePieces(CHAMP_S); champPieces.root.scale.setScalar(CS); scene.add(champPieces.root); setFace(champPieces.kid, 'dizzy');
const FIGHTERS = [
  { p: [-6.2, -1.5], yaw: 28, lvl: 40, fx: 'fire', s: { shirt: '#ff7a1a', pants: '#3a2a22', hair: ['spiky', '#3a1c10'], shoes: '#222', skin: '#f0bb8c', badge: ['bolt', '#ffe27a'] } },
  { p: [6.0, -1.0], yaw: -30, lvl: 23, fx: 'zap', s: { shirt: '#3b73ff', pants: '#e8dcc0', hair: ['swoop', '#f2d24a'], shoes: '#ffffff', sole: '#3b73ff', sleeveBand: '#a8f0ff' } },
  { p: [-3.4, -7.0], yaw: 12, lvl: 57, fx: 'zap2', s: { shirt: '#8d4dff', pants: '#2b2b40', hair: ['pony', '#1f1715'], skin: '#a56b46', badge: ['heart', '#ffffff'] } },
  { p: [3.6, -7.4], yaw: -14, lvl: 12, fx: null, s: { shirt: '#22c08b', dungarees: '#3b73c8', pants: '#3b73c8', hair: ['short', '#7a4a28'], hat: ['cap', '#ff5040'] } },
];
FIGHTERS.forEach((f) => { f.K = makeKid(f.s); scene.add(f.K.root); });

// ---------------------------------------------------------------- effects: glow particles (fire, zap, aura)
function makeEmbers(n, colors, seed, size = 1) {
  const r = rng(seed), P = [...Array(n)].map(() => ({ o: r(), T: .35 + r() * .35, a: r() * TAU, rr: r(), s: (.14 + r() * .2) * size, c: Math.floor(r() * colors.length) }));
  const im = new THREE.InstancedMesh(ball(1, { shade: .1 }), new THREE.MeshBasicMaterial({ vertexColors: false, toneMapped: false }), n); im.frustumCulled = false; scene.add(im);
  P.forEach((p, i) => im.setColorAt(i, colors[p.c]));
  // set(t, centre Vector3, strength 0..1, radius, rise)
  return (t, c, k, rad = .5, rise = 1.4) => { P.forEach((p, i) => { const a = ((t / p.T + p.o) % 1), s = k <= 0 ? 1e-4 : p.s * k * Math.sin(Math.PI * a) * (1.1 - a * .4); const rr = rad * p.rr * (1 - a * .5); _P.set(c.x + Math.cos(p.a + t * 2) * rr, c.y + a * rise * k - .1, c.z + Math.sin(p.a + t * 2) * rr); _M.makeScale(s, s, s).setPosition(_P); im.setMatrixAt(i, _M); }); im.instanceMatrix.needsUpdate = true; };
}
const FIRE = [new THREE.Color(2.2, .9, .1), new THREE.Color(2.0, .45, .05), new THREE.Color(2.4, 1.6, .4)];
const ZAP = [new THREE.Color(.5, 1.4, 2.6), new THREE.Color(1.4, 2.0, 2.6), new THREE.Color(.3, .8, 2.4)];
const VIO = [new THREE.Color(1.6, .6, 2.6), new THREE.Color(2.2, 1.4, 2.6)];
const GOLD = [new THREE.Color(2.6, 2.0, .5), new THREE.Color(2.4, 1.5, .2), new THREE.Color(2.8, 2.5, 1.2)];
const fxChampL = makeEmbers(34, FIRE, 3, .7), fxChampR = makeEmbers(34, FIRE, 4, .7);
const fxF = [makeEmbers(26, FIRE, 5), makeEmbers(26, FIRE, 6), makeEmbers(26, ZAP, 7), makeEmbers(26, ZAP, 8), makeEmbers(22, VIO, 9), makeEmbers(22, VIO, 10)];
const aura = makeEmbers(70, GOLD, 11, .4), auraBurst = makeEmbers(50, GOLD, 12, .45);
const fistGlow = [0, 1].map(() => { const m = new THREE.Mesh(ball(1), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, .9, .15), transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(m); return m; });
const groundGlowTex = paint(256, 256, (g) => { const s = g.createRadialGradient(128, 128, 0, 128, 128, 128); s.addColorStop(0, 'rgba(255,220,90,1)'); s.addColorStop(.5, 'rgba(255,170,40,.45)'); s.addColorStop(1, 'rgba(255,150,0,0)'); g.fillStyle = s; g.fillRect(0, 0, 256, 256); });
const gGlow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: groundGlowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); gGlow.rotation.x = -Math.PI / 2; scene.add(gGlow);
const heroLight = new THREE.PointLight(0xffc040, 0, 12, 1.6); scene.add(heroLight);
const fireLight = new THREE.PointLight(0xff7a20, 0, 10, 1.6); scene.add(fireLight);
const puffs = makePuffs(scene, [[-1.0, 4.4, .6, T_PUNCH, 1.2, 12], ...HITS.map((h) => [-1.2, 4.3, .5, h, .7 + .15 * HITS.indexOf(h), 8]), [-10.5, .5, -1.2, T_PUNCH + .7, 1.4, 12], [1.6, 4.5, .2, T_POP, 1.6, 14]]);
const handPos = (K, side) => { K.root.updateMatrixWorld(true); return K['elbow' + side].localToWorld(new THREE.Vector3(0, -.85, 0)); };

// ---------------------------------------------------------------- HUD: level tags, top banner, word captions
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs, parent = svg) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.append(e); return e; };
const STY = (e, s) => Object.assign(e.style, s);
function levelTag() {
  const g = el('g', {}); const tx = el('text', { 'text-anchor': 'middle' }, g);
  STY(tx, { fontSize: '64px', fill: '#ffd23a', stroke: '#3b2205', strokeWidth: '14px', letterSpacing: '.02em' });
  return (on, x, y, text, pop = 0) => { g.style.display = on ? '' : 'none'; if (!on) return; tx.textContent = text; const s = 1 + .5 * Math.max(0, wobble(pop, 18, 5)) + (pop >= 0 && pop < .08 ? .4 * (1 - pop / .08) : 0); g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)})`); };
}
const tagHero = levelTag(), tagChamp = levelTag(), tagF = FIGHTERS.map(() => levelTag());
// banner: dark panel, gold rim, round icon, small label + big name
const ban = el('g', {});
el('polygon', { points: '-330,-78 330,-78 304,78 -356,78', fill: '#141c3c', stroke: '#f2c230', 'stroke-width': 7, 'stroke-linejoin': 'round' }, ban);
el('polygon', { points: '-316,-66 316,-66 300,-50 -318,-50', fill: 'rgba(255,255,255,.08)' }, ban);
for (let i = 0; i < 3; i++) el('polygon', { points: `${250 + i * 16},58 ${262 + i * 16},58 ${256 + i * 16},68 ${244 + i * 16},68`, fill: '#f2c230' }, ban);
const banIcon = el('circle', { cx: -255, cy: 0, r: 54, fill: '#22305e', stroke: '#f2c230', 'stroke-width': 6 }, ban);
const banGlyph = el('text', { x: -255, y: 22, 'text-anchor': 'middle' }, ban); STY(banGlyph, { fontSize: '64px', fill: '#fff', stroke: 'none' });
const banSmall = el('text', { x: 45, y: -22, 'text-anchor': 'middle' }, ban); STY(banSmall, { fontSize: '36px', fill: '#ffffff', stroke: 'none', letterSpacing: '.08em' });
const banBig = el('text', { x: 45, y: 46, 'text-anchor': 'middle' }, ban); STY(banBig, { fontSize: '66px', fill: '#ffd23a', stroke: '#2a1a05', strokeWidth: '8px', letterSpacing: '.03em' });
const BANNERS = [
  { t0: S.s2 + .25, t1: S.s3, small: 'SPECIAL MOVE', big: 'NINGUNO', glyph: '⊘', col: '#ffffff' },
  { t0: S.s3 + .35, t1: S.s3 + 2.0, small: 'SPECIAL MOVE', big: 'PUÑO DE FUEGO', glyph: '♨', col: '#ffb13a' },
  { t0: S.s4 + 1.0, t1: S.s5, small: 'MOVE LEARNED', big: 'SUBIR DE NIVEL', glyph: '▲', col: '#ffd23a' },
  { t0: S.s5 + .3, t1: S.s6, small: 'GOLPES RECIBIDOS', big: 'count', glyph: '✊', col: '#ffffff' },
];
function drawBanner(t) {
  const b = BANNERS.find((q) => t >= q.t0 && t < q.t1); ban.style.display = b ? '' : 'none'; if (!b) return;
  const a = t - b.t0, out = b.t1 - t, k = back(clamp(a / .28)), sl = out < .18 ? (1 - out / .18) : 0;
  banSmall.textContent = b.small; banGlyph.textContent = b.glyph; banGlyph.style.fill = b.col;
  let big = b.big, bump = 99; if (big === 'count') { const n = HITS.filter((h) => t >= h).length; big = String(n); const lh = HITS.filter((h) => t >= h).pop(); bump = lh ? t - lh : 99; }
  banBig.textContent = big; banBig.style.fontSize = (big.length > 11 ? 56 : 66) + 'px';
  const s = (.6 + .4 * k) * (1 + .25 * Math.max(0, wobble(bump, 20, 6)));
  ban.setAttribute('transform', `translate(${540 - 900 * sl} 340) scale(${(1.2 * s).toFixed(3)}) rotate(${(-2 * (1 - k)).toFixed(2)})`);
}
// word captions (one word at a time)
function wordCap(text, { t0, t1, y = 1330, size = 128, color = '#ffffff' }) {
  const sh = el('text', {}), tx = el('text', {});
  for (const e of [sh, tx]) { e.textContent = text; STY(e, { fontSize: size + 'px', strokeWidth: size * .2 + 'px', letterSpacing: '.02em' }); }
  STY(sh, { fill: 'rgba(20,14,18,.35)', stroke: 'rgba(20,14,18,.35)' }); STY(tx, { fill: color, stroke: '#1b1a20' });
  return (t) => { const a = t - t0, on = a >= 0 && t < t1, s = a < .07 ? lerp(1.35, .94, a / .07) : 1 + .06 * wobble(a - .07, 30, 9);
    for (const [e, o] of [[sh, size * .08], [tx, 0]]) { e.style.display = on ? '' : 'none'; e.setAttribute('transform', `translate(540 ${(y + o).toFixed(1)}) scale(${s.toFixed(3)}) translate(0 ${(size * .35).toFixed(1)})`); } };
}
const words = (SPEC.words || []).map((w) => { const big = w.hi; const n = w.w.length; return wordCap(w.w, { t0: w.t0, t1: w.t1, color: big ? '#ffd23a' : '#ffffff', size: big ? Math.min(150, 1150 / Math.max(4, n)) : Math.min(124, 1400 / Math.max(4, n)) }); });
const oof = caption(SPEC.oof || 'oof', { t0: T_POP + .12, t1: T_POP + 1.6, x: 0, y: 0, size: 96, tilt: 8, hit: 1.7 });

// ---------------------------------------------------------------- motion
const HX = -2.2, CX = 2.8, HYAW = 62, CYAW = -62;
function champPose(t) {
  const base = { x: CX, z: 0, y: 0, yaw: CYAW };
  // big punch in s3, then repeated punches in s5, poke at s6
  const punches = [T_PUNCH, ...HITS];
  let best = null; for (const p of punches) if (t > p - .7 && t < p + .55) best = p;
  let q = { ...POSES.stand(t, 1), armL: [30, 18, 70], armR: [30, 18, 70], lean: 6, face: t < S.s5 ? 'go' : t < HITS[1] ? 'grin' : t < HITS[3] ? 'worry' : 'scared' };
  if (t >= S.s3 && t < S.s3 + 2.0) q = { ...q, armL: [34 + 6 * Math.sin(t * 9), 48, 96], armR: [34 - 6 * Math.sin(t * 9), 48, 96], lean: 4, face: t < S.s3 + .6 ? 'smug' : 'go', twist: 4 * Math.sin(t * 4), head: [-6, 0, 0] };
  if (best !== null) {
    const a = t - best, big = best === T_PUNCH;
    const wind = { ...q, armR: [-50, 16, 80], armL: [60, 20, 90], lean: -4, twist: 26, legL: [20, 6, 10], legR: [-12, 6, 10], face: 'go' };
    const hit = { ...q, armR: [92, 2, 0], armL: [-30, 18, 50], lean: 22, twist: -30, legL: [36, 6, 14], legR: [-26, 6, 12], face: big ? 'yell' : 'go' };
    q = a < 0 ? mix(q, wind, smooth(-.7, -.18, a)) : a < .05 ? mix(wind, hit, a / .05) : mix(hit, q, smooth(.2, .55, a));
    if (a < 0 && a > -.18) q = mix(wind, hit, smooth(-.18, 0, a));
  }
  if (t >= S.s5) { const k = smooth(HITS[2], HITS[3] + .3, t); q.face = q.face; }
  if (t >= S.s6) q = { ...POSES.stand(t, 2), armL: [20, 20, 40], armR: [20, 20, 40], lean: -6, face: t < T_POKE - .2 ? 'scared' : 'shock', head: [0, 0, 0] };
  const lunge = best !== null ? .9 * Math.max(0, Math.exp(-Math.abs(t - best) * 6)) : 0;
  return { ...q, ...base, x: CX - lunge * .7 };
}
function heroPose(t) {
  const at = { x: HX, z: 0, y: 0, yaw: HYAW };
  if (t < S.s3) {
    // s1: centre, smiling, looking around; s2: sad close-up
    const s1 = { ...POSES.stand(t), x: 0, z: 2.5, y: 0, yaw: 0, head: [0, 14 * Math.sin(t * 1.4), 0], face: t < S.s1 + 2.3 ? 'smile' : 'worry' };
    if (t < S.s2) return s1;
    const a = t - S.s2;
    return { ...POSES.stand(t), armL: [4, 4, 10], armR: [4, 4, 10], lean: 6, x: 0, z: 2.5, yaw: 0, head: [12 + 3 * Math.sin(t * 2), 0, -4], face: a < .4 ? 'worry' : 'sad' };
  }
  if (t < T_PUNCH) {
    const a = t - S.s3; const scared = a > 1.6;
    return { ...POSES.stand(t), ...at, armL: [40, 20, 60], armR: [40, 20, 60], lean: -6, face: scared ? 'scared' : 'shock', head: [-4, 0, 0] };
  }
  if (t < S.s4) {
    // flies back, lands on his back and slides
    const a = t - T_PUNCH, FL = .7;
    if (a < FL) { const k = a / FL; return { ...POSES.flail(t), x: lerp(HX, -10, k), z: lerp(0, -1, k), y: 1.6 + 1.6 * 4 * k * (1 - k), yaw: HYAW + 40 * k, tilt: -60 * k, face: 'scared', air: true }; }
    const b = a - FL, sl = easeOut(b / .35);
    return { ...lying(t), x: lerp(-10, -10.8, sl), z: lerp(-1, -1.2, sl), y: -1.35 + .25 * Math.max(0, wobble(b, 14, 6)), yaw: HYAW + 40 };
  }
  if (t < S.s5) {
    const a = t - S.s4, up = smooth(1.55, 2.25, a);
    const lie = { ...lying(t), x: -10.8, z: -1.2, y: -1.35, yaw: HYAW + 40, face: a < 1.0 ? 'dizzy' : 'shock' };
    const stand = { ...POSES.stand(t), x: -10.8, z: -1.2, y: 0, yaw: 20, armL: [70, 16, 70], armR: [70, 16, 70], lean: 8, head: [22, 0, 0], face: 'shock' };
    if (up <= 0) return lie;
    const crouch = { ...POSES.crouch(), x: -10.8, z: -1.2, y: 0, yaw: 30, face: 'shock' };
    return up < .5 ? { ...mix(lie, crouch, up * 2), air: false } : mix(crouch, stand, up * 2 - 1);
  }
  if (t < S.s6) {
    // takes hits: small recoil each time, then grins
    let q = { ...POSES.stand(t), ...at, armL: [20, 14, 40], armR: [20, 14, 40], lean: 0, face: t < HITS[1] + .3 ? 'wince' : t < HITS[2] + .3 ? 'shock' : 'grin' };
    for (const h of HITS) { const a = t - h; if (a > 0 && a < .5) { const w = Math.exp(-a * 9); q.lean -= 22 * w; q.head = [-20 * w, 0, 8 * w]; q.sq = 1 - .08 * w; if (a < .25 && t < HITS[2]) q.face = 'wince'; } }
    if (t > HITS[3] + .4) q = { ...q, armL: [12, 30, 50], armR: [12, 30, 50], twist: 4 * Math.sin(t * 3), face: 'smug' };
    return q;
  }
  if (t < S.s7) {
    const a = t - S.s6, raise = smooth(.4, .8, a), poke = t - T_POKE;
    let q = { ...POSES.stand(t), ...at, armL: [10, 26, 40], armR: [lerp(12, 100, raise), lerp(30, 4, raise), lerp(50, 70, raise)], face: 'smug', head: [0, 0, 6 * raise] };
    if (poke > -.25) { const k = smooth(-.25, 0, poke); q = { ...q, armR: [lerp(100, 88, k), 2, lerp(70, 0, k)], lean: 12 * k, x: HX + 1.6 * k, face: poke > 0 ? 'grin' : 'focus' }; }
    if (poke > .6) q = mix(q, { ...POSES.cheer(t), ...at, x: HX + 1.6, face: 'happy' }, smooth(.6, .9, poke));
    return q;
  }
  const a = t - S.s7;
  return { ...POSES.cheer(t), x: -.4, z: 1.2, y: Math.abs(Math.sin(a * 6.5)) * .5, yaw: 8 * Math.sin(t * 1.3), face: 'happy' };
}
function lying(t) { return { air: true, tilt: -84, armL: [150, 40, 20], armR: [160, 50, 10], legL: [10, 12, 10], legR: [-4, 14, 20], head: [10, 0, 0], face: 'dizzy' }; }
function fighterPose(f, i, t) {
  const b = Math.sin(t * 6 + i * 2);
  const P = [{ armL: [90, 30, 110], armR: [90, 30, 110], lean: 6, face: 'grin' }, { armL: [150, 30, 20], armR: [30, 20, 60], face: 'smile' }, { armL: [80, 50, 30], armR: [80, 50, 30], face: 'focus' }, { ...POSES.cheer(t, i), face: 'happy' }][i];
  return { ...POSES.stand(t, i), ...P, x: f.p[0], z: f.p[1], y: .12 * Math.abs(b), yaw: f.yaw };
}
function heroLevel(t) {
  if (t < S.s4 + 1.0) return [1, 99];
  if (t < HITS[0]) return [2, t - (S.s4 + 1.0)];
  let i = HITS.filter((h) => t >= h).length; const h = HITS[i - 1], from = LEVELS[i - 1], to = LEVELS[i];
  const k = easeOut((t - h) / .35); return [Math.round(lerp(from, to, k)), t - h];
}

// ---------------------------------------------------------------- cameras, one per shot (hard cuts)
function shot(t) {
  if (t < S.s2) { const k = (t - S.s1) / (S.s2 - S.s1); return { p: [lerp(-2, 1.2, k), lerp(5.4, 4.6, k), lerp(16, 11.5, k)], l: [0, lerp(4.4, 4.0, k), 0], fov: 58, roll: -1 }; }
  if (t < S.s3) { const k = (t - S.s2) / (S.s3 - S.s2); return { p: [lerp(.6, .3, k), 5.0, lerp(8.6, 7.6, k)], l: [0, 5.0, 2.5], fov: 50, roll: 1.5 }; }
  if (t < S.s3 + 1.9) { const k = (t - S.s3) / 1.9; return { p: [lerp(.6, 1.2, k), 2.9, lerp(9.8, 8.8, k)], l: [CX - .3, lerp(5.2, 5.6, k), 0], fov: 56, roll: -3 }; }
  if (t < S.s4) { const k = smooth(T_PUNCH, T_PUNCH + .8, t); return { p: [lerp(0, -7, k), lerp(4.2, 5.2, k), lerp(14.5, 12.5, k)], l: [lerp(.2, -11, k), lerp(3.8, 1.6, k), lerp(0, -1, k)], fov: 56, roll: 0 }; }
  if (t < S.s5) { const k = (t - S.s4) / (S.s5 - S.s4); const up = smooth(1.5, 2.3, t - S.s4); return { p: [lerp(-7.2, -7.6, k), lerp(8.2, 5.4, up), lerp(5.6, 8.5, up)], l: [lerp(-11.6, -10.8, up), lerp(.6, 4.0, up), lerp(-1.6, -1.2, up)], fov: 54, roll: 2 }; }
  if (t < S.s6) { const k = (t - S.s5) / (S.s6 - S.s5); return { p: [lerp(-1.2, -.6, k), lerp(4.4, 4.6, k), lerp(17, 14.5, k)], l: [lerp(.3, .1, k), 4.3, 0], fov: 52, roll: -1.5 }; }
  if (t < T_POKE - .35) { const k = (t - S.s6) / (T_POKE - .35 - S.s6); return { p: [lerp(1.2, .6, k), 4.6, lerp(7.0, 6.2, k)], l: [HX + .2, 4.9, 0], fov: 48, roll: 2 }; }
  if (t < S.s7) { const k = smooth(T_POKE - .35, S.s7, t); return { p: [lerp(1.0, 2.0, k), lerp(3.6, 4.6, k), lerp(12.5, 14, k)], l: [.4, lerp(4.0, 4.6, k), 0], fov: 56, roll: 0 }; }
  const k = (t - S.s7) / 3.8; return { p: [lerp(-2.5, 2.5, k) - .4, lerp(3.4, 4.2, k), 11.5], l: [-.4, 4.2, 1.2], fov: 58, roll: 0 };
}

// ---------------------------------------------------------------- render
const V = new THREE.Vector3();
function renderAt(t) {
  const excite = t < S.s3 ? .35 : t < S.s4 ? .7 : t < S.s6 ? .55 + .4 * smooth(HITS[2], HITS[3], t) : t > T_POP ? 1 : .6;
  crowdAt(t, excite);
  towers.forEach((g, i) => { g.userData.flag.rotation.y = .25 * Math.sin(t * 3 + i); });
  // people
  pose(hero, heroPose(t));
  const cOn = t >= S.s3 && t < T_POP; champ.root.visible = cOn;
  if (cOn) { pose(champ, champPose(t)); champ.root.scale.setScalar(CS); }
  popPieces(champPieces, t - T_POP, [CX - .4, -.2, 0], 0); if (t >= S.s7) champPieces.root.visible = false;
  const fOn = t < S.s3; FIGHTERS.forEach((f, i) => { f.K.root.visible = fOn; if (fOn) pose(f.K, fighterPose(f, i, t)); });
  // fx: fighters
  FIGHTERS.forEach((f, i) => { if (!f.fx) return; const fx = f.fx === 'fire' ? [fxF[0], fxF[1]] : f.fx === 'zap' ? [fxF[2], fxF[3]] : [fxF[4], fxF[5]]; const k = fOn ? 1 : 0; fx[0](t, handPos(f.K, 'L'), k, .4, 1.2); fx[1](t, handPos(f.K, 'R'), k, .4, 1.2); });
  // champion fire fists: grow in s3, stay on during fights
  const fire = cOn ? (t < S.s3 + 1.4 ? smooth(S.s3 + .25, S.s3 + 1.2, t) : 1) * 1.3 : 0;
  const hl = cOn ? handPos(champ, 'L') : V.set(0, -50, 0).clone(), hr = cOn ? handPos(champ, 'R') : V.set(0, -50, 0).clone();
  fxChampL(t, hl, fire, .55, 1.6); fxChampR(t, hr, fire, .55, 1.6);
  fistGlow.forEach((m, i) => { const p = i ? hr : hl; m.position.copy(p); m.scale.setScalar(.5 * fire * (1 + .08 * Math.sin(t * 23 + i))); m.visible = fire > 0; });
  fireLight.position.copy(hr); fireLight.intensity = 24 * fire;
  // hero aura grows with level
  const [lvl, lvlPop] = heroLevel(t), ak = t >= S.s4 + 1.0 && t < S.s7 + 9 ? clamp(Math.log10(lvl) / 3) * (t < S.s5 ? .6 : 1) + (t >= S.s4 + 1 && t < S.s5 ? .4 * Math.exp(-(t - S.s4 - 1) * 2) : 0) : 0;
  hero.root.updateMatrixWorld(true); const hc = hero.trunk.localToWorld(new THREE.Vector3(0, .2, 0));
  aura(t, hc.clone().add(new THREE.Vector3(0, -1.6, 0)), ak, 2.0 + .4 * ak, 5.2); auraBurst(t * 1.6, hc, lvlPop >= 0 && lvlPop < .6 ? 1.6 * (1 - lvlPop / .6) : 0, 2.2, 4);
  gGlow.position.set(hero.root.position.x, .05, hero.root.position.z); gGlow.scale.setScalar(.1 + 9 * ak); gGlow.material.opacity = ak * .6 * (.8 + .1 * Math.sin(t * 8));
  heroLight.position.set(hc.x, hc.y + 1, hc.z + 1.5); heroLight.intensity = 18 * ak;
  puffs(t);
  // camera with shakes
  const c = shot(t);
  const sh = .35 * wobble(t - T_PUNCH, 40, 6) + HITS.reduce((s, h, i) => s + (.1 + .06 * i) * wobble(t - h, 44, 7), 0) + .4 * wobble(t - T_POP, 36, 5) + .2 * wobble(t - T_PUNCH - .7, 40, 7);
  camera.fov = c.fov; camera.updateProjectionMatrix();
  camera.position.set(c.p[0] + sh * .5, c.p[1] + sh, c.p[2]); camera.lookAt(c.l[0] + sh * .3, c.l[1] + sh * .4, c.l[2]); camera.rotateZ((c.roll + 6 * sh) * D); camera.updateMatrixWorld();
  stage.render();
  // HUD
  const headTop = (K, s = 1) => { K.root.updateMatrixWorld(true); const p = K.head.localToWorld(new THREE.Vector3(0, 1.05 + .25 / s, 0)); return onScreen(camera, p.x, p.y, p.z); };
  const visible = (p) => p[0] > 90 && p[0] < 990 && p[1] > 240 && p[1] < 1700;
  { const p = headTop(hero); const big = t >= S.s2 && t < S.s3 || (t >= S.s6 && t < T_POKE - .35); tagHero(visible(p) && t < S.s7 + 9, p[0], p[1] - (big ? 30 : 0), `LEVEL ${lvl}`, lvlPop); }
  { const p = cOn ? headTop(champ, CS) : [0, 0]; tagChamp(cOn && visible(p), p[0], p[1], 'LEVEL 99', 99); }
  FIGHTERS.forEach((f, i) => { const p = fOn ? headTop(f.K) : [0, 0]; tagF[i](fOn && visible(p) && t < S.s2, p[0], p[1], `LEVEL ${f.lvl}`, 99); });
  drawBanner(t);
  words.forEach((f) => f(t));
  const [ox, oy] = onScreen(camera, CX - .4, 5 + 2.5 * easeOut((t - T_POP) / .5), 0); oof(t, clamp(ox, 200, 880), clamp(oy, 420, 1180));
}
window.addEventListener('hf-seek', (e) => renderAt(e.detail.time));
window.renderAt = renderAt;
renderAt(window.__hfThreeTime || 0);
window.__ready = true;
