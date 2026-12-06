// scene.js — paints the Clockwork Orchard: dusk sky, gear tree, moonwell and owl perch.
// Every pixel is drawn in code; no image assets. State flags (owlAwake, gearsWound,
// wellLit) change what the scene shows, so the picture answers the player's progress.

export const VIEW = { width: 1280, height: 800 };

const STARS = [];
for (let i = 0; i < 90; i++) {
  STARS.push({
    x: (i * 137.5 + 41) % 1280,
    y: ((i * 89.3 + 17) % 330) + 8,
    r: 0.6 + ((i * 7) % 10) / 9,
    tw: (i % 5) + 1,
  });
}

const FIREFLIES = [];
for (let i = 0; i < 26; i++) {
  FIREFLIES.push({
    bx: 120 + ((i * 173.7) % 1040),
    by: 430 + ((i * 61.3) % 260),
    ph: i * 0.9,
    sp: 0.4 + (i % 4) * 0.22,
  });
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

function drawSky(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, 560);
  sky.addColorStop(0, '#241640');
  sky.addColorStop(0.45, '#4b2a63');
  sky.addColorStop(0.75, '#a34d5e');
  sky.addColorStop(1, '#e08a4e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 560);

  for (const s of STARS) {
    const a = 0.35 + 0.55 * Math.abs(Math.sin(t * 0.0006 * s.tw + s.x));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#ffeecf';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Low moon, the orchard's lamp.
  const moon = ctx.createRadialGradient(1060, 150, 20, 1060, 150, 120);
  moon.addColorStop(0, 'rgba(255, 244, 200, 0.95)');
  moon.addColorStop(0.35, 'rgba(255, 236, 180, 0.55)');
  moon.addColorStop(1, 'rgba(255, 236, 180, 0)');
  ctx.fillStyle = moon;
  ctx.fillRect(920, 10, 280, 280);
  ctx.fillStyle = '#ffedb8';
  ctx.beginPath();
  ctx.arc(1060, 150, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(214, 178, 110, 0.55)';
  ctx.beginPath();
  ctx.arc(1035, 140, 8, 0, Math.PI * 2);
  ctx.arc(1086, 152, 6, 0, Math.PI * 2);
  ctx.arc(1058, 182, 9, 0, Math.PI * 2);
  ctx.fill();
}

function drawHills(ctx) {
  ctx.fillStyle = '#33204e';
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.quadraticCurveTo(260, 380, 560, 455);
  ctx.quadraticCurveTo(820, 515, 1080, 440);
  ctx.quadraticCurveTo(1200, 410, 1280, 445);
  ctx.lineTo(1280, 560);
  ctx.lineTo(0, 560);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#2a1a42';
  ctx.beginPath();
  ctx.moveTo(0, 500);
  ctx.quadraticCurveTo(340, 440, 700, 495);
  ctx.quadraticCurveTo(1000, 535, 1280, 480);
  ctx.lineTo(1280, 560);
  ctx.lineTo(0, 560);
  ctx.closePath();
  ctx.fill();
}

function drawGround(ctx) {
  const g = ctx.createLinearGradient(0, 540, 0, 800);
  g.addColorStop(0, '#4a3a52');
  g.addColorStop(0.5, '#3a2c44');
  g.addColorStop(1, '#241a30');
  ctx.fillStyle = g;
  ctx.fillRect(0, 540, 1280, 260);

  // Winding path from the gate to the well.
  ctx.fillStyle = '#6b5636';
  ctx.beginPath();
  ctx.moveTo(560, 800);
  ctx.bezierCurveTo(600, 700, 520, 640, 620, 590);
  ctx.bezierCurveTo(700, 550, 900, 560, 960, 600);
  ctx.bezierCurveTo(1010, 635, 980, 720, 1020, 800);
  ctx.lineTo(560, 800);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(214, 178, 110, 0.35)';
  ctx.beginPath();
  ctx.moveTo(600, 800);
  ctx.bezierCurveTo(630, 720, 580, 650, 650, 600);
  ctx.bezierCurveTo(720, 560, 880, 570, 940, 605);
  ctx.bezierCurveTo(980, 630, 960, 720, 990, 800);
  ctx.lineTo(600, 800);
  ctx.closePath();
  ctx.fill();
}

function drawGear(ctx, x, y, r, angle, teeth, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2;
    const a1 = a0 + (Math.PI * 2) / teeth * 0.45;
    const a2 = a0 + (Math.PI * 2) / teeth * 0.55;
    const a3 = a0 + (Math.PI * 2) / teeth;
    ctx.lineTo(Math.cos(a0) * r, Math.sin(a0) * r);
    ctx.lineTo(Math.cos(a1) * (r + 9), Math.sin(a1) * (r + 9));
    ctx.lineTo(Math.cos(a2) * (r + 9), Math.sin(a2) * (r + 9));
    ctx.lineTo(Math.cos(a3) * r, Math.sin(a3) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2a1a42';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawGearTree(ctx, state, t) {
  // Trunk: a clockmaker's tree, bark the colour of old brass.
  ctx.fillStyle = '#4a3220';
  ctx.beginPath();
  ctx.moveTo(255, 560);
  ctx.bezierCurveTo(245, 460, 275, 400, 250, 330);
  ctx.bezierCurveTo(240, 300, 265, 285, 285, 300);
  ctx.bezierCurveTo(310, 330, 320, 420, 335, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d4028';
  ctx.beginPath();
  ctx.moveTo(285, 560);
  ctx.bezierCurveTo(290, 470, 300, 410, 292, 340);
  ctx.lineTo(312, 340);
  ctx.bezierCurveTo(318, 420, 312, 480, 310, 560);
  ctx.closePath();
  ctx.fill();

  // Canopy: three round crowns, leaves like hammered copper.
  const crowns = [
    { x: 215, y: 300, r: 92, c: '#3f6b3a' },
    { x: 330, y: 275, r: 105, c: '#4a7a41' },
    { x: 275, y: 210, r: 95, c: '#557f45' },
  ];
  for (const c of crowns) {
    const grad = ctx.createRadialGradient(c.x - 25, c.y - 30, 10, c.x, c.y, c.r);
    grad.addColorStop(0, '#7ba05b');
    grad.addColorStop(1, c.c);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Copper fruit dots.
  ctx.fillStyle = '#e08a4e';
  for (const [fx, fy] of [[180, 320], [250, 250], [330, 330], [300, 190], [210, 240], [370, 290]]) {
    ctx.beginPath();
    ctx.arc(fx, fy, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // The brass gears nested in the branches.
  const spin = state.gearsWound ? t * 0.0009 : 0;
  drawGear(ctx, 250, 300, 34, spin, 10, '#c9973f');
  drawGear(ctx, 315, 255, 24, -spin * 1.4 + 0.4, 8, '#d9ab4e');
  drawGear(ctx, 290, 350, 18, spin * 1.9, 8, '#b8862f');
  if (state.gearsWound) {
    ctx.strokeStyle = 'rgba(255, 220, 130, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(250, 300, 52, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawMoonwell(ctx, state, t) {
  const cx = 985;
  const cy = 560;
  // Stone ring.
  ctx.fillStyle = '#5c5470';
  ctx.beginPath();
  ctx.ellipse(cx, cy, 118, 42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a7090';
  ctx.beginPath();
  ctx.ellipse(cx, cy, 104, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  // Water: dark until lit, then moon-bright.
  const glow = state.wellLit ? 1 : 0.25;
  const water = ctx.createRadialGradient(cx, cy - 4, 6, cx, cy, 92);
  water.addColorStop(0, `rgba(190, 225, 255, ${0.25 + glow * 0.7})`);
  water.addColorStop(0.6, `rgba(120, 160, 220, ${0.2 + glow * 0.5})`);
  water.addColorStop(1, 'rgba(30, 30, 70, 0.9)');
  ctx.fillStyle = water;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 92, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  if (state.wellLit) {
    const halo = ctx.createRadialGradient(cx, cy - 30, 10, cx, cy - 30, 220);
    halo.addColorStop(0, 'rgba(200, 230, 255, 0.55)');
    halo.addColorStop(1, 'rgba(200, 230, 255, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(cx - 230, cy - 260, 460, 460);
    // Rising light motes.
    ctx.fillStyle = 'rgba(230, 245, 255, 0.9)';
    for (let i = 0; i < 12; i++) {
      const my = cy - 40 - ((t * 0.03 + i * 47) % 180);
      const mx = cx - 60 + ((i * 37) % 120);
      ctx.globalAlpha = 0.35 + 0.5 * Math.abs(Math.sin(t * 0.002 + i));
      ctx.beginPath();
      ctx.arc(mx, my, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // Carved stones around the rim.
  ctx.fillStyle = '#8d84a5';
  for (const [sx, sy] of [[880, 545], [912, 532], [1058, 532], [1090, 548]]) {
    ctx.beginPath();
    ctx.arc(sx, sy, 9, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawOwlPerch(ctx, state, t) {
  // A crooked branch the owl sleeps on, centre of the scene.
  ctx.strokeStyle = '#7a5230';
  ctx.lineWidth = 16;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(560, 210);
  ctx.quadraticCurveTo(640, 165, 730, 195);
  ctx.stroke();
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(610, 190);
  ctx.quadraticCurveTo(620, 150, 650, 135);
  ctx.stroke();

  const ox = 645;
  const oy = 168;
  // Brass owl body.
  const body = ctx.createLinearGradient(ox - 30, oy - 40, ox + 30, oy + 40);
  body.addColorStop(0, '#d9ab4e');
  body.addColorStop(1, '#9a7426');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(ox, oy, 34, 44, 0, 0, Math.PI * 2);
  ctx.fill();
  // Ear tufts.
  ctx.fillStyle = '#b8862f';
  ctx.beginPath();
  ctx.moveTo(ox - 26, oy - 32);
  ctx.lineTo(ox - 34, oy - 58);
  ctx.lineTo(ox - 12, oy - 40);
  ctx.closePath();
  ctx.moveTo(ox + 26, oy - 32);
  ctx.lineTo(ox + 34, oy - 58);
  ctx.lineTo(ox + 12, oy - 40);
  ctx.closePath();
  ctx.fill();
  // Belly plates.
  ctx.strokeStyle = 'rgba(60, 40, 10, 0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(ox, oy + 8 + i * 12, 20 - i * 3, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  // Wings folded.
  ctx.fillStyle = '#a87c2c';
  ctx.beginPath();
  ctx.ellipse(ox - 30, oy + 6, 10, 26, 0.25, 0, Math.PI * 2);
  ctx.ellipse(ox + 30, oy + 6, 10, 26, -0.25, 0, Math.PI * 2);
  ctx.fill();
  // Eyes: closed seams while asleep, wide brass discs awake.
  if (state.owlAwake) {
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(ox - 13, oy - 18, 9, 0, Math.PI * 2);
    ctx.arc(ox + 13, oy - 18, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#241640';
    ctx.beginPath();
    ctx.arc(ox - 13, oy - 18, 4.5, 0, Math.PI * 2);
    ctx.arc(ox + 13, oy - 18, 4.5, 0, Math.PI * 2);
    ctx.fill();
    // Awake: head tilts, curious.
    ctx.strokeStyle = '#7a5a1a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ox - 4, oy + 2);
    ctx.lineTo(ox + 4, oy + 2);
    ctx.stroke();
  } else {
    ctx.strokeStyle = '#5d4212';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(ox - 21, oy - 18);
    ctx.quadraticCurveTo(ox - 13, oy - 13, ox - 5, oy - 18);
    ctx.moveTo(ox + 5, oy - 18);
    ctx.quadraticCurveTo(ox + 13, oy - 13, ox + 21, oy - 18);
    ctx.stroke();
    // Sleep puffs.
    const puff = 6 + 3 * Math.sin(t * 0.0016);
    ctx.fillStyle = 'rgba(230, 220, 255, 0.75)';
    ctx.beginPath();
    ctx.arc(ox + 40 + puff * 2, oy - 26 - puff, 5 + puff * 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.arc(ox + 52 + puff * 2.6, oy - 34 - puff * 1.4, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  // Beak.
  ctx.fillStyle = '#e08a4e';
  ctx.beginPath();
  ctx.moveTo(ox - 6, oy - 8);
  ctx.lineTo(ox + 6, oy - 8);
  ctx.lineTo(ox, oy + 2);
  ctx.closePath();
  ctx.fill();
  // Keyhole heart on its chest.
  ctx.fillStyle = '#241640';
  ctx.beginPath();
  ctx.arc(ox, oy + 16, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(ox - 2, oy + 16, 4, 8);
}

function drawGrassAndFireflies(ctx, state, t) {
  ctx.strokeStyle = 'rgba(90, 120, 70, 0.8)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 40; i++) {
    const gx = (i * 211.3 + 53) % 1280;
    const gy = 560 + ((i * 97.7) % 220);
    const sway = Math.sin(t * 0.001 + i) * 3;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.quadraticCurveTo(gx + sway, gy - 12, gx + sway * 1.6, gy - 20);
    ctx.stroke();
  }
  for (const f of FIREFLIES) {
    const fx = f.bx + Math.sin(t * 0.0004 * f.sp + f.ph) * 26;
    const fy = f.by + Math.cos(t * 0.0005 * f.sp + f.ph) * 14;
    const a = 0.25 + 0.6 * Math.abs(Math.sin(t * 0.0012 * f.sp + f.ph));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#ffe98a';
    ctx.beginPath();
    ctx.arc(fx, fy, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = a * 0.35;
    ctx.beginPath();
    ctx.arc(fx, fy, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawScene(ctx, state, t) {
  drawSky(ctx, t);
  drawHills(ctx);
  drawGround(ctx);
  drawGearTree(ctx, state, t);
  drawMoonwell(ctx, state, t);
  drawOwlPerch(ctx, state, t);
  drawGrassAndFireflies(ctx, state, t);
  // Dusk vignette so the painted centre reads first.
  const v = ctx.createRadialGradient(640, 400, 320, 640, 400, 900);
  v.addColorStop(0, 'rgba(20, 10, 40, 0)');
  v.addColorStop(1, 'rgba(20, 10, 40, 0.45)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, 1280, 800);
}

export { roundRect };
