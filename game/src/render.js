// render.js — everything VEIL ACCORD draws.
// One job: paint the current state on the canvas — star map, ship,
// planets, HUD chips, system panel, discovery log, modals, title and
// end screens. It reads state, it never changes it.
import { SYSTEMS, ROUTES, FACTIONS, TRADES, ACCORD_COST, MAX_CYCLE, ACCORDS_TO_WIN } from './data.js';
import { systemById, neighbours, jumpCost, totalGoodwill, canAccord, factionOfCurrent } from './world.js';
import { mulberry32, range } from './rng.js';
import { drawPortrait } from './portraits.js';

export const W = 1280;
export const H = 480;
export const PANEL_X = 884;

const stars = (() => {
  const rng = mulberry32(20261204);
  const out = [];
  for (let i = 0; i < 220; i++) {
    out.push({ x: rng() * W, y: 52 + rng() * (H - 60), r: 0.4 + rng() * 1.4, tw: rng() * 6.28, sp: 0.5 + rng() * 2 });
  }
  return out;
})();

const nebulae = (() => {
  const rng = mulberry32(777);
  const cols = ['rgba(90,60,180,0.20)', 'rgba(30,120,140,0.16)', 'rgba(180,60,110,0.14)', 'rgba(60,90,200,0.16)'];
  const out = [];
  for (let i = 0; i < 7; i++) {
    out.push({ x: 40 + rng() * 800, y: 70 + rng() * 380, r: 90 + rng() * 130, c: cols[i % cols.length] });
  }
  return out;
})();

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function chip(ctx, x, y, label, value, color, w) {
  ctx.fillStyle = 'rgba(10,16,34,0.85)';
  roundRect(ctx, x, y, w, 30, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.font = 'bold 10px monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#8fa3c8'; ctx.fillText(label, x + 8, y + 11);
  ctx.font = 'bold 14px monospace'; ctx.fillStyle = color;
  ctx.fillText(String(value), x + 8, y + 22);
}

export function drawButton(ctx, b, t) {
  const hover = b.hover ? 1 : 0;
  ctx.fillStyle = b.disabled ? 'rgba(40,46,66,0.9)' : (b.accent ? '#c9a227' : (hover ? '#2a3a5f' : '#1c2742'));
  roundRect(ctx, b.x, b.y, b.w, b.h, 6); ctx.fill();
  ctx.strokeStyle = b.disabled ? 'rgba(255,255,255,0.10)' : (b.accent ? '#ffe9a8' : 'rgba(160,190,255,0.5)');
  ctx.lineWidth = 1; ctx.stroke();
  ctx.font = `bold ${b.small ? 11 : 13}px sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = b.disabled ? '#5c6a8a' : (b.accent ? '#1a1405' : '#eaf0ff');
  ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 0.5);
}

function drawShip(ctx, g, t) {
  const s = g.ship;
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.rotate(s.angle);
  if (s.thrust > 0.05) {
    const fl = 14 + 8 * Math.sin(t * 30) + s.thrust * 10;
    const grad = ctx.createLinearGradient(0, 0, -fl, 0);
    grad.addColorStop(0, 'rgba(255,220,120,0.95)');
    grad.addColorStop(1, 'rgba(255,90,40,0)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.moveTo(-6, -4); ctx.lineTo(-fl, 0); ctx.lineTo(-6, 4); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#dfe9ff';
  ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-8, -9); ctx.lineTo(-4, 0); ctx.lineTo(-8, 9); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c9a227';
  ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(-2, -4); ctx.lineTo(-2, 4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#38c8e8';
  ctx.beginPath(); ctx.arc(4, 0, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Glow + label (below the ship when it rides high, so the label never
  // collides with the top bar).
  ctx.fillStyle = 'rgba(120,180,255,0.25)';
  ctx.beginPath(); ctx.arc(s.x, s.y, 18, 0, Math.PI * 2); ctx.fill();
  ctx.font = 'bold 10px monospace'; ctx.textAlign = 'center';
  ctx.fillStyle = '#eaf0ff';
  if (s.y < 90) {
    ctx.textBaseline = 'top';
    ctx.fillText('SS ACCORD', s.x, s.y + 20);
  } else {
    ctx.textBaseline = 'bottom';
    ctx.fillText('SS ACCORD', s.x, s.y - 20);
  }
}

function drawSystem(ctx, g, sys, t, hoverId) {
  const hovered = hoverId === sys.id;
  const isCurrent = g.current === sys.id;
  const isTarget = g.target === sys.id;
  const contacted = sys.faction && g.contacted[sys.faction];
  const accorded = sys.faction && g.accords.includes(sys.faction);
  const r = sys.kind === 'station' ? 13 : sys.kind === 'planet' ? 17 : 12;

  if (sys.kind === 'planet') {
    const grad = ctx.createRadialGradient(sys.x - r * 0.35, sys.y - r * 0.35, 2, sys.x, sys.y, r + 8);
    grad.addColorStop(0, sys.color);
    grad.addColorStop(0.55, sys.color);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(sys.x, sys.y, r + 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = sys.color;
    ctx.beginPath(); ctx.arc(sys.x, sys.y, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath(); ctx.arc(sys.x + 4, sys.y + 3, r * 0.55, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(sys.x, sys.y, r * 0.6, 0.4, 2.4); ctx.stroke();
    if (sys.id === 'ember' || sys.id === 'choir') {
      ctx.strokeStyle = sys.color; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(sys.x, sys.y, r + 9, 5, -0.35, 0, Math.PI * 2); ctx.stroke();
    }
  } else if (sys.kind === 'station') {
    ctx.fillStyle = '#e8f0ff';
    ctx.fillRect(sys.x - 12, sys.y - 4, 24, 8);
    ctx.fillRect(sys.x - 4, sys.y - 12, 8, 24);
    ctx.fillStyle = '#c9a227';
    ctx.beginPath(); ctx.arc(sys.x, sys.y, 4, 0, Math.PI * 2); ctx.fill();
  } else {
    // anomaly / relic / ruin: pulsing diamond marker.
    const p = 1 + 0.25 * Math.sin(t * 3 + sys.x);
    ctx.save();
    ctx.translate(sys.x, sys.y); ctx.rotate(Math.PI / 4); ctx.scale(p, p);
    ctx.fillStyle = sys.color;
    ctx.fillRect(-8, -8, 16, 16);
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.5;
    ctx.strokeRect(-8, -8, 16, 16);
    ctx.restore();
  }

  if (g.scanned[sys.id]) {
    ctx.fillStyle = '#7ef0c1';
    ctx.font = 'bold 11px monospace'; ctx.textAlign = 'left';
    ctx.fillText('✓', sys.x + r + 4, sys.y - r - 2);
  }
  if (accorded) {
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 12px monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText('★ ACCORD', sys.x + r + 4, sys.y + r + 28);
  } else if (contacted) {
    ctx.fillStyle = sys.color;
    ctx.font = 'bold 10px monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText('● CONTACT', sys.x + r + 4, sys.y + r + 28);
  }

  // Name label.
  ctx.font = `bold ${hovered || isCurrent ? 12 : 11}px monospace`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  ctx.fillStyle = isCurrent ? '#ffffff' : hovered ? '#ffe9a8' : '#c7d3ea';
  ctx.fillText(sys.name, sys.x, sys.y + r + 2);
  ctx.font = '10px monospace';
  ctx.fillStyle = '#7d8fb5';
  ctx.fillText(sys.sub, sys.x, sys.y + r + 15);

  if (isCurrent) {
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.arc(sys.x, sys.y, r + 12 + 2 * Math.sin(t * 2), 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  }
  if (isTarget) {
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(sys.x, sys.y, r + 8, 0, Math.PI * 2); ctx.stroke();
  }
}

function drawTopBar(ctx, g) {
  ctx.fillStyle = '#0a1024';
  ctx.fillRect(0, 0, W, 46);
  ctx.fillStyle = '#131c38';
  ctx.fillRect(0, 46, W, 2);
  ctx.font = 'bold 17px sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('✦ VEIL ACCORD', 12, 24);
  ctx.font = '10px monospace'; ctx.fillStyle = '#8fa3c8';
  ctx.fillText('FIRST CONTACT · THE VEIL REACH', 12, 38);

  const chips = [
    ['FUEL', g.res.fuel, g.res.fuel <= 20 ? '#ff6b6b' : '#7ef0c1', 62],
    ['SUPPLIES', g.res.supplies, '#e8f0ff', 76],
    ['ALLOYS', g.res.alloys, '#c9b8ff', 62],
    ['XENO', g.res.xeno, '#3ddc97', 56],
    ['GOODWILL', totalGoodwill(g), '#ffd166', 76],
    ['ACCORDS', `${g.accords.length}/${ACCORDS_TO_WIN}`, '#ffd166', 70],
    ['CYCLE', `${Math.min(g.cycle, MAX_CYCLE)}/${MAX_CYCLE}`, g.cycle >= MAX_CYCLE - 1 ? '#ff6b6b' : '#38c8e8', 62],
  ];
  let x = 300;
  for (const [label, value, color, w] of chips) {
    chip(ctx, x, 8, label, value, color, w);
    x += w + 8;
  }
}

function drawMap(ctx, g, t, hover) {
  // Deep space.
  const bg = ctx.createLinearGradient(0, 48, 0, H);
  bg.addColorStop(0, '#070b1d'); bg.addColorStop(1, '#0d1230');
  ctx.fillStyle = bg; ctx.fillRect(0, 48, PANEL_X, H - 48);
  for (const n of nebulae) {
    const grad = ctx.createRadialGradient(n.x, n.y, 4, n.x, n.y, n.r);
    grad.addColorStop(0, n.c); grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill();
  }
  for (const s of stars) {
    const a = 0.35 + 0.6 * Math.abs(Math.sin(t * s.sp + s.tw));
    ctx.fillStyle = `rgba(230,238,255,${a})`;
    ctx.fillRect(s.x, s.y, s.r, s.r);
  }

  // Routes.
  for (const [a, b] of ROUTES) {
    const sa = systemById(a); const sb = systemById(b);
    const active = (g.current === a && g.target === b) || (g.current === b && g.target === a);
    ctx.strokeStyle = active ? 'rgba(255,209,102,0.9)' : 'rgba(140,165,220,0.28)';
    ctx.lineWidth = active ? 2 : 1;
    ctx.setLineDash([3, 6]);
    ctx.beginPath(); ctx.moveTo(sa.x, sa.y); ctx.lineTo(sb.x, sb.y); ctx.stroke();
    ctx.setLineDash([]);
  }

  // Scan pulses.
  for (const p of g.pulses) {
    const a = Math.max(0, 1 - p.age / p.life);
    ctx.strokeStyle = `rgba(126,240,193,${0.7 * a})`;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (p.age / p.life), 0, Math.PI * 2); ctx.stroke();
  }

  // Particles (exhaust).
  for (const pt of g.particles) {
    ctx.fillStyle = `rgba(255,${160 + Math.floor(60 * pt.life)},80,${pt.life})`;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, 1.5 + pt.life, 0, Math.PI * 2); ctx.fill();
  }

  for (const sys of SYSTEMS) drawSystem(ctx, g, sys, t, hover.systemId);

  drawShip(ctx, g, t);

  // Flight progress / hint line.
  ctx.font = '11px monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  if (g.flying) {
    ctx.fillStyle = '#ffd166';
    ctx.fillText(`▶ FLYING TO ${systemById(g.flying.to).name}…`, 16, H - 14);
  } else {
    ctx.fillStyle = '#7d8fb5';
    ctx.fillText('CLICK a system to plot a course · F fly · S scan · H hail · T trade · R restart · M sound', 16, H - 14);
  }

  // Banner.
  if (g.banner && t < g.banner.until) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, (g.banner.until - t) * 2);
    ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center';
    const bw = ctx.measureText(g.banner.text).width + 48;
    ctx.fillStyle = 'rgba(10,16,34,0.92)';
    roundRect(ctx, (PANEL_X - bw) / 2, 64, bw, 40, 8); ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText(g.banner.text, PANEL_X / 2, 85);
    ctx.restore();
  }
}

function drawPanel(ctx, g, t, hover) {
  ctx.fillStyle = '#0c1226';
  ctx.fillRect(PANEL_X, 48, W - PANEL_X, H - 48);
  ctx.fillStyle = '#131c38';
  ctx.fillRect(PANEL_X, 48, 2, H - 48);

  const sys = systemById(g.current);
  const fac = factionOfCurrent(g);
  let y = 62;
  ctx.font = 'bold 12px monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#8fa3c8';
  ctx.fillText('CURRENT SYSTEM', PANEL_X + 16, y);
  y += 18;
  ctx.font = 'bold 19px sans-serif'; ctx.fillStyle = '#ffffff';
  ctx.fillText(sys.name, PANEL_X + 16, y);
  y += 20;
  ctx.font = '12px sans-serif'; ctx.fillStyle = sys.color;
  ctx.fillText(sys.sub, PANEL_X + 16, y);
  y += 8;
  if (sys.site) {
    ctx.font = '11px monospace'; ctx.fillStyle = '#7ef0c1';
    ctx.fillText((g.scanned[sys.id] ? '✓ SURVEYED: ' : '◇ SITE: ') + sys.site, PANEL_X + 16, y + 10);
    y += 10;
  }
  if (fac) {
    y += 12;
    ctx.font = '11px monospace'; ctx.fillStyle = '#8fa3c8';
    ctx.fillText(`GOODWILL — ${fac.name.toUpperCase()}`, PANEL_X + 16, y);
    y += 8;
    const gw = g.goodwill[fac.id];
    ctx.fillStyle = '#1c2742';
    roundRect(ctx, PANEL_X + 16, y, 220, 10, 5); ctx.fill();
    ctx.fillStyle = fac.color;
    roundRect(ctx, PANEL_X + 16, y, Math.max(4, 220 * (gw / 100)), 10, 5); ctx.fill();
    ctx.font = 'bold 11px monospace'; ctx.fillStyle = '#ffffff';
    ctx.fillText(`${gw} / 100`, PANEL_X + 244, y + 5);
    y += 12;
    ctx.font = '11px monospace'; ctx.fillStyle = g.contacted[fac.id] ? '#7ef0c1' : '#7d8fb5';
    ctx.fillText(g.contacted[fac.id] ? (g.accords.includes(fac.id) ? '★ ACCORD SIGNED' : '● FIRST CONTACT MADE') : '○ UNCONTACTED — HAIL THEM', PANEL_X + 16, y + 6);
    y += 8;
  }

  // Action buttons.
  const bw = 364, bh = 30, bx = PANEL_X + 16;
  const btns = [];
  const target = g.target ? systemById(g.target) : null;
  if (target && target.id !== g.current) {
    btns.push({ id: 'fly', label: `FLY TO ${target.name}  (${jumpCost(g.current, target.id)} FUEL)`, disabled: g.res.fuel < jumpCost(g.current, target.id) || !!g.flying, accent: true });
  }
  if (sys.site) {
    btns.push({ id: 'scan', label: g.scanned[sys.id] ? `✓ ${sys.site.toUpperCase()} SURVEYED` : `SCAN ${sys.site.toUpperCase()}  [S]`, disabled: !!g.scanned[sys.id] || !!g.flying });
  }
  if (fac) {
    btns.push({ id: 'hail', label: g.contacted[fac.id] ? `HAIL ${fac.name.toUpperCase()} AGAIN  [H]` : `HAIL ${fac.name.toUpperCase()}  [H]`, disabled: !!g.flying });
    if (g.contacted[fac.id] && !g.accords.includes(fac.id)) {
      btns.push({ id: 'accord', label: `PROPOSE ACCORD  (50 GOODWILL + 10 ALLOYS)`, disabled: !canAccord(g, fac.id), accent: canAccord(g, fac.id) });
    }
    if (g.contacted[fac.id]) btns.push({ id: 'trade', label: `TRADE WITH ${fac.name.toUpperCase()}  [T]`, disabled: !!g.flying });
  }
  if (g.current === 'solace') {
    btns.push({ id: 'refuel', label: 'REFUEL AT SOLACE  (10 ALLOYS → 40 FUEL)', disabled: g.res.alloys < 10 || g.res.fuel >= 100 });
  }
  y += 16;
  for (const b of btns) {
    b.x = bx; b.y = y; b.w = bw; b.h = bh;
    b.hover = hover.buttonId === b.id;
    drawButton(ctx, b, t);
    y += bh + 6;
  }
  g._buttons = btns;

  // Discovery log (drawButton above leaves textAlign centered: reset it).
  y += 8;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.font = 'bold 12px monospace'; ctx.fillStyle = '#8fa3c8';
  ctx.fillText('DISCOVERY LOG', PANEL_X + 16, y);
  ctx.fillStyle = '#ffd166';
  ctx.fillText(`${g.discovered.length} FOUND`, PANEL_X + 300, y);
  y += 10;
  ctx.strokeStyle = 'rgba(255,255,255,0.15)';
  ctx.beginPath(); ctx.moveTo(PANEL_X + 16, y); ctx.lineTo(W - 16, y); ctx.stroke();
  y += 8;
  ctx.textBaseline = 'top';
  const entries = g.log.slice(0, 6);
  if (entries.length === 0) {
    ctx.font = '12px sans-serif'; ctx.fillStyle = '#5c6a8a';
    ctx.fillText('Nothing found yet. Fly somewhere', PANEL_X + 16, y);
    ctx.fillText('worth reaching — and hail it.', PANEL_X + 16, y + 16);
  }
  for (const e of entries) {
    ctx.font = 'bold 10px monospace';
    ctx.fillStyle = e.kind === 'discovery' ? '#7ef0c1' : e.kind === 'travel' ? '#38c8e8' : '#8fa3c8';
    ctx.fillText(`C${e.cycle}`, PANEL_X + 16, y);
    ctx.font = '12px sans-serif';
    ctx.fillStyle = '#dbe4f5';
    const words = wrapText(ctx, e.text, 320);
    ctx.fillText(words[0] || '', PANEL_X + 48, y);
    y += 15;
    for (let i = 1; i < Math.min(words.length, 2); i++) {
      ctx.fillText(words[i], PANEL_X + 48, y);
      y += 15;
    }
    y += 3;
  }
}

function wrapText(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [''];
  for (const w of words) {
    const test = lines[lines.length - 1] ? `${lines[lines.length - 1]} ${w}` : w;
    if (ctx.measureText(test).width > maxW && lines[lines.length - 1]) lines.push(w);
    else lines[lines.length - 1] = test;
  }
  return lines;
}

function drawModal(ctx, g, t, hover) {
  const m = g.modal;
  if (!m) return;
  ctx.fillStyle = 'rgba(4,6,16,0.72)';
  ctx.fillRect(0, 0, W, H);
  const mw = 700, mh = 356, mx = (W - mw) / 2, my = (H - mh) / 2;
  ctx.fillStyle = '#0d1428';
  roundRect(ctx, mx, my, mw, mh, 12); ctx.fill();
  ctx.strokeStyle = m.accent || '#38c8e8'; ctx.lineWidth = 2; ctx.stroke();

  g._modalButtons = [];
  if (m.kind === 'encounter') {
    const fac = FACTIONS[m.faction];
    ctx.font = 'bold 11px monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = fac.color;
    ctx.fillText(`FIRST CONTACT — ${fac.name.toUpperCase()} · ${fac.epithet.toUpperCase()}`, mx + 20, my + 24);
    drawPortrait(ctx, fac.portrait, mx + 20, my + 44, 150, 150, t);
    ctx.font = 'bold 12px monospace'; ctx.fillStyle = fac.color;
    ctx.fillText(`GOODWILL ${g.goodwill[fac.id]} / 100`, mx + 20, my + 212);
    ctx.fillStyle = '#8fa3c8';
    ctx.font = '11px monospace';
    ctx.fillText(fac.planet.toUpperCase(), mx + 20, my + 230);
    // Greeting text.
    ctx.font = '15px sans-serif'; ctx.fillStyle = '#eef2ff';
    ctx.textBaseline = 'top';
    const lines = wrapText(ctx, fac.greeting, 480);
    lines.slice(0, 4).forEach((ln, i) => ctx.fillText(ln, mx + 190, my + 44 + i * 20));
    // Choices.
    let y = my + 140;
    fac.choices.forEach((c, i) => {
      const b = { id: `choice-${i}`, x: mx + 190, y, w: 490, h: 52, label: c.label, small: false };
      b.hover = hover.buttonId === b.id;
      drawButton(ctx, b, t);
      ctx.font = '11px monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffd166';
      ctx.fillText(c.tag, mx + 202, y + 40);
      g._modalButtons.push(b);
      y += 60;
    });
    const close = { id: 'close', x: mx + mw - 116, y: my + mh - 34, w: 96, h: 24, label: 'WITHDRAW [ESC]', small: true };
    close.hover = hover.buttonId === 'close';
    drawButton(ctx, close, t);
    g._modalButtons.push(close);
  } else if (m.kind === 'trade') {
    const fac = FACTIONS[m.faction];
    ctx.font = 'bold 11px monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = fac.color;
    ctx.fillText(`TRADE — ${fac.name.toUpperCase()} · “FAIR WEIGHTS, HONEST SCALES.”`, mx + 20, my + 24);
    ctx.font = '13px sans-serif'; ctx.fillStyle = '#dbe4f5';
    ctx.fillText('Your hold:', mx + 20, my + 52);
    ctx.font = 'bold 14px monospace';
    ctx.fillText(`FUEL ${g.res.fuel} · SUPPLIES ${g.res.supplies} · ALLOYS ${g.res.alloys} · XENO ${g.res.xeno}`, mx + 20, my + 74);
    let y = my + 100;
    for (const tr of TRADES) {
      const afford = Object.entries(tr.cost).every(([k, v]) => (g.res[k] ?? 0) >= v);
      const b = { id: `trade-${tr.id}`, x: mx + 20, y, w: 430, h: 40, label: tr.label, disabled: !afford };
      b.hover = hover.buttonId === b.id;
      drawButton(ctx, b, t);
      ctx.font = '11px monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#8fa3c8';
      ctx.fillText(tr.note, mx + 466, y + 20);
      g._modalButtons.push(b);
      y += 48;
    }
    ctx.font = '12px sans-serif'; ctx.fillStyle = '#7ef0c1';
    ctx.fillText('Every trade raises goodwill with this faction by +2.', mx + 20, y + 6);
    const close = { id: 'close', x: mx + mw - 116, y: my + mh - 34, w: 96, h: 24, label: 'DONE [ESC]', small: true };
    close.hover = hover.buttonId === 'close';
    drawButton(ctx, close, t);
    g._modalButtons.push(close);
  } else if (m.kind === 'event') {
    const ev = m.event;
    ctx.font = 'bold 11px monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ff9f43';
    ctx.fillText(`DRIFT EVENT — ${ev.title}`, mx + 20, my + 24);
    ctx.font = '15px sans-serif'; ctx.fillStyle = '#eef2ff'; ctx.textBaseline = 'top';
    wrapText(ctx, ev.text, 640).slice(0, 3).forEach((ln, i) => ctx.fillText(ln, mx + 20, my + 48 + i * 20));
    let y = my + 140;
    ev.choices.forEach((c, i) => {
      const b = { id: `event-${i}`, x: mx + 20, y, w: 660, h: 52, label: c.label };
      b.hover = hover.buttonId === b.id;
      drawButton(ctx, b, t);
      ctx.font = '11px monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffd166';
      ctx.fillText(c.tag, mx + 32, y + 40);
      g._modalButtons.push(b);
      y += 60;
    });
  } else if (m.kind === 'outcome') {
    ctx.font = 'bold 11px monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = m.good ? '#7ef0c1' : '#ff9f43';
    ctx.fillText(m.title, mx + 20, my + 24);
    ctx.font = '15px sans-serif'; ctx.fillStyle = '#eef2ff'; ctx.textBaseline = 'top';
    wrapText(ctx, m.text, 640).slice(0, 6).forEach((ln, i) => ctx.fillText(ln, mx + 20, my + 52 + i * 21));
    const b = { id: 'close', x: mx + mw / 2 - 90, y: my + mh - 56, w: 180, h: 36, label: 'CONTINUE', accent: true };
    b.hover = hover.buttonId === 'close';
    drawButton(ctx, b, t);
    g._modalButtons.push(b);
  }
}

function drawTitle(ctx, g, t) {
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#05081a'); bg.addColorStop(1, '#0d1230');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  for (const n of nebulae) {
    const grad = ctx.createRadialGradient(n.x + 300, n.y, 4, n.x + 300, n.y, n.r);
    grad.addColorStop(0, n.c); grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(n.x + 300, n.y, n.r, 0, Math.PI * 2); ctx.fill();
  }
  for (const s of stars) {
    const a = 0.35 + 0.6 * Math.abs(Math.sin(t * s.sp + s.tw));
    ctx.fillStyle = `rgba(230,238,255,${a})`;
    ctx.fillRect(s.x, s.y, s.r, s.r);
  }
  // Big planet on the right.
  const px = 1020, py = 210;
  const grad = ctx.createRadialGradient(px - 40, py - 40, 10, px, py, 150);
  grad.addColorStop(0, '#3ddc97'); grad.addColorStop(0.6, '#1d7a52'); grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.arc(px, py, 150, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(61,220,151,0.8)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(px, py, 190, 22, -0.3, 0, Math.PI * 2); ctx.stroke();

  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('VEIL ACCORD', 60, 150);
  ctx.font = 'bold 22px sans-serif';
  ctx.fillStyle = '#ffd166';
  ctx.fillText('FIRST CONTACT · THE VEIL REACH', 62, 196);
  ctx.font = '16px sans-serif'; ctx.fillStyle = '#c7d3ea';
  ctx.fillText('Pilot the diplomatic courier SS Accord across nine systems.', 62, 236);
  ctx.fillText('Hail five alien peoples, forge three Accords — before cycle 12 ends.', 62, 260);
  ctx.fillText('Scan relics, trade in strange goods, and write the discovery log.', 62, 284);

  const pulse = 0.6 + 0.4 * Math.sin(t * 3);
  ctx.font = 'bold 20px sans-serif';
  ctx.fillStyle = `rgba(255,233,168,${pulse})`;
  ctx.fillText('▶  PRESS ENTER OR CLICK TO BEGIN THE EXPEDITION', 62, 340);

  ctx.font = '12px monospace'; ctx.fillStyle = '#7d8fb5';
  ctx.fillText('MOUSE click systems & buttons · KEYS F fly · S scan · H hail · T trade · R restart · M sound', 62, 400);
  ctx.fillText('A complete space exploration game — ship, planets, resources, discovery log. No network, no assets: all art drawn in code.', 62, 422);
}

function drawEnd(ctx, g, t) {
  ctx.fillStyle = 'rgba(4,6,16,0.82)';
  ctx.fillRect(0, 0, W, H);
  const win = g.endReason === 'win';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = 'bold 44px sans-serif';
  ctx.fillStyle = win ? '#ffd166' : '#ff8a8a';
  ctx.fillText(win ? '★ THE VEIL ACCORD IS SIGNED ★' : 'THE EXPEDITION ENDS', W / 2, 110);
  ctx.font = '17px sans-serif'; ctx.fillStyle = '#eef2ff';
  const msg = win
    ? 'Three peoples stand with humanity. The Veil is open — and it was words, not weapons, that opened it.'
    : g.endReason === 'stranded'
      ? 'Out of fuel, far from home. The Accord drifts silent among the stars it never got to greet.'
      : 'Cycle 12 has passed. The peoples of the Veil wait — but the expedition’s charter has run out.';
  ctx.fillText(msg, W / 2, 152);
  // Tally.
  const rows = [
    ['ACCORDS SIGNED', `${g.accords.length} / ${ACCORDS_TO_WIN}`],
    ['PEOPLES CONTACTED', `${Object.keys(g.contacted).length} / 5`],
    ['DISCOVERIES LOGGED', `${g.discovered.length}`],
    ['TOTAL GOODWILL', `${totalGoodwill(g)}`],
    ['FUEL REMAINING', `${g.res.fuel}`],
    ['FINAL SCORE', `${g.score}`],
  ];
  ctx.font = 'bold 15px monospace';
  rows.forEach(([k, v], i) => {
    const y = 196 + i * 28;
    ctx.textAlign = 'right'; ctx.fillStyle = '#8fa3c8';
    ctx.fillText(k, W / 2 - 20, y);
    ctx.textAlign = 'left'; ctx.fillStyle = '#ffffff';
    ctx.fillText(v, W / 2 + 20, y);
  });
  ctx.font = 'bold 16px sans-serif';
  ctx.fillStyle = 'rgba(255,233,168,0.8)';
  ctx.textAlign = 'center';
  ctx.fillText('PRESS R TO FLY AGAIN', W / 2, 396);
}

export function render(ctx, g, t, hover) {
  ctx.clearRect(0, 0, W, H);
  if (g.mode === 'title') {
    drawTitle(ctx, g, t);
    return;
  }
  drawTopBar(ctx, g);
  drawMap(ctx, g, t, hover);
  drawPanel(ctx, g, t, hover);
  drawModal(ctx, g, t, hover);
  if (g.mode === 'over') drawEnd(ctx, g, t);
}
