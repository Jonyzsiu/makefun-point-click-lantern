// Pip & the Last Lantern — game loop, walking and the seven-step puzzle.
// Pip walks to a hotspot before acting, so a click answers at once (he
// turns and sets off) and the action lands when he arrives. Item use is
// always explicit: select an item, then click where it belongs — the story,
// not brute-force combining, solves the puzzles.

import { createState, giveItem, hasItem, say, solveStep, takeItem } from './state.js';
import { hotspotAt, verbFor } from './scenes.js';
import { ollieLine, examineLine, hintLine } from './dialogue.js';
import { drawFrame } from './render.js';
import { attachInput, toGameCoords } from './input.js';
import { ensureAudio, playEffect, setMuted } from './audio.js';
import { applyShot } from './shots.js';
import { makeRng } from './random.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
if (!ctx) {
  document.getElementById('fallback').style.display = 'block';
  throw new Error('canvas unavailable');
}

const params = new URLSearchParams(window.location.search);
const seed = Number.parseInt(params.get('seed') ?? '7', 10) || 7;
const rng = makeRng(seed);
const state = createState(seed);
window.__pip = { state };
const shot = params.get('shot');
if (shot) applyShot(state, shot);

let lastTick = performance.now();
let stepSoundAt = 0;

function walkTo(x, y, action) {
  const p = state.pip;
  p.tx = Math.max(60, Math.min(1220, x));
  p.ty = Math.max(560, Math.min(660, y));
  p.face = p.tx >= p.x ? 1 : -1;
  state.pendingAction = action || null;
  if (Math.abs(p.tx - p.x) > 4 || Math.abs(p.ty - p.y) > 4) {
    p.walking = true;
  } else if (state.pendingAction) {
    const run = state.pendingAction;
    state.pendingAction = null;
    run();
  }
}

function wrongUse(itemName, targetName) {
  say(state, 'Pip', `The ${itemName} does not belong on the ${targetName}. ${hintLine(state)}`);
}

function doAction(hotspot) {
  const f = state.flags;
  const held = state.selected;
  const id = hotspot.id;
  switch (id) {
    case 'mantel': {
      if (!f.matches) {
        giveItem(state, 'matches');
        solveStep(state, 'matches');
        playEffect('pickup');
        say(state, 'Pip', 'Matches — dry, and the box is nearly full. Now the lantern wants oil.');
      } else {
        say(state, 'Pip', examineLine(state, 'mantel'));
      }
      break;
    }
    case 'fireplace':
      playEffect('click');
      say(state, 'Pip', examineLine(state, 'fireplace'));
      break;
    case 'chart':
    case 'rug':
    case 'window':
      playEffect('click');
      say(state, 'Pip', examineLine(state, id));
      break;
    case 'owl': {
      playEffect('owl');
      f.ollieAwake = true;
      say(state, 'Ollie', ollieLine(state));
      break;
    }
    case 'lantern': {
      if (held === 'oil' && !f.oilLantern) {
        solveStep(state, 'oilLantern');
        state.selected = null;
        playEffect('pour');
        say(state, 'Pip', 'Oil glugs into the lantern. It smells of whales and winter. Now a match.');
      } else if (held === 'matches' && f.oilLantern && !f.lightLantern) {
        solveStep(state, 'lightLantern');
        f.ollieAwake = true;
        state.selected = null;
        giveItem(state, 'lantern');
        playEffect('strike');
        window.setTimeout(() => playEffect('ignite'), 180);
        say(state, 'Pip', 'It catches! Gold light spills across the table. The dark just got smaller.');
      } else if (held) {
        wrongUse(held, 'hand lantern');
      } else if (!f.lightLantern) {
        say(state, 'Pip', examineLine(state, 'lantern'));
      } else {
        say(state, 'Pip', examineLine(state, 'lantern'));
      }
      break;
    }
    case 'door': {
      if (held === 'key' && !f.unlockDoor) {
        solveStep(state, 'unlockDoor');
        state.selected = null;
        playEffect('unlock');
        say(state, 'Pip', 'The brass key turns with a clunk. The stair door is unlocked at last.');
      } else if (held) {
        wrongUse(held, 'stair door');
      } else if (f.doorOpen) {
        playEffect('door');
        state.scene = 'loft';
        state.pip.x = 130;
        state.pip.y = 620;
        state.pip.tx = 130;
        state.pip.ty = 620;
        say(state, 'Pip', 'The lamp room smells of cold iron and old rain. The great lens waits above the sea.');
      } else if (f.unlockDoor) {
        f.doorOpen = true;
        playEffect('door');
        say(state, 'Pip', 'The door swings open, breathing cold tower air. Up we go.');
      } else {
        playEffect('click');
        say(state, 'Pip', examineLine(state, 'door'));
      }
      break;
    }
    case 'lens': {
      if (held === 'lantern' && f.lightLantern && f.openShutters) {
        solveStep(state, 'lightLens');
        state.selected = null;
        playEffect('ignite');
        window.setTimeout(() => playEffect('win'), 500);
        state.scene = 'win';
        state.win = true;
        state.wonAt = Date.now();
        say(state, 'Ollie', 'Did you see that? The beam went out over the sea like a road of gold. You did it, Pip.');
      } else if (held === 'lantern' && f.lightLantern && !f.openShutters) {
        say(state, 'Pip', 'The lens is still shuttered from the moon. Open the shutters first, then bring the light.');
      } else if (held) {
        wrongUse(held, 'great lens');
      } else {
        playEffect('click');
        say(state, 'Pip', examineLine(state, 'lens'));
      }
      break;
    }
    case 'crank': {
      if (held === 'oil' && !f.oilCrank) {
        solveStep(state, 'oilCrank');
        state.selected = null;
        playEffect('pour');
        say(state, 'Pip', 'Oil seeps into the rust. The crank groans — it can turn now.');
      } else if (held) {
        wrongUse(held, 'rusted crank');
      } else if (f.openShutters) {
        say(state, 'Pip', examineLine(state, 'crank'));
      } else if (f.oilCrank) {
        solveStep(state, 'openShutters');
        playEffect('crank');
        say(state, 'Pip', 'The crank turns! Shutters swing wide and moonlight pours across the floor.');
      } else {
        playEffect('click');
        say(state, 'Pip', examineLine(state, 'crank'));
      }
      break;
    }
    case 'shutters':
    case 'moths': {
      if (id === 'moths') f.mothSeen = true;
      playEffect('click');
      say(state, 'Pip', examineLine(state, id));
      break;
    }
    case 'stairs': {
      playEffect('door');
      state.scene = 'cottage';
      state.pip.x = 1090;
      state.pip.y = 630;
      state.pip.tx = 1090;
      state.pip.ty = 630;
      say(state, 'Pip', 'Back in the cottage. The fire is still burning, and the night is still waiting.');
      break;
    }
    default:
      break;
  }
}

function onClick(x, y) {
  ensureAudio(state.muted);
  state.clicks += 1;
  // win screen: only the Play again button answers
  if (state.scene === 'win') {
    if (x >= 540 && x <= 740 && y >= 456 && y <= 500) {
      playEffect('click');
      const fresh = createState(state.seed);
      Object.assign(state, fresh);
      state.startedAt = Date.now();
    }
    return;
  }
  // mute button
  const mdx = x - (1280 - 58);
  const mdy = y - 743;
  if (mdx * mdx + mdy * mdy <= 22 * 22) {
    state.muted = !state.muted;
    setMuted(state.muted);
    playEffect('click');
    return;
  }
  // inventory strip
  const slots = Math.max(4, state.inventory.length);
  const w = slots * 72 + 16;
  const x0 = 1280 - w - 14;
  if (y >= 50 && y <= 90 && x >= x0 + 12 && x < x0 + 12 + state.inventory.length * 72) {
    const i = Math.floor((x - (x0 + 12)) / 72);
    const id = state.inventory[i];
    if (id) {
      state.selected = state.selected === id ? null : id;
      playEffect('click');
    }
    return;
  }
  // dialogue bar and chrome are not clickable ground
  if (y >= 700) return;
  // hotspot or walk
  const hot = hotspotAt(state.scene, x, y);
  if (hot) {
    playEffect('click');
    walkTo(hot.walkTo.x, hot.walkTo.y, () => doAction(hot));
  } else {
    state.selected = null;
    walkTo(x, y, null);
  }
}

function onEscape() {
  state.selected = null;
  state.pendingAction = null;
  if (state.scene === 'win') return;
  say(state, 'Pip', hintLine(state) || 'The lamp room is waiting. What have I not tried yet?');
}

function onMuteToggle() {
  ensureAudio(state.muted);
  state.muted = !state.muted;
  setMuted(state.muted);
}

function onSelectSlot(index) {
  const id = state.inventory[index];
  if (!id) return;
  state.selected = state.selected === id ? null : id;
  ensureAudio(state.muted);
  playEffect('click');
}

attachInput(canvas, state, {
  onClick,
  onEscape,
  onMuteToggle,
  onSelectSlot,
});

function tick(now) {
  const dt = Math.min(0.1, (now - lastTick) / 1000);
  lastTick = now;
  state.time += dt;
  // lightning: a strike every few seconds, fading fast
  if (state.time > state.nextLightning) {
    state.lightning = 1;
    state.nextLightning = state.time + 5 + rng() * 7;
    if (state.scene === 'cottage') playEffect('thunder');
  }
  state.lightning = Math.max(0, state.lightning - dt * 2.2);
  // walking
  const p = state.pip;
  if (p.walking) {
    const dx = p.tx - p.x;
    const dy = p.ty - p.y;
    const dist = Math.hypot(dx, dy);
    const speed = 260 * dt;
    p.bob += dt * 9;
    if (dist <= speed) {
      p.x = p.tx;
      p.y = p.ty;
      p.walking = false;
      if (state.pendingAction) {
        const run = state.pendingAction;
        state.pendingAction = null;
        run();
      }
    } else {
      p.x += (dx / dist) * speed;
      p.y += (dy / dist) * speed;
      p.face = dx >= 0 ? 1 : -1;
      if (now - stepSoundAt > 340) {
        stepSoundAt = now;
        playEffect('step');
      }
    }
  }
  drawFrame(ctx, state);
  requestAnimationFrame(tick);
}

requestAnimationFrame(tick);
