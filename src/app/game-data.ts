export const types = {s: 'Steam', d: 'Diesel', e: 'Electric', m: 'Maglev', h: 'Hyperloop'};
export const tiers = ['Common', 'Uncommon', 'Grand', 'Superb', 'Epic', 'Legendary'];
// Displayed Profit values in tier order. Sources: Train Detail screenshots,
// Pixel Federation gameplay help, and explicit values in the TrainStation Wiki.
const steamProfit = [100, 250, 400, 570, 740, 910] as const;

export const locomotiveProfit: Record<keyof typeof types, readonly (number | null)[]> = {
  s: steamProfit,
  d: [140, 350, 560, 800, 1040, 1280],
  e: [200, 500, 800, 1140, 1480, 1780],
  m: steamProfit,
  h: steamProfit,
};

// Calibrated to the Theurgist, Arrow, and Nyx international cargo previews.
// Arrow's effective base is 450 with its +110% building bonus applied.
export const internationalCargoBase = {
  s: 212.5,
  m: 450 / 2.1,
  h: 253.125,
} as const;

// Minutes, unlock level, base material yield, gold/passenger, gold/mail, base XP,
// cargo destinations and town destinations. Exact whole-unit yields are used for cargo and XP.
export const routes: [number, number, number, number, number, number, string[], string[]][] = [
  [6, 1, 7, 1.056, .07, 2, ['Northfield Manufacturing', 'Northfield Factory'], ['Green Pastures', 'Prairies']],
  [10, 1, 10, 1.5, .1, 3, ["Joe’s Warehouse", "Joe’s Store"], ['Next Town Stop']],
  [30, 6, 18, 2.704, .18, 6, ['Green Hill Quarry', 'Green Hill Warehouse'], ['Green Fields', 'Green Meadows']],
  [60, 10, 27, 4.056, .27, 8, ['Red Bridge Construction', 'Red Bridge Works', 'Red Bridge Cargo Inc.'], ["Bill’s Farm", "Bill’s Ranch"]],
  [120, 14, 43, 6.456, .43, 12, ['Golden River Mines', 'Emerald River Pits'], ['Avalanche City', 'Snowstorm City']],
  [180, 18, 60, 9, .6, 14, ['Ironheel Transport', 'Ironheel Logistics'], ['Whale Tail Gulf', 'Whale Tail Bay']],
  [240, 20, 75, 11.256, .75, 17, ['Ash Country Warehouse', 'Ash Country Imports'], ['Golden River', 'Emerald River']],
  [360, 25, 100, 15, 1, 22, ['Pike Hill Furnaces'], ['Rocky Fortress']],
  [480, 25, 115, 17.256, 1.15, 24, ['Oak Valley Mill', 'Oak Valley Sawmill'], ['National Park', 'Nature Reserve']],
  [600, 6, 135, 20.256, 1.35, 27, ['Nordic Dock', 'Nordic Shipyard'], ['Great Straits', 'Great Fjords']],
  [720, 30, 155, 23.256, 1.55, 29, ['Old Horse Steelworks', 'New Horse Foundry'], ['Frozen Lake', 'Frozen Lake City']],
  [1080, 30, 215, 32.256, 2.15, 35, ['Golden Gate Bay'], ['Carnival Village', 'Carnival City']],
  [1440, 30, 280, 42, 2.8, 40, ['Black Mountain Lumber', 'Mount Black Ranger Station'], ['Grand Canyon', 'Navajo Plains']],
  [2880, 30, 365, 54.752, 3.65, 55, ['Seaport', 'Sea Transport Bay'], ['Mount Gerlach', 'White Mountain Ski']],
  [10080, 30, 950, 142.5, 9.5, 140, ['Transcontinental Transport'], ['Around the World']],
];

// Gold per passenger for Maglev town routes, from the Stereo S dispatch previews.
export const maglevPassengerGold: Readonly<Record<number, number>> = {
  5: 1.05, 7: 10.35, 10: 1.5, 15: 4.2, 30: 2.7, 60: 4.05,
  120: 6.45, 180: 9, 240: 11.25, 360: 15, 480: 17.25, 600: 20.25,
  720: 23.25, 1080: 32.25, 1440: 42, 2880: 54.75, 10080: 142.5,
};

// Journey XP bases per cargo wagon, verified against Diesel and Maglev previews.
export const standardCargoXp: Readonly<Record<number, readonly [number, number]>> = {
  5: [3, 4], 7: [20, 32], 10: [4, 6], 15: [0, 18],
  30: [7, 12], 60: [8, 16], 120: [13, 24], 180: [15, 28],
  240: [17, 34], 360: [23, 44], 480: [25, 48], 600: [27, 54],
  720: [29, 58], 1080: [35, 70], 1440: [40, 80], 2880: [55, 110], 10080: [140, 280],
};

// Per-wagon materials and journey XP inferred from the supplied Hyperloop dispatch and train-detail screens.
export const hyperloopCargoRoutes = [
  {name: 'Sproutfield', minutes: 5, base: 14, xp: 16},
  {name: 'Metropolis', minutes: 7, base: 69, xp: 46, unlock: 'Level 80 · 25-minute window, 8-hour cooldown'},
  {name: 'Nauria Center', minutes: 10, base: 18, xp: 22},
  {name: 'Evinos', minutes: 30, base: 25, xp: 34},
  {name: 'Megalopolis', minutes: 60, base: 32, xp: 38},
  {name: 'Persac City', minutes: 120, base: 43, xp: 48},
  {name: 'Namidia', minutes: 180, base: 60, xp: 56},
  {name: 'Wahiba Sands', minutes: 240, base: 75, xp: 68},
  {name: 'Riverland City', minutes: 360, base: 100, xp: 88},
  {name: 'Worldwide Line', minutes: 480, base: 115, xp: 96},
  {name: 'Horizon', minutes: 600, base: 136, xp: 104, unlock: 'Samuel #100 reward · Hyperloop cargo'},
];

// Availability and unlock requirements for special routes.
export const specialRoutes = [
  {name: 'Metropolis', minutes: 7, level: 80, engine: '', cargoOnly: false, unlock: 'Level 80 · 25-minute window, 8-hour cooldown'},
  {name: 'Mars', minutes: 15, level: 230, engine: 'm', cargoOnly: false, unlock: 'Ethan II #60 reward · Maglev'},
  {name: 'Horizon', minutes: 600, level: 400, engine: 'h', cargoOnly: true, unlock: 'Samuel #100 reward · Hyperloop cargo'},
];

export const buildings = [
  {name: 'Container Storage', bonus: 50, kind: 'cargo', source: 'Shop'},
  {name: 'Small-scale Factory', bonus: 10, kind: 'cargo', source: 'Acquisition source unverified'},
  {name: 'Brick Workshop', bonus: 20, kind: 'cargo', engine: 's', source: 'Shop'},
  {name: 'Machine Oratory', bonus: 20, kind: 'cargo', engine: 'd', source: 'Shop'},
  {name: 'Bright Office', bonus: 50, kind: 'cargo', engine: 'm', source: 'Shop'},
  {name: 'Terminal', bonus: 50, kind: 'gold', source: 'Shop'},
  {name: 'Railway Hotel', bonus: 50, kind: 'gold', engine: 's', source: 'Shop'},
  {name: 'Power Generator', bonus: 20, kind: 'gold', engine: 'e', source: 'Contractor reward · Svetlana #50'},
  {name: 'Droplet', bonus: 50, kind: 'gold', engine: 'm', source: 'Shop'},
];
