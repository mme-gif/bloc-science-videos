// ##################################################################################################
// #  SCENE   "Salto" : son seul pouvoir est de sauter. Il esquive tous les séismes du champion,     #
// #           saute toujours plus haut... et retombe pile sur lui.                                  #
// ##################################################################################################
const stage = makeStage({ sky: '#86c8ff', sun: 1.9, hemi: 1.25, ground: '#e9cf9f', shadow: [-26, 26, 22, -30], sunFrom: [-10, 24, 16] }), { scene, camera } = stage;
const S = SPEC.scenes;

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
const HERO_S = { shirt: '#ffc928', hoodie: true, string: '#ffffff', pants: '#2a3350', shoes: '#ff5040', sole: '#ffffff', hair: ['swoop', '#5a3520'], hat: ['cap', '#ff5040'], skin: '#f5c79f', face: { freckles: true, brow: '#5a3520' } };
const hero = makeKid(HERO_S); scene.add(hero.root);
const CHAMP_S = { shirt: '#6b5a4e', collar: '#3a302a', pants: '#2b2522', shoes: '#8a7a6a', sole: '#2b2522', hair: ['short', '#1a1412'], hat: ['band', '#ff7a1a'], skin: '#a56b46', badge: ['bolt', '#ff7a1a'], sleeveBand: '#ff7a1a', face: { brow: '#1a1412' } };
const champ = makeKid(CHAMP_S); scene.add(champ.root); const CS = 1.4;
const champPieces = makePieces(CHAMP_S); champPieces.root.scale.setScalar(CS); scene.add(champPieces.root); setFace(champPieces.kid, 'dizzy');
const FIGHTERS = [
  { p: [-6.2, -1.5], yaw: 28, lvl: 40, fx: 'fire', s: { shirt: '#ff7a1a', pants: '#3a2a22', hair: ['spiky', '#3a1c10'], shoes: '#222', skin: '#f0bb8c', badge: ['star', '#ffe27a'] } },
  { p: [6.0, -1.0], yaw: -30, lvl: 23, fx: 'zap', s: { shirt: '#3b73ff', pants: '#e8dcc0', hair: ['bob', '#f2d24a'], shoes: '#ffffff', sole: '#3b73ff', sleeveBand: '#a8f0ff' } },
  { p: [-3.4, -7.0], yaw: 12, lvl: 57, fx: 'zap2', s: { shirt: '#8d4dff', pants: '#2b2b40', hair: ['buns', '#1f1715'], skin: '#a56b46', badge: ['heart', '#ffffff'] } },
  { p: [3.6, -7.4], yaw: -14, lvl: 31, fx: 'fire', s: { shirt: '#22c08b', dungarees: '#3b73c8', pants: '#3b73c8', hair: ['curly', '#7a4a28'] } },
];
FIGHTERS.forEach((f) => { f.K = makeKid(f.s); scene.add(f.K.root); });
for (const [x, y, z, s] of [[-8, 22, -6, 1.6], [5, 27, -4, 1.9], [-3, 33, -9, 2.2], [7, 38, -12, 1.7], [-9, 42, -8, 2]]) PROPS.cloud(scene, x, y, z, s);

// ---------------------------------------------------------------- timeline
const HX = -2.2, CX = 2.8, HYAW = 58, CYAW = -58;
const SLAMS = SPEC.slams; const V0 = new THREE.Vector3(0, -50, 0);
const JUMPS = [{ t0: 4.75, d: .45, h: 1.1 }, { t0: 5.35, d: .5, h: 1.4 },
  { t0: SLAMS[0] - .15, d: 1.1, h: 4 },
  { t0: SLAMS[1] - .15, d: .95, h: 5.5 }, { t0: SLAMS[2] - .15, d: 1.05, h: 7.5 }, { t0: SLAMS[3] - .15, d: 1.15, h: 10 }];
const T_SUPER = S.s6 + .15, T_CUT6 = S.s6 + 1.25;
// s4 replays the first jump in slow motion
const act = (t) => t >= S.s4 && t < S.s5 ? SLAMS[0] - .3 + (t - S.s4) * .36 : t;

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
const fxF = [makeEmbers(30, FIRE, 5, .6), makeEmbers(30, FIRE, 6, .6), makeEmbers(30, ZAP, 7, .6), makeEmbers(30, ZAP, 8, .6), makeEmbers(26, VIO, 9, .6), makeEmbers(26, VIO, 10, .6), makeEmbers(30, FIRE, 13, .6), makeEmbers(30, FIRE, 14, .6)];
const handPos = (K, side) => { K.root.updateMatrixWorld(true); return K['elbow' + side].localToWorld(new THREE.Vector3(0, -.85, 0)); };
// shockwaves: glowing ring + dust ring, from the champion's fists
const SL = SPEC.slams, WAVE_V = 15;
const waves = SL.map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, .22, 10, 96), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.1, .25), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); m.rotation.x = Math.PI / 2; scene.add(m);
  const d = new THREE.Mesh(new THREE.TorusGeometry(1, .7, 8, 64), new THREE.MeshStandardMaterial({ color: '#e8cfa4', roughness: 1, transparent: true, depthWrite: false })); d.rotation.x = Math.PI / 2; d.scale.z = .5; scene.add(d); return [m, d]; });
const crackTex = paint(256, 256, (g) => { const s = g.createRadialGradient(128, 128, 0, 128, 128, 128); s.addColorStop(0, 'rgba(255,170,60,1)'); s.addColorStop(.35, 'rgba(255,110,20,.6)'); s.addColorStop(1, 'rgba(255,80,0,0)'); g.fillStyle = s; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(255,230,140,1)'; g.lineWidth = 5; const r = rng(3); for (let i = 0; i < 9; i++) { let x = 128, y = 128, a = i / 9 * TAU + r() * .4; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { a += (r() - .5) * .8; x += Math.cos(a) * 18; y += Math.sin(a) * 18; g.lineTo(x, y); } g.stroke(); } });
const crack = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: crackTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); crack.rotation.x = -Math.PI / 2; scene.add(crack);
const shadowBlob = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, depthWrite: false })); shadowBlob.rotation.x = -Math.PI / 2; scene.add(shadowBlob);
const rocks = (() => { const r = rng(21), R = []; SL.forEach((s0) => { for (let i = 0; i < 16; i++) { const a = r() * TAU; R.push({ t0: s0, a, v: 3 + r() * 5, vy: 6 + r() * 7, s: .2 + r() * .3, sp: r() * 8 }); } });
  const im = new THREE.InstancedMesh(block(1, 1, 1, { r: .2 }), plastic('#c9a06a'), R.length); im.castShadow = true; im.frustumCulled = false; scene.add(im);
  return (t, cx) => { R.forEach((q, i) => { const a = t - q.t0, y = q.vy * a - 15 * a * a, on = a > 0 && y > -.2; _O.position.set(cx + Math.cos(q.a) * (1 + q.v * a), on ? Math.max(0, y) + q.s / 2 : -9, Math.sin(q.a) * (1 + q.v * a)); _O.rotation.set(q.sp * a, q.sp * a * .7, 0); _O.scale.setScalar(on ? q.s : 1e-4); _O.updateMatrix(); im.setMatrixAt(i, _O.matrix); }); im.instanceMatrix.needsUpdate = true; }; })();
const DROP = S.s6 + 1.9;               // hero lands on the champion
const puffs = makePuffs(scene, [...SL.map((s0) => [CX + .6, .4, 0, s0, 1.6, 14]), ...JUMPS.map((j) => [HX, .3, 0, j.t0 + .02, .7, 8]), ...JUMPS.map((j) => [HX, .3, 0, j.t0 + j.d, .6, 7]), [CX, 1.5, 0, DROP, 2.2, 18]]);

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
  { t0: S.s2 + .25, t1: S.s3, small: 'SPECIAL MOVE', big: 'SALTO', glyph: '▲', col: '#ffd23a' },
  { t0: S.s3 + .3, t1: S.s3 + 1.5, small: 'SPECIAL MOVE', big: 'TERREMOTO', glyph: '◉', col: '#ff9a3a' },
  { t0: S.s5 + .3, t1: S.s6, small: 'ATAQUES ESQUIVADOS', big: 'count', glyph: '▲', col: '#ffffff' },
];
function drawBanner(t) {
  const b = BANNERS.find((q) => t >= q.t0 && t < q.t1); ban.style.display = b ? '' : 'none'; if (!b) return;
  const a = t - b.t0, out = b.t1 - t, k = back(clamp(a / .28)), sl = out < .18 ? (1 - out / .18) : 0;
  banSmall.textContent = b.small; banGlyph.textContent = b.glyph; banGlyph.style.fill = b.col;
  let big = b.big, bump = 99; if (big === 'count') { const done = SL.filter((s0) => t >= s0 + .35); big = String(done.length); bump = done.length ? t - done[done.length - 1] - .35 : 99; }
  banBig.textContent = big; banBig.style.fontSize = (big.length > 11 ? 56 : 66) + 'px'; banSmall.style.fontSize = (b.small.length > 14 ? 30 : 36) + 'px';
  const s = (.6 + .4 * k) * (1 + .25 * Math.max(0, wobble(bump, 20, 6)));
  ban.setAttribute('transform', `translate(${540 - 900 * sl} 340) scale(${(1.2 * s).toFixed(3)}) rotate(${(-2 * (1 - k)).toFixed(2)})`);
}

function wordCap(text, { t0, t1, y = 1330, size = 128, color = '#ffffff' }) {
  const sh = el('text', {}), tx = el('text', {});
  for (const e of [sh, tx]) { e.textContent = text; STY(e, { fontSize: size + 'px', strokeWidth: size * .2 + 'px', letterSpacing: '.02em' }); }
  STY(sh, { fill: 'rgba(20,14,18,.35)', stroke: 'rgba(20,14,18,.35)' }); STY(tx, { fill: color, stroke: '#1b1a20' });
  return (t) => { const a = t - t0, on = a >= 0 && t < t1, s = a < .07 ? lerp(1.35, .94, a / .07) : 1 + .06 * wobble(a - .07, 30, 9);
    for (const [e, o] of [[sh, size * .08], [tx, 0]]) { e.style.display = on ? '' : 'none'; e.setAttribute('transform', `translate(540 ${(y + o).toFixed(1)}) scale(${s.toFixed(3)}) translate(0 ${(size * .35).toFixed(1)})`); } };
}
const words = (SPEC.words || []).map((w) => { const big = w.hi; const n = w.w.length; return wordCap(w.w, { t0: w.t0, t1: w.t1, color: big ? '#ffd23a' : '#ffffff', size: big ? Math.min(150, 1150 / Math.max(4, n)) : Math.min(124, 1400 / Math.max(4, n)) }); });
const oof = caption(SPEC.oof || 'oof', { t0: DROP + .12, t1: DROP + 1.6, x: 0, y: 0, size: 96, tilt: 8, hit: 1.7 });
// ---------------------------------------------------------------- motion
FACES.stare = { eyes: 'wide', brow: -10, lift: 16, mouth: 'line' };
FACES.smug = { eyes: 'dot', brow: 14, lift: -4, mouth: 'side', look: [10, 0] };
const DROP_Y = 5.2 * CS + .1;
function jumpAt(a) { for (const j of JUMPS) if (a >= j.t0 - .14 && a < j.t0 + j.d + .25) return j; return null; }
function heroY(a) {
  if (a >= T_SUPER && a < T_CUT6) return 46 * ((a - T_SUPER) / (T_CUT6 - T_SUPER)) ** 1.5;
  if (a >= T_CUT6 && a < DROP) return lerp(36, DROP_Y, ((a - T_CUT6) / (DROP - T_CUT6)) ** 1.6);
  if (a >= DROP && a < DROP + .16) return lerp(DROP_Y, 0, (a - DROP) / .16);
  const j = jumpAt(a); if (!j) return 0; const k = (a - j.t0) / j.d; return k > 0 && k < 1 ? j.h * 4 * k * (1 - k) : 0;
}
function jumpPose(a, base, idle) {
  const j = jumpAt(a); if (!j) return idle;
  const k = (a - j.t0) / j.d, big = j.h > 3;
  if (k < 0) return mix(idle, { ...POSES.crouch(), face: 'focus' }, smooth(-.3, -.05, k * j.d / .45));
  if (k < 1) { const q = big ? POSES.leap(k) : POSES.hop(k, 1); return { ...q, face: big ? (k < .5 ? 'happy' : 'grin') : 'grin', sq: 1 + .08 * Math.exp(-k * 6), air: true }; }
  return mix({ ...POSES.land(), face: 'grin', sq: .85 }, idle, smooth(0, .25, a - j.t0 - j.d));
}
function heroPose(t) {
  const a = act(t), y = heroY(a);
  if (t < S.s3) {
    const at = { x: 0, z: 2.5, yaw: 0 };
    if (t < S.s2) return { ...POSES.stand(t), ...at, head: [0, 14 * Math.sin(t * 1.4), 0], face: t < 2.2 ? 'smile' : 'awkward' };
    const idle = { ...POSES.stand(t), ...at, armL: [4, 8, 10], armR: [4, 8, 10], face: t < 4.4 ? 'awkward' : t < 6.0 ? 'grin' : 'awkward' };
    return { ...jumpPose(a, at, idle), ...at, y };
  }
  if (a >= T_SUPER && a < DROP + .16) {
    const up = a < T_CUT6, k = up ? (a - T_SUPER) / (T_CUT6 - T_SUPER) : (a - T_CUT6) / (DROP - T_CUT6);
    const q = up ? { ...POSES.leap(Math.min(.5, k)), face: 'happy' } : { ...POSES.leap(.5 + .5 * k), armL: [170, 30, 10], armR: [170, 30, 10], face: 'go', head: [20, 0, 0] };
    return { ...q, x: up ? HX : CX, z: 0, y, yaw: up ? HYAW * (1 - k) : -20, air: true };
  }
  if (a >= DROP + .16) {
    const b = a - DROP - .16;
    return { ...mix({ ...POSES.land(), sq: .78, face: 'happy' }, { ...POSES.cheer(t), face: 'happy' }, back(clamp((b - .05) / .3))), x: CX, z: 0, y: b > .4 ? Math.abs(Math.sin((b - .4) * 6.5)) * .5 : 0, yaw: -14 + 8 * Math.sin(t * 1.3) };
  }
  const at = { x: HX, z: 0, yaw: HYAW };
  const cocky = a > SLAMS[2] + .9;
  const idle = { ...POSES.stand(t), ...at, armL: [22, 16, 40], armR: [22, 16, 40], face: a < SLAMS[0] ? 'worry' : cocky ? 'smug' : 'grin', head: [0, 0, 0] };
  return { ...jumpPose(a, at, idle), ...at, y };
}
function champPose(t) {
  const a = act(t), base = { x: CX, z: 0, y: 0, yaw: CYAW };
  let q = { ...POSES.stand(t, 1), armL: [34, 40, 90], armR: [34, 40, 90], lean: 4, face: a < SLAMS[0] ? 'smug' : a < SLAMS[1] + .6 ? 'shock' : a < SLAMS[3] - .7 ? 'yell' : 'worry' };
  for (const s0 of SLAMS) {
    const b = a - s0; if (b < -.65 || b > .7) continue;
    const wind = { ...q, armL: [178, 14, 30], armR: [178, 14, 30], lean: -12, sq: 1.06, head: [-10, 0, 0], legL: [0, 4, 0], legR: [0, 4, 0], face: 'yell' };
    const hit = { legL: [52, 10, 92], legR: [46, 10, 88], armL: [74, 8, 0], armR: [74, 8, 0], lean: 44, head: [-24, 0, 0], sq: .9, face: 'go' };
    q = b < -.1 ? mix(q, wind, smooth(-.65, -.25, b)) : b < 0 ? mix(wind, hit, (b + .1) / .1) : mix(hit, q, smooth(.25, .7, b));
  }
  if (a > T_SUPER + .2) q = { ...POSES.stand(t, 2), armL: [20, 30, 50], armR: [20, 30, 50], lean: -10, head: [-38, 6 * Math.sin(t * 3), 0], face: a > DROP - .35 ? 'scared' : 'stare' };
  return { ...q, ...base };
}
function fighterPose(f, i, t) {
  const b = Math.sin(t * 6 + i * 2);
  const P = [{ armL: [90, 30, 110], armR: [90, 30, 110], lean: 6, face: 'grin' }, { armL: [150, 30, 20], armR: [30, 20, 60], face: 'smile' }, { armL: [80, 50, 30], armR: [80, 50, 30], face: 'focus' }, { armL: [100, 20, 120], armR: [40, 30, 60], face: 'grin' }][i];
  return { ...POSES.stand(t, i), ...P, x: f.p[0], z: f.p[1], y: .12 * Math.abs(b), yaw: f.yaw };
}

// ---------------------------------------------------------------- cameras (hard cuts)
function shot(t) {
  const a = act(t), hy = heroY(a);
  if (t < S.s2) { const k = (t - S.s1) / (S.s2 - S.s1); return { p: [lerp(-2, 1.2, k), lerp(5.4, 4.6, k), lerp(16, 11.5, k)], l: [0, lerp(4.4, 4.0, k), 0], fov: 58, roll: -1 }; }
  if (t < S.s3) { const k = (t - S.s2) / (S.s3 - S.s2); return { p: [lerp(.8, .4, k), 5.0, lerp(14, 13, k)], l: [0, 5.4, 2.5], fov: 54, roll: 1.5 }; }
  if (t < S.s3 + 1.0) { const k = (t - S.s3) / 1.0; return { p: [lerp(.4, .9, k), 2.4, lerp(11.5, 10.5, k)], l: [CX - .3, lerp(6.0, 6.6, k), 0], fov: 56, roll: -3 }; }
  if (t < S.s4) { const k = (t - S.s3 - 1) / 2.6; return { p: [lerp(.4, .2, k), 5.2, lerp(17.5, 16.5, k)], l: [.3, 4.8 + .3 * hy, 0], fov: 56, roll: 0 }; }
  if (t < S.s5) { const k = (t - S.s4) / (S.s5 - S.s4); const ang = lerp(-.25, -1.1, k); return { p: [HX + 8 * Math.sin(ang), 1.0, 8 * Math.cos(ang)], l: [HX + .6, 3.9 + .72 * hy, 0], fov: 62, roll: 3 }; }
  if (t < S.s6) { const k = (t - S.s5) / (S.s6 - S.s5); return { p: [lerp(.6, .2, k), 5.5 + .5 * hy, lerp(21, 23, k)], l: [.3, 5.2 + .6 * hy, 0], fov: 58, roll: -1 }; }
  if (t < T_CUT6) return { p: [HX + 2.5, 3.5 + .85 * hy, 15], l: [HX, 4.5 + hy, 0], fov: 56, roll: 2 };
  if (t < DROP + .06) return { p: [CX - 3.2, 1.2, 8.5], l: [CX, 9.5, 0], fov: 64, roll: -4 };
  if (t < S.s7) { const k = smooth(DROP + .06, S.s7, t); return { p: [lerp(CX - 1.5, CX + .5, k), 4.6, lerp(12, 13, k)], l: [CX, 3.8, 0], fov: 56, roll: 0 }; }
  const k = (t - S.s7) / 3.8; return { p: [CX + lerp(-2.5, 2.5, k), lerp(3.4, 4.2, k), 11.5], l: [CX, 4.2, 0], fov: 58, roll: 0 };
}

// ---------------------------------------------------------------- render
function renderOld(t, rt) {
  const a = act(t);
  const excite = t < S.s3 ? .35 : t < S.s6 ? .5 + .35 * smooth(S.s5, S.s6, t) : t > DROP ? 1 : .7;
  crowdAt(t, excite);
  towers.forEach((g, i) => { g.userData.flag.rotation.y = .25 * Math.sin(t * 3 + i); });
  pose(hero, heroPose(t));
  const cOn = t >= S.s3 && a < DROP; champ.root.visible = cOn; if (cOn) { pose(champ, champPose(t)); champ.root.scale.setScalar(CS); }
  popPieces(champPieces, a - DROP, [CX, -.2, 0], 0); if (t < S.s3 || t >= S.s7) champPieces.root.visible = false;
  const fOn = t < S.s3; FIGHTERS.forEach((f, i) => { f.K.root.visible = fOn; if (fOn) pose(f.K, fighterPose(f, i, t)); });
  FIGHTERS.forEach((f, i) => { const fx = f.fx === 'fire' ? [fxF[i === 3 ? 6 : 0], fxF[i === 3 ? 7 : 1]] : f.fx === 'zap' ? [fxF[2], fxF[3]] : [fxF[4], fxF[5]]; const k = fOn ? 1 : 0; fx[0](t, fOn ? handPos(f.K, 'L') : V0, k, .4, 1.2); fx[1](t, fOn ? handPos(f.K, 'R') : V0, k, .4, 1.2); });
  // shockwaves
  const WC = CX - 1.3; let last = -1;
  SLAMS.forEach((s0, i) => { const b = a - s0, [m, d] = waves[i], on = b > 0 && b < 1.1; m.visible = d.visible = on; if (b > 0) last = i; if (!on) return;
    const r = .8 + WAVE_V * b; m.position.set(WC, .25, 0); m.scale.set(r, r, 1 + 2 * b); m.material.opacity = (1 - b / 1.1) ** 1.5;
    d.position.set(WC, .3, 0); d.scale.set(r * .96, r * .96, .5 + b); d.material.opacity = .55 * (1 - b / 1.1); });
  const cb = last >= 0 ? a - SLAMS[last] : 99; crack.position.set(WC, .04, 0); crack.scale.setScalar(4 + 4 * easeOut(cb / .3)); crack.material.opacity = cb < 2 ? (1 - cb / 2) : 0; crack.visible = cb < 2 && t < S.s6;
  rocks(a, WC); puffs(a);
  const hy = hero.root.position.y; shadowBlob.position.set(hero.root.position.x, .05, hero.root.position.z); const bs = hy > .3 ? 1.1 + 1.6 * clamp(1 - hy / 36) : 0; shadowBlob.scale.setScalar(Math.max(1e-3, bs)); shadowBlob.material.opacity = .3 * clamp(1 - hy / 40) * (hy > .3 ? 1 : 0);
  // camera + shakes
  const c = shot(t);
  const sh = SLAMS.reduce((s, s0, i) => s + (i ? .22 : .4) * wobble(a - s0, 38, 6), 0) + .45 * wobble(a - DROP, 34, 5);
  camera.fov = c.fov; camera.updateProjectionMatrix();
  camera.position.set(c.p[0] + sh * .5, c.p[1] + sh, c.p[2]); camera.lookAt(c.l[0] + sh * .3, c.l[1] + sh * .4, c.l[2]); camera.rotateZ((c.roll + 6 * sh) * D); camera.updateMatrixWorld();
  stage.render();
  // HUD
  const headTop = (K, s = 1) => { K.root.updateMatrixWorld(true); const p = K.head.localToWorld(new THREE.Vector3(0, 1.05 + .25 / s, 0)); return onScreen(camera, p.x, p.y, p.z); };
  const visible = (p) => p[0] > 90 && p[0] < 990 && p[1] > 240 && p[1] < 1700;
  { const p = headTop(hero); tagHero(visible(p), p[0], p[1], t >= S.s7 ? 'LEVEL 83' : 'LEVEL 3', 99); }
  { const p = cOn ? headTop(champ, CS) : [0, 0]; tagChamp(cOn && visible(p) && !(t >= T_CUT6 && t < DROP + .06), p[0], p[1], 'LEVEL 80', 99); }
  FIGHTERS.forEach((f, i) => { const p = fOn ? headTop(f.K) : [0, 0]; tagF[i](fOn && visible(p) && t < S.s2, p[0], p[1], `LEVEL ${f.lvl}`, 99); });
  drawBanner(t);
  words.forEach((f) => f(rt));
  const [ox, oy] = onScreen(camera, CX + .8, 6 + 2.5 * easeOut((a - DROP) / .5), 0); oof(t, clamp(ox, 200, 880), clamp(oy, 420, 1180));
}
// ##################################################################################################
// #  LONG CUT: the edit list (SPEC.edl) plays pieces of the original timeline ("old", story time)   #
// #  and new scenes in between.                                                                    #
// ##################################################################################################
const EDL = SPEC.edl || [{ at: 0, len: 999, old: 0 }];
const segAt = (t) => EDL.find((s) => t < s.at + s.len) || EDL[EDL.length - 1];
const segOf = (name) => EDL.find((s) => s.name === name) || { at: -99, len: 0 };
FACES.laugh = { eyes: 'happy', brow: -6, lift: 12, mouth: 'laugh' };
FACES.tired = { eyes: 'shut', brow: -18, lift: 6, mouth: 'o' };
const SWEAT = [new THREE.Color(1.2, 1.9, 2.6), new THREE.Color(.9, 1.6, 2.4)];
const sweatFx = makeEmbers(14, SWEAT, 31, .55);
const jaja = FIGHTERS.map((f, i) => caption(i % 2 ? 'JAJA' : 'JA JA', { t0: segOf('laugh').at + .35 + i * .3, t1: segOf('laugh').at + segOf('laugh').len, x: 0, y: 0, size: 64, tilt: i % 2 ? 8 : -8, hit: 1.6 }));
const NB = (name, dt0, dt1, small, big, glyph, col) => ({ t0: segOf(name).at + dt0, t1: segOf(name).at + dt1, small, big, glyph, col });
const NEWBAN = [
  NB('train', .3, 4.8, 'ENTRENAMIENTO', 'days', '▲', '#ffd23a'),
  NB('enter', .7, 4.0, 'EL CAMPEÓN', 'INVICTO', '♛', '#ffd23a'),
  NB('tired', .4, 4.0, 'ENERGÍA DEL CAMPEÓN', 'energy', '◉', '#ff9a3a'),
  NB('win', 1.0, 4.8, 'TÍTULO GANADO', 'CAMPEÓN', '♛', '#ffd23a'),
];
const SKY0 = new THREE.Color('#86c8ff'), SKY1 = new THREE.Color('#ffb48a');
const crowdMeshes = [cBody, cHead, cHair, cArm];
function quiet(t) {
  champ.root.visible = false; champPieces.root.visible = false;
  FIGHTERS.forEach((f) => { f.K.root.visible = false; });
  for (const f of fxF) f(t, V0, 0); sweatFx(t, V0, 0);
  waves.forEach(([m, d]) => { m.visible = d.visible = false; }); crack.visible = false; rocks(-99, 0); puffs(-99); shadowBlob.material.opacity = 0;
  towers.forEach((g, i) => { g.userData.flag.rotation.y = .25 * Math.sin(t * 3 + i); });
  scene.background.copy(SKY0); crowdMeshes.forEach((m) => { m.visible = true; }); stage.sun.color.set(0xfff2dc);
}
const faceTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z) / D;
function setCam(c) { camera.fov = c.fov; camera.updateProjectionMatrix(); camera.position.set(...c.p); camera.lookAt(...c.l); camera.rotateZ((c.roll || 0) * D); camera.updateMatrixWorld(); }
function drawBanner2(t) {
  const b = NEWBAN.find((q) => t >= q.t0 && t < q.t1); if (!b) return false;
  const a = t - b.t0, out = b.t1 - t, k = back(clamp(a / .28)), sl = out < .18 ? (1 - out / .18) : 0;
  let big = b.big, bump = 99;
  if (big === 'days') { const n = Math.max(1, Math.round(100 * easeIn(clamp(a / 3.8)))); big = 'DÍA ' + n; }
  if (big === 'energy') { const n = Math.max(0, Math.round(12 * (1 - clamp(a / 2.8)))); big = n + '%'; banBig.style.fill = n < 5 ? '#ff5a4a' : '#ffd23a'; } else banBig.style.fill = '#ffd23a';
  ban.style.display = ''; banSmall.textContent = b.small; banGlyph.textContent = b.glyph; banGlyph.style.fill = b.col;
  banBig.textContent = big; banBig.style.fontSize = '66px'; banSmall.style.fontSize = (b.small.length > 14 ? 30 : 36) + 'px';
  ban.setAttribute('transform', `translate(${540 - 900 * sl} 340) scale(${(1.2 * (.6 + .4 * k)).toFixed(3)}) rotate(${(-2 * (1 - k)).toFixed(2)})`); return true;
}
function hudCommon(t, heroText, fTags = true) {
  const headTop = (K, s = 1) => { K.root.updateMatrixWorld(true); const p = K.head.localToWorld(new THREE.Vector3(0, 1.05 + .25 / s, 0)); return onScreen(camera, p.x, p.y, p.z); };
  const vis = (p) => p[0] > 90 && p[0] < 990 && p[1] > 240 && p[1] < 1700;
  { const p = headTop(hero); tagHero(vis(p), p[0], p[1], heroText[0], heroText[1]); }
  { const p = champ.root.visible ? headTop(champ, CS) : [0, 0]; tagChamp(champ.root.visible && vis(p), p[0], p[1], 'LEVEL 80', 99); }
  FIGHTERS.forEach((f, i) => { const p = f.K.root.visible ? headTop(f.K) : [0, 0]; tagF[i](fTags && f.K.root.visible && vis(p), p[0], p[1], `LEVEL ${f.lvl}`, 99); });
  if (!drawBanner2(t)) ban.style.display = 'none';
  words.forEach((f) => f(t)); oof(-99, 0, 0);
}
function renderNew(name, l, t) {
  quiet(t);
  let heroText = ['LEVEL 3', 99], ex = .4, fTags = true;
  if (name === 'laugh') {
    pose(hero, { ...POSES.stand(t), x: 0, z: 2.5, yaw: 0, armL: [4, 4, 10], armR: [4, 4, 10], lean: 4, head: [4, 0, -5], face: l < .6 ? 'awkward' : 'worry' });
    const OFF = [[-3.9, 1.2], [3.9, 1.6], [-2.4, -2.0], [2.6, -2.3]];
    FIGHTERS.forEach((g, j) => { g.K.root.visible = true; const x = OFF[j][0], z = 2.5 + OFF[j][1], b = Math.abs(Math.sin(t * 11 + j * 1.7));
      pose(g.K, { ...POSES.point(t, j), x, z, y: .25 * b, yaw: faceTo(x, z, 0, 2.5), lean: -8 + 10 * b, face: 'laugh', head: [-14 + 8 * b, 0, 6 * Math.sin(t * 9 + j)] }); });
    const ang = lerp(-.35, .35, l / 4);
    setCam({ p: [Math.sin(ang) * 13, 5.8, 2.5 + Math.cos(ang) * 13], l: [0, 4.0, 2.5], fov: 56, roll: 0 });
    ex = .6; fTags = false;
  } else if (name === 'train') {
    // sunset, empty arena, jumps getting higher
    scene.background.copy(SKY0).lerp(SKY1, .85); crowdMeshes.forEach((m) => { m.visible = false; }); stage.sun.color.set(0xffc49a);
    const P = .8, i = Math.floor(l / P), a = (l - i * P) / P, h = 1 + i * 1.3, air = a > .12 && a < .92, k = (a - .12) / .8;
    const y = air ? h * 4 * k * (1 - k) : 0;
    const q = air ? { ...(h > 3 ? POSES.leap(k) : POSES.hop(k, 1)), face: 'focus' } : a <= .12 ? { ...POSES.crouch(), face: 'focus' } : { ...POSES.land(), face: 'focus' };
    pose(hero, { ...q, x: 0, z: 0, y, yaw: 20, air });
    shadowBlob.position.set(0, .05, 0); shadowBlob.scale.setScalar(y > .2 ? 1.4 : 1e-3); shadowBlob.material.opacity = y > .2 ? .25 : 0;
    setCam({ p: [4.5, 4.2, 15], l: [0, 4.6 + .45 * y, 0], fov: 56, roll: -2 });
    heroText = ['LEVEL 3', 99];
  } else if (name === 'enter') {
    const k = clamp(l / 2.8), z = lerp(-11, 0, k), ph = l * 9;
    champ.root.visible = true; champ.root.scale.setScalar(CS);
    const walk = { ...mix(POSES.stand(t), POSES.run(ph), .45), armL: [30 + 20 * Math.sin(ph), 30, 80], armR: [30 - 20 * Math.sin(ph), 30, 80], face: 'smug' };
    const flex = { ...POSES.stand(t), armL: [150, 40, 110], armR: [150, 40, 110], lean: -6, face: 'grin', head: [-8, 0, 0] };
    pose(champ, { ...mix(walk, flex, smooth(2.8, 3.2, l)), x: CX, z, yaw: lerp(0, CYAW, smooth(2.6, 3.2, l)) });
    pose(hero, { ...POSES.stand(t), x: HX, z: 0, yaw: HYAW, armL: [40, 20, 60], armR: [40, 20, 60], lean: -6, face: 'worry' });
    setCam(l < 2.8 ? { p: [CX - 1.2, 2.0, z + 9.5], l: [CX, 6.2, z], fov: 56, roll: -2 } : { p: [-.2, 4.6, 16], l: [.3, 4.6, 0], fov: 56, roll: 0 });
    ex = .95;
  } else if (name === 'tired') {
    champ.root.visible = true; champ.root.scale.setScalar(CS);
    const br = Math.sin(t * 9);
    pose(champ, { x: CX, z: 0, yaw: CYAW, legL: [30, 8, 50], legR: [26, 8, 46], armL: [56, 14, 30], armR: [56, 14, 30], lean: 38 + 3 * br, head: [-30, 0, 0], sq: 1 + .03 * br, face: 'tired' });
    champ.root.updateMatrixWorld(true); const hp = champ.head.localToWorld(new THREE.Vector3(.75, .3, .3)); sweatFx(t * .7, hp, 1, .4, -2.2);
    const b = Math.abs(Math.sin(t * 6.5)), hy = 1.2 * b;
    pose(hero, { ...(hy > .25 ? POSES.hop(.5 + .5 * Math.sin(t * 6.5), 1) : POSES.stand(t)), x: HX, z: 0, y: hy, yaw: HYAW, air: hy > .25, face: 'smug' });
    setCam(l < 2.2 ? { p: [CX - 3.4, 4.4, 11.5], l: [CX - .2, 4.0, 0], fov: 54, roll: 2 } : { p: [-.4, 4.4, 15], l: [.2, 4.2, 0], fov: 56, roll: 0 });
    ex = .7;
  } else if (name === 'win') {
    champPieces.root.visible = true; popPieces(champPieces, 4 + l, [CX + 1.2, -.2, -5], 0);
    const n = l < .6 ? 3 : Math.round(lerp(3, 83, easeOut((l - .6) / .7))); heroText = ['LEVEL ' + n, l - .6];
    pose(hero, { ...POSES.cheer(t), x: CX, z: 0, y: Math.abs(Math.sin(l * 6.5)) * .45, yaw: -14 + 8 * Math.sin(t * 1.3), face: 'happy' });
    const OFF = [[-4.4, 2.5], [4.6, 2.2], [-3.2, -2.6], [3.6, -2.4]];
    FIGHTERS.forEach((g, j) => { if (l < .5) return; g.K.root.visible = true; const x = CX + OFF[j][0], z = OFF[j][1]; pose(g.K, { ...POSES.cheer(t, j), x, z, y: Math.abs(Math.sin(t * 7 + j)) * .4, yaw: faceTo(x, z, CX, 0), face: 'happy' }); });
    setCam({ p: [CX + lerp(1.5, .4, l / 4.8), lerp(4.4, 4.8, l / 4.8), lerp(14, 12, l / 4.8)], l: [CX, 4.6, 0], fov: 56, roll: 0 });
    ex = 1; fTags = false;
  }
  crowdAt(t, ex);
  stage.render();
  hudCommon(t, heroText, fTags);
  if (name === 'laugh') FIGHTERS.forEach((g, j) => { g.K.root.updateMatrixWorld(true); const p = g.K.head.localToWorld(new THREE.Vector3(0, 1.9, 0)), [x, y] = onScreen(camera, p.x, p.y, p.z); jaja[j](t, clamp(x, 160, 920), clamp(y, 380, 1200)); });
  else jaja.forEach((f) => f(-99, 0, 0));
}
function renderAt(t) {
  const s = segAt(t), l = t - s.at;
  if ('old' in s) { jaja.forEach((f) => f(-99, 0, 0)); sweatFx(t, V0, 0); scene.background.copy(SKY0); crowdMeshes.forEach((m) => { m.visible = true; }); stage.sun.color.set(0xfff2dc); banBig.style.fill = '#ffd23a'; renderOld(s.old + l, t); } else renderNew(s.name, l, t);
}

window.addEventListener('hf-seek', (e) => renderAt(e.detail.time));
window.renderAt = renderAt;
renderAt(window.__hfThreeTime || 0);
window.__ready = true;
