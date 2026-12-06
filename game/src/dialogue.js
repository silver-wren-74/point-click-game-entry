// dialogue.js — the dialogue box: one speaker, one line at a time, queued so
// a line is never cut off by the next. The owl remembers what the player did.

export const DIALOGUE_BOX = { x: 40, y: 600, w: 760, h: 100 };

export function makeDialogue() {
  return { queue: [], current: null, shownAt: 0, dwellMs: 5200 };
}

export function say(dialogue, speaker, text) {
  dialogue.queue.push({ speaker, text });
}

// An interaction answers at once: cut to its first line now, queue the rest.
export function sayNow(dialogue, lines, now) {
  dialogue.queue = [];
  if (lines.length === 0) {
    dialogue.current = null;
    return;
  }
  const [first, ...rest] = lines;
  dialogue.current = { speaker: first[0], text: first[1] };
  dialogue.shownAt = now;
  for (const [speaker, text] of rest) dialogue.queue.push({ speaker, text });
}

export function advanceDialogue(dialogue, now) {
  if (dialogue.current && now - dialogue.shownAt < dialogue.dwellMs) return;
  dialogue.current = dialogue.queue.shift() ?? null;
  dialogue.shownAt = now;
}

export function skipDialogue(dialogue, now) {
  if (dialogue.queue.length > 0) {
    dialogue.current = dialogue.queue.shift();
    dialogue.shownAt = now;
  } else if (dialogue.current) {
    dialogue.current = null;
  }
}

export function drawDialogue(ctx, dialogue, now) {
  if (!dialogue.current) return;
  const age = now - dialogue.shownAt;
  const fadeIn = Math.min(1, age / 250);
  const fadeOut = age > dialogue.dwellMs - 500
    ? Math.max(0, (dialogue.dwellMs - age) / 500)
    : 1;
  const alpha = Math.min(fadeIn, fadeOut);

  const boxX = DIALOGUE_BOX.x;
  const boxY = DIALOGUE_BOX.y;
  const boxW = DIALOGUE_BOX.w;
  const boxH = DIALOGUE_BOX.h;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(18, 10, 38, 0.88)';
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(217, 171, 78, 0.9)';
  ctx.lineWidth = 2;
  ctx.stroke();

  const speakerColors = {
    Mira: '#ffb37a',
    Owl: '#ffe9a8',
    Tree: '#a8e6b4',
    Well: '#bfe1ff',
    Narrator: '#d8c8f0',
  };
  ctx.textAlign = 'left';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillStyle = speakerColors[dialogue.current.speaker] ?? '#ffffff';
  ctx.fillText(dialogue.current.speaker, boxX + 24, boxY + 30);

  ctx.font = '18px Georgia, serif';
  ctx.fillStyle = '#f4ead8';
  wrapText(ctx, dialogue.current.text, boxX + 24, boxY + 58, boxW - 48, 24);
  ctx.restore();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let lineY = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, lineY);
      line = word;
      lineY += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, lineY);
}
