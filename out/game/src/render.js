// The Keeper's Light — all drawing: the painted cottage scene, the two
// characters, the dialogue box and the inventory strip, the title and ending
// screens. Everything is drawn with canvas shapes; the game loads no images
// and makes no network request.

import { DIALOGUE_BOX, HOTSPOTS, INVENTORY, VIEW, objectiveText } from './world.js';

const W = VIEW.width;
const H = VIEW.height;

/** Wrap text to lines that fit maxWidth. */
function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function star(ctx, x, y, r, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
  ctx.restore();
}

/* ---------------- the cottage scene ---------------- */

function drawWall(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.panelY);
  g.addColorStop(0, '#4a3220');
  g.addColorStop(1, '#332216');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, VIEW.panelY);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= W; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, VIEW.panelY);
    ctx.stroke();
  }
  // Wainscot rail.
  ctx.fillStyle = '#241608';
  ctx.fillRect(0, 300, W, 8);
}

function drawFloor(ctx) {
  const g = ctx.createLinearGradient(0, VIEW.floorY, 0, VIEW.panelY);
  g.addColorStop(0, '#5d3f22');
  g.addColorStop(1, '#3c2712');
  ctx.fillStyle = g;
  ctx.fillRect(0, VIEW.floorY, W, VIEW.panelY - VIEW.floorY);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 1;
  for (let y = VIEW.floorY + 12; y < VIEW.panelY; y += 14) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  // Rug in the middle of the room.
  ctx.fillStyle = '#7a2e2e';
  roundRect(ctx, 500, 512, 320, 42, 10);
  ctx.fill();
  ctx.strokeStyle = '#d9b36a';
  ctx.lineWidth = 3;
  roundRect(ctx, 510, 518, 300, 30, 8);
  ctx.stroke();
  ctx.fillStyle = '#d9b36a';
  ctx.beginPath();
  ctx.arc(660, 533, 8, 0, Math.PI * 2);
  ctx.fill();
}

function drawWindow(ctx, t) {
  const x = 640, y = 60, w = 240, h = 220;
  // Night sky and sea seen through the glass.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + 40);
  ctx.arc(x + w / 2, y + 40, w / 2, Math.PI, 0);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.clip();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#0b1026');
  sky.addColorStop(0.6, '#16233f');
  sky.addColorStop(1, '#0e1a2e');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // Stars.
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  const stars = [[670, 90], [720, 75], [800, 100], [850, 80], [700, 130], [830, 140]];
  for (const [sx, sy] of stars) {
    ctx.beginPath();
    ctx.arc(sx, sy, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  // Moon.
  ctx.fillStyle = '#e8e4c8';
  ctx.beginPath();
  ctx.arc(690, 105, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9c4a4';
  ctx.beginPath();
  ctx.arc(684, 100, 4, 0, Math.PI * 2);
  ctx.arc(696, 112, 3, 0, Math.PI * 2);
  ctx.fill();
  // Sea.
  ctx.fillStyle = '#0d2438';
  ctx.fillRect(x, y + 150, w, 70);
  ctx.strokeStyle = 'rgba(140,180,220,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) {
    const wy = y + 165 + i * 16;
    ctx.beginPath();
    for (let px = x; px <= x + w; px += 12) {
      const py = wy + Math.sin(px / 30 + t * 1.5 + i) * 3;
      if (px === x) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  // The lighthouse on the rocks, its beam sweeping the dark.
  ctx.fillStyle = '#0a0a12';
  ctx.fillRect(820, y + 95, 26, 60);
  ctx.fillStyle = '#e8e4c8';
  ctx.fillRect(820, y + 95, 26, 8);
  const beamAngle = -0.5 + 0.45 * Math.sin(t * 0.5);
  ctx.save();
  ctx.translate(833, y + 99);
  ctx.rotate(beamAngle);
  const beam = ctx.createLinearGradient(0, 0, -190, 0);
  beam.addColorStop(0, 'rgba(255,240,170,0.55)');
  beam.addColorStop(1, 'rgba(255,240,170,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -4);
  ctx.lineTo(-190, -26);
  ctx.lineTo(-190, 22);
  ctx.lineTo(0, 4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // Rain on the glass.
  ctx.strokeStyle = 'rgba(200,220,255,0.35)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 14; i += 1) {
    const rx = x + ((i * 37 + t * 60) % w);
    const ry = y + ((i * 53 + t * 140) % h);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 3, ry + 12);
    ctx.stroke();
  }
  ctx.restore();
  // Frame and crossbars.
  ctx.strokeStyle = '#241608';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x, y + 40);
  ctx.arc(x + w / 2, y + 40, w / 2, Math.PI, 0);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + 150);
  ctx.lineTo(x + w, y + 150);
  ctx.stroke();
  // Curtains.
  ctx.fillStyle = '#5e2a33';
  ctx.beginPath();
  ctx.moveTo(x - 14, y - 6);
  ctx.lineTo(x + 34, y - 6);
  ctx.lineTo(x + 22, y + h + 6);
  ctx.lineTo(x - 14, y + h + 6);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + w + 14, y - 6);
  ctx.lineTo(x + w - 34, y - 6);
  ctx.lineTo(x + w - 22, y + h + 6);
  ctx.lineTo(x + w + 14, y + h + 6);
  ctx.closePath();
  ctx.fill();
}

function drawDoor(ctx) {
  ctx.fillStyle = '#4a2f18';
  ctx.fillRect(40, 180, 100, 325);
  ctx.strokeStyle = '#241608';
  ctx.lineWidth = 4;
  ctx.strokeRect(40, 180, 100, 325);
  ctx.strokeRect(54, 200, 72, 120);
  ctx.strokeRect(54, 340, 72, 140);
  // Round porthole window with rain outside.
  ctx.fillStyle = '#16233f';
  ctx.beginPath();
  ctx.arc(90, 260, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d9b36a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(90, 260, 26, 0, Math.PI * 2);
  ctx.stroke();
  // Brass handle.
  ctx.fillStyle = '#d9b36a';
  ctx.beginPath();
  ctx.arc(128, 340, 7, 0, Math.PI * 2);
  ctx.fill();
}

function drawFireplace(ctx, t) {
  // Stone surround.
  ctx.fillStyle = '#6d6a63';
  ctx.fillRect(330, 250, 150, 255);
  ctx.strokeStyle = '#3a3833';
  ctx.lineWidth = 2;
  for (let y = 260; y < 500; y += 30) {
    ctx.beginPath();
    ctx.moveTo(330, y);
    ctx.lineTo(480, y);
    ctx.stroke();
  }
  // Firebox.
  ctx.fillStyle = '#120a06';
  ctx.fillRect(360, 360, 90, 145);
  // Fire glow.
  const flicker = 0.75 + 0.25 * Math.sin(t * 9) * Math.sin(t * 5.3);
  const glow = ctx.createRadialGradient(405, 430, 10, 405, 430, 130 * flicker);
  glow.addColorStop(0, 'rgba(255,170,60,0.45)');
  glow.addColorStop(1, 'rgba(255,170,60,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(280, 300, 250, 205);
  // Flames.
  const flame = (cx, h, col) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(cx - 16, 500);
    ctx.quadraticCurveTo(cx - 20, 500 - h * 0.6, cx, 500 - h);
    ctx.quadraticCurveTo(cx + 20, 500 - h * 0.6, cx + 16, 500);
    ctx.closePath();
    ctx.fill();
  };
  flame(405, 62 * flicker, '#e8641e');
  flame(405, 44 * flicker, '#f5a623');
  flame(405, 26 * flicker, '#ffe9a8');
  // Logs.
  ctx.fillStyle = '#3a2410';
  ctx.fillRect(375, 492, 60, 10);
  // Mantel with candles.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(320, 240, 170, 16);
  ctx.fillStyle = '#e8ddc0';
  ctx.fillRect(340, 214, 8, 26);
  ctx.fillRect(460, 214, 8, 26);
  ctx.fillStyle = '#ffcf5e';
  ctx.beginPath();
  ctx.arc(344, 210, 4, 0, Math.PI * 2);
  ctx.arc(464, 210, 4, 0, Math.PI * 2);
  ctx.fill();
  // Framed picture above the mantel.
  ctx.fillStyle = '#2c4a5e';
  ctx.fillRect(375, 150, 60, 44);
  ctx.strokeStyle = '#d9b36a';
  ctx.lineWidth = 4;
  ctx.strokeRect(375, 150, 60, 44);
  ctx.fillStyle = '#e8e4c8';
  ctx.beginPath();
  ctx.moveTo(380, 194);
  ctx.lineTo(395, 168);
  ctx.lineTo(405, 194);
  ctx.closePath();
  ctx.fill();
}

function drawCabinet(ctx, state) {
  ctx.fillStyle = '#4a2f18';
  ctx.fillRect(170, 300, 130, 205);
  ctx.strokeStyle = '#241608';
  ctx.lineWidth = 3;
  ctx.strokeRect(170, 300, 130, 205);
  // Two drawers.
  ctx.strokeRect(182, 312, 106, 70);
  ctx.strokeRect(182, 394, 106, 70);
  ctx.fillStyle = '#d9b36a';
  ctx.beginPath();
  ctx.arc(235, 347, 6, 0, Math.PI * 2);
  ctx.arc(235, 429, 6, 0, Math.PI * 2);
  ctx.fill();
  if (state.flags.drawerOpen) {
    // Top drawer slid open, the note's corner showing.
    ctx.fillStyle = '#5d3f22';
    ctx.fillRect(182, 312, 106, 34);
    ctx.fillStyle = '#efe6c8';
    ctx.fillRect(200, 318, 70, 22);
    ctx.strokeStyle = '#8a7a5a';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(206, 326);
    ctx.lineTo(264, 326);
    ctx.moveTo(206, 332);
    ctx.lineTo(250, 332);
    ctx.stroke();
  }
  // Books and a small clock on top.
  ctx.fillStyle = '#7a2e2e';
  ctx.fillRect(185, 272, 14, 28);
  ctx.fillStyle = '#2c4a5e';
  ctx.fillRect(201, 268, 14, 32);
  ctx.fillStyle = '#3f6b3a';
  ctx.fillRect(217, 274, 14, 26);
  ctx.fillStyle = '#d9b36a';
  ctx.beginPath();
  ctx.arc(272, 288, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#241608';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(272, 288);
  ctx.lineTo(272, 279);
  ctx.moveTo(272, 288);
  ctx.lineTo(279, 291);
  ctx.stroke();
}

function drawDeskAndRadio(ctx, state) {
  // Desk.
  ctx.fillStyle = '#4a2f18';
  ctx.fillRect(900, 400, 160, 105);
  ctx.strokeStyle = '#241608';
  ctx.lineWidth = 3;
  ctx.strokeRect(900, 400, 160, 105);
  ctx.fillStyle = '#332216';
  ctx.fillRect(916, 420, 40, 60);
  ctx.fillRect(1004, 420, 40, 60);
  // Radio on the desk.
  ctx.fillStyle = '#5e2a1e';
  roundRect(ctx, 920, 330, 120, 70, 8);
  ctx.fill();
  ctx.strokeStyle = '#2c120a';
  ctx.lineWidth = 3;
  roundRect(ctx, 920, 330, 120, 70, 8);
  ctx.stroke();
  // Speaker grille.
  ctx.fillStyle = '#2c120a';
  ctx.beginPath();
  ctx.arc(952, 365, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a5a3a';
  ctx.lineWidth = 1;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(936, 365 + i * 7);
    ctx.lineTo(968, 365 + i * 7);
    ctx.stroke();
  }
  // Frequency window.
  ctx.fillStyle = '#1a2410';
  ctx.fillRect(984, 342, 44, 20);
  ctx.fillStyle = state.flags.radioTuned || state.tuning ? '#a8e05a' : '#5a6a4a';
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const freq = state.tuning ? state.radioFreq : state.flags.radioTuned ? 87.3 : 0;
  ctx.fillText(freq > 0 ? freq.toFixed(1) : '--.-', 1006, 353);
  // Tuning knob and antenna.
  ctx.fillStyle = '#d9b36a';
  ctx.beginPath();
  ctx.arc(992, 382, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#888';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(1030, 332);
  ctx.lineTo(1062, 292);
  ctx.stroke();
  ctx.fillStyle = '#d9b36a';
  ctx.beginPath();
  ctx.arc(1062, 292, 3, 0, Math.PI * 2);
  ctx.fill();
  // Papers beside the radio.
  ctx.fillStyle = '#efe6c8';
  ctx.save();
  ctx.translate(1006, 388);
  ctx.rotate(0.06);
  ctx.fillRect(0, 0, 46, 14);
  ctx.restore();
}

function drawTableAndLantern(ctx, state) {
  // Round side table.
  ctx.fillStyle = '#4a2f18';
  ctx.fillRect(1128, 400, 12, 105);
  ctx.beginPath();
  ctx.ellipse(1134, 400, 62, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  if (!state.flags.lanternTaken) {
    drawLanternIcon(ctx, 1134, 372, 1, state.flags.lanternLit, state);
  }
  // A book under the table.
  ctx.fillStyle = '#2c4a5e';
  ctx.fillRect(1108, 494, 52, 10);
}

/** The brass lantern, drawn at (x, y) as its centre, at the given scale. */
function drawLanternIcon(ctx, x, y, scale, lit, state) {
  const t = state.frozenTime ?? state.time;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (lit) {
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 46);
    glow.addColorStop(0, 'rgba(255,200,90,0.5)');
    glow.addColorStop(1, 'rgba(255,200,90,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-46, -46, 92, 92);
  }
  // Handle.
  ctx.strokeStyle = '#8a6a2a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -16, 12, Math.PI, 0);
  ctx.stroke();
  // Brass frame and glass.
  ctx.fillStyle = '#8a6a2a';
  ctx.fillRect(-14, -14, 28, 4);
  ctx.fillRect(-14, 16, 28, 4);
  ctx.fillRect(-14, -14, 4, 34);
  ctx.fillRect(10, -14, 4, 34);
  ctx.fillStyle = lit ? 'rgba(255,220,120,0.9)' : 'rgba(180,200,220,0.35)';
  ctx.fillRect(-10, -10, 20, 26);
  if (lit) {
    ctx.fillStyle = '#ff9a2a';
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.quadraticCurveTo(-5, 2, 0, -6 + Math.sin(t * 8) * 2);
    ctx.quadraticCurveTo(5, 2, 0, 12);
    ctx.fill();
  }
  ctx.restore();
}

function drawMara(ctx, t) {
  // Armchair.
  ctx.fillStyle = '#5e2a33';
  roundRect(ctx, 470, 330, 150, 175, 16);
  ctx.fill();
  ctx.fillStyle = '#4a2028';
  roundRect(ctx, 470, 330, 150, 90, 16);
  ctx.fill();
  ctx.fillStyle = '#5e2a33';
  roundRect(ctx, 462, 400, 26, 80, 10);
  ctx.fill();
  roundRect(ctx, 602, 400, 26, 80, 10);
  ctx.fill();
  // Mara, seated, facing right.
  const bob = Math.sin(t * 1.2) * 1.5;
  // Dress.
  ctx.fillStyle = '#3f5a3a';
  ctx.beginPath();
  ctx.moveTo(505, 505);
  ctx.lineTo(515, 410);
  ctx.quadraticCurveTo(545, 395, 575, 410);
  ctx.lineTo(590, 505);
  ctx.closePath();
  ctx.fill();
  // Shawl.
  ctx.fillStyle = '#6a4a7a';
  ctx.beginPath();
  ctx.moveTo(512, 415);
  ctx.quadraticCurveTo(545, 385, 580, 412);
  ctx.lineTo(572, 445);
  ctx.quadraticCurveTo(545, 430, 520, 445);
  ctx.closePath();
  ctx.fill();
  // Head and grey bun.
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(548, 378 + bob, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#cfcfcf';
  ctx.beginPath();
  ctx.arc(548, 362 + bob, 20, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(532, 358 + bob, 8, 0, Math.PI * 2);
  ctx.fill();
  // Glasses.
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(556, 376 + bob, 6, 0, Math.PI * 2);
  ctx.arc(568, 376 + bob, 6, 0, Math.PI * 2);
  ctx.stroke();
  // Arm resting on the chair arm, hand in lap.
  ctx.strokeStyle = '#3f5a3a';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(575, 430);
  ctx.lineTo(600, 455);
  ctx.stroke();
  // Cane leaning on the chair.
  ctx.strokeStyle = '#8a6a2a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(622, 505);
  ctx.lineTo(612, 420);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(611, 416, 6, Math.PI * 0.9, Math.PI * 1.9);
  ctx.stroke();
}

function drawPlayer(ctx, state, t) {
  const p = state.player;
  const bob = p.moving ? Math.abs(Math.sin(p.bob)) * 4 : Math.sin(t * 1.5) * 1;
  const x = p.x;
  const y = VIEW.floorY - bob;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(p.facing, 1);
  // Legs (walking swing).
  const swing = p.moving ? Math.sin(p.bob) * 10 : 0;
  ctx.strokeStyle = '#2c2c38';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-4, -52);
  ctx.lineTo(-4 + swing, 0);
  ctx.moveTo(6, -52);
  ctx.lineTo(6 - swing, 0);
  ctx.stroke();
  // Boots.
  ctx.fillStyle = '#1c1410';
  ctx.fillRect(-10 + swing, -6, 16, 6);
  ctx.fillRect(0 - swing, -6, 16, 6);
  // Navy coat.
  ctx.fillStyle = '#2c4a6e';
  ctx.beginPath();
  ctx.moveTo(-16, -52);
  ctx.lineTo(-13, -102);
  ctx.quadraticCurveTo(2, -110, 17, -102);
  ctx.lineTo(18, -52);
  ctx.closePath();
  ctx.fill();
  // Belt and brass buttons.
  ctx.fillStyle = '#d9b36a';
  ctx.fillRect(-16, -66, 34, 5);
  ctx.beginPath();
  ctx.arc(2, -88, 2.5, 0, Math.PI * 2);
  ctx.arc(2, -76, 2.5, 0, Math.PI * 2);
  ctx.fill();
  // Arm.
  ctx.strokeStyle = '#2c4a6e';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(14, -96);
  ctx.lineTo(22, -62);
  ctx.stroke();
  // Head, cap and scarf.
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(2, -122, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c4a6e';
  ctx.beginPath();
  ctx.arc(2, -126, 14, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-12, -128, 30, 5);
  ctx.fillStyle = '#7a2e2e';
  ctx.fillRect(-12, -108, 28, 8);
  ctx.restore();
  // Soft shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(x, VIEW.floorY + 2, 26, 5, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawHotspotMarkers(ctx, state, t) {
  for (const h of HOTSPOTS) {
    if (h.id === 'lantern' && state.flags.lanternTaken) continue;
    const pulse = 0.55 + 0.35 * Math.sin(t * 2.5 + h.sparkle.x);
    star(ctx, h.sparkle.x, h.sparkle.y, 9, pulse);
    const labelled = state.showHotspotLabels || (state.hover && state.hover.kind === 'hotspot' && state.hover.id === h.id);
    if (labelled) {
      ctx.font = 'bold 15px Georgia, serif';
      const tw = ctx.measureText(h.label).width;
      const bx = h.sparkle.x - tw / 2 - 10;
      const by = h.sparkle.y - 34;
      ctx.fillStyle = 'rgba(20,12,6,0.85)';
      roundRect(ctx, bx, by, tw + 20, 26, 6);
      ctx.fill();
      ctx.strokeStyle = '#d9b36a';
      ctx.lineWidth = 1.5;
      roundRect(ctx, bx, by, tw + 20, 26, 6);
      ctx.stroke();
      ctx.fillStyle = '#ffe9a8';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(h.label, h.sparkle.x, by + 14);
    }
  }
}

function drawObjective(ctx, state) {
  const text = objectiveText(state);
  ctx.font = 'italic 16px Georgia, serif';
  const tw = ctx.measureText(text).width;
  ctx.fillStyle = 'rgba(20,12,6,0.75)';
  roundRect(ctx, 14, 12, tw + 28, 32, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(217,179,106,0.7)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, 14, 12, tw + 28, 32, 8);
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 28, 29);
}

/* ---------------- inventory and dialogue ---------------- */

function drawItemIcon(ctx, id, cx, cy, state) {
  ctx.save();
  ctx.translate(cx, cy);
  if (id === 'key') {
    ctx.strokeStyle = '#d9b36a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-8, 0, 9, 0, Math.PI * 2);
    ctx.moveTo(1, 0);
    ctx.lineTo(20, 0);
    ctx.moveTo(14, 0);
    ctx.lineTo(14, 8);
    ctx.moveTo(20, 0);
    ctx.lineTo(20, 8);
    ctx.stroke();
  } else if (id === 'matches') {
    ctx.fillStyle = '#7a2e2e';
    ctx.fillRect(-14, -10, 28, 20);
    ctx.fillStyle = '#d9b36a';
    ctx.fillRect(-14, -10, 28, 5);
    ctx.strokeStyle = '#e8ddc0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, 12);
    ctx.lineTo(-2, 2);
    ctx.moveTo(4, 12);
    ctx.lineTo(8, 2);
    ctx.stroke();
    ctx.fillStyle = '#e8641e';
    ctx.beginPath();
    ctx.arc(-2, 0, 2.5, 0, Math.PI * 2);
    ctx.arc(8, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'lantern') {
    drawLanternIcon(ctx, 0, 0, 0.8, state.flags.lanternLit, state);
  } else if (id === 'note') {
    ctx.fillStyle = '#efe6c8';
    ctx.save();
    ctx.rotate(-0.08);
    ctx.fillRect(-13, -16, 26, 32);
    ctx.restore();
    ctx.strokeStyle = '#8a7a5a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-8, -6);
    ctx.lineTo(8, -6);
    ctx.moveTo(-8, 1);
    ctx.lineTo(8, 1);
    ctx.moveTo(-8, 8);
    ctx.lineTo(2, 8);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPanel(ctx, state) {
  // Bottom panel.
  ctx.fillStyle = '#241608';
  ctx.fillRect(0, VIEW.panelY, W, H - VIEW.panelY);
  ctx.fillStyle = '#3a2812';
  ctx.fillRect(0, VIEW.panelY, W, 4);
  // Dialogue box.
  const b = DIALOGUE_BOX;
  ctx.fillStyle = '#1c130a';
  roundRect(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.fill();
  ctx.strokeStyle = '#8a6a2a';
  ctx.lineWidth = 2;
  roundRect(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  if (state.dialogue) {
    ctx.fillStyle = '#d9b36a';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.fillText(state.dialogue.speaker, b.x + 22, b.y + 30);
    ctx.fillStyle = '#f2e8d0';
    ctx.font = '19px Georgia, serif';
    const lines = wrapText(ctx, state.dialogue.lines[state.dialogue.index], b.w - 44);
    lines.forEach((line, i) => ctx.fillText(line, b.x + 22, b.y + 62 + i * 26));
    ctx.fillStyle = '#d9b36a';
    ctx.font = '16px Georgia, serif';
    ctx.fillText('▼ click to continue', b.x + b.w - 170, b.y + b.h - 14);
  } else {
    ctx.fillStyle = '#8a7a5a';
    ctx.font = 'italic 18px Georgia, serif';
    ctx.fillText('Click a glowing spot to look, talk, or take. Click the floor to walk.', b.x + 22, b.y + 48);
    ctx.fillText('Select an item below, then click something to use it on.', b.x + 22, b.y + 80);
  }
  // Inventory strip.
  ctx.fillStyle = '#f2e8d0';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('Inventory', INVENTORY.x, INVENTORY.y - 8);
  for (let i = 0; i < INVENTORY.count; i += 1) {
    const sx = INVENTORY.x + i * (INVENTORY.slot + INVENTORY.gap);
    const item = state.inventory[i];
    const selected = item && state.selected === item.id;
    ctx.fillStyle = selected ? '#4a3410' : '#1c130a';
    roundRect(ctx, sx, INVENTORY.y, INVENTORY.slot, INVENTORY.slot, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd76a' : '#8a6a2a';
    ctx.lineWidth = selected ? 3 : 2;
    roundRect(ctx, sx, INVENTORY.y, INVENTORY.slot, INVENTORY.slot, 8);
    ctx.stroke();
    if (item) {
      drawItemIcon(ctx, item.id, sx + INVENTORY.slot / 2, INVENTORY.y + 38, state);
      ctx.fillStyle = selected ? '#ffd76a' : '#f2e8d0';
      ctx.font = '13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(item.name, sx + INVENTORY.slot / 2, INVENTORY.y + INVENTORY.slot - 10);
      ctx.textAlign = 'left';
    }
  }
  // Hover label near the mouse.
  if (state.hover && state.hover.label) {
    ctx.font = '15px Georgia, serif';
    const tw = ctx.measureText(state.hover.label).width;
    const lx = Math.max(8, Math.min(W - tw - 28, state.mouse.x + 16));
    const ly = Math.max(8, state.mouse.y - 34);
    ctx.fillStyle = 'rgba(20,12,6,0.9)';
    roundRect(ctx, lx, ly, tw + 20, 26, 6);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.hover.label, lx + 10, ly + 14);
    ctx.textBaseline = 'alphabetic';
  }
}

/* ---------------- title and ending ---------------- */

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(10,6,3,0.72)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText("THE KEEPER'S LIGHT", W / 2, 250);
  ctx.fillStyle = '#d9b36a';
  ctx.font = 'italic 26px Georgia, serif';
  ctx.fillText('A point-and-click mystery at Greyhook Point', W / 2, 300);
  ctx.fillStyle = '#f2e8d0';
  ctx.font = '20px Georgia, serif';
  ctx.fillText('The lighthouse lamp is dark, and the storm is coming in.', W / 2, 380);
  ctx.fillText('Talk to Mara. Find the note. Tune the radio. Bring back the light.', W / 2, 412);
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 24px Georgia, serif';
  const blink = 0.6 + 0.4 * Math.sin((state.frozenTime ?? state.time) * 3);
  ctx.globalAlpha = blink;
  ctx.fillText('— Click to begin —', W / 2, 500);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

function drawEnd(ctx, state) {
  const t = state.frozenTime ?? state.time;
  // Dawn sky over the sea.
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#2c3a5e');
  sky.addColorStop(0.55, '#c96a3a');
  sky.addColorStop(0.8, '#e8a85a');
  sky.addColorStop(1, '#f2d08a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  // Stars fading out.
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  for (const [sx, sy] of [[120, 80], [300, 50], [900, 70], [1100, 100], [640, 40]]) {
    ctx.beginPath();
    ctx.arc(sx, sy, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // Sea.
  ctx.fillStyle = '#274b63';
  ctx.fillRect(0, 480, W, 240);
  ctx.strokeStyle = 'rgba(255,220,150,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i += 1) {
    const wy = 510 + i * 40;
    ctx.beginPath();
    for (let px = 0; px <= W; px += 16) {
      const py = wy + Math.sin(px / 40 + t + i) * 4;
      if (px === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  // The lighthouse, its lamp burning again, beam sweeping.
  ctx.fillStyle = '#1c1c26';
  ctx.beginPath();
  ctx.moveTo(600, 480);
  ctx.lineTo(620, 180);
  ctx.lineTo(660, 180);
  ctx.lineTo(680, 480);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8e4c8';
  ctx.fillRect(612, 200, 56, 10);
  ctx.fillRect(608, 230, 64, 10);
  const beamAngle = -0.6 + 0.5 * Math.sin(t * 0.4);
  ctx.save();
  ctx.translate(640, 165);
  ctx.rotate(beamAngle);
  const beam = ctx.createLinearGradient(0, 0, -420, 0);
  beam.addColorStop(0, 'rgba(255,240,170,0.8)');
  beam.addColorStop(1, 'rgba(255,240,170,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(-420, -70);
  ctx.lineTo(-420, 60);
  ctx.lineTo(0, 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath();
  ctx.arc(640, 165, 14, 0, Math.PI * 2);
  ctx.fill();
  // A rocky shore at the left, where the keeper and Mara watch the light.
  ctx.fillStyle = '#1c1c26';
  ctx.beginPath();
  ctx.moveTo(0, 480);
  ctx.lineTo(380, 480);
  ctx.lineTo(340, 456);
  ctx.lineTo(60, 450);
  ctx.lineTo(0, 462);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#14100c';
  for (const fx of [240, 285]) {
    ctx.beginPath();
    ctx.arc(fx, 434, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(fx - 9, 443, 18, 24);
  }
  // Ending text.
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3d0';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.fillText('THE LIGHT RETURNS', W / 2, 120);
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('Dawn breaks over Greyhook Point. The Halcyon brings lamp oil,', W / 2, 600);
  ctx.fillText('and the lamp burns again — because a keeper kept asking.', W / 2, 632);
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 20px Georgia, serif';
  const blink = 0.6 + 0.4 * Math.sin(t * 3);
  ctx.globalAlpha = blink;
  ctx.fillText('— Click to play again —', W / 2, 680);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

/* ---------------- main render ---------------- */

export function render(ctx, state) {
  const t = state.frozenTime ?? state.time;
  ctx.clearRect(0, 0, W, H);
  if (state.screen === 'end') {
    drawEnd(ctx, state);
    return;
  }
  drawWall(ctx);
  drawWindow(ctx, t);
  drawDoor(ctx);
  drawFireplace(ctx, t);
  drawCabinet(ctx, state);
  drawDeskAndRadio(ctx, state);
  drawTableAndLantern(ctx, state);
  drawFloor(ctx);
  drawMara(ctx, t);
  drawPlayer(ctx, state, t);
  drawHotspotMarkers(ctx, state, t);
  drawObjective(ctx, state);
  drawPanel(ctx, state);
  if (state.screen === 'title') drawTitle(ctx, state);
}
