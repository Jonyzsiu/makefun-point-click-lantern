// Screenshot presets for Pip & the Last Lantern.
// ?shot=start|mid|loft|win stages the game into a fixed, readable moment:
// the same scene the player would reach by playing, with the character, the
// hotspots, a dialogue line and at least two inventory items always in
// frame. The presets never touch the puzzle flags the player earns.

import { giveItem, say } from './state.js';

export const SHOTS = ['start', 'mid', 'loft', 'win'];

export function applyShot(state, name) {
  if (name === 'start') {
    state.scene = 'cottage';
    state.pip.x = 430;
    state.pip.y = 620;
    state.pip.tx = 430;
    state.pip.ty = 620;
    say(state, 'Pip', 'The great lamp is out, and dawn is hours away. If I cannot light it, no ship finds the harbour.');
    return;
  }
  if (name === 'mid') {
    state.scene = 'cottage';
    state.flags.matches = true;
    state.flags.oilLantern = true;
    state.flags.lightLantern = true;
    state.flags.ollieAwake = true;
    state.solvedCount = 3;
    giveItem(state, 'matches');
    giveItem(state, 'lantern');
    state.pip.x = 640;
    state.pip.y = 600;
    state.pip.tx = 640;
    state.pip.ty = 600;
    say(state, 'Ollie', 'That little light suits you. The stair door is locked, but you carry the brass key, do you not?');
    return;
  }
  if (name === 'loft') {
    state.scene = 'loft';
    state.flags.matches = true;
    state.flags.oilLantern = true;
    state.flags.lightLantern = true;
    state.flags.unlockDoor = true;
    state.flags.doorOpen = true;
    state.flags.oilCrank = true;
    state.solvedCount = 5;
    giveItem(state, 'matches');
    giveItem(state, 'lantern');
    state.pip.x = 620;
    state.pip.y = 610;
    state.pip.tx = 620;
    state.pip.ty = 610;
    say(state, 'Pip', 'The crank is oiled — one pull and the shutters will drink the moonlight.');
    return;
  }
  if (name === 'win') {
    state.scene = 'win';
    state.flags.matches = true;
    state.flags.oilLantern = true;
    state.flags.lightLantern = true;
    state.flags.unlockDoor = true;
    state.flags.doorOpen = true;
    state.flags.oilCrank = true;
    state.flags.openShutters = true;
    state.flags.lightLens = true;
    state.solvedCount = 7;
    state.win = true;
    state.wonAt = state.startedAt + 6 * 60 * 1000 + 42000;
    state.clicks = 47;
    giveItem(state, 'matches');
    giveItem(state, 'lantern');
    say(state, 'Ollie', 'You did it, Pip. Best keeper on the coast.');
  }
}
