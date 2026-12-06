// puzzle.js — the orchard's puzzle chain: wake the owl, wind the gears, light
// the well. The owl remembers what you did, so its lines change with progress.
// Every interaction answers at once: a line, a sound, and a visible change.

export function makeGameState() {
  return {
    owlAwake: false,
    gearsWound: false,
    wellLit: false,
    won: false,
    owlAsked: 0,
    treeAsked: 0,
    wellAsked: 0,
    startedAt: 0,
  };
}

export function introLines() {
  return [
    ['Mira', 'The orchard sleeps. The owl, the gears, the well — all three must wake before moonrise.'],
    ['Narrator', 'Click a glowing spot to walk to it. Pick an item from your satchel, then click where it belongs.'],
  ];
}

function owlLines(state) {
  state.owlAsked += 1;
  if (state.owlAwake) {
    if (!state.gearsWound) {
      return [['Owl', '“The gears, child. Wind the gears — the tree has slept a hundred years.”']];
    }
    if (!state.wellLit) {
      return [['Owl', '“The well, child. The moon is waiting in the water. Light it.”']];
    }
    return [['Owl', '“You did it, tinkerer. The orchard hums again — and so do I.”']];
  }
  return [['Mira', 'The brass owl sleeps, its keyhole heart dark. Something warm and bright might wake it.']];
}

function treeLines(state) {
  state.treeAsked += 1;
  if (state.gearsWound) {
    return [['Tree', 'The gears turn, slow and sure, humming the orchard’s old song.']];
  }
  return [['Mira', 'The gear tree is seized solid. It needs a brass key — and a steady hand.']];
}

function wellLines(state) {
  state.wellAsked += 1;
  if (state.wellLit) {
    return [['Well', 'Moonlight spills from the water and runs up the path like spilled milk.']];
  }
  if (!state.owlAwake) {
    return [['Mira', 'The moonwell is dark. Something else in this orchard must wake first.']];
  }
  if (!state.gearsWound) {
    return [['Mira', 'The well stirs, but the water stays dark. The gears are still asleep.']];
  }
  return [['Mira', 'The well is ready. The owl is awake, the gears are turning — time to light it.']];
}

// Using an inventory item on a hotspot. Returns { lines, sound }.
export function useItemOn(state, itemId, hotspotId) {
  if (itemId === 'jar' && hotspotId === 'owl') {
    if (state.owlAwake) {
      return { lines: [['Mira', 'The owl is already awake — the fireflies have done their work.']], sound: 'tap' };
    }
    state.owlAwake = true;
    return {
      lines: [
        ['Mira', 'I open the jar. Three fireflies rise — and settle on the owl’s brass brow like a crown.'],
        ['Owl', '“Who rattles my cage of fireflies? … Ah. The tinkerer. The gears, child — wind the gears.”'],
      ],
      sound: 'chime',
      consumed: true,
    };
  }
  if (itemId === 'key' && hotspotId === 'tree') {
    if (state.gearsWound) {
      return { lines: [['Mira', 'The gears are already turning. No need to wind them twice.']], sound: 'tap' };
    }
    state.gearsWound = true;
    return {
      lines: [
        ['Mira', 'The key fits. I turn it — once, twice — and the whole tree shudders awake.'],
        ['Tree', 'The gears remember their song. Deep in the ground, the moonwell stirs.'],
      ],
      sound: 'wind',
      consumed: true,
    };
  }
  if (itemId === 'jar' && hotspotId === 'tree') {
    return { lines: [['Mira', 'The fireflies circle the gears, curious — but gears need a key, not light.']], sound: 'tap' };
  }
  if (itemId === 'key' && hotspotId === 'owl') {
    return { lines: [['Mira', 'The keyhole heart! … No. The owl needs waking, not winding.']], sound: 'tap' };
  }
  if (itemId === 'key' && hotspotId === 'well') {
    return { lines: [['Mira', 'A key won’t light a well. The well wants moonlight, not brass.']], sound: 'tap' };
  }
  if (itemId === 'jar' && hotspotId === 'well') {
    return { lines: [['Mira', 'I tip the jar over the water — the fireflies dip, drink the dark, and fly home. Not yet.']], sound: 'tap' };
  }
  return { lines: [['Mira', 'That doesn’t belong there.']], sound: 'tap' };
}

// Clicking a hotspot with empty hands. Returns { lines, sound, win }.
export function clickHotspot(state, hotspotId) {
  if (hotspotId === 'owl') return { lines: owlLines(state), sound: state.owlAwake ? 'hoot' : 'tap' };
  if (hotspotId === 'tree') return { lines: treeLines(state), sound: state.gearsWound ? 'wind' : 'tap' };
  if (hotspotId === 'well') {
    if (!state.wellLit && state.owlAwake && state.gearsWound) {
      state.wellLit = true;
      state.won = true;
      return {
        lines: [
          ['Mira', 'I lean over the water and whisper the word the owl taught me: “Wake.”'],
          ['Well', 'Moonlight floods the orchard. The gears sing, the owl laughs — the Clockwork Orchard is awake.'],
        ],
        sound: 'win',
        win: true,
      };
    }
    return { lines: wellLines(state), sound: 'tap' };
  }
  return { lines: [], sound: 'tap' };
}

export function winBanner() {
  return {
    title: 'THE ORCHARD WAKES',
    sub: 'Owl awake · Gears turning · Moonwell lit — Mira did it before moonrise.',
    hint: 'Click anywhere to play again',
  };
}
