'use strict';
// =====================================================================
//  Vykreslování: pozadí, úroveň, objekty, voda, HUD, menu
// =====================================================================
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
ctx.imageSmoothingEnabled = false;
let VW = W, VH = H;
let tileCanvas = null, decorCanvas = null;
const isTouch = matchMedia('(pointer:coarse)').matches;

// ---------------------------------------------------------------- text (písmo nemá velká česká písmena → dokreslujeme)
const DIA = { 'Á':['A','a'], 'Č':['C','v'], 'Ď':['D','v'], 'É':['E','a'], 'Ě':['E','v'], 'Í':['I','a'], 'Ň':['N','v'],
              'Ó':['O','a'], 'Ř':['R','v'], 'Š':['S','v'], 'Ť':['T','v'], 'Ú':['U','a'], 'Ů':['U','o'], 'Ý':['Y','a'], 'Ž':['Z','v'] };
const MARK = { v: [[2,-3],[4,-3],[3,-2]], a: [[4,-3],[3,-2]], o: [[3,-3],[2,-2],[4,-2],[3,-1]] };
const textWidth = (s, size = 8) => [...s].length * size;
function rawText(s, x, y, col, size) {
  ctx.font = size + 'px "Press Start 2P", monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillStyle = col;
  const u = size / 8;
  for (const ch of s) {
    const d = DIA[ch];
    ctx.fillText(d ? d[0] : ch, x, y);
    if (d) MARK[d[1]].forEach(([i, j]) => ctx.fillRect(x + i * u, y + j * u, u, u));
    x += size;
  }
}
function text(s, x, y, col = '#fff', align = 'left', size = 8) {
  const w = textWidth(s, size), lx = Math.round(align === 'center' ? x - w / 2 : align === 'right' ? x - w : x);
  rawText(s, lx + 1, y + 1, OUT, size);
  rawText(s, lx, y, col, size);
}
function box(x, y, w, h, border) {
  ctx.fillStyle = 'rgba(28,16,44,.85)'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = border; ctx.fillRect(x, y, w, 1); ctx.fillRect(x, y + h - 1, w, 1);
}
function spr(name, x, y, flip = false) {
  const im = IMG[name];
  if (!flip) { ctx.drawImage(im, Math.round(x) - 1, Math.round(y) - 1); return; }
  ctx.save(); ctx.translate(Math.round(x) - 1 + im.width, Math.round(y) - 1); ctx.scale(-1, 1); ctx.drawImage(im, 0, 0); ctx.restore();
}

// ---------------------------------------------------------------- pozadí
function drawBackground(th, camX, gy, t, camY = 0, maxCY = 0) {
  const gr = ctx.createLinearGradient(0, 0, 0, VH);
  th.sky.forEach((c, i) => gr.addColorStop(i / (th.sky.length - 1), c));
  ctx.fillStyle = gr; ctx.fillRect(0, 0, VW, VH);
  if (th.sun) {
    const sx = th.sunLow ? 230 : 268, sy = th.sunLow ? gy - 46 : 40;
    ctx.fillStyle = th.glow; ctx.beginPath(); ctx.arc(sx, sy, th.sunR + 9, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(sx, sy, th.sunR + 16, 0, 7); ctx.fill();
    ctx.fillStyle = th.sun; ctx.beginPath(); ctx.arc(sx, sy, th.sunR, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.arc(sx - th.sunR * 0.35, sy - th.sunR * 0.35, th.sunR * 0.35, 0, 7); ctx.fill();
  }
  if (th.clouds) [[20, 22, .12], [150, 44, .08], [240, 12, .1], [400, 30, .12], [90, 110, .1], [300, 140, .14]].forEach(([x, y, par], i) => {
    const span = VW + 60, xx = (((x - camX * par + t * (2 + i)) % span) + span) % span - 40;
    if (i > 3 && maxCY < 100) return;                     // spodní mraky jen ve vysoké úrovni
    const yy = ((y - (camY - maxCY) * 0.25) % (VH + 30) + VH + 30) % (VH + 30) - 15;
    ctx.drawImage(IMG.cloud, Math.round(xx), Math.round(maxCY > 100 ? yy : y));
  });
  for (const L of th.layers) {
    if (!L.dark) { L.dark = shade(L.col, -0.12); L.light = shade(L.col, 0.14); }
    for (let x = 0; x < VW; x++) {
    const wx = x + camX * L.par, h = Math.round(L.f(wx)), slope = L.f(wx + 1) - L.f(wx - 1);
    ctx.fillStyle = L.col;
    if (L.fromTop) { ctx.fillRect(x, 0, 1, h); continue; }
    ctx.fillRect(x, gy - h, 1, VH);
    if (slope > 0.2) { ctx.fillStyle = 'rgba(255,255,255,0.13)'; ctx.fillRect(x, gy - h, 1, h); }        // osvětlený svah
    else if (slope < -0.2) { ctx.fillStyle = 'rgba(20,10,60,0.09)'; ctx.fillRect(x, gy - h, 1, h); }  // svah ve stínu
    const iw = Math.floor(wx);
    if (rnd(iw, 0, 40 + L.par * 100) < 0.12) { ctx.fillStyle = L.dark; ctx.fillRect(x, gy - h + 5 + Math.floor(rnd(iw, 1, 41) * 14), 1, 2); }  // textura
    ctx.fillStyle = L.col;
    if (L.snow && h > L.snow) { ctx.fillStyle = L.snowCol || '#ffffff'; ctx.fillRect(x, gy - h, 1, 4); }
    else if (L.top) { ctx.fillStyle = L.top; ctx.fillRect(x, gy - h, 1, 1); }
    }
  }
  if (th.snowfall) {                                    // padající sníh
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 46; i++) {
      const sp = 12 + (i % 4) * 6, x = ((i * 71 + Math.sin(t + i) * 6 - camX * 0.6) % VW + VW) % VW, y = (i * 37 + t * sp) % VH;
      ctx.fillRect(Math.round(x), Math.round(y), i % 3 ? 1 : 2, i % 3 ? 1 : 2);
    }
  }
}

// ---------------------------------------------------------------- předkreslení úrovně
function drawTile(g, tx, ty) {
  const c = LV.map[ty][tx], x = tx * T, y = ty * T, th = THEMES[LV.theme];
  const sides = { t: !SOLID[tile(tx, ty - 1)], b: ty + 1 < LV.R && !SOLID[tile(tx, ty + 1)], l: !SOLID[tile(tx - 1, ty)], r: !SOLID[tile(tx + 1, ty)] };
  if (c === '#') drawGroundTile(g, x, y, GROUND[th.ground], sides, tile(tx, ty - 1) !== 'w');
  else if (c === 'r') drawRockTile(g, x, y, th.rock, sides);
  else if (c === 'i') drawIce(g, x, y, sides);
  else if (c === 'S') drawStone(g, x, y);
  else if (c === 'X') drawCracked(g, x, y);
  else if (c === '=') drawPlank(g, x, y);
  else if (c === 'H') drawLadder(g, x, y);
  else if (c === 'l') drawSlab(g, x, y);
  else if (c === 'T') drawTramp(g, x, y);
  else if (c === '^') drawSpikes(g, x, y);
  else if (c === 'J') drawRamp(g, x, y);
  else if (c === '>') drawBoost(g, x, y);
  else if (c === 'O') drawOil(g, x, y);
}
function renderLevel() {
  const th = THEMES[LV.theme];
  tileCanvas = makeCanvas(LV.W * T, LV.R * T, g => { for (let ty = 0; ty < LV.R; ty++) for (let tx = 0; tx < LV.W; tx++) drawTile(g, tx, ty); });
  decorCanvas = makeCanvas(LV.W * T, LV.R * T, g => {
    for (const d of LV.decor) DECO[d.type](g, d.x * T + 8, d.row * T);
    if (LV.kart) for (let y = 0; y < LV.R; y++) for (let x = 0; x < LV.W; x++) {   // podpěry mostů
      if (LV.map[y][x] !== '=' || x % 5 !== 2) continue;
      const top = groundTop(x * T + 8); if (top === null) continue;
      px(g, OUT, x * T + 5, y * T + 8, 6, top - y * T - 8); px(g, '#c8ccd8', x * T + 6, y * T + 8, 4, top - y * T - 8); px(g, '#8d93a3', x * T + 9, y * T + 8, 1, top - y * T - 8);
    }
    if (LV.finish.house) drawHouse(g, LV.finish.x * T, LV.finish.row * T);
    const flowers = ['#ff4b5c', '#ffd84a', '#ffffff', '#c06cff', '#ff8fd0', '#4fc3ff'];
    for (let x = 0; x < LV.W; x++) for (let y = 0; y < LV.R; y++) {
      const c = LV.map[y][x], above = y > 0 ? LV.map[y - 1][x] : 'r', bx = x * T, by = y * T;
      if (th.ground === 'cave' && SOLID[c] && y + 1 < LV.GR - 1 && LV.map[y + 1][x] === '.' && rnd(x, y, 9) < 0.5)
        drawStalactite(g, bx + 3 + Math.floor(rnd(x, y, 10) * 10), by + 16, 6 + Math.floor(rnd(x, y, 11) * 10), '#6a5a86');
      if (!SOLID[c] || c === 'X') continue;
      const r = rnd(x, y, 7), r2 = rnd(x, y, 8), ox = 2 + Math.floor(rnd(x, y, 12) * 12);
      if (above === '.') {
        if (th.ground === 'grass' || th.ground === 'grass2') {
          if (c === '#' && r < 0.45) drawFlower(g, bx + ox, by, flowers[Math.floor(r2 * 6)]);
          if (c === '#' && r2 < 0.2) drawFlower(g, bx + 15 - ox, by, flowers[Math.floor(r * 6)]);
        } else if (th.ground === 'forest') {
          if (r < 0.25) drawFlower(g, bx + ox, by, flowers[Math.floor(r2 * 6)]);
          else if (r < 0.38) drawMushroom(g, bx + ox, by, false);
        } else if (th.ground === 'sand') { if (c === '#' && r < 0.18) drawShell(g, bx + ox, by); }
        else if (th.ground === 'cave') { if (r < 0.1) drawCrystal(g, bx + ox, by, x); else if (r < 0.18) drawMushroom(g, bx + ox, by, true); }
      } else if (above === 'w') {
        if (r < 0.35) drawSeaweed(g, bx + ox, by - 1, 10 + Math.floor(r2 * 22));
        else if (r < 0.5) drawCoral(g, bx + ox, by);
      }
    }
    for (const s of LV.signs) drawSign(g, s.x * T, s.row * T);
  });
}

// ---------------------------------------------------------------- voda
function drawWater(front, cx, cy) {
  const x0 = Math.floor(cx / T), x1 = Math.ceil((cx + VW) / T), y0 = Math.max(0, Math.floor(cy / T)), y1 = Math.min(LV.R - 1, Math.ceil((cy + VH) / T));
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    if (tile(tx, ty) !== 'w') continue;
    const sx = tx * T - cx, sy = ty * T - cy, surface = tile(tx, ty - 1) !== 'w' && !SOLID[tile(tx, ty - 1)];
    if (!front) {
      let depth = 0; while (depth < 6 && tile(tx, ty - depth - 1) === 'w') depth++;
      ctx.fillStyle = `rgba(18,${100 - depth * 8},${190 - depth * 10},${0.5 + depth * 0.06})`; ctx.fillRect(sx, sy, T, T);
    } else {
      ctx.fillStyle = 'rgba(60,170,240,0.25)'; ctx.fillRect(sx, sy, T, T);
      if (surface) for (let i = 0; i < T; i++) {
        const off = Math.round(Math.sin((tx * T + i) / 5 + G.t * 3));
        ctx.fillStyle = '#d8f6ff'; ctx.fillRect(sx + i, sy + off, 1, 2);
      }
    }
  }
}

// ---------------------------------------------------------------- objekty
function drawFinish(cx, cy) {
  const f = LV.finish; if (f.house) return;
  const x = f.x * T - cx, by = f.row * T - cy;
  if (x < -60 || x > VW + 10) return;
  for (const pxp of [x + 4, x + 40]) { px(ctx, OUT, pxp, by - 50, 4, 50); px(ctx, '#e8e8f0', pxp + 1, by - 50, 2, 50); }
  const wave = Math.round(Math.sin(G.t * 4));
  px(ctx, OUT, x + 6, by - 50 + wave, 36, 14);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) px(ctx, (i + j) % 2 ? '#ffffff' : '#262636', x + 7 + i * 4, by - 49 + j * 4 + wave, 4, 4);
  [[x + 6, '#ff5a6e'], [x + 42, '#4fc3ff']].forEach(([bx, col]) => { drawRound(ctx, bx, by - 58 + wave, 5, col, '#ffffff', col); });
  text('CÍL', x + 24, by - 66, '#ffe066', 'center');
}
function drawCone(x, y) {
  x = Math.round(x); y = Math.round(y);
  for (let j = 0; j < 6; j++) { const hw = 1 + Math.floor(j / 2); px(ctx, OUT, x + 4 - hw - 1, y + j, hw * 2 + 2, 1); px(ctx, j === 3 ? '#ffffff' : '#ff7a1a', x + 4 - hw, y + j, hw * 2, 1); }
  px(ctx, OUT, x - 1, y + 5, 10, 3); px(ctx, '#e85a10', x, y + 6, 8, 2);
}
function drawEnemies(cx, cy) {
  for (const e of G.enemies) {
    if (e.k.cone) { if (!e.dead) drawCone(e.x - cx, e.y - cy); continue; }
    if (e.dead > 0.45) continue;
    let name = e.type === 'netopyr' ? (Math.floor(G.t * 8 + e.ph) % 2 ? 'netopyr2' : 'netopyr') : e.type;
    if (e.friend && (e.type === 'medved' || e.type === 'ledni')) name += 'Sed';
    const im = IMG[name], sw = im.width - 2, sh = im.height - 2;
    const x = e.x + e.w / 2 - sw / 2 - cx, y = e.y + e.h - sh - cy;
    if (x < -30 || x > VW + 30 || y < -40 || y > VH + 40) continue;
    if (e.dead) {
      ctx.globalAlpha = 1 - e.dead / 0.45;
      ctx.drawImage(im, Math.round(x) - 1, Math.round(y + sh / 2) - 1, im.width, Math.ceil(im.height / 2));
      ctx.globalAlpha = 1; continue;
    }
    const flip = ['jezek', 'ryba', 'krokodyl', 'tucnak'].includes(e.type) && e.vx < 0;
    spr(name, x + (e.hitT > 0 ? Math.round(Math.sin(G.t * 60)) : 0), y, flip);
    if (e.friend) ctx.drawImage(IMG.heart, Math.round(e.x + e.w / 2 - 4 - cx), Math.round(y - 10 + Math.sin(G.t * 4 + e.ph) * 1.5));
  }
}
function playerSprite(p) {
  const c = CHARS[p.ci];
  if (p.climb) return { name: c.id + 'Back', flip: Math.floor(p.walkT / 8) % 2 === 1 };
  if (!p.onGround || (Math.abs(p.vx) > 10 && Math.floor(p.walkT / 7) % 2)) return { name: c.id + 'Walk', flip: p.face < 0 };
  return { name: c.id, flip: p.face < 0 };
}
// doplňky: Ivančino lízátko, Terezčin balónek (lx = souřadnice ve spritu otočeném doprava)
function drawAccessory(id, dx, dy, sw, flip, t, climb) {
  if (id !== 'duro' || climb) return;                    // Ďurova cigaretka
  const X = lx => Math.round(flip ? dx + sw - 1 - lx : dx + lx), y0 = Math.round(dy) + 8, d = flip ? -1 : 1;
  px(ctx, OUT, Math.min(X(10), X(13)), y0 - 1, 4, 3);
  px(ctx, '#f4f0e6', Math.min(X(10), X(12)), y0, 3, 1);
  px(ctx, Math.floor(t * 3) % 2 ? '#ff5a1a' : '#ffb03a', X(13), y0, 1, 1);
  for (let k = 0; k < 3; k++) {                          // obláčky kouře
    const ph = (t * 0.7 + k / 3) % 1, sx = X(13) + d * Math.round(Math.sin(ph * 6 + k) * 2 + ph * 3), sy = y0 - 2 - Math.round(ph * 12);
    ctx.globalAlpha = 0.6 * (1 - ph); px(ctx, '#d8d8e0', sx, sy, ph > 0.5 ? 2 : 1, ph > 0.5 ? 2 : 1); ctx.globalAlpha = 1;
  }
}
// motokára: x, y = levý horní roh (22×14), řidiče kreslí driver(sx, chassisTop)
function drawKart(x, y, body, flip, wheelT, turbo, driver) {
  x = Math.round(x); y = Math.round(y);
  ctx.save();
  if (flip) { ctx.translate(x * 2 + KART_W, 0); ctx.scale(-1, 1); }
  if (turbo) { const f = Math.floor(G.t * 20) % 2; px(ctx, '#ff8a1f', x - 6 - f, y + 8, 6 + f, 3); px(ctx, '#ffe066', x - 3, y + 9, 3, 1); }
  driver(x + 8, y + 6);
  px(ctx, OUT, x + 1, y + 1, 5, 7); px(ctx, body, x + 2, y + 2, 3, 5);                       // opěradlo
  px(ctx, OUT, x, y + 6, KART_W, 5); px(ctx, body, x + 1, y + 7, KART_W - 2, 3);              // podvozek
  px(ctx, 'rgba(255,255,255,.45)', x + 1, y + 7, KART_W - 2, 1);
  px(ctx, OUT, x + 16, y + 4, 7, 3); px(ctx, body, x + 17, y + 5, 5, 1);                      // příď
  px(ctx, OUT, x + 13, y + 2, 1, 5); px(ctx, OUT, x + 12, y + 2, 3, 1);                       // volant
  drawRound(ctx, x + 9, y + 8, 2, '#ffffff', '#ffffff', '#d0d0d8');                            // číslo na boku
  for (const wx of [x + 4, x + 18]) {                                                         // kola
    drawRound(ctx, wx, y + 11, 3, '#2e2e38', '#5a5a68', '#1a1a22');
    const a = wheelT / 3, ox = Math.round(Math.cos(a) * 1.6), oy = Math.round(Math.sin(a) * 1.6);
    px(ctx, '#b0b0c0', wx + ox, y + 11 + oy); px(ctx, '#b0b0c0', wx - ox, y + 11 - oy);
  }
  ctx.restore();
}
function drawKartPlayer(cx, cy) {
  const p = G.p, c = CHARS[p.ci], dog = false, im = IMG[c.id], sw = im.width - 2, sh = im.height - 2;
  const flip = p.spin > 0 ? Math.floor(G.t * 16) % 2 === 1 : p.face < 0;
  if (p.inv > 0 && Math.floor(G.t * 14) % 2) return;
  if (p.star > 0) {
    ctx.fillStyle = `hsla(${(G.t * 400) % 360},100%,60%,0.4)`;
    ctx.beginPath(); ctx.arc(p.x + p.w / 2 - cx, p.y + p.h / 2 - cy - 4, 18, 0, 7); ctx.fill();
  }
  const bob = p.onGround && Math.abs(p.vx) > 20 ? Math.floor(p.walkT / 9) % 2 : 0;
  drawKart(p.x - cx, p.y - cy - bob, c.color, flip, p.walkT, p.turbo > 0, (sx, top) => {
    const ch = dog ? 9 : 14, dx = sx - Math.floor((dog ? 10 : sw / 2)), dy = top - ch + (dog ? 2 : 1);
    ctx.drawImage(im, 0, 0, im.width, ch + 1, dx - 1, dy - 1, im.width, ch + 1);
    drawAccessory(c.id, dx, dy, sw, false, G.t, false);
  });
}
function drawRivals(cx, cy) {
  for (const r of G.rivals) {
    const x = r.x - cx; if (x < -30 || x > VW + 10) continue;
    drawKart(x, r.y - cy, r.body, false, r.walkT, false, (sx, top) => {
      drawRound(ctx, sx, top - 6, 5, r.helmet, '#ffffff', r.helmet);                        // helma
      px(ctx, OUT, sx + 1, top - 7, 5, 3); px(ctx, '#7fd8ff', sx + 2, top - 6, 3, 1);           // hledí
      px(ctx, OUT, sx - 3, top - 1, 7, 3); px(ctx, '#4a4a58', sx - 2, top, 5, 2);
    });
  }
}
function drawPlayer(cx, cy) {
  if (G.p.kart) { drawKartPlayer(cx, cy); return; }
  const p = G.p, c = CHARS[p.ci];
  const s = playerSprite(p), im = IMG[s.name], sw = im.width - 2, sh = im.height - 2;
  const dx = p.x + p.w / 2 - sw / 2 - cx, dy = p.y + p.h - sh - cy;
  if (p.star > 0) {                                               // superhvězda – duhová záře
    ctx.fillStyle = `hsla(${(G.t * 400) % 360},100%,60%,${p.star < 2 && Math.floor(G.t * 8) % 2 ? 0.1 : 0.4})`;
    ctx.beginPath(); ctx.arc(p.x + p.w / 2 - cx, p.y + p.h / 2 - cy, Math.max(p.w, p.h) / 2 + 7, 0, 7); ctx.fill();
  }
  if (p.chute) {                                                  // Seviho padák
    const pcx = Math.round(p.x + p.w / 2 - cx), top = Math.round(dy) - 20, sway = Math.round(Math.sin(G.t * 5));
    ctx.fillStyle = OUT;
    for (let i = -12; i <= 12; i++) { const hgt = Math.round(7 * Math.sqrt(1 - (i / 13) ** 2)); ctx.fillRect(pcx + i + sway, top + 7 - hgt - 1, 1, hgt + 2); }
    for (let i = -11; i <= 11; i++) {
      const hgt = Math.round(7 * Math.sqrt(1 - (i / 13) ** 2));
      ctx.fillStyle = Math.floor((i + 12) / 5) % 2 ? '#ffffff' : '#ff4b5c'; ctx.fillRect(pcx + i + sway, top + 7 - hgt, 1, hgt);
    }
    ctx.fillStyle = '#e8e8f0';
    for (let j = 0; j < 12; j++) { ctx.fillRect(pcx - 11 + Math.round(j * 0.75) + sway, top + 7 + j, 1, 1); ctx.fillRect(pcx + 11 - Math.round(j * 0.75) + sway, top + 7 + j, 1, 1); }
  }
  if (p.bubble > 0) s.flip = Math.floor(G.t * 12) % 2 === 1;                  // pirueta = točení
  if (!(p.inv > 0 && Math.floor(G.t * 14) % 2)) { spr(s.name, dx, dy, s.flip); drawAccessory(c.id, dx, dy, sw, s.flip, G.t, p.climb); }
  if (c.id === 'miro' && p.shootT > 0 && !p.climb) {             // brokovnice
    const gx = Math.round(p.x + p.w / 2 - cx), gy = Math.round(p.y + 14 - cy), f = p.face;
    px(ctx, OUT, f > 0 ? gx + 1 : gx - 13, gy - 1, 12, 4);
    px(ctx, '#7a4a28', f > 0 ? gx + 2 : gx - 6, gy, 4, 2);
    px(ctx, '#9aa0b0', f > 0 ? gx + 6 : gx - 12, gy, 6, 1);
    if (p.shootT > 0.15) { px(ctx, '#ffe066', f > 0 ? gx + 12 : gx - 16, gy - 2, 4, 5); px(ctx, '#ffffff', f > 0 ? gx + 13 : gx - 15, gy - 1, 2, 3); }
  }
  if (c.id === 'mato' && p.shootT > 0 && !p.climb) {             // rána pěstí
    const f = p.face, k = p.shootT / PUNCH_TIME, reach = Math.round(10 * Math.min(1, (1 - k) * 4));
    const sx = Math.round(p.x + p.w / 2 - cx) + f * 4, ay = Math.round(p.y + 11 - cy);
    const fx = sx + f * reach;
    px(ctx, OUT, Math.min(sx, fx) - 1, ay - 1, Math.abs(fx - sx) + 2, 5); px(ctx, PAL.S, Math.min(sx, fx), ay, Math.abs(fx - sx), 3);
    px(ctx, OUT, fx - 3, ay - 3, 7, 9); px(ctx, PAL.S, fx - 2, ay - 2, 5, 7); px(ctx, PAL.s, fx + (f > 0 ? 1 : -2), ay - 2, 2, 7);
    if (k > 0.25) {                                                   // záblesk nárazu
      const ix = fx + f * 8, r = Math.round(5 + 5 * (1 - k));
      ctx.globalAlpha = Math.min(1, k * 2);
      for (let a = 0; a < 8; a++) { const an = a * Math.PI / 4 + 0.3, rr = a % 2 ? r : r * 0.55;
        px(ctx, a % 2 ? '#ffe066' : '#ffffff', Math.round(ix + Math.cos(an) * rr) - 1, Math.round(ay + 1 + Math.sin(an) * rr) - 1, 3, 3); }
      px(ctx, '#ffffff', ix - 2, ay - 1, 5, 5);
      ctx.globalAlpha = 1;
    }
  }
  if (p.bubble > 0) {
    if (!(p.bubble < 1.5 && Math.floor(G.t * 8) % 2)) {                        // taneční víření kolem Ďura
      const pcx = p.x + p.w / 2 - cx, pcy = p.y + p.h - cy;
      for (let k = 0; k < 10; k++) {
        const a = G.t * 9 + k * Math.PI / 5, ry = 3 + (k % 2) * 2;
        px(ctx, k % 3 ? '#ffffff' : '#ffd84a', Math.round(pcx + Math.cos(a) * 13), Math.round(pcy - 2 - (k % 2) * 12 + Math.sin(a) * ry), 2, 1);
      }
    }
    const bw = Math.round(20 * p.bubble / BUBBLE_TIME), bx = Math.round(p.x + p.w / 2 - 10 - cx), by = Math.round(p.y + p.h / 2 - 24 - cy);
    px(ctx, OUT, bx - 1, by - 1, 22, 4); px(ctx, '#bfefff', bx, by, bw, 2);
  }
}

// ---------------------------------------------------------------- celá scéna
function drawGame(hud = true) {
  const th = THEMES[LV.theme];
  let cx = Math.round(G.camX), cy = Math.round(G.camY);
  if (G.shake > 0) { cx += Math.round((Math.random() - .5) * 4); cy += Math.round((Math.random() - .5) * 4); }
  drawBackground(th, cx, LV.GR * T - cy, G.t, cy, LV.R * T - H);
  drawWater(false, cx, cy);
  ctx.drawImage(decorCanvas, -cx, -cy);
  ctx.drawImage(tileCanvas, -cx, -cy);
  drawFinish(cx, cy);
  G.coins.forEach((cn, i) => {
    if (cn.got) return;
    const x = cn.x - cx, y = cn.y - cy; if (x < -10 || x > VW + 10 || y < -10 || y > VH + 10) return;
    const w = Math.max(2, Math.round(IMG.coin.width * Math.abs(Math.cos(G.t * 2.4 + i * 0.7))));
    ctx.drawImage(IMG.coin, Math.round(x + (IMG.coin.width - w) / 2) - 1, Math.round(y + Math.sin(G.t * 3 + i) * 1.2) - 1, w, IMG.coin.height);
  });
  for (const a of G.airs) if (a.t <= 0) ctx.drawImage(AIRIMG, Math.round(a.x - cx), Math.round(a.y - cy + Math.sin(G.t * 3 + a.x) * 2));
  for (const bo of G.boulders) if (!bo.gone) ctx.drawImage(BOULDER, Math.round(bo.x) - cx, Math.round(bo.y) - cy);
  // rozplývající se obláčky
  for (let ty = Math.max(0, Math.floor(cy / T)); ty <= Math.min(LV.R - 1, Math.ceil((cy + VH) / T)); ty++)
    for (let tx = Math.max(0, Math.floor(cx / T)); tx <= Math.min(LV.W - 1, Math.ceil((cx + VW) / T)); tx++) {
      if (LV.map[ty][tx] !== 'C') continue;
      const s = G.crumble[tx + ',' + ty];
      if (s && s.off > 0) { if (s.off < 0.6 && Math.floor(G.t * 10) % 2) { ctx.globalAlpha = 0.4; ctx.drawImage(PUFF, tx * T - 1 - cx, ty * T - 2 - cy); ctx.globalAlpha = 1; } continue; }
      const shake = s && s.t > 0 ? Math.round(Math.sin(G.t * 50) * 1.5) : 0;
      ctx.drawImage(PUFF, tx * T - 1 - cx + shake, ty * T - 2 - cy);
    }
  // jezdící plošiny
  for (const m of G.movers) {
    const x = Math.round(m.x) - cx, y = Math.round(m.y) - cy;
    if (x < -60 || x > VW + 10 || y < -20 || y > VH + 10) continue;
    px(ctx, OUT, x, y, m.w, 8); px(ctx, '#9aa6b8', x + 1, y + 1, m.w - 2, 6); px(ctx, '#d0d8e4', x + 1, y + 1, m.w - 2, 1);
    for (let i = 2; i < m.w - 4; i += 8) px(ctx, '#ffd84a', x + i, y + 3, 4, 2);
  }
  // srdíčka, drahokamy, superhvězdy
  for (const it of G.items) {
    if (it.got) continue;
    const x = it.x - cx, y = it.y - cy + Math.round(Math.sin(G.t * 3 + it.x) * 1.5);
    if (x < -20 || x > VW + 20 || y < -20 || y > VH + 20) continue;
    if (it.type === 'star' && Math.floor(G.t * 6) % 2) { ctx.fillStyle = 'rgba(255,240,120,.35)'; ctx.beginPath(); ctx.arc(x + 5, y + 5, 9, 0, 7); ctx.fill(); }
    ctx.drawImage(IMG[it.type === 'heart' ? 'bigHeart' : it.type], Math.round(x) - 1, Math.round(y) - 1);
  }
  // Seviho bomby
  for (const bm of G.bombs) {
    const x = Math.round(bm.x - cx), y = Math.round(bm.y - cy);
    px(ctx, OUT, x - 3, y - 2, 7, 5); px(ctx, OUT, x - 2, y - 3, 5, 7); px(ctx, '#2a2a36', x - 2, y - 2, 5, 5); px(ctx, '#6a6a80', x - 1, y - 1, 1, 1);
    px(ctx, '#8a6a40', x + 1, y - 5, 1, 2); if (Math.floor(G.t * 16) % 2) px(ctx, bm.fuse < 0.4 ? '#ff4b2b' : '#ffe066', x + 1, y - 6, 2, 2);
  }
  drawEnemies(cx, cy);
  if (G.rivals && LV.kart) drawRivals(cx, cy);
  if (G.state !== 'end') drawPlayer(cx, cy);
  for (const b of G.bullets) px(ctx, '#ffe066', Math.round(b.x - cx) - 1, Math.round(b.y - cy), 3, 1);
  drawWater(true, cx, cy);
  for (const q of G.particles) {
    if (q.txt) { ctx.globalAlpha = Math.min(1, q.life / q.max * 2); text(q.txt, q.x - cx, Math.round(q.y - cy), q.col, 'center'); ctx.globalAlpha = 1; }
    else if (q.img) { ctx.globalAlpha = Math.min(1, q.life * 2); ctx.drawImage(IMG[q.img], Math.round(q.x - cx - 4), Math.round(q.y - cy)); ctx.globalAlpha = 1; }
    else px(ctx, q.col, Math.round(q.x - cx), Math.round(q.y - cy), q.s, q.s);
  }
  if (G.magic > 0) {                                               // Žofčin zázrak: celá obrazovka se rozzáří jako v pohádce
    const k = G.magic / MAGIC_TIME, e = 1 - k, mx = G.p.x + G.p.w / 2 - cx, my = G.p.y + 6 - cy;
    const fade = Math.min(1, k * 2.5);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(mx, my, 2, mx, my, 320);
    g.addColorStop(0, `rgba(255,250,210,${0.85 * fade})`); g.addColorStop(0.3, `rgba(255,200,120,${0.4 * fade})`);
    g.addColorStop(0.7, `rgba(255,150,210,${0.22 * fade})`); g.addColorStop(1, `rgba(150,180,255,${0.12 * fade})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
    for (let a = 0; a < 16; a++) {                                  // paprsky – zlaté a růžové
      const an = a * Math.PI / 8 + G.t * 1.2;
      ctx.fillStyle = a % 2 ? `rgba(255,170,220,${0.2 * fade})` : `rgba(255,235,150,${0.28 * fade})`;
      ctx.beginPath(); ctx.moveTo(mx, my); ctx.arc(mx, my, 420, an, an + 0.13); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    const ring = 10 + e * 260, RB = ['#ff6b7a', '#ffb44a', '#ffe066', '#7dff8a', '#7fd8ff', '#c08cff'];
    for (let j = 0; j < 48; j++) {                                  // duhový kruh kouzelného prachu
      const an = j / 48 * Math.PI * 2 + e * 2;
      ctx.globalAlpha = fade; px(ctx, RB[j % 6], Math.round(mx + Math.cos(an) * ring), Math.round(my + Math.sin(an) * ring * 0.7), 2, 2);
    }
    for (let s = 0; s < 34; s++) {                                   // hvězdičky po celé obrazovce
      if ((Math.floor(G.t * 8) + s) % 3 === 0) continue;
      const sx = Math.round((s * 97.3 + 13) % VW), sy = Math.round((s * 57.7 + 7) % (VH - 10)) + Math.round(e * 12);
      const big = s % 4 === 0, c1 = ['#ffffff', '#fff6a8', '#ffc2e8', '#c8f0ff'][s % 4];
      ctx.globalAlpha = fade;
      px(ctx, c1, sx, sy - (big ? 3 : 2), 1, big ? 7 : 5); px(ctx, c1, sx - (big ? 3 : 2), sy, big ? 7 : 5, 1);
      if (big) px(ctx, '#ffffff', sx - 1, sy - 1, 3, 3);
    }
    ctx.globalAlpha = 1;
    if (k > 0.82) { ctx.fillStyle = `rgba(255,255,255,${(k - 0.82) / 0.18 * 0.85})`; ctx.fillRect(0, 0, VW, VH); }   // bílý záblesk
  }
  if (!hud) return;
  if (G.state !== 'end') drawHud();
  if (G.state === 'play' && G.intro > 0) {
    ctx.globalAlpha = Math.min(1, G.intro / 0.4);
    box(70, 56, 180, 52, '#ffd84a');
    text('ÚROVEŇ ' + (G.li + 1), 160, 70, '#ffe066', 'center', 16);
    text(LV.name, 160, 93, '#ffffff', 'center');
    ctx.globalAlpha = 1;
  }
  if (LV.kart && G.state === 'play' && G.intro <= 0) {                // odpočet startu
    if (G.count > 0 && G.count <= 3) { box(136, 50, 48, 36, '#ffd84a'); text(String(Math.ceil(G.count)), 160, 60, ['#7dff8a', '#ffe066', '#ff5a6e'][Math.ceil(G.count) - 1], 'center', 16); }
    else if (G.goT > 0) text('START!', 160, 60, '#7dff8a', 'center', 16);
  }
  const key = isTouch ? 'SKOK' : 'MEZERNÍK';
  if (G.state === 'win' && LV.kart) overlay([G.place === 1 ? 'VÍTĚZSTVÍ!' : 'V CÍLI!', '', G.place + '. MÍSTO ZE 3', 'Zlaťáky: ' + G.coinsGot + ' / ' + G.coinsTotal, key + ' = další úroveň'], '#ffe066');
  else if (G.state === 'win') overlay(['HOTOVO!', '', 'Zlaťáky: ' + G.coinsGot + ' / ' + G.coinsTotal, key + ' = další úroveň'], '#ffe066');
  if (G.state === 'over') overlay(['KONEC HRY', '', 'Nevadí, zkus to znovu!', key + ' = znovu'], '#ff6b7a');
  if (G.state === 'end') {
    ctx.fillStyle = 'rgba(20,10,40,.72)'; ctx.fillRect(0, 0, VW, VH);
    drawHeroScene(160, 150, G.t, 44, true);
    text('NEPŘEMOŽITELNÍ!', 160, 14, '#ffe066', 'center', 16);
    text('Super pětka je doma!', 160, 36, '#ffffff', 'center');
    text('Zlaťáky: ' + G.coinsGot + ' / ' + G.coinsTotal, 160, 50, '#ffe066', 'center');
    text(key + ' = menu', 160, 168, '#ffffff', 'center');
  }
}

// ---------------------------------------------------------------- superhrdinové (menu a závěr)
const CAPE = ['#3a5f9a', '#24242e', '#ff5aa8', '#e0242e', '#f5b400'];   // Števo modrý, Miro černý, Žofka růžová, Ďuro červený, Maťo zlatý
function drawHero(ci, x, by, t, lift) {
  const c = CHARS[ci], im = IMG[c.id], sw = im.width - 2, sh = im.height - 2, dog = false;
  const dx = Math.round(x - sw / 2), dy = Math.round(by - sh - lift);
  const top = dy + (dog ? 4 : c.id === 'zofka' ? 9 : 10), bottom = dog ? dy + 10 : dy + sh - 2, ax = dog ? dx + 7 : dx + 4;
  for (let y = top; y <= bottom; y++) {                          // plášť vlající za zády
    const j = y - top, wave = Math.round(Math.sin(t * 7 - j * 0.5) * 1.5);
    const w = 3 + Math.floor(j * (dog ? 0.7 : 0.3)), x0 = ax - Math.floor(j * (dog ? 1.3 : 0.5)) - w + wave;
    px(ctx, OUT, x0 - 1, y, w + 2, 1); px(ctx, CAPE[ci], x0, y, w, 1);
  }
  spr(c.id, dx, dy);
  drawAccessory(c.id, dx, dy, sw, false, t, false);
}
function drawHeroScene(cx0, by, t, spacing, fly) {
  ctx.save(); ctx.translate(cx0, by - 28);
  for (let k = 0; k < 12; k++) {
    const a = k * Math.PI / 6 + t * 0.25;
    ctx.fillStyle = k % 2 ? 'rgba(255,255,255,0.16)' : 'rgba(255,225,110,0.2)';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 300, a, a + Math.PI / 12); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  if (!fly) for (let j = 0; j < 8; j++) {                         // skalní podstavec
    const hw = Math.round(spacing * 2.6 - j * 3);
    px(ctx, OUT, cx0 - hw - 1, by + j, hw * 2 + 2, 1); px(ctx, j < 2 ? '#c8ccd8' : '#8d93a3', cx0 - hw, by + j, hw * 2, 1);
  }
  for (let k = 0; k < 10; k++) {                                   // třpytky
    const sx = cx0 + Math.sin(k * 2.3 + t * 0.7) * spacing * 2.8, sy = by - 40 + Math.cos(k * 1.7 + t * 0.9) * 26;
    if ((Math.floor(t * 4) + k) % 3 === 0) { px(ctx, '#fff6a8', Math.round(sx), Math.round(sy) - 1, 1, 3); px(ctx, '#fff6a8', Math.round(sx) - 1, Math.round(sy), 3, 1); }
  }
  CHARS.forEach((c, i) => drawHero(i, cx0 + (i - 2) * spacing, by, t, fly ? 10 + Math.sin(t * 3 + i) * 5 : Math.abs(Math.sin(t * 2 + i * 0.6)) * 2));
}
function overlay(lines, col) {
  ctx.fillStyle = 'rgba(20,10,30,.62)'; ctx.fillRect(0, 0, VW, VH);
  text(lines[0], 160, 44, col, 'center', 16);
  lines.slice(1).forEach((l, i) => text(l, 160, 70 + i * 14, '#ffffff', 'center'));
}

const PORTRAIT_X = [220, 240, 260, 280, 300];
function drawHud() {
  const p = G.p, st = CHARS[p.ci];
  ctx.drawImage(IMG.coin, 5, 5);
  text(G.coinsGot + '/' + G.coinsTotal, 17, 6, '#ffe066');
  for (let i = 0; i < Math.max(3, G.hearts); i++) ctx.drawImage(i < G.hearts ? IMG.heart : IMG.heartEmpty, 5 + i * 10, 17);
  if (p.star > 0) { ctx.drawImage(IMG.star, 58, 15); text(String(Math.ceil(p.star)), 70, 17, '#ffe066'); }
  if (p.headUnder || p.air < st.air - 0.05) {
    const frac = clamp(p.air / st.air, 0, 1);
    ctx.drawImage(AIRIMG, 5, 27);
    px(ctx, OUT, 17, 28, 42, 7);
    px(ctx, frac < 0.3 && Math.floor(G.t * 6) % 2 ? '#ff5a6e' : '#7fd8ff', 18, 29, Math.round(40 * frac), 5);
  }
  text((G.li + 1) + ': ' + LV.name, 140, 7, '#ffffff', 'center');
  CHARS.forEach((c, i) => {
    const x = PORTRAIT_X[i], y = 3, active = i === p.ci, im = IMG[c.id];
    px(ctx, active ? '#ffd84a' : OUT, x, y, 18, 16);
    px(ctx, active ? '#9a86d8' : '#5a4c86', x + 1, y + 1, 16, 14);
    const [sx, sw] = c.crop;
    ctx.drawImage(im, sx, 0, sw, 13, x + 9 - Math.floor(sw / 2), y + 2, sw, 13);
    if (!active) px(ctx, 'rgba(20,10,30,.4)', x + 1, y + 1, 16, 14);
  });
  if (p.kart) {                                                       // závod: pořadí a turbo
    text(kartPlace() + '. MÍSTO', 140, 20, '#ffffff', 'center');
    text('TURBO', 318, 23, p.turboCd > 0 ? '#8a8aa0' : '#7fd8ff', 'right');
    px(ctx, OUT, 5, 28, 42, 6); px(ctx, p.turboCd > 0 ? '#5a6a8a' : '#7fd8ff', 6, 29, Math.round(40 * (1 - p.turboCd / 5)), 4);
  } else text(st.power, 318, 23, CHARS[p.ci].color, 'right');
  let lines = G.toast && G.intro <= 0 ? G.toast.lines : null;
  if (!lines && G.state === 'play' && G.intro <= 0) {
    const pc = p.x + p.w / 2;
    for (const s of LV.signs) if (Math.abs(s.x * T + 8 - pc) < 40 && Math.abs(s.row * T - (p.y + p.h)) < 48) { lines = s.text; break; }
  }
  if (lines) {
    const w = Math.max(...lines.map(l => textWidth(l))) + 12, h = lines.length * 12 + 7;
    box(Math.round(160 - w / 2), 36, Math.round(w), h, '#ffd84a');
    lines.forEach((l, i) => text(l, 160, 43 + i * 12, '#ffffff', 'center'));
  }
}

// ---------------------------------------------------------------- titulní obrazovka
let titleGround = null;
const titleBox = i => [4 + (i % 4) * 79, 114 + Math.floor(i / 4) * 27];
function drawTitle(t, sel, best) {
  if (!titleGround) titleGround = makeCanvas(W + 32, 40, g => { for (let i = 0; i < 22; i++) { drawGroundTile(g, i * 16, 0, GROUND.grass, { t: true }, true); drawGroundTile(g, i * 16, 16, GROUND.grass, {}, false); } });
  VW = W; VH = H;
  drawBackground(THEMES.garden, t * 14, 148, t);
  ctx.drawImage(titleGround, -(Math.floor(t * 14) % 16), 148);
  drawHeroScene(160, 100, t, 36, false);
  text('SUPER PĚTKA', 160, 4, '#ffe066', 'center', 16);
  text('PO 20 LETECH', 160, 24, '#ff8a3a', 'center');
  for (let i = 0; i < LEVELS.length; i++) {
    const [bx, by] = titleBox(i), on = i === sel;
    px(ctx, on ? '#ffd84a' : OUT, bx, by, 76, 24);
    px(ctx, on ? '#5a3c8a' : 'rgba(30,20,50,.88)', bx + 1, by + 1, 74, 22);
    text(String(i + 1), bx + 3, by + 4, '#ffe066');
    text(LEVEL_NAMES[i], bx + 13, by + 4, '#ffffff');
    if (best[i] != null) { ctx.drawImage(IMG.coin, bx + 13, by + 13); text(String(best[i]), bx + 25, by + 14, '#ffe066'); }
  }
  text(isTouch ? 'Ťukni na úroveň' : 'ŠIPKY = výběr, MEZERNÍK = hrát', 160, 170, '#ffffff', 'center');
}
