// Canvas painting for Pip & the Last Lantern.
// Everything is drawn with paths and gradients: no image assets, no fonts
// from the network. The two scenes share one warm/cool palette each, a
// focal point (fire, then lens), and a soft glow on every hotspot so the
// game reads as playable in a still screenshot.

import { hotspotsFor, labelFor } from './scenes.js';
import { PUZZLE_STEPS, ITEMS, solvedSteps, playSeconds } from './state.js';

const W = 1280;
const H = 800;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function glow(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color.replace('A', String(alpha)));
  g.addColorStop(1, color.replace('A', '0'));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

function woodPlanks(ctx, x, y, w, h, base, dark, vertical) {
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = dark;
  ctx.lineWidth = 2;
  const step = 46;
  ctx.beginPath();
  if (vertical) {
    for (let px = x + step; px < x + w; px += step) {
      ctx.moveTo(px, y);
      ctx.lineTo(px, y + h);
    }
  } else {
    for (let py = y + step; py < y + h; py += step) {
      ctx.moveTo(x, py);
      ctx.lineTo(x + w, py);
    }
  }
  ctx.stroke();
}

function flame(ctx, x, y, s, t, seed) {
  const flick = Math.sin(t * 7 + seed) * 0.12 + Math.sin(t * 13 + seed * 2) * 0.08;
  const h = s * (1 + flick);
  const grad = ctx.createLinearGradient(x, y, x, y - h);
  grad.addColorStop(0, '#ff7a1a');
  grad.addColorStop(0.55, '#ffb347');
  grad.addColorStop(1, '#ffe9a8');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(x - s * 0.42, y);
  ctx.quadraticCurveTo(x - s * 0.5, y - h * 0.55, x - s * 0.08, y - h);
  ctx.quadraticCurveTo(x + s * 0.12, y - h * 0.6, x + s * 0.3, y - h * 0.72);
  ctx.quadraticCurveTo(x + s * 0.52, y - h * 0.4, x + s * 0.42, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,240,190,0.9)';
  ctx.beginPath();
  ctx.moveTo(x - s * 0.18, y);
  ctx.quadraticCurveTo(x - s * 0.2, y - h * 0.45, x, y - h * 0.62);
  ctx.quadraticCurveTo(x + s * 0.2, y - h * 0.4, x + s * 0.18, y);
  ctx.closePath();
  ctx.fill();
}

// ---- item icons (shared by the inventory strip and the scenes) ----

export function drawItemIcon(ctx, id, x, y, s, lit) {
  ctx.save();
  ctx.translate(x, y);
  if (id === 'key') {
    ctx.strokeStyle = '#e8b64c';
    ctx.fillStyle = '#e8b64c';
    ctx.lineWidth = s * 0.09;
    ctx.beginPath();
    ctx.arc(0, -s * 0.22, s * 0.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.02);
    ctx.lineTo(0, s * 0.38);
    ctx.moveTo(0, s * 0.38);
    ctx.lineTo(s * 0.22, s * 0.38);
    ctx.moveTo(0, s * 0.22);
    ctx.lineTo(s * 0.18, s * 0.22);
    ctx.stroke();
  } else if (id === 'oil') {
    ctx.fillStyle = '#7d8a99';
    rr(ctx, -s * 0.3, -s * 0.2, s * 0.6, s * 0.55, s * 0.08);
    ctx.fill();
    ctx.fillStyle = '#5d6a78';
    ctx.beginPath();
    ctx.moveTo(s * 0.28, -s * 0.1);
    ctx.lineTo(s * 0.48, -s * 0.42);
    ctx.lineTo(s * 0.56, -s * 0.34);
    ctx.lineTo(s * 0.36, s * 0.05);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3d4750';
    ctx.fillRect(-s * 0.12, -s * 0.38, s * 0.24, s * 0.2);
    ctx.fillStyle = '#c8a24a';
    ctx.beginPath();
    ctx.arc(0, s * 0.08, s * 0.14, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'matches') {
    ctx.fillStyle = '#a33327';
    rr(ctx, -s * 0.32, -s * 0.22, s * 0.64, s * 0.44, s * 0.05);
    ctx.fill();
    ctx.fillStyle = '#e8d9b0';
    ctx.fillRect(-s * 0.32, -s * 0.08, s * 0.64, s * 0.05);
    ctx.strokeStyle = '#f4e3c2';
    ctx.lineWidth = s * 0.05;
    ctx.beginPath();
    ctx.moveTo(-s * 0.2, s * 0.1);
    ctx.lineTo(s * 0.05, -s * 0.32);
    ctx.moveTo(-s * 0.05, s * 0.1);
    ctx.lineTo(s * 0.2, -s * 0.32);
    ctx.stroke();
    ctx.fillStyle = '#ff5a2a';
    ctx.beginPath();
    ctx.arc(s * 0.05, -s * 0.34, s * 0.06, 0, Math.PI * 2);
    ctx.arc(s * 0.2, -s * 0.34, s * 0.06, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'lantern') {
    ctx.strokeStyle = '#c8a24a';
    ctx.lineWidth = s * 0.08;
    ctx.beginPath();
    ctx.arc(0, -s * 0.3, s * 0.16, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#8a6a2a';
    rr(ctx, -s * 0.3, -s * 0.18, s * 0.6, s * 0.62, s * 0.06);
    ctx.fill();
    ctx.fillStyle = lit ? '#ffe9a8' : '#3a3230';
    rr(ctx, -s * 0.2, -s * 0.08, s * 0.4, s * 0.4, s * 0.04);
    ctx.fill();
    if (lit) {
      ctx.fillStyle = 'rgba(255,190,80,0.55)';
      ctx.beginPath();
      ctx.arc(0, s * 0.12, s * 0.42, 0, Math.PI * 2);
      ctx.fill();
      flame(ctx, 0, s * 0.28, s * 0.16, 0, 1);
    }
    ctx.fillStyle = '#c8a24a';
    ctx.fillRect(-s * 0.34, s * 0.42, s * 0.68, s * 0.08);
  }
  ctx.restore();
}

// ---- Pip, the keeper's apprentice ----

function drawPip(ctx, state) {
  const p = state.pip;
  const bob = p.walking ? Math.abs(Math.sin(p.bob)) * 5 : Math.sin(state.time * 1.6) * 1.2;
  const x = p.x;
  const y = p.y - bob;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.2, 1.2);
  if (state.flags.lightLantern) glow(ctx, 0, -30, 150, 'rgba(255,190,90,A)', 0.16);
  // cloak
  ctx.fillStyle = '#2e4a6b';
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.quadraticCurveTo(-20, -38, -10, -52);
  ctx.quadraticCurveTo(0, -62, 10, -52);
  ctx.quadraticCurveTo(20, -38, 16, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#24395a';
  ctx.beginPath();
  ctx.moveTo(-16, -6);
  ctx.lineTo(16, -6);
  ctx.lineTo(13, 0);
  ctx.lineTo(-13, 0);
  ctx.closePath();
  ctx.fill();
  // hood + face
  ctx.fillStyle = '#2e4a6b';
  ctx.beginPath();
  ctx.arc(0, -58, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(p.face * 3, -57, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c2733';
  ctx.beginPath();
  ctx.arc(p.face * 5 - 3, -58, 1.8, 0, Math.PI * 2);
  ctx.arc(p.face * 5 + 3, -58, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // little boots, alternating while walking
  const step = p.walking ? Math.sin(p.bob) * 6 : 0;
  ctx.fillStyle = '#1c2733';
  ellipse(ctx, -7 + step, -1, 6, 3.5);
  ctx.fill();
  ellipse(ctx, 7 - step, -1, 6, 3.5);
  ctx.fill();
  // carried lantern
  if (state.inventory.includes('lantern')) {
    ctx.save();
    ctx.translate(p.face * 20, -22);
    drawItemIcon(ctx, 'lantern', 0, 0, 22, state.flags.lightLantern);
    ctx.restore();
  }
  ctx.restore();
}

// ---- the cottage ----

function drawCottage(ctx, state, t) {
  const f = state.flags;
  // walls and floor
  const wall = ctx.createLinearGradient(0, 0, 0, 660);
  wall.addColorStop(0, '#4a2f1c');
  wall.addColorStop(1, '#2c1a0e');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, 660);
  woodPlanks(ctx, 0, 0, W, 660, 'rgba(0,0,0,0)', 'rgba(0,0,0,0.25)', false);
  woodPlanks(ctx, 0, 640, W, 60, '#5d3d24', 'rgba(0,0,0,0.35)', true);
  ctx.fillStyle = '#3d2716';
  ctx.fillRect(0, 636, W, 6);

  // sea chart on the wall
  ctx.save();
  ctx.translate(515, 156);
  ctx.rotate(-0.02);
  ctx.fillStyle = '#d9c08a';
  ctx.fillRect(-95, -60, 190, 120);
  ctx.strokeStyle = '#7a5c2e';
  ctx.lineWidth = 2;
  ctx.strokeRect(-95, -60, 190, 120);
  ctx.beginPath();
  ctx.moveTo(-80, 30);
  ctx.quadraticCurveTo(-40, -20, 0, 10);
  ctx.quadraticCurveTo(40, 35, 80, -25);
  ctx.stroke();
  ctx.fillStyle = '#7a2a1a';
  ctx.font = 'bold 22px Georgia';
  ctx.fillText('✕', 45, -18);
  ctx.fillText('✕', -30, 45);
  ctx.fillStyle = '#4a3a1a';
  ctx.font = 'italic 15px Georgia';
  ctx.fillText('the Grey Gull coast', -70, -38);
  ctx.restore();

  // beam with Ollie perched on top of it
  ctx.fillStyle = '#33200f';
  ctx.fillRect(0, 78, W, 26);
  ctx.fillStyle = '#241608';
  ctx.fillRect(0, 100, W, 5);
  drawOwl(ctx, 820, 68, t, f.ollieAwake || f.lightLantern);

  // fireplace: warm stone breast, arched mouth, tall flames
  ctx.fillStyle = '#8a6f52';
  rr(ctx, 120, 220, 220, 360, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,20,0.6)';
  ctx.lineWidth = 2;
  for (let r = 0; r < 4; r += 1) {
    ctx.beginPath();
    ctx.moveTo(120, 300 + r * 70);
    ctx.lineTo(340, 300 + r * 70);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(230, 220);
  ctx.lineTo(230, 580);
  ctx.stroke();
  ctx.fillStyle = '#1a0f08';
  ctx.beginPath();
  ctx.moveTo(160, 580);
  ctx.lineTo(160, 440);
  ctx.quadraticCurveTo(230, 380, 300, 440);
  ctx.lineTo(300, 580);
  ctx.closePath();
  ctx.fill();
  glow(ctx, 230, 510, 210, 'rgba(255,140,40,A)', 0.45 + Math.sin(t * 9) * 0.06);
  flame(ctx, 205, 560, 62, t, 1.7);
  flame(ctx, 250, 566, 52, t + 2, 4.2);
  flame(ctx, 228, 572, 40, t + 4, 7.9);
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(150, 540, 160, 16);
  ctx.fillRect(158, 556, 144, 12);
  // mantel shelf + matchbox, clear of the objectives panel
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(112, 204, 236, 20);
  if (!f.matches) {
    ctx.save();
    ctx.translate(376, 194);
    ctx.rotate(0.06);
    ctx.fillStyle = '#a33327';
    ctx.fillRect(-28, -12, 56, 24);
    ctx.fillStyle = '#e8d9b0';
    ctx.fillRect(-28, -2, 56, 4);
    ctx.restore();
  }

  // rug
  ctx.fillStyle = '#7a2a2a';
  ellipse(ctx, 580, 668, 190, 26);
  ctx.fill();
  ctx.strokeStyle = '#d9c08a';
  ctx.lineWidth = 3;
  ellipse(ctx, 580, 668, 165, 20);
  ctx.strokeStyle = 'rgba(217,192,138,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 5; i += 1) {
    const gx = 470 + i * 55;
    ctx.moveTo(gx, 664);
    ctx.quadraticCurveTo(gx + 8, 656, gx + 16, 664);
  }
  ctx.stroke();

  // table with the hand lantern
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(520, 520, 240, 16);
  ctx.fillRect(540, 536, 16, 104);
  ctx.fillRect(724, 536, 16, 104);
  ctx.fillStyle = '#5d3d24';
  ctx.fillRect(520, 516, 240, 6);
  if (!state.inventory.includes('lantern')) {
    drawItemIcon(ctx, 'lantern', 640, 500, 66, f.lightLantern);
    if (f.lightLantern) glow(ctx, 640, 490, 170, 'rgba(255,190,90,A)', 0.3);
  }
  // oil can sits on the table until used on the lantern
  if (!f.oilLantern) {
    drawItemIcon(ctx, 'oil', 720, 505, 44, false);
  }

  // round window: storm sea
  ctx.save();
  ctx.beginPath();
  ctx.arc(1045, 225, 108, 0, Math.PI * 2);
  ctx.clip();
  const sea = ctx.createLinearGradient(0, 120, 0, 335);
  sea.addColorStop(0, '#0d1f38');
  sea.addColorStop(1, '#050b18');
  ctx.fillStyle = sea;
  ctx.fillRect(930, 115, 230, 225);
  ctx.strokeStyle = 'rgba(140,180,220,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    const wy = 180 + i * 32;
    ctx.beginPath();
    for (let x = 940; x <= 1150; x += 14) {
      const yy = wy + Math.sin(x * 0.05 + t * 2 + i) * 6;
      if (x === 940) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // rain streaks
  ctx.strokeStyle = 'rgba(180,200,230,0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i < 26; i += 1) {
    const rx = 940 + ((i * 67 + t * 260) % 210);
    const ry = 120 + ((i * 41 + t * 340) % 200);
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 6, ry + 16);
  }
  ctx.stroke();
  // lightning wash
  if (state.lightning > 0.02) {
    ctx.fillStyle = `rgba(210,225,255,${state.lightning * 0.55})`;
    ctx.fillRect(930, 115, 230, 225);
  }
  // a moth at the window
  if (f.mothSeen) {
    const mx = 1010 + Math.sin(t * 2.2) * 22;
    const my = 190 + Math.cos(t * 3.1) * 14;
    ctx.fillStyle = '#e8dcc0';
    ellipse(ctx, mx, my, 5, 3.5);
    ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = '#33200f';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(1045, 225, 108, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#5d3d24';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(1045, 117);
  ctx.lineTo(1045, 333);
  ctx.moveTo(937, 225);
  ctx.lineTo(1153, 225);
  ctx.stroke();

  // stair door
  ctx.fillStyle = '#3a2412';
  rr(ctx, 1108, 300, 130, 340, 40);
  ctx.fill();
  ctx.strokeStyle = '#241608';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(1173, 310);
  ctx.lineTo(1173, 640);
  ctx.stroke();
  ctx.fillStyle = '#c8a24a';
  ctx.beginPath();
  ctx.arc(1140, 480, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241608';
  ctx.beginPath();
  ctx.arc(1210, 480, 6, 0, Math.PI * 2);
  ctx.fill();
  if (f.doorOpen) {
    ctx.fillStyle = '#0d1f38';
    ctx.beginPath();
    ctx.moveTo(1112, 304);
    ctx.quadraticCurveTo(1160, 330, 1150, 640);
    ctx.lineTo(1112, 640);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(200,220,255,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(1122, 340);
    ctx.lineTo(1122, 600);
    ctx.moveTo(1132, 380);
    ctx.lineTo(1132, 600);
    ctx.stroke();
  }
  if (f.unlockDoor && !f.doorOpen) {
    ctx.fillStyle = 'rgba(255,220,120,0.9)';
    ctx.font = 'bold 13px Georgia';
    ctx.fillText('unlocked', 1120, 292);
  }
}

function drawOwl(ctx, x, y, t, awake) {
  ctx.save();
  ctx.translate(x, y);
  // body
  ctx.fillStyle = '#8a6a4a';
  ellipse(ctx, 0, -28, 26, 34);
  ctx.fill();
  // wings
  ctx.fillStyle = '#6b4e33';
  ellipse(ctx, -24, -24, 9, 22);
  ctx.fill();
  ellipse(ctx, 24, -24, 9, 22);
  ctx.fill();
  // ear tufts
  ctx.fillStyle = '#8a6a4a';
  ctx.beginPath();
  ctx.moveTo(-18, -56);
  ctx.lineTo(-12, -72);
  ctx.lineTo(-6, -56);
  ctx.closePath();
  ctx.moveTo(18, -56);
  ctx.lineTo(12, -72);
  ctx.lineTo(6, -56);
  ctx.closePath();
  ctx.fill();
  // face
  ctx.fillStyle = '#e8dcc0';
  ellipse(ctx, 0, -52, 20, 16);
  ctx.fill();
  if (awake) {
    ctx.fillStyle = '#1c2733';
    ctx.beginPath();
    ctx.arc(-8, -52, 4.5, 0, Math.PI * 2);
    ctx.arc(8, -52, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.arc(-8, -52, 1.8, 0, Math.PI * 2);
    ctx.arc(8, -52, 1.8, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = '#1c2733';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-8, -52, 5, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.arc(8, -52, 5, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  ctx.fillStyle = '#c8872a';
  ctx.beginPath();
  ctx.moveTo(-4, -48);
  ctx.lineTo(4, -48);
  ctx.lineTo(0, -42);
  ctx.closePath();
  ctx.fill();
  // feet
  ctx.strokeStyle = '#c8872a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-8, 4);
  ctx.lineTo(-8, 10);
  ctx.moveTo(8, 4);
  ctx.lineTo(8, 10);
  ctx.stroke();
  ctx.restore();
}

// ---- the lamp room ----

function drawLoft(ctx, state, t) {
  const f = state.flags;
  const wall = ctx.createLinearGradient(0, 0, 0, 660);
  wall.addColorStop(0, '#1c2a44');
  wall.addColorStop(1, '#0e1626');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, 660);
  woodPlanks(ctx, 0, 640, W, 60, '#2c2118', 'rgba(0,0,0,0.4)', true);
  ctx.fillStyle = '#1c130c';
  ctx.fillRect(0, 636, W, 6);

  // shutters with moonlight
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(120, 130, 250, 380);
  if (f.openShutters) {
    const sky = ctx.createLinearGradient(0, 130, 0, 510);
    sky.addColorStop(0, '#0a1230');
    sky.addColorStop(1, '#274a72');
    ctx.fillStyle = sky;
    ctx.fillRect(132, 142, 226, 356);
    ctx.fillStyle = '#f4ead0';
    ctx.beginPath();
    ctx.arc(300, 210, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(244,234,208,0.25)';
    ctx.beginPath();
    ctx.arc(300, 210, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 14; i += 1) {
      const sx = 150 + ((i * 53) % 190);
      const sy = 160 + ((i * 97) % 320);
      ctx.fillRect(sx, sy, 2, 2);
    }
    // moonlight shafts across the floor
    ctx.fillStyle = 'rgba(190,210,255,0.10)';
    ctx.beginPath();
    ctx.moveTo(150, 500);
    ctx.lineTo(420, 500);
    ctx.lineTo(640, 660);
    ctx.lineTo(300, 660);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.strokeStyle = '#241608';
    ctx.lineWidth = 3;
    for (let i = 0; i < 9; i += 1) {
      ctx.beginPath();
      ctx.moveTo(132, 160 + i * 40);
      ctx.lineTo(358, 160 + i * 40);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(245, 142);
    ctx.lineTo(245, 498);
    ctx.stroke();
  }

  // great lens on its pedestal
  ctx.fillStyle = '#4a3a22';
  ctx.fillRect(600, 480, 80, 160);
  ctx.fillStyle = '#33240f';
  ctx.fillRect(580, 470, 120, 18);
  ctx.strokeStyle = '#c8a24a';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(640, 315, 140, 0, Math.PI * 2);
  ctx.stroke();
  const glass = ctx.createRadialGradient(600, 270, 10, 640, 315, 150);
  if (f.lightLens) {
    glass.addColorStop(0, '#fff6c8');
    glass.addColorStop(0.5, '#ffd76a');
    glass.addColorStop(1, '#c8872a');
  } else {
    glass.addColorStop(0, '#3a5a7a');
    glass.addColorStop(0.6, '#22364e');
    glass.addColorStop(1, '#101c2e');
  }
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.arc(640, 315, 132, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(200,220,255,0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(640, 315, 100, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(640, 315, 60, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.ellipse(600, 260, 34, 18, -0.6, 0, Math.PI * 2);
  ctx.fill();
  if (f.lightLens) {
    glow(ctx, 640, 315, 320, 'rgba(255,210,110,A)', 0.4);
    // beam sweeping out to sea
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(760, 300);
    ctx.lineTo(1280, 180 + Math.sin(t * 0.5) * 60);
    ctx.lineTo(1280, 260 + Math.sin(t * 0.5) * 60);
    ctx.lineTo(760, 330);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // rusted crank
  ctx.save();
  ctx.translate(950, 500);
  ctx.fillStyle = '#4a3a22';
  ctx.fillRect(-14, -70, 28, 140);
  ctx.strokeStyle = f.oilCrank ? '#8a7a5a' : '#6b3a22';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(0, -78, 42, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#3a2a18';
  ctx.lineWidth = 6;
  for (let i = 0; i < 4; i += 1) {
    const a = (i * Math.PI) / 2 + (f.openShutters ? 0.5 : 0);
    ctx.beginPath();
    ctx.moveTo(0, -78);
    ctx.lineTo(Math.cos(a) * 42, -78 + Math.sin(a) * 42);
    ctx.stroke();
  }
  ctx.fillStyle = '#c8a24a';
  ctx.beginPath();
  ctx.arc(0, -78, 10, 0, Math.PI * 2);
  ctx.fill();
  if (!f.oilCrank) {
    ctx.fillStyle = 'rgba(255,220,120,0.85)';
    ctx.font = 'bold 12px Georgia';
    ctx.fillText('rusted', -24, 92);
  }
  ctx.restore();

  // barrel and rope coil by the crank
  ctx.fillStyle = '#5d3d24';
  rr(ctx, 1080, 540, 90, 100, 8);
  ctx.fill();
  ctx.strokeStyle = '#33200f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(1080, 570);
  ctx.lineTo(1170, 570);
  ctx.moveTo(1080, 610);
  ctx.lineTo(1170, 610);
  ctx.stroke();
  ctx.strokeStyle = '#c8a24a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(1030, 620, 26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(1030, 620, 16, 0, Math.PI * 2);
  ctx.stroke();

  // small round porthole with the moon, high on the right wall
  ctx.save();
  ctx.beginPath();
  ctx.arc(1150, 200, 62, 0, Math.PI * 2);
  ctx.clip();
  const night = ctx.createLinearGradient(0, 140, 0, 260);
  night.addColorStop(0, '#0a1230');
  night.addColorStop(1, '#274a72');
  ctx.fillStyle = night;
  ctx.fillRect(1088, 138, 124, 124);
  ctx.fillStyle = '#f4ead0';
  ctx.beginPath();
  ctx.arc(1168, 182, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.fillRect(1112, 160, 2, 2);
  ctx.fillRect(1130, 230, 2, 2);
  ctx.fillRect(1196, 220, 2, 2);
  ctx.restore();
  ctx.strokeStyle = '#c8a24a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(1150, 200, 62, 0, Math.PI * 2);
  ctx.stroke();

  // moths around the moonlight, big enough to see
  for (let i = 0; i < 4; i += 1) {
    const mx = 1010 + Math.sin(t * 1.7 + i * 1.9) * 46;
    const my = 200 + Math.cos(t * 2.3 + i * 2.7) * 34;
    const flap = Math.sin(t * 14 + i * 3) * 0.6;
    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(flap * 0.4);
    ctx.fillStyle = 'rgba(244,234,208,0.25)';
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f4ead0';
    ellipse(ctx, -9, 0, 11, 6);
    ctx.fill();
    ellipse(ctx, 9, 0, 11, 6);
    ctx.fill();
    ctx.fillStyle = '#c8a24a';
    ellipse(ctx, 0, 0, 4, 7);
    ctx.fill();
    ctx.restore();
  }

  // Ollie flew to the shutters once the lens burns
  if (f.lightLens) {
    ctx.save();
    ctx.translate(250, 500);
    ctx.scale(1.3, 1.3);
    drawOwl(ctx, 0, 0, t, true);
    ctx.restore();
  }

  // stairs down, ascending into a dark doorway at the left wall
  ctx.fillStyle = '#0a0f1c';
  ctx.fillRect(56, 470, 140, 170);
  ctx.fillStyle = '#33200f';
  for (let i = 0; i < 5; i += 1) {
    ctx.fillRect(60, 640 - i * 26, 120 - i * 6, 22);
  }
  ctx.fillStyle = 'rgba(10,12,20,0.85)';
  rr(ctx, 60, 444, 118, 24, 8);
  ctx.fill();
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 13px Georgia';
  ctx.fillText('↓ cottage', 72, 461);
}

// ---- the win screen ----

function drawWin(ctx, state) {
  const t = state.time;
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#2a3a6a');
  sky.addColorStop(0.45, '#e8875a');
  sky.addColorStop(0.75, '#ffd76a');
  sky.addColorStop(1, '#fff3c8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  // sun, clear of the results panel
  ctx.fillStyle = '#fff6c8';
  ctx.beginPath();
  ctx.arc(1060, 185, 62, 0, Math.PI * 2);
  ctx.fill();
  glow(ctx, 1060, 185, 240, 'rgba(255,230,150,A)', 0.5);
  // sea
  ctx.fillStyle = '#274a72';
  ctx.fillRect(0, 520, W, 280);
  ctx.strokeStyle = 'rgba(255,230,150,0.6)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 6; i += 1) {
    const wy = 560 + i * 36;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 20) {
      const yy = wy + Math.sin(x * 0.04 + t * 1.5 + i) * 5;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // lighthouse with its beam
  ctx.fillStyle = '#1c2733';
  ctx.fillRect(180, 240, 46, 280);
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(180, 300, 46, 26);
  ctx.fillRect(180, 400, 46, 26);
  ctx.fillStyle = '#1c2733';
  ctx.fillRect(168, 210, 70, 34);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(203, 227, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.globalAlpha = 0.4;
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.moveTo(215, 227);
  ctx.lineTo(1280, 120 + Math.sin(t * 0.6) * 70);
  ctx.lineTo(1280, 210 + Math.sin(t * 0.6) * 70);
  ctx.lineTo(215, 240);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // cliff under Pip and Ollie
  ctx.fillStyle = '#1c2733';
  ctx.beginPath();
  ctx.moveTo(860, 520);
  ctx.lineTo(860, 470);
  ctx.quadraticCurveTo(1000, 450, 1140, 480);
  ctx.lineTo(1140, 520);
  ctx.closePath();
  ctx.fill();
  // Pip cheering, hooded like in the game
  ctx.save();
  ctx.translate(1100, 505);
  ctx.scale(1.2, 1.2);
  ctx.fillStyle = '#2e4a6b';
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.quadraticCurveTo(-20, -38, -10, -52);
  ctx.quadraticCurveTo(0, -62, 10, -52);
  ctx.quadraticCurveTo(20, -38, 16, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2e4a6b';
  ctx.beginPath();
  ctx.arc(0, -58, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(3, -57, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c2733';
  ctx.beginPath();
  ctx.arc(2, -58, 1.8, 0, Math.PI * 2);
  ctx.arc(8, -58, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Ollie, bigger and darker against the dawn sky
  ctx.save();
  ctx.translate(985, 470);
  ctx.scale(1.35, 1.35);
  drawOwl(ctx, 0, 0, t, true);
  ctx.restore();

  // results panel
  ctx.fillStyle = 'rgba(20,16,12,0.82)';
  rr(ctx, 340, 180, 600, 330, 18);
  ctx.fill();
  ctx.strokeStyle = '#c8a24a';
  ctx.lineWidth = 2;
  rr(ctx, 340, 180, 600, 330, 18);
  ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 40px Georgia';
  ctx.textAlign = 'center';
  ctx.fillText('Dawn breaks!', 640, 250);
  ctx.fillStyle = '#f4ead0';
  ctx.font = 'italic 19px Georgia';
  ctx.fillText('The great lens burns again. Every ship finds the harbour.', 640, 288);
  ctx.font = '18px Georgia';
  ctx.textAlign = 'left';
  const secs = playSeconds(state);
  const mm = String(Math.floor(secs / 60)).padStart(2, '0');
  const ss = String(secs % 60).padStart(2, '0');
  ctx.fillText(`Time to dawn:  ${mm}:${ss}`, 420, 340);
  ctx.fillText(`Clicks:  ${state.clicks}`, 420, 372);
  ctx.fillText(`Puzzles solved:  ${state.solvedCount} of 7`, 420, 404);
  ctx.fillText('Ollie says: “You did it, Pip. Best keeper on the coast.”', 420, 436);
  // play again button
  ctx.fillStyle = '#c8a24a';
  rr(ctx, 540, 456, 200, 44, 10);
  ctx.fill();
  ctx.fillStyle = '#1c2733';
  ctx.font = 'bold 19px Georgia';
  ctx.textAlign = 'center';
  ctx.fillText('Play again', 640, 485);
  ctx.textAlign = 'left';
}

// ---- chrome: objectives, inventory, dialogue, cursor ----

function drawObjectives(ctx, state) {
  ctx.fillStyle = 'rgba(16,12,8,0.72)';
  rr(ctx, 14, 12, 300, 34 + PUZZLE_STEPS.length * 22 + 8, 10);
  ctx.fill();
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 15px Georgia';
  ctx.fillText('Before dawn — light the great lamp', 28, 36);
  ctx.font = '14px Georgia';
  PUZZLE_STEPS.forEach((step, i) => {
    const y = 60 + i * 22;
    const ok = state.flags[step.id];
    ctx.fillStyle = ok ? '#8fd07a' : '#c8b890';
    ctx.fillText(ok ? '✓' : '○', 28, y);
    ctx.fillStyle = ok ? 'rgba(200,220,190,0.75)' : '#e8dcc0';
    ctx.fillText(step.label, 48, y);
  });
}

function drawInventory(ctx, state) {
  const slots = Math.max(4, state.inventory.length);
  const w = slots * 72 + 16;
  const x0 = W - w - 14;
  ctx.fillStyle = 'rgba(16,12,8,0.72)';
  rr(ctx, x0, 12, w, 76, 10);
  ctx.fill();
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 13px Georgia';
  ctx.fillText('POCKET', x0 + 12, 30);
  state.inventory.forEach((id, i) => {
    const sx = x0 + 12 + i * 72;
    const sy = 38;
    const selected = state.selected === id;
    ctx.fillStyle = selected ? 'rgba(255,215,106,0.35)' : 'rgba(255,255,255,0.08)';
    rr(ctx, sx, sy, 60, 40, 6);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd76a' : 'rgba(255,255,255,0.25)';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    rr(ctx, sx, sy, 60, 40, 6);
    ctx.stroke();
    drawItemIcon(ctx, id, sx + 30, sy + 20, 30, id === 'lantern' && state.flags.lightLantern);
  });
  for (let i = state.inventory.length; i < slots; i += 1) {
    const sx = x0 + 12 + i * 72;
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1.5;
    rr(ctx, sx, 38, 60, 40, 6);
    ctx.stroke();
  }
  // name of the held item
  if (state.selected) {
    ctx.fillStyle = '#ffd76a';
    ctx.font = '13px Georgia';
    ctx.textAlign = 'right';
    ctx.fillText(`${ITEMS[state.selected].name} — click a hotspot to use it`, W - 20, 104);
    ctx.textAlign = 'left';
  }
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  words.forEach((word) => {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  });
  if (line) lines.push(line);
  return lines;
}

function drawDialogue(ctx, state) {
  ctx.fillStyle = 'rgba(14,10,7,0.88)';
  rr(ctx, 14, 700, W - 28, 86, 12);
  ctx.fill();
  ctx.strokeStyle = '#5d3d24';
  ctx.lineWidth = 2;
  rr(ctx, 14, 700, W - 28, 86, 12);
  ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 15px Georgia';
  ctx.fillText(state.dialogue.speaker, 34, 726);
  ctx.fillStyle = '#f4ead0';
  ctx.font = '18px Georgia';
  const lines = wrapText(ctx, state.dialogue.text, 1060);
  lines.slice(0, 2).forEach((line, i) => ctx.fillText(line, 34, 754 + i * 22));
  // mute button
  const mx = W - 58;
  const my = 743;
  ctx.fillStyle = state.muted ? 'rgba(255,255,255,0.12)' : 'rgba(255,215,106,0.25)';
  ctx.beginPath();
  ctx.arc(mx, my, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffd76a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(mx, my, 20, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 15px Georgia';
  ctx.textAlign = 'center';
  ctx.fillText(state.muted ? '✕' : '♪', mx, my + 5);
  ctx.textAlign = 'left';
}

function drawHotspotHints(ctx, state, t) {
  const list = hotspotsFor(state.scene);
  list.forEach((h) => {
    const hovered = state.hover === h.id;
    const pulse = 0.10 + 0.06 * Math.sin(t * 2.4 + h.x);
    ctx.save();
    ctx.strokeStyle = hovered ? 'rgba(255,215,106,0.95)' : `rgba(255,215,106,${pulse})`;
    ctx.lineWidth = hovered ? 3 : 2;
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = -t * 14;
    rr(ctx, h.x, h.y, h.w, h.h, 12);
    ctx.stroke();
    ctx.restore();
    if (hovered) {
      const tag = labelFor(state, h);
      ctx.font = 'bold 15px Georgia';
      const tw = ctx.measureText(tag).width + 20;
      let tx = state.mouse.x + 16;
      let ty = state.mouse.y - 14;
      if (tx + tw > W - 10) tx = state.mouse.x - tw - 10;
      if (ty < 60) ty = state.mouse.y + 22;
      ctx.fillStyle = 'rgba(16,12,8,0.9)';
      rr(ctx, tx, ty - 18, tw, 26, 6);
      ctx.fill();
      ctx.strokeStyle = '#ffd76a';
      ctx.lineWidth = 1.5;
      rr(ctx, tx, ty - 18, tw, 26, 6);
      ctx.stroke();
      ctx.fillStyle = '#ffd76a';
      ctx.fillText(tag, tx + 10, ty + 1);
    }
  });
}

export function drawFrame(ctx, state) {
  const t = state.time;
  ctx.clearRect(0, 0, W, H);
  if (state.scene === 'win') {
    drawWin(ctx, state);
    return;
  }
  if (state.scene === 'cottage') drawCottage(ctx, state, t);
  else drawLoft(ctx, state, t);
  drawPip(ctx, state);
  drawHotspotHints(ctx, state, t);
  // scene title
  ctx.fillStyle = 'rgba(244,234,208,0.85)';
  ctx.font = 'italic 15px Georgia';
  ctx.textAlign = 'center';
  ctx.fillText(state.scene === 'cottage' ? '— The Keeper’s Cottage —' : '— The Lamp Room —', W / 2, 34);
  ctx.textAlign = 'left';
  drawObjectives(ctx, state);
  drawInventory(ctx, state);
  drawDialogue(ctx, state);
}
