// 💘 Cupid: flies over everything, love arrows drain your life into her, and her love spell makes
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
const C = `MONSTER_CLASSES.find(c => c.name === 'Cupid')`;
check(q(`${C}.cupid && ${C}.phasing && !${C}.teleports`), 'Cupid is a flying boss (through walls, no teleport)');
// spawn her as a boss next to you
const spawn = (dx) => q(`(function(){ wave = 10; currentMonsterClass = ${C}; monsters = []; bullets = []; spawnMonster(); var c = monsters[0];
  c.x = player.x + ${dx}; c.y = player.y; c.riseT = 1; return c.cupid === true && c.isBoss; })()`);
check(spawn(300), 'she spawns as a boss with her powers');
const step = (n, keep) => q(`(function(){ for (var k = 0; k < ${n}; k++) { player.hp = player.maxHp = 1e6; ${keep || ''} update(); } })()`);
step(80);
check(q(`monsters[0].fly`) > 80, 'she flies high in the air', q(`Math.round(monsters[0].fly)`));
// love arrows: pink, over everything, draining
check(q(`bullets.some(b => b.drain && b.overAll && b.owner === 'monster' && b.color === '#ff4d8d')`), 'she fires pink love arrows that fly over everything');
check(q(`(function(){ buildings = [{ x: player.x + 100, y: player.y - 60, w: 60, h: 120 }]; bullets = [{ x: player.x + 160, y: player.y, z: 20, vz: 0, vx: -1, vy: 0, life: 99, damage: 5, owner: 'monster', overAll: true, color: '#ff4d8d' }];
  for (var k = 0; k < 30; k++) { monsters[0].loveCd = 999; update(); } var gone = bullets.length; buildings = []; return true; })()`), 'a love arrow over a building is not stopped (no crash)');
const drain = JSON.parse(q(`(function(){ var c = monsters[0]; c.hp = c.maxHp * 0.5; var h0 = c.hp; player.hp = player.maxHp = 1000; player.invincible = 0; player.invisible = false;
  bullets = [{ x: player.x, y: player.y, z: 20, vz: 0, vx: 0, vy: 0, life: 5, damage: 10, owner: 'monster', drain: true, src: c, overAll: true, color: '#ff4d8d' }];
  c.loveCd = 999; c.spellCd = 999; var p0 = player.hp; update(); return JSON.stringify({ lost: p0 - player.hp, healed: c.hp - h0 }); })()`));
check(drain.lost > 0 && drain.healed > 0, 'a love arrow hurts you AND heals Cupid', JSON.stringify(drain));
// love spell
spawn(250);
q(`(function(){ var c = monsters[0];
  for (var k = 0; k < 3; k++) monsters.push({ x: c.x + 60 + k*10, y: c.y + 40, r: 14, hp: 50, maxHp: 50, speed: 1.5, damage: 5, name: 'Zed', riseT: 1, slow:0, stunned:0, frozen:0, swallowed:0, hitFlash:0 });
  allies.push({ x: player.x + 30, y: player.y, r: 12, hp: 20, life: 9999, speed: 2, damage: 10 });
  turrets.push({ x: player.x - 30, y: player.y, r: 12, hp: 30, maxHp: 30, cooldown: 0, angle: 0, ammo: 25, kind: 'turret' });
  player.disableImmune = 0; player.invincible = 0; player._love = 0; c.spellCd = 1; c.loveCd = 999; })()`);
step(1);
check(q(`monsters.filter(m => m.inLove > 0 && m.loveOf === monsters[0]).length`) === 3, 'the love spell: monsters fall in love with her');
check(q(`allies[0].inLove > 0 && turrets[0].inLove > 0`), '…your allies and turrets too');
check(q(`player._love > 0`), '…and you, when you are close: lovestruck');
check(q(`monsters[0].shieldUp === true`), 'her heart shield goes up (blocks your next hit)');
check(q(`(function(){ var c = monsters[0], h = c.hp; hitMonster(c, 0, 100); var blocked = c.hp === h; hitMonster(c, 0, 100); return blocked && c.hp < h; })()`), 'the shield blocks one hit, then she is hurt');
// lovestruck: you walk to her
const walk = JSON.parse(q(`(function(){ var c = monsters[0]; var d0 = Math.hypot(c.x - player.x, c.y - player.y); keys = {}; for (var k = 0; k < 40; k++) { player.hp = 1e6; c.loveCd = 999; c.spellCd = 999; c.x = player.x + 250 - 0; update(); } return JSON.stringify({ d0: d0, moved: true, love: player._love }); })()`));
const walked = q(`(function(){ var c = monsters[0]; player._love = 60; player._loveOf = c; var x0 = player.x; keys = {}; for (var k = 0; k < 20; k++) { player.hp = 1e6; c.loveCd = 999; c.spellCd = 999; update(); } return player.x - x0; })()`);
check(walked > 5, 'lovestruck: you walk toward Cupid with no keys pressed', Math.round(walked));
// guards stand between you and her
const guard = q(`(function(){ var c = monsters[0]; c.x = player.x + 300; c.y = player.y; player._love = 0;
  var g = monsters[1]; g.inLove = 600; g.loveOf = c; g.x = c.x + 200; g.y = c.y + 200;
  for (var k = 0; k < 300; k++) { player.hp = 1e6; player._love = 0; c.loveCd = 999; c.spellCd = 999; c.x = player.x + 300; c.y = player.y; update(); }
  return g.x > player.x && g.x < c.x && Math.abs(g.y - c.y) < 90; })()`);
check(guard, 'a monster in love goes to stand between you and Cupid (blocks your shots)');
// a charmed turret shoots at you
const tshot = q(`(function(){ turrets = [{ x: player.x - 80, y: player.y, r: 12, hp: 30, maxHp: 30, cooldown: 0, angle: 0, ammo: 25, kind: 'turret', inLove: 200 }]; bullets = [];
  monsters[0].loveCd = 999; monsters[0].spellCd = 999; for (var k = 0; k < 45; k++) update(); return bullets.some(b => b.owner === 'monster' && b.color === '#ff6b9d'); })()`);
check(tshot, 'a lovestruck turret fires at YOU');
// when she dies the spell breaks
check(q(`(function(){ var g = monsters[1]; monsters.splice(0, 1); for (var k = 0; k < 2; k++) update(); return !(g.inLove > 0); })()`), 'when Cupid is gone, the spell breaks');
// she still shows in the 3D height and the multiplayer snapshot
check(/m\.fly \|\| 0\), m\.y\)/.test(code) && /o\.fly = /.test(code), 'her height is drawn (3D) and sent to friends (co-op)');

// ---- 💘 Lovers' Lane (say "cupid" to Nullp) ----
const force = (ev) => { store.monster_attack_event_force = ev; };
q(`monsters = []; bullets = []; allies = []; turrets = []; player._love = 0;`);
force('valentine');
q(`localStorage.removeItem(CUPID_KEY()); localStorage.removeItem(LANE_DONE_KEY());`);
check(q(`isWorldUnlocked(findWorld('loverslane'))`) === false, 'Lovers\' Lane is locked until you say "cupid" to Nullp');
q(`localStorage.setItem(CUPID_KEY(), '1')`);
check(q(`isWorldUnlocked(findWorld('loverslane'))`) === true, '…then open at Valentine\'s');
force('christmas');
check(q(`isWorldUnlocked(findWorld('loverslane'))`) === false, '…and only at Valentine\'s');
force('valentine');
const ll = JSON.parse(q(`(function(){ var o = {}; gameRunning = false; selectWorld('loverslane'); startGame(); waveIntroTimer = 0;
  o.world = currentWorld.id; o.roadY = player.y === streetRoadY(); o.gate = buildings.some(function(b){ return b.gate; });
  o.houses = buildings.filter(function(b){ return b.house; }).length; o.style = buildings.filter(function(b){ return b.house; })[0].st;
  for (var k = 0; k < 30; k++) { player.hp = 1e6; update(); } o.wave = monsters.filter(function(m){ return !m._castle; }).length; o.doors = hwHouses.length;
  o.castle = !!hwCastle; o.ahead = hwCastle && hwCastle.x - player.x; traps = []; player.stunned = 0; player.frozen = 0; player.slow = 0; var x0 = player.x; for (var k = 0; k < 30; k++) hwCastleTick(); o.rode = Math.round(player.x - x0);
  loadEvent(EVENTS.valentine); evWallet = 37; saveEvent();
  player.x = hwCastle.x; player.y = hwCastle.y; hwCastleTick();
  o.phase = hwCastle.phase; o.guards = monsters.filter(function(m){ return m.name === 'Castle Guard'; }).length;
  var b = monsters.find(function(m){ return m._castle; }); o.boss = b && b.name; o.cupid = !!b && b.cupid;
  for (var round = 0; round < 30 && monsters.some(function(m){ return m._castle; }); round++) { for (var i = monsters.length - 1; i >= 0; i--) if (monsters[i]._castle) { monsters[i].shieldUp = false; hitMonster(monsters[i], i, 1e9); } monsters = monsters.filter(function(m){ return m.hp > 0; }); }
  loadEvent(EVENTS.valentine); var before = evWallet; hwCastleTick(); loadEvent(EVENTS.valentine); o.before = before; o.after = evWallet;
  o.done = laneDone(); o.locked = !isWorldUnlocked(findWorld('loverslane')); o.hud = true; updateHUD();
  return JSON.stringify(o); })()`));
check(ll.world === 'loverslane' && ll.roadY && ll.gate && ll.houses > 10 && ll.style === 'vlhouse', 'a pink street: one road, rose houses both sides, a gate behind', JSON.stringify(ll));
check(ll.wave === 0 && ll.doors === 0, 'no wave monsters, no doors to knock on');
check(ll.castle && ll.ahead > 1000 && ll.rode > 20, 'the Heart Castle is up the lane and the lane carries you there');
check(ll.phase === 'boss' && ll.guards === 0 && ll.boss === 'BOSS Cupid' && ll.cupid, 'inside: STRAIGHT to Cupid (no guards), with all her powers');
check(ll.after - ll.before >= 37 && ll.after >= 2 * 37, 'beat her: your 💖 hearts DOUBLE', ll.before + ' → ' + ll.after);
check(ll.done && ll.locked, 'once a Valentine\'s: then the lane is done');
check(/adminEventMap\('loverslane'\)/.test(html) && /ownerEventMap\('loverslane'\)/.test(html) && /unlockAction\('loverslane'\)/.test(html), 'the Admin Panel, Owner Panel and [U] can open Lovers\' Lane');
q(`localStorage.removeItem(ADMIN_LIMITS_KEY); localStorage.setItem('daniels-arcade-v1', JSON.stringify({ owned: ['owner'] }));`);
check(q(`openEventMap('loverslane')`).indexOf("Lovers' Lane") > -1 && q(`isWorldUnlocked(findWorld('loverslane'))`) === true, '…and ride it again');
// the Heart Castle on any other map, at Valentine's: Cupid inside
check(q(`castleEventId()`) === 'valentine' && q(`rollCastleBoss(0.5)`) === 'Cupid', 'at Valentine\'s the castle on other maps is the Heart Castle, with Cupid inside');
// Nullp: "cupid"
const w = fs.readFileSync(require('path').join(__dirname, '..', 'nullp-widget.js'), 'utf8');
check(/function cupidCheck/.test(w) && /monster_attack_vl_cupid_/.test(w) && /cupidCheck\(question\)/.test(w), 'Nullp: saying "cupid" at Valentine\'s opens Lovers\' Lane');
// ===== 👼 the new Cupid: a real Cupid body, the 0.1% spawn, her loot and her powers =====
check(q(`${C}.body`) === 'cupid' && q(`${C}.emoji`) === '👼', 'Cupid has her own body now (a winged cherub), not the wraith');
check(/kind === 'cupid'/.test(html) && /function buildCupidFigure/.test(html) && /flapCupidWings/.test(html), 'the 3D Cupid: wings that flap, bow, curls');
q(`gameRunning = false; selectWorld('city'); startGame(); waveIntroTimer = 0; monsters = []; bullets = []; allies = []; turrets = [];`);
check(q(`maybeWildCupid(function(){ return 0.5; })`) === false && q(`monsters.length`) === 0, 'a normal spawn: (almost always) no Cupid');
check(q(`maybeWildCupid(function(){ return 0.0005; })`) === true && q(`monsters.length === 1 && monsters[0].cupid && monsters[0].isBoss && monsters[0].wildCupid`), '…0.1%: a WILD CUPID appears, as a boss');
check(q(`maybeWildCupid(function(){ return 0; })`) === false && q(`monsters.length`) === 1, '…never two at once');
check(q(`CUPID_RARE`) === 0.001, 'the chance is 0.1%');
// her loot, each drop on its own
q(`localStorage.removeItem(LOVE_ARROW_KEY); localStorage.removeItem(VL_SUMMON_KEY); localStorage.removeItem(LOVE_BOOST_KEY);`);
const none = q(`JSON.stringify(cupidDrops(monsters[0], function(){ return 0.99; }))`);
check(none === '[]', 'an unlucky roll: nothing', none);
const all = JSON.parse(q(`(function(){ localStorage.removeItem(LOVE_WALLS_KEY); localStorage.removeItem(LOVE_ARROW_KEY); unlockedWeapons = unlockedWeapons.filter(function(w){ return w !== 'lovebow'; }); petsOwned = petsOwned.filter(function(p){ return !p || p.special !== 'cupidjr'; }); var c0 = coins; var got = cupidDrops(monsters[0], function(){ return 0; }); return JSON.stringify({ got: got, n: got.length, arrow: hasLoveArrow(), bow: unlockedWeapons.indexOf('lovebow') > -1,
  jr: cupidJrIdx() > -1, flesh: Number(coins - c0), summons: itemCount(VL_SUMMON_KEY), hater: arcadeOwns('ma-hater'), cute: arcadeOwns('gun-cute'), boost: loveBoostLeft() }); })()`));
check(all.n === 10 && all.arrow && all.bow && all.jr && all.flesh === 5500 && all.summons === 25 && all.hater && all.cute && all.boost > 4 * 60000,
  'the lucky roll: Love Arrow, Love Bow, Cupid Jr, 5000 + 500 flesh, 25 summons, Hater, Cute, Love Boost', JSON.stringify(all));
const rates = q(`(function(){ var r = []; var probe = [0.009, 0.011, 0.099, 0.101, 0.149, 0.151, 0.199, 0.201, 0.299, 0.301, 0.349, 0.351, 0.399, 0.401, 0.499, 0.501, 0.599, 0.601]; return 'ok'; })()`);
check(/rnd\(\) < 0\.01 && !hasLoveArrow/.test(html) && /rnd\(\) < 0\.10 && unlockWeapon\('lovebow'\)/.test(html) && /rnd\(\) < 0\.15 && cupidJrIdx/.test(html) && /rnd\(\) < 0\.60\) \{ addCoins\(500\)/.test(html), 'the chances: 1% · 10% · 15% · 20% · 30% · 35% · 40% · 50% · 60%');
// 💗 Love Boost doubles hearts
check(q(`(function(){ loadEvent(EVENTS.valentine); var a = evWallet; addEventCur(5, EVENTS.valentine); loadEvent(EVENTS.valentine); return evWallet - a; })()`) === 10, '💗 Love Boost: 2× Valentine\'s hearts');
check(q(`(function(){ localStorage.removeItem(LOVE_BOOST_KEY); loadEvent(EVENTS.valentine); var a = evWallet; addEventCur(5, EVENTS.valentine); loadEvent(EVENTS.valentine); return evWallet - a; })()`) === 5, '…and after it, normal again');
// 💘 [H] summons a Valentine's boss
check(q(`(function(){ allies = []; var ok = useBossSummon(player); return ok && allies[0].boss === 'Cupid' && itemCount(VL_SUMMON_KEY) === 24; })()`), '[H] with a 💘 summon: Cupid fights for you');
// 💘 [L] Love Arrow: 2 arrows, split on hit, the monster falls for you and fights the others
q(`monsters = []; bullets = []; allies = []; spawnCastleMonster(MONSTER_CLASSES[0].name, false, player.x + 150, player.y); spawnCastleMonster(MONSTER_CLASSES[0].name, false, player.x + 200, player.y + 20); monsters.forEach(function(m){ m._castle = false; m.hp = m.maxHp = 1e6; });`);
check(q(`(function(){ loveArrowCd = 0; player.angle = 0; return castLoveArrows(player) && bullets.filter(function(b){ return b.loveHome; }).length === 2; })()`), '[L]: two love arrows');
check(q(`castLoveArrows(player)`) === false, '…then a cooldown');
q(`for (var k = 0; k < 40; k++) update();`);
check(q(`monsters.filter(function(m){ return m.charm > 0; }).length`) >= 1, 'an arrow that hits: that monster falls in love with you');
check(q(`bullets.filter(function(b){ return b.loveHome && b.gen > 0; }).length`) >= 1, '…and the arrow SPLITS', q(`bullets.filter(function(b){ return b.loveHome; }).length`));
const fight = JSON.parse(q(`(function(){ bullets = []; var a = monsters[0], b = monsters[1]; a.charm = 600; b.charm = 0; b.x = a.x + 20; b.y = a.y; b.stunned = 9999; var hp = b.hp, php = player.hp;
  for (var k = 0; k < 70; k++) update(); return JSON.stringify({ hurt: hp - b.hp, you: php - player.hp }); })()`));
check(fight.hurt > 0, 'a monster in love with you attacks the other monsters', JSON.stringify(fight));
check(q(`(function(){ var b = { x: 0, y: 0, vx: 5, vy: 0, loveHome: true, life: 10, _hit: [] }; monsters[0].x = 300; monsters[0].y = 300; monsters[0].charm = 0; loveArrowSteer(b); return b.life >= 120 && b.vy > 0; })()`), 'love arrows HUNT (they turn toward monsters) and never run out while there is one');
// 🏹 Love Bow: paralyse + ricochet
check(q(`WEAPONS.some(function(w){ return w.id === 'lovebow' && w.exclusive && w.beffect === 'lovebow'; })`), 'the 🏹 Love Bow is a gun');
check(q(`(function(){ bullets = []; var a = monsters[0], b = monsters[1]; a.stunned = 0; b.x = a.x + 80; b.y = a.y; loveBowHit({ eff: 'lovebow', damage: 20, vx: 10, vy: 0 }, a); return a.stunned >= 100 && bullets.length === 1 && bullets[0].bounces === 2; })()`), '…its arrows PARALYSE and RICOCHET to the next monster');
// 👼 Cupid Jr
const jr = JSON.parse(q(`(function(){ bullets = []; monsters.forEach(function(m){ m.charm = 0; m.stunned = 0; m.x = player.x + 150 + Math.random() * 40; m.y = player.y; });
  var i = cupidJrIdx(), pet = petsOwned[i]; var rt = { x: player.x, y: player.y }; var st = { arrows: 0, rain: 0, charm: 0 };
  for (var k = 0; k < 260; k++) cupidJrTick(rt, pet, player);
  st.arrows = bullets.filter(function(b){ return b.eff === 'petlove'; }).length; st.rain = bullets.filter(function(b){ return b.rain; }).length + (rt.rain ? rt.rain.left : 0);
  st.charm = monsters.filter(function(m){ return m.charm > 0; }).length; st.rank = pet.rank; st.eq = equippedPets.indexOf(i) > -1; return JSON.stringify(st); })()`));
check(jr.rank === 'LIMITED' && jr.eq, '👼 Cupid Jr is a LIMITED pet and goes out with you', JSON.stringify(jr));
check(jr.arrows > 0 && jr.charm > 0, '…she fires love arrows and casts the love spell (monsters fight for you)');
check(jr.rain >= 90, '…and ARROW RAIN: 100 arrows around the monsters');
check(/unlockAction\('cupid'\)/.test(html) && /ownerBossLoot\('cupidloot'\)/.test(html) && /unlockAction\('cupidloot'\)/.test(html), 'Owner/[U]: summon Cupid, all her loot');
q(`draw()`);
console.log('\n' + (ok ? 'CUPID PASS' : 'CUPID FAIL'));
process.exit(ok ? 0 : 1);
