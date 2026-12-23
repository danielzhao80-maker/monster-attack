// 💘 VALENTINE'S (1 – 21 February) — this event's dates, words, theme, pass prizes, castle bosses and codes.
// Loaded before the game (see index.html), which builds EVENTS from these files.
(window.MA_EVENT_FILES = window.MA_EVENT_FILES || {}).valentine = {
    id: 'valentine', name: "Valentine's", emoji: '💘', side: '💌',
    on: (d) => d.getMonth() === 1 && d.getDate() <= 21,                              // 1 – 21 Feb
    year: (d) => d.getFullYear(),
    nextTime: 'see you next February',
    cur: 'hearts', curEmoji: '💖', curColor: '#ff6b9d',
    keys: { wallet: 'monster_attack_hearts', earned: 'monster_attack_vl_earned_', claimed: 'monster_attack_vl_claimed_', daily: 'monster_attack_vl_daily' },
    boss: 'Cupid', prop: 'heartballoon',
    gift: { emoji: '💌', label: 'love letter', glow: 0xff6b9d, frame: 0x8e1b4a, color: '#ff6b9d', side: '💘',
            treat: (n) => `💌 A love letter! 💖 +${n} hearts`, trick: '💔 Heartbreak! (💖 +1 anyway)' },
    daily: '💝 Daily valentine',
    cosmetics: {
        8:  [{ id: 'vl-sweetheart',      name: '💕 Sweetheart title' }],
        12: [{ id: 'bg-pink-sunset',     name: '🌅 Pink Sunset background' }],
        15: [{ id: 'vl-lovebear',        name: '🧸 Love Bear avatar' }],
        20: [{ id: 'vl-arrow',           name: "🏹 Cupid's Arrow title" }],
        22: [{ id: 'gun-love-arrow',     name: '🔫 Love Arrow gun skin' }],
        28: [{ id: 'bg-rose-garden',     name: '🌹 Rose Garden background' }],
        32: [{ id: 'vl-cupid',           name: '👼 Cupid avatar' }],
        38: [{ id: 'vl-heartbreaker',    name: '💔 Heartbreaker title' }],
        50: [{ id: 'vl-hearthero',       name: '💝 Heart Hero avatar' },
             { id: 'bg-valentine-night', name: "💘 Valentine's Night background" },
             { id: 'valentine',          name: '💘 King of Hearts title' }],
    },
    castleBosses: [['Cupid', 100]],   // who waits in the castle, and how likely (%)
    theme: { bg: 'radial-gradient(circle at 50% 0%,#a8326e,#4a0f2e 60%,#1e0614)', title: '#ff6b9d', glow: '#ff2d75', text: '#ffe6f0',
             soft: '#ffd6e7', accent: '#ffb3d1', main: '#ff4d8d', dark: '#c2185b', edge: '#6a0f3a' },
    title: "💘 Valentine's Event 💌",
    how: `Monsters drop <b>💖 hearts</b> (bosses drop a bag) · beat <b>💘 Cupid</b> on boss waves (25) · clear waves ·
          find the glowing <b>💌 love letter</b> each wave (watch the minimap!) · the <b>💝 daily valentine</b> ·
          say <b>cupid</b> to <b>Nullp</b> for 💘 <b>Lovers' Lane</b> (beat Cupid: 💖 ×2, once) · the 💗 <b>Heart Castle</b> sometimes appears (Cupid inside: 💖 +100) ·
          <b>Valentine's codes</b> on the main menu, each once a day — <b>BEMINE</b> is one, and there are 5 more to find!`,
    codes: {   // CODE: [how much, what it says] — once a day each, only while the event is on
        BEMINE: [15, "💌 Be mine! +15 hearts (once a day, during Valentine's)"],
        CUPID: [10, '💘 +10 hearts from Cupid'],
        LOVEBUG: [20, '🐞 +20 hearts!'],
        XOXO: [25, '💋 XOXO! +25 hearts!'],
        ROSES: [5, '🌹 +5 hearts'],
        SWEETHEART: [15, '💕 +15 hearts, sweetheart!'],
    },
};
