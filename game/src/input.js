// Keyboard and mouse input for Letterfall. The game reads this each
// frame: which way the tray should slide, and whether the player just
// pressed start / restart. The mouse sets the tray position directly.

import { FIELD, TRAY } from './config.js';

export function createInput(canvas) {
  const input = {
    left: false,
    right: false,
    startPressed: false,
    mouseX: null,
  };

  function isStartKey(event) {
    return event.key === 'Enter' || event.key === ' ' || event.key === 'r' || event.key === 'R';
  }

  window.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') input.left = true;
    if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') input.right = true;
    if (isStartKey(event)) input.startPressed = true;
    if (event.key.startsWith('Arrow')) event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') input.left = false;
    if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') input.right = false;
  });

  function canvasX(clientX) {
    const rect = canvas.getBoundingClientRect();
    return ((clientX - rect.left) / rect.width) * FIELD.width;
  }

  canvas.addEventListener('pointermove', (event) => {
    input.mouseX = canvasX(event.clientX);
  });
  canvas.addEventListener('pointerdown', (event) => {
    input.mouseX = canvasX(event.clientX);
    input.startPressed = true;
  });

  return input;
}

/** -1, 0 or 1: which way the tray should slide this frame. */
export function moveDirection(input) {
  if (input.left && !input.right) return -1;
  if (input.right && !input.left) return 1;
  return 0;
}

/** Follow the mouse: put the tray under the pointer, clamped to the field. */
export function followMouse(world, input) {
  if (input.mouseX === null) return;
  world.trayX = Math.max(0, Math.min(FIELD.width - TRAY.width, input.mouseX - TRAY.width / 2));
}

/** True once when the player pressed start / restart since the last read. */
export function takeStart(input) {
  const pressed = input.startPressed;
  input.startPressed = false;
  return pressed;
}
