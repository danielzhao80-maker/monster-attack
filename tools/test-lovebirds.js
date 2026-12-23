// 💘 Love Birds: flies over everything, love arrows drain your life into her, and her love spell makes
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
// 🐦 THE LOVE BIRDS: the 30% boss, their loot and their powers
const L = `MONSTER_CLASSES.find(c => c.name === 'Love Birds')`;
check(q(`${L}.loveBird && ${L}.isBossOnly && ${L}.phasing && ${L}.body`) === 'lovebird', 'the Love Birds are a flying boss with their own bodies');
check(/kind === 'lovebird'/.test(html) && /function buildBirdFigure/.test(html) && /LOVEBIRD_PALS/.test(html), 'the 3D birds: giant, wings that flap, a heart on the chest');
const rolls = JSON.parse(q(`(function(){ localStorage.setItem(EVENT_FORCE_KEY, 'off'); wave = 10; var o = { birds: 0, muscle: 0 }; for (var i = 0; i < 6000; i++) { var n = rollMonsterClass().name; if (n === 'Love Birds') o.birds++; if (n === 'Muscle Man') o.muscle++; } return JSON.stringify(o); })()`));
q(`localStorage.removeItem(EVENT_FORCE_KEY)`);
check(rolls.birds > 1500 && rolls.birds < 2100, 'they are about 30% of boss waves', JSON.stringify(rolls));
check(rolls.muscle > 420 && rolls.muscle < 800, '…and Muscle Man is still about 10%');
// a boss wave spawns BOTH
const pair = JSON.parse(q(`(function(){ wave = 10; monsters = []; currentMonsterClass = ${L}; spawnMonster(); return JSON.stringify({ n: monsters.length, both: monsters.every(function(m){ return m.loveBird && m.isBoss; }), mates: monsters[0].mate === monsters[1] && monsters[1].mate === monsters[0], twin: !!monsters[1].twin }); })()`));
check(pair.n === 2 && pair.both && pair.mates && pair.twin, 'a boss wave brings the PAIR (pink and red)', JSON.stringify(pair));
// in the air, circling, feathers, swoop + 10 s stun
q(`(function(){ monsters = []; bullets = []; summonLoveBirds(); player.hp = player.maxHp = 1e6; player.invincible = 0; player._lbImmune = 0; player.stunned = 0; cheats.godMode = false; monsters.forEach(function(m){ m.diveCd = 99999; m.featherCd = 99999; }); })()`);
check(q(`monsters.length === 2 && monsters.every(function(m){ return m.isBoss && m.hp === m.maxHp; })`), 'Owner / [U]: summon them (both bosses)');
const fly = JSON.parse(q(`(function(){ for (var k = 0; k < 120; k++) update(); return JSON.stringify({ fly: Math.round(Math.min(monsters[0].fly, monsters[1].fly)), d: Math.round(Math.hypot(monsters[0].x - player.x, monsters[0].y - player.y)) }); })()`));
check(fly.fly > 90 && fly.d > 150 && fly.d < 420, 'they fly high and circle around you', JSON.stringify(fly));
check(q(`(function(){ bullets = []; monsters[0].featherCd = 0; update(); return bullets.filter(function(b){ return b.owner === 'monster' && b.overAll; }).length; })()`) >= 3, 'they rain feathers down from the sky');
const sw = JSON.parse(q(`(function(){ bullets = []; var m = monsters[0]; m.diveCd = 0; var hp = player.hp, o = { minFly: 999 }; for (var k = 0; k < 80 && !(player.stunned > 0); k++) { update(); o.minFly = Math.min(o.minFly, m.fly); }
  o.stun = player.stunned; o.hurt = hp - player.hp; return JSON.stringify(o); })()`));
check(sw.minFly < 45 && sw.hurt > 0, 'one SWOOPS down at you', JSON.stringify(sw));
check(sw.stun >= 590, '…and you are STUNNED for 10 seconds');
check(q(`(function(){ var m = monsters[1]; player.stunned = 0; m.dive = { t: 0 }; m.x = player.x + 20; m.y = player.y; m.fly = 20; update(); return player.stunned === 0 || player.stunned < 5; })()`), '…but not again straight away (no stun-lock)');
// one dies → no drops yet, the other is heartbroken; both → drops
q(`localStorage.removeItem(GIANT_FEATHER_KEY); localStorage.removeItem(EAGLE_WING_KEY);`);
check(q(`(function(){ var a = monsters[0]; a.hp = 0; return loveBirdDrops(a, function(){ return 0; }).length; })()`) === 0, 'beat one: no loot yet — its mate is still up');
q(`(function(){ var a = monsters[0]; monsters.splice(0, 1); for (var k = 0; k < 3; k++) update(); })()`);
check(q(`monsters[0].heartbroken === true`), '…and the other one is HEARTBROKEN (faster)');
check(q(`JSON.stringify(loveBirdDrops(monsters[0], function(){ return 0.99; }))`) === '[]', 'beat both, an unlucky roll: nothing');
const all = JSON.parse(q(`(function(){ var c0 = coins, p0 = points; var got = loveBirdDrops(monsters[0], function(){ return 0; }); return JSON.stringify({ n: got.length, feather: hasGiantFeather(), eagle: hasEagleWing(), parrots: parrotIdx() > -1, flesh: Number(coins - c0), pts: points - p0 }); })()`));
check(all.n === 5 && all.feather && all.eagle && all.parrots && all.flesh === 50 && all.pts === 3, 'beat both, the lucky roll: Giant Feather, Eagle Wing, Parrot Duo, 50 flesh, 3 points', JSON.stringify(all));
check(/rnd\(\) < 0\.01 && !hasGiantFeather/.test(html) && /rnd\(\) < 0\.10 && !hasEagleWing/.test(html) && /rnd\(\) < 0\.20 && parrotIdx/.test(html) && /rnd\(\) < 0\.30\) \{ addCoins\(50\)/.test(html) && /rnd\(\) < 0\.50\) \{ points \+= 3/.test(html), 'the chances: 1% · 10% · 20% · 30% · 50%');
// 🪶 Giant Feather
q(`monsters = []; bullets = []; spawnCastleMonster(MONSTER_CLASSES[0].name, false, player.x + 70, player.y); monsters[0]._castle = false; monsters[0].hp = monsters[0].maxHp = 1e6; player.angle = 0; featherCd = 0;`);
check(q(`(function(){ var ok = throwGiantFeather(player); for (var k = 0; k < 12; k++) update(); return ok && monsters[0].stunned >= 1180 && monsters[0].tickled > 0; })()`), '[I] 🪶 Giant Feather: TICKLED — stunned for 20 seconds');
check(q(`throwGiantFeather(player)`) === false, '…then a cooldown');
// 🦅 Eagle Wing
const ew = JSON.parse(q(`(function(){ player.birdFly = 0; eagleCd = 0; player.z = 0; player.vz = 0; var onGround0 = tryJump(player); var flew = eagleWing(player); var o = { flew: flew, jumped: onGround0 };
  for (var k = 0; k < 120; k++) fallTick(player); o.high = Math.round(player.z); for (var k = 0; k < 600; k++) fallTick(player); o.after = Math.round(player.z); o.cd = eagleWing(player); return JSON.stringify(o); })()`));
check(ew.jumped && ew.flew && ew.high > 120, '🦅 Eagle Wing: jump, Space again in the air — you FLY above the rooftops', JSON.stringify(ew));
check(ew.after < 40 && ew.cd === false, '…for 10 seconds, then you come down (and it needs a rest)');
check(/else if \(!tryJump\(player\)\) eagleWing\(player\)/.test(html), 'Space in the air is the Eagle Wing');
// 🦜 Parrot Duo
const pd = JSON.parse(q(`(function(){ monsters = []; bullets = []; for (var i = 0; i < 4; i++) spawnCastleMonster(MONSTER_CLASSES[0].name, false, player.x + 140 + i * 25, player.y);
  monsters.forEach(function(m){ m._castle = false; m.hp = m.maxHp = 1e6; }); var pet = petsOwned[parrotIdx()], rt = { x: player.x, y: player.y }, o = { dove: false, flock: false, feathers: 0, stunned: false };
  for (var k = 0; k < 400; k++) { parrotTick(rt, pet, player); if (rt.dive) o.dove = true; if (rt.flock) o.flock = true; }
  o.feathers = bullets.filter(function(b){ return b.bemoji === '🪶'; }).length; o.stunned = monsters.some(function(m){ return m.stunned > 300; }); o.rank = pet.rank; o.eq = equippedPets.indexOf(parrotIdx()) > -1; return JSON.stringify(o); })()`));
check(pd.rank === 'LIMITED' && pd.eq, '🦜 the Parrot Duo is a LIMITED pet and goes out with you', JSON.stringify(pd));
check(pd.dove && pd.stunned && pd.feathers > 0 && pd.flock, '…they swoop (stun), shoot feathers and call a FEATHER FLOCK');
check(/Math\.round\(300 \* F\)/.test(html) && /Math\.round\(90 \* F\)/.test(html) && /F = 0\.9/.test(html), '…10% faster than the Love Birds');
check(/unlockAction\('lovebirds'\)/.test(html) && /unlockAction\('lovebirdloot'\)/.test(html) && /ownerBossLoot\('lovebirdloot'\)/.test(html), 'Owner / [U]: summon them, all their loot');
q(`draw()`);
console.log('\n' + (ok ? 'LOVE BIRDS PASS' : 'LOVE BIRDS FAIL'));
process.exit(ok ? 0 : 1);
