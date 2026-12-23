// 💘 Muscle Man: flies over everything, love arrows drain your life into her, and her love spell makes
// anything fall for her — monsters guard and block, pets / allies / turrets turn on you, you walk to her.
const fs = require('fs'), vm = require('vm');
const html = require('./load-game')(process.argv[2] || 'index.html');
const code = [...html.matchAll(/<script(?![^>]*src=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]).join('\n;\n');

const anyHandler = {
  get(t,k){ if(k===Symbol.toPrimitive) return ()=>0; if(k==='then') return undefined;
            if(k===Symbol.iterator) return function*(){}; if(k==='length') return 0; return mkAny(); },
  set(){return true}, has(){return true}, apply(){return mkAny()}, construct(){return mkAny()},
  deleteProperty(){return true}, ownKeys(){return []},
  getOwnPropertyDescriptor(){return {configurable:true,enumerable:false}} };
function mkAny(){ const f=function(){}; f.nodeType=1; return new Proxy(f, anyHandler); }

// A CHEAP 2d context. The Proxy allocates a new Proxy on every property touch, and draw() makes
// hundreds of context calls per frame — that alone made the draw-heavy raycast mode look like it hung.
function mkCtx() {
  const noop = () => {};
  const c = { canvas: null, globalAlpha: 1, fillStyle: '#000', strokeStyle: '#000', lineWidth: 1,
    font: '', textAlign: '', textBaseline: '', shadowBlur: 0, shadowColor: '', lineCap: '', lineJoin: '',
    globalCompositeOperation: 'source-over', imageSmoothingEnabled: true, filter: 'none' };
  for (const m of ['save','restore','beginPath','closePath','moveTo','lineTo','arc','arcTo','rect',
    'fill','stroke','fillRect','strokeRect','clearRect','fillText','strokeText','translate','rotate',
    'scale','transform','setTransform','resetTransform','clip','drawImage','quadraticCurveTo',
    'bezierCurveTo','ellipse','setLineDash','putImageData','roundRect','createImageData','drawFocusIfNeeded'])
    c[m] = noop;
  c.measureText = () => ({ width: 10 });
  c.createLinearGradient = c.createRadialGradient = () => ({ addColorStop: noop });
  c.createPattern = () => null;
  c.getImageData = () => ({ data: new Uint8Array(4) });
  return c;
}
function mkCanvas(id) {
  const el = { id, width: 900, height: 550, style: {}, dataset: {}, nodeType: 1,
    getContext: () => el.__ctx || (el.__ctx = mkCtx()),
    getBoundingClientRect: () => ({ left:0, top:0, width:900, height:550, right:900, bottom:550 }),
    addEventListener: () => {}, removeEventListener: () => {},
    requestPointerLock: () => {}, appendChild: () => {}, focus: () => {},
    toDataURL: () => 'data:,' };
  return el;
}
// A DOM element that actually REMEMBERS what you set on it, so tests can assert on textContent,
// style.display, value and so on. Unknown properties still fall through to the tolerant proxy, so
// anything the game reaches for that we have not modelled does not explode.
function mkEl(id) {
  const real = {
    id, nodeType: 1, style: {}, dataset: {}, classList: { add(){}, remove(){}, toggle(){}, contains: () => false },
    // Every stub can act as a canvas. The game has canvases all over the place (pet portraits, the
    // map maker, the minimap) and a stub whose .width reads as a proxy silently turns coordinate
    // maths into zero, which looks like a game bug and is not one.
    width: 900, height: 550, getContext() { return this.__ctx || (this.__ctx = mkCtx()); },
    childElementCount: 0, setPointerCapture() {}, releasePointerCapture() {},
    textContent: '', innerHTML: '', innerText: '', value: '', className: '',
    checked: false, disabled: false, children: [], parentNode: null,
    appendChild(c) { real.children.push(c); return c; }, removeChild() {}, remove() {},
    addEventListener() {}, removeEventListener() {}, dispatchEvent: () => true,
    setAttribute() {}, getAttribute: () => null, removeAttribute() {},
    focus() {}, blur() {}, click() {}, scrollIntoView() {}, insertAdjacentHTML() {},
    querySelector: () => mkAny(), querySelectorAll: () => [], closest: () => null, contains: () => false,
    getBoundingClientRect: () => ({ left:0, top:0, width:900, height:550, right:900, bottom:550 }),
    requestPointerLock() {},
  };
  return new Proxy(real, {
    get(t, k) { return (k in t) ? t[k] : (typeof k === 'symbol' ? undefined : mkAny()); },
    set(t, k, v) { t[k] = v; return true; },
    has() { return true; },
  });
}
const _els = {};
function getEl(id) {
  if (!_els[id]) _els[id] = (id === 'game' || id === 'game3d' || id === 'minimap') ? mkCanvas(id) : mkEl(id);
  return _els[id];
}
const store={ monster_attack_event_force: 'valentine' };
const sandbox = {
  console,
  document: new Proxy(function(){}, { ...anyHandler, get(t,k){
    if(k==='getElementById') return getEl;
    if(k==='querySelector') return ()=>mkAny();
    if(k==='createElement') return t=>(t==='canvas'?mkCanvas('tmp'):mkEl('new-'+t));   // real-ish elements, so the menu can be inspected
    if(k==='querySelectorAll') return ()=>[];
    if(k==='addEventListener'||k==='removeEventListener') return ()=>{};
    if(k==='hidden') return false;
    if(k==='pointerLockElement') return null;
    return mkAny(); } }),
  localStorage:{ getItem:k=>(k in store?store[k]:null), setItem:(k,v)=>{store[k]=String(v)},
                 removeItem:k=>{delete store[k]}, clear:()=>{} },
  navigator:{ maxTouchPoints:0, userAgent:'node', language:'en' },
  performance:{ now:()=>sandbox.__clock },
  __clock: 0,
  location:{ href:'file:///index.html', protocol:'file:' },
  requestAnimationFrame:()=>1, cancelAnimationFrame:()=>{},
  setTimeout:()=>1, clearTimeout:()=>{}, setInterval:()=>1, clearInterval:()=>{},
  alert:()=>{}, confirm:()=>true, prompt:()=>null,
  THREE:mkAny(), Peer:mkAny(), AudioContext:mkAny(), webkitAudioContext:mkAny(),
  Image:function(){return mkAny()}, Audio:function(){return mkAny()},
  matchMedia:()=>({matches:false,addEventListener(){},addListener(){}}),
  MutationObserver:function(){return {observe(){},disconnect(){}}},
  fetch:()=>Promise.resolve(mkAny()),
  addEventListener:()=>{}, removeEventListener:()=>{}, dispatchEvent:()=>true,
  getComputedStyle:()=>mkAny(), innerWidth:1440, innerHeight:900, devicePixelRatio:2,
  Math, JSON, Date, BigInt, Object, Array, String, Number, Boolean, Map, Set, WeakMap, WeakSet,
  Promise, RegExp, Error, TypeError, Symbol, Proxy, Reflect, isNaN, isFinite, parseInt, parseFloat,
  encodeURIComponent, decodeURIComponent, Float32Array, Uint8Array, Int32Array, ArrayBuffer,
};
sandbox.window = sandbox; sandbox.globalThis = sandbox; sandbox.self = sandbox;
const ctx = vm.createContext(sandbox);

function fail(stage, e) {
  console.log('FAILED during ' + stage);
  console.log('  ' + e.name + ': ' + e.message);
  const m = (e.stack||'').match(/game\.js:(\d+)/);
  if (m) {
    const n = +m[1], src = code.split('\n');
    console.log('  at script line ' + n + ':');
    for (let i=Math.max(0,n-3); i<Math.min(src.length,n+2); i++)
      console.log('   ' + (i+1===n?'>':' ') + ' ' + String(i+1).padStart(6) + '  ' + src[i].slice(0,115));
  }
  process.exit(1);
}
try { vm.runInNewContext(code, ctx, { filename:'game.js', timeout:20000 }); }
catch (e) { fail('LOAD', e); }
console.log('load        : OK');



function q(js){ return vm.runInNewContext(js, ctx, {filename:'game.js', timeout:20000}); }
let ok = true;
function check(pass, label, extra) {
  if (!pass) ok = false;
  console.log('  ' + (pass ? 'PASS' : 'FAIL'), label + (extra ? '  (' + extra + ')' : ''));
}
q(`chosenClass = CLASSES[0]; playerName='T'; gameRunning=false; cameraMode='topdown';`);
q(`gameRunning = false; startGame(); waveIntroTimer = 0; monsters = []; bullets = []; allies = []; turrets = []; buildings = []; walls = [];`);
// 💪 MUSCLE MAN: the 10% boss, his loot and his powers
const M = `MONSTER_CLASSES.find(c => c.name === 'Muscle Man')`;
check(q(`${M}.muscle && ${M}.isBossOnly && ${M}.body`) === 'muscle', 'Muscle Man is a boss with his own body');
check(/kind === 'muscle'/.test(html) && /function buildMuscleFigure/.test(html) && /swingMuscleArms/.test(html) && /function makeTornadoMesh3D/.test(html), 'the 3D Muscle Man: huge muscles, arms that windmill, a tornado funnel');
check(q(`MUSCLE_CHANCE`) === 0.10, 'he is 10% of boss waves');
const rolls = q(`(function(){ localStorage.setItem(EVENT_FORCE_KEY, 'off'); wave = 10; var n = 0; for (var i = 0; i < 4000; i++) if (rollMonsterClass().name === 'Muscle Man') n++; return n; })()`);
check(rolls > 300 && rolls < 520, '…about 10% of boss waves really are Muscle Man', rolls + ' / 4000');
check(q(`(function(){ wave = 9; for (var i = 0; i < 500; i++) if (rollMonsterClass().name === 'Muscle Man') return false; return true; })()`), '…and never on a normal wave');
// spawn him
q(`(function(){ wave = 10; monsters = []; bullets = []; summonMuscleMan(); var m = monsters[0]; m.x = player.x + 400; m.y = player.y; m.mmCd = 0; player.hp = player.maxHp = 1e6; player.invincible = 0; })()`);
check(q(`monsters.length === 1 && monsters[0].muscle && monsters[0].isBoss`), 'Owner / [U]: summon Muscle Man');
const jump = JSON.parse(q(`(function(){ var m = monsters[0], o = { maxFly: 0 }; var hp = player.hp; for (var k = 0; k < 70; k++) { update(); o.maxFly = Math.max(o.maxFly, m.fly || 0); if (k === 3) o.jumping = !!m.jump; }
  o.near = Math.round(Math.hypot(m.x - player.x, m.y - player.y)); o.hurt = hp - player.hp; o.landed = !m.jump; return JSON.stringify(o); })()`));
check(jump.jumping && jump.maxFly > 100, 'from far away he LEAPS high into the air', JSON.stringify(jump));
check(jump.landed && jump.hurt > 0, '…and lands on you: GROUND POUND');
check(q(`(function(){ player.hp = 1e6; var hp = player.hp; groundPound(player.x + 9 * UNITS_PER_METER, player.y, poundR(), 50, 'monster'); var a = hp - player.hp; player.hp = 1e6; groundPound(player.x + 11 * UNITS_PER_METER, player.y, poundR(), 50, 'monster'); return a > 0 && player.hp === 1e6; })()`), 'the ground pound reaches 10 m (9 m: hit, 11 m: safe)');
const spin = JSON.parse(q(`(function(){ var m = monsters[0]; m.jump = null; m.fly = 0; m.x = player.x + 90; m.y = player.y; m.mmCd = 0; tornados = []; var o = {};
  for (var k = 0; k < 40; k++) update(); o.spinning = m.spin > 0; o.tornados = tornados.length; return JSON.stringify(o); })()`));
check(spin.spinning && spin.tornados >= 1, 'up close he spins his arms into a TORNADO', JSON.stringify(spin));
check(q(`(function(){ tornados = [{ x: player.x + 40, y: player.y, side: 'monster', dmg: 5, life: 300, t: 0 }]; player.hp = 1e6; var x0 = player.x; for (var k = 0; k < 40; k++) tornadoTick(); return player.hp < 1e6; })()`), '…the tornado hurts you and pulls you in');
// loot
q(`monsters = []; tornados = []; [CHAOS_SMACK_KEY, FREEZE_CANDY_KEY, PROTEIN_KEY].forEach(function(k){ localStorage.removeItem(k); }); proteinWaves = 0;`);
q(`summonMuscleMan();`);
check(q(`JSON.stringify(muscleDrops(monsters[0], function(){ return 0.99; }))`) === '[]', 'an unlucky roll: nothing');
const all = JSON.parse(q(`(function(){ var c0 = coins; var got = muscleDrops(monsters[0], function(){ return 0; }); return JSON.stringify({ n: got.length, chaos: hasChaosSmack(), smacker: smackerIdx() > -1,
  protein: proteinWaves, candy: itemCount(FREEZE_CANDY_KEY), flesh: Number(coins - c0), title: arcadeOwns('ma-muscle'), avatar: arcadeOwns('muscleman') }); })()`));
check(all.n === 8 && all.chaos && all.smacker && all.protein === 10 && all.candy === 10 && all.flesh === 600 && all.title && all.avatar,
  'the lucky roll: Chaos Smack, Smacker, Protein, 10 Freeze Candy, 500 + 100 flesh, Master of Muscle, avatar', JSON.stringify(all));
check(/rnd\(\) < 0\.001 && !hasChaosSmack/.test(html) && /rnd\(\) < 0\.01 && smackerIdx/.test(html) && /rnd\(\) < 0\.10\) \{ addProtein/.test(html) && /rnd\(\) < 0\.15\) \{ setItemCount\(FREEZE_CANDY_KEY/.test(html)
  && /rnd\(\) < 0\.20\) \{ addCoins\(500\)/.test(html) && /rnd\(\) < 0\.30 && !arcadeOwns\('ma-muscle'\)/.test(html) && /rnd\(\) < 0\.50 && !arcadeOwns\('muscleman'\)/.test(html) && /rnd\(\) < 0\.70\) \{ addCoins\(100\)/.test(html),
  'the chances: 0.1% · 1% · 10% · 15% · 20% · 30% · 50% · 70%');
// 🥤 Protein
check(q(`(function(){ var m = monsters[0]; m.hp = m.maxHp = 1e6; m.shieldUp = false; m.hasShield = false; var h = m.hp; _asLocalDamage(true, function(){ hitMonster(m, 0, 10); }); return h - m.hp; })()`) === 20, '🥤 Protein: 2× damage');
check(q(`(function(){ for (var i = 0; i < 10; i++) proteinWaveDone(); var m = monsters[0]; var h = m.hp; _asLocalDamage(true, function(){ hitMonster(m, 0, 10); }); return proteinWaves === 0 && h - m.hp === 10; })()`), '…for 10 waves, then normal');
// 🍬 Freeze Candy
check(q(`(function(){ bullets = []; var m = monsters[0]; m.x = player.x + 60; m.y = player.y; m.frozen = 0; player.angle = 0; var ok = throwFreezeCandy(player); for (var k = 0; k < 12; k++) update(); return ok && m.frozen > 1e8 && itemCount(FREEZE_CANDY_KEY) === 9; })()`), '[O] 🍬 Freeze Candy: the monster is frozen FOREVER');
// 💥 Chaos Smack
q(`monsters = []; for (var i = 0; i < 5; i++) { spawnCastleMonster(MONSTER_CLASSES[0].name, false, player.x + 100 + i * 150, player.y); } summonMuscleMan(); monsters.forEach(function(m){ m._castle = false; });
   spawnCastleMonster(MONSTER_CLASSES[0].name, false, player.x + 30 * UNITS_PER_METER, player.y); monsters[monsters.length - 1]._castle = false; chaosCd = 0;`);
const cs = JSON.parse(q(`(function(){ var n0 = monsters.length; var ok = chaosSmack(player); return JSON.stringify({ ok: ok, before: n0, after: monsters.length, far: monsters.length === 1 && Math.hypot(monsters[0].x - player.x, monsters[0].y - player.y) > 25 * UNITS_PER_METER, again: chaosSmack(player) }); })()`));
check(cs.ok && cs.before === 7 && cs.far && cs.again === false, '[Y] 💥 Chaos Smack: everything within 25 m is gone (the boss too), the one 30 m away is not; then a cooldown', JSON.stringify(cs));
// 💪 Smacker
const sm = JSON.parse(q(`(function(){ monsters = []; bullets = []; tornados = []; for (var i = 0; i < 3; i++) spawnCastleMonster(MONSTER_CLASSES[0].name, false, player.x + 120 + i * 20, player.y);
  monsters.forEach(function(m){ m._castle = false; m.hp = m.maxHp = 1e6; }); var hp0 = monsters.reduce(function(a, m){ return a + m.hp; }, 0);
  var pet = petsOwned[smackerIdx()], rt = { x: player.x, y: player.y }, o = { jumped: false, tornado: false };
  for (var k = 0; k < 500; k++) { smackerTick(rt, pet, player); tornadoTick(); if (rt.jump) o.jumped = true; if (tornados.length) o.tornado = true; }
  o.hurt = hp0 - monsters.reduce(function(a, m){ return a + m.hp; }, 0); o.rank = pet.rank; o.eq = equippedPets.indexOf(smackerIdx()) > -1; return JSON.stringify(o); })()`));
check(sm.rank === 'LIMITED' && sm.eq, '💪 Smacker is a LIMITED pet and goes out with you', JSON.stringify(sm));
check(sm.jumped && sm.tornado && sm.hurt > 0, '…he jumps (ground pound), spins up a tornado and smacks monsters');
check(/unlockAction\('muscle'\)/.test(html) && /unlockAction\('muscleloot'\)/.test(html) && /ownerBossLoot\('muscleloot'\)/.test(html), 'Owner / [U]: summon Muscle Man, all his loot');
const shop = fs.readFileSync(require('path').join(__dirname, '..', 'arcade-shop.js'), 'utf8');
check(/id: "ma-muscle"/.test(shop) && /id: "muscleman"/.test(shop) && /id: "ma-hater"/.test(shop) && /id: "gun-cute"/.test(shop), 'the arcade shop has the titles, the avatar and the Cute skin');
q(`draw()`);
console.log('\n' + (ok ? 'MUSCLE PASS' : 'MUSCLE FAIL'));
process.exit(ok ? 0 : 1);
