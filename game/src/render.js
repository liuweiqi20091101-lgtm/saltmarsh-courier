// Saltmarsh Courier — canvas rendering: painterly island, landmarks,
// minimap with the delivery route, quest panel and day/night light.
import { WORLD, LANDMARKS, ROADS, QUESTS, landmark, questTarget, onLand } from './world.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function shadow(ctx, x, y, rx, ry) {
  ctx.fillStyle = 'rgba(30,45,40,0.22)';
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 6.29); ctx.fill();
}

function person(ctx, x, y, color, face, walk, scale = 1, parcel = false) {
  const bob = Math.sin(walk * 6.28) * 2.2 * scale;
  shadow(ctx, x, y + 16 * scale, 13 * scale, 5 * scale);
  ctx.strokeStyle = '#33413d'; ctx.lineWidth = 4.4 * scale; ctx.lineCap = 'round';
  const swing = Math.sin(walk * 6.28) * 7 * scale;
  ctx.beginPath();
  ctx.moveTo(x, y + 2 * scale); ctx.lineTo(x + swing, y + 16 * scale);
  ctx.moveTo(x, y + 2 * scale); ctx.lineTo(x - swing, y + 16 * scale);
  ctx.stroke();
  ctx.fillStyle = color;
  rr(ctx, x - 8 * scale, y - 16 * scale + bob, 16 * scale, 20 * scale, 6 * scale); ctx.fill();
  ctx.fillStyle = '#f0c8a0';
  ctx.beginPath(); ctx.arc(x, y - 23 * scale + bob, 7.5 * scale, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#5b4632';
  ctx.beginPath(); ctx.arc(x, y - 26 * scale + bob, 7.5 * scale, 3.4, 6.0); ctx.fill();
  if (parcel) {
    ctx.fillStyle = '#c98f4e';
    rr(ctx, x + face * 9 * scale - 7 * scale, y - 12 * scale + bob, 14 * scale, 11 * scale, 2); ctx.fill();
    ctx.strokeStyle = '#8c5a3b'; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x + face * 9 * scale, y - 12 * scale + bob);
    ctx.lineTo(x + face * 9 * scale, y - 1 * scale + bob); ctx.stroke();
  }
}

function house(ctx, h) {
  shadow(ctx, h.x, h.y + h.h / 2, h.w * 0.62, 9);
  ctx.fillStyle = '#f4ead2';
  rr(ctx, h.x - h.w / 2, h.y - h.h / 2, h.w, h.h, 4); ctx.fill();
  ctx.fillStyle = h.roof;
  ctx.beginPath();
  ctx.moveTo(h.x - h.w / 2 - 6, h.y - h.h / 2 + 4);
  ctx.lineTo(h.x, h.y - h.h / 2 - h.h * 0.52);
  ctx.lineTo(h.x + h.w / 2 + 6, h.y - h.h / 2 + 4);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd97a';
  ctx.fillRect(h.x - h.w * 0.28, h.y - 2, 9, 11);
  ctx.fillRect(h.x + h.w * 0.14, h.y - 2, 9, 11);
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(h.x - 5, h.y + h.h / 2 - 16, 10, 16);
}

function tree(ctx, t, time) {
  const sway = Math.sin(time * 1.3 + t.sway) * 2;
  shadow(ctx, t.x, t.y + t.r * 0.55, t.r * 0.9, t.r * 0.32);
  ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(t.x, t.y + t.r * 0.5); ctx.lineTo(t.x + sway * 0.4, t.y - t.r * 0.3); ctx.stroke();
  if (t.pine) {
    ctx.fillStyle = '#2e6b4f';
    for (let i = 0; i < 3; i++) {
      const wdt = t.r * (1.25 - i * 0.3), yy = t.y - i * t.r * 0.62;
      ctx.beginPath();
      ctx.moveTo(t.x + sway - wdt, yy); ctx.lineTo(t.x + sway, yy - t.r * 1.05);
      ctx.lineTo(t.x + sway + wdt, yy); ctx.closePath(); ctx.fill();
    }
  } else {
    ctx.fillStyle = '#4d8f57';
    ctx.beginPath(); ctx.arc(t.x + sway, t.y - t.r * 0.55, t.r, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#63a866';
    ctx.beginPath(); ctx.arc(t.x + sway - t.r * 0.35, t.y - t.r * 0.85, t.r * 0.62, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#7fbc72';
    ctx.beginPath(); ctx.arc(t.x + sway + t.r * 0.3, t.y - t.r * 1.0, t.r * 0.42, 0, 6.29); ctx.fill();
  }
}

function landmarkArt(ctx, l, time) {
  const { x, y } = l;
  shadow(ctx, x, y + 46, 78, 16);
  ctx.fillStyle = 'rgba(244,234,210,0.55)';
  ctx.beginPath(); ctx.ellipse(x, y + 34, 96, 30, 0, 0, 6.29); ctx.fill();
  if (l.kind === 'lighthouse') {
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? '#f4ead2' : '#d64545';
      const wdt = 52 - i * 5;
      ctx.fillRect(x - wdt / 2, y + 34 - (i + 1) * 34, wdt, 34);
    }
    ctx.fillStyle = '#33413d'; ctx.fillRect(x - 17, y - 158, 34, 24);
    ctx.fillStyle = '#ffd97a'; ctx.beginPath(); ctx.arc(x, y - 146, 10, 0, 6.29); ctx.fill();
    const a = time * 0.7;
    const grad = ctx.createLinearGradient(x, y - 146, x + Math.cos(a) * 340, y - 146 + Math.sin(a) * 90);
    grad.addColorStop(0, 'rgba(255,217,122,0.5)'); grad.addColorStop(1, 'rgba(255,217,122,0)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.moveTo(x, y - 146);
    ctx.lineTo(x + Math.cos(a - 0.09) * 340, y - 146 + Math.sin(a - 0.09) * 95);
    ctx.lineTo(x + Math.cos(a + 0.09) * 340, y - 146 + Math.sin(a + 0.09) * 95);
    ctx.closePath(); ctx.fill();
  } else if (l.kind === 'windmill') {
    ctx.fillStyle = '#f2e3c6';
    ctx.beginPath(); ctx.moveTo(x - 38, y + 40); ctx.lineTo(x - 20, y - 92);
    ctx.lineTo(x + 20, y - 92); ctx.lineTo(x + 38, y + 40); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#b5543c';
    ctx.beginPath(); ctx.moveTo(x - 28, y - 90); ctx.lineTo(x, y - 126); ctx.lineTo(x + 28, y - 90); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.translate(x, y - 96); ctx.rotate(time * 0.55);
    ctx.fillStyle = 'rgba(244,234,210,0.92)';
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(13, -16); ctx.lineTo(13, -96); ctx.lineTo(0, -96); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = '#6b4a2f'; ctx.fillRect(x - 9, y + 8, 18, 32);
  } else if (l.kind === 'observatory') {
    ctx.fillStyle = '#e8e2d2'; rr(ctx, x - 62, y - 46, 124, 86, 8); ctx.fill();
    ctx.fillStyle = '#7d8fd4';
    ctx.beginPath(); ctx.arc(x, y - 44, 58, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#33413d'; ctx.fillRect(x - 9, y - 108, 18, 62);
    ctx.save(); ctx.translate(x + 8, y - 88); ctx.rotate(-0.7);
    ctx.fillStyle = '#c9a86a'; rr(ctx, 0, -9, 96, 18, 8); ctx.fill();
    ctx.fillStyle = '#8c5a3b'; rr(ctx, 82, -12, 18, 24, 4); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#ffd97a';
    for (const dx of [-38, 0, 38]) ctx.fillRect(x + dx - 7, y - 12, 14, 20);
  } else if (l.kind === 'market') {
    for (let i = -2; i <= 2; i++) {
      const sx = x + i * 62, sy = y + (Math.abs(i) % 2) * 26 - 8;
      ctx.fillStyle = '#8c5a3b'; ctx.fillRect(sx - 26, sy, 52, 30);
      ctx.fillStyle = ['#e2725b', '#e9b44c', '#4fae9b', '#c97b9a', '#7d8fd4'][i + 2];
      ctx.beginPath(); ctx.moveTo(sx - 34, sy + 2); ctx.lineTo(sx, sy - 34); ctx.lineTo(sx + 34, sy + 2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f4ead2';
      for (let j = -1; j <= 1; j++) ctx.fillRect(sx + j * 16 - 4, sy + 8, 8, 8);
    }
    for (let i = 0; i < 9; i++) {
      const lx = x - 150 + i * 37, ly = y - 78 + Math.sin(i * 1.1 + time * 2) * 3;
      ctx.strokeStyle = 'rgba(51,65,61,0.6)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(lx, y - 96); ctx.lineTo(lx, ly - 8); ctx.stroke();
      ctx.fillStyle = '#ffd97a'; ctx.beginPath(); ctx.arc(lx, ly, 7, 0, 6.29); ctx.fill();
      ctx.fillStyle = 'rgba(255,217,122,0.25)'; ctx.beginPath(); ctx.arc(lx, ly, 15, 0, 6.29); ctx.fill();
    }
  } else if (l.kind === 'harbor') {
    ctx.fillStyle = '#8c5a3b';
    for (let i = 0; i < 6; i++) ctx.fillRect(x - 130 + i * 44, y + 66, 36, 12);
    for (const bx of [-86, 26, 118]) {
      const bob = Math.sin(time * 1.6 + bx) * 3;
      ctx.fillStyle = '#b5543c';
      ctx.beginPath(); ctx.moveTo(x + bx - 38, y + 96 + bob); ctx.lineTo(x + bx + 38, y + 96 + bob);
      ctx.lineTo(x + bx + 24, y + 118 + bob); ctx.lineTo(x + bx - 24, y + 118 + bob); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x + bx, y + 96 + bob); ctx.lineTo(x + bx, y + 34 + bob); ctx.stroke();
      ctx.fillStyle = '#f4ead2';
      ctx.beginPath(); ctx.moveTo(x + bx + 3, y + 38 + bob); ctx.lineTo(x + bx + 34, y + 92 + bob);
      ctx.lineTo(x + bx + 3, y + 92 + bob); ctx.closePath(); ctx.fill();
    }
    house(ctx, { x: x - 40, y: y - 30, w: 84, h: 58, roof: '#b5543c' });
    house(ctx, { x: x + 74, y: y - 14, w: 66, h: 46, roof: '#5d7a8c' });
  } else { // shrine
    ctx.fillStyle = '#9db8ad';
    for (let i = 0; i < 3; i++) ctx.fillRect(x - 70 + i * 14, y + 30 - i * 16, 140 - i * 28, 16);
    ctx.fillStyle = '#4fae9b';
    ctx.fillRect(x - 56, y - 86, 14, 116); ctx.fillRect(x + 42, y - 86, 14, 116);
    ctx.fillRect(x - 78, y - 104, 156, 16); ctx.fillRect(x - 60, y - 66, 120, 11);
    const glow = 0.6 + Math.sin(time * 2.4) * 0.25;
    ctx.fillStyle = `rgba(127,224,196,${glow})`;
    ctx.beginPath(); ctx.arc(x, y - 18, 17, 0, 6.29); ctx.fill();
    ctx.fillStyle = 'rgba(127,224,196,0.22)';
    ctx.beginPath(); ctx.arc(x, y - 18, 34, 0, 6.29); ctx.fill();
  }
  ctx.font = '700 21px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(38,54,50,0.75)';
  const tw = ctx.measureText(l.name).width + 22;
  rr(ctx, x - tw / 2, y + 52, tw, 30, 15); ctx.fill();
  ctx.fillStyle = '#f7efdb'; ctx.fillText(l.name, x, y + 74);
}

export function draw(ctx, w, view, ui) {
  const { W, H } = view;
  const p = w.player;
  const camX = Math.max(0, Math.min(WORLD.w - W, p.x - W / 2));
  const camY = Math.max(0, Math.min(WORLD.h - H, p.y - H / 2));
  const day = Math.sin(w.clock * Math.PI); // 0 night .. 1 noon-ish

  // Sea
  const sea = ctx.createLinearGradient(0, 0, 0, H);
  sea.addColorStop(0, day > 0.25 ? '#3d8fa8' : '#1d4258');
  sea.addColorStop(1, day > 0.25 ? '#2b6f8e' : '#142f42');
  ctx.fillStyle = sea; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 2;
  for (let i = 0; i < 46; i++) {
    const wx = ((i * 263 + w.t * 22) % (W + 120)) - 60;
    const wy = (i * 137) % H;
    ctx.beginPath(); ctx.arc(wx, wy, 16 + (i % 4) * 6, 0.15, 2.6); ctx.stroke();
  }

  ctx.save();
  ctx.translate(-camX, -camY);

  // Island: sand rim then grass, drawn as the three land lobes.
  const lobes = [[1650, 1180, 1580, 1020], [2900, 620, 620, 520], [620, 1760, 560, 480]];
  for (const [cx, cy, rx, ry] of lobes) {
    ctx.fillStyle = '#e8d5a3';
    ctx.beginPath(); ctx.ellipse(cx, cy, rx + 26, ry + 26, 0, 0, 6.29); ctx.fill();
  }
  for (const [cx, cy, rx, ry] of lobes) {
    const g = ctx.createRadialGradient(cx - rx * 0.3, cy - ry * 0.4, 80, cx, cy, rx);
    g.addColorStop(0, '#8fbf6e'); g.addColorStop(0.65, '#6fae5c'); g.addColorStop(1, '#57965a');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, 6.29); ctx.fill();
  }
  // Meadows and a lake
  ctx.fillStyle = 'rgba(233,180,76,0.35)';
  ctx.beginPath(); ctx.ellipse(1180, 980, 330, 170, 0.4, 0, 6.29); ctx.fill();
  ctx.fillStyle = 'rgba(77,143,87,0.5)';
  ctx.beginPath(); ctx.ellipse(2050, 1500, 380, 200, -0.3, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#4d9db8';
  ctx.beginPath(); ctx.ellipse(1780, 1050, 190, 105, 0.2, 0, 6.29); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(1780, 1050, 150, 76, 0.2, 0.4, 2.4); ctx.stroke();

  // Roads
  for (const [a, b] of ROADS) {
    const A = landmark(a), B = landmark(b);
    const mx = (A.x + B.x) / 2 + (B.y - A.y) * 0.14, my = (A.y + B.y) / 2 - (B.x - A.x) * 0.14;
    ctx.strokeStyle = '#d9c08a'; ctx.lineWidth = 34; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.quadraticCurveTo(mx, my, B.x, B.y); ctx.stroke();
    ctx.strokeStyle = 'rgba(160,128,80,0.55)'; ctx.lineWidth = 3; ctx.setLineDash([16, 20]);
    ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.quadraticCurveTo(mx, my, B.x, B.y); ctx.stroke();
    ctx.setLineDash([]);
  }

  for (const f of w.flowers) {
    if (f.x < camX - 20 || f.x > camX + W + 20 || f.y < camY - 20 || f.y > camY + H + 20) continue;
    ctx.fillStyle = f.c; ctx.beginPath(); ctx.arc(f.x, f.y, 3.4, 0, 6.29); ctx.fill();
  }
  for (const s of w.shells) {
    if (s.got) continue;
    ctx.fillStyle = s.hue < 0.5 ? '#f6d8c3' : '#e8a7bf';
    ctx.beginPath(); ctx.arc(s.x, s.y, 7, 0, 6.29); ctx.fill();
    ctx.strokeStyle = 'rgba(140,90,59,0.7)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(s.x, s.y, 4, 0.4, 4.6); ctx.stroke();
  }

  // Depth-sorted scenery and actors
  const items = [];
  for (const h of w.houses) items.push({ y: h.y + h.h / 2, fn: () => house(ctx, h) });
  for (const t of w.trees) items.push({ y: t.y + t.r * 0.5, fn: () => tree(ctx, t, w.t) });
  for (const l of LANDMARKS) items.push({ y: l.y + 40, fn: () => landmarkArt(ctx, l, w.t) });
  for (const n of w.npcs) items.push({ y: n.y + 16, fn: () => {
    person(ctx, n.x, n.y, n.color, n.face, w.t * (n.wait > 0 ? 0.06 : 0.55) + n.x * 0.01, 0.92);
    ctx.font = '600 13px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(38,54,50,0.8)'; ctx.fillText(n.name, n.x, n.y - 40);
  } });
  items.push({ y: w.cart.y + 18, fn: () => {
    if (p.mode === 'cart') return;
    ctx.save(); ctx.translate(w.cart.x, w.cart.y); ctx.rotate(w.cart.angle);
    shadow(ctx, 0, 14, 34, 9);
    ctx.fillStyle = '#b5543c'; rr(ctx, -30, -15, 60, 30, 9); ctx.fill();
    ctx.fillStyle = '#e9b44c'; rr(ctx, -8, -11, 26, 22, 6); ctx.fill();
    ctx.fillStyle = '#33413d';
    for (const [wx, wy] of [[-20, -17], [20, -17], [-20, 17], [20, 17]]) {
      ctx.beginPath(); ctx.arc(wx, wy, 8, 0, 6.29); ctx.fill();
    }
    ctx.restore();
    ctx.font = '600 13px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(38,54,50,0.85)';
    ctx.fillText('tide-cart · E', w.cart.x, w.cart.y - 34);
  } });
  items.push({ y: p.y + 18, fn: () => {
    if (p.mode === 'cart') {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(w.cart.angle);
      shadow(ctx, 0, 16, 40, 10);
      ctx.fillStyle = '#b5543c'; rr(ctx, -34, -17, 68, 34, 10); ctx.fill();
      ctx.fillStyle = '#e9b44c'; rr(ctx, -26, -12, 22, 24, 6); ctx.fill();
      ctx.fillStyle = '#33413d';
      for (const [wx, wy] of [[-22, -19], [22, -19], [-22, 19], [22, 19]]) {
        ctx.beginPath(); ctx.arc(wx, wy, 9, 0, 6.29); ctx.fill();
      }
      ctx.restore();
      person(ctx, p.x, p.y - 8, '#d64545', p.face, 0, 1, w.carrying);
    } else {
      person(ctx, p.x, p.y, '#d64545', p.face, p.walk, 1.08, w.carrying);
    }
  } });
  items.sort((a, b) => a.y - b.y);
  for (const it of items) {
    // cheap culling by baseline
    it.fn();
  }

  // Objective beacon
  const target = questTarget(w);
  if (target) {
    const pulse = 1 + Math.sin(w.t * 3.2) * 0.16;
    ctx.strokeStyle = 'rgba(255,201,60,0.9)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(target.x, target.y + 26, 74 * pulse, 26 * pulse, 0, 0, 6.29); ctx.stroke();
    ctx.fillStyle = '#ffc93c';
    const by = target.y - 196 + Math.sin(w.t * 3.2) * 8;
    ctx.beginPath(); ctx.moveTo(target.x, by + 26); ctx.lineTo(target.x - 15, by); ctx.lineTo(target.x + 15, by); ctx.closePath(); ctx.fill();
  }
  ctx.restore();

  // Night / dusk wash and rain
  if (day < 0.55) {
    ctx.fillStyle = `rgba(18,30,64,${(0.55 - day) * 0.62})`;
    ctx.fillRect(0, 0, W, H);
  }
  if (w.weather === 'rain') {
    ctx.strokeStyle = 'rgba(200,225,245,0.55)'; ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 130; i++) {
      const rx = (i * 173 + w.t * 420) % (W + 60) - 30;
      const ry = (i * 211 + w.t * 640) % H;
      ctx.moveTo(rx, ry); ctx.lineTo(rx - 7, ry + 17);
    }
    ctx.stroke();
  }

  drawHud(ctx, w, view, ui, day);
}

function drawHud(ctx, w, view, ui, day) {
  const { W, H } = view;
  const p = w.player;
  if (ui.title) { drawTitle(ctx, w, view); return; }

  // Title / status plate
  ctx.fillStyle = 'rgba(28,42,40,0.78)';
  rr(ctx, 18, 16, 342, 92, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(233,180,76,0.65)'; ctx.lineWidth = 2; rr(ctx, 18, 16, 342, 92, 14); ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f7efdb'; ctx.font = '700 25px Georgia, serif';
  ctx.fillText('Saltmarsh Courier', 36, 48);
  ctx.font = '15px Georgia, serif'; ctx.fillStyle = '#cfe3d4';
  const hour = Math.floor(w.clock * 24), min = Math.floor((w.clock * 24 - hour) * 60);
  ctx.fillText(`Day ${1 + Math.floor(w.t / 420)} · ${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')} · ${w.weather} · shells ${p.shells}/40`, 36, 74);
  // stamina
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; rr(ctx, 36, 86, 180, 9, 5); ctx.fill();
  ctx.fillStyle = '#7fbc72'; rr(ctx, 36, 86, 180 * p.stamina, 9, 5); ctx.fill();
  ctx.fillStyle = '#cfe3d4'; ctx.font = '13px Georgia, serif';
  ctx.fillText(p.mode === 'cart' ? 'riding the tide-cart' : 'on foot · Shift to sprint', 228, 95);

  // Quest plate
  ctx.fillStyle = 'rgba(28,42,40,0.78)';
  rr(ctx, 18, H - 118, 520, 100, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(233,180,76,0.65)'; rr(ctx, 18, H - 118, 520, 100, 14); ctx.stroke();
  ctx.fillStyle = '#ffc93c'; ctx.font = '700 16px Georgia, serif';
  if (w.done) {
    ctx.fillText('✦ ISLAND COMPLETE', 36, H - 86);
    ctx.fillStyle = '#f7efdb'; ctx.font = '17px Georgia, serif';
    ctx.fillText(`Five deliveries made · ${(w.stats.distance / 1000).toFixed(1)} km roamed · ${p.shells} shells`, 36, H - 58);
    ctx.fillStyle = '#cfe3d4'; ctx.font = '15px Georgia, serif';
    ctx.fillText('Keep roaming, or press R to start a new island day.', 36, H - 34);
  } else {
    const q = QUESTS[w.quest];
    const target = questTarget(w);
    const dist = Math.round(Math.hypot(p.x - target.x, p.y - target.y) / 10);
    ctx.fillText(`✦ DELIVERY ${w.quest + 1} OF 5`, 36, H - 86);
    ctx.fillStyle = '#f7efdb'; ctx.font = '17px Georgia, serif';
    ctx.fillText(w.carrying
      ? `Carry ${q.item} to ${landmark(q.to).name} (${dist} m)`
      : `Collect ${q.item} from ${q.giver} at ${landmark(q.from).name} (${dist} m)`, 36, H - 58);
    ctx.fillStyle = '#cfe3d4'; ctx.font = '15px Georgia, serif';
    ctx.fillText('WASD / arrows roam · E talk, collect, deliver, ride · M map', 36, H - 34);
  }

  // Message toast
  if (w.messageT > 0 && w.message) {
    ctx.font = '600 18px Georgia, serif';
    const tw = Math.min(W - 80, ctx.measureText(w.message).width + 44);
    ctx.fillStyle = 'rgba(28,42,40,0.88)';
    rr(ctx, (W - tw) / 2, 26, tw, 46, 23); ctx.fill();
    ctx.strokeStyle = 'rgba(255,201,60,0.8)'; rr(ctx, (W - tw) / 2, 26, tw, 46, 23); ctx.stroke();
    ctx.fillStyle = '#f7efdb'; ctx.textAlign = 'center';
    ctx.fillText(w.message, W / 2, 56, tw - 30);
    ctx.textAlign = 'left';
  }

  drawMinimap(ctx, w, W - 288, 16, 270, 196, ui.bigMap);
  if (ui.bigMap) drawBigMap(ctx, w, view);
  if (ui.paused) {
    ctx.fillStyle = 'rgba(20,32,34,0.55)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#f7efdb'; ctx.font = '700 44px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('Paused — P to resume', W / 2, H / 2);
    ctx.textAlign = 'left';
  }
}

function mapIsland(ctx, w, x, y, mw, mh, labels) {
  const sx = (wx) => x + (wx / WORLD.w) * mw;
  const sy = (wy) => y + (wy / WORLD.h) * mh;
  ctx.save();
  rr(ctx, x, y, mw, mh, 12); ctx.clip();
  ctx.fillStyle = '#2b6f8e'; ctx.fillRect(x, y, mw, mh);
  ctx.fillStyle = '#79b264';
  for (const [cx, cy, rx, ry] of [[1650, 1180, 1580, 1020], [2900, 620, 620, 520], [620, 1760, 560, 480]]) {
    ctx.beginPath();
    ctx.ellipse(sx(cx), sy(cy), (rx / WORLD.w) * mw, (ry / WORLD.h) * mh, 0, 0, 6.29); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(217,192,138,0.95)'; ctx.lineWidth = labels ? 4 : 2.4;
  for (const [a, b] of ROADS) {
    const A = landmark(a), B = landmark(b);
    ctx.beginPath(); ctx.moveTo(sx(A.x), sy(A.y)); ctx.lineTo(sx(B.x), sy(B.y)); ctx.stroke();
  }
  // Route to the objective
  const target = questTarget(w);
  if (target) {
    ctx.strokeStyle = '#ffc93c'; ctx.lineWidth = labels ? 4 : 3; ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.moveTo(sx(w.player.x), sy(w.player.y));
    ctx.lineTo(sx(target.x), sy(target.y));
    ctx.stroke(); ctx.setLineDash([]);
  }
  for (const l of LANDMARKS) {
    ctx.fillStyle = l.color;
    ctx.beginPath(); ctx.arc(sx(l.x), sy(l.y), labels ? 8 : 5, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#263632'; ctx.lineWidth = 1.6; ctx.stroke();
    if (labels) {
      ctx.font = '600 15px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillStyle = '#f7efdb';
      ctx.fillText(l.name, sx(l.x), sy(l.y) - 14);
    }
  }
  if (target) {
    ctx.fillStyle = '#ffc93c';
    const tx = sx(target.x), ty = sy(target.y) - (labels ? 30 : 16);
    ctx.beginPath(); ctx.moveTo(tx, ty + 12); ctx.lineTo(tx - 8, ty); ctx.lineTo(tx + 8, ty); ctx.closePath(); ctx.fill();
  }
  // Player arrow
  ctx.save();
  ctx.translate(sx(w.player.x), sy(w.player.y));
  ctx.rotate(Math.atan2(w.player.vy, w.player.vx) || 0);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-7, -6); ctx.lineTo(-7, 6); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#263632'; ctx.stroke();
  ctx.restore();
  ctx.restore();
}

function drawMinimap(ctx, w, x, y, mw, mh) {
  ctx.fillStyle = 'rgba(28,42,40,0.78)';
  rr(ctx, x - 8, y - 8, mw + 16, mh + 40, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(233,180,76,0.65)'; ctx.lineWidth = 2;
  rr(ctx, x - 8, y - 8, mw + 16, mh + 40, 14); ctx.stroke();
  mapIsland(ctx, w, x, y, mw, mh, false);
  ctx.fillStyle = '#f7efdb'; ctx.font = '700 14px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('SALT MARSH ISLE — route in gold', x + 2, y + mh + 24);
}

function drawBigMap(ctx, w, view) {
  const { W, H } = view;
  ctx.fillStyle = 'rgba(16,28,34,0.82)'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#f7efdb'; ctx.font = '700 34px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('Salt Marsh Isle', W / 2, 64);
  ctx.font = '16px Georgia, serif'; ctx.fillStyle = '#cfe3d4';
  ctx.fillText('Six landmarks, one courier, five deliveries. Gold dashes mark your route. M to close.', W / 2, 92);
  mapIsland(ctx, w, W / 2 - 460, 116, 920, H - 170, true);
  ctx.textAlign = 'left';
}

function drawTitle(ctx, w, view) {
  const { W, H } = view;
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, 'rgba(20,44,58,0.25)');
  grad.addColorStop(0.72, 'rgba(20,44,58,0.08)');
  grad.addColorStop(1, 'rgba(20,44,58,0.62)');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffc93c'; ctx.font = '700 21px Georgia, serif';
  ctx.fillText('A N   O P E N - W O R L D   D E L I V E R Y   T A L E', W / 2, H * 0.30);
  ctx.fillStyle = '#f7efdb'; ctx.font = '700 92px Georgia, serif';
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 5;
  ctx.fillText('Saltmarsh Courier', W / 2, H * 0.30 + 96);
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.font = '21px Georgia, serif'; ctx.fillStyle = '#e6f0df';
  ctx.fillText('Roam the whole island on foot or by tide-cart — harbor, market, windmill,', W / 2, H * 0.30 + 142);
  ctx.fillText('observatory, lighthouse and tide shrine, through rain and lamplight.', W / 2, H * 0.30 + 172);
  const pulse = 0.75 + Math.sin(w.t * 3) * 0.25;
  ctx.fillStyle = `rgba(255,201,60,${pulse})`; ctx.font = '700 25px Georgia, serif';
  ctx.fillText('Press Enter or click to begin the route', W / 2, H * 0.82);
  ctx.fillStyle = 'rgba(247,239,219,0.85)'; ctx.font = '16px Georgia, serif';
  ctx.fillText('WASD / arrows roam · Shift sprint · E talk & deliver · M map · P pause', W / 2, H * 0.82 + 36);
  ctx.textAlign = 'left';
}
