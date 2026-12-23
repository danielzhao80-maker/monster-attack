// 🌸 ☀️ 🍂 The three seasons: Spring Fling, Summer Solstice, Autumn Harvest (events/spring-fling.js, …).
// Run: node tools/test-seasons.js index.html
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
const J = (js) => JSON.parse(q(`JSON.stringify((function(){ ${js} })())`));
let ok = true, n = 0;
function check(pass, label, extra) { n++; if (!pass) ok = false; console.log('  ' + (pass ? 'PASS' : 'FAIL'), label + (extra !== undefined ? '  (' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) + ')' : '')); }
const force = (ev) => { if (ev) store.monster_attack_event_force = ev; else delete store.monster_attack_event_force; };
const YEAR = new Date().getFullYear();

// ---- files ----
const page = fs.readFileSync(process.argv[2] || 'index.html', 'utf8');
['halloween','christmas','valentines','spring-fling','summer-solstice','autumn-harvest'].forEach(f => check(page.includes(`<script src="events/${f}.js"></script>`) && fs.existsSync(require('path').join(__dirname, '..', 'events', f + '.js')), 'its own file: events/' + f + '.js'));
check(q('Object.keys(EVENTS).join()') === 'halloween,christmas,valentine,spring,summer,harvest', 'the game has all six events');

// ---- dates ----
force(null);
const on = (m, d) => q(`(activeEvent(new Date(2027, ${m - 1}, ${d})) || {id:'-'}).id`);
[[3,19,'-'],[3,20,'spring'],[4,30,'spring'],[5,1,'-'],[6,19,'-'],[6,20,'summer'],[7,31,'summer'],[8,1,'-'],[9,21,'-'],[9,22,'harvest'],[9,30,'harvest'],[10,1,'halloween'],[11,7,'halloween'],[11,8,'-']].forEach(([m,d,w]) => check(on(m,d) === w, `${d}/${m}: ${w}`, on(m,d)));
q(`localStorage.setItem(EVENT_PICK_KEY, 'harvest')`);
check(on(10,1) === 'harvest' && on(11,7) === 'harvest', '🔄 pick Autumn Harvest: it plays through October instead of Halloween');
check(on(12,5) === 'christmas' && on(11,8) === '-', '…and the pick never turns an event on outside its dates');
q(`localStorage.setItem(EVENT_PICK_KEY, 'halloween')`); check(on(10,10) === 'halloween' && on(9,25) === 'harvest', '…pick Halloween: back again (September is still the harvest)');
q(`localStorage.removeItem(EVENT_PICK_KEY)`);

q(`chosenClass = CLASSES[0]; playerName='T'; gameRunning=false; cameraMode='topdown';`);
const SPEC = {
  spring:  { boss: 'Blossom the Bunny',  door: 'Garden Gate',     coins: 1000, pct: 10, days: 7,  road: 'tuliptrail', body: 'blossom', id: 'blossom', codes: ['HOPHOP','BLOSSOM','EGGHUNT','TULIPS','BUNNY','SPRINGTIME'] },
  summer:  { boss: 'Sunbeam the Dragon', door: 'Beach Ball',      coins: 1500, pct: 20, days: 14, road: 'sunsetwalk', body: 'sunbeam', id: 'sunbeam', codes: ['SUNSHINE','SUNBEAM','SPLASH','ICECREAM','SANDCASTLE','HEATWAVE'] },
  harvest: { boss: 'Harvest the Witch',  door: 'Harvest Hoedown', coins: 1200, pct: 15, days: 7,  road: 'cornroad',   body: 'harvestwitch', id: 'witch', codes: ['HOEDOWN','WITCHY','SCARECROW','CORNMAZE','ACORNS','GOLDENLEAF'] },
};
const shopSrc = fs.readFileSync(require('path').join(__dirname, '..', 'arcade-shop.js'), 'utf8');
const widget = fs.readFileSync(require('path').join(__dirname, '..', 'nullp-widget.js'), 'utf8');
for (const [id, W] of Object.entries(SPEC)) {
  console.log('\n--- ' + id + ' ---');
  force(id);
  const EV = `EVENTS.${id}`;
  q(`gameRunning = false; selectWorld('city'); startGame(); waveIntroTimer = 0; monsters = []; bullets = []; allies = []; turrets = []; pickups = []; buildings = []; walls = []; traps = []; localStorage.removeItem(SEASON_BOOST_KEY); setSeasonTokens(${EV}, 0);`);
  check(q(`${EV}.boss`) === W.boss && q(`${EV}.season.door`) === W.door, `boss ${W.boss}, door ${W.door}`);
  // the menu
  q(`refreshEventButton()`);
  check(q(`document.getElementById('event-btn').style.display`) === '' && q(`document.getElementById('event-btn-label').textContent`).includes(q(`${EV}.name`)), 'the menu button shows it');
  q(`['event-pass','event-shop','event-daily'].forEach(i => document.getElementById(i).children.length = 0); renderEventScreen()`);
  check(q(`document.getElementById('event-title').textContent`) === q(`${EV}.title`) && q(`document.getElementById('event-pass').children.length`) === 50, 'the event screen: its title and a 50-tier pass');
  // the pass gives only real arcade items
  const ids = J(`return Object.values(${EV}.cosmetics).flat().map(c => c.id).concat([${EV}.season.title[0], ${EV}.season.skin[0]]);`);
  check(ids.length === 13 && ids.every(x => shopSrc.includes(`id: "${x}"`)), 'all 11 pass prizes + the 2 boss drops are real arcade items', ids.filter(x => !shopSrc.includes(`id: "${x}"`)));
  // codes
  q(`localStorage.removeItem(USED_CODES_KEY); localStorage.setItem(${EV}.keys.wallet, '0'); loadEvent();`);
  const redeem = (c) => { q(`document.getElementById('code-input').value = '${c}'; document.getElementById('code-msg').textContent = ''; redeemCode()`); return q(`document.getElementById('code-msg').textContent`); };
  W.codes.forEach(redeem);
  check(q(`localStorage.getItem(${EV}.keys.wallet)`) === '90', '6 codes, 90 in all', q(`localStorage.getItem(${EV}.keys.wallet)`));
  check(/tomorrow/.test(redeem(W.codes[0])), '…each once a day');
  force('christmas'); q(`localStorage.removeItem(USED_CODES_KEY)`); check(/Come back/.test(redeem(W.codes[0])), '…and only during the event'); force(id); q('loadEvent()');
  // the door: always 1 token and 3–8, never a trick
  const door = J(`var r = []; for (var k = 0; k < 40; k++) { wave = 100 + k; evGift = null; tickEvGift(); if (!evGift) { r.push('none'); continue; } var t = seasonTokens(${EV}), a = (loadEvent(), evWallet); player.x = evGift.x; player.y = evGift.y; player.slow = 0; tickEvGift(); loadEvent(); r.push([seasonTokens(${EV}) - t, evWallet - a, player.slow]); tickEvGift(); } wave = 1; return r;`);
  check(door.every(d => d[0] === 1 && d[1] >= 3 && d[1] <= 8 && !d[2]), `the ${W.door} door: always 1 special item + 3–8, never a trick (40 waves)`);
  // the boss: on boss waves, and on the map
  const roll = J(`wave = 10; var n = 0, o = 0; for (var i = 0; i < 1000; i++) { var c = rollMonsterClass().name; if (c === ${EV}.boss) n++; if (['Cupid','Evil Snowman','Pumpkin King'].indexOf(c) > -1) o++; } wave = 1; return [n, o];`);
  check(roll[0] > 280 && roll[0] < 420 && roll[1] === 0, 'about 35% of boss waves', roll);
  check(J(`wave = 5; monsters = []; return [maybeSeasonBoss(function(){return 0.11}), monsters.length, maybeSeasonBoss(function(){return 0.09}), monsters.length, monsters[0].season, monsters[0].isBoss, maybeSeasonBoss(function(){return 0})];`).join() === `false,0,true,1,${id},true,false`, 'appears on 10% of normal waves (one at a time)');
  check(J(`monsters = []; var r = []; [3, 10].forEach(function(w){ wave = w; r.push(maybeSeasonBoss(function(){return 0})); }); return r;`).join() === 'false,false', '…not before wave 4, not on boss waves');
  // its powers actually happen, and nothing crashes
  const pw = J(`wave = 10; monsters = []; bullets = []; seasonZones = []; player.x = player.y = 2000; spawnSeasonBoss(${EV}); var b = monsters[0], o = { zone: 0, shots: 0, fly: 0, special: 0, hit: 0, moved: 0 };
     b.x = player.x + 260; b.y = player.y;
     for (var k = 0; k < 2400; k++) { if (k === 1200) b.hp = b.maxHp * 0.4; player.hp = player.maxHp = 100000; var h = player.hp; player.angle = 0; keys = {}; bullets = bullets.filter(function(x){ return x.owner === 'monster'; }); update(); monstersSpawned = monstersToSpawn; monsters = monsters.filter(function(m){ return m === b; });
       if (b.hp < b.maxHp * 0.3) b.hp = b.maxHp * 0.4;
       o.zone = Math.max(o.zone, seasonZones.length); o.shots += bullets.filter(function(x){ return x.owner === 'monster'; }).length ? 1 : 0; o.fly = Math.max(o.fly, b.fly || 0); if (b.hop || b.beam || b.dash) o.special++; if (player.hp < h) o.hit++; }
     return o;`);
  check(pw.zone >= 3 && pw.fly > 40 && pw.special > 50 && pw.hit > 0 && (id === 'spring' || pw.shots > 100), 'its powers all fire in 40 seconds', pw);
  check(J(`draw2DEffects(-1e4,-1e4,1e4,1e4); seasonZone(player.x, player.y, { r: 50, t: 30, dmg: 5, emoji: 'x', color: '#ffffff' }); drawSeasonZones2D(); return seasonZones.length > 0;`), 'the warning circles draw');
  const zone = J(`seasonZones = []; monsters = []; bullets = []; player.invincible = 0; player.hp = player.maxHp = 500; player.petDodge = 0; seasonZone(player.x + 20, player.y, { r: 50, t: 5, dmg: 40, from: 't', emoji: 'x', color: '#ffffff' }); seasonTick(); var before = player.hp; for (var k = 0; k < 6; k++) seasonTick(); var a = player.hp; player.invincible = 0; seasonZone(player.x + 80, player.y, { r: 50, t: 1, dmg: 40, from: 't', emoji: 'x', color: '#ffffff' }); seasonTick(); return [before, a < 500, player.hp === a];`);
  check(zone.join() === '500,true,true', 'a circle waits, then hits only who is inside', zone);
  // beating it
  const w = J(`monsters = []; spawnSeasonBoss(${EV}); var b = monsters[0], c0 = Number(coins), t0 = seasonTokens(${EV}); localStorage.removeItem(SEASON_BOOST_KEY); var got = seasonBossDrops(b, function(){ return 0.999; }), bo = seasonBoost(); return { got: got.length, flesh: Number(coins) - c0, tok: seasonTokens(${EV}) - t0, pct: bo.pct, days: (bo.until - Date.now()) / 86400000 };`);
  check(w.flesh === W.coins && w.pct === W.pct && Math.abs(w.days - W.days) < 0.01 && w.tok === 5 && w.got === 3, `beating it: +${W.coins} flesh, +${W.pct}% for ${W.days} days, 5 special items (even with no luck)`, w);
  const bst = J(`_seasonCarry = 0; var s = 0; for (var i = 0; i < 100; i++) s += seasonBoostFlesh(3); var old = Date.now; var gone = seasonBoost(Date.now() + ${W.days} * 86400000 + 1000); _AB.greed = 0; return [s, gone];`);
  check(bst[0] === 300 + 3 * W.pct && bst[1] === null, `the boost is exact on small pickups (300 → ${300 + 3 * W.pct}) and ends on time`, bst);
  check(/seasonBoostFlesh\(n\)/.test(q('collectFlesh.toString()')), '…and it is in collectFlesh, so kills and pickups get it');
  const all = J(`unlockedWeapons = unlockedWeapons.filter(function(x){ return x !== ${EV}.season.gun.id; }); var c0 = Number(coins), s0 = itemCount(seasonSummonKey(${EV})); var got = seasonBossDrops(monsters[0], function(){ return 0; }); return { n: got.length, flesh: Number(coins) - c0, sum: itemCount(seasonSummonKey(${EV})) - s0, gun: unlockedWeapons.indexOf(${EV}.season.gun.id) > -1, jr: seasonPetIdx(${EV}.season.jr.special) > -1, title: arcadeOwns(${EV}.season.title[0]), skin: arcadeOwns(${EV}.season.skin[0]) };`);
  check(all.n === 10 && all.flesh === W.coins + 5500 && all.sum === 25 && all.gun && all.jr && all.title && all.skin, 'all the luck: gun, pet, 25 summons, title, gun skin, 5500 more flesh', all);
  check(J(`return seasonBossDrops({ season: '${id}', isBoss: false }).length + seasonBossDrops({ isBoss: true }).length;`) === 0, 'other monsters give none of it');
  check(J(`monsters = []; pickups = []; spawnSeasonBoss(${EV}); eventOnKill(monsters[0]); var s = pickups.reduce(function(a,p){ return a + (p.n||0); }, 0); pickups = []; return s;`) === 25, 'and it spills 25 of the currency');
  // kills: token / power-up / pet
  const kd = J(`pickups = []; petsOwned = petsOwned.filter(function(p){ return p.special !== ${EV}.season.pal.special; }); seasonKillDrops(${EV}, { x: 0, y: 0 }, function(){ return 0; }); var r = [pickups.map(function(p){ return p.tok ? 'tok' : BP_ITEM[p.type] ? 'item' : '?'; }).join(), seasonPetIdx(${EV}.season.pal.special) > -1]; pickups = []; seasonKillDrops(${EV}, { x: 0, y: 0 }, function(){ return 0.5; }); r.push(pickups.length); return r;`);
  check(kd.join() === 'tok,item,true,0', 'a kill can drop the special item, a power-up or the small pet', kd);
  const pu = J(`var t = seasonTokens(${EV}); loadEvent(); var a = evWallet; monsters = []; wave = 1; waveIntroTimer = 0; monstersSpawned = 0; monstersToSpawn = 99; pickups = [{ x: player.x, y: player.y, type: 'eventcur', ev: '${id}', tok: true, n: 1, life: 600 }]; update(); loadEvent(); return [seasonTokens(${EV}) - t, evWallet - a];`);
  check(pu.join() === '1,0', 'walking over a dropped special item collects it', pu);
  // the shop
  const sh = J(`petsOwned = petsOwned.filter(function(p){ return p.special !== ${EV}.season.pal.special; }); unlockedWeapons = unlockedWeapons.filter(function(x){ return x !== ${EV}.season.gun.id; }); setSeasonTokens(${EV}, 4); var no = buySeason('tok-power'); setSeasonTokens(${EV}, 145); var c = Number(coins); var r = ['tok-power','tok-flesh','tok-summon','tok-pet','tok-gun'].map(buySeason); return { no: no, r: r, left: seasonTokens(${EV}), again: buySeason('tok-gun'), pet: seasonPetIdx(${EV}.season.pal.special) > -1, gun: unlockedWeapons.indexOf(${EV}.season.gun.id) > -1, flesh: Number(coins) - c >= 1500 };`);
  check(!sh.no && sh.r.every(Boolean) && sh.left === 0 && !sh.again && sh.pet && sh.gun && sh.flesh, 'the special item buys power-ups, flesh, summons, the pet and the gun in the shop', sh);
  // pets fight and draw; the summon works
  const pets = J(`monsters = []; bullets = []; spawnCastleMonster(MONSTER_CLASSES[0].name, false, player.x + 120, player.y); monsters[0]._castle = false; monsters[0].hp = monsters[0].maxHp = 1e7; var out = []; [${EV}.season.jr, ${EV}.season.pal].forEach(function(D){ var pet = petsOwned[seasonPetIdx(D.special)], rt = { x: player.x, y: player.y }; bullets = []; for (var k = 0; k < 400; k++) { seasonPetTick(rt, pet, player); } out.push(bullets.length); drawPetFull(pet, ctx, 50, 50, 1); }); for (var k = 0; k < 60; k++) seasonTick(); out.push(monsters[0].hp < 1e7); return out;`);
  check(pets[0] >= 6 && pets[1] >= 4 && pets[2], 'both pets shoot, the little boss does its big move', pets);
  const su = J(`allies = []; var c = itemCount(seasonSummonKey(${EV})); var r = useBossSummon(player); return [r, allies[0] && allies[0].boss, c - itemCount(seasonSummonKey(${EV}))];`);
  check(su[0] && su[1] === W.boss && su[2] === 1, `[H]: ${W.boss} fights for you`, su);
  // figures build in 3D
  check(J(`var g = new THREE.Group(); makeBossMesh({ name: 'BOSS ' + ${EV}.boss, body: '${W.body}', color: '#fff', r: 26 }); makePetMesh3D && [${EV}.season.jr.special, ${EV}.season.pal.special].forEach(function(s){ makePetMesh3D(petsOwned[seasonPetIdx(s)]); }); makePickupMesh({ type: 'eventcur', ev: '${id}' }); makePickupMesh({ type: 'eventcur', ev: '${id}', tok: true }); (function(g){ ${EV}.season.door3D(g, seasonKit(g)); })(new THREE.Group()); return !!buildProp(${EV}.prop);`), 'boss, pets, pickups, door and decoration all build in 3D');
  check(q(`PROPS_FOR(findWorld('desert')).indexOf(${EV}.prop) > -1`), 'its decoration stands in every world');
  // the road
  check(widget.includes(`id: "${id}", key: "${q(`${EV}.season.key`)}"`), 'Nullp knows its secret word');
  q(`localStorage.removeItem(seasonSecretKey(${EV})); localStorage.removeItem(seasonDoneKey(${EV}));`);
  check(q(`seasonSecretKey(${EV})`) === `monster_attack_${q(`${EV}.season.key`)}_secret_${YEAR}` && q(`isWorldUnlocked(findWorld('${W.road}'))`) === false, 'the road is locked until you say the word');
  q(`localStorage.setItem(seasonSecretKey(${EV}), '1')`); check(q(`isWorldUnlocked(findWorld('${W.road}'))`) === true, '…then open');
  force('christmas'); check(q(`isWorldUnlocked(findWorld('${W.road}'))`) === false, '…only during the event'); force(id);
  const ll = J(`var o = {}; gameRunning = false; selectWorld('${W.road}'); startGame(); waveIntroTimer = 0; o.world = currentWorld.id; o.gate = buildings.some(function(b){ return b.gate; }); o.houses = buildings.filter(function(b){ return b.house; }).length;
    for (var k = 0; k < 30; k++) { player.hp = 1e6; update(); } o.castle = !!hwCastle; traps = []; player.stunned = player.frozen = player.slow = 0; var x0 = player.x; for (var k = 0; k < 30; k++) hwCastleTick(); o.rode = Math.round(player.x - x0); updateHUD();
    loadEvent(${EV}); evWallet = 37; saveEvent(); player.x = hwCastle.x; player.y = hwCastle.y; hwCastleTick(); var b = monsters.find(function(m){ return m._castle; }); o.boss = b && b.name; o.season = b && b.season; updateHUD();
    monsters = []; hwCastleTick(); loadEvent(${EV}); o.after = evWallet; o.done = seasonRoadDone(${EV}); o.locked = !isWorldUnlocked(findWorld('${W.road}')); for (var k = 0; k < 160; k++) hwCastleTick(); o.out = !castleRoom; return o;`);
  check(ll.world === W.road && ll.gate && ll.houses > 10 && ll.castle && ll.rode > 20, 'the road: houses, a gate behind, it carries you to the castle', ll);
  check(ll.boss === 'BOSS ' + W.boss && ll.season === id && ll.after === 74 && ll.done && ll.locked && ll.out, 'straight to the boss; win = double the currency; once a year');
  check(q(`openEventMap('${W.road}')`).length > 10 && q(`isWorldUnlocked(findWorld('${W.road}'))`) === true, 'the panels can open the road again');
  check(q(`castleEventId()`) === id && q(`rollCastleBoss(0.5)`) === W.boss, 'the castle on other maps has the season boss inside');
  // panels
  check(['admin','owner'].every(w => page.includes(`${w}EventMap('${W.road}')`) && page.includes(`${w}BossLoot('${W.id}loot')`)) && page.includes(`unlockAction('${W.id}')`) && page.split(`panelSummonBoss('${W.id}')`).length === 3, 'Admin Panel, Owner Panel and [U] have its boss, loot and road');
  check(q(`gameRunning = false; selectWorld('city'); startGame(); monsters = []; panelSummonBoss('${W.id}') && monsters[0].season`) === id && q(`giveBossLoot('${W.id}loot')`).includes(W.boss), '…and they work');
}
force(null);
console.log('\n' + n + ' checks\n' + (ok ? 'SEASONS PASS' : 'SEASONS FAIL'));
process.exit(ok ? 0 : 1);
