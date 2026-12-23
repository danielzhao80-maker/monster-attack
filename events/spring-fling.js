// 🌸 SPRING FLING (20 March – 30 April) — everything about this event in Monster Attack! lives in this file.
// Loaded before the game (see index.html); the functions here run later and use the game's own helpers
// (player, bullets, seasonZone, playerHit, showStatus…). The parts all three seasons share are in index.html
// under "THE THREE SEASONS".
(window.MA_EVENT_FILES = window.MA_EVENT_FILES || {}).spring = {
    id: 'spring', name: 'Spring Fling', emoji: '🌸', side: '🐇',
    on: (d) => (d.getMonth() === 2 && d.getDate() >= 20) || d.getMonth() === 3,          // 20 Mar – 30 Apr
    year: (d) => d.getFullYear(),
    nextTime: 'see you next March',
    cur: 'petals', curEmoji: '🌸', curColor: '#ff9ecb',
    keys: { wallet: 'monster_attack_petals', earned: 'monster_attack_sf_earned_', claimed: 'monster_attack_sf_claimed_', daily: 'monster_attack_sf_daily' },
    boss: 'Blossom the Bunny', prop: 'tulips',
    gift: { emoji: '🌷', label: 'Garden Gate', glow: 0x9be36b, frame: 0xffffff, color: '#7bd66b', side: '🚪',
            treat: (n) => `🌷 The Garden Gate opens! 🥕 +1 Golden Carrot · 🌸 +${n} petals`, trick: '' },
    daily: '🌼 Daily bouquet',
    cosmetics: {
        8:  [{ id: 'sf-sprout',         name: '🌱 Little Sprout title' }],
        12: [{ id: 'bg-cherry-morning', name: '🌸 Cherry Morning background' }],
        15: [{ id: 'sf-chick',          name: '🐣 Little Chick avatar' }],
        20: [{ id: 'sf-egghunter',      name: '🥚 Egg Hunter title' }],
        22: [{ id: 'gun-petal-storm',   name: '🔫 Petal Storm gun skin' }],
        28: [{ id: 'bg-tulip-field',    name: '🌷 Tulip Field background' }],
        32: [{ id: 'sf-bunny',          name: '🐰 Blossom Bunny avatar' }],
        38: [{ id: 'sf-busybee',        name: '🐝 Busy Bee title' }],
        50: [{ id: 'sf-bloomhero',      name: '🌷 Bloom Hero avatar' },
             { id: 'bg-spring-dream',   name: '🦋 Spring Dream background' },
             { id: 'springking',        name: '🌸 King of Spring title' }],
    },
    theme: { bg: 'radial-gradient(circle at 50% 0%,#5fae5a,#1f5a3a 60%,#0c2a1a)', title: '#ffb3d9', glow: '#ff5fa2', text: '#f3fff0',
             soft: '#e6ffdf', accent: '#ffd1e8', main: '#ff7eb6', dark: '#c2417f', edge: '#7a1f4a' },
    title: '🌸 Spring Fling 🐇',
    how: `Monsters drop <b>🌸 petals</b>, power-ups, <b>🥕 Golden Carrots</b> and (rarely) a <b>🐣 Chick</b> pet · walk to the <b>🌷 Garden Gate</b> each wave
          (watch the minimap!) for a <b>🥕 Golden Carrot</b> · beat <b>🐰 Blossom the Bunny</b> (boss waves, and sometimes she hops in): <b>🍖 +1,000 flesh</b>,
          <b>+10% flesh for a week</b>, 5 🥕 and rare loot · say <b>blossom</b> to <b>Nullp</b> for 🌷 <b>Tulip Trail</b> (🌸 ×2, once) ·
          <b>Spring codes</b> on the main menu, each once a day — <b>HOPHOP</b> is one, and there are 5 more to find!`,
    codes: {
        HOPHOP:     [15, '🐇 Hop hop! +15 petals (once a day, during Spring Fling)'],
        BLOSSOM:    [10, '🌸 +10 petals from Blossom'],
        EGGHUNT:    [20, '🥚 You found them all! +20 petals'],
        TULIPS:     [25, '🌷 A whole field! +25 petals'],
        BUNNY:      [5,  '🐰 +5 petals'],
        SPRINGTIME: [15, '🦋 +15 petals — spring is here!'],
    },
    season: {
        key: 'sf', emoji: '🌸', secret: 'blossom',
        coins: 1000, pct: 10, days: 7,                                   // the prize for beating the boss
        body: 'blossom', bossEmoji: '🐰', color: '#ff9ecb', zone: { emoji: '🥚', color: '#ffb3d9' },
        door: 'Garden Gate', doorHint: '🌷 A Garden Gate opened somewhere — find the green dot on the minimap!',
        castle: 'Flower Castle', castleEmoji: '🌷',
        token: { emoji: '🥕', name: 'Golden Carrot', many: 'Golden Carrots', color: '#ffb52e' },
        jr:  { special: 'blossomjr', name: 'Blossom Jr', emoji: '🐰', ability: '🥕 Carrot throw (stuns) · 🥚 Egg Shower · 🌸 heals you', element: 'Holy', eff: 'stun', shot: '🥕', color: '#ff8c1a' },
        pal: { special: 'sfchick', name: 'Chick', emoji: '🐣', ability: '🐣 Peck shots', element: 'Lightning', eff: 'stun', shot: '🌼', color: '#ffe066' },
        gun: { id: 'carrotcannon', name: 'Carrot Cannon', emoji: '🥕', type: 'ranged', dmg: 42, fire: 0, color: '#ff8c1a', exclusive: true, shape: 'launcher', accent: 'star',
               buff: { crit: 8 }, bemoji: '🥕', bcolor: '#ff8c1a', bshape: 'rocket', beffect: 'explode', dropOnly: "🐰 Blossom's drop (10%), or 60 🥕 in the Spring Fling shop" },
        title: ['ma-bunnyhopper', '🐇 the BUNNY HOPPER title'], skin: ['gun-carrot', '🥕 the CARROT gun skin'],
        bossClass: { name: 'Blossom the Bunny', emoji: '🐰', accessory: '🌸', armorColor: '#ff9ecb', rarity: 'legendary', rarityColor: '#f1c40f', color: '#ffc2de',
                     hp: 60, speed: 1.35, damage: 15, score: 120, isBossOnly: true, body: 'blossom', enrage: true, phasing: true, season: 'spring',
                     desc: "Boss only! Spring Fling — a giant bunny with a flower crown. She HOPS onto you (jump, or step out of the ring), throws exploding Easter eggs, and under half health hops three times in a row. Beat her: 1,000 flesh, +10% flesh for a week, 5 Golden Carrots and rare loot" },
        road: { id: 'tuliptrail', name: 'Tulip Trail', emoji: '🌷', bed: 'jungle', fx: 'petals',
                monsters: [['Mud Puddle','💧','#8fd3ff'],['Angry Bee','🐝','#ffd23a'],['Garden Snail','🐌','#b98a5a'],['Moth Queen','🦋','#c9a7ff']],
                styleId: 'sfhouse', styleName: 'Cottage', style: { cap: '#8bd17c', bulbs: [0xff7eb6, 0xfff3a0, 0xffffff] },
                floorArt: 'grass', floor: '#6fb558', sky: { top: 0x7cc8ff, bot: 0xffe1f0 }, props: ['tulips', 'tree', 'lantern'],
                entry: { ground: '#6fb558', groundAlt: '#7fc466', fog: '#dff5e6', fogDensity: 0.0009,
                         bldgColors: ['#fff3d6','#ffd6ea','#d9f2d0','#cfe8ff','#ffe9b8'], shade: 'rgba(20,60,10,0.06)',
                         trapTypes: [ { type: 'mudpuddle', emoji: '💧', color: '#8d6e4a', dmg: 3, effect: 'slow', duration: 150, label: 'MUD PUDDLE!', art: 'pit' },
                                      { type: 'beehive', emoji: '🐝', color: '#ffd23a', dmg: 6, effect: 'stun', duration: 90, label: 'BEES!', art: 'electric' } ] } },

        // ---- 🐰 Blossom's powers. Returns true while she is in the air (no normal walking then). ----
        tick(m, p, dist) {
            const mad = m.hp < m.maxHp * 0.5;
            if (m.hop) {
                const H = m.hop, k = Math.min(1, ++H.t / H.T);
                m.x = H.sx + (H.tx - H.sx) * k; m.y = H.sy + (H.ty - H.sy) * k;
                m.fly = Math.sin(k * Math.PI) * 130;
                if (k < 1) return true;
                m.fly = 0; m.hop = null; addShake(12);
                seasonBlast(m.x, m.y, 105, Math.round(m.damage * 0.8), '🐰 Blossom\'s BIG HOP', '#ff9ecb', { jumpable: true });
                if (H.left > 0) this.hop(m, p, H.left - 1);
                return !!m.hop;
            }
            m.hopCd = (m.hopCd === undefined ? 150 : m.hopCd) - 1;
            if (m.hopCd <= 0 && dist < 700 && !p.invisible) { m.hopCd = mad ? 240 : 290; showStatus(mad ? '🐰 TRIPLE HOP! Get out of the rings!' : '🐰 Blossom HOPS — get out of the ring!', '#ff9ecb'); this.hop(m, p, mad ? 2 : 0); return true; }
            m.eggCd = (m.eggCd === undefined ? 90 : m.eggCd) - 1;
            if (m.eggCd <= 0 && dist < 620 && !p.invisible) {
                m.eggCd = mad ? 170 : 230;
                for (let k = 0, n = mad ? 7 : 4; k < n; k++) {
                    const a = Math.random() * Math.PI * 2, d = k ? 50 + Math.random() * 130 : 0;   // one right where you stand
                    seasonZone(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, { r: 58, t: 62 + k * 6, dmg: Math.round(m.damage * 0.55), emoji: '🥚', color: ['#ffb3d9', '#9fe3ff', '#fff3a0'][k % 3], from: "🥚 Blossom's Easter egg" });
                }
            }
            return false;
        },
        hop(m, p, left) {
            m.hop = { t: 0, T: left > 0 || m.hp < m.maxHp * 0.5 ? 40 : 52, sx: m.x, sy: m.y, tx: p.x, ty: p.y, left };
            spawnGameEffect('ring', p.x, p.y, '#ff5fa2', { maxR: 105, maxT: m.hop.T });
        },
        // ---- 🐰 Blossom Jr's big move: eggs fall on the monsters, and you heal a little ----
        petSuper(rt, pet, p, dmg) {
            const near = monsters.filter(m => m.hp > 0 && Math.hypot(m.x - rt.x, m.y - rt.y) < 520).slice(0, 6);
            if (!near.length) return false;
            near.forEach((m, k) => seasonZone(m.x, m.y, { r: 70, t: 26 + k * 5, dmg: dmg * 2, emoji: '🥚', color: '#ffb3d9', mine: true, stun: 60 }));
            p.hp = Math.min(p.maxHp, p.hp + Math.max(3, Math.round(p.maxHp * 0.05)));
            showStatus('🥚 Blossom Jr: EGG SHOWER! (and 🌸 you feel better)', '#ff9ecb');
            return true;
        },
        // ---- looks. figure3D is used by the boss, a summoned Blossom and the pet; figure2D by the flat views. ----
        figure3D(g, r, jr, K) {
            const fur = K.mat(0xfff4f8, { roughness: 0.9 }), pink = K.mat(0xffa3c7, { roughness: 0.8 }), nose = K.mat(0xff5f95, { roughness: 0.4 }),
                  eye = K.mat(0x3a1a2e, { roughness: 0.2 }), shine = K.mat(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.6 }),
                  carrot = K.mat(0xff8c1a, { roughness: 0.5, emissive: 0x7a3000, emissiveIntensity: 0.25 }), leaf = K.mat(0x3fae49, { roughness: 0.6 }),
                  bow = K.mat(jr ? 0x7bd66b : 0xb79cff, { roughness: 0.5 });
            for (const sx of [-1, 1]) {   // big feet and arms
                K.add(TG.Sphere(r * 0.3, 14, 10), fur, sx * r * 0.42, r * 0.18, r * 0.22).scale.set(0.8, 0.55, 1.7);
                K.add(TG.Sphere(r * 0.12, 10, 8), pink, sx * r * 0.42, r * 0.2, r * 0.7).scale.set(1, 0.9, 0.5);
                K.add(TG.Sphere(r * 0.42, 14, 10), fur, sx * r * 0.45, r * 0.62, 0).scale.set(0.8, 1.05, 1.1);
            }
            K.add(TG.Sphere(r * 0.8, 20, 16), fur, 0, r * 1.05, 0).scale.set(1, 1.15, 0.92);
            K.add(TG.Sphere(r * 0.6, 18, 14), pink, 0, r * 0.98, r * 0.3).scale.set(0.9, 1.15, 0.75);
            K.add(TG.Sphere(r * 0.28, 12, 10), fur, 0, r * 0.65, -r * 0.8);   // her tail
            K.add(TG.Capsule(r * 0.15, r * 0.45, 6, 10), fur, -r * 0.68, r * 1.3, r * 0.42, 1.1, 0, -0.3);
            K.add(TG.Capsule(r * 0.15, r * 0.45, 6, 10), fur, r * 0.68, r * 1.35, r * 0.42, 1.2, 0, 0.3);
            // a giant carrot over her shoulder
            const c = new THREE.Group(); c.position.set(r * 0.8, r * 1.65, r * 0.75); c.rotation.set(0.5, 0, -0.5); g.add(c);
            K.add(TG.Cone(r * 0.26, r * 1.5, 14), carrot, 0, 0, 0, Math.PI, 0, 0, c);
            for (let i = -1; i <= 1; i++) K.add(TG.Cone(r * 0.09, r * 0.55, 6), leaf, i * r * 0.1, r * 0.98, 0, 0, 0, -i * 0.4, c);
            // bow tie, head, cheeks, sparkly eyes, nose and two front teeth
            for (const sx of [-1, 1]) K.add(TG.Cone(r * 0.18, r * 0.34, 10), bow, sx * r * 0.18, r * 1.85, r * 0.62, 0, 0, sx * Math.PI / 2);
            const head = K.add(TG.Sphere(r * 0.66, 20, 16), fur, 0, r * 2.35, r * 0.08);
            for (const sx of [-1, 1]) {
                K.add(TG.Sphere(r * 0.13, 12, 10), eye, sx * r * 0.25, r * 2.45, r * 0.64).scale.set(0.8, 1.25, 0.5);
                K.add(TG.Sphere(r * 0.045, 8, 6), shine, sx * r * 0.25 + r * 0.04, r * 2.52, r * 0.71);
                K.add(TG.Sphere(r * 0.24, 12, 10), fur, sx * r * 0.17, r * 2.16, r * 0.58).scale.set(1, 0.75, 0.7);
                K.add(TG.Sphere(r * 0.12, 10, 8), pink, sx * r * 0.45, r * 2.24, r * 0.5).scale.set(1, 0.6, 0.4);
                K.add(TG.Box(r * 0.1, r * 0.16, r * 0.05), shine, sx * r * 0.055, r * 1.98, r * 0.66);
                // long ears (one flops over)
                const e = new THREE.Group(); e.position.set(sx * r * 0.28, r * 2.85, 0); e.rotation.z = sx > 0 ? -0.75 : 0.14; g.add(e);
                K.add(TG.Sphere(r * 0.22, 12, 10), fur, 0, r * 0.55, 0, 0, 0, 0, e).scale.set(0.9, 3.1, 0.55);
                K.add(TG.Sphere(r * 0.14, 12, 10), pink, 0, r * 0.55, r * 0.08, 0, 0, 0, e).scale.set(0.8, 3.3, 0.45);
            }
            K.add(TG.Sphere(r * 0.09, 10, 8), nose, 0, r * 2.3, r * 0.76).scale.set(1.2, 0.8, 0.8);
            // the flower crown
            const petals = [0xff7eb6, 0xfff3a0, 0xb79cff, 0xffffff].map(c0 => K.mat(c0, { roughness: 0.6 })), mid = K.mat(0xffd23a, { roughness: 0.5 });
            K.add(TG.Torus(r * 0.56, r * 0.05, 6, 26), leaf, 0, r * 2.74, r * 0.04, Math.PI / 2 - 0.15);
            for (let i = 0; i < 8; i++) {
                const a = i / 8 * Math.PI * 2, fx = Math.cos(a) * r * 0.57, fz = r * 0.04 + Math.sin(a) * r * 0.57, fy = r * 2.76 - Math.sin(a) * r * 0.08;
                for (let q = 0; q < 5; q++) { const b = q / 5 * Math.PI * 2; K.add(TG.Sphere(r * 0.07, 8, 6), petals[i % 4], fx + Math.cos(b) * r * 0.08, fy + Math.sin(b) * r * 0.08, fz); }
                K.add(TG.Sphere(r * 0.05, 8, 6), mid, fx, fy, fz + r * 0.04);
            }
            return head;
        },
        figure2D(c2, tint) {
            const fur = tint || '#fff4f8', E = (x, y, a, b, rot, col) => { c2.fillStyle = col; c2.beginPath(); c2.ellipse(x, y, a, b, rot, 0, Math.PI * 2); c2.fill(); };
            c2.strokeStyle = '#e79abb'; c2.lineWidth = 0.6;
            E(-4, -14, 2.4, 7.5, -0.15, fur); c2.stroke(); E(-4, -14, 1.2, 5.6, -0.15, '#ffa3c7');
            E(6, -12.5, 2.4, 7, 0.75, fur); c2.stroke(); E(6, -12.5, 1.2, 5.2, 0.75, '#ffa3c7');
            E(0, 6, 7.5, 7.5, 0, fur); c2.stroke(); E(0, 7, 4.6, 5.2, 0, '#ffc2de');
            E(-4.5, 13, 3.6, 1.9, 0, fur); c2.stroke(); E(4.5, 13, 3.6, 1.9, 0, fur); c2.stroke();
            E(0, -4, 7.4, 6.6, 0, fur); c2.stroke();
            E(-2.7, -4.6, 1, 1.5, 0, '#3a1a2e'); E(2.7, -4.6, 1, 1.5, 0, '#3a1a2e'); E(-2.4, -5.2, 0.4, 0.4, 0, '#fff'); E(3, -5.2, 0.4, 0.4, 0, '#fff');
            E(-4.8, -2.4, 1.3, 0.8, 0, '#ffa3c7'); E(4.8, -2.4, 1.3, 0.8, 0, '#ffa3c7'); E(0, -2.8, 0.9, 0.7, 0, '#ff5f95');
            c2.fillStyle = '#fff'; c2.fillRect(-0.9, -1.2, 0.8, 1.5); c2.fillRect(0.1, -1.2, 0.8, 1.5);
            for (let i = 0; i < 5; i++) { const x = -5 + i * 2.5, y = -9 - Math.sin(i / 4 * Math.PI) * 1.2; E(x, y, 1.4, 1.4, 0, ['#ff7eb6', '#fff3a0', '#b79cff'][i % 3]); E(x, y, 0.5, 0.5, 0, '#ffb52e'); }
            c2.fillStyle = '#ff8c1a'; c2.beginPath(); c2.moveTo(8, 1); c2.lineTo(12, 3); c2.lineTo(6.5, 11); c2.closePath(); c2.fill();
            E(10.8, 0.4, 1, 2.4, 0.5, '#3fae49');
        },
        pal3D(g, K) {   // 🐣 a fluffy chick still wearing half its egg
            const y = K.mat(0xffe066, { roughness: 0.9 }), o = K.mat(0xff9f1a, { roughness: 0.6 }), e = K.mat(0x22181c, { roughness: 0.2 }), sh = K.mat(0xfffaf0, { roughness: 0.7, side: THREE.DoubleSide });
            K.add(TG.Sphere(3.6, 14, 10, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), sh, 0, 4.4, 0);
            K.add(TG.Sphere(3.2, 14, 12), y, 0, 5, 0);
            const head = K.add(TG.Sphere(2.5, 14, 12), y, 0, 9, 0.2);
            K.add(TG.Cone(0.8, 1.6, 8), o, 0, 8.8, 2.9, Math.PI / 2);
            for (const sx of [-1, 1]) { K.add(TG.Sphere(0.45, 8, 6), e, sx * 1, 9.6, 2.2); K.add(TG.Sphere(1.4, 10, 8), y, sx * 3.1, 5.4, 0).scale.set(0.4, 1, 1); }
            for (const sx of [-1, 0, 1]) K.add(TG.Cone(0.35, 1.4, 6), y, sx * 0.4, 11.8, 0, 0, 0, -sx * 0.4);
            return head;
        },
        pal2D(c2) {
            const C = (x, y, r, col) => { c2.fillStyle = col; c2.beginPath(); c2.arc(x, y, r, 0, Math.PI * 2); c2.fill(); };
            C(0, 3, 7.5, '#ffe066'); C(0, -5, 5.6, '#ffe066'); C(-2, -6, 0.9, '#22181c'); C(2, -6, 0.9, '#22181c');
            c2.fillStyle = '#ff9f1a'; c2.beginPath(); c2.moveTo(-1.3, -4.4); c2.lineTo(1.3, -4.4); c2.lineTo(0, -2.2); c2.closePath(); c2.fill();
            c2.fillStyle = '#fffaf0'; c2.strokeStyle = '#e5d9c3'; c2.lineWidth = 0.6; c2.beginPath(); c2.moveTo(-8, 5);
            for (let i = 0; i <= 8; i++) c2.lineTo(-8 + i * 2, i % 2 ? 2.6 : 5); c2.arc(0, 5, 8, 0, Math.PI); c2.closePath(); c2.fill(); c2.stroke();
        },
        pickup3D(g, K) {   // 🌸 a cherry blossom
            const p = K.mat(0xffa3c7, { roughness: 0.4, emissive: 0xff5f95, emissiveIntensity: 0.35 }), y = K.mat(0xffe066, { emissive: 0xffc400, emissiveIntensity: 0.5 });
            for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + 0.3; K.add(TG.Sphere(3.2, 12, 8), p, Math.cos(a) * 4, Math.sin(a) * 4, 0).scale.set(1, 1, 0.4); }
            K.add(TG.Sphere(2, 10, 8), y, 0, 0, 1);
        },
        token3D(g, K) {   // 🥕 a golden carrot
            const au = K.mat(0xffc32b, { metalness: 0.85, roughness: 0.22, emissive: 0xaa6a00, emissiveIntensity: 0.4 }), l = K.mat(0x3fae49, { roughness: 0.5 });
            K.add(TG.Cone(3.4, 12, 14), au, 0, -1, 0, Math.PI, 0, 0.0);
            for (const i of [-1, 0, 1]) K.add(TG.Cone(1, 5, 6), l, i * 1.4, 7, 0, 0, 0, -i * 0.4);
        },
        door3D(g, K) {   // 🌷 the Garden Gate: a white picket gate under an arch of roses
            const w = K.mat(0xffffff, { roughness: 0.7 }), leaf = K.mat(0x3fae49, { roughness: 0.7 }), fl = [0xff5fa2, 0xffd1e8, 0xfff3a0].map(c => K.mat(c, { roughness: 0.5, emissive: c, emissiveIntensity: 0.25 }));
            for (const sx of [-1, 1]) {
                K.add(TG.Box(7, 84, 7), w, sx * 32, 42, 0);
                for (let k = 0; k < 4; k++) { K.add(TG.Box(4.4, 34, 2.5), w, sx * (44 + k * 8), 17, 0); K.add(TG.Cone(3.4, 6, 4), w, sx * (44 + k * 8), 37, 0); }
                K.add(TG.Box(34, 3, 2), w, sx * 55, 24, 0); K.add(TG.Box(34, 3, 2), w, sx * 55, 10, 0);
            }
            K.add(TG.Torus(32, 4, 8, 24, Math.PI), leaf, 0, 84, 0);
            for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI; K.add(TG.Sphere(4.6, 10, 8), fl[i % 3], Math.cos(a) * 32, 84 + Math.sin(a) * 32, 3 + (i % 2) * 2); }
            for (let i = 0; i < 6; i++) for (const sx of [-1, 1]) K.add(TG.Sphere(3.6, 8, 6), fl[(i + (sx > 0 ? 1 : 0)) % 3], sx * (32 + (i % 2) * 3), 12 + i * 13, 5);
        },
        props3D: {
            tulips(put, M) {   // 🌷 a little bed of tulips
                const stem = M('sf-stem', { color: 0x3fae49, roughness: 0.8 }), cols = [0xff5fa2, 0xffd23a, 0xb79cff, 0xff7a59, 0xffffff];
                put(TG.Cylinder(11, 12, 2, 14), M('sf-soil', { color: 0x6b4a2e, roughness: 1 }), 1);
                for (let i = 0; i < 7; i++) {
                    const a = i / 6 * Math.PI * 2, d = i === 6 ? 0 : 7, x = Math.cos(a) * d, z = Math.sin(a) * d, h = 11 + (i * 5) % 7, m = M('sf-tulip' + i % 5, { color: cols[i % 5], roughness: 0.55, emissive: cols[i % 5], emissiveIntensity: 0.12 });
                    put(TG.Cylinder(0.5, 0.5, h, 5), stem, h / 2, x, z);
                    put(TG.Sphere(2.6, 10, 8), m, h + 1.6, x, z).scale.set(0.85, 1.25, 0.85);
                    for (let q = 0; q < 3; q++) { const b = q / 3 * Math.PI * 2; put(TG.Cone(1.1, 3, 5), m, h + 4.2, x + Math.cos(b) * 1.3, z + Math.sin(b) * 1.3); }
                    const l = put(TG.Sphere(2.4, 8, 6), stem, h * 0.35, x + 1.6, z); l.scale.set(0.25, 1.5, 0.6); l.rotation.z = -0.5;
                }
            },
        },
    },
};
