// Dialogue for Pip & the Last Lantern.
// Ollie the owl remembers what Pip has done: his lines change as the flags
// change, so talking to him twice is never the same conversation.

export function ollieLine(state) {
  const f = state.flags;
  if (state.scene === 'loft') {
    if (f.lightLens) return 'Did you see that? The beam went out over the sea like a road of gold. You did it, Pip.';
    if (f.openShutters) return 'Moonlight, oil and a lit lantern. The lens is thirsty for light, Pip. Bring it close.';
    if (f.oilCrank) return 'The crank turns now. Give it a pull and let the night in through the shutters.';
    return 'Hoo. Up here the crank is rusted solid. A drop of oil would loosen its tongue, I think.';
  }
  if (f.lightLantern) {
    return 'That little light suits you. The stair door is locked, but you carry the brass key, do you not?';
  }
  if (f.oilLantern) {
    return 'The lantern is oiled. Strike a match, Pip, and give us a light to work by.';
  }
  if (f.matches) {
    return 'Matches! Now pour oil into the hand lantern on the table, then strike one. Careful with your feathers — I mean, your fingers.';
  }
  return 'Hoo… the lamp is dark and the storm is shouting. Matches on the mantel, oil on the table. Start there, Pip.';
}

export function examineLine(state, target) {
  const f = state.flags;
  switch (target) {
    case 'fireplace':
      return f.lightLantern
        ? 'The fire pops and crackles. With the lantern lit, the room feels less like a cave.'
        : 'The fire is the only warm thing in the house. It cannot climb the stairs for me, worse luck.';
    case 'window':
      return state.lightning > 0.4
        ? 'Lightning stitches the sea to the sky. Somewhere out there a ship is looking for our light.'
        : 'Rain hammers the round window. The sea is black as ink, and dawn is still hours away.';
    case 'chart':
      return 'My grandfather’s chart: every wreck marked with a small black cross. Tonight I will add none.';
    case 'rug':
      return 'A rug woven with gulls. It has seen more winters than I have, and it shows.';
    case 'door':
      if (f.doorOpen) return 'The stair door stands open, breathing cold air from the tower above.';
      if (f.unlockDoor) return 'Unlocked! One push and I can climb to the lamp room.';
      return 'Locked fast. The brass key in my pocket should fit — it always has.';
    case 'lantern':
      if (f.lightLantern) return 'My lantern burns steady and gold. The great lens is waiting for this light.';
      if (f.oilLantern) return 'The lantern is oiled and ready. It only wants a match.';
      return 'The hand lantern, cold and dry. It needs oil first, then a flame.';
    case 'mantel':
      return f.matches
        ? 'The mantel is bare now — the matchbox is in my pocket, where it belongs.'
        : 'A box of matches sits on the mantel, just out of the cat’s reach. I should take it.';
    case 'lens':
      return f.lightLens
        ? 'The great lens burns with dawn. Every ship for twenty miles will see it.'
        : 'The great lens, dark as a sleeping eye. It wants moonlight first, then a flame like mine.';
    case 'crank':
      if (f.openShutters) return 'The crank has done its work. The shutters stand open to the moon.';
      if (f.oilCrank) return 'The crank is oiled and ready to turn. One good pull should open the shutters.';
      return 'The crank is rusted stiff. Oil would loosen it — the oil can, if I still have it.';
    case 'shutters':
      return f.openShutters
        ? 'Moonlight pours through the open shutters and silver the floorboards.'
        : 'The shutters are shut tight against the storm. The crank beside them works them.';
    case 'moths':
      return 'Moths crowd the moonlight, drunk on it. They know where the light lives.';
    case 'stairs':
      return 'The stairs wind down to the cottage. The lamp room is up here, and it needs me.';
    default:
      return 'Nothing more to see there.';
  }
}

export function hintLine(state) {
  const f = state.flags;
  if (state.scene === 'loft') {
    if (!f.oilCrank) return 'Hint: the crank is rusted — try the oil can on it.';
    if (!f.openShutters) return 'Hint: turn the oiled crank to open the shutters.';
    if (!f.lightLantern) return 'Hint: the lens needs a lit lantern. Mine is still dark — did I light it downstairs?';
    if (!f.lightLens) return 'Hint: carry the lit lantern to the great lens.';
    return '';
  }
  if (!f.matches) return 'Hint: look on the mantel above the fireplace.';
  if (!f.oilLantern) return 'Hint: pour oil into the hand lantern on the table.';
  if (!f.lightLantern) return 'Hint: strike a match on the oiled lantern.';
  if (!f.unlockDoor) return 'Hint: the brass key opens the stair door.';
  if (!f.doorOpen) return 'Hint: the door is unlocked — click it to climb the stairs.';
  return '';
}
