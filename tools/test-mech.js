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
// ======================== 🤖 the dealer mystery: Robot Minion + the mech ========================
let ok = true;
const check = (pass, label, extra) => { if (!pass) ok = false; console.log('  ' + (pass ? 'PASS' : 'FAIL'), label + (extra !== undefined ? '  (' + extra + ')' : '')); };
const q = (js) => vm.runInNewContext(js, ctx, { filename: 'game.js', timeout: 30000 });
q(`localStorage.removeItem('daniels-arcade-v1'); petsOwned = []; equippedPets = []; rebuildPetRuntime();`);
check(q('claimRobotMinion()') === false && !q('hasRobotMinion()'), 'no Robot Minion before the Buckshot mystery');
q(`localStorage.setItem('daniels-arcade-v1', JSON.stringify({ robotMinion: true }));`);
check(q('claimRobotMinion()') === true && q('hasRobotMinion()') && q("equippedPets.some(function (i) { return petsOwned[i].special === 'robotminion'; })"), '🤖 Mystery Solver: the Robot Minion joins you (and is equipped)');
check(q('claimRobotMinion()') === false && q("petsOwned.filter(function (p) { return p.special === 'robotminion'; }).length") === 1, '…only once');
// the mech needs all four things
q(`chosenClass = CLASSES.find(function (c) { return c.canBuild; }); playerName = 'MechTest'; gameRunning = false; cameraMode = 'topdown';
   currentWorld = findWorld('builderyard'); startGame(); cameraMode = 'topdown'; currentWorld = findWorld('builderyard'); __clock = 0; _simLast = 0; _simAcc = 0; keys = {}; allies = [];`);
check(q('player.cls.canBuild') && q("currentWorld.id") === 'builderyard', "(a 🔨 Builder in the 🏗️ Builder's Yard)");
check(q('mechUnlocked(player)') === false, '…without the Mechanical Shooter title: no mech');
q(`localStorage.setItem('daniels-arcade-v1', JSON.stringify({ robotMinion: true, mechShooter: true }));`);
check(q('mechUnlocked(player)') === true, '…with it (and the Robot Minion): the mech can appear');
check(q('maybeSpawnMech(player, player.x + 50, player.y, 0.6)') === false && q("allies.some(function (a) { return a.kind === 'mech'; })") === false, 'an unlucky build (50%): no mech');
check(q('MECH_CHANCE') === 0.5 && q('maybeSpawnMech(player, player.x + 50, player.y, 0.4)') === true && q("allies.filter(function (a) { return a.kind === 'mech'; }).length") === 1, '🤖 50% a wall: a WORKING MECH powers up');
check(q('maybeSpawnMech(player, player.x, player.y, 0.01)') === false, '…only one at a time');
q(`var __mech = allies.find(function (a) { return a.kind === 'mech'; }); monsters = [{ x: __mech.x + 150, y: __mech.y, r: 12, hp: 999, maxHp: 999, speed: 0, damage: 1, name: 'Target', emoji: '🧟', color: '#7bae5a' }];
   var __b0 = bullets.length; for (var i = 0; i < 20; i++) mechAllyTick(__mech);`);
check(q('bullets.length - __b0') >= 4, '…it fights: twin guns at the monsters', q('bullets.length - __b0'));
const cw = q('(function(){ var c = CLASSES.find(function (k) { return k.canBuild; }); return c.name; })()');
q('player.x = __mech.x + 500; player.y = __mech.y;');
check(q('toggleMech(player)') === false, '[N] too far from it: nothing');
q('player.x = __mech.x + 20; player.y = __mech.y; var __hp0 = player.maxHp;');
check(q('toggleMech(player)') === true && q('!!player.pilot') && q("player.form.key") === 'mechgun' && q('player.maxHp') > q('__hp0'), '[N] next to it: you climb in — 🦾 Gatling mode, with armour', cw);
check(q("!allies.some(function (a) { return a.kind === 'mech'; })"), '…(it is you now)');
q('renderMechHud(player);');
check(/\[1\] 🦾 Gatling/.test(q("document.getElementById('mech-hud').innerHTML")) && /\[4\] ⚡ Overdrive/.test(q("document.getElementById('mech-hud').innerHTML")) && /2 guns/.test(q("document.getElementById('mech-hud').innerHTML")) && q("document.getElementById('mech-hud').style.display") === 'block', '🤖 the HUD shows every mode and the weapons, above the class abilities');
check(q('mechMode(player, 1)') === true && q("player.form.key") === 'mechrocket' && q("FORMS.mechrocket.rockets"), '[2] 🚀 Rockets mode');
check(q('mechMode(player, 2)') === false, '…a short wait between switches');
q('player.pilot.swapAt = 0;');
check(q('mechMode(player, 2)') === true && q("FORMS.mechfort.defense") > 0, '[3] 🛡️ Fortress mode (shields)');
q('player.pilot.swapAt = 0;');
check(q('mechMode(player, 3)') === true && q("FORMS.mechover.spray") === 3 && q("FORMS.mechover.rockets") && q("FORMS.mechover.crit") > 0, '[4] ⚡ Overdrive: every weapon at once');
check(['mechgun', 'mechrocket', 'mechfort', 'mechover'].every((k, i, a) => i === 0 || q(`Object.keys(FORMS.${k}).length >= Object.keys(FORMS.${a[i - 1]}).length`)), '…each mode has more than the one before');
q('player.pilot.swapAt = 0; mechMode(player, 1); renderMechHud(player);');
check(/rockets/.test(q("document.getElementById('mech-hud').innerHTML")), '…it updates with the mode (🚀 rockets)');
check(q('toggleMech(player)') === true && !q('player.pilot') && !q('player.form') && q("allies.some(function (a) { return a.kind === 'mech'; })") && q('player.maxHp') === q('__hp0'), '[N] again: climb out — the mech stays and keeps fighting');
// plays and draws
q(`for (var f = 0; f < 60; f++) { __clock += 16.7; gameLoop(__clock); } cameraMode = 'fp3d'; for (var f = 0; f < 30; f++) { __clock += 16.7; gameLoop(__clock); }`);
check(true, 'the game runs and draws with the mech and the minion (top-down and 3D)');
// ---- 🤖 the Bot Invasion (after Robert's bot hunt) ----
q(`window.__wars = []; window.ArcadeShop = Object.assign(window.ArcadeShop || {}, { botWarOpen: function (id) { return !!window.__ready && __wars.indexOf(id) < 0; }, botWarsWon: function () { return __wars; }, winBotWar: function (id) { __wars.push(id); return true; }, loseBotWar: function () { return true; } });`);
check(q('startBotWarRun()') === false, '🤖 no Bot Invasion before the bot hunt');
q('window.__ready = true;');
check(q('startBotWarRun()') === true && q('botWarNext') === true, '…after it: 🤖 Bot Invasion → pick your class');
q(`chosenClass = CLASSES[0]; startGame(); cameraMode = 'topdown'; keys = {}; allies = []; turrets = [];`);
check(q('!!botWar') && q('player.hp') === 50 && q('player.maxHp') === 50, '…you have 50 HP');
q('for (var i = 0; i < 200; i++) botWarTick();');
check(q("monsters.filter(function (m) { return m.bot; }).length") >= 2 && q("monsters.every(function (m) { return !m.bot || m.maxHp === 100; })") && q('monsters.length === monsters.filter(function (m) { return m.bot; }).length'), '…the bots come: 100 HP each (double) — and no normal monsters');
q('var __waves = []; for (var i = 0; i < 20000 && !botWar.master; i++) { botWarTick(); if (__waves[__waves.length - 1] !== botWar.wave) __waves.push(botWar.wave); monsters = monsters.filter(function (m) { return !m.bot || m.botMaster; }); }');
check(q('__waves.join()') === '1,2,3,4,5,6,7,8,9,10' && q('botWar.killed') === 5 + 7 + 9 + 11 + 13 + 15 + 17 + 19 + 21 && q('botWar.wave') === 10, '…waves 1–9: bots (5 → 21), and WAVE 10…', q('__waves.join()') + ' · ' + q('botWar.killed'));
check(q('!!botWar.master') && q('botWar.master.botMaster === true'), '…is the 👾 BOT MASTER, with guards');
q('monsters.push(botWar.master); for (var i = 0; i < 6; i++) makeBot(false); botWar.master.hp = 5; botWarTick();');
check(q('botWar.master.hp') === 100, '…he REPAIRS himself while his guards stand');
q('monsters = [botWar.master]; botWar.master.hp = 0; monsters = []; botWarTick();');
check(q('__wars.join()') === 'ma' && !q('botWar'), '…guards down, then him: you beat the Bot Master (counts for 👑 King of the Bots)');
q('gameRunning = true; botWarVictoryScreen();');
check(/BOT INVASION BEATEN/.test(q("document.getElementById('go-title').textContent")) && q('gameRunning') === false && /All 10 waves/.test(q("document.getElementById('final-wave').textContent")), '…and the invasion ENDS: 👾 BOT INVASION BEATEN! (no more waves)');
check(q('startBotWarRun()') === false && q('botWarNext') === false && q("document.getElementById('botwar-btn').style.display") !== '' , '…ONE TIME ONLY: the 🤖 Bot Invasion is gone once you have won it');
q('openRollScreen(); chosenClass = CLASSES[0]; startGame();');
check(!q('botWar') && q('player.maxHp') > 50, 'a normal game afterwards is normal');
q('window.__ready = false; allies = [];');
check(q('callBotArmy(player)') === false && q('allies.length') === 0, '👑 no Bot Army before King of the Bots');
q('window.ArcadeShop.botKing = function () { return true; }; botArmyAt = 0;');
check(q('callBotArmy(player, 1000)') === true && q("allies.filter(function (a) { return a.kind === 'botarmy'; }).length") === 10, '…King of the Bots: [J] calls the 🤖 BOT ARMY (10 bots)');
check(q('callBotArmy(player, 2000)') === false, '…once a minute');
q('monsters = [{ x: player.x + 80, y: player.y, r: 14, hp: 1e6, maxHp: 1e6, speed: 0, damage: 0, name: "Dummy", emoji: "🧟", color: "#0f0", hitFlash: 0, slow: 0, stunned: 0, swallowed: 0, frozen: 0 }]; for (var f = 0; f < 60; f++) { __clock += 16.7; gameLoop(__clock); }');
check(q('monsters[0] ? monsters[0].hp < 1e6 : true'), '…a FULL BOT ATTACK on the monsters');
q("cameraMode = 'fp3d'; for (var f = 0; f < 10; f++) { __clock += 16.7; gameLoop(__clock); } cameraMode = 'topdown'; delete window.ArcadeShop.botKing; allies = [];");


console.log('\n' + (ok ? 'MECH PASS' : 'MECH FAIL'));
process.exit(ok ? 0 : 1);
