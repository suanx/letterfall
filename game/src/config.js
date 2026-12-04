// Every tuning number and colour for Letterfall in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it
// to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, trayY: 648 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

export const TRAY = {
  width: 132,
  height: 26,
  speed: 620,
};

export const LIVES_START = 3;

/** Falling letter tiles. */
export const TILE = {
  size: 56,
  fall: 165,
  fallPerWave: 22,
  maxFall: 420,
  spawnEvery: 0.85,
  spawnScale: 0.92,
  minSpawn: 0.38,
};

/** How often a spawned tile is the next needed letter (the rest are decoys). */
export const NEEDED_CHANCE = 0.55;

/** Points: per caught letter, per finished word, per caught Echo tile. */
export const POINTS = {
  letter: 10,
  word: 100,
  echo: 50,
};

/** Combo: every 3 correct catches in a row raises the multiplier by 1, to 3. */
export const COMBO_STEP = 3;
export const COMBO_MAX = 3;

/** Seconds of play before the wave number would rise on its own (it also
 *  rises when a word is finished); the last wave caps the speed growth. */
export const WAVE = { max: 12 };

/** How many falling tiles can exist at once; the pool is allocated at boot. */
export const POOL_SIZE = 48;

export const PALETTE = {
  backdrop: '#101623',
  sky: '#182036',
  rain: '#232f4d',
  tray: '#4fc3f7',
  trayEdge: '#bfe9ff',
  needed: '#f2c94c',
  neededText: '#231a00',
  decoy: '#c7d0e0',
  decoyText: '#1c2436',
  echo: '#ffd94d',
  panel: '#1d2639',
  panelEdge: '#33415e',
  text: '#eef1f5',
  muted: '#93a0b8',
  good: '#7be495',
  bad: '#ff6b61',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'letterfall.best';
