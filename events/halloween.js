// 🎃 HALLOWEEN (1 October – 7 November) — this event's dates, words, theme, pass prizes, castle bosses and codes.
// Loaded before the game (see index.html), which builds EVENTS from these files.
(window.MA_EVENT_FILES = window.MA_EVENT_FILES || {}).halloween = {
    id: 'halloween', name: 'Halloween', emoji: '🎃', side: '🦇',
    on: (d) => d.getMonth() === 9 || (d.getMonth() === 10 && d.getDate() <= 7),     // 1 Oct – 7 Nov
    year: (d) => d.getFullYear(),
    nextTime: 'see you next October',
    cur: 'candy', curEmoji: '🍬', curColor: '#ff9ff3',
    keys: { wallet: 'monster_attack_candy', earned: 'monster_attack_hw_earned_', claimed: 'monster_attack_hw_claimed_', daily: 'monster_attack_hw_daily' },
    boss: 'Pumpkin King', prop: 'jackolantern',
    gift: { emoji: '🚪', label: 'trick-or-treat door', glow: 0xff8c1a, frame: 0x3a1a4a, color: '#ff8c1a', side: '🎃',
            treat: (n) => `🚪 Trick or treat? TREAT! 🍬 +${n} candy`, trick: '👻 TRICK! BOO! (🍬 +1 anyway)' },
    daily: '🎁 Daily treat',
    cosmetics: {
        8:  [{ id: 'hw-sweettooth',      name: '🍬 Sweet Tooth title' }],
        12: [{ id: 'bg-haunted-night',   name: '🌌 Haunted Night background' }],
        15: [{ id: 'hw-ghost',           name: '👻 Little Ghost avatar' }],
        20: [{ id: 'hw-ghosthunter',     name: '👻 Ghost Hunter title' }],
        22: [{ id: 'gun-jack-o-lantern', name: "🔫 Jack-o'-Lantern gun skin" }],
        28: [{ id: 'bg-graveyard-fog',   name: '🪦 Graveyard Fog background' }],
        32: [{ id: 'hw-vampire',         name: '🧛 Vampire avatar' }],
        38: [{ id: 'hw-night',           name: '🦇 Creature of the Night title' }],
        50: [{ id: 'hw-pumpkinking',     name: '🎃 Pumpkin King avatar' },
             { id: 'bg-pumpkin-moon',    name: '🌕 Pumpkin Moon background' },
             { id: 'pumpkin',            name: '🎃 Pumpkin King title' }],
    },
    castleBosses: [['Slimy the Jelly', 50], ['Biscuit the Cerberus', 25], ['Mr Roll', 14], ['Mr Blob', 10], ['Mrs Gum', 1]],   // who waits in the castle, and how likely (%)
    theme: { bg: 'radial-gradient(circle at 50% 0%,#5a1a8a,#1a0b2e 60%,#0b0614)', title: '#ff8c1a', glow: '#ff6a00', text: '#ffe6c7',
             soft: '#f3d9ff', accent: '#d6a2ff', main: '#ff8c1a', dark: '#d35400', edge: '#5a1a8a' },
    title: '🎃 Halloween Event 🦇',
    how: `Monsters drop <b>🍬 candy</b> (bosses drop a bag) · beat the <b>🎃 Pumpkin King</b> on boss waves (25) · clear waves ·
          knock on the glowing <b>🚪 trick-or-treat door</b> each wave (watch the minimap!) · the <b>🎁 daily treat</b> ·
          <b>Halloween codes</b> on the main menu, each once a day — <b>TRICKORTREAT</b> is one, and there are 5 more to find!<br>
          🏚️ <b>Trick-or-Treat Street</b> (Worlds → ⭐ Special Maps, <b>once</b> per Halloween): knock on houses, then storm the 🏰 candy castle (4 guards, then a candy boss worth 🍬 100!). The castle can turn up in any map too.<br>
          🎮 Your first win in <b>REBUILD</b> and in <b>Track Run</b> gives candy (once each). ☠️ Beat the <b>Grim Reaper</b> in Buckshot for 50 (once)!`,
    codes: {   // CODE: [how much, what it says] — once a day each, only while the event is on
        TRICKORTREAT: [15, '🎃 +15 candy! (once a day, during Halloween)'],
        PUMPKIN: [20, '🎃 +20 candy from the pumpkin patch!'],
        SPOOKY: [10, '👻 +10 spooky candy!'],
        BOO: [5, '👻 BOO! +5 candy'],
        CANDYCORN: [25, '🌽 +25 candy corn!'],
        GHOSTPARTY: [15, '🎉 +15 candy — the ghosts are partying!'],
    },
};
