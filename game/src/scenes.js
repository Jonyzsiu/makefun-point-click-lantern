// Scenes and hotspots for Pip & the Last Lantern.
// A hotspot is data: its rectangle, its name, the verb it answers with, and
// the action id the game loop runs when Pip reaches it. Nothing here draws;
// render.js paints these same rectangles as the glowing shapes in the scene.

export const SCENES = {
  cottage: {
    name: "The Keeper's Cottage",
    hotspots: [
      { id: 'mantel', x: 330, y: 170, w: 100, h: 60, label: 'Matchbox', action: 'takeMatches', walkTo: { x: 390, y: 560 } },
      { id: 'fireplace', x: 132, y: 250, w: 210, h: 300, label: 'Fireplace', action: 'examine', walkTo: { x: 320, y: 600 } },
      { id: 'chart', x: 420, y: 96, w: 190, h: 120, label: 'Sea Chart', action: 'examine', walkTo: { x: 520, y: 560 } },
      { id: 'owl', x: 755, y: 8, w: 130, h: 108, label: 'Ollie the Owl', action: 'talkOwl', walkTo: { x: 820, y: 560 } },
      { id: 'lantern', x: 560, y: 430, w: 150, h: 110, label: 'Hand Lantern', action: 'useLantern', walkTo: { x: 640, y: 600 } },
      { id: 'window', x: 930, y: 110, w: 230, h: 230, label: 'Round Window', action: 'examine', walkTo: { x: 1020, y: 580 } },
      { id: 'door', x: 1108, y: 300, w: 130, h: 330, label: 'Stair Door', action: 'useDoor', walkTo: { x: 1080, y: 630 } },
      { id: 'rug', x: 430, y: 640, w: 300, h: 60, label: 'Gull Rug', action: 'examine', walkTo: { x: 580, y: 620 } },
    ],
  },
  loft: {
    name: 'The Lamp Room',
    hotspots: [
      { id: 'shutters', x: 120, y: 130, w: 250, h: 380, label: 'Shutters', action: 'examine', walkTo: { x: 300, y: 600 } },
      { id: 'lens', x: 500, y: 150, w: 280, h: 330, label: 'Great Lens', action: 'useLens', walkTo: { x: 640, y: 600 } },
      { id: 'crank', x: 880, y: 430, w: 140, h: 150, label: 'Rusted Crank', action: 'useCrank', walkTo: { x: 920, y: 620 } },
      { id: 'moths', x: 960, y: 130, w: 180, h: 160, label: 'Moths', action: 'examine', walkTo: { x: 1000, y: 560 } },
      { id: 'stairs', x: 60, y: 520, w: 130, h: 170, label: 'Stairs Down', action: 'goDown', walkTo: { x: 160, y: 640 } },
    ],
  },
};

export function hotspotsFor(scene) {
  return SCENES[scene]?.hotspots ?? [];
}

export function hotspotAt(scene, x, y) {
  const list = hotspotsFor(scene);
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const h = list[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

// The verb the cursor shows: it answers the item in hand first, then the
// hotspot's own state, so the player always knows what a click will do.
export function verbFor(state, hotspot) {
  const f = state.flags;
  const held = state.selected;
  if (held) {
    if (hotspot.id === 'lantern' && held === 'oil' && !f.oilLantern) return 'Pour oil';
    if (hotspot.id === 'lantern' && held === 'matches' && f.oilLantern && !f.lightLantern) return 'Light it';
    if (hotspot.id === 'door' && held === 'key' && !f.unlockDoor) return 'Unlock';
    if (hotspot.id === 'crank' && held === 'oil' && !f.oilCrank) return 'Oil it';
    if (hotspot.id === 'lens' && held === 'lantern' && f.lightLantern) return 'Light the lens';
    return `Use ${held} on`;
  }
  switch (hotspot.id) {
    case 'mantel': return f.matches ? 'Look at' : 'Take';
    case 'owl': return 'Talk to';
    case 'door': return f.doorOpen ? 'Climb up' : f.unlockDoor ? 'Open' : 'Look at';
    case 'lantern': return f.lightLantern ? 'Look at' : 'Look at';
    case 'crank': return f.openShutters ? 'Look at' : 'Turn';
    case 'lens': return f.lightLens ? 'Look at' : 'Look at';
    case 'stairs': return 'Go down';
    default: return 'Look at';
  }
}

export function labelFor(state, hotspot) {
  return `${verbFor(state, hotspot)} ${hotspot.label}`;
}
