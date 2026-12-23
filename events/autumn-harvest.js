// 🍂 AUTUMN HARVEST (22 September – 7 November) — everything about this event in Monster Attack! lives in this file.
// Loaded before the game (see index.html); the functions here run later and use the game's own helpers. The parts
// all three seasons share are in index.html under "THE THREE SEASONS".
// 1 Oct – 7 Nov it runs at the same time as 🎃 Halloween: a 🔄 button switches (monster_attack_event_pick).
(window.MA_EVENT_FILES = window.MA_EVENT_FILES || {}).harvest = {
    id: 'harvest', name: 'Autumn Harvest', emoji: '🍂', side: '🌾',
    on: (d) => (d.getMonth() === 8 && d.getDate() >= 22) || d.getMonth() === 9 || (d.getMonth() === 10 && d.getDate() <= 7),   // 22 Sep – 7 Nov
    year: (d) => d.getFullYear(),
    nextTime: 'see you next September',
    cur: 'acorns', curEmoji: '🌰', curColor: '#ffb46b',
    keys: { wallet: 'monster_attack_acorns', earned: 'monster_attack_ah_earned_', claimed: 'monster_attack_ah_claimed_', daily: 'monster_attack_ah_daily' },
    boss: 'Harvest the Witch', prop: 'cornstalks',
    gift: { emoji: '🤠', label: 'Harvest Hoedown door', glow: 0xffc27a, frame: 0x9a2f1c, color: '#e67e22', side: '🚪',
            treat: (n) => `🤠 Yee-haw, it's a Harvest Hoedown! 🌽 +1 Golden Corn · 🌰 +${n} acorns`, trick: '' },
    daily: '🥧 Daily pie',
    cosmetics: {
        8:  [{ id: 'ah-leafjumper',     name: '🍂 Leaf Jumper title' }],
        12: [{ id: 'bg-golden-field',   name: '🌾 Golden Field background' }],
        15: [{ id: 'ah-squirrel',       name: '🐿️ Acorn Squirrel avatar' }],
        20: [{ id: 'ah-maizemaster',    name: '🌽 Maize Master title' }],
        22: [{ id: 'gun-autumn-leaf',   name: '🔫 Autumn Leaf gun skin' }],
        28: [{ id: 'bg-maple-forest',   name: '🍁 Maple Forest background' }],
        32: [{ id: 'ah-witch',          name: '🧙‍♀️ Harvest Witch avatar' }],
        38: [{ id: 'ah-broombuster',    name: '🧹 Broom Buster title' }],
        50: [{ id: 'ah-hero',           name: '🌾 Harvest Hero avatar' },
             { id: 'bg-harvest-moon',   name: '🌕 Harvest Moon background' },
             { id: 'harvestking',       name: '🌾 King of the Harvest title' }],
    },
    theme: { bg: 'radial-gradient(circle at 50% 0%,#b9561d,#4a220e 60%,#1e0d05)', title: '#ffc27a', glow: '#e67e22', text: '#fff1de',
             soft: '#ffe6c7', accent: '#ffd08a', main: '#e67e22', dark: '#a04000', edge: '#5a2400' },
    title: '🍂 Autumn Harvest 🌾',
    how: `Monsters drop <b>🌰 acorns</b>, power-ups, <b>🌽 Golden Corn</b> and (rarely) a <b>🐿️ Squirrel</b> pet · walk to the <b>🤠 Harvest Hoedown</b> door each wave
          (watch the minimap!) for a <b>🌽 Golden Corn</b> · beat <b>🧙‍♀️ Harvest the Witch</b> (boss waves, and sometimes she flies in): <b>🍖 +1,200 flesh</b>,
          <b>+15% flesh for a week</b>, 5 🌽 and rare loot · say <b>hoedown</b> to <b>Nullp</b> for 🌽 <b>Cornfield Road</b> (🌰 ×2, once) ·
          <b>Harvest codes</b> on the main menu, each once a day — <b>HOEDOWN</b> is one, and there are 5 more to find!`,
    codes: {
        HOEDOWN:    [15, '🤠 Yee-haw! +15 acorns (once a day, during Autumn Harvest)'],
        WITCHY:     [10, '🧙‍♀️ +10 acorns from Harvest'],
        SCARECROW:  [20, '🌾 +20 acorns!'],
        CORNMAZE:   [25, '🌽 You found the way out! +25 acorns'],
        ACORNS:     [5,  '🌰 +5 acorns'],
        GOLDENLEAF: [15, '🍁 +15 acorns — a golden leaf!'],
    },
    season: {
        key: 'ah', emoji: '🍂', secret: 'hoedown',
        coins: 1200, pct: 15, days: 7,
        body: 'harvestwitch', bossEmoji: '🧙‍♀️', color: '#e67e22', zone: { emoji: '🧪', color: '#7dff4a' },
        door: 'Harvest Hoedown', doorHint: '🤠 A Harvest Hoedown started somewhere — find the orange dot on the minimap!',
        castle: 'Harvest Castle', castleEmoji: '🌾',
        token: { emoji: '🌽', name: 'Golden Corn', many: 'Golden Corn', color: '#ffd23a' },
        jr:  { special: 'witchling', name: 'Harvest Jr', emoji: '🧙‍♀️', ability: '🧪 Potions (poison) · 🎃 Pumpkin Hex', element: 'Poison', eff: 'poison', shot: '🧪', color: '#7dff4a' },
        pal: { special: 'ahsquirrel', name: 'Squirrel', emoji: '🐿️', ability: '🌰 Acorn shots', element: 'Earth', eff: 'stun', shot: '🌰', color: '#b5713a' },
        gun: { id: 'potionlauncher', name: 'Potion Launcher', emoji: '🧪', type: 'ranged', dmg: 41, fire: 0, color: '#7dff4a', exclusive: true, shape: 'launcher', accent: 'orb',
               buff: { crit: 8 }, bemoji: '🧪', bcolor: '#7dff4a', bshape: 'orb', beffect: 'poison', dropOnly: "🧙‍♀️ Harvest's drop (10%), or 60 🌽 in the Autumn Harvest shop" },
        title: ['ma-bewitched', '🔮 the BEWITCHED title'], skin: ['gun-witch-brew', "🧪 the WITCH'S BREW gun skin"],
        bossClass: { name: 'Harvest the Witch', emoji: '🧙‍♀️', accessory: '🍂', armorColor: '#8e44ad', rarity: 'legendary', rarityColor: '#f1c40f', color: '#a85fd0',
                     hp: 58, speed: 1.3, damage: 15, score: 125, isBossOnly: true, body: 'harvestwitch', isRanged: true, enrage: true, phasing: true, season: 'harvest',
                     desc: "Boss only! Autumn Harvest — a witch on a broomstick. She lobs bubbling potions (they poison and slow), throws a HEX that turns after you and makes you slow, and charges down a line on her broom. Under half health a storm of leaves spins out of her. Beat her: 1,200 flesh, +15% flesh for a week, 5 Golden Corn and rare loot" },
        road: { id: 'cornroad', name: 'Cornfield Road', emoji: '🌽', bed: 'gale', fx: 'fallleaves',
                monsters: [['Cold Turnip','🥔','#d9c3e8'],['Hot Chestnut','🌰','#c0622e'],['Hay Golem','🌾','#d9b65c'],['Screech Owl','🦉','#8a6a4a']],
                styleId: 'ahhouse', styleName: 'Farmhouse', style: { cap: '#7a3a1a', bulbs: [0xffb454, 0xe67e22, 0xfff0a0] },
                floorArt: 'grass', floor: '#a8843c', sky: { top: 0x3a2a5a, bot: 0xf08a3c }, props: ['cornstalks', 'haybale', 'lantern'],
                entry: { ground: '#a8843c', groundAlt: '#b8934a', fog: '#e0a060', fogDensity: 0.0010,
                         bldgColors: ['#9a2f1c','#b5562a','#c98a3a','#7a4a24','#d9a45c'], shade: 'rgba(50,20,0,0.10)',
                         trapTypes: [ { type: 'leafpile', emoji: '🍂', color: '#c0622e', dmg: 3, effect: 'slow', duration: 150, label: 'LEAF PILE!', art: 'pit' },
                                      { type: 'rake', emoji: '🧹', color: '#c98a3a', dmg: 6, effect: 'stun', duration: 90, label: 'STEPPED ON A RAKE!', art: 'electric' } ] } },

        // ---- 🧙‍♀️ Harvest's powers. Returns true while she charges on her broom. ----
        tick(m, p, dist) {
            const mad = m.hp < m.maxHp * 0.5;
            m.fly = Math.min(46, (m.fly || 0) + 1.2) + Math.sin(Date.now() / 280 + m.y * 0.01) * 0.4;
            if (Math.random() < 0.2) particles.push({ x: m.x + (Math.random() - 0.5) * m.r, y: m.y + (Math.random() - 0.5) * m.r, vx: (Math.random() - 0.5), vy: 0.5, life: 26, maxLife: 26, color: ['#e67e22', '#c0392b', '#f1c40f'][Math.floor(Math.random() * 3)], r: 3 });
            if (m.dash) {   // 🧹 the line shows first, then she shoots down it
                const D = m.dash; D.t++;
                if (D.t < D.T) { D.x = m.x; D.y = m.y; return true; }
                m.x += Math.cos(D.a) * 15; m.y += Math.sin(D.a) * 15; m.fly = Math.max(8, m.fly - 5); D.L -= 15;
                for (const pl of _playersScratch()) if (pl && pl.hp > 0 && !(pl.invincible > 0) && !D.hit && Math.hypot(pl.x - m.x, pl.y - m.y) < m.r + pl.r) { D.hit = true; playerHit(Math.max(1, Math.round(m.damage * 0.8)), pl, "🧹 Harvest's BROOM CHARGE"); }
                if (D.L <= 0) m.dash = null;
                return true;
            }
            m.dashCd = (m.dashCd === undefined ? 260 : m.dashCd) - 1;
            if (m.dashCd <= 0 && dist < 520 && !p.invisible) {
                m.dashCd = mad ? 260 : 350;
                m.dash = { a: Math.atan2(p.y - m.y, p.x - m.x), t: 0, T: 48, L: Math.min(620, dist + 220), x: m.x, y: m.y, w: m.r, color: '#c56cf0' };
                showStatus('🧹 BROOM CHARGE! Get off her line!', '#c56cf0'); return true;
            }
            m.potCd = (m.potCd === undefined ? 90 : m.potCd) - 1;
            if (m.potCd <= 0 && dist < 560 && !p.invisible) {
                m.potCd = mad ? 130 : 185;
                for (let k = 0, n = mad ? 5 : 3; k < n; k++) {
                    const a = Math.random() * Math.PI * 2, d = k ? 60 + Math.random() * 100 : 0, slow = k % 2 === 1;
                    seasonZone(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, { r: 60, t: 58 + k * 7, dmg: Math.round(m.damage * 0.45), emoji: '🧪', color: slow ? '#c56cf0' : '#7dff4a', slow: slow ? 110 : 0, poison: slow ? 0 : 120, from: "🧪 Harvest's potion" });
                }
            }
            m.hexCd = (m.hexCd === undefined ? 170 : m.hexCd) - 1;
            if (m.hexCd <= 0 && dist < 480 && !p.invisible) {
                m.hexCd = mad ? 230 : 330;
                const a = Math.atan2(p.y - m.y, p.x - m.x), z0 = m.fly + BULLET_EYE, fr = Math.max(12, dist / 4.4);
                bullets.push({ x: m.x, y: m.y, z: z0, vz: -(z0 - BULLET_EYE) / fr, vx: Math.cos(a) * 4.4, vy: Math.sin(a) * 4.4, life: 130, damage: Math.max(1, Math.round(m.damage * 0.3)),
                               owner: 'monster', from: "🔮 Harvest's HEX", color: '#c56cf0', bemoji: '🔮', overAll: true, slowPlayer: 170, hex: true });
            }
            if (mad) {
                m.leafCd = (m.leafCd === undefined ? 60 : m.leafCd) - 1;
                if (m.leafCd <= 0 && dist < 520) {   // 🍁 a ring of leaves with a gap to slip through
                    m.leafCd = 210; const gap = Math.floor(Math.random() * 18);
                    for (let k = 0; k < 18; k++) { if ((k - gap + 18) % 18 < 4) continue; const a = k / 18 * Math.PI * 2; bullets.push({ x: m.x, y: m.y, z: BULLET_EYE, vz: 0, vx: Math.cos(a) * 3.4, vy: Math.sin(a) * 3.4, life: 150, damage: Math.max(1, Math.round(m.damage * 0.4)), owner: 'monster', from: '🍁 the leaf storm', color: '#e67e22', bemoji: '🍁', overAll: true }); }
                    showStatus('🍁 LEAF STORM! Slip through the gap!', '#e67e22');
                }
            }
            return false;
        },
        petSuper(rt, pet, p, dmg) {   // 🎃 Pumpkin Hex: the 5 nearest monsters can't move for 4 seconds
            const near = monsters.filter(m => m.hp > 0 && Math.hypot(m.x - rt.x, m.y - rt.y) < 420).sort((a, b) => Math.hypot(a.x - rt.x, a.y - rt.y) - Math.hypot(b.x - rt.x, b.y - rt.y)).slice(0, 5);
            if (!near.length) return false;
            for (const m of near) { m.stunned = Math.max(m.stunned || 0, m.isBoss ? 90 : 240); spawnGameEffect('ring', m.x, m.y, '#ff8c1a', { maxR: 46, maxT: 24 }); for (let k = 0; k < 6; k++) particles.push({ x: m.x, y: m.y, vx: (Math.random() - 0.5) * 4, vy: (Math.random() - 0.5) * 4, life: 24, maxLife: 24, color: '#ff8c1a', r: 4 }); }
            _asLocalDamage(true, () => near.forEach(m => { const k = monsters.indexOf(m); if (k > -1) hitMonster(m, k, dmg); }));
            showStatus(`🎃 Harvest Jr: PUMPKIN HEX — ${near.length} stuck!`, '#ff8c1a');
            return true;
        },
        figure3D(g, r, jr, K) {
            const dress = K.mat(jr ? 0xe67e22 : 0x6c3a8e, { roughness: 0.8, side: THREE.DoubleSide }), skin = K.mat(0xa8d67a, { roughness: 0.7 }), hair = K.mat(0xff7a1a, { roughness: 0.8, emissive: 0x6a2200, emissiveIntensity: 0.2 }),
                  hat = K.mat(0x3a1f52, { roughness: 0.85, side: THREE.DoubleSide }), band = K.mat(0xe67e22, { roughness: 0.5 }), au = K.mat(0xffd23a, { metalness: 0.8, roughness: 0.25 }), wood = K.mat(0x8a5a2b, { roughness: 0.9 }), straw = K.mat(0xe0b84c, { roughness: 1 }),
                  eye = K.mat(0x2a1638, { roughness: 0.2 }), white = K.mat(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.3 }), boot = K.mat(0x2a1a10, { roughness: 0.6 }), pump = K.mat(0xff7a00, { roughness: 0.55, emissive: 0x6a2200, emissiveIntensity: 0.4 }), leaf = K.mat(0xc0392b, { roughness: 0.7, side: THREE.DoubleSide });
            // the broom (it points the way she flies)
            K.add(TG.Cylinder(r * 0.07, r * 0.07, r * 3.4, 8), wood, 0, r * 0.75, r * 0.2, Math.PI / 2);
            K.add(TG.Cone(r * 0.42, r * 1.1, 14), straw, 0, r * 0.75, -r * 1.85, Math.PI / 2);
            K.add(TG.Torus(r * 0.16, r * 0.05, 6, 14), band, 0, r * 0.75, -r * 1.4);
            // a jack-o'-lantern swinging from the front
            K.add(TG.Sphere(r * 0.24, 14, 10), pump, 0, r * 0.38, r * 1.65).scale.set(1.1, 0.85, 1.1); K.add(TG.Cylinder(r * 0.015, r * 0.015, r * 0.2, 4), wood, 0, r * 0.65, r * 1.65);
            for (const sx of [-1, 1]) K.add(TG.Cone(r * 0.05, r * 0.08, 3), au, sx * r * 0.09, r * 0.42, r * 1.9, Math.PI / 2);
            // she sits on it: dress, boots, arms
            K.add(TG.Cone(r * 0.75, r * 1.5, 18, 1, true), dress, 0, r * 1.35, 0);
            K.add(TG.Sphere(r * 0.42, 14, 10), dress, 0, r * 1.75, 0).scale.set(1, 0.9, 0.85);
            for (const sx of [-1, 1]) {
                K.add(TG.Capsule(r * 0.11, r * 0.45, 6, 8), K.mat(0xffc27a, { roughness: 0.8 }), sx * r * 0.36, r * 0.55, r * 0.3, 0.5);
                K.add(TG.Sphere(r * 0.16, 10, 8), boot, sx * r * 0.36, r * 0.22, r * 0.5).scale.set(0.8, 0.8, 1.6);
                K.add(TG.Capsule(r * 0.11, r * 0.65, 6, 8), dress, sx * r * 0.42, r * 1.5, r * 0.5, 1.0, 0, -sx * 0.25);
                K.add(TG.Sphere(r * 0.12, 10, 8), skin, sx * r * 0.28, r * 1.08, r * 0.9);
                K.add(TG.Sphere(r * 0.26, 12, 10), hair, sx * r * 0.42, r * 2.2, -r * 0.05).scale.set(0.7, 1.6, 0.8);
                K.add(TG.Sphere(r * 0.2, 10, 8), hair, sx * r * 0.5, r * 1.85, r * 0.02).scale.set(0.7, 1.3, 0.8);
            }
            const head = K.add(TG.Sphere(r * 0.46, 18, 14), skin, 0, r * 2.35, r * 0.08);
            for (const sx of [-1, 1]) {
                K.add(TG.Sphere(r * 0.13, 12, 10), white, sx * r * 0.18, r * 2.43, r * 0.45).scale.set(1, 1.15, 0.5);
                K.add(TG.Sphere(r * 0.07, 10, 8), eye, sx * r * 0.18, r * 2.42, r * 0.53);
                K.add(TG.Sphere(r * 0.09, 8, 6), K.mat(0xff9f7a, { roughness: 0.8 }), sx * r * 0.29, r * 2.25, r * 0.39).scale.set(1, 0.6, 0.4);
            }
            K.add(TG.Cone(r * 0.09, r * 0.36, 8), skin, 0, r * 2.32, r * 0.66, Math.PI / 2 + 0.25);
            K.add(TG.Torus(r * 0.13, r * 0.022, 6, 12, Math.PI), eye, 0, r * 2.18, r * 0.5, 0, 0, Math.PI);
            // the hat: a wide brim, a crooked point, a gold buckle and a red leaf
            K.add(TG.Cylinder(r * 0.82, r * 0.88, r * 0.07, 24), hat, 0, r * 2.7, r * 0.02, -0.08);
            K.add(TG.Cylinder(r * 0.3, r * 0.46, r * 0.55, 16), hat, 0, r * 2.98, 0); K.add(TG.Cone(r * 0.3, r * 0.75, 14), hat, 0, r * 3.55, -r * 0.1, -0.35);
            K.add(TG.Cylinder(r * 0.45, r * 0.47, r * 0.16, 18, 1, true), band, 0, r * 2.82, 0); K.add(TG.Torus(r * 0.1, r * 0.03, 6, 4), au, 0, r * 2.82, r * 0.47, 0, 0, Math.PI / 4);
            K.add(TG.Sphere(r * 0.16, 8, 6), leaf, r * 0.4, r * 2.95, r * 0.2, 0, 0, 0.6).scale.set(0.6, 1.3, 0.2);
            return head;
        },
        figure2D(c2, tint) {
            const dress = tint || '#6c3a8e', E = (x, y, a, b, rot, col) => { c2.fillStyle = col; c2.beginPath(); c2.ellipse(x, y, a, b, rot, 0, Math.PI * 2); c2.fill(); };
            const T = (pts, col) => { c2.fillStyle = col; c2.beginPath(); pts.forEach(([x, y], i) => i ? c2.lineTo(x, y) : c2.moveTo(x, y)); c2.closePath(); c2.fill(); };
            c2.strokeStyle = '#8a5a2b'; c2.lineWidth = 1.8; c2.beginPath(); c2.moveTo(-9, 11); c2.lineTo(16, 7); c2.stroke();
            T([[-9, 9.5], [-9, 12.5], [-17, 16], [-18, 9]], '#e0b84c'); E(15, 10, 2.4, 2.1, 0, '#ff7a00');
            T([[0, -2], [8, 11], [-7, 12]], dress); E(5.5, 13, 2.4, 1.2, 0.2, '#2a1a10'); c2.strokeStyle = dress; c2.lineWidth = 2.4; c2.beginPath(); c2.moveTo(2, 2); c2.lineTo(8, 7.6); c2.stroke(); E(8.4, 8, 1.2, 1.2, 0, '#a8d67a');
            E(-5, -3, 2.6, 5.4, 0.25, '#ff7a1a'); E(5, -3, 2.6, 5.4, -0.25, '#ff7a1a'); E(0, -5, 5.2, 5, 0, '#a8d67a');
            E(-1.9, -5.6, 1.3, 1.5, 0, '#fff'); E(1.9, -5.6, 1.3, 1.5, 0, '#fff'); E(-1.7, -5.4, 0.7, 0.8, 0, '#2a1638'); E(2.1, -5.4, 0.7, 0.8, 0, '#2a1638');
            T([[-0.7, -4.6], [0.7, -4.6], [2.6, -2.6]], '#8fc060'); c2.strokeStyle = '#2a1638'; c2.lineWidth = 0.6; c2.beginPath(); c2.arc(0, -3, 2, 0.4, Math.PI - 0.4); c2.stroke();
            E(0, -8.6, 9.5, 1.7, 0, '#3a1f52'); T([[-5, -9], [5, -9], [2.6, -14], [5.5, -19.5], [-2, -15]], '#3a1f52'); c2.fillStyle = '#e67e22'; c2.fillRect(-4.7, -10.8, 9.2, 1.6); c2.strokeStyle = '#ffd23a'; c2.lineWidth = 0.7; c2.strokeRect(-1.1, -11.1, 2.2, 2.2);
        },
        pal3D(g, K) {   // 🐿️ a squirrel holding an acorn, with a big curly tail
            const f = K.mat(0xb5713a, { roughness: 0.9 }), b = K.mat(0xffe6c7, { roughness: 0.9 }), e = K.mat(0x1c1010, { roughness: 0.2 }), n = K.mat(0x7a4a1e, { roughness: 0.6 });
            K.add(TG.Sphere(3, 14, 12), f, 0, 4, 0).scale.set(0.9, 1.2, 0.9); K.add(TG.Sphere(2.2, 12, 10), b, 0, 4, 1.1).scale.set(0.8, 1.1, 0.8);
            const head = K.add(TG.Sphere(2.4, 14, 12), f, 0, 8.6, 0.6);
            K.add(TG.Sphere(1.1, 10, 8), b, 0, 7.9, 2.4); K.add(TG.Sphere(0.4, 8, 6), e, 0, 8.4, 3.3);
            for (const sx of [-1, 1]) { K.add(TG.Sphere(0.5, 8, 6), e, sx * 1.1, 9.2, 2.5); K.add(TG.Cone(0.8, 2, 8), f, sx * 1.4, 11, 0.4, 0, 0, -sx * 0.2); K.add(TG.Capsule(0.5, 1.6, 4, 6), f, sx * 1.6, 5.2, 2, 1.2); }
            K.add(TG.Sphere(1.2, 10, 8), K.mat(0xd9964a, { roughness: 0.4 }), 0, 5.2, 3.4); K.add(TG.Sphere(1.3, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.45), n, 0, 5.5, 3.4);
            for (let i = 0; i < 7; i++) { const t = i / 6; K.add(TG.Sphere(1.2 + Math.sin(t * Math.PI) * 1.3, 10, 8), i % 2 ? f : K.mat(0xd08a4a, { roughness: 0.9 }), 0, 2 + t * 10, -2.6 - Math.sin(t * Math.PI * 1.1) * 3.2 + t * 1.2); }
            return head;
        },
        pal2D(c2) {
            const E = (x, y, a, b, rot, col) => { c2.fillStyle = col; c2.beginPath(); c2.ellipse(x, y, a, b, rot, 0, Math.PI * 2); c2.fill(); };
            E(8, 0, 4, 9, 0.25, '#d08a4a'); E(5.5, -8, 3.6, 3, 0, '#d08a4a'); E(-1, 5, 5.4, 7, 0, '#b5713a'); E(-2, 6, 3.4, 5, 0, '#ffe6c7');
            E(-5.4, -10.5, 1.4, 2.6, -0.2, '#b5713a'); E(0.6, -10.5, 1.4, 2.6, 0.2, '#b5713a'); E(-2.4, -5.5, 5, 4.6, 0, '#b5713a'); E(-4, -3.8, 2.4, 1.8, 0, '#ffe6c7');
            E(-4, -6.4, 0.9, 1.1, 0, '#1c1010'); E(-0.6, -6.4, 0.9, 1.1, 0, '#1c1010'); E(-4.4, -4.6, 0.8, 0.6, 0, '#1c1010'); E(-5, 4.6, 2.2, 2.6, 0, '#d9964a'); E(-5, 2.9, 2.5, 1.3, 0, '#7a4a1e');
        },
        pickup3D(g, K) {   // 🌰 an acorn
            const nut = K.mat(0xd9964a, { roughness: 0.35, emissive: 0x8a4a10, emissiveIntensity: 0.4 }), cap = K.mat(0x7a4a1e, { roughness: 0.8 });
            K.add(TG.Sphere(4, 14, 10), nut, 0, -1, 0).scale.set(1, 1.2, 1); K.add(TG.Cone(1, 2, 8), nut, 0, -6.4, 0, Math.PI);
            K.add(TG.Sphere(4.6, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.45), cap, 0, 0.6, 0); K.add(TG.Cylinder(0.6, 0.6, 2.6, 6), cap, 0, 6, 0);
        },
        token3D(g, K) {   // 🌽 a golden corn cob
            const au = K.mat(0xffc32b, { metalness: 0.85, roughness: 0.22, emissive: 0xaa6a00, emissiveIntensity: 0.4 }), l = K.mat(0x5fae3a, { roughness: 0.6 });
            K.add(TG.Capsule(2.7, 7, 6, 12), au, 0, 1.5, 0);
            for (let i = 0; i < 5; i++) for (let q = 0; q < 6; q++) { const a = q / 6 * Math.PI * 2 + i * 0.5; K.add(TG.Sphere(0.75, 6, 5), au, Math.cos(a) * 2.7, -1.5 + i * 1.8, Math.sin(a) * 2.7); }
            for (const sx of [-1, 1]) K.add(TG.Sphere(2.6, 8, 6), l, sx * 2.4, -2.4, 0, 0, 0, -sx * 0.35).scale.set(0.35, 1.7, 0.9);
        },
        door3D(g, K) {   // 🤠 a red barn front with white trim, string lights and hay bales
            const red = K.mat(0x9a2f1c, { roughness: 0.85 }), w = K.mat(0xfff3e0, { roughness: 0.8 }), hay = K.mat(0xd9b65c, { roughness: 1 }), bulb = K.mat(0xffe08a, { emissive: 0xffb300, emissiveIntensity: 1.3 });
            for (const sx of [-1, 1]) {
                K.add(TG.Box(26, 104, 8), red, sx * 45, 52, -4); K.add(TG.Box(4, 104, 2), w, sx * 58, 52, 1); K.add(TG.Box(4, 92, 2), w, sx * 30, 46, 1);
                K.add(TG.Box(82, 7, 14), w, sx * 32, 122, -2, 0, 0, -sx * 0.62);
                K.add(TG.Box(3, 46, 1.5), w, sx * 45, 30, 1, 0, 0, 0.5); K.add(TG.Box(3, 46, 1.5), w, sx * 45, 30, 1, 0, 0, -0.5);
                K.add(TG.Cylinder(12, 12, 22, 16), hay, sx * 74, 12, 10, Math.PI / 2); K.add(TG.Cylinder(9, 9, 18, 16), hay, sx * 70, 32, 8, Math.PI / 2);
            }
            K.add(TG.Box(64, 14, 8), red, 0, 98, -4); K.add(TG.Cone(62, 40, 4, 1), red, 0, 122, -6, 0, Math.PI / 4).scale.set(1, 1, 0.08);
            K.add(TG.Sphere(8, 14, 10), K.mat(0xff7a00, { roughness: 0.5, emissive: 0x7a2600, emissiveIntensity: 0.5 }), 0, 118, 4);
            for (let i = 0; i <= 8; i++) K.add(TG.Sphere(2.4, 8, 6), bulb, -56 + i * 14, 92 - Math.sin(i / 8 * Math.PI) * 9, 5);
        },
        props3D: {
            cornstalks(put, M) {   // 🌽 a stook of corn with a pumpkin at its foot
                const stalk = M('ah-stalk', { color: 0xb9a04a, roughness: 0.95 }), corn = M('ah-corn', { color: 0xffd23a, roughness: 0.6, emissive: 0x7a5200, emissiveIntensity: 0.25 }), pump = M('ah-pumpkin', { color: 0xe8741a, roughness: 0.6 });
                for (let i = 0; i < 9; i++) {
                    const a = i / 9 * Math.PI * 2, s = put(TG.Cylinder(0.6, 0.9, 40, 5), stalk, 20, Math.cos(a) * 4.5, Math.sin(a) * 4.5);
                    s.rotation.z = Math.cos(a) * 0.16; s.rotation.x = -Math.sin(a) * 0.16;
                    const l = put(TG.Sphere(6, 6, 5), stalk, 18 + (i % 3) * 7, Math.cos(a) * 7, Math.sin(a) * 7); l.scale.set(0.9, 0.14, 0.3); l.rotation.y = -a;
                    if (i % 2) put(TG.Capsule(1.4, 4, 4, 8), corn, 24 + (i % 3) * 5, Math.cos(a) * 5.4, Math.sin(a) * 5.4);
                }
                put(TG.Torus(4.6, 0.7, 6, 14), M('ah-rope', { color: 0x8a5a2b, roughness: 1 }), 24, 0, 0, Math.PI / 2);
                put(TG.Sphere(5.4, 14, 10), pump, 4.2, 12, 5).scale.set(1.1, 0.8, 1.1); put(TG.Cylinder(0.8, 1, 3, 6), stalk, 9, 12, 5);
            },
        },
    },
};
