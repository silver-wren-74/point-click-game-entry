// hotspots.js — the three usable spots in the scene: the brass owl, the gear tree
// and the moonwell. Each knows where it lives, what it is called, and how the
// cursor should answer when the player hovers it.

export const HOTSPOTS = [
  {
    id: 'owl',
    name: 'Brass Owl',
    x: 645, y: 168, radius: 62,
    standX: 645, standY: 580,
    hint: 'asleep on its branch',
    hintAwake: 'awake at last',
  },
  {
    id: 'tree',
    name: 'Gear Tree',
    x: 285, y: 300, radius: 105,
    standX: 300, standY: 560,
    hint: 'its gears are seized',
    hintWound: 'its gears hum',
  },
  {
    id: 'well',
    name: 'Moonwell',
    x: 985, y: 560, radius: 100,
    standX: 880, standY: 610,
    hint: 'dark water',
    hintLit: 'moonlight spills out',
  },
];

export function hotspotAt(x, y) {
  for (const h of HOTSPOTS) {
    const dx = x - h.x;
    const dy = y - h.y;
    if (dx * dx + dy * dy <= h.radius * h.radius) return h;
  }
  return null;
}

export function hotspotHint(hotspot, state) {
  if (hotspot.id === 'owl') return state.owlAwake ? hotspot.hintAwake : hotspot.hint;
  if (hotspot.id === 'tree') return state.gearsWound ? hotspot.hintWound : hotspot.hint;
  if (hotspot.id === 'well') return state.wellLit ? hotspot.hintLit : hotspot.hint;
  return hotspot.hint;
}

// Draws the pulsing ring and name chip that make a hotspot look usable,
// plus the floating label under the cursor when one is hovered.
export function drawHotspotMarkers(ctx, state, hovered, t) {
  ctx.textAlign = 'center';
  for (const h of HOTSPOTS) {
    const done =
      (h.id === 'owl' && state.owlAwake) ||
      (h.id === 'tree' && state.gearsWound) ||
      (h.id === 'well' && state.wellLit);
    const pulse = 0.5 + 0.3 * Math.sin(t * 0.002 + h.x);
    ctx.strokeStyle = done
      ? `rgba(160, 230, 180, ${0.55})`
      : `rgba(255, 220, 130, ${pulse})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(h.x, h.y + h.radius * 0.55, h.radius * 0.85, 16, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Name chip.
    ctx.font = 'bold 15px Georgia, serif';
    const label = `${done ? '✓ ' : ''}${h.name}`;
    const w = ctx.measureText(label).width + 22;
    const chipY = h.y + h.radius * 0.55 - 34;
    ctx.fillStyle = 'rgba(20, 12, 40, 0.78)';
    ctx.beginPath();
    ctx.roundRect(h.x - w / 2, chipY, w, 26, 13);
    ctx.fill();
    ctx.fillStyle = done ? '#a8e6b4' : '#ffe9a8';
    ctx.fillText(label, h.x, chipY + 18);
  }

  if (hovered) {
    const hint = hotspotHint(hovered, state);
    ctx.font = 'italic 15px Georgia, serif';
    const text = `${hovered.name} — ${hint}`;
    const w = ctx.measureText(text).width + 24;
    const x = Math.max(w / 2 + 8, Math.min(1280 - w / 2 - 8, hovered.x));
    const y = hovered.y - hovered.radius - 52;
    ctx.fillStyle = 'rgba(20, 12, 40, 0.85)';
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y, w, 28, 14);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 220, 130, 0.8)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText(text, x, y + 19);
  }
}
