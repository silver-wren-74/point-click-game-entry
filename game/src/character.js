// character.js — Mira, the young tinkerer. She walks where the player clicks,
// with a two-frame leg swing and a brass-goggled silhouette that reads at a glance.

export function makeMira(x, y) {
  return {
    x, y,
    targetX: x, targetY: y,
    walking: false,
    facing: 1, // 1 = right, -1 = left
    stepPhase: 0,
    speed: 260, // px per second
  };
}

export function walkMiraTo(mira, x, y) {
  const dx = x - mira.x;
  if (Math.abs(dx) > 4) mira.facing = dx > 0 ? 1 : -1;
  mira.targetX = Math.max(60, Math.min(1220, x));
  mira.targetY = Math.max(555, Math.min(700, y));
  mira.walking = true;
}

export function updateMira(mira, dt) {
  if (!mira.walking) return;
  const dx = mira.targetX - mira.x;
  const dy = mira.targetY - mira.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 3) {
    mira.walking = false;
    mira.x = mira.targetX;
    mira.y = mira.targetY;
    return;
  }
  const step = Math.min(dist, mira.speed * dt);
  mira.x += (dx / dist) * step;
  mira.y += (dy / dist) * step;
  mira.stepPhase += dt * 11;
}

export function drawMira(ctx, mira, t) {
  const { x, y } = mira;
  const bob = mira.walking ? Math.abs(Math.sin(mira.stepPhase)) * 3 : Math.sin(t * 0.002) * 1.2;
  const legSwing = mira.walking ? Math.sin(mira.stepPhase) * 10 : 0;
  const f = mira.facing;

  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(1.3 * f, 1.3);

  // Soft shadow on the ground.
  ctx.fillStyle = 'rgba(10, 5, 25, 0.4)';
  ctx.beginPath();
  ctx.ellipse(0, bob + 2, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs: dark trousers, mid-stride.
  ctx.strokeStyle = '#2c2338';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(-legSwing * 0.7, 0);
  ctx.moveTo(0, -34);
  ctx.lineTo(legSwing * 0.7, 0);
  ctx.stroke();
  // Boots.
  ctx.fillStyle = '#5d4028';
  ctx.beginPath();
  ctx.ellipse(-legSwing * 0.7 + 3, -1, 8, 4, 0, 0, Math.PI * 2);
  ctx.ellipse(legSwing * 0.7 + 3, -1, 8, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Teal tinker's coat.
  const coat = ctx.createLinearGradient(0, -78, 0, -30);
  coat.addColorStop(0, '#2f7d7a');
  coat.addColorStop(1, '#1d5452');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-13, -30);
  ctx.quadraticCurveTo(-17, -62, -11, -76);
  ctx.lineTo(11, -76);
  ctx.quadraticCurveTo(17, -62, 13, -30);
  ctx.closePath();
  ctx.fill();
  // Brass buttons and belt.
  ctx.fillStyle = '#d9ab4e';
  for (const by of [-66, -54, -42]) {
    ctx.beginPath();
    ctx.arc(0, by, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(-14, -36, 28, 5);
  ctx.fillStyle = '#d9ab4e';
  ctx.fillRect(-3, -36, 6, 5);

  // Arms: one swings while walking, the other holds her satchel strap.
  ctx.strokeStyle = '#2f7d7a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-11, -70);
  ctx.lineTo(-16 - legSwing * 0.4, -46);
  ctx.moveTo(11, -70);
  ctx.lineTo(15 + legSwing * 0.3, -48);
  ctx.stroke();

  // Head: warm skin, hair in a practical bun.
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath();
  ctx.arc(2, -88, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2418';
  ctx.beginPath();
  ctx.arc(0, -92, 13.5, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-4, -104, 6, 0, Math.PI * 2);
  ctx.fill();
  // Brass goggles pushed up on her forehead.
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(-2, -96, 5, 0, Math.PI * 2);
  ctx.arc(8, -96, 5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(3, -96);
  ctx.lineTo(3, -96);
  ctx.stroke();

  // Orange scarf — her one bright flag, fluttering as she walks.
  const flutter = mira.walking ? Math.sin(mira.stepPhase * 1.3) * 4 : Math.sin(t * 0.003) * 2;
  ctx.strokeStyle = '#e8702a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-12, -78);
  ctx.quadraticCurveTo(-24, -72 + flutter, -30, -62 + flutter * 1.5);
  ctx.stroke();

  ctx.restore();
}
