// The screenshot scenes behind ?shot=start|play|end. Each one plays the
// real rules forward from a fresh world for a fixed number of steps,
// steered by a simple autopilot, so the frame is what a short game really
// looks like and the same seed always gives the same frame.

import { TRAY, STEP } from './config.js';
import { EVENT_OVER, reset, step } from './state.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 5;
const PLAY_SECONDS = 20;
const END_LIMIT_SECONDS = 600;
const SAMPLE = 1 / 30;

/** Which way the tray should move to sit under the lowest tile of a kind. */
function chase(world, wantNeeded) {
  let best = null;
  for (const tile of world.tiles) {
    if (!tile.active || tile.echo) continue;
    if (tile.needed !== wantNeeded) continue;
    if (best === null || tile.y > best.y) best = tile;
  }
  if (best === null) return 0;
  const centre = world.trayX + TRAY.width / 2;
  const target = best.x + 28;
  if (target > centre + 8) return 1;
  if (target < centre - 8) return -1;
  return 0;
}

/** The play pilot chases the lowest needed letter; the end pilot chases
 *  the lowest decoy instead, so it catches wrong letters and lets the
 *  needed ones splash past, the way a hurried player does. */
function autopilot(world, scene) {
  return chase(world, scene === 'end' ? false : true);
}

/**
 * Set `world` to the named scene (start, play or end; any other name is
 * start) and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  reset(world);
  if (name !== 'play' && name !== 'end') {
    for (let index = 0; index < START_SECONDS / STEP; index += 1) {
      step(world, STEP, autopilot(world, 'play'), false);
    }
    // The backdrop play was only for the falling tiles behind the panel:
    // the title itself starts fresh, with a clean score and a full word.
    world.score = 0;
    world.caught = 0;
    world.combo = 0;
    world.lives = 3;
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const limit = name === 'end' ? END_LIMIT_SECONDS : PLAY_SECONDS;
  for (let index = 0; index < limit / STEP; index += 1) {
    if (step(world, STEP, autopilot(world, name), false) & EVENT_OVER) break;
  }
  const over = world.lives === 0;
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.score };
}
