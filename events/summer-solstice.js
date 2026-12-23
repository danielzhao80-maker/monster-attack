// ☀️ SUMMER SOLSTICE (20 June – 31 July) — everything about this event in Monster Attack! lives in this file.
// Loaded before the game (see index.html); the functions here run later and use the game's own helpers. The parts
// all three seasons share are in index.html under "THE THREE SEASONS".
(window.MA_EVENT_FILES = window.MA_EVENT_FILES || {}).summer = {
    id: 'summer', name: 'Summer Solstice', emoji: '☀️', side: '🏖️',
    on: (d) => (d.getMonth() === 5 && d.getDate() >= 20) || d.getMonth() === 6,          // 20 Jun – 31 Jul
    year: (d) => d.getFullYear(),
    nextTime: 'see you next June',
    cur: 'shells', curEmoji: '🐚', curColor: '#ffd9a0',
    keys: { wallet: 'monster_attack_shells', earned: 'monster_attack_ss_earned_', claimed: 'monster_attack_ss_claimed_', daily: 'monster_attack_ss_daily' },
    boss: 'Sunbeam the Dragon', prop: 'beachball',
    gift: { emoji: '🏐', label: 'Beach Ball door', glow: 0xfff0a0, frame: 0x1e9bd7, color: '#22b8f0', side: '🚪',
            treat: (n) => `🏖️ The Beach Ball door rolls open! 🍍 +1 Golden Pineapple · 🐚 +${n} shells`, trick: '' },
    daily: '🍦 Daily ice cream',
    cosmetics: {
        8:  [{ id: 'ss-beachbuddy',       name: '🏖️ Beach Buddy title' }],
        12: [{ id: 'bg-beach-day',        name: '🏝️ Beach Day background' }],
        15: [{ id: 'ss-crab',             name: '🦀 Beach Crab avatar' }],
        20: [{ id: 'ss-surfer',           name: '🏄 Surf Champ title' }],
        22: [{ id: 'gun-sun-ray',         name: '🔫 Sun Ray gun skin' }],
        28: [{ id: 'bg-ocean-sunset',     name: '🌅 Ocean Sunset background' }],
        32: [{ id: 'ss-dragon',           name: '🐲 Sunbeam Dragon avatar' }],
        38: [{ id: 'ss-dragonrider',      name: '🐲 Dragon Rider title' }],
        50: [{ id: 'ss-sunhero',          name: '🌞 Sun Hero avatar' },
             { id: 'bg-midsummer-night',  name: '🌙 Midsummer Night background' },
             { id: 'summerking',          name: '☀️ King of Summer title' }],
    },
    theme: { bg: 'radial-gradient(circle at 50% 0%,#ffb347,#0f7ba8 55%,#06304a)', title: '#ffe45e', glow: '#ff8c1a', text: '#f0fbff',
             soft: '#dff6ff', accent: '#ffe9a8', main: '#ffa41b', dark: '#d97706', edge: '#7a3d00' },
    title: '☀️ Summer Solstice 🏖️',
    how: `Monsters drop <b>🐚 shells</b>, power-ups, <b>🍍 Golden Pineapples</b> and (rarely) a <b>🦀 Crab</b> pet · walk to the <b>🏐 Beach Ball door</b> each wave
          (watch the minimap!) for a <b>🍍 Golden Pineapple</b> · beat <b>🐲 Sunbeam the Dragon</b> (boss waves, and sometimes he flies in): <b>🍖 +1,500 flesh</b>,
          <b>+20% flesh for 2 weeks</b>, 5 🍍 and rare loot · say <b>sunbeam</b> to <b>Nullp</b> for 🏖️ <b>Sunset Boardwalk</b> (🐚 ×2, once) ·
          <b>Summer codes</b> on the main menu, each once a day — <b>SUNSHINE</b> is one, and there are 5 more to find!`,
    codes: {
        SUNSHINE:   [15, '🌞 Sunshine! +15 shells (once a day, during Summer Solstice)'],
        SUNBEAM:    [10, '🐲 +10 shells from Sunbeam'],
        SPLASH:     [20, '💦 SPLASH! +20 shells'],
        ICECREAM:   [25, '🍦 Yum! +25 shells'],
        SANDCASTLE: [5,  '🏖️ +5 shells'],
        HEATWAVE:   [15, '🥵 +15 shells — phew, hot!'],
    },
    season: {
        key: 'ss', emoji: '☀️', secret: 'sunbeam',
        coins: 1500, pct: 20, days: 14,
        body: 'sunbeam', bossEmoji: '🐲', color: '#ffa41b', zone: { emoji: '🔥', color: '#ff7a1a' },
        door: 'Beach Ball', doorHint: '🏐 A Beach Ball door rolled in somewhere — find the blue dot on the minimap!',
        castle: 'Sand Castle', castleEmoji: '🏖️',
        token: { emoji: '🍍', name: 'Golden Pineapple', many: 'Golden Pineapples', color: '#ffd23a' },
        jr:  { special: 'sunny', name: 'Sunbeam Jr', emoji: '🐲', ability: '🔥 Fireballs (burn) · ☀️ Sun Flare', element: 'Fire', eff: 'burn', shot: '🔥', color: '#ff7a1a' },
        pal: { special: 'sscrab', name: 'Crab', emoji: '🦀', ability: '🦀 Bubble shots (slow)', element: 'Ice', eff: 'slow', shot: '🫧', color: '#7fdfff' },
        gun: { id: 'sunblaster', name: 'Sunbeam Blaster', emoji: '🌞', type: 'ranged', dmg: 40, fire: -1, color: '#ffd23a', exclusive: true, shape: 'blaster', accent: 'orb',
               buff: { crit: 8 }, bemoji: '☀️', bcolor: '#ffb300', bshape: 'laser', beffect: 'burn', dropOnly: "🐲 Sunbeam's drop (10%), or 60 🍍 in the Summer Solstice shop" },
        title: ['ma-sunkissed', '😎 the SUN-KISSED title'], skin: ['gun-dragonfire', '🔥 the DRAGONFIRE gun skin'],
        bossClass: { name: 'Sunbeam the Dragon', emoji: '🐲', accessory: '☀️', armorColor: '#ffa41b', rarity: 'legendary', rarityColor: '#f1c40f', color: '#ffb52e',
                     hp: 62, speed: 1.2, damage: 16, score: 130, isBossOnly: true, body: 'sunbeam', isRanged: true, enrage: true, phasing: true, season: 'summer',
                     desc: "Boss only! Summer Solstice — a golden dragon with a sun on his chest. He FLIES, spits fans of fireballs, and lines up a blazing SUNBEAM (step sideways off the line!). Under half health little suns rain down. Beat him: 1,500 flesh, +20% flesh for 2 weeks, 5 Golden Pineapples and rare loot" },
        road: { id: 'sunsetwalk', name: 'Sunset Boardwalk', emoji: '🏖️', bed: 'surf', fx: 'motes',
                monsters: [['Melting Cone','🍦','#ffe0f0'],['Hot Sand','🔥','#ffb347'],['Turtle Guard','🐢','#5fae5a'],['Seagull','🕊️','#f5f9ff']],
                styleId: 'sshouse', styleName: 'Beach Hut', style: { cap: '#fff3d6', bulbs: [0xffd23a, 0xff7a1a, 0x22b8f0] },
                floorArt: 'sand', floor: '#e3c88a', sky: { top: 0x2a5fa8, bot: 0xff9f5a }, props: ['beachball', 'palm', 'crate'],
                entry: { ground: '#e3c88a', groundAlt: '#efd79c', fog: '#ffd0a0', fogDensity: 0.0009,
                         bldgColors: ['#22b8f0','#ff7a59','#ffd23a','#7fe0c0','#fff3d6'], shade: 'rgba(80,30,0,0.08)',
                         trapTypes: [ { type: 'quicksand', emoji: '🏜️', color: '#d9b36a', dmg: 3, effect: 'slow', duration: 150, label: 'SOFT SAND!', art: 'pit' },
                                      { type: 'jellyfish', emoji: '🪼', color: '#9fdcff', dmg: 6, effect: 'stun', duration: 90, label: 'JELLYFISH ZAP!', art: 'electric' } ] } },

        // ---- 🐲 Sunbeam's powers ----
        tick(m, p, dist) {
            const mad = m.hp < m.maxHp * 0.5;
            m.fly = Math.min(70, (m.fly || 0) + 1.5) + Math.sin(Date.now() / 320 + m.x * 0.01) * 0.4;
            if (m.beam) {   // ☀️ the line is locked: 1 second to get off it, then it burns
                const B = m.beam; B.t++; B.x = m.x; B.y = m.y;
                if (B.t === B.T) {
                    addShake(12); SFX.ability && SFX.ability();
                    for (const pl of _playersScratch()) {
                        if (!pl || pl.hp <= 0 || pl.invincible > 0) continue;
                        const dx = pl.x - m.x, dy = pl.y - m.y, along = dx * Math.cos(B.a) + dy * Math.sin(B.a), off = Math.abs(-dx * Math.sin(B.a) + dy * Math.cos(B.a));
                        if (along > -20 && along < B.L && off < 26 + pl.r * 0.5) playerHit(Math.max(1, Math.round(m.damage * 0.9)), pl, "☀️ Sunbeam's SUNBEAM");
                    }
                }
                if (B.t > B.T + 16) m.beam = null;
                return true;   // he holds still while he aims
            }
            m.beamCd = (m.beamCd === undefined ? 210 : m.beamCd) - 1;
            if (m.beamCd <= 0 && dist < 560 && !p.invisible) {
                m.beamCd = mad ? 230 : 320;
                m.beam = { a: Math.atan2(p.y - m.y, p.x - m.x), t: 0, T: mad ? 48 : 60, L: 700, x: m.x, y: m.y };
                showStatus('☀️ SUNBEAM! Step sideways off the line!', '#ffd23a');
                return true;
            }
            m.fireCd = (m.fireCd === undefined ? 80 : m.fireCd) - 1;
            if (m.fireCd <= 0 && dist < 470 && !p.invisible) {
                m.fireCd = mad ? 75 : 105;
                const base = Math.atan2(p.y - m.y, p.x - m.x), n = mad ? 5 : 3, spd = 5, z0 = m.fly + BULLET_EYE, fr = Math.max(12, dist / spd);
                for (let k = 0; k < n; k++) {
                    const a = base + (k - (n - 1) / 2) * 0.24;
                    bullets.push({ x: m.x, y: m.y, z: z0, vz: -(z0 - BULLET_EYE) / fr, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, life: 120, damage: Math.max(1, Math.round(m.damage * 0.5)),
                                   owner: 'monster', from: m.name, color: '#ff7a1a', bemoji: '🔥', overAll: true });
                }
            }
            if (mad) {
                m.sunCd = (m.sunCd === undefined ? 40 : m.sunCd) - 1;
                if (m.sunCd <= 0 && dist < 700) {
                    m.sunCd = 200;
                    for (let k = 0; k < 6; k++) { const a = Math.random() * Math.PI * 2, d = k ? 50 + Math.random() * 150 : 0; seasonZone(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, { r: 56, t: 64 + k * 7, dmg: Math.round(m.damage * 0.5), emoji: '☀️', color: '#ffb300', from: '☀️ a falling sun' }); }
                    showStatus('🌞 Little suns are falling — keep moving!', '#ffb300');
                }
            }
            return false;
        },
        petSuper(rt, pet, p, dmg) {   // ☀️ Sun Flare: everything near him burns
            const R = 260; if (!monsters.some(m => m.hp > 0 && Math.hypot(m.x - rt.x, m.y - rt.y) < R)) return false;
            spawnGameEffect('ring', rt.x, rt.y, '#ffd23a', { maxR: R, maxT: 28 }); spawnGameEffect('ring', rt.x, rt.y, '#ff7a1a', { maxR: R * 0.7, maxT: 22 });
            showStatus('☀️ Sunbeam Jr: SUN FLARE!', '#ffd23a');
            _asLocalDamage(true, () => { for (let k = monsters.length - 1; k >= 0; k--) { const m = monsters[k]; if (m && m.hp > 0 && Math.hypot(m.x - rt.x, m.y - rt.y) < R) { fireTiles.push({ x: m.x, y: m.y, life: 110, fromPlayer: true }); hitMonster(m, k, dmg * 2); } } });
            return true;
        },
        figure3D(g, r, jr, K) {
            const gold = K.mat(0xffb52e, { roughness: 0.45, metalness: 0.25, emissive: 0x8a4a00, emissiveIntensity: 0.25 }), belly = K.mat(0xfff0b8, { roughness: 0.7 }),
                  wing = K.mat(0xff7a1a, { roughness: 0.6, side: THREE.DoubleSide, emissive: 0x7a2600, emissiveIntensity: 0.3 }), bone = K.mat(0xffd98a, { roughness: 0.5 }),
                  eye = K.mat(0x2a1205, { roughness: 0.2 }), white = K.mat(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.35 }), sun = K.mat(0xffe45e, { emissive: 0xffc400, emissiveIntensity: 1.1 }), horn = K.mat(0xfffaf0, { roughness: 0.4 });
            K.add(TG.Sphere(r * 0.72, 20, 16), gold, 0, r * 1.35, 0).scale.set(1, 1.15, 1.15);
            K.add(TG.Sphere(r * 0.6, 18, 14), belly, 0, r * 1.3, r * 0.32).scale.set(0.85, 1.15, 0.9);
            // the sun on his chest, with rays
            K.add(TG.Sphere(r * 0.24, 16, 12), sun, 0, r * 1.5, r * 0.84).scale.set(1, 1, 0.4);
            for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; K.add(TG.Cone(r * 0.06, r * 0.2, 5), sun, Math.cos(a) * r * 0.36, r * 1.5 + Math.sin(a) * r * 0.36, r * 0.84, 0, 0, a - Math.PI / 2); }
            for (const sx of [-1, 1]) {   // legs, claws, little arms
                K.add(TG.Sphere(r * 0.34, 14, 10), gold, sx * r * 0.5, r * 0.72, r * 0.05).scale.set(0.8, 1.2, 1.1);
                K.add(TG.Sphere(r * 0.24, 12, 8), gold, sx * r * 0.52, r * 0.24, r * 0.25).scale.set(0.9, 0.6, 1.5);
                for (const c of [-1, 0, 1]) K.add(TG.Cone(r * 0.05, r * 0.16, 6), horn, sx * r * 0.52 + c * r * 0.12, r * 0.2, r * 0.62, Math.PI / 2);
                K.add(TG.Capsule(r * 0.1, r * 0.35, 6, 8), gold, sx * r * 0.55, r * 1.45, r * 0.55, 1.2, 0, -sx * 0.4);
            }
            // tail: a chain of shrinking balls that curls up, with a flame on the end
            for (let i = 0; i < 8; i++) K.add(TG.Sphere(r * (0.36 - i * 0.036), 12, 8), i % 2 ? gold : wing, Math.sin(i * 0.5) * r * 0.2, r * (0.95 - Math.sin(i / 7 * Math.PI) * 0.35 + i * 0.05), -r * (0.7 + i * 0.27));
            K.add(TG.Cone(r * 0.2, r * 0.55, 8), sun, r * 0.03, r * 1.55, -r * 2.75);
            for (let i = 0; i < 5; i++) K.add(TG.Cone(r * 0.1, r * 0.28, 5), wing, 0, r * (2.05 - i * 0.12), -r * (0.35 + i * 0.16), -0.5);   // spikes down his back
            K.add(TG.Capsule(r * 0.26, r * 0.4, 8, 12), gold, 0, r * 2.15, r * 0.3, 0.35);
            const head = K.add(TG.Sphere(r * 0.5, 18, 14), gold, 0, r * 2.72, r * 0.5);
            K.add(TG.Sphere(r * 0.34, 16, 12), belly, 0, r * 2.58, r * 0.92).scale.set(1, 0.7, 1.15);
            for (const sx of [-1, 1]) {
                K.add(TG.Sphere(r * 0.15, 12, 10), white, sx * r * 0.24, r * 2.88, r * 0.86);
                K.add(TG.Sphere(r * 0.085, 10, 8), eye, sx * r * 0.25, r * 2.88, r * 0.98);
                K.add(TG.Sphere(r * 0.04, 8, 6), eye, sx * r * 0.1, r * 2.68, r * 1.28);
                K.add(TG.Cone(r * 0.1, r * 0.55, 8), horn, sx * r * 0.26, r * 3.22, r * 0.28, -0.4, 0, -sx * 0.3);
                K.add(TG.Cone(r * 0.12, r * 0.4, 6), wing, sx * r * 0.52, r * 2.75, r * 0.35, 0, 0, -sx * 1.3);
                K.add(TG.Cone(r * 0.04, r * 0.12, 5), horn, sx * r * 0.14, r * 2.4, r * 1.2, Math.PI);
            }
            const wings = [];
            for (const sx of [-1, 1]) {   // big bat wings: three bones with skin between (they flap)
                const w = new THREE.Group(); w.position.set(sx * r * 0.45, r * 1.85, -r * 0.3); w.rotation.y = sx * 0.45; w.userData.side = sx; g.add(w);
                for (let f = 0; f < 3; f++) {
                    const a = 0.75 - f * 0.42, L = r * (1.9 - f * 0.3);
                    K.add(TG.Cylinder(r * 0.04, r * 0.07, L, 6), bone, sx * Math.cos(a) * L / 2, Math.sin(a) * L / 2, 0, 0, 0, sx * (a - Math.PI / 2), w);
                    K.add(TG.Sphere(r * 0.5, 12, 8), wing, sx * Math.cos(a - 0.2) * L * 0.55, Math.sin(a - 0.2) * L * 0.55, 0, 0, 0, sx * (a - 0.2), w).scale.set(L / r * 0.95, 0.5, 0.05);
                }
                wings.push(w);
            }
            g.userData.wings = wings;
            return head;
        },
        figure2D(c2, tint) {
            const gold = tint || '#ffb52e', E = (x, y, a, b, rot, col) => { c2.fillStyle = col; c2.beginPath(); c2.ellipse(x, y, a, b, rot, 0, Math.PI * 2); c2.fill(); };
            const T = (pts, col) => { c2.fillStyle = col; c2.beginPath(); pts.forEach(([x, y], i) => i ? c2.lineTo(x, y) : c2.moveTo(x, y)); c2.closePath(); c2.fill(); };
            for (const s of [-1, 1]) { T([[s * 4, 0], [s * 17, -11], [s * 15.5, -3], [s * 17.5, 2], [s * 12, 2.5], [s * 11, 7], [s * 5, 6]], '#ff7a1a'); c2.strokeStyle = '#ffd98a'; c2.lineWidth = 0.8; c2.beginPath(); c2.moveTo(s * 4, 0); c2.lineTo(s * 17, -11); c2.moveTo(s * 4, 1); c2.lineTo(s * 17.5, 2); c2.stroke(); }
            E(9, 11, 5, 2, -0.6, gold); T([[12, 6], [15, 9], [16, 3]], '#ffe45e');
            E(0, 5, 6.8, 8, 0, gold); E(0, 6, 4.4, 6.2, 0, '#fff0b8'); E(-3.8, 13, 2.8, 1.8, 0, gold); E(3.8, 13, 2.8, 1.8, 0, gold);
            E(0, 5, 2.5, 2.5, 0, '#ffe45e'); c2.strokeStyle = '#ffc400'; c2.lineWidth = 0.8; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; c2.beginPath(); c2.moveTo(Math.cos(a) * 3, 5 + Math.sin(a) * 3); c2.lineTo(Math.cos(a) * 4.4, 5 + Math.sin(a) * 4.4); c2.stroke(); }
            T([[-4, -10], [-6.5, -17], [-1.6, -11.5]], '#fffaf0'); T([[4, -10], [6.5, -17], [1.6, -11.5]], '#fffaf0');
            E(0, -7, 6.2, 5.6, 0, gold); E(0, -4.2, 4, 2.8, 0, '#fff0b8');
            E(-2.6, -8.2, 1.6, 1.8, 0, '#fff'); E(2.6, -8.2, 1.6, 1.8, 0, '#fff'); E(-2.4, -8, 0.8, 1, 0, '#2a1205'); E(2.4, -8, 0.8, 1, 0, '#2a1205');
            E(-1.2, -4.8, 0.45, 0.45, 0, '#8a4a00'); E(1.2, -4.8, 0.45, 0.45, 0, '#8a4a00');
        },
        pal3D(g, K) {   // 🦀 a little red crab with snappy claws
            const red = K.mat(0xff5a3c, { roughness: 0.5 }), dk = K.mat(0xc9341c, { roughness: 0.6 }), w = K.mat(0xffffff, { roughness: 0.3 }), e = K.mat(0x1c1010, { roughness: 0.2 });
            const head = K.add(TG.Sphere(4, 16, 12), red, 0, 4.6, 0); head.scale.set(1.25, 0.75, 0.95);
            for (const sx of [-1, 1]) {
                for (let k = 0; k < 3; k++) K.add(TG.Capsule(0.45, 2.6, 4, 6), dk, sx * (4.6 + k * 0.2), 2.2, -1.8 + k * 1.8, 0, 0, sx * 0.9);
                K.add(TG.Capsule(0.6, 2.4, 4, 6), dk, sx * 5, 5.4, 2.4, 0.6, 0, -sx * 0.7);
                K.add(TG.Sphere(1.7, 12, 8), red, sx * 6.2, 7.4, 3.2).scale.set(0.8, 1.2, 0.7); K.add(TG.Cone(0.7, 2, 6), red, sx * 5.3, 9, 3.2, 0, 0, -sx * 0.3); K.add(TG.Cone(0.7, 2, 6), red, sx * 7, 9, 3.2, 0, 0, sx * 0.1);
                K.add(TG.Cylinder(0.3, 0.3, 2.2, 6), dk, sx * 1.4, 8, 2); K.add(TG.Sphere(0.95, 10, 8), w, sx * 1.4, 9.4, 2.1); K.add(TG.Sphere(0.5, 8, 6), e, sx * 1.4, 9.4, 2.8);
            }
            return head;
        },
        pal2D(c2) {
            const E = (x, y, a, b, col) => { c2.fillStyle = col; c2.beginPath(); c2.ellipse(x, y, a, b, 0, 0, Math.PI * 2); c2.fill(); };
            c2.strokeStyle = '#c9341c'; c2.lineWidth = 1.5; for (const s of [-1, 1]) { for (let k = 0; k < 3; k++) { c2.beginPath(); c2.moveTo(s * 6, 4 + k * 1.5); c2.lineTo(s * 11, 6 + k * 2.6); c2.stroke(); } c2.beginPath(); c2.moveTo(s * 7, 1); c2.lineTo(s * 10.5, -4); c2.stroke(); c2.beginPath(); c2.moveTo(s * 2.4, -2); c2.lineTo(s * 2.4, -6); c2.stroke(); }
            E(0, 3, 9, 6, '#ff5a3c');
            for (const s of [-1, 1]) { E(s * 11, -6.5, 3, 3.6, '#ff5a3c'); c2.fillStyle = '#1b2e26'; c2.beginPath(); c2.moveTo(s * 11, -6); c2.lineTo(s * 9.6, -11); c2.lineTo(s * 12.4, -11); c2.closePath(); c2.fill(); E(s * 2.4, -7, 1.9, 1.9, '#fff'); E(s * 2.4, -7, 0.9, 0.9, '#1c1010'); }
            c2.strokeStyle = '#7a1a0c'; c2.lineWidth = 0.9; c2.beginPath(); c2.arc(0, 3, 3, 0.2, Math.PI - 0.2); c2.stroke();
        },
        pickup3D(g, K) {   // 🐚 a scallop shell: a fan of ridges
            const a = K.mat(0xffd9b0, { roughness: 0.35, emissive: 0xff9f5a, emissiveIntensity: 0.3 }), b = K.mat(0xffa98a, { roughness: 0.35, emissive: 0xff7a59, emissiveIntensity: 0.3 });
            for (let i = 0; i < 7; i++) { const t = (i - 3) * 0.34; K.add(TG.Capsule(1.2, 7, 4, 8), i % 2 ? a : b, Math.sin(t) * 4.2, Math.cos(t) * 4.2 - 2, 0, 0, 0, -t); }
            K.add(TG.Box(5, 2, 2), b, 0, -4, 0);
        },
        token3D(g, K) {   // 🍍 a golden pineapple
            const au = K.mat(0xffc32b, { metalness: 0.85, roughness: 0.22, emissive: 0xaa6a00, emissiveIntensity: 0.4 }), l = K.mat(0x3fae49, { roughness: 0.5, side: THREE.DoubleSide });
            K.add(TG.Sphere(4, 10, 8), au, 0, -1, 0).scale.set(1, 1.35, 1);
            for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; K.add(TG.Cone(0.9, 5, 5), l, Math.cos(a) * 1.2, 6.4, Math.sin(a) * 1.2, Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45); }
            K.add(TG.Cone(0.9, 6, 5), l, 0, 7.6, 0);
        },
        door3D(g, K) {   // 🏐 a beach ball as tall as a house with a doorway in it
            const cols = [0xff4d4d, 0xffffff, 0x22b8f0, 0xffffff, 0xffd23a, 0xffffff];
            cols.forEach((c, i) => K.add(TG.Sphere(56, 8, 24, i / 6 * Math.PI * 2, Math.PI / 3), K.mat(c, { roughness: 0.35 }), 0, 56, -48));
            K.add(TG.Sphere(8, 14, 10), K.mat(0xffffff, { roughness: 0.4 }), 0, 111, -48).scale.set(1, 0.4, 1);
            const sand = K.mat(0xf3dc9b, { roughness: 1 });
            K.add(TG.Torus(44, 7, 8, 24, Math.PI), K.mat(0x1e9bd7, { roughness: 0.4 }), 0, 48, 2);
            for (const sx of [-1, 1]) K.add(TG.Sphere(16, 12, 8), sand, sx * 46, 2, 6).scale.set(1.3, 0.6, 1);
        },
        props3D: {
            beachball(put, M) {   // 🏖️ a striped ball beside a little parasol, on a patch of sand
                const cols = [0xff4d4d, 0xffffff, 0x22b8f0, 0xffffff, 0xffd23a, 0xffffff];
                const sand = put(TG.Cylinder(16, 18, 1.6, 18), M('ss-sand', { color: 0xf3dc9b, roughness: 1 }), 0.8); sand.receiveShadow = true;
                cols.forEach((c, i) => put(TG.Sphere(6, 6, 14, i / 6 * Math.PI * 2, Math.PI / 3), M('ss-ball' + c, { color: c, roughness: 0.35 }), 7.4, 7, 6));
                const pole = put(TG.Cylinder(0.6, 0.6, 34, 6), M('ss-pole', { color: 0xffffff, roughness: 0.5 }), 18, -5, -3); pole.rotation.z = 0.08;
                for (let i = 0; i < 8; i++) put(TG.Sphere(17, 5, 8, i / 8 * Math.PI * 2, Math.PI / 4, 0, Math.PI * 0.38), M('ss-shade' + i % 2, { color: i % 2 ? 0xffffff : 0xff7a59, roughness: 0.6, side: THREE.DoubleSide }), 23, -6, -3);
            },
        },
    },
};
