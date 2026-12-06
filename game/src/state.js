// World state for Pip & the Last Lantern: one plain object, no classes.
// Every puzzle step is a flag; the dialogue and the objectives panel read
// the same flags, so the game can never show a solved step as unsolved.

export const ITEMS = {
  key: { id: 'key', name: 'Brass Key', verb: 'Use' },
  oil: { id: 'oil', name: 'Oil Can', verb: 'Pour' },
  matches: { id: 'matches', name: 'Matches', verb: 'Strike' },
  lantern: { id: 'lantern', name: 'Hand Lantern', verb: 'Carry' },
};

export const PUZZLE_STEPS = [
  { id: 'matches', label: 'Find matches on the mantel' },
  { id: 'oilLantern', label: 'Oil the hand lantern' },
  { id: 'lightLantern', label: 'Light the lantern' },
  { id: 'unlockDoor', label: 'Unlock the stair door' },
  { id: 'oilCrank', label: 'Oil the rusted crank' },
  { id: 'openShutters', label: 'Open the shutters' },
  { id: 'lightLens', label: 'Set the great lens alight' },
];

export function createState(seed) {
  return {
    seed,
    scene: 'cottage', // 'cottage' | 'loft' | 'win'
    time: 0, // seconds since load, drives fire, rain, lightning, moths
    pip: { x: 640, y: 620, tx: 640, ty: 620, walking: false, face: 1, bob: 0 },
    pendingAction: null, // { run } executed when Pip arrives
    inventory: ['key', 'oil'],
    selected: null, // inventory id currently held, or null
    flags: {
      matches: false,
      oilLantern: false,
      lightLantern: false,
      unlockDoor: false,
      oilCrank: false,
      openShutters: false,
      lightLens: false,
      ollieAwake: false,
      doorOpen: false,
      mothSeen: false,
    },
    dialogue: {
      speaker: 'Pip',
      text: 'The great lamp is out, and dawn is hours away. If I cannot light it, no ship finds the harbour.',
    },
    hover: null, // hotspot id under the cursor
    mouse: { x: -1, y: -1 },
    clicks: 0,
    solvedCount: 0,
    startedAt: Date.now(),
    wonAt: null,
    muted: false,
    lightning: 0, // 0..1 flash strength outside the window
    nextLightning: 4,
    win: false,
  };
}

export function solvedSteps(state) {
  return PUZZLE_STEPS.filter((s) => state.flags[s.id]);
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function takeItem(state, id) {
  state.inventory = state.inventory.filter((i) => i !== id);
  if (state.selected === id) state.selected = null;
}

export function say(state, speaker, text) {
  state.dialogue = { speaker, text };
}

export function solveStep(state, id) {
  if (!state.flags[id]) {
    state.flags[id] = true;
    state.solvedCount += 1;
  }
}

export function playSeconds(state) {
  const end = state.wonAt ?? Date.now();
  return Math.max(1, Math.round((end - state.startedAt) / 1000));
}
