'use strict';
// =====================================================================
//  Postavičky, prostředí (témata) a 5 úrovní
// =====================================================================
const CHARS = [
  { id: 'sevi',    name: 'SEVI',    power: 'PĚTISKOK, PADÁK, BOMBY',  w: 10, h: 24, speed: 125, jump: -290, jumps: 5, swim: 72,  air: 7,  color: '#7fb8ff', crop: [0, 14] },
  { id: 'miro',    name: 'MIRO',    power: 'SÍLA + BROKOVNICE', w: 12, h: 24, speed: 90,  jump: -290, jumps: 1, swim: 60,  air: 7,  color: '#c0c0ff', crop: [0, 16] },
  { id: 'terezka', name: 'TEREZKA', power: 'BUBLINA',           w: 12, h: 21, speed: 95,  jump: -290, jumps: 1, swim: 60,  air: 7,  color: '#ff8ccf', crop: [0, 16] },
  { id: 'ivanka',  name: 'IVANKA',  power: 'KAMARÁDKA ZVÍŘAT',  w: 11, h: 20, speed: 95,  jump: -290, jumps: 1, swim: 60,  air: 7,  color: '#ffb0e0', crop: [0, 16] },
  { id: 'samy',    name: 'SAMY',    power: 'NÁRAZ + PLAVÁNÍ',   w: 16, h: 12, speed: 150, jump: -200, jumps: 1, swim: 115, air: 30, color: '#f0b070', crop: [11, 9] }
];

const LF = {
  mount:   w => 78 + 26 * Math.abs(Math.sin(w / 46)) + 6 * Math.sin(w / 11),
  hill1:   w => 58 + 14 * Math.sin(w / 34) + 7 * Math.sin(w / 13 + 1),
  hill2:   w => 34 + 11 * Math.sin(w / 24 + 2) + 5 * Math.sin(w / 8),
  pineFar: w => 52 + 34 * tri(w, 23) + 8 * Math.sin(w / 50),
  pineMid: w => 30 + 40 * tri(w + 7, 16) + 6 * Math.sin(w / 31),
  islands: w => 34 + Math.max(0, 26 * Math.sin(w / 70)) + Math.max(0, 14 * Math.sin(w / 23)),
  seaBand: () => 34,
  stalact: w => 18 + 30 * tri(w, 19) * Math.abs(Math.sin(w / 41)),
  bumps:   w => 40 + 14 * Math.sin(w / 27) + 8 * tri(w, 13)
};
const THEMES = {
  garden: { sky: ['#3fa9ff', '#9fe0ff', '#d8f6ff'], sun: '#ffe066', glow: 'rgba(255,240,150,.35)', sunR: 12, clouds: true, ground: 'grass',
            rock: ['#8d93a3', '#6d7383', '#b0b6c4'],
            layers: [{ f: LF.mount, par: .15, col: '#a99af0', top: '#c9bff8', snow: 100 },
                     { f: LF.hill1, par: .3, col: '#7fdc7a', top: '#b4f0a8' },
                     { f: LF.hill2, par: .5, col: '#4cc25a', top: '#86e27a' }] },
  forest: { sky: ['#49b6e8', '#a8e6e0', '#e8fff4'], sun: '#fff3a0', glow: 'rgba(255,250,200,.35)', sunR: 11, clouds: true, ground: 'forest',
            rock: ['#7d8a86', '#5e6a66', '#a0aca8'],
            layers: [{ f: LF.pineFar, par: .15, col: '#86c0b0', top: '#a6d8c8' },
                     { f: LF.pineMid, par: .3, col: '#4f9a72', top: '#6fba8f' },
                     { f: LF.hill2, par: .5, col: '#2f7f48', top: '#4fa064' }] },
  sea:    { sky: ['#2fa0f0', '#8fdcff', '#e6faff'], sun: '#ffe066', glow: 'rgba(255,240,150,.35)', sunR: 12, clouds: true, ground: 'sand',
            rock: ['#9a8a7c', '#7a6a5e', '#bcae9e'],
            layers: [{ f: LF.islands, par: .1, col: '#5fb08a', top: '#8fd8b0' },
                     { f: LF.seaBand, par: 0, col: '#2a8fd8', top: '#bfeaff' }] },
  cave:   { sky: ['#2b2140', '#1d162e', '#140f20'], sun: null, clouds: false, ground: 'cave',
            rock: ['#4d3f63', '#3a2f4e', '#6a5a86'],
            layers: [{ f: LF.stalact, par: .2, col: '#2e2342', fromTop: true },
                     { f: LF.bumps, par: .3, col: '#2a2040', top: '#3d3060' }] },
  snow:   { sky: ['#8fcaf0', '#cfeaff', '#f4fbff'], sun: '#fffbe0', glow: 'rgba(255,255,240,.45)', sunR: 11, clouds: true, ground: 'snow', snowfall: true,
            rock: ['#8a97a8', '#6a7788', '#b8c4d4'],
            layers: [{ f: LF.mount, par: .15, col: '#c8d8ec', top: '#ffffff', snow: 0 },
                     { f: LF.pineFar, par: .3, col: '#6f98a8', top: '#ffffff' },
                     { f: LF.hill2, par: .5, col: '#e6eff8', top: '#ffffff' }] },
  tower:  { sky: ['#1f6fd0', '#5fb6f5', '#c8eeff'], sun: '#ffe066', glow: 'rgba(255,240,150,.35)', sunR: 12, clouds: true, ground: 'grass',
            rock: ['#8d93a3', '#6d7383', '#b0b6c4'],
            layers: [{ f: LF.mount, par: .15, col: '#a99af0', top: '#c9bff8', snow: 100 },
                     { f: LF.hill1, par: .3, col: '#7fdc7a', top: '#b4f0a8' },
                     { f: LF.hill2, par: .5, col: '#4cc25a', top: '#86e27a' }] },
  sunset: { sky: ['#ff6f61', '#ffa36c', '#ffd98f'], sun: '#ffd36b', glow: 'rgba(255,220,120,.4)', sunR: 20, sunLow: true, clouds: true, ground: 'grass2',
            rock: ['#8a7a90', '#6a5a70', '#aa9ab0'],
            layers: [{ f: LF.mount, par: .15, col: '#8a5ab0', top: '#a87ad0', snow: 100, snowCol: '#ffd6e8' },
                     { f: LF.hill1, par: .3, col: '#5a9a5a', top: '#7aba6a' },
                     { f: LF.hill2, par: .5, col: '#3f8a4a', top: '#5aa85a' }] },
  race:   { sky: ['#3fa9ff', '#9fe0ff', '#d8f6ff'], sun: '#ffe066', glow: 'rgba(255,240,150,.35)', sunR: 12, clouds: true, ground: 'asphalt',
            rock: ['#8d93a3', '#6d7383', '#b0b6c4'],
            layers: [{ f: LF.mount, par: .15, col: '#a99af0', top: '#c9bff8', snow: 100 },
                     { f: LF.hill1, par: .3, col: '#7fdc7a', top: '#b4f0a8' },
                     { f: LF.hill2, par: .5, col: '#4cc25a', top: '#86e27a' }] }
};

const TXT = {
  controls:  ['ŠIPKY: běh a žebřík', 'MEZERNÍK: skok', 'X: superschopnost', '1-5: výběr postavičky'],
  sevi:      ['Vysoká zeď!', 'SEVI (1) umí PĚTISKOK:', 'skoč až 5x za sebou'],
  samy:      ['Popraskaná zeď!', 'SAMY (5) do ní vrazí,', 'nebo SEVI hodí bombu (X)'],
  tower:     ['Věž až do oblak!', 'Po žebřících vylezou všichni.', 'SEVI a TEREZKA to vezmou', 'šachtou po straně!'],
  tramp:     ['Trampolína!', 'Drž mezerník a', 'vyskočíš ještě výš.'],
  miroShoot: ['Bodlák v tunelu!', 'MIRO (2) ho sestřelí', 'brokovnicí: klávesa X'],
  ivanka:    ['Medvěd v cestě!', 'IVANKA (4) se s ním', 'skamarádí: klávesa X'],
  croc:      ['Krokodýl v rybníku!', 'IVANKA (4) se s ním skamarádí', 'a pak se na něm svezete.'],
  snow:      ['Zasněžené hory!', 'Pozor, led klouže', 'a tučňáci kloužou taky.'],
  miroPush:  ['Balvan v tunelu!', 'MIRO (2) ho odtlačí,', 'stačí do něj jít'],
  terezka:   ['Široká propast!', 'TEREZKA (3): skoč a X,', 'nebo SEVI (1) s padákem'],
  sea:       ['Moře! Plavání:', 'šipky nebo mezerník.', 'Pozor, dochází vzduch!'],
  tunnel:    ['Dlouhá podmořská jeskyně!', 'Vzduch tu vydrží', 'jen SAMYMU (5). Haf!'],
  cave:      ['Tmavá jeskyně!', 'Pozor na netopýry', 'a ostré bodce.'],
  shaft:     ['Vysoký skalní stupeň!', 'SEVI (pětiskok) nebo', 'TEREZKA (bublina)'],
  last:      ['Poslední úroveň!', 'Na konci čeká domeček.'],
  kart:      ['Závod motokár!', 'ŠIPKA VPRAVO: plyn', 'ŠIPKA VLEVO: brzda', 'MEZERNÍK: skok, X: TURBO'],
  ramp:      ['Skokánek!', 'Rozjeď se', 'a přeletíš díru.'],
  fork:      ['Dvě cesty!', 'Skoč nahoru na most,', 'nebo jeď dole.'],
  step:      ['Vysoká zeď a balvan...', 'MIRO ho dotlačí ke zdi', 'a vyleze po něm nahoru.']
};

function newLevel(name, theme, w, rows, gr) {
  return { name, theme, W: w, R: rows, GR: gr, map: Array.from({ length: rows }, () => Array(w).fill('.')),
           coins: [], enemies: [], boulders: [], signs: [], cps: [], airs: [], decor: [], items: [], movers: [], finish: null };
}
function builder(L) {
  const b = {
    fill(x0, x1, y0, y1, c) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (y >= 0 && y < L.R && x >= 0 && x < L.W) L.map[y][x] = c; },
    ground(x0, x1, top = L.GR) { b.fill(x0, x1, top, L.R - 1, '#'); },
    set(x, y, c) { L.map[y][x] = c; },
    water(x0, x1, y0, y1) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (L.map[y][x] === '.') L.map[y][x] = 'w'; },
    coin(x, y) { L.coins.push({ x: x * T + 4, y: y * T + 4 }); },
    coins(x0, x1, y) { for (let x = x0; x <= x1; x++) b.coin(x, y); },
    enemy(type, x, row = L.GR) { L.enemies.push({ type, x, row }); },
    boulder(x, y) { L.boulders.push({ x, y }); },
    sign(x, text, row = L.GR) { L.signs.push({ x, row, text }); },
    cp() {},                                                                // průběžné ukládání zrušeno (krátké tratě)
    air(x, y) { L.airs.push({ x, y }); },
    item(type, x, y) { L.items.push({ type, x, y }); },                    // heart | star | gem
    mover(x, y, w, axis, amp, period) { L.movers.push({ x, y, w, axis, amp, period }); },   // v dlaždicích
    deco(type, x, row = L.GR) { L.decor.push({ type, x, row }); },
    finish(x, row = L.GR) { L.finish = { x, row, house: false }; },
    house(x, row = L.GR) { L.finish = { x, row, house: true }; }
  };
  return b;
}

// ---------------------------------------------------------------- úseky pro prodloužení úrovní
function segs(L, b) {
  const G0 = L.GR, th = L.theme, top = th === 'cave' ? 1 : 0;
  const walker = { garden: 'jezek', forest: 'jezek', sea: 'krab', cave: 'jezek', snow: 'tucnak', sunset: 'jezek' }[th];
  const decoList = { garden: ['tree', 'bush', 'cherry'], forest: ['pine', 'bush', 'pine'], sea: ['palm'], cave: ['crystal', 'stalagmite'],
                     snow: ['pineSnow', 'snowman', 'pineSnow'], sunset: ['tree', 'bush', 'cherry'] }[th];
  let di = 0;
  const deco = x => b.deco(decoList[di++ % decoList.length], x);
  const ground = (x0, x1) => b.ground(x0, x1);
  return {
    flat(x, len = 10) { ground(x, x + len - 1); b.coins(x + 2, x + 4, G0 - 1); b.enemy(walker, x + len - 3); b.enemy(walker, x + 5); deco(x + 1); deco(x + 6); return x + len; },
    pit(x, w = 2) { ground(x, x + 1); ground(x + 2 + w, x + 4 + w); for (let i = 0; i < w; i++) b.coin(x + 2 + i, G0 - 2); return x + 5 + w; },
    stairs(x) {
      ground(x, x + 11); deco(x + 10);
      b.fill(x + 2, x + 2, G0 - 1, G0 - 1, 'S'); b.fill(x + 3, x + 3, G0 - 2, G0 - 1, 'S'); b.fill(x + 4, x + 6, G0 - 3, G0 - 1, 'S');
      b.fill(x + 7, x + 7, G0 - 2, G0 - 1, 'S'); b.fill(x + 8, x + 8, G0 - 1, G0 - 1, 'S'); b.coins(x + 4, x + 6, G0 - 4);
      return x + 12;
    },
    platforms(x) {
      ground(x, x + 13);
      b.fill(x + 1, x + 1, G0 - 3, G0 - 1, 'H'); b.fill(x + 2, x + 5, G0 - 3, G0 - 3, '='); b.coins(x + 2, x + 5, G0 - 4);
      b.fill(x + 7, x + 9, G0 - 5, G0 - 5, '='); b.coins(x + 7, x + 9, G0 - 6); b.enemy(walker, x + 11);
      return x + 14;
    },
    spikes(x) { ground(x, x + 7); b.set(x + 3, G0 - 1, '^'); b.set(x + 4, G0 - 1, '^'); b.coin(x + 3, G0 - 3); b.coin(x + 4, G0 - 3); return x + 8; },
    seviWall(x, c = 'S') { ground(x, x + 9); b.cp(x + 1); b.fill(x + 5, x + 6, G0 - 6, G0 - 1, c); b.coins(x + 5, x + 6, G0 - 7); return x + 10; },
    samyWall(x) { ground(x, x + 7); b.cp(x + 1); b.fill(x + 4, x + 5, top, G0 - 1, 'X'); return x + 8; },
    thistle(x) { ground(x, x + 11); b.cp(x + 1); b.fill(x + 3, x + 10, 0, G0 - 3, 'r'); b.enemy('bodlak', x + 6); b.coins(x + 8, x + 10, G0 - 1); return x + 12; },
    bear(x, type = 'medved') { ground(x, x + 9); b.cp(x + 1); b.fill(x + 3, x + 8, 0, G0 - 3, 'r'); b.enemy(type, x + 5); b.coins(x + 7, x + 8, G0 - 1); return x + 10; },
    boulderHole(x) {
      ground(x, x + 15); b.cp(x + 1); b.fill(x + 3, x + 14, 0, G0 - 3, 'r'); b.boulder(x + 5, G0 - 2);
      b.fill(x + 11, x + 12, G0, G0 + 1, '.'); b.fill(x + 11, x + 12, G0 + 1, G0 + 1, '^'); b.coins(x + 13, x + 14, G0 - 1);
      return x + 16;
    },
    boulderStep(x) { ground(x, x + 12); b.cp(x + 1); b.boulder(x + 3, G0 - 2); b.fill(x + 9, x + 10, G0 - 4, G0 - 1, 'S'); b.coins(x + 9, x + 10, G0 - 5); return x + 13; },
    chasm(x) {
      ground(x, x + 3); b.cp(x + 1);
      const s = x + 4;
      for (let i = 0; i < 17; i += 2) b.coin(s + i, G0 - 3 - (i > 4 && i < 12 ? 2 : i > 2 && i < 14 ? 1 : 0));
      ground(s + 17, s + 20);
      return s + 21;
    },
    pond(x, croc) {
      ground(x, x + 15); b.cp(x + 1);
      b.fill(x + 3, x + 12, G0, G0 + 1, '.'); b.water(x + 3, x + 12, G0, G0 + 1);
      if (croc) { b.enemy('krokodyl', x + 6, G0); b.coins(x + 5, x + 10, G0 - 2); } else { b.enemy('ryba', x + 7, G0 + 1); b.coins(x + 4, x + 11, G0 + 1); }
      return x + 16;
    },
    bats(x) { ground(x, x + 11); b.enemy('netopyr', x + 4, G0 - 4); b.enemy('netopyr', x + 8, G0 - 3); b.enemy('netopyr', x + 6, G0 - 2); b.coins(x + 3, x + 9, G0 - 1); deco(x + 1); return x + 12; },
    tramp(x) {                                         // trampolína k vysoké plošině s drahokamem
      ground(x, x + 11); b.cp(x + 1); b.set(x + 4, G0 - 1, 'T');
      for (let y = G0 - 7; y <= G0 - 3; y++) b.coin(x + 4, y);
      b.fill(x + 6, x + 9, G0 - 7, G0 - 7, '='); b.item('gem', x + 8, G0 - 8); b.coins(x + 6, x + 7, G0 - 8);
      return x + 12;
    },
    movers(x) {                                        // jezdící plošina přes jámu
      ground(x, x + 2); b.cp(x + 1); ground(x + 12, x + 14);
      b.mover(x + 2, G0, 3, 'x', 8, 6); b.coins(x + 4, x + 10, G0 - 2);
      return x + 15;
    },
    crumble(x) {                                       // obláčky, které se rozplynou
      ground(x, x + 2); b.cp(x + 1); b.fill(x + 3, x + 10, G0, G0, 'C'); ground(x + 11, x + 13);
      b.item('heart', x + 7, G0 - 2); b.coins(x + 4, x + 6, G0 - 1); b.coins(x + 8, x + 9, G0 - 1);
      return x + 14;
    },
    lift(x) {                                          // výtah k superhvězdě
      ground(x, x + 11); b.cp(x + 1);
      b.mover(x + 2, G0 - 1, 3, 'y', -5, 5); b.fill(x + 5, x + 9, G0 - 6, G0 - 6, '='); b.item('star', x + 8, G0 - 7); b.coins(x + 5, x + 7, G0 - 7);
      return x + 12;
    },
    ice(x) { ground(x, x + 8); b.fill(x, x + 8, G0, G0, 'i'); b.enemy('tucnak', x + 4); b.coin(x + 9, G0 - 2); b.coin(x + 10, G0 - 2); ground(x + 11, x + 13); return x + 14; },
    end(x, house) {
      ground(x, x + 11); deco(x + 1);
      if (house) b.house(x + 4); else b.finish(x + 5);
      b.fill(x + 11, x + 11, top, G0 - 1, 'r');
      return x + 12;
    }
  };
}
// Prodlouží úroveň: vyčistí mapu od `start`, poskládá úseky podle plánu a ořízne šířku.
function extend(L, b, start, plan) {
  b.fill(start, L.W - 1, 0, L.R - 1, '.');
  for (const key of ['decor', 'enemies', 'signs', 'cps', 'airs', 'boulders', 'items', 'movers']) L[key] = L[key].filter(o => o.x < start);
  L.coins = L.coins.filter(c => c.x < start * T);
  const S = segs(L, b);
  let x = start;
  for (const [name, ...args] of plan) x = S[name](x, ...args);
  L.W = x; L.map = L.map.map(r => r.slice(0, x));
  if (L.theme === 'cave') for (let i = 0; i < L.W; i++) if (L.map[0][i] === '.') L.map[0][i] = 'r';
  return L;
}

// ---------------------------------------------------------------- 1. ZAHRADA
function level1() {
  const L = newLevel('ZAHRADA', 'garden', 400, 12, 9), b = builder(L);
  b.ground(0, 30); b.ground(33, 111);
  b.sign(3, TXT.controls);
  b.coin(6, 7); b.coin(7, 6); b.coin(8, 7);
  b.fill(9, 9, 6, 8, 'H'); b.fill(10, 13, 6, 6, '='); b.coins(10, 13, 5);
  b.enemy('jezek', 18);
  b.coin(31, 7); b.coin(32, 7);
  b.cp(35);
  b.sign(37, TXT.sevi);
  b.fill(41, 42, 3, 8, 'S'); b.coins(41, 42, 2); b.coins(41, 42, 1);
  b.coins(45, 47, 8);
  b.enemy('jezek', 49);
  b.sign(52, TXT.samy);
  b.fill(55, 56, 0, 8, 'X');
  b.cp(59);
  b.coins(61, 63, 8);
  b.sign(65, TXT.miroShoot);
  b.fill(68, 75, 0, 6, 'r');
  b.enemy('bodlak', 71);
  b.coin(69, 8); b.coins(73, 75, 8);
  b.cp(78);
  b.coins(80, 82, 8);
  b.enemy('jezek', 84);
  b.fill(86, 88, 7, 7, '='); b.coins(86, 88, 6);
  b.fill(90, 92, 5, 5, '='); b.coins(90, 92, 4);
  b.fill(94, 94, 3, 8, 'H'); b.fill(95, 99, 3, 3, '='); b.coins(95, 99, 2);
  b.enemy('jezek', 101);
  [[1, 'tree'], [15, 'cherry'], [27, 'tree'], [46, 'cherry'], [62, 'tree'], [80, 'cherry'], [98, 'tree']].forEach(([x, t]) => b.deco(t, x));
  [5, 20, 38, 58, 83, 103].forEach(x => b.deco('bush', x));
  return extend(L, b, 104, [['flat', 10], ['tramp'], ['pit', 2], ['platforms'], ['seviWall'], ['movers'], ['thistle'], ['stairs'], ['samyWall'],
    ['crumble'], ['flat', 10], ['spikes'], ['platforms'], ['lift'], ['thistle'], ['flat', 8], ['seviWall'], ['pit', 2], ['samyWall'], ['stairs'],
    ['flat', 10], ['spikes'], ['platforms'], ['flat', 8], ['end']]);
}

// ---------------------------------------------------------------- 2. LES
function level2() {
  const L = newLevel('LES', 'forest', 460, 12, 9), b = builder(L);
  b.ground(0, 131);
  b.fill(5, 5, 6, 8, 'H'); b.fill(6, 9, 6, 6, '='); b.coins(6, 9, 5);
  b.enemy('jezek', 12);
  b.sign(15, TXT.ivanka);
  b.fill(18, 23, 0, 6, 'r'); b.enemy('medved', 20); b.coins(22, 23, 8);
  b.cp(25);
  b.coins(27, 29, 7);
  b.enemy('jezek', 31);
  b.sign(34, TXT.miroPush);
  b.fill(37, 48, 0, 6, 'r');
  b.boulder(39, 7);
  b.fill(45, 46, 9, 10, '.'); b.fill(45, 46, 10, 10, '^');
  b.coins(47, 48, 8);
  b.cp(51);
  b.enemy('jezek', 55);
  b.sign(57, TXT.terezka);
  b.fill(61, 77, 9, 11, '.');
  [[63, 6], [65, 5], [67, 4], [69, 4], [71, 4], [73, 5], [75, 6]].forEach(([x, y]) => b.coin(x, y));
  b.cp(80);
  b.enemy('bodlak', 88); b.coin(87, 5); b.coin(88, 4); b.coin(89, 5);
  b.fill(91, 91, 6, 8, 'H'); b.fill(92, 95, 6, 6, '='); b.coins(92, 95, 5);
  b.enemy('jezek', 99);
  b.fill(104, 105, 5, 8, 'X');
  b.coins(107, 110, 8);
  b.enemy('jezek', 114);
  [2, 11, 24, 30, 52, 56, 81, 85, 98, 108, 117].forEach(x => b.deco('pine', x));
  [8, 27, 54, 96, 112].forEach(x => b.deco('bush', x));
  return extend(L, b, 118, [['flat', 8], ['bear'], ['platforms'], ['boulderHole'], ['pit', 3], ['flat', 10], ['chasm'], ['thistle'],
    ['tramp'], ['stairs'], ['samyWall'], ['crumble'], ['bear'], ['flat', 8], ['seviWall'], ['movers'], ['platforms'], ['pit', 2], ['boulderHole'], ['lift'], ['flat', 10], ['chasm'],
    ['spikes'], ['bear'], ['flat', 10], ['platforms'], ['flat', 8], ['end']]);
}

// ---------------------------------------------------------------- 3. MOŘE
function level3() {
  const L = newLevel('MOŘE', 'sea', 440, 16, 9), b = builder(L);
  b.ground(0, 22);
  b.fill(23, 24, 11, 15, '#'); b.fill(25, 26, 12, 15, '#'); b.fill(27, 117, 14, 15, '#');
  b.fill(118, 119, 12, 15, '#'); b.fill(120, 121, 11, 15, '#'); b.fill(122, 123, 10, 15, '#'); b.ground(124, 139);
  b.fill(36, 37, 4, 11, 'r');                 // skála – podplavat
  b.fill(44, 46, 8, 13, 'r');                 // ostrůvek
  b.fill(50, 83, 0, 11, 'r');                 // hora s podmořskou jeskyní
  b.fill(86, 88, 8, 13, 'r');                 // ostrůvek 2
  b.water(23, 123, 9, 13);
  b.sign(3, TXT.sea);
  b.enemy('krab', 10); b.enemy('krab', 18);
  b.coins(5, 7, 8); b.coin(13, 7); b.coin(14, 6); b.coin(15, 7);
  b.enemy('ryba', 30, 11); b.enemy('ryba', 41, 12);
  b.air(32, 12);
  b.coin(29, 13); b.coin(31, 11); b.coins(36, 37, 12); b.coin(40, 13);
  b.cp(44, 8); b.sign(46, TXT.tunnel, 8);
  [55, 60, 65, 70, 75, 80].forEach((x, i) => b.coin(x, i % 2 ? 12 : 13));
  b.cp(87, 8);
  b.enemy('meduza', 93, 11); b.enemy('meduza', 104, 11); b.enemy('ryba', 98, 12); b.enemy('ryba', 110, 12);
  b.air(95, 13); b.air(108, 12);
  b.coins(91, 92, 12); b.coin(96, 10); b.coin(100, 13); b.coin(106, 11); b.coins(112, 113, 13);
  b.enemy('krab', 129);
  b.coins(126, 128, 8);
  [2, 9, 16, 21, 126, 131].forEach(x => b.deco('palm', x));

  // --- prodloužení: další pláže, moře a druhá podmořská jeskyně
  const sea = (x0, x1) => {
    b.fill(x0, x0 + 1, 11, 15, '#'); b.fill(x0 + 2, x0 + 3, 12, 15, '#'); b.fill(x0 + 4, x1 - 6, 14, 15, '#');
    b.fill(x1 - 5, x1 - 4, 12, 15, '#'); b.fill(x1 - 3, x1 - 2, 11, 15, '#'); b.fill(x1 - 1, x1, 10, 15, '#');
  };
  const island = x => { b.fill(x, x + 2, 8, 13, 'r'); b.cp(x + 1, 8); };
  const pillar = x => b.fill(x, x + 1, 4, 11, 'r');
  b.fill(124, 439, 0, 15, '.');
  b.ground(124, 143); b.cp(133); b.enemy('krab', 138); b.coins(134, 136, 8); b.deco('palm', 133); b.deco('palm', 141);
  sea(144, 199); pillar(156); island(167); pillar(180);
  b.enemy('ryba', 152, 12); b.enemy('ryba', 174, 11); b.enemy('ryba', 188, 12); b.enemy('meduza', 162, 11); b.enemy('meduza', 185, 11);
  b.air(158, 13); b.air(176, 13);
  [[150, 13], [153, 11], [156, 12], [157, 12], [163, 10], [172, 13], [180, 12], [181, 12], [190, 11]].forEach(([x, y]) => b.coin(x, y));
  b.water(144, 199, 9, 13);
  b.ground(200, 209); b.cp(201); b.enemy('krab', 205); b.coins(203, 205, 8); b.deco('palm', 201); b.deco('palm', 208);
  sea(210, 283); island(215); b.sign(217, TXT.tunnel, 8); b.fill(221, 254, 0, 11, 'r'); island(259);
  b.enemy('meduza', 266, 11); b.enemy('ryba', 272, 12); b.air(264, 13);
  [225, 230, 235, 240, 245, 250].forEach((x, i) => b.coin(x, i % 2 ? 12 : 13)); b.coin(268, 12); b.coin(276, 13);
  b.water(210, 283, 9, 13);
  b.ground(284, 295); b.cp(285); b.enemy('krab', 291); b.coins(288, 290, 8); b.deco('palm', 286); b.deco('palm', 294);
  sea(296, 389); [308, 333, 358].forEach(pillar); [320, 345, 368].forEach(island);
  [[302, 12], [314, 11], [327, 12], [339, 11], [352, 12], [375, 12]].forEach(([x, y]) => b.enemy('ryba', x, y));
  [[311, 11], [337, 10], [362, 11], [380, 11]].forEach(([x, y]) => b.enemy('meduza', x, y));
  [316, 341, 365].forEach(x => b.air(x, 13));
  for (let x = 300; x <= 386; x += 4) if (L.map[11 + (x % 3)][x] === '.') b.coin(x, 11 + (x % 3));
  b.water(296, 389, 9, 13);
  b.item('star', 170, 12); b.item('heart', 260, 7); b.item('gem', 345, 7); b.item('gem', 168, 7);
  return extend(L, b, 390, [['flat', 10], ['tramp'], ['crumble'], ['end']]);
}

// ---------------------------------------------------------------- 4. JESKYNĚ
function level4() {
  const L = newLevel('JESKYNĚ', 'cave', 480, 12, 9), b = builder(L);
  b.ground(0, 141); b.fill(0, 141, 0, 0, 'r');
  b.sign(3, TXT.cave);
  b.coins(6, 8, 8);
  b.enemy('netopyr', 10, 5);
  b.set(14, 8, '^'); b.set(15, 8, '^'); b.coin(14, 6); b.coin(15, 6);
  b.sign(17, TXT.samy);
  b.fill(20, 21, 1, 8, 'X');
  b.cp(24);
  b.sign(26, TXT.ivanka);
  b.fill(28, 33, 1, 6, 'r'); b.enemy('medved', 30); b.coins(32, 33, 8);
  b.cp(35);
  b.sign(37, TXT.shaft);
  b.fill(41, 53, 3, 8, 'r'); b.coins(43, 51, 2);
  b.cp(56);
  b.fill(59, 66, 9, 10, '.'); b.water(59, 66, 9, 10); b.enemy('ryba', 62, 10); b.coins(60, 65, 10);
  b.sign(69, TXT.miroShoot);
  b.fill(72, 79, 1, 6, 'r'); b.enemy('bodlak', 75); b.coins(73, 74, 8); b.coins(77, 79, 8);
  b.cp(82);
  b.sign(84, TXT.miroPush);
  b.fill(87, 98, 1, 6, 'r'); b.boulder(89, 7); b.fill(95, 96, 9, 10, '.'); b.fill(95, 96, 10, 10, '^'); b.coins(97, 98, 8);
  b.cp(101);
  b.enemy('netopyr', 105, 5); b.enemy('netopyr', 112, 4);
  b.set(108, 8, '^'); b.set(109, 8, '^');
  b.fill(115, 115, 3, 8, 'H'); b.fill(116, 120, 3, 3, '='); b.coins(116, 120, 2);
  b.enemy('jezek', 124);
  b.coins(126, 128, 8);
  [5, 23, 38, 58, 70, 103, 118, 130].forEach(x => b.deco('crystal', x));
  [12, 34, 67, 100, 122].forEach(x => b.deco('stalagmite', x));
  return extend(L, b, 131, [['flat', 8], ['bats'], ['seviWall', 'r'], ['spikes'], ['bear'], ['pond'], ['thistle'], ['boulderHole'], ['crumble'],
    ['samyWall'], ['platforms'], ['bats'], ['pit', 3], ['tramp'], ['chasm'], ['flat', 10], ['movers'], ['bear'], ['stairs'], ['thistle'], ['spikes'],
    ['seviWall', 'r'], ['bats'], ['samyWall'], ['boulderStep'], ['pond'], ['flat', 10], ['platforms'], ['end']]);
}

// ---------------------------------------------------------------- 5. HORY
function level5() {
  const L = newLevel('HORY', 'snow', 440, 12, 9), b = builder(L);
  b.ground(0, 22); b.ground(25, 89); b.ground(107, 129);
  b.sign(3, TXT.snow);
  b.coins(6, 8, 7);
  b.enemy('tucnak', 11);
  b.fill(14, 22, 9, 9, 'i'); b.coin(23, 7); b.coin(24, 7);         // klouzačka a jáma
  b.cp(26);
  b.sign(28, TXT.ivanka);
  b.fill(30, 35, 0, 6, 'r'); b.enemy('ledni', 32); b.coins(34, 35, 8);
  b.cp(38);
  b.sign(40, TXT.sevi);
  b.fill(44, 45, 3, 8, 'i'); b.coins(44, 45, 2); b.coins(44, 45, 1);
  b.cp(48);
  b.fill(50, 60, 9, 9, 'i'); b.enemy('tucnak', 53); b.enemy('tucnak', 58); b.coins(51, 59, 7);
  b.sign(61, TXT.samy);
  b.fill(64, 65, 0, 8, 'X');
  b.cp(68);
  b.sign(70, TXT.miroPush);
  b.fill(72, 83, 0, 6, 'r'); b.boulder(74, 7); b.fill(80, 81, 9, 10, '.'); b.fill(80, 81, 10, 10, '^'); b.coins(82, 83, 8);
  b.cp(86);
  b.sign(88, TXT.terezka);
  [[92, 6], [94, 5], [96, 4], [98, 4], [100, 4], [102, 5], [104, 6]].forEach(([x, y]) => b.coin(x, y));
  b.cp(109);
  b.enemy('tucnak', 113);
  b.fill(115, 115, 6, 8, 'H'); b.fill(116, 119, 6, 6, '='); b.coins(116, 119, 5);
  [2, 12, 27, 37, 47, 62, 87, 110, 120].forEach(x => b.deco('pineSnow', x));
  [8, 42, 66, 117].forEach(x => b.deco('snowman', x));
  return extend(L, b, 122, [['flat', 8], ['ice'], ['bear', 'ledni'], ['crumble'], ['platforms'], ['seviWall', 'i'], ['tramp'], ['flat', 8], ['samyWall'], ['lift'], ['ice'],
    ['boulderHole'], ['chasm'], ['flat', 10], ['bear', 'ledni'], ['stairs'], ['ice'], ['spikes'], ['boulderStep'], ['samyWall'], ['ice'],
    ['chasm'], ['platforms'], ['flat', 10], ['end']]);
}

// ---------------------------------------------------------------- 6. VĚŽ (šplhání nahoru)
function level6() {
  const R = 72, GR = 69, L = newLevel('VĚŽ', 'tower', 30, R, GR), b = builder(L);
  b.fill(0, 0, 0, R - 1, 'S'); b.fill(29, 29, 0, R - 1, 'S'); b.ground(1, 28);
  b.sign(4, TXT.tower); b.coins(6, 9, GR - 1);
  b.set(27, GR - 1, 'T'); b.sign(23, TXT.tramp);               // trampolína hned na začátku
  const rowOf = k => k < 0 ? GR : 64 - 5 * k;
  for (let k = 0; k <= 12; k++) {
    const row = rowOf(k), below = rowOf(k - 1), right = k % 2 === 0;
    const t0 = right ? 12 : 3, t1 = right ? 26 : 17;            // terasa
    const ladder = right ? 11 : 18;                            // žebřík z nižšího patra
    if (k === 12) b.fill(3, 26, row, row, 'S'); else b.fill(t0, t1, row, row, 'S');
    b.fill(ladder, ladder, row, below - 1, 'H');
    if (k === 12) break;
    const mid = right ? 14 : 13, arrive = right ? 12 : 17;
    if (k % 2 === 0) b.cp(arrive, row);
    switch (k % 6) {
      case 0: b.coins(t0 + 3, t1 - 3, row - 1); b.enemy('jezek', right ? 22 : 7, row); break;
      case 1: b.fill(mid, mid + 1, row - 3, row - 1, 'X'); b.coins(t0 + 1, t0 + 3, row - 1); break;
      case 2: b.enemy('bodlak', mid + 1, row); b.coins(mid - 1, mid + 3, row - 3); break;
      case 3: b.set(right ? 24 : 5, row - 1, 'T'); b.item('gem', right ? 27 : 1, row - 9); b.coins(right ? 23 : 4, right ? 25 : 6, row - 1); break;
      case 4: b.fill(right ? 27 : 1, right ? 28 : 2, row, row, 'C'); b.item('heart', right ? 27 : 2, row - 1); b.coins(t0 + 2, t1 - 2, row - 1); break;
      case 5: b.enemy('netopyr', right ? 20 : 9, row - 3); b.coins(t0 + 2, t1 - 2, row - 1); break;
    }
    // odměny v bočních šachtách pro Seviho a Terezku
    b.coin(right ? 27 : 1, row - 2); b.coin(right ? 28 : 2, row - 3);
  }
  b.mover(1, 49, 2, 'y', -30, 12);                             // dlouhý výtah v levé šachtě
  b.item('star', 1, 30);
  b.coins(5, 9, 3); b.finish(20, 4);
  return L;
}

// ---------------------------------------------------------------- 7. CESTA DOMŮ
function level7() {
  const L = newLevel('CESTA DOMŮ', 'sunset', 500, 12, 9), b = builder(L);
  b.ground(0, 151);
  b.sign(3, TXT.last);
  b.coins(6, 8, 7);
  b.enemy('jezek', 9);
  b.sign(13, TXT.croc);
  b.fill(16, 25, 9, 10, '.'); b.water(16, 25, 9, 10); b.enemy('krokodyl', 19, 9); b.coins(18, 23, 7);
  b.cp(28);
  b.fill(31, 35, 0, 6, 'r'); b.enemy('medved', 33); b.coins(34, 35, 8);
  b.cp(37);
  b.fill(41, 42, 0, 8, 'X');
  b.enemy('jezek', 46);
  b.fill(50, 57, 0, 6, 'r'); b.enemy('bodlak', 53); b.coins(55, 57, 8);
  b.cp(60);
  b.sign(62, TXT.step);
  b.boulder(64, 7);
  b.fill(70, 71, 5, 8, 'S'); b.coins(70, 71, 4);
  b.enemy('jezek', 76);
  b.cp(80);
  b.sign(81, TXT.terezka);
  b.fill(84, 100, 9, 11, '.');
  [[86, 6], [88, 5], [90, 4], [92, 4], [94, 4], [96, 5], [98, 6]].forEach(([x, y]) => b.coin(x, y));
  b.cp(103);
  b.enemy('netopyr', 108, 5);
  b.fill(110, 110, 6, 8, 'H'); b.fill(111, 114, 6, 6, '='); b.coins(111, 114, 5);
  b.enemy('jezek', 118);
  b.coins(122, 125, 8);
  b.enemy('jezek', 128);
  [[1, 'tree'], [13, 'cherry'], [29, 'tree'], [45, 'cherry'], [66, 'tree'], [77, 'cherry'], [104, 'tree'], [120, 'cherry'], [133, 'tree'], [146, 'cherry']].forEach(([x, t]) => b.deco(t, x));
  [8, 38, 61, 106, 126, 144].forEach(x => b.deco('bush', x));
  return extend(L, b, 130, [['flat', 10], ['pond', true], ['tramp'], ['thistle'], ['bear'], ['movers'], ['platforms'], ['boulderHole'], ['lift'], ['seviWall'], ['crumble'], ['samyWall'],
    ['chasm'], ['bats'], ['stairs'], ['pond', true], ['spikes'], ['boulderStep'], ['flat', 10], ['thistle'], ['bear'], ['pit', 3],
    ['samyWall'], ['chasm'], ['platforms'], ['seviWall'], ['pond'], ['flat', 10], ['flat', 10], ['end', true]]);
}

// ---------------------------------------------------------------- 7. ZÁVOD MOTOKÁR
function levelKart() {
  const L = newLevel('ZÁVOD', 'race', 400, 12, 9), b = builder(L), G0 = 9;
  L.kart = true;
  let x = 0;
  const road = (len, top = G0) => { b.ground(x, x + len - 1, top); x += len; };
  const coinRow = (x0, x1, y, step = 2) => { for (let i = x0; i <= x1; i += step) b.coin(i, y); };
  const arc = (x0, w, h, base = G0 - 1) => { for (let i = 0; i <= w; i++) b.coin(x0 + i, base - Math.round(h * Math.sin(Math.PI * i / w))); };
  const gap = w => { arc(x - 1, w + 1, 3); x += w; };
  const pads = (dx, n, c, row = G0 - 1) => { for (let i = 0; i < n; i++) b.set(x + dx + i, row, c); };
  const cone = dx => b.enemy('kuzel', x + dx);
  const deco = (dx, t) => b.deco(t, x + dx);

  const bridge = (x0, len) => b.fill(x0, x0 + len - 1, G0 - 2, G0 - 2, '=');   // horní souběžná cesta

  b.sign(3, TXT.kart); deco(1, 'tyres'); deco(10, 'tree'); coinRow(9, 23, G0 - 1); road(26);
  gap(2); cone(5); cone(10); deco(7, 'bush'); coinRow(x + 1, x + 13, G0 - 1, 3); road(15);
  pads(2, 2, '>'); coinRow(x + 6, x + 15, G0 - 3); deco(12, 'tyres'); road(17);
  b.sign(x + 1, TXT.ramp); b.set(x + 7, G0 - 1, 'J'); road(8);
  arc(x - 1, 6, 4); b.item('gem', x + 2, G0 - 7); x += 5; deco(6, 'tree'); road(12);
  // 1. souběžná cesta: nahoře most se zlaťáky, dole kužely a malá díra
  b.sign(x + 1, TXT.fork); bridge(x + 5, 30); coinRow(x + 6, x + 34, G0 - 3); b.item('gem', x + 20, G0 - 5);
  cone(10); road(14); gap(2); cone(5); cone(12); deco(16, 'tyres'); road(22);
  // nízká plošina
  b.set(x + 4, G0 - 1, 'J'); road(5);
  coinRow(x + 1, x + 10, G0 - 3); road(12, G0 - 2); deco(8, 'tyres'); road(10);
  gap(3); cone(3); cone(7); road(11);
  b.item('heart', x + 6, G0 - 4); deco(2, 'bush'); road(12);
  gap(2); road(4); gap(2); coinRow(x, x + 10, G0 - 1); deco(9, 'tree'); road(13);
  pads(2, 2, '>'); b.set(x + 9, G0 - 1, 'J'); road(10);
  arc(x - 1, 7, 4); x += 6; road(14);
  // 2. souběžná cesta: nahoře superhvězda, dole kužely
  b.sign(x + 1, TXT.fork); bridge(x + 4, 26); b.item('star', x + 16, G0 - 4); coinRow(x + 5, x + 29, G0 - 3, 3);
  cone(9); cone(15); cone(21); coinRow(x + 6, x + 28, G0 - 1, 4); road(34);
  pads(2, 2, '>'); coinRow(x + 4, x + 16, G0 - 1); deco(20, 'tyres'); b.finish(x + 14); road(34);
  b.fill(x - 1, x - 1, 0, G0 - 1, 'r');
  L.W = x; L.map = L.map.map(r => r.slice(0, x));
  return L;
}

const LEVELS = [level1, level2, level3, level4, level5, level6, levelKart, level7];
const LEVEL_NAMES = ['ZAHRADA', 'LES', 'MOŘE', 'JESKYNĚ', 'HORY', 'VĚŽ', 'ZÁVOD', 'DOMŮ'];
