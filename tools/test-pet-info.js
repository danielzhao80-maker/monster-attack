// 🐾 Pet cards show the WHOLE pet: name, rank, ability and element, even when a save spells them differently
// ("fire", "🔥 Fire", " S ", a missing ability) or the element is one eggs never roll (Earth boss pets).
// Run: node tools/test-pet-info.js index.html
const fs = require('fs');
const src = require('./load-game')(process.argv[2] || 'index.html');
const grab = (start, end) => { const i = src.indexOf(start); if (i < 0) throw new Error('missing ' + start); return src.slice(i, src.indexOf(end, i)); };
const END = 'return PET_RANK_NAMES.includes(t) ? t : r.trim();';
const code = grab('const ELEMENTS = [', '];') + '];\n' + grab('// 🪨 Elements a pet can SHOW', END) + END + '}; return { ELEMENTS, findElement, normRank };';
const { findElement, normRank } = new Function(code)();
let fails = 0;
const ok = (c, what) => { console.log(`  ${c ? 'PASS' : 'FAIL'} ${what}`); if (!c) fails++; };
const el = (v) => (findElement(v) || {}).name;

ok(el('Fire') === 'Fire', 'exact name still works');
ok(el('fire') === 'Fire' && el(' FIRE ') === 'Fire', 'any capitals and spaces');
ok(el('🔥 Fire') === 'Fire' && el('❄️') === 'Ice', 'with or only the emoji');
ok(el('Lightning element') === 'Lightning' && el('frost') === 'Ice' && el('dark') === 'Shadow', 'extra words and other names for an element');
ok(el('Earth') === 'Earth' && findElement('Earth').emoji === '🪨', 'Earth boss pets show 🪨 Earth (not Fire, not blank)');
ok(findElement('') === null && findElement(undefined) === null && findElement('banana') === null, 'nothing / unknown → no guess');
ok(normRank('sss') === 'SSS' && normRank(' S ') === 'S' && normRank('S-rank') === 'S' && normRank('limited') === 'LIMITED', 'ranks in any spelling');
ok(normRank('Mythic') === 'Mythic', 'an unknown rank is shown as it is, not dropped');

// every pet the game creates must have an element the cards can show
const made = [...src.matchAll(/element:\s*'([A-Za-z]+)'/g)].map(m => m[1]);
const missing = [...new Set(made)].filter(n => !findElement(n));
ok(missing.length === 0, `every element a pet is given can be shown (${[...new Set(made)].join(', ')})${missing.length ? ' — missing: ' + missing : ''}`);

// no card uses the old exact match any more
ok(!/ELEMENTS\.find\(e => e\.name === (p|pet)\.element\)/.test(src), 'no screen still needs an exact element match');
ok(/\$\{p\.ability \|\| ''\}/.test(src), 'a missing ability shows nothing instead of "undefined"');

console.log(fails ? `\nPET INFO FAIL (${fails})` : '\nPET INFO PASS');
process.exit(fails ? 1 : 0);
