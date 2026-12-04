// Letterfall's entry point: the game loop, the screen state machine
// (title -> play -> over -> play again), the best score in this browser,
// and the deterministic screenshot scenes behind ?shot=.

import { FIELD, STEP, BEST_KEY } from './config.js';
import { createWorld, reset, step, EVENT_OVER } from './state.js';
import { draw, SCREEN_TITLE, SCREEN_PLAY, SCREEN_OVER } from './render.js';
import { createInput, moveDirection, followMouse, takeStart } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

function readBest() {
  try {
    return Number(localStorage.getItem(BEST_KEY) ?? 0) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // A browser that refuses storage still plays; the best just resets.
  }
}

function fitCanvas() {
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.width = Math.round(FIELD.width * scale * window.devicePixelRatio);
  canvas.height = Math.round(FIELD.height * scale * window.devicePixelRatio);
  canvas.style.width = `${Math.round(FIELD.width * scale)}px`;
  canvas.style.height = `${Math.round(FIELD.height * scale)}px`;
  ctx.setTransform(canvas.width / FIELD.width, 0, 0, canvas.height / FIELD.height, 0, 0);
}

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') ?? 1) || 1;

const world = createWorld(seed);
const input = createInput(canvas);
let best = readBest();
let screen = SCREEN_TITLE;
let frozenShot = false;

if (shotName) {
  // A screenshot scene: play the real game forward from the seed, then
  // freeze on that frame so the capture is the same every time.
  const staged = stageShot(shotName, world);
  screen = staged.screen;
  best = Math.max(best, staged.best);
  frozenShot = true;
}

function announce() {
  if (!status) return;
  status.textContent = screen === SCREEN_TITLE
    ? 'Letterfall. Catch falling letters in order to spell the word. Press Enter to play.'
    : screen === SCREEN_OVER
      ? `Game over. Final score ${world.score}. Press Enter to play again.`
      : `Score ${world.score}, lives ${world.lives}, wave ${world.wave}. Spell ${world.target}.`;
}

let last = performance.now();
let accumulator = 0;

function frame(now) {
  const elapsed = Math.min(0.25, (now - last) / 1000);
  last = now;
  fitCanvas();

  if (frozenShot) {
    draw(ctx, world, screen, best);
    requestAnimationFrame(frame);
    return;
  }

  if (screen === SCREEN_TITLE) {
    // The title's backdrop rains gently: step the world but keep its
    // lives and score untouched by restoring them after each step.
    const lives = world.lives;
    const score = world.score;
    step(world, STEP, 0, false);
    world.lives = lives;
    world.score = score;
    if (takeStart(input)) {
      reset(world);
      screen = SCREEN_PLAY;
      announce();
    }
  } else if (screen === SCREEN_PLAY) {
    followMouse(world, input);
    accumulator += elapsed;
    while (accumulator >= STEP) {
      accumulator -= STEP;
      const events = step(world, STEP, moveDirection(input), false);
      if (events & EVENT_OVER) {
        screen = SCREEN_OVER;
        if (world.score > best) {
          best = world.score;
          saveBest(best);
        }
        announce();
        break;
      }
    }
    if (takeStart(input) && world.over) screen = SCREEN_OVER;
  } else if (screen === SCREEN_OVER) {
    if (takeStart(input)) {
      reset(world);
      screen = SCREEN_PLAY;
      announce();
    }
  }

  draw(ctx, world, screen, best);
  requestAnimationFrame(frame);
}

announce();
requestAnimationFrame(frame);
