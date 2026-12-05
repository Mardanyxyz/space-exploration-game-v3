// portraits.js — procedural alien portraits for VEIL ACCORD.
// One job: draw each faction's envoy as code-drawn art inside the
// encounter modal — a spore-gardener, a crystal singer, an ember
// warrior, a tide-caller and a machine-mind. No image files.
import { mulberry32, range } from './rng.js';

function eyes(ctx, cx, cy, dx, dy, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(cx - dx, cy + dy, r, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + dx, cy + dy, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0a0a14';
  ctx.beginPath(); ctx.arc(cx - dx, cy + dy, r * 0.45, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + dx, cy + dy, r * 0.45, 0, Math.PI * 2); ctx.fill();
}

export function drawPortrait(ctx, kind, x, y, w, h, t) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const rng = mulberry32(kind.length * 7919 + 13);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  if (kind === 'spore') {
    // Myrrh: a bark-skinned gardener with glowing spore-lanterns.
    const g = ctx.createRadialGradient(cx, cy - 10, 10, cx, cy, 110);
    g.addColorStop(0, '#123f2c'); g.addColorStop(1, '#071a10');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#2f8f5f'; ctx.lineWidth = 3;
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * 0.42;
      ctx.beginPath();
      ctx.moveTo(cx, cy + 62);
      ctx.quadraticCurveTo(cx + Math.cos(a) * 40, cy + Math.sin(a) * 46, cx + Math.cos(a) * 78, cy + Math.sin(a) * 66);
      ctx.stroke();
    }
    ctx.fillStyle = '#4a7c59';
    ctx.beginPath(); ctx.ellipse(cx, cy + 8, 34, 44, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6fae7e';
    ctx.beginPath(); ctx.ellipse(cx, cy - 6, 24, 30, 0, 0, Math.PI * 2); ctx.fill();
    eyes(ctx, cx, cy - 4, 11, 0, 5, '#d8ffe9');
    for (let i = 0; i < 9; i++) {
      const px = x + 12 + rng() * (w - 24);
      const py = y + 12 + rng() * (h - 24);
      const pulse = 0.5 + 0.5 * Math.sin(t * 2 + i);
      ctx.fillStyle = `rgba(120,255,170,${0.35 + 0.5 * pulse})`;
      ctx.beginPath(); ctx.arc(px, py, 2.5 + pulse * 2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = '#3ddc97'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy + 26, 12, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  } else if (kind === 'crystal') {
    // Kessari: a faceted crystal singer.
    const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, 110);
    g.addColorStop(0, '#2c1a4d'); g.addColorStop(1, '#12081f');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#8b5cf6';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 62); ctx.lineTo(cx + 30, cy - 6); ctx.lineTo(cx + 16, cy + 58);
    ctx.lineTo(cx - 16, cy + 58); ctx.lineTo(cx - 30, cy - 6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c4b5fd';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 62); ctx.lineTo(cx + 30, cy - 6); ctx.lineTo(cx, cy + 10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e9d5ff';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 62); ctx.lineTo(cx - 30, cy - 6); ctx.lineTo(cx, cy + 10); ctx.closePath(); ctx.fill();
    eyes(ctx, cx, cy - 2, 10, 0, 4, '#ffffff');
    ctx.strokeStyle = 'rgba(196,181,253,0.7)'; ctx.lineWidth = 1.5;
    for (let i = 0; i < 5; i++) {
      const yy = y + 20 + i * 24;
      const amp = 8 + 6 * Math.sin(t * 3 + i);
      ctx.beginPath();
      ctx.moveTo(x + 14, yy);
      ctx.quadraticCurveTo(cx, yy + amp, x + w - 14, yy);
      ctx.stroke();
    }
  } else if (kind === 'ember') {
    // Varkesh: a horned ember warrior in war-paint.
    const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, 110);
    g.addColorStop(0, '#4d2408'); g.addColorStop(1, '#1c0d03');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#e8a34c';
    ctx.beginPath(); ctx.moveTo(cx - 34, cy - 30); ctx.quadraticCurveTo(cx - 58, cy - 66, cx - 26, cy - 58); ctx.quadraticCurveTo(cx - 30, cy - 34, cx - 34, cy - 30); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx + 34, cy - 30); ctx.quadraticCurveTo(cx + 58, cy - 66, cx + 26, cy - 58); ctx.quadraticCurveTo(cx + 30, cy - 34, cx + 34, cy - 30); ctx.fill();
    ctx.fillStyle = '#c96f2e';
    ctx.beginPath(); ctx.ellipse(cx, cy + 6, 34, 42, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#a34d1c';
    ctx.beginPath(); ctx.ellipse(cx, cy + 22, 26, 24, 0, 0, Math.PI * 2); ctx.fill();
    eyes(ctx, cx, cy - 2, 12, 0, 5, '#ffe08a');
    ctx.strokeStyle = '#ff9f43'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx - 20, cy - 22); ctx.lineTo(cx - 8, cy - 12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 20, cy - 22); ctx.lineTo(cx + 8, cy - 12); ctx.stroke();
    for (let i = 0; i < 7; i++) {
      const px = x + 16 + rng() * (w - 32);
      const py = y + h - 30 + rng() * 20;
      ctx.fillStyle = `rgba(255,${140 + Math.floor(rng() * 60)},40,${0.4 + 0.4 * Math.sin(t * 4 + i)})`;
      ctx.beginPath(); ctx.arc(px, py, 2 + rng() * 2, 0, Math.PI * 2); ctx.fill();
    }
  } else if (kind === 'tide') {
    // Lumen: a tide-caller of flowing glass water.
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, '#0a3340'); g.addColorStop(1, '#06222e');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(56,200,232,0.85)';
    ctx.beginPath();
    ctx.moveTo(cx - 30, cy + 62);
    ctx.bezierCurveTo(cx - 52, cy + 10, cx - 34, cy - 34, cx, cy - 52);
    ctx.bezierCurveTo(cx + 34, cy - 34, cx + 52, cy + 10, cx + 30, cy + 62);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(190,240,255,0.9)';
    ctx.beginPath(); ctx.ellipse(cx, cy - 18, 20, 26, 0, 0, Math.PI * 2); ctx.fill();
    eyes(ctx, cx, cy - 16, 9, 0, 4, '#06222e');
    ctx.strokeStyle = 'rgba(190,240,255,0.65)'; ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const yy = y + 92 + i * 16;
      const off = 10 * Math.sin(t * 2.2 + i * 1.3);
      ctx.beginPath();
      ctx.moveTo(cx - 34, yy);
      ctx.quadraticCurveTo(cx + off, yy + 8, cx + 34, yy);
      ctx.stroke();
    }
    for (let i = 0; i < 6; i++) {
      const bx = cx - 24 + i * 10;
      const by = y + h - 14 - ((t * 30 + i * 17) % 90);
      ctx.fillStyle = 'rgba(190,240,255,0.5)';
      ctx.beginPath(); ctx.arc(bx, by, 2.5, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    // Meridian: a machine-mind — concentric rings and a single optic.
    const g = ctx.createRadialGradient(cx, cy, 6, cx, cy, 110);
    g.addColorStop(0, '#4d3a08'); g.addColorStop(1, '#171106');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#ffd166';
    for (let i = 0; i < 4; i++) {
      ctx.lineWidth = i === 0 ? 4 : 1.5;
      ctx.beginPath(); ctx.arc(cx, cy, 18 + i * 14, 0, Math.PI * 2); ctx.stroke();
    }
    const sweep = t * 0.8;
    ctx.strokeStyle = 'rgba(255,209,102,0.9)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, 60, sweep, sweep + 0.9); ctx.stroke();
    ctx.fillStyle = '#0d0a02';
    ctx.beginPath(); ctx.arc(cx, cy, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(cx, cy, 7 + 1.5 * Math.sin(t * 3), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.font = '11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('M E R I D I A N', cx, y + h - 12);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.fillStyle = 'rgba(255,209,102,0.8)';
      ctx.fillRect(cx + Math.cos(a) * 74 - 2, cy + Math.sin(a) * 74 - 2, 4, 4);
    }
  }
  ctx.restore();
  // Frame.
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}
