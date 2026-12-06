// Mouse and keyboard input for Pip & the Last Lantern.
// The canvas is drawn at a fixed 1280×800 and scaled by CSS, so every
// pointer position is mapped back into game coordinates before the game
// ever sees it. Keyboard mirrors the mouse: number keys pick inventory,
// Esc clears the selection, M toggles sound.

import { hotspotAt } from './scenes.js';

export function toGameCoords(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const x = ((clientX - rect.left) / rect.width) * 1280;
  const y = ((clientY - rect.top) / rect.height) * 800;
  return { x, y };
}

function inventorySlotAt(state, x, y) {
  const slots = Math.max(4, state.inventory.length);
  const w = slots * 72 + 16;
  const x0 = 1280 - w - 14;
  if (y >= 50 && y <= 90 && x >= x0 + 12 && x < x0 + 12 + state.inventory.length * 72) {
    const i = Math.floor((x - (x0 + 12)) / 72);
    return state.inventory[i] ?? null;
  }
  return null;
}

function muteButtonAt(x, y) {
  const dx = x - (1280 - 58);
  const dy = y - 743;
  return dx * dx + dy * dy <= 22 * 22;
}

export function attachInput(canvas, state, handlers) {
  canvas.addEventListener('mousemove', (event) => {
    const { x, y } = toGameCoords(canvas, event.clientX, event.clientY);
    state.mouse = { x, y };
    if (state.scene === 'win') {
      state.hover = null;
    } else {
      const hot = hotspotAt(state.scene, x, y);
      state.hover = hot ? hot.id : null;
    }
    const overSlot = inventorySlotAt(state, x, y);
    const overHot = state.hover !== null;
    const overMute = muteButtonAt(x, y);
    canvas.style.cursor = overSlot || overHot || overMute ? 'pointer' : 'default';
  });

  canvas.addEventListener('mouseleave', () => {
    state.mouse = { x: -1, y: -1 };
    state.hover = null;
  });

  canvas.addEventListener('click', (event) => {
    const { x, y } = toGameCoords(canvas, event.clientX, event.clientY);
    handlers.onClick(x, y);
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      handlers.onEscape();
      return;
    }
    if (event.key === 'm' || event.key === 'M') {
      handlers.onMuteToggle();
      return;
    }
    const n = Number.parseInt(event.key, 10);
    if (n >= 1 && n <= state.inventory.length) {
      handlers.onSelectSlot(n - 1);
    }
  });

  return { inventorySlotAt, muteButtonAt };
}
