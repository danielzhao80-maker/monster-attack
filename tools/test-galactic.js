// 🌌 The Galactic update: Galactic Commander (10 levels, 500,000 points), the Galactic Storm and the Galactic Core.
// Run: node tools/test-galactic.js index.html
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
const FAKE = `window.ArcadeShop = (function(){ var s = { owned: [], equipped: {}, coins: 0 }; return {
  load: function(){ return s; }, update: function(f){ f(s); return s; },
  earnHero: function(id){ if (s.owned.indexOf(id) > -1) return false; s.owned.push(id); s.equipped.hero = id; return true; },
  heroSkin: function(){ return s.equipped.hero || null; } }; })()`;
q(FAKE);
q(`localStorage.setItem(EVENT_FORCE_KEY, 'off')`);
const begin = () => q(`(function(){ localStorage.setItem(SAVE_KEY, 'KEEPME'); galacticNext = true; chosenClass = CLASSES.find(c => c.name === 'Gangster'); startGame(); gameRunning = true; waveIntroTimer = 0; player.hp = player.maxHp = 5000; return true; })()`);
// ---- the challenge
q(`currentWorld = WORLDS[0]`); begin();
check(q(`!!galactic && galactic.level === 1 && currentWorld.id === 'space'`), 'the challenge starts at level 1, in Space');
q(`saveGame()`);
check(q(`localStorage.getItem(SAVE_KEY)`) === 'KEEPME', 'it never writes over your normal saved run');
// play it for real: the game's own update(), with every monster beaten a moment after it appears
const play = (delay, stopAt, clumsy) => q(`(function(){ var n = 0, seen = {}, storm = false, core = false, born = new Map();
  while (galactic && !galactic.done && n < 60000 && !(${stopAt || 99} === galactic.level)) { n++; waveIntroTimer = 0; player.hp = Math.max(player.hp, 4000); update();
    if (!galactic) break; seen[galactic.level] = 1; if (galStorm) storm = true; if (${!!clumsy}) { galactic.hit = true; if (galactic.t > 0) galactic.t += 40; if (galStorm) galStorm.next = 999; }
    for (var i = monsters.length - 1; i >= 0; i--) { var m = monsters[i]; if (!m) continue; if (m.galacticCore) core = true; if (!born.has(m)) born.set(m, n); if (n - born.get(m) > ${delay}) { if (m.shieldUp) m.shieldUp = false; hitMonster(m, i, 1e9); } } }
  return JSON.stringify({ n: n, levels: Object.keys(seen).length, storm: storm, core: core, done: !!(galactic && galactic.done), won: !!(galactic && galactic.won), points: galactic ? galactic.points : -1 }); })()`);
const good = JSON.parse(play(150)); console.log('   quick player', JSON.stringify(good));
check(good.done && good.levels === 10, 'all 10 levels can be played to the end');
check(good.storm, 'a Galactic Storm hits on the way'); check(good.core, 'level 10 is the Galactic Core');
check(good.won && good.points >= 500000, 'a good run gets 500,000 points and wins', String(good.points));
const own = q(`ArcadeShop.load().owned.join()`);
check(/ma-commander/.test(own) && /hero-commander/.test(own), 'winning gives the badge and the armour'); check(/ma-explorer/.test(own), 'beating the Core gives Galactic Explorer');
check(q(`commanderArmorOn()`), 'the armour is on');
q(`gameOver()`);
check(q(`!galactic && currentWorld === WORLDS[0]`), 'afterwards you are back in your own world'); check(q(`localStorage.getItem(SAVE_KEY)`) === 'KEEPME', '…and your normal saved run is still there');
q(FAKE); begin();
const slow = JSON.parse(play(150, 0, true)); console.log('   slow player ', JSON.stringify(slow));
check(slow.done && !slow.won && !/hero-commander/.test(q(`ArcadeShop.load().owned.join()`)), 'all 10 levels with under 500,000 points does NOT give the armour', String(slow.points));
q(`gameOver()`);
begin(); q(`player.hp = 1; playerHit(50, player, 'test')`);
check(q(`!galactic && !gameRunning && !/hero-commander/.test(ArcadeShop.load().owned.join())`), 'dying ends the challenge with no prize');
// ---- a normal run
q(FAKE);
q(`(function(){ chosenClass = CLASSES.find(c => c.name === 'Gangster'); startGame(); gameRunning = true; waveIntroTimer = 0; player.hp = player.maxHp = 5000; monsters = []; bullets = []; buildings = []; })()`);
check(q(`!galactic && currentWorld === WORLDS[0]`), 'a normal game is not the challenge');
const rolls = q(`(function(){ wave = 20; var n = 0; for (var i = 0; i < 6000; i++) if (rollMonsterClass().name === 'Galactic Core') n++; wave = 10; for (var j = 0; j < 1500; j++) if (rollMonsterClass().name === 'Galactic Core') return -1; wave = 1; return n; })()`);
check(rolls > 200 && rolls < 380, 'the Core is about 5% of boss waves from wave 20, never at wave 10', rolls + ' / 6000');
check(q(`summonGalacticCore() && monsters.some(m => m.galacticCore && m.isBoss)`), 'Owner / Admin can summon the Core');
check(q(`(function(){ var m = monsters.find(x => x.galacticCore); player.invincible = 0; var h = player.hp; for (var i = 0; i < 900; i++) galacticCoreTick(m, player, 300); return h - player.hp; })()`) === 10, 'the drain is slow: 10 health in 15 seconds');
check(q(`(function(){ var m = monsters.find(x => x.galacticCore), h = player.hp; for (var i = 0; i < 900; i++) galacticCoreTick(m, player, 900); return player.hp === h; })()`), '…and nothing when you are far away');
const ring = q(`(function(){ var m = monsters.find(x => x.galacticCore); m.hp = m.maxHp; bullets = []; m.gcT = 179; galacticCoreTick(m, player, 900); return bullets.length; })()`);
check(ring >= 18 && ring <= 24, 'an energy wave is a ring with a gap to dodge through', ring + ' of 26 shots');
// ---- the storm in a normal run
q(`monsters = []; bullets = [];`);
check(q(`(wave = 5, maybeGalacticStorm(() => 0.5)) === false && !galStorm`), 'most waves have no storm'); check(q(`(wave = 10, maybeGalacticStorm(() => 0)) === false`), 'never on a boss wave');
check(q(`(wave = 5, maybeGalacticStorm(() => 0)) === true && !!galStorm`), '…but some do');
q(`galStormEvent('surge')`); check(q(`monsters.length`) >= 3, 'surge: extra monsters');
check(q(`(function(){ monsters = []; spawnMonster(); var m = monsters[0]; m.shieldUp = false; m.hp = 1000; galStorm.boost = 0; hitMonster(m, 0, 10, true, true); var a = 1000 - m.hp; m.hp = 1000; galStormEvent('boost'); hitMonster(m, 0, 10, true, true); return (1000 - m.hp) === a * 2; })()`), 'storm energy: 2x damage');
check(q(`(function(){ var n = pickups.length; galStormEvent('power'); return pickups.length === n + 1 && !!BP_ITEM[pickups[n].type]; })()`), 'a real power-up falls');
const st = q(`(function(){ loadBackpack(); var b = JSON.stringify(backpack.slots); for (var i = 0; i < 2500 && galStorm; i++) { player.hp = 5000; monsters = []; galStormTick(); } return !galStorm && /ma-stormsurvivor/.test(ArcadeShop.load().owned.join()) && JSON.stringify(backpack.slots) !== b; })()`);
check(st, 'surviving gives the Galactic Survivor badge and power-ups');
// ---- drawing
check(/id="galactic-fx"[^>]*style="background:none/.test(html), 'the storm layer is see-through (the page gives every canvas a sky-blue background)');
check(q(`(function(){ monsters = []; summonGalacticCore(); startGalacticStorm(); ArcadeShop.earnHero('hero-commander'); for (var c of ['topdown', 'thirdperson', 'firstperson']) { cameraMode = c; for (var i = 0; i < 20; i++) { update(); draw(); galacticFxDraw(); } } return true; })()`), 'the Core, the storm and the armour draw in the 2D views');

console.log('\n' + (ok ? 'GALACTIC PASS' : 'GALACTIC FAIL'));
process.exit(ok ? 0 : 1);
