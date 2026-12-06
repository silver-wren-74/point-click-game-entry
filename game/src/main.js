// main.js — boots the game: canvas, loop, mouse + keyboard input, and the
// ?shot= states the screenshots are taken from (cover / owl / gears / finale).
// Clicking walks Mira first and uses the hotspot when she arrives, so walking
// and using answer at once and the player is never left waiting.

import { drawScene } from './scene.js';
import { makeMira, walkMiraTo, updateMira, drawMira } from './character.js';
import { HOTSPOTS, hotspotAt, drawHotspotMarkers } from './hotspots.js';
import { DIALOGUE_BOX, makeDialogue, say, sayNow, advanceDialogue, skipDialogue, drawDialogue } from './dialogue.js';
import { ITEMS, makeInventory, inventorySlotAt, drawInventoryStrip } from './inventory.js';
import { makeGameState, introLines, useItemOn, clickHotspot, winBanner } from './puzzle.js';
import { playSound } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const state = makeGameState();
const mira = makeMira(620, 580);
const dialogue = makeDialogue();
const inventory = makeInventory();

let hoveredHotspot = null;
let hoveredItem = null;
let pendingAction = null; // { hotspot } — runs when Mira arrives.
let clickFx = null; // { x, y, at } — ripple where the player clicked.
let lastStepAt = 0;

function queueLines(lines) {
  for (const [speaker, text] of lines) say(dialogue, speaker, text);
}

function applyShot(shot) {
  if (shot === 'owl') {
    state.owlAwake = true;
    mira.x = 600; mira.y = 580; mira.targetX = 600; mira.targetY = 580;
    queueLines([
      ['Mira', 'I open the jar. Three fireflies rise — and settle on the owl’s brass brow like a crown.'],
      ['Owl', '“Who rattles my cage of fireflies? … Ah. The tinkerer. The gears, child — wind the gears.”'],
    ]);
  } else if (shot === 'gears') {
    state.owlAwake = true;
    state.gearsWound = true;
    inventory.used.key = true;
    mira.x = 430; mira.y = 580; mira.targetX = 430; mira.targetY = 580;
    queueLines([
      ['Mira', 'The key fits. I turn it — once, twice — and the whole tree shudders awake.'],
      ['Tree', 'The gears remember their song. Deep in the ground, the moonwell stirs.'],
    ]);
  } else if (shot === 'finale') {
    state.owlAwake = true;
    state.gearsWound = true;
    state.wellLit = true;
    state.won = true;
    inventory.used.key = true;
    inventory.used.jar = true;
    mira.x = 860; mira.y = 610; mira.targetX = 860; mira.targetY = 610;
    queueLines([
      ['Mira', 'I lean over the water and whisper the word the owl taught me: “Wake.”'],
      ['Well', 'Moonlight floods the orchard. The gears sing, the owl laughs — the Clockwork Orchard is awake.'],
    ]);
  } else {
    queueLines(introLines());
  }
  // Show the first line at once so a screenshot always catches dialogue.
  advanceDialogue(dialogue, performance.now());
}

function resetGame() {
  const fresh = makeGameState();
  Object.assign(state, fresh);
  inventory.selected = null;
  inventory.used = { key: false, jar: false };
  dialogue.queue = [];
  dialogue.current = null;
  pendingAction = null;
  mira.x = 620; mira.y = 580;
  mira.targetX = 620; mira.targetY = 580;
  mira.walking = false;
  queueLines(introLines());
  advanceDialogue(dialogue, performance.now());
}

function runInteraction(hotspot) {
  let result;
  if (inventory.selected) {
    const itemId = inventory.selected;
    result = useItemOn(state, itemId, hotspot.id);
    if (result.consumed) inventory.used[itemId] = true;
    inventory.selected = null;
  } else {
    result = clickHotspot(state, hotspot.id);
  }
  sayNow(dialogue, result.lines, performance.now());
  playSound(result.sound);
}

function onClick(e) {
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * (canvas.width / rect.width);
  const y = (e.clientY - rect.top) * (canvas.height / rect.height);

  if (state.won) {
    resetGame();
    return;
  }

  const item = inventorySlotAt(x, y, inventory);
  if (item) {
    if (inventory.used[item.id]) return;
    inventory.selected = inventory.selected === item.id ? null : item.id;
    playSound('tap');
    return;
  }

  // Clicking the dialogue box advances the line instead of walking.
  if (
    x >= DIALOGUE_BOX.x && x <= DIALOGUE_BOX.x + DIALOGUE_BOX.w &&
    y >= DIALOGUE_BOX.y && y <= DIALOGUE_BOX.y + DIALOGUE_BOX.h
  ) {
    skipDialogue(dialogue, performance.now());
    return;
  }

  const hotspot = hotspotAt(x, y);
  if (hotspot) {
    walkMiraTo(mira, hotspot.standX, hotspot.standY);
    pendingAction = { hotspot };
    clickFx = { x: hotspot.standX, y: hotspot.standY, at: performance.now() };
    playSound('tap');
    return;
  }

  // Open ground: just walk there.
  walkMiraTo(mira, x, y);
  pendingAction = null;
  clickFx = { x, y, at: performance.now() };
}

function onMove(e) {
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * (canvas.width / rect.width);
  const y = (e.clientY - rect.top) * (canvas.height / rect.height);
  hoveredHotspot = hotspotAt(x, y);
  const item = inventorySlotAt(x, y, inventory);
  hoveredItem = item ? item.id : null;
  canvas.style.cursor = hoveredHotspot || item ? 'pointer' : 'default';
}

function onKey(e) {
  if (e.key === 'Escape') {
    inventory.selected = null;
    return;
  }
  if (e.key === 'Enter' || e.key === ' ') {
    skipDialogue(dialogue, performance.now());
    e.preventDefault();
    return;
  }
  const item = ITEMS.find((it) => it.key === e.key);
  if (item && !inventory.used[item.id]) {
    inventory.selected = inventory.selected === item.id ? null : item.id;
    playSound('tap');
  }
}

canvas.addEventListener('click', onClick);
canvas.addEventListener('mousemove', onMove);
window.addEventListener('keydown', onKey);

function drawTitleRibbon(t) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.7)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('MIRA AND THE CLOCKWORK ORCHARD', 640, 44);
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillStyle = '#d8c8f0';
  ctx.fillText('wake the owl · wind the gears · light the well', 640, 68);
  ctx.restore();
}

function drawObjective() {
  ctx.save();
  ctx.textAlign = 'left';
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillStyle = '#b9a8e8';
  const done = [
    state.owlAwake ? 'owl ✓' : 'owl',
    state.gearsWound ? 'gears ✓' : 'gears',
    state.wellLit ? 'well ✓' : 'well',
  ].join('  ·  ');
  ctx.fillText(`Goal before moonrise: wake the ${done}`, 40, 748);
  ctx.restore();
}

function drawWinBanner() {
  const banner = winBanner();
  ctx.save();
  ctx.fillStyle = 'rgba(18, 10, 38, 0.72)';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.textAlign = 'center';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.shadowColor = 'rgba(255, 220, 130, 0.8)';
  ctx.shadowBlur = 24;
  ctx.fillText(banner.title, 640, 340);
  ctx.shadowBlur = 0;
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = '#f4ead8';
  ctx.fillText(banner.sub, 640, 384);
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillStyle = '#b9a8e8';
  ctx.fillText(banner.hint, 640, 424);
  ctx.restore();
}

function drawClickFx(now) {
  if (!clickFx) return;
  const age = now - clickFx.at;
  if (age > 600) {
    clickFx = null;
    return;
  }
  const r = 8 + (age / 600) * 26;
  ctx.strokeStyle = `rgba(255, 233, 168, ${1 - age / 600})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(clickFx.x, clickFx.y, r, 0, Math.PI * 2);
  ctx.stroke();
}

let lastNow = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastNow) / 1000);
  lastNow = now;

  updateMira(mira, dt);
  if (mira.walking && now - lastStepAt > 320) {
    lastStepAt = now;
    playSound('step');
  }
  if (!mira.walking && pendingAction) {
    const action = pendingAction;
    pendingAction = null;
    runInteraction(action.hotspot);
  }

  advanceDialogue(dialogue, now);

  drawScene(ctx, state, now);
  drawHotspotMarkers(ctx, state, hoveredHotspot, now);
  drawMira(ctx, mira, now);
  drawClickFx(now);
  drawTitleRibbon(now);
  drawDialogue(ctx, dialogue, now);
  drawInventoryStrip(ctx, inventory, hoveredItem, now);
  drawObjective();
  if (state.won) drawWinBanner();

  requestAnimationFrame(frame);
}

const shot = new URLSearchParams(window.location.search).get('shot') ?? 'cover';
applyShot(shot);
requestAnimationFrame(frame);
