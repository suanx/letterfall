// The Letterfall simulation: one small world with no drawing in it.
// A target word is spelled by catching its letters, in order, as they
// rain down. Catching a decoy letter, or letting a needed letter splash
// past the tray, costs a life. Finishing a word drops a golden Echo tile:
// catch it for a bonus, miss it for nothing.

import { FIELD, TRAY, LIVES_START, TILE, NEEDED_CHANCE, POINTS, COMBO_STEP, COMBO_MAX, WAVE } from './config.js';
import { makeRandom } from './random.js';
import { lengthForWave, wordForLength, decoyLetter } from './words.js';

export const EVENT_NONE = 0;
export const EVENT_WORD = 1;
export const EVENT_OVER = 2;
export const EVENT_ECHO = 4;

export function createWorld(seed) {
  const random = makeRandom(seed);
  const world = {
    random,
    score: 0,
    lives: LIVES_START,
    wave: 1,
    combo: 0,
    bestCombo: 0,
    wordsDone: 0,
    target: '',
    caught: 0,
    tiles: [],
    trayX: (FIELD.width - TRAY.width) / 2,
    spawnIn: 0.6,
    time: 0,
    over: false,
    invulnerableUntil: 0,
    flash: '',
    flashKind: 'good',
    flashUntil: 0,
  };
  for (let i = 0; i < 48; i += 1) {
    world.tiles.push({ active: false, ch: 'a', x: 0, y: 0, speed: 0, needed: false, echo: false });
  }
  startWord(world);
  return world;
}

/** The multiplier from the current combo: +1 every 3 correct catches, to 3. */
export function multiplier(world) {
  return Math.min(1 + Math.floor(world.combo / COMBO_STEP), COMBO_MAX);
}

export function reset(world) {
  world.score = 0;
  world.lives = LIVES_START;
  world.wave = 1;
  world.combo = 0;
  world.bestCombo = 0;
  world.wordsDone = 0;
  world.caught = 0;
  world.tiles.forEach((tile) => { tile.active = false; });
  world.trayX = (FIELD.width - TRAY.width) / 2;
  world.spawnIn = 0.6;
  world.time = 0;
  world.over = false;
  world.invulnerableUntil = 0;
  world.flash = '';
  startWord(world);
}

/** Pick the next target word for the current wave. */
function startWord(world) {
  const length = lengthForWave(world.wave);
  let word = wordForLength(world.random, length);
  if (word === world.target) word = wordForLength(world.random, length);
  world.target = word;
  world.caught = 0;
}

function fallSpeed(world) {
  return Math.min(TILE.fall + (world.wave - 1) * TILE.fallPerWave, TILE.maxFall);
}

function spawnInterval(world) {
  return Math.max(TILE.spawnEvery * Math.pow(TILE.spawnScale, world.wave - 1), TILE.minSpawn);
}

function spawnTile(world, needed, ch) {
  const tile = world.tiles.find((t) => !t.active);
  if (!tile) return;
  tile.active = true;
  tile.ch = ch;
  tile.needed = needed;
  tile.echo = false;
  tile.x = 20 + world.random() * (FIELD.width - 40 - TILE.size);
  tile.y = -TILE.size;
  // Decoys drift down a little slower than needed letters, so a player
  // steering for gold has a fair chance to slip around them.
  tile.speed = fallSpeed(world) * (needed ? 1 : 0.8) * (0.9 + world.random() * 0.25);
}

function spawnEcho(world) {
  const tile = world.tiles.find((t) => !t.active);
  if (!tile) return;
  tile.active = true;
  tile.ch = '★';
  tile.needed = false;
  tile.echo = true;
  tile.x = 20 + world.random() * (FIELD.width - 40 - TILE.size);
  tile.y = -TILE.size;
  tile.speed = fallSpeed(world) * 1.35;
}

function showFlash(world, text, kind) {
  world.flash = text;
  world.flashKind = kind;
  world.flashUntil = world.time + 1.4;
}

function loseLife(world, text) {
  // Brief invulnerability after a hit, so one bad sweep through a
  // cluster of tiles can never cost two lives at once.
  if (world.time < world.invulnerableUntil) return false;
  world.lives -= 1;
  world.combo = 0;
  world.invulnerableUntil = world.time + 1.5;
  showFlash(world, text, 'bad');
  if (world.lives <= 0) {
    world.lives = 0;
    world.over = true;
  }
  return true;
}

function finishWord(world) {
  world.wordsDone += 1;
  world.score += POINTS.word;
  showFlash(world, `WORD DONE! +${POINTS.word}`, 'good');
  spawnEcho(world);
  world.wave = Math.min(world.wordsDone + 1, WAVE.max);
  startWord(world);
}

/**
 * Advance the world by `dt` seconds. `move` is -1, 0 or 1 for the tray.
 * Returns a bitmask of EVENT_* flags. When `frozen` is true the world
 * does not advance (used by the title screen's backdrop).
 */
export function step(world, dt, move, frozen) {
  if (world.over || frozen) return EVENT_NONE;
  let events = EVENT_NONE;
  world.time += dt;

  // The tray slides with the keys; the mouse sets trayX directly.
  world.trayX += move * TRAY.speed * dt;
  world.trayX = Math.max(0, Math.min(FIELD.width - TRAY.width, world.trayX));

  // Rain a new tile on schedule: usually the next needed letter.
  world.spawnIn -= dt;
  if (world.spawnIn <= 0) {
    world.spawnIn = spawnInterval(world);
    const needed = world.caught < world.target.length;
    if (needed && world.random() < NEEDED_CHANCE) {
      spawnTile(world, true, world.target[world.caught]);
    } else {
      spawnTile(world, false, decoyLetter(world.random, needed ? world.target[world.caught] : ''));
    }
  }

  // Every live tile falls; the tray catches it or it splashes past.
  for (const tile of world.tiles) {
    if (!tile.active) continue;
    tile.y += tile.speed * dt;
    const caughtNow = tile.y + TILE.size >= FIELD.trayY
      && tile.y <= FIELD.trayY + TRAY.height
      && tile.x + TILE.size > world.trayX
      && tile.x < world.trayX + TRAY.width;
    if (caughtNow) {
      tile.active = false;
      if (tile.echo) {
        const bonus = POINTS.echo;
        world.score += bonus;
        showFlash(world, `ECHO! +${bonus}`, 'good');
        events |= EVENT_ECHO;
        continue;
      }
      if (tile.needed && tile.ch === world.target[world.caught]) {
        world.caught += 1;
        world.combo += 1;
        world.bestCombo = Math.max(world.bestCombo, world.combo);
        const gained = POINTS.letter * multiplier(world);
        world.score += gained;
        showFlash(world, `+${gained}`, 'good');
        // The other copies of this letter were spares: they vanish now,
        // so they can never count as a wrong catch or a missed letter.
        for (const other of world.tiles) {
          if (other.active && other.needed && other !== tile) other.active = false;
        }
        if (world.caught >= world.target.length) {
          finishWord(world);
          events |= EVENT_WORD;
        }
      } else {
        loseLife(world, `Wrong letter "${tile.ch.toUpperCase()}"! -1 life`);
        if (world.over) events |= EVENT_OVER;
      }
      continue;
    }
    if (tile.y > FIELD.height) {
      tile.active = false;
      if (tile.needed) {
        // A spare copy splashing costs nothing while another copy of
        // the same letter is still falling; only the last copy costs.
        const spare = world.tiles.some((other) => other.active && other.needed);
        if (!spare) {
          loseLife(world, `Missed "${tile.ch.toUpperCase()}"! -1 life`);
          if (world.over) events |= EVENT_OVER;
        }
      }
    }
  }
  return events;
}
