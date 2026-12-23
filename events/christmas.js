// 🎄 CHRISTMAS (1 December – 7 January) — this event's dates, words, theme, pass prizes, castle bosses and codes.
// Loaded before the game (see index.html), which builds EVENTS from these files.
(window.MA_EVENT_FILES = window.MA_EVENT_FILES || {}).christmas = {
    id: 'christmas', name: 'Christmas', emoji: '🎄', side: '⛄',
    on: (d) => d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 7),     // 1 Dec – 7 Jan
    year: (d) => d.getMonth() === 0 ? d.getFullYear() - 1 : d.getFullYear(),       // January belongs to last December's event
    nextTime: 'see you next December',
    cur: 'snowflakes', curEmoji: '❄️', curColor: '#9fe3ff',
    keys: { wallet: 'monster_attack_snowflakes', earned: 'monster_attack_xm_earned_', claimed: 'monster_attack_xm_claimed_', daily: 'monster_attack_xm_daily' },
    boss: 'Evil Snowman', prop: 'xmastree',
    gift: { emoji: '🎁', label: 'present', glow: 0x2ecc71, frame: 0xc0392b, color: '#2ecc71', side: '🎄',
            treat: (n) => `🎁 A present! ❄️ +${n} snowflakes`, trick: '🪨 A lump of coal! (❄️ +1 anyway)' },
    daily: '🎁 Daily present',
    cosmetics: {
        8:  [{ id: 'xm-helper',          name: "🧝 Santa's Helper title" }],
        12: [{ id: 'bg-snowy-night',     name: '🌨️ Snowy Night background' }],
        15: [{ id: 'xm-penguin',         name: '🐧 Penguin avatar' }],
        20: [{ id: 'xm-snowballer',      name: '⛄ Snowball Champ title' }],
        22: [{ id: 'gun-candy-cane',     name: '🔫 Candy Cane gun skin' }],
        28: [{ id: 'bg-northern-lights', name: '🌌 Northern Lights background' }],
        32: [{ id: 'xm-snowman',         name: '⛄ Snowman avatar' }],
        38: [{ id: 'xm-reindeer',        name: '🦌 Reindeer Rider title' }],
        50: [{ id: 'xm-santa',           name: '🎅 Santa avatar' },
             { id: 'bg-christmas-eve',   name: '🎄 Christmas Eve background' },
             { id: 'santa',              name: '🎅 Santa Claus title' }],
    },
    castleBosses: [['Sleety the Slush', 50], ['Ginger the Cerberus', 25], ['Mr Candy Cane', 14], ['Mr Figgy', 10], ['Mrs Frost', 1]],   // who waits in the castle, and how likely (%)
    theme: { bg: 'radial-gradient(circle at 50% 0%,#1e5a3a,#0b2a1e 60%,#06140e)', title: '#ff4d4d', glow: '#ffffff', text: '#eafff3',
             soft: '#d9fff0', accent: '#9fe3ff', main: '#e74c3c', dark: '#a93226', edge: '#145a32' },
    title: '🎄 Christmas Event ⛄',
    how: `Monsters drop <b>❄️ snowflakes</b> (bosses drop a bag) · beat the <b>⛄ Evil Snowman</b> on boss waves (25) · clear waves ·
          a <b>🎁 present every wave</b> (❄️ 3–8, given to you) · the <b>🎁 daily present</b> · say <b>santa</b> to <b>Nullp</b> for 🛷 <b>Santa's Sleigh Road</b> (beat its boss: ❄️ ×2, once) ·
          <b>Christmas codes</b> on the main menu, each once a day — <b>JINGLEBELLS</b> is one, and there are 5 more to find!`,
    codes: {   // CODE: [how much, what it says] — once a day each, only while the event is on
        JINGLEBELLS: [15, '🔔 +15 snowflakes! (once a day, during Christmas)'],
        HOHOHO: [10, '🎅 Ho ho ho! +10 snowflakes'],
        SNOWMAN: [20, '⛄ +20 snowflakes!'],
        CANDYCANE: [25, '🍭 +25 snowflakes!'],
        MISTLETOE: [5, '🌿 +5 snowflakes'],
        NORTHPOLE: [15, '🧭 +15 snowflakes from the North Pole!'],
    },
};
