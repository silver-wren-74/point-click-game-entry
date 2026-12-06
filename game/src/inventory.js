// inventory.js — the inventory strip at the bottom of the screen. Two objects,
// each with a job: the Brass Key winds the gear tree, the Firefly Jar wakes
// the owl. Click an object to pick it up; click again (or Esc) to put it down.

export const ITEMS = [
  {
    id: 'key',
    name: 'Brass Key',
    blurb: 'warm from Mira’s pocket',
    key: '1',
  },
  {
    id: 'jar',
    name: 'Firefly Jar',
    blurb: 'three fireflies, patient',
    key: '2',
  },
];

export const STRIP = { x: 880, y: 716, slot: 76, gap: 14 };

export function makeInventory() {
  return { selected: null, used: { key: false, jar: false } };
}

export function inventorySlotAt(x, y, inventory) {
  for (let i = 0; i < ITEMS.length; i++) {
    const sx = STRIP.x + i * (STRIP.slot + STRIP.gap);
    if (x >= sx && x <= sx + STRIP.slot && y >= STRIP.y && y <= STRIP.y + STRIP.slot) {
      return ITEMS[i];
    }
  }
  return null;
}

export function drawItemIcon(ctx, item, cx, cy, scale) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  if (item.id === 'key') {
    ctx.strokeStyle = '#d9ab4e';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-6, -8, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1, -2);
    ctx.lineTo(14, 13);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(9, 8);
    ctx.lineTo(15, 5);
    ctx.moveTo(12, 11);
    ctx.lineTo(18, 8);
    ctx.stroke();
  } else {
    // Firefly Jar: glass, lid, and three glowing dots inside.
    ctx.fillStyle = 'rgba(190, 225, 255, 0.35)';
    ctx.strokeStyle = '#c9d6e8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-11, -10, 22, 24, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#8a6a3a';
    ctx.fillRect(-11, -14, 22, 6);
    ctx.fillStyle = '#ffe98a';
    for (const [fx, fy] of [[-5, 2], [4, -2], [0, 8]]) {
      ctx.beginPath();
      ctx.arc(fx, fy, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawInventoryStrip(ctx, inventory, hoveredItem, t) {
  const totalW = ITEMS.length * STRIP.slot + (ITEMS.length - 1) * STRIP.gap;
  const stripX = STRIP.x;

  ctx.fillStyle = 'rgba(18, 10, 38, 0.82)';
  ctx.beginPath();
  ctx.roundRect(stripX - 70, STRIP.y - 8, totalW + 140, STRIP.slot + 16, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(217, 171, 78, 0.7)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillStyle = '#b9a8e8';
  ctx.fillText('SATCHEL', stripX - 62, STRIP.y + 40);

  for (let i = 0; i < ITEMS.length; i++) {
    const item = ITEMS[i];
    const sx = stripX + i * (STRIP.slot + STRIP.gap);
    const used = inventory.used[item.id];
    const selected = inventory.selected === item.id;
    const hovered = hoveredItem === item.id;

    ctx.fillStyle = selected
      ? 'rgba(255, 220, 130, 0.28)'
      : hovered
        ? 'rgba(255, 255, 255, 0.12)'
        : 'rgba(255, 255, 255, 0.06)';
    ctx.beginPath();
    ctx.roundRect(sx, STRIP.y, STRIP.slot, STRIP.slot, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd782' : 'rgba(217, 171, 78, 0.5)';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    ctx.stroke();

    if (used) {
      ctx.globalAlpha = 0.35;
      drawItemIcon(ctx, item, sx + STRIP.slot / 2, STRIP.y + STRIP.slot / 2 - 6, 1);
      ctx.globalAlpha = 1;
      ctx.font = 'bold 11px Georgia, serif';
      ctx.fillStyle = '#a8e6b4';
      ctx.textAlign = 'center';
      ctx.fillText('USED', sx + STRIP.slot / 2, STRIP.y + STRIP.slot - 10);
    } else {
      const bob = selected ? Math.sin(t * 0.004) * 2 : 0;
      drawItemIcon(ctx, item, sx + STRIP.slot / 2, STRIP.y + STRIP.slot / 2 - 6 + bob, 1);
      ctx.font = 'bold 11px Georgia, serif';
      ctx.fillStyle = selected ? '#ffd782' : '#e8ddc0';
      ctx.textAlign = 'center';
      ctx.fillText(item.name, sx + STRIP.slot / 2, STRIP.y + STRIP.slot - 8);
    }
  }
  ctx.textAlign = 'left';
}
