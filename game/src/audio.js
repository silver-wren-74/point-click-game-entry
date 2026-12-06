// audio.js — tiny WebAudio blips, synthesized in code (no sound files).
// Silent in a headless render; never crashes when audio is unavailable.

let ctx = null;

function audioContext() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext ?? window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    return null;
  }
  return ctx;
}

function tone(freq, at, dur, type, gain) {
  const ac = audioContext();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0, ac.currentTime + at);
    g.gain.linearRampToValueAtTime(gain, ac.currentTime + at + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start(ac.currentTime + at);
    osc.stop(ac.currentTime + at + dur + 0.05);
  } catch {
    // Audio is decoration; a failure must never break the game.
  }
}

export function playSound(name) {
  if (name === 'tap') tone(420, 0, 0.08, 'sine', 0.08);
  if (name === 'step') tone(180, 0, 0.05, 'triangle', 0.03);
  if (name === 'hoot') {
    tone(330, 0, 0.16, 'sine', 0.12);
    tone(262, 0.18, 0.22, 'sine', 0.12);
  }
  if (name === 'chime') {
    tone(880, 0, 0.3, 'sine', 0.1);
    tone(1174, 0.12, 0.35, 'sine', 0.1);
  }
  if (name === 'wind') {
    tone(196, 0, 0.12, 'triangle', 0.1);
    tone(294, 0.1, 0.12, 'triangle', 0.1);
    tone(392, 0.2, 0.2, 'triangle', 0.1);
  }
  if (name === 'win') {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.14, 0.4, 'sine', 0.11));
  }
}
