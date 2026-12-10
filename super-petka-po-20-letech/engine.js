'use strict';
// =====================================================================
//  Herní logika: stav, fyzika, superschopnosti, nepřátelé
// =====================================================================
const W = 320, H = 180;
const GRAV = 900, MAXFALL = 320, ACC = 800, FRIC = 900, AIRFRIC = 250;
const CLIMB_V = 70, WATER_JUMP = -260, BUBBLE_TIME = 5, BUBBLE_V = 80, CHUTE_FALL = 70, CHUTE_V = 95;
const STEP = 1 / 120;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const approach = (v, t, d) => v < t ? Math.min(t, v + d) : Math.max(t, v - d);
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

const SOLID = { '#': 1, 'S': 1, 'X': 1, 'r': 1, 'i': 1 };
const EN = {
  jezek:    { w: 14, h: 10, walk: 30, stomp: true, ram: true, animal: true },
  krab:     { w: 14, h: 9,  walk: 45, stomp: true, ram: true, animal: true },
  tucnak:   { w: 12, h: 12, walk: 34, stomp: true, ram: true, animal: true },
  bodlak:   { w: 10, h: 30, hp: 2, solid: true },
  ryba:     { w: 14, h: 7,  swim: 40, animal: true },
  meduza:   { w: 10, h: 10, animal: true },
  netopyr:  { w: 14, h: 6,  fly: 42, stomp: true, animal: true },
  medved:   { w: 16, h: 26, solid: true, big: true, animal: true },
  ledni:    { w: 16, h: 26, solid: true, big: true, animal: true },
  krokodyl: { w: 36, h: 9,  swim: 25, big: true, animal: true },
  kuzel:    { w: 8,  h: 8,  cone: true }                       // kužel na závodní dráze
};

let G = null, LV = null;
const keys = { left: false, right: false, up: false, down: false, jump: false };
let jumpPressed = false, powerPressed = false;

// ---------------------------------------------------------------- dlaždice
const tile = (tx, ty) => (tx < 0 || tx >= LV.W) ? 'r' : (ty < 0 || ty >= LV.R) ? '.' : LV.map[ty][tx];
const isWater = (x, y) => tile(Math.floor(x / T), Math.floor(y / T)) === 'w';
const isLadder = (tx, ty) => tile(tx, ty) === 'H';
const isOneWay = (tx, ty) => {
  const c = tile(tx, ty);
  if (c === 'C') { const s = G.crumble[tx + ',' + ty]; return !(s && s.off > 0); }
  return c === '=' || (c === 'H' && tile(tx, ty - 1) !== 'H');
};
const oneWayAt = (x, y) => isOneWay(Math.floor(x / T), Math.floor(y / T));

function eachSolid(bx, fn, ignore) {
  const tx0 = Math.floor(bx.x / T), tx1 = Math.floor((bx.x + bx.w - 0.001) / T);
  const ty0 = Math.floor(bx.y / T), ty1 = Math.floor((bx.y + bx.h - 0.001) / T);
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
    const c = tile(tx, ty);
    let b = null;
    if (SOLID[c]) b = { x: tx * T, y: ty * T, w: T, h: T };
    else if (c === 'l') b = { x: tx * T, y: ty * T, w: T, h: 8 };
    else if (c === 'T') b = { x: tx * T, y: ty * T + 8, w: T, h: 8 };
    if (b && overlap(bx, b)) fn(b, c, tx, ty);
  }
  for (const bo of G.boulders) if (bo !== ignore && !bo.gone && overlap(bx, bo)) fn(bo, 'B');
  for (const e of G.enemies) if (e.k.solid && !e.dead && !e.friend && overlap(bx, e)) fn(e, 'E');   // bodlák a medvěd jsou pevná překážka
}
function boxFree(bx, ignore) { let free = true; eachSolid(bx, () => { free = false; }, ignore); return free; }
function pointSolid(x, y) {
  const tx = Math.floor(x / T), ty = Math.floor(y / T), c = tile(tx, ty);
  if (SOLID[c]) return true;
  if (c === 'l' && y - ty * T < 8) return true;
  if (c === 'T' && y - ty * T >= 8) return true;
  for (const bo of G.boulders) if (!bo.gone && x >= bo.x && x < bo.x + bo.w && y >= bo.y && y < bo.y + bo.h) return true;
  return false;
}

// ---------------------------------------------------------------- start úrovně
function makePlayer(ci, cx, bottom) {
  const c = CHARS[ci];
  return { ci, x: cx - c.w / 2, y: bottom - c.h, w: c.w, h: c.h, vx: 0, vy: 0, onGround: true, climb: false, ladderX: 0,
           face: 1, jumps: 0, coyote: 0, buffer: 0, jumpHeld: false, inv: 0, walkT: 0, bubble: 0, bubbleReady: true,
           air: c.air, inWater: false, headUnder: false, leapT: 0, shootCd: 0, shootT: 0, pushing: false, star: 0, ride: null };
}
function spawnEnemy(d) {
  const k = EN[d.type];
  const e = { type: d.type, k, w: k.w, h: k.h, hp: k.hp || 1, dead: 0, hitT: 0, vx: 0, x: d.x * T + (T - k.w) / 2, y: 0, ph: (d.x * 7) % 6 };
  if (k.walk) { e.y = d.row * T - k.h; e.vx = -k.walk; }
  else if (k.solid || k.cone) e.y = d.row * T - k.h;
  else if (d.type === 'ryba') { e.y = d.row * T + 4; e.vx = -k.swim; }
  else if (d.type === 'krokodyl') { e.y = d.row * T - 4; e.vx = -k.swim; }
  else if (d.type === 'meduza') { e.baseY = d.row * T; e.y = e.baseY; }
  else if (d.type === 'netopyr') { e.baseY = d.row * T; e.y = e.baseY; e.x0 = e.x; e.vx = -k.fly; }
  return e;
}
function startLevel(li, opts = {}) {
  LV = LEVELS[li](); LV.index = li;
  let enemies = LV.enemies;
  if (opts.keep) enemies = enemies.filter(e => opts.keep.includes(e.type));
  G = {
    li, state: 'play', hearts: 3, coinsGot: 0, t: 0, intro: opts.test ? 0 : 2.4,
    coinsTotal: LV.coins.length + LV.items.filter(i => i.type === 'gem').length * 5,
    shake: 0, toast: null, magic: 0, deaths: 0, broken: 0, camX: 0, camY: 0, bullets: [], particles: [], bombs: [], crumble: {},
    items: LV.items.map(i => ({ type: i.type, x: i.x * T + 3, y: i.y * T + 3, got: false })),
    movers: LV.movers.map(m => ({ x: m.x * T, y: m.y * T, x0: m.x * T, y0: m.y * T, w: m.w * T, h: 8, axis: m.axis, amp: m.amp * T, period: m.period, dx: 0, dy: 0, mover: true })),
    coins: LV.coins.map(c => ({ x: c.x, y: c.y, got: false })),
    enemies: enemies.map(spawnEnemy),
    boulders: LV.boulders.map(b => ({ x: b.x * T, y: b.y * T, w: 32, h: 32, vy: 0, gone: false })),
    airs: LV.airs.map(a => ({ x: a.x * T + 3, y: a.y * T + 3, t: 0 }))
  };
  const sx = opts.at != null ? opts.at : 1, row = opts.row != null ? opts.row : LV.GR;
  G.cp = { x: sx, row };
  G.p = makePlayer(opts.c != null ? opts.c : 0, sx * T + T / 2, row * T);
  if (LV.kart) {
    G.p = makeKart(G.p.ci, sx * T + T / 2, row * T);
    G.intro = opts.test ? 0 : 1.4; G.count = opts.test ? 0 : 4.4; G.goT = 0; G.place = 0;
    G.safe = []; G.safeT = 0;
    G.rivals = [{ x: G.p.x - 30, base: 124, ph: 0, body: '#3fbf4f', helmet: '#ffe066' },
                { x: G.p.x - 60, base: 136, ph: 2, body: '#ff8a1f', helmet: '#3f7fff' }]
      .map(r => Object.assign(r, { y: row * T - KART_H, vy: 0, onGround: true, walkT: 0, done: false }));
  }
  G.camX = clamp(G.p.x - W * 0.42, 0, LV.W * T - W);
  G.camY = clamp(G.p.y + G.p.h / 2 - H * 0.6, 0, LV.R * T - H);
  if (!opts.test && !LV.kart) G.toast = { lines: typeof isTouch !== 'undefined' && isTouch
    ? ['ŤUKNI NAHOŘE NA HRDINU = PŘEPNI', 'HVĚZDA = SUPERSCHOPNOST']
    : ['1-5 = PŘEPNI HRDINU', 'ŠIPKY = CHŮZE, MEZERNÍK = SKOK', 'X = SUPERSCHOPNOST'], t: 4.5 };
  jumpPressed = false; powerPressed = false;
  for (const k in keys) keys[k] = false;
  if (typeof renderLevel === 'function' && !opts.noRender) renderLevel();
}

// ---------------------------------------------------------------- efekty
function particle(x, y, vx, vy, life, col, s) { if (G.particles.length < 400) G.particles.push({ x, y, vx, vy, life, max: life, col, s }); }
function hearts(x, y, n) { for (let k = 0; k < n; k++) G.particles.push({ x: x + (Math.random() - .5) * 16, y, vx: (Math.random() - .5) * 20, vy: -20 - Math.random() * 25, life: 1, max: 1, img: 'heart' }); }
function floatText(txt, x, y, col) { G.particles.push({ x, y, vx: 0, vy: -25, life: 1.1, max: 1.1, col, txt }); }
function toast(lines) { G.toast = { lines, t: 1.8 }; }
const MAGIC_TIME = 1.6, PUNCH_TIME = 0.28;
function burst(x, y, n, cols, sp = 120) { for (let k = 0; k < n; k++) particle(x, y, (Math.random() - .5) * sp, (Math.random() - .7) * sp, 0.5, cols[k % cols.length], 2); }

// ---------------------------------------------------------------- superschopnosti
function usePower(p, c) {
  const cx = p.x + p.w / 2;
  if (c.id === 'miro') {
    if (p.shootCd > 0 || p.climb) return;
    p.shootCd = 0.5; p.shootT = 0.25;
    const gx = p.face > 0 ? p.x + p.w + 6 : p.x - 6, gy = p.y + 14;
    for (const vy of [-35, 0, 35]) G.bullets.push({ x: gx, y: gy, vx: p.face * 280, vy, life: 0.3 });
    burst(gx, gy, 6, ['#ffe066', '#ffffff'], 80);
    G.shake = Math.max(G.shake, 0.08);
  } else if (c.id === 'duro') {
    if (p.bubble > 0) { popBubble(p); return; }
    if (p.inWater) return;
    if (!p.bubbleReady) { toast(['Další pirueta', 'až po dopadu na zem.']); return; }
    p.bubble = BUBBLE_TIME; p.bubbleReady = false; p.climb = false; p.vy = Math.min(p.vy, 0) * 0.3;
    floatText('PIRUETA!', cx, p.y - 10, '#ffffff');
  } else if (c.id === 'zofka') {                       // kamarádka zvířátek
    let n = 0, plant = false;
    for (const e of G.enemies) {
      if (e.dead || e.friend) continue;
      if (Math.hypot(e.x + e.w / 2 - cx, e.y + e.h / 2 - (p.y + p.h / 2)) > 72) continue;
      if (!e.k.animal) { plant = true; continue; }
      e.friend = true; n++;
      hearts(e.x + e.w / 2, e.y - 4, 5);
      floatText('KAMARÁD!', e.x + e.w / 2, e.y - 14, '#ff9ccc');
    }
    if (n) {                                            // zázrak jen když se skamarádí se zvířátkem
      hearts(cx, p.y - 2, 4);
      G.magic = MAGIC_TIME;
      for (let k = 0; k < 40; k++) { const a = k / 40 * Math.PI * 2; particle(cx, p.y + 8, Math.cos(a) * 110, Math.sin(a) * 110 - 50, 1.1, ['#fff6a8', '#ffffff', '#ff9ccc', '#ffd84a', '#7fd8ff', '#c08cff'][k % 6], 2); }
    }
    else toast(plant ? ['Bodlák není zvířátko!', 'Na něj platí MIRO.'] : ['Žádné zvířátko', 'tu není.']);
  } else if (c.id === 'mato') {                         // rána pěstí: zeď i nepřítel před ním
    if (p.shootCd > 0 || p.climb) return;
    p.shootCd = 0.35; p.shootT = PUNCH_TIME;
    const fx = p.face > 0 ? p.x + p.w + 6 : p.x - 6, fy = p.y + 12;
    G.shake = Math.max(G.shake, 0.12);
    for (let k = 0; k < 10; k++) particle(fx + p.face * 4, fy, p.face * (40 + Math.random() * 90), (Math.random() - .5) * 120, 0.35, k % 2 ? '#ffffff' : '#ffd84a', 2);
    let hit = false;
    for (const dy of [-6, 0, 6]) { const tx = Math.floor(fx / T), ty = Math.floor((fy + dy) / T); if (tile(tx, ty) === 'X') { smash(tx, ty); hit = true; break; } }
    for (const e of G.enemies) {
      if (e.dead || e.friend || fx < e.x - 4 || fx > e.x + e.w + 4 || fy < e.y - 8 || fy > e.y + e.h + 8) continue;
      if (e.k.big) floatText('NIC!', e.x + e.w / 2, e.y - 8, '#ffffff'); else kill(e);
      hit = true;
    }
    floatText(hit ? 'BUCH!' : 'SVALY!', cx, p.y - 8, '#ffd84a');
  } else if (c.id === 'stevo') {                         // bomby – na zemi, ve skoku i na padáku
    if (p.shootCd > 0 || p.climb || p.inWater || G.bombs.length >= 3) return;
    p.shootCd = 0.4;
    G.bombs.push({ x: cx + p.face * 7, y: p.y + 8, vx: p.face * 150 + p.vx * 0.3, vy: p.onGround ? -170 : -40, fuse: 1.1 });
  }
}
function explode(x, y) {
  const R = 34;
  G.shake = Math.max(G.shake, 0.3);
  for (let k = 0; k < 26; k++) { const a = k / 26 * Math.PI * 2, s = 60 + Math.random() * 120; particle(x, y, Math.cos(a) * s, Math.sin(a) * s - 40, 0.5, ['#ffe066', '#ff8a1f', '#ff4b2b', '#ffffff', '#7a7a8a'][k % 5], 3); }
  floatText('BUM!', x, y - 14, '#ffe066');
  for (const e of G.enemies) {
    if (e.dead || e.friend || Math.hypot(e.x + e.w / 2 - x, e.y + e.h / 2 - y) > R + Math.max(e.w, e.h) / 2) continue;
    if (e.k.big) floatText('NIC!', e.x + e.w / 2, e.y - 8, '#ffffff'); else kill(e);
  }
  for (let ty = Math.floor((y - R) / T); ty <= Math.floor((y + R) / T); ty++)
    for (let tx = Math.floor((x - R) / T); tx <= Math.floor((x + R) / T); tx++)
      if (tile(tx, ty) === 'X' && Math.hypot(tx * T + 8 - x, ty * T + 8 - y) < R + 8) smash(tx, ty);
}
function updateBombs(dt) {
  for (const bm of G.bombs) {
    bm.fuse -= dt; bm.vy = Math.min(bm.vy + 700 * dt, 300);
    const nx = bm.x + bm.vx * dt;
    if (pointSolid(nx, bm.y)) { if (tile(Math.floor(nx / T), Math.floor(bm.y / T)) === 'X') bm.fuse = 0; bm.vx = -bm.vx * 0.5; } else bm.x = nx;
    const ny = bm.y + bm.vy * dt;
    if (pointSolid(bm.x, ny + 3) || (bm.vy > 0 && oneWayAt(bm.x, ny + 3) && !oneWayAt(bm.x, bm.y + 2))) { bm.vy = -bm.vy * 0.35; bm.vx *= 0.7; } else bm.y = ny;
    if (isWater(bm.x, bm.y)) { bm.fuse = -1; bm.fizzle = true; for (let k = 0; k < 5; k++) particle(bm.x, bm.y, (Math.random() - .5) * 30, -20 - Math.random() * 30, 0.4, '#dff6ff', 2); continue; }
    if (G.enemies.some(e => !e.dead && !e.friend && bm.x > e.x - 3 && bm.x < e.x + e.w + 3 && bm.y > e.y - 3 && bm.y < e.y + e.h + 3)) bm.fuse = 0;
    if (bm.fuse <= 0) explode(bm.x, bm.y);
    if (bm.y > LV.R * T + 20) bm.fuse = -1;
  }
  G.bombs = G.bombs.filter(b => b.fuse > 0);
}
function updateMovers(dt) {
  for (const m of G.movers) {
    const ph = (G.t / m.period) % 1, raw = ph < 0.5 ? ph * 2 : 2 - ph * 2, s = clamp((raw - 0.1) / 0.8, 0, 1);   // na koncích chvilku počká
    const nx = m.axis === 'x' ? m.x0 + m.amp * s : m.x0, ny = m.axis === 'y' ? m.y0 + m.amp * s : m.y0;
    m.dx = nx - m.x; m.dy = ny - m.y; m.x = nx; m.y = ny;
  }
  const p = G.p;
  if (p.ride && p.ride.mover && p.onGround) {
    const nx = p.x + p.ride.dx;
    if (boxFree({ x: nx, y: p.y, w: p.w, h: p.h })) p.x = nx;
    p.y = p.ride.y - p.h;
  }
}
function updateItems(dt) {
  const p = G.p;
  for (const it of G.items) {
    if (it.got || !overlap(p, { x: it.x, y: it.y, w: 10, h: 10 })) continue;
    it.got = true;
    if (it.type === 'heart') { G.hearts = Math.min(5, G.hearts + 1); floatText('+1 ŽIVOT', it.x + 5, it.y - 6, '#ff9ccc'); hearts(it.x + 5, it.y, 4); }
    else if (it.type === 'gem') { G.coinsGot += 5; floatText('+5', it.x + 5, it.y - 6, '#9fefff'); burst(it.x + 5, it.y + 5, 10, ['#3fd0ff', '#ffffff'], 120); }
    else if (it.type === 'star') { p.star = 8; floatText('SUPERHVĚZDA!', it.x + 5, it.y - 8, '#ffe066'); burst(it.x + 5, it.y + 5, 16, ['#ffe066', '#ff8a1f', '#ffffff'], 160); }
  }
  for (const key in G.crumble) {                         // rozplývající se obláčky
    const s = G.crumble[key];
    if (s.off > 0) { s.off -= dt; if (s.off <= 0) { s.off = 0; s.t = 0; } }
    else if (s.t > 0 && !s.touched) s.t = Math.max(0, s.t - dt * 0.5);
    s.touched = false;
  }
  if (p.onGround) {
    const ty = Math.floor((p.y + p.h + 1) / T);
    for (let tx = Math.floor(p.x / T); tx <= Math.floor((p.x + p.w - 0.01) / T); tx++) {
      if (tile(tx, ty) !== 'C') continue;
      const key = tx + ',' + ty, s = G.crumble[key] || (G.crumble[key] = { t: 0, off: 0 });
      if (s.off > 0) continue;
      s.t += dt; s.touched = true;
      if (s.t > 0.5) { s.off = 3; s.t = 0; for (let k = 0; k < 8; k++) particle(tx * T + 8, ty * T + 4, (Math.random() - .5) * 80, Math.random() * 40, 0.5, '#ffffff', 3); }
    }
  }
}
function popBubble(p) {
  p.bubble = 0; p.vy = Math.min(p.vy, 0);
  const cx = p.x + p.w / 2, cy = p.y + p.h / 2;
  for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; particle(cx + Math.cos(a) * 16, cy + Math.sin(a) * 16, Math.cos(a) * 60, Math.sin(a) * 60, 0.35, '#dff6ff', 2); }
}
function switchTo(i) {
  if (!G || G.state !== 'play' || i < 0 || i > 4 || i === G.p.ci) return;
  if (G.p.kart) {                                        // v motokáře se jen vystřídá řidič
    G.p.ci = i; burst(G.p.x + 11, G.p.y, 10, [CHARS[i].color, '#ffffff']); floatText(CHARS[i].name, G.p.x + 11, G.p.y - 16, CHARS[i].color);
    return;
  }
  const p = G.p, c = CHARS[i], old = CHARS[p.ci];
  const nb = { x: p.x + p.w / 2 - c.w / 2, y: p.y + p.h - c.h, w: c.w, h: c.h };
  if (!boxFree(nb)) { toast(['Tady se ' + c.name, 'nevejde!']); return; }
  if (p.bubble > 0) popBubble(p);
  const airFrac = clamp(p.air / old.air, 0, 1);
  Object.assign(p, nb);
  p.ci = i; p.air = c.air * airFrac;
  p.jumps = p.onGround ? 0 : 1;
  burst(p.x + p.w / 2, p.y + p.h / 2, 12, [c.color, '#ffffff']);
  floatText(c.name, p.x + p.w / 2, p.y - 8, c.color);
}

// ---------------------------------------------------------------- zranění, smrt
function hurt(dir) {
  const p = G.p;
  if (p.inv > 0 || p.star > 0) return;
  if (p.bubble > 0) { popBubble(p); p.inv = 0.6; return; }
  G.hearts--; p.inv = 1.2; p.vy = -180; p.vx = dir * 120; p.climb = false;
  if (G.hearts <= 0) G.state = 'over';
}
function lose(msg) {
  G.deaths++; G.hearts--;
  if (G.hearts <= 0) { G.state = 'over'; return; }
  if (msg) toast([msg]);
  const ci = G.p.ci;
  if (G.p.kart) {                                        // motokára se vrátí kousek před díru
    const s = G.safe[0] || { x: G.cp.x * T, y: G.cp.row * T - KART_H };
    G.p = makeKart(ci, s.x + KART_W / 2, s.y + KART_H); G.p.inv = 1.2; G.safe = [];
    return;
  }
  G.p = makePlayer(ci, G.cp.x * T + T / 2, G.cp.row * T);
  G.p.inv = 1.2;
}
function kill(e) {
  e.dead = 0.001;
  burst(e.x + e.w / 2, e.y + e.h / 2, 10, ['#ffd84a', '#ffffff', '#ff8a5a']);
  floatText('BUM!', e.x + e.w / 2, e.y - 8, '#ffffff');
}
function smash(tx, ty) {
  const q = [[tx, ty]]; let n = 0;
  const g = tileCanvas && tileCanvas.getContext('2d');
  while (q.length) {
    const [x, y] = q.pop();
    if (tile(x, y) !== 'X') continue;
    LV.map[y][x] = '.'; n++;
    if (g) g.clearRect(x * T, y * T, T, T);
    if (n < 30) for (let k = 0; k < 3; k++) particle(x * T + 8, y * T + 8, (Math.random() - .5) * 180, -40 - Math.random() * 140, 0.9, k % 2 ? '#c99a6a' : '#93683f', 3);
    q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }
  G.broken += n; G.shake = 0.3;
  floatText('BUM!', tx * T + 8, ty * T - 6, '#ffffff');
}
function pushBoulder(bo, dx) {
  if (bo.vy > 1) return false;
  const nb = { x: bo.x + dx, y: bo.y, w: bo.w, h: bo.h };
  if (!boxFree(nb, bo)) return false;
  bo.x = nb.x;
  const sx = Math.round(bo.x / T) * T;            // spadne do díry, když je nad ní
  if (Math.abs(sx - bo.x) < 2.5 && boxFree({ x: sx, y: bo.y + bo.h, w: bo.w, h: 2 }, bo) && boxFree({ x: sx, y: bo.y, w: bo.w, h: bo.h }, bo)) { bo.x = sx; bo.vy = 2; }
  return true;
}

// ---------------------------------------------------------------- pohyb hráče
function movePlayerX(p, c, dt) {
  const dx = p.vx * dt; p.pushing = false;
  if (dx === 0) return;
  p.x += dx;
  let blocked = false;
  eachSolid(p, (b, type, tx, ty) => {
    if (type === 'X' && c.id === 'mato') { smash(tx, ty); return; }
    if (type === 'T' && p.onGround && p.y + p.h - b.y <= 8.5 && boxFree({ x: p.x, y: b.y - p.h, w: p.w, h: p.h })) { p.y = b.y - p.h; return; }  // nástup na trampolínu
    if (type === 'B' && (c.id === 'miro' || c.id === 'mato') && p.onGround && !p.climb) {
      const pen = dx > 0 ? (p.x + p.w) - b.x : p.x - (b.x + b.w);
      if (pushBoulder(b, pen)) { p.pushing = true; return; }
    }
    if (dx > 0) p.x = Math.min(p.x, b.x - p.w); else p.x = Math.max(p.x, b.x + b.w);
    blocked = true;
  });
  if (blocked) p.vx = 0;
}
function movePlayerY(p, c, dt) {
  const dy = p.vy * dt, prevBottom = p.y + p.h;
  p.y += dy; p.onGround = false; p.ride = null;
  if (dy > 0) {
    let land = null, ride = null, tramp = false;
    eachSolid(p, (b, type) => { if (land === null || b.y < land) { land = b.y; tramp = type === 'T'; } else if (b.y === land && type === 'T') tramp = true; });
    if (tramp && prevBottom <= land + 1) {                  // trampolína
      p.y = land - p.h; p.vy = keys.jump ? -560 : -470; p.jumps = 1; p.jumpHeld = false; p.coyote = 0;
      burst(p.x + p.w / 2, land, 6, ['#ff4b5c', '#ffffff'], 80);
      return;
    }
    if (!p.climb && p.bubble <= 0) {
      const ty = Math.floor((p.y + p.h) / T), top = ty * T;
      if (prevBottom <= top + 0.5 && p.y + p.h > top) {
        for (let tx = Math.floor(p.x / T); tx <= Math.floor((p.x + p.w - 0.01) / T); tx++)
          if (isOneWay(tx, ty)) { land = land === null ? top : Math.min(land, top); break; }
      }
      for (const e of G.enemies) {                      // kamarád krokodýl = plovoucí plošinka
        if (!e.friend || e.type !== 'krokodyl' || e.dead) continue;
        if (prevBottom <= e.y + 0.5 && p.y + p.h > e.y && p.x < e.x + e.w && p.x + p.w > e.x && (land === null || e.y <= land)) { land = e.y; ride = e; }
      }
      for (const m of G.movers) {                       // jezdící plošiny a výtahy
        if (prevBottom <= m.y + 2 && p.y + p.h > m.y && p.x < m.x + m.w && p.x + p.w > m.x && (land === null || m.y <= land)) { land = m.y; ride = m; }
      }
    }
    if (land !== null) { p.y = land - p.h; p.vy = 0; p.onGround = true; p.ride = ride; }
  } else if (dy < 0) {
    let ceil = null;
    eachSolid(p, (b, type, tx, ty) => {
      if (type === 'X' && c.id === 'mato') { smash(tx, ty); return; }
      ceil = ceil === null ? b.y + b.h : Math.max(ceil, b.y + b.h);
    });
    if (ceil !== null) { p.y = ceil; p.vy = 0; }
  }
  if (p.y < 22) { p.y = 22; p.vy = Math.max(p.vy, 0); }   // horní okraj (aby byl vidět i Števův padák)
}

function updatePlayer(dt) {
  const p = G.p, c = CHARS[p.ci];
  const st = p.star > 0 ? Object.assign({}, c, { speed: c.speed * 1.25 }) : c;
  p.inv = Math.max(0, p.inv - dt);
  if (p.star > 0) { p.star -= dt; if (Math.random() < dt * 20) particle(p.x + Math.random() * p.w, p.y + Math.random() * p.h, 0, -20, 0.4, ['#ffe066', '#ff8ccf', '#7fd8ff', '#7dff8a'][Math.floor(Math.random() * 4)], 2); }
  p.shootCd = Math.max(0, p.shootCd - dt); p.shootT = Math.max(0, p.shootT - dt); p.leapT = Math.max(0, p.leapT - dt);
  if (jumpPressed) { p.buffer = 0.12; jumpPressed = false; } else p.buffer = Math.max(0, p.buffer - dt);
  if (powerPressed) { powerPressed = false; usePower(p, c); }
  const dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
  const cx = p.x + p.w / 2;
  p.inWater = isWater(cx, p.y + p.h * 0.55);
  p.headUnder = isWater(cx, p.y + 1);
  if (p.inWater && p.bubble > 0) popBubble(p);

  // --- začátek lezení po žebříku
  if (!p.climb && p.bubble <= 0 && (keys.up || keys.down)) {
    const tx = Math.floor(cx / T);
    const feet = Math.floor((p.y + p.h - 0.01) / T), mid = Math.floor((p.y + p.h / 2) / T), below = Math.floor((p.y + p.h + 0.5) / T);
    const up = keys.up && (isLadder(tx, feet) || isLadder(tx, mid));
    const down = keys.down && p.onGround && isLadder(tx, below) && !isLadder(tx, feet);
    if (up || down) {
      p.climb = true; p.ladderX = tx; p.vx = 0; if (down) p.y += 2;
    }
  }

  if (p.bubble > 0) {                                   // Ďuro tančí piruetu
    p.bubble -= dt; p.buffer = 0; if (dir) p.face = dir;
    const tvy = (keys.up || keys.jump) ? -BUBBLE_V : keys.down ? BUBBLE_V : 0;
    p.vx = approach(p.vx, dir * BUBBLE_V, 300 * dt);
    p.vy = approach(p.vy, tvy, 300 * dt);
    if (p.bubble <= 0) popBubble(p);
  } else if (p.climb) {                                 // žebřík
    p.x = p.ladderX * T + T / 2 - p.w / 2; p.vx = 0;
    p.vy = (keys.up ? -CLIMB_V : 0) + (keys.down ? CLIMB_V : 0);
    p.jumps = 0; p.bubbleReady = true;
    if (p.buffer > 0) { p.climb = false; p.vy = st.jump * 0.85; p.buffer = 0; p.jumps = 1; p.jumpHeld = true; }
    else if (dir !== 0 && !keys.up && !keys.down) { p.climb = false; p.vx = dir * 60; p.face = dir; }
  } else if (p.inWater && p.leapT <= 0) {               // plavání
    if (dir) p.face = dir;
    p.vx = approach(p.vx, dir * st.swim, 500 * dt);
    p.jumps = 0; p.coyote = 0; p.bubbleReady = true;
    if (p.buffer > 0 && !isWater(cx, p.y + p.h * 0.3)) { p.vy = WATER_JUMP; p.buffer = 0; p.leapT = 0.3; p.jumpHeld = false; }
    else {
      let tvy = 22;
      if (keys.up || keys.jump) tvy = -st.swim * 0.9; else if (keys.down) tvy = st.swim;
      p.vy = approach(p.vy, tvy, (p.vy > tvy ? 900 : 500) * dt);
    }
  } else {                                              // běh a skoky
    const onIce = p.onGround && tile(Math.floor(cx / T), Math.floor((p.y + p.h + 1) / T)) === 'i';
    if (dir !== 0) { p.face = dir; p.vx = approach(p.vx, dir * (p.chute ? CHUTE_V : st.speed), (onIce ? 260 : ACC) * dt); }
    else p.vx = approach(p.vx, 0, (onIce ? 90 : p.onGround ? FRIC : AIRFRIC) * dt);
    if (p.onGround) { p.coyote = 0.1; p.jumps = 0; p.bubbleReady = true; } else p.coyote -= dt;
    if (p.buffer > 0) {
      if (p.coyote > 0) { p.vy = st.jump; p.coyote = 0; p.buffer = 0; p.onGround = false; p.jumps = 1; p.jumpHeld = true; }
      else if (st.jumps > 1 && p.jumps < st.jumps) {
        p.jumps = Math.max(p.jumps, 1) + 1; p.vy = st.jump * 0.95; p.buffer = 0; p.jumpHeld = true;
        for (let k = 0; k < 8; k++) particle(cx, p.y + p.h, (Math.random() - .5) * 90, Math.random() * 40, 0.35, '#ffffff', 2);
      }
    }
    if (p.jumpHeld && !keys.jump && p.vy < 0) { p.vy *= 0.5; p.jumpHeld = false; }
    if (p.vy >= 0) p.jumpHeld = false;
    p.vy = Math.min(MAXFALL, p.vy + GRAV * dt);
    p.chute = c.id === 'stevo' && !p.onGround && p.vy > 40;          // Števo: padák při každém pádu
    if (p.chute) p.vy = Math.min(p.vy, CHUTE_FALL);
  }
  if (p.climb || p.inWater || p.onGround || p.bubble > 0 || c.id !== 'stevo') p.chute = false;
  if (p.pushing) p.vx = clamp(p.vx, -45, 45);

  movePlayerX(p, c, dt);
  movePlayerY(p, c, dt);

  // --- konec lezení
  if (p.climb) {
    const feet = Math.floor((p.y + p.h - 0.01) / T);
    if (p.onGround) p.climb = false;
    else if (!isLadder(p.ladderX, feet)) {
      if (p.vy < 0 && isLadder(p.ladderX, feet + 1)) { p.y = (feet + 1) * T - p.h; p.vy = 0; p.climb = false; p.onGround = true; }
      else if (!isLadder(p.ladderX, Math.floor((p.y + p.h / 2) / T))) p.climb = false;
    }
  }
  // --- bodce
  spikes: for (let ty = Math.floor(p.y / T); ty <= Math.floor((p.y + p.h - 0.01) / T); ty++)
    for (let tx = Math.floor(p.x / T); tx <= Math.floor((p.x + p.w - 0.01) / T); tx++)
      if (tile(tx, ty) === '^' && overlap(p, { x: tx * T + 1, y: ty * T + 9, w: 14, h: 7 })) {
        if (p.inv <= 0) { hurt(p.face > 0 ? -1 : 1); p.vy = -250; }
        break spikes;
      }
  if (G.state !== 'play') return;
  // --- vzduch pod vodou
  if (p.headUnder) { p.air -= dt; if (p.air <= 0) { lose('Došel vzduch!'); return; } }
  else p.air = Math.min(st.air, p.air + dt * 6);
  // --- animace a pád
  if (p.onGround || p.inWater || p.climb) p.walkT += (Math.abs(p.vx) + (p.climb || p.inWater ? Math.abs(p.vy) : 0)) * dt;
  if (p.y > LV.R * T + 24) lose('Pozor na propasti!');
}

// ---------------------------------------------------------------- ostatní objekty
function updateBoulders(dt) {
  for (const bo of G.boulders) {
    if (bo.gone) continue;
    const inW = isWater(bo.x + 16, bo.y + 16);
    bo.vy = Math.min(bo.vy + GRAV * dt, inW ? 90 : MAXFALL);
    bo.y += bo.vy * dt;
    let land = null;
    eachSolid(bo, b => { land = land === null ? b.y : Math.min(land, b.y); }, bo);
    if (land !== null && bo.vy > 0) {
      bo.y = land - bo.h;
      if (bo.vy > 150) { G.shake = 0.25; burst(bo.x + 16, bo.y + 32, 10, ['#c5c8d4', '#8d8f9e'], 140); }
      bo.vy = 0;
    }
    if (bo.y > LV.R * T + 40) bo.gone = true;
  }
}
function updateEnemies(dt) {
  const p = G.p, c = CHARS[p.ci];
  for (const e of G.enemies) {
    if (e.dead) { e.dead += dt; continue; }
    if (e.hitT > 0) e.hitT -= dt;
    const k = e.k;
    if (k.walk && e.friend) {                           // kamarád cupitá za postavičkou
      const dx = (p.x + p.w / 2) - (e.x + e.w / 2);
      e.vx = Math.abs(dx) > 26 ? Math.sign(dx) * k.walk * 2 : 0;
      const ffx = e.vx > 0 ? e.x + e.w + 1 : e.x - 1;
      if (e.vx && !pointSolid(ffx, e.y + e.h - 2) && (pointSolid(ffx, e.y + e.h + 2) || oneWayAt(ffx, e.y + e.h + 2))) e.x += e.vx * dt;
      if (Math.random() < dt * 0.4) hearts(e.x + e.w / 2, e.y - 2, 1);
      continue;
    }
    const fx = e.vx > 0 ? e.x + e.w + 1 : e.x - 1;
    if (k.walk) {
      if (pointSolid(fx, e.y + e.h - 2) || !(pointSolid(fx, e.y + e.h + 2) || oneWayAt(fx, e.y + e.h + 2))) e.vx = -e.vx;
      e.x += e.vx * dt;
    } else if (e.type === 'krokodyl') {
      const fy = e.y + e.h - 1;
      if (!isWater(fx, fy) || pointSolid(fx, fy)) e.vx = -e.vx;
      e.x += e.vx * dt;
    } else if (e.type === 'ryba') {
      const fy = e.y + e.h / 2;
      if (!isWater(fx, fy) || pointSolid(fx, fy)) e.vx = -e.vx;
      e.x += e.vx * dt;
    } else if (e.type === 'meduza') {
      e.y = e.baseY + Math.sin(G.t * 1.6 + e.ph) * 18;
    } else if (e.type === 'netopyr') {
      if (pointSolid(fx, e.y + 3) || (e.vx > 0 && e.x - e.x0 > 72) || (e.vx < 0 && e.x0 - e.x > 72)) e.vx = -e.vx;
      e.x += e.vx * dt; e.y = e.baseY + Math.sin(G.t * 4 + e.ph) * 8;
    }
    if (e.friend) { if (Math.random() < dt * 0.4) hearts(e.x + e.w / 2, e.y - 2, 1); continue; }
    if (!overlap(p, k.solid ? { x: e.x - 1, y: e.y - 1, w: e.w + 2, h: e.h + 2 } : e)) continue;
    if (e.type === 'medved' || e.type === 'ledni') {   // medvěd jen zabručí a odstrčí
      const dir = p.x + p.w / 2 < e.x + e.w / 2 ? -1 : 1;
      p.vx = dir * 170; p.vy = Math.min(p.vy, -140); p.climb = false;
      if (!e.growlT || G.t - e.growlT > 0.8) { e.growlT = G.t; floatText('BRUM!', e.x + e.w / 2, e.y - 8, '#ffd84a'); }
      continue;
    }
    if (p.star > 0 && !k.big) { kill(e); continue; }        // superhvězda: nepřemožitelnost
    if (k.stomp && !p.inWater && p.vy > 0 && p.y + p.h - e.y < 9) { kill(e); p.vy = -220; p.jumpHeld = false; if (p.jumps > 1) p.jumps = 1; }
    else if (c.id === 'mato' && k.ram && Math.abs(p.vx) > 50) { kill(e); floatText('BUCH!', p.x + p.w / 2, p.y - 14, '#ffe066'); }
    else hurt(p.x + p.w / 2 < e.x + e.w / 2 ? -1 : 1);
    if (G.state !== 'play') return;
  }
}
function updateBullets(dt) {
  for (const b of G.bullets) {
    b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
    if (pointSolid(b.x, b.y)) { b.life = 0; particle(b.x, b.y, 0, -20, 0.15, '#ffffff', 1); continue; }
    for (const e of G.enemies) {
      if (e.dead || e.friend || b.x < e.x || b.x > e.x + e.w || b.y < e.y || b.y > e.y + e.h) continue;
      b.life = 0;
      if (e.k.big) { if (!e.bigT || G.t - e.bigT > 1) { e.bigT = G.t; floatText('NIC!', e.x + e.w / 2, e.y - 8, '#ffffff'); } break; }
      e.hp--; e.hitT = 0.15;
      if (e.hp <= 0) kill(e);
      break;
    }
  }
  G.bullets = G.bullets.filter(b => b.life > 0);
}

// ---------------------------------------------------------------- motokáry
const KART_W = 22, KART_H = 14, KART_MAX = 160, KART_TURBO = 225;
function makeKart(ci, cx, bottom) {
  return Object.assign(makePlayer(ci, cx, bottom), { x: cx - KART_W / 2, y: bottom - KART_H, w: KART_W, h: KART_H, kart: true, turbo: 0, turboCd: 0, spin: 0 });
}
function groundTop(x) {
  const tx = Math.floor(x / T);
  for (let ty = 0; ty < LV.R; ty++) if (SOLID[tile(tx, ty)]) return ty * T;
  return null;
}
function updateKart(dt) {
  const p = G.p, c = CHARS[p.ci];
  p.inv = Math.max(0, p.inv - dt); p.turbo = Math.max(0, p.turbo - dt); p.turboCd = Math.max(0, p.turboCd - dt); p.spin = Math.max(0, p.spin - dt);
  if (p.star > 0) p.star -= dt;
  if (jumpPressed) { p.buffer = 0.12; jumpPressed = false; } else p.buffer = Math.max(0, p.buffer - dt);
  if (powerPressed) {
    powerPressed = false;
    if (p.turboCd <= 0) { p.turbo = 1.5; p.turboCd = 5; floatText('TURBO!', p.x + 11, p.y - 16, '#7fd8ff'); }
  }
  const dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0), max = (p.turbo > 0 ? KART_TURBO : KART_MAX) + (p.star > 0 ? 40 : 0);
  if (p.spin > 0) p.vx = approach(p.vx, 0, 260 * dt);
  else if (p.turbo > 0) p.vx = approach(p.vx, max, 700 * dt);
  else if (dir > 0) p.vx = p.vx > max ? approach(p.vx, max, 300 * dt) : approach(p.vx, max, 230 * dt);
  else if (dir < 0) p.vx = approach(p.vx, -70, (p.vx > 0 ? 520 : 200) * dt);
  else p.vx = approach(p.vx, 0, 90 * dt);
  p.face = p.vx < -5 ? -1 : 1;
  if (p.onGround) p.coyote = 0.1; else p.coyote -= dt;
  if (p.buffer > 0 && p.coyote > 0) { p.vy = -280; p.coyote = 0; p.buffer = 0; p.onGround = false; p.jumpHeld = true; }
  if (p.jumpHeld && !keys.jump && p.vy < 0) { p.vy *= 0.6; p.jumpHeld = false; }
  if (p.vy >= 0) p.jumpHeld = false;
  p.vy = Math.min(MAXFALL, p.vy + GRAV * dt);
  movePlayerX(p, c, dt);
  movePlayerY(p, c, dt);
  // skokánek, turbo pás, olej (dlaždice těsně nad silnicí)
  const cx = p.x + p.w / 2, under = tile(Math.floor(cx / T), Math.floor((p.y + p.h - 1) / T));
  if (p.onGround && under === 'J' && p.vx > 30) {
    p.vy = -Math.min(400, 170 + p.vx * 0.95); p.onGround = false; p.coyote = 0; p.jumpHeld = false;
    burst(cx, p.y + p.h, 8, ['#ffd84a', '#ffffff'], 90); floatText('HOP!', cx, p.y - 14, '#ffe066');
  } else if (p.onGround && under === '>') {
    if (p.turbo < 0.5) floatText('TURBO!', cx, p.y - 14, '#7fd8ff');
    p.turbo = Math.max(p.turbo, 0.9);
  }
  // kužely
  for (const e of G.enemies) {
    if (e.dead || !e.k.cone || !overlap(p, e)) continue;
    kill(e); burst(e.x + 4, e.y + 4, 10, ['#ff8a1f', '#ffffff'], 160);
    if (p.star <= 0) { p.vx *= 0.6; G.shake = 0.15; }          // kužel jen přibrzdí, žádný smyk
  }
  for (const e of G.enemies) if (e.dead) e.dead += dt;
  if (p.onGround && Math.abs(p.vx) > 20 && Math.random() < dt * 14)        // prach a výfuk
    particle(p.face > 0 ? p.x : p.x + p.w, p.y + p.h - 2, -p.face * 20, -10, 0.35, p.turbo > 0 ? '#7fd8ff' : '#d8d0c8', 2);
  p.walkT += Math.abs(p.vx) * dt;
  // bezpečné místo pro návrat po pádu (asi 1 s zpátky)
  G.safeT -= dt;
  if (p.onGround && G.safeT <= 0) { G.safeT = 0.25; G.safe.push({ x: p.x, y: p.y }); if (G.safe.length > 4) G.safe.shift(); }
  if (p.y > LV.R * T + 24) lose('Do díry! Skoč mezerníkem.');
}
function updateRivals(dt) {
  const fx = LV.finish.x * T + 6;
  for (const r of G.rivals) {
    const vx = r.done ? Math.max(0, (r.vx || 0) - 200 * dt) : r.base + 10 * Math.sin(G.t * 0.5 + r.ph);
    r.vx = vx; r.x += vx * dt; r.walkT += vx * dt;
    const cx = r.x + KART_W / 2, surf = x => { const g = groundTop(x); return g === null ? LV.GR * T : g; };
    if (r.onGround && !r.done) {
      const ahead = groundTop(cx + 14);
      if (ahead === null || ahead < surf(cx) - 2) { r.vy = -400; r.onGround = false; }
    }
    r.vy = Math.min(MAXFALL, r.vy + GRAV * dt); r.y += r.vy * dt;
    const s = surf(cx);
    if (r.vy >= 0 && r.y + KART_H >= s) { r.y = s - KART_H; r.vy = 0; r.onGround = true; } else if (r.y + KART_H < s - 1) r.onGround = false;
    if (!r.done && cx >= fx) r.done = true;
  }
}
function kartPlace() {
  const p = G.p;
  return 1 + G.rivals.filter(r => r.done || r.x > p.x).length;
}

function update(dt) {
  G.t += dt;
  if (G.intro > 0) G.intro -= dt;
  if (G.shake > 0) G.shake -= dt;
  if (G.toast && G.intro <= 0) { G.toast.t -= dt; if (G.toast.t <= 0) G.toast = null; }
  if (G.magic > 0) G.magic -= dt;
  for (const q of G.particles) { q.x += q.vx * dt; q.y += q.vy * dt; if (!q.txt && !q.img) q.vy += 400 * dt; q.life -= dt; }
  G.particles = G.particles.filter(q => q.life > 0);
  if (G.state === 'end' && Math.random() < dt * 3) {     // ohňostroj na konci
    const fx = G.camX + 30 + Math.random() * (W - 60), fy = G.camY + 20 + Math.random() * 60;
    for (let k = 0; k < 20; k++) { const a = k / 20 * Math.PI * 2; particle(fx, fy, Math.cos(a) * 70, Math.sin(a) * 70, 0.9, ['#ffe066', '#ff5a8a', '#7fd8ff', '#7dff8a', '#c08cff'][Math.floor(fx) % 5], 2); }
  }
  if (G.state !== 'play') return;
  if (LV.kart) {
    if (G.intro > 0 || G.count > 0) { if (G.intro <= 0) { G.count -= dt; if (G.count <= 0) G.goT = 0.9; } jumpPressed = powerPressed = false; return; }
    if (G.goT > 0) G.goT -= dt;
    updateKart(dt); updateRivals(dt);
  } else {
    updateMovers(dt);
    updatePlayer(dt);
    if (G.state !== 'play') return;
    updateBoulders(dt);
    updateEnemies(dt);
    updateBullets(dt);
    updateBombs(dt);
  }
  updateItems(dt);
  if (G.state !== 'play') return;
  const p = G.p, st = CHARS[p.ci];
  if (p.ride && !p.ride.mover && p.onGround) {          // svezení na krokodýlovi
    const nx = p.x + p.ride.vx * dt;
    if (boxFree({ x: nx, y: p.y, w: p.w, h: p.h })) p.x = nx;
  }
  for (const cn of G.coins) {
    if (cn.got || !overlap(p, { x: cn.x, y: cn.y, w: 8, h: 8 })) continue;
    cn.got = true; G.coinsGot++;
    burst(cn.x + 4, cn.y + 4, 6, ['#fff6a8', '#ffcc1a'], 100);
    floatText('+1', cn.x + 4, cn.y - 4, '#ffe066');
  }
  for (const a of G.airs) {
    if (a.t > 0) { a.t -= dt; continue; }
    if (!overlap(p, { x: a.x, y: a.y, w: 10, h: 10 })) continue;
    a.t = 6; p.air = st.air; floatText('VZDUCH', a.x + 5, a.y - 4, '#bfefff');
  }
  const f = LV.finish;
  const fr = f.house ? { x: f.x * T + 24, y: f.row * T - 26, w: 16, h: 26 } : { x: f.x * T + 6, y: f.row * T - 48, w: 36, h: 48 };
  if (overlap(p, fr)) winLevel();
  const tx = clamp(p.x + p.w / 2 - W * (LV.kart ? 0.3 : 0.42), 0, LV.W * T - W), ty = clamp(p.y + p.h / 2 - H * 0.6, 0, LV.R * T - H);
  G.camX += (tx - G.camX) * Math.min(1, dt * 8);
  G.camY += (ty - G.camY) * Math.min(1, dt * 6);
}
function winLevel() {
  if (LV.kart) G.place = kartPlace();
  G.state = G.li === LEVELS.length - 1 ? 'end' : 'win';
  G.p.vx = 0;
  if (typeof recordResult === 'function') recordResult(G.li, G.coinsGot);
}
