// Load the game in the fake DOM, then actually PLAY it for a few hundred frames and report the first
// error. An exception inside update() or draw() propagates out of gameLoop, so the final
// requestAnimationFrame(gameLoop) never runs and the whole game freezes on the spot — which looks
// exactly like "looking and moving are broken".
const fs = require('fs'), vm = require('vm');
const html = fs.readFileSync(process.argv[2] || 'index.html', 'utf8');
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
const store={};
const sandbox = {
  console,
  document: new Proxy(function(){}, { ...anyHandler, get(t,k){
    if(k==='getElementById') return getEl;
    if(k==='querySelector') return ()=>mkAny();
    if(k==='createElement') return t=>(t==='canvas'?mkCanvas('tmp'):mkAny());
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
// ======================== 🦘 jumping and 🧗 climbing ========================
let ok = true;
const check = (pass, label, extra) => { if (!pass) ok = false; console.log('  ' + (pass ? 'PASS' : 'FAIL'), label + (extra !== undefined ? '  (' + extra + ')' : '')); };
const q = (js) => vm.runInNewContext(js, ctx, { filename: 'game.js', timeout: 30000 });
q(`chosenClass = CLASSES[0]; playerName = 'JumpTest'; gameRunning = false; cameraMode = 'topdown'; startGame(); cameraMode = 'topdown';
   __clock = 0; _simLast = 0; _simAcc = 0; keys = {};
   var __frames = function (n) { for (var i = 0; i < n; i++) { monsters = monsters.filter(function (m) { return m.__keep; }); __clock += 16.7; gameLoop(__clock); } };
   var __setup = function (h) { buildings = [{ x: player.x + 40, y: player.y - 60, w: 120, h: 120, hgt: h }]; walls = []; traps = []; player.z = 0; player.vz = 0; player.invincible = 0; };`);
q('__setup(50);');
check(q('tryJump(player)') === true && q('player.vz') > 0, '[Space] jumps');
q('__frames(8);'); const up = q('player.z');
q('__frames(60);');
check(up > 20 && q('player.z') === 0, '…up into the air and back down onto the ground', Math.round(up));
check(q('tryJump(player) && !tryJump(player)'), "…no double jump in mid-air");
q('__frames(60); __setup(50); keys = { d: true }; __frames(40); keys = {};');
check(q('player.x + player.r <= buildings[0].x + 1') && q('player.z') === 0, "walking into a building: it still stops you (on the ground)");
q('tryJump(player); keys = { d: true }; __frames(30); keys = {}; __frames(20);');
check(q('player.z') === 50 && q('player.x > buildings[0].x'), '🦘 jump and walk: you land ON the roof (height 50)', Math.round(q('player.z')));
q('keys = { d: true }; __frames(80); keys = {}; __frames(40);');
check(q('player.z') === 0 && q('player.x > buildings[0].x + buildings[0].w'), '…walk off the far edge: you fall back down');
q('__setup(200); tryJump(player); keys = { d: true }; __frames(40); keys = {};');
check(q('player.x + player.r <= buildings[0].x + 1'), "a tall building (200): too high to jump onto");
// climbing monsters
q(`__setup(60); player.x = buildings[0].x + 60; player.y = buildings[0].y + 60; player.z = 60;
   var __m = { x: buildings[0].x - 30, y: buildings[0].y + 60, r: 12, hp: 999, maxHp: 999, speed: 2, damage: 1, name: 'Climber', emoji: '🧟', color: '#7bae5a', __keep: true, z: 0 };
   monsters = [__m]; __frames(10);`);
check(q('__m.climbing === true') && q('__m.z') > 0 && q('__m.x') < q('buildings[0].x'), '🧗 a monster CLIMBS the building in its way', Math.round(q('__m.z')));
q('__frames(160);');
check(q('__m.z') === 60 && q('__m.x') > q('buildings[0].x'), '…gets up onto the roof and walks over it', Math.round(q('__m.z')));
check(q('sameLevel(__m, player)') && !q('sameLevel({ z: 0 }, player)'), '…monsters only hit you near your own height');
// 📡 the Roof Bot (Robert's bot hunt)
q(`window.__bots = []; window.ArcadeShop = Object.assign(window.ArcadeShop || {}, { botsFound: function () { return []; }, foundBot: function (id) { __bots.push(id); return true; } }); roofT = 0;`);
q('__setup(50); var __g = { x: buildings[0].x - 100, y: player.y, z: 0, vz: 0, r: 14 }; for (var i = 0; i < 400; i++) roofBotTick(__g);');
check(q('__bots.length') === 0, '📡 standing on the ground: no Roof Bot');
q('var __u = { x: buildings[0].x + 40, y: buildings[0].y + 40, z: 50, vz: 0, r: 14 }; for (var i = 0; i < 299; i++) roofBotTick(__u);');
check(q('__bots.length') === 0, '…on a roof: it beeps…');
check(q('roofBotTick(__u)') === true && q('__bots.join()') === 'roofbot' && q('roofBotTick(__u)') === false, '…5 seconds up there: 🤖 a ROOF BOT! (once)');
q('__g.x = __g.x; for (var i = 0; i < 2; i++) roofBotTick(__g); for (var i = 0; i < 300; i++) roofBotTick(__u);');
check(q('__bots.join()') === 'roofbot,roofbot', '…come down and go back up: you find him again (and he tells you his code again)');
q('delete window.ArcadeShop.foundBot; delete window.ArcadeShop.botsFound;');

// the Builder's Yard: made for jumping
q(`currentWorld = findWorld('builderyard'); usingCustomMap = false; generateBuildings();`);
const hs = q('JSON.stringify(buildings.map(function (b) { return bldgHeight(b); }))'); const H = JSON.parse(hs);
check(H.length > 50 && Math.max(...H) <= 125 && Math.min(...H) >= 15, "🏗️ Builder's Yard: nothing taller than 125 (you can jump from deck to deck)", Math.min(...H) + '–' + Math.max(...H));
check(H.filter((h) => h <= 70).length > H.length * 0.5, '…most of them low enough to jump onto from the ground', H.filter((h) => h <= 70).length + '/' + H.length);
console.log('\n' + (ok ? 'JUMP PASS' : 'JUMP FAIL'));
process.exit(ok ? 0 : 1);
