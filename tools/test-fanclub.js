// 💘 Fan Club: flies over everything, love arrows drain your life into her, and her love spell makes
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
// 😍 THE FAN CLUB + 💘 the Heart Lord + ♾️ Infinite Love Walls
const F = `MONSTER_CLASSES.find(c => c.name === 'Fan Club')`;
check(q(`${F}.fanClub && ${F}.isBossOnly && ${F}.body`) === 'fan', 'the Fan Club is a boss with its own fan bodies');
check(/function buildFanFigure/.test(html) && /kind === 'fan'/.test(html), 'the 3D fans: heart eyes, heart signs, all different');
const rolls = JSON.parse(q(`(function(){ localStorage.setItem(EVENT_FORCE_KEY, 'off'); wave = 10; var o = { fans: 0, birds: 0, muscle: 0 }; for (var i = 0; i < 6000; i++) { var n = rollMonsterClass().name; if (n === 'Fan Club') o.fans++; if (n === 'Love Birds') o.birds++; if (n === 'Muscle Man') o.muscle++; } localStorage.removeItem(EVENT_FORCE_KEY); return JSON.stringify(o); })()`));
check(rolls.fans > 2700 && rolls.fans < 3300 && rolls.birds > 1500 && rolls.birds < 2100 && rolls.muscle > 420 && rolls.muscle < 800, 'Fan Club ~50%, Love Birds ~30%, Muscle Man ~10% of boss waves', JSON.stringify(rolls));
const club = JSON.parse(q(`(function(){ wave = 10; monsters = []; currentMonsterClass = ${F}; spawnMonster(); var c = monsters[0].club; return JSON.stringify({ n: monsters.length, same: monsters.every(function(m){ return m.club === c && m.fanClub; }), seeds: new Set(monsters.map(function(m){ return m.fanSeed; })).size }); })()`));
check(club.n === 12 && club.same && club.seeds === 12, 'a boss wave brings an ARMY of 12 fans (all different)', JSON.stringify(club));
q(`(function(){ monsters = []; bullets = []; summonFanClub(); player.hp = player.maxHp = 1e6; player.invincible = 0; })()`);
check(q(`monsters.length === 12 && monsters.every(function(m){ return m.isBoss && m.hp === m.maxHp; })`), 'Owner / [U]: summon the club');
check(q(`(function(){ bullets = []; var m = monsters[0]; m.x = player.x + 200; m.y = player.y; m.letterCd = 0; fanClubTick(m, player, 200); return bullets.some(function(b){ return b.owner === 'monster' && b.bemoji === '💌'; }); })()`), 'they throw 💌 love letters');
check(q(`(function(){ var m = monsters[1]; player.slow = 0; m.x = player.x + 10; m.y = player.y; fanClubTick(m, player, 10); return player.slow > 0; })()`), 'a fan HUG slows you down');
check(q(`(function(){ var a = monsters[0]; a.hp = 0; return fanClubDrops(a, function(){ return 0; }).length; })()`) === 0, 'no loot while fans are still standing');
q(`(function(){ var last = monsters[monsters.length - 1]; monsters = [last]; })()`);
q(`localStorage.removeItem(FANS_KEY); setItemCount(VL_COMBINE_KEY, 0);`);
const all = JSON.parse(q(`(function(){ var c0 = coins, p0 = points; var got = fanClubDrops(monsters[0], function(){ return 0; }); return JSON.stringify({ n: got.length, crystal: itemCount(VL_COMBINE_KEY), fans: hasFansSkill(), pet: fanPetIdx() > -1, pts: points - p0, flesh: Number(coins - c0), king: arcadeOwns('ma-kingfans'), again: fanClubDrops(monsters[0], function(){ return 0; }).length }); })()`));
check(all.n === 6 && all.crystal === 1 && all.fans && all.pet && all.pts === 20 && all.flesh === 50 && all.king && all.again === 0, 'the last fan falls, lucky roll: crystal, Fans skill, Fan pet, 20 points, 50 flesh, King of Fans (once)', JSON.stringify(all));
check(/rnd\(\) < 0\.0001\) \{ setItemCount\(VL_COMBINE_KEY/.test(html) && /rnd\(\) < 0\.10 && !hasFansSkill/.test(html) && /rnd\(\) < 0\.15 && fanPetIdx/.test(html) && /rnd\(\) < 0\.20\) \{ points \+= 20/.test(html) && /rnd\(\) < 0\.50\) \{ addCoins\(50\)/.test(html) && /rnd\(\) < 0\.60 && !arcadeOwns\('ma-kingfans'\)/.test(html), 'the chances: 0.01% · 10% · 15% · 20% · 50% · 60%');
// 📣 Fans skill
check(q(`(function(){ allies = []; fansCd = 0; var ok = summonFans(player); return ok && allies.filter(function(a){ return a.kind === 'fan'; }).length === 10 && fansCd > 0 && summonFans(player) === false; })()`), '[8] 📣 Fans: 10 fans fight for you (then a cooldown)');
check(q(`(function(){ monsters = []; spawnCastleMonster(MONSTER_CLASSES[0].name, false, player.x + 80, player.y); monsters[0]._castle = false; monsters[0].hp = monsters[0].maxHp = 1e6; var hp = monsters[0].hp; for (var k = 0; k < 200; k++) update(); return monsters[0].hp < hp; })()`), '…and they really fight');
// 😍 Fan pet
check(q(`(function(){ allies = []; bullets = []; var rt = { x: player.x, y: player.y }, pet = petsOwned[fanPetIdx()]; for (var k = 0; k < 130; k++) fanPetTick(rt, pet, player); return allies.filter(function(a){ return a.kind === 'fan'; }).length === 4 && bullets.some(function(b){ return b.bemoji === '💌'; }) && pet.rank === 'LIMITED'; })()`), '😍 the Fan pet calls fans and throws love letters');
// 💘 Heart Lord
const lord = JSON.parse(q(`(function(){ if (cupidJrIdx() < 0) giveCupidJr(); if (parrotIdx() < 0) giveParrotDuo(); var ok = combineHeartLord(); var hl = petsOwned.find(function(p){ return p && p.special === 'heartlord'; });
  return JSON.stringify({ ok: ok, hl: !!hl, gone: cupidJrIdx() < 0 && parrotIdx() < 0 && fanPetIdx() < 0, crystal: itemCount(VL_COMBINE_KEY) }); })()`));
check(lord.ok && lord.hl && lord.gone && lord.crystal === 0, "💠 Valentine's Crystal + 👼🦜😍 → 💘 the Heart Lord", JSON.stringify(lord));
check(q(`(function(){ allies = []; bullets = []; var rt = { x: player.x, y: player.y }, pet = petsOwned.find(function(p){ return p.special === 'heartlord'; }); for (var k = 0; k < 130; k++) heartLordTick(rt, pet, player); return rt.lordMult === 1.8 && allies.length > 0 && bullets.length > 0; })()`), '…who uses all their powers, +80%');
// ♾️ Infinite Love Walls
q(`localStorage.removeItem(LOVE_WALLS_KEY)`);
check(q(`buildLoveWall(player)`) === false, "♾️ Love walls: locked until Cupid drops them");
check(/rnd\(\) < 0\.001 && !hasLoveWalls\(\)/.test(html), "…Cupid's 0.1% drop");
const lw = JSON.parse(q(`(function(){ localStorage.setItem(LOVE_WALLS_KEY, '1'); walls = walls.filter(function(w){ return w.kind !== 'love'; }); player.angle = 0; player.x += 0; loveWallCd = 0;
  var ok = buildLoveWall(player), w = walls[walls.length - 1]; if (!ok) return JSON.stringify({ ok: false });
  if (cupidJrIdx() < 0) giveCupidJr(); var jr = petsOwned[cupidJrIdx()], hl = petsOwned.find(function(p){ return p.special === 'heartlord'; }); jr.level = 1; jr.xp = 0; hl.level = 1; hl.xp = 0;
  monsters = []; bullets = [];
  for (var i = 0; i < 5; i++) bullets.push({ x: w.x + 1, y: w.y + 1, z: 10, vz: 0, vx: 0.01, vy: 0, life: 50, damage: 5, owner: 'monster', color: '#f00' });
  bullets.push({ x: w.x + 1, y: w.y + 1, z: 10, vz: 0, vx: 0.01, vy: 0, life: 50, damage: 5, color: '#ff0', mine: true });
  update();
  return JSON.stringify({ ok: ok, still: walls.indexOf(w) > -1, eaten: w.eaten, jr: [jr.level, jr.xp], hl: [hl.level, hl.xp], mineLeft: bullets.filter(function(b){ return b.mine; }).length }); })()`));
check(lw.ok && lw.still && lw.eaten === 5, '[9] a love wall eats monster attacks and never breaks', JSON.stringify(lw));
check(lw.jr[0] === 2 && lw.jr[1] === 50 && lw.hl[0] === 2 && lw.hl[1] === 50, '…30 XP per attack to EACH Valentine\'s pet (150 XP → Lv 2 + 50)');
check(lw.mineLeft === 1, '…and your own shots go straight through it');
check(q(`(function(){ var n0 = walls.length; for (var i = 0; i < 25; i++) { loveWallCd = 0; player.angle = i * 0.25; buildLoveWall(player); } return walls.filter(function(w){ return w.kind === 'love'; }).length; })()`) <= 20, '…as many as you like (the 20 newest stay up)');
check(/unlockAction\('fanclub'\)/.test(html) && /ownerBossLoot\('fanclubloot'\)/.test(html) && /LOVE_WALLS_KEY, '1'\); \} catch/.test(html), 'Owner / [U]: summon, all the loot');
const pan = JSON.parse(q(`(function(){ localStorage.removeItem(LOVE_WALLS_KEY); setItemCount(VL_COMBINE_KEY, 0); petsOwned = petsOwned.filter(function(p){ return p.special !== 'heartlord'; });
  ownerBossLoot('lovewalls'); ownerBossLoot('vlcrystal'); ownerBossLoot('heartlord'); var o = { walls: hasLoveWalls(), crystal: itemCount(VL_COMBINE_KEY), hl: petsOwned.some(function(p){ return p.special === 'heartlord'; }) };
  monsters = []; o.s = ['cupid', 'muscle', 'lovebirds', 'fanclub'].map(function(w){ monsters = []; return panelSummonBoss(w) && monsters.length > 0; }); return JSON.stringify(o); })()`));
check(pan.walls && pan.crystal === 1 && pan.hl && pan.s.every(Boolean), 'Owner / Admin panels: Love Walls, Valentine\'s Crystal, Heart Lord, and summon all 4 bosses', JSON.stringify(pan));
check((html.match(/panelSummonBoss\('fanclub'\)/g) || []).length === 2 && /adminBossLoot\('lovewalls'\)/.test(html) && /adminBossLoot\('heartlord'\)/.test(html), '…in BOTH panels');
q(`draw()`);
console.log('\n' + (ok ? 'FAN CLUB PASS' : 'FAN CLUB FAIL'));
process.exit(ok ? 0 : 1);
