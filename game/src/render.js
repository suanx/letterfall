// Everything Letterfall draws: the rain, the tiles, the tray, the big
// HUD (score, lives, wave, combo), the target word, and the title and
// game-over screens. No game rule lives here; it only paints a world.

import { FIELD, TRAY, TILE, PALETTE, FONT } from './config.js';
import { multiplier } from './state.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

/** Fixed rain streaks, so the backdrop looks the same every frame. */
const STREAKS = [];
for (let i = 0; i < 46; i += 1) {
  STREAKS.push({ x: (i * 173) % FIELD.width, y: (i * 97) % FIELD.height, len: 26 + (i % 5) * 9 });
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawBackdrop(ctx) {
  ctx.fillStyle = PALETTE.backdrop;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.sky;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height - 56);
  ctx.strokeStyle = PALETTE.rain;
  ctx.lineWidth = 2;
  for (const s of STREAKS) {
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(s.x - 6, s.y + s.len);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.rain;
  ctx.fillRect(0, FIELD.height - 56, FIELD.width, 56);
}

function drawHud(ctx, world, best) {
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, 0, FIELD.width, 92);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, 92, FIELD.width, 3);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `700 22px ${FONT}`;
  ctx.fillText('SCORE', 28, 26);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `800 44px ${FONT}`;
  ctx.fillText(String(world.score), 28, 62);

  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `700 22px ${FONT}`;
  ctx.fillText('WAVE', FIELD.width / 2, 26);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `800 44px ${FONT}`;
  ctx.fillText(String(world.wave), FIELD.width / 2, 62);

  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `700 22px ${FONT}`;
  ctx.fillText('LIVES', FIELD.width - 28, 26);
  ctx.fillStyle = world.lives === 1 ? PALETTE.bad : PALETTE.good;
  ctx.font = `800 40px ${FONT}`;
  ctx.fillText('♥'.repeat(world.lives) + '♡'.repeat(Math.max(0, 3 - world.lives)), FIELD.width - 28, 60);

  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `700 20px ${FONT}`;
  ctx.fillText(`BEST ${best}`, 28, 112);
  ctx.textAlign = 'right';
  const mult = multiplier(world);
  ctx.fillStyle = mult > 1 ? PALETTE.echo : PALETTE.muted;
  ctx.font = `800 26px ${FONT}`;
  ctx.fillText(mult > 1 ? `COMBO ×${mult}  (${world.combo} in a row)` : `COMBO ×1`, FIELD.width - 28, 112);
}

function drawTarget(ctx, world) {
  const y = 168;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `700 22px ${FONT}`;
  ctx.fillText('SPELL THIS WORD — CATCH ITS LETTERS IN ORDER', FIELD.width / 2, y - 44);
  const size = 58;
  const gap = 14;
  const total = world.target.length * size + (world.target.length - 1) * gap;
  let x = (FIELD.width - total) / 2;
  for (let i = 0; i < world.target.length; i += 1) {
    const caught = i < world.caught;
    ctx.fillStyle = caught ? PALETTE.needed : PALETTE.panel;
    roundRect(ctx, x, y - size / 2, size, size, 10);
    ctx.fill();
    ctx.strokeStyle = caught ? PALETTE.needed : PALETTE.panelEdge;
    ctx.lineWidth = 3;
    ctx.stroke();
    if (caught) {
      ctx.fillStyle = PALETTE.neededText;
      ctx.font = `800 40px ${FONT}`;
      ctx.fillText(world.target[i].toUpperCase(), x + size / 2, y + 2);
    } else {
      ctx.fillStyle = PALETTE.muted;
      ctx.font = `800 40px ${FONT}`;
      ctx.fillText('·', x + size / 2, y + 2);
    }
    x += size + gap;
  }
}

function drawTiles(ctx, world) {
  for (const tile of world.tiles) {
    if (!tile.active) continue;
    const cx = tile.x + TILE.size / 2;
    const cy = tile.y + TILE.size / 2;
    if (tile.echo) {
      ctx.fillStyle = PALETTE.echo;
      roundRect(ctx, tile.x, tile.y, TILE.size, TILE.size, 12);
      ctx.fill();
      ctx.fillStyle = '#231a00';
      ctx.font = `800 34px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('★', cx, cy + 1);
      continue;
    }
    ctx.fillStyle = tile.needed ? PALETTE.needed : PALETTE.decoy;
    roundRect(ctx, tile.x, tile.y, TILE.size, TILE.size, 12);
    ctx.fill();
    if (tile.needed) {
      ctx.strokeStyle = '#fff3c4';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    ctx.fillStyle = tile.needed ? PALETTE.neededText : PALETTE.decoyText;
    ctx.font = `800 34px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tile.ch.toUpperCase(), cx, cy + 1);
  }
}

function drawTray(ctx, world) {
  ctx.fillStyle = PALETTE.tray;
  roundRect(ctx, world.trayX, FIELD.trayY, TRAY.width, TRAY.height, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.trayEdge;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#0b2a3d';
  ctx.font = `800 17px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('CATCH', world.trayX + TRAY.width / 2, FIELD.trayY + TRAY.height / 2 + 1);
}

function drawFlash(ctx, world) {
  if (!world.flash || world.time > world.flashUntil) return;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = world.flashKind === 'bad' ? PALETTE.bad : PALETTE.good;
  ctx.font = `800 34px ${FONT}`;
  ctx.fillText(world.flash, FIELD.width / 2, 268);
}

function drawHint(ctx) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `600 20px ${FONT}`;
  ctx.fillText('Gold tiles are the next letter — catch them. Grey tiles are decoys — let them fall. Gold ★ is the Echo bonus.', FIELD.width / 2, 618);
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 3;
  ctx.stroke();
}

function drawTitle(ctx, world, best) {
  panel(ctx, 190, 130, 900, 470);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.needed;
  ctx.font = `800 72px ${FONT}`;
  ctx.fillText('LETTERFALL', FIELD.width / 2, 196);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `700 30px ${FONT}`;
  ctx.fillText('Catch the word as it rains down', FIELD.width / 2, 248);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `600 23px ${FONT}`;
  ctx.fillText('THE TWIST: letters fall in a storm. Only the gold letter is next', FIELD.width / 2, 306);
  ctx.fillText('in the word — catch it in order to spell it. Finish a word and', FIELD.width / 2, 338);
  ctx.fillText('a golden Echo star drops: catch it fast for a bonus.', FIELD.width / 2, 370);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `600 23px ${FONT}`;
  ctx.fillText('Wrong letter or a missed gold letter: −1 life. 3 lives. Waves get', FIELD.width / 2, 424);
  ctx.fillText('faster and words get longer. Combos multiply your points.', FIELD.width / 2, 456);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `600 22px ${FONT}`;
  ctx.fillText('Move: ← → or A / D, or the mouse  •  Start: click or press Enter', FIELD.width / 2, 514);
  ctx.fillStyle = PALETTE.good;
  ctx.font = `800 28px ${FONT}`;
  ctx.fillText(best > 0 ? `BEST SCORE ${best}  —  CLICK OR PRESS ENTER TO PLAY` : 'CLICK OR PRESS ENTER TO PLAY', FIELD.width / 2, 560);
}

function drawOver(ctx, world, best) {
  ctx.fillStyle = 'rgba(8, 11, 20, 0.72)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  panel(ctx, 290, 150, 700, 420);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.bad;
  ctx.font = `800 64px ${FONT}`;
  ctx.fillText('GAME OVER', FIELD.width / 2, 216);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `700 24px ${FONT}`;
  ctx.fillText('FINAL SCORE', FIELD.width / 2, 286);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `800 72px ${FONT}`;
  ctx.fillText(String(world.score), FIELD.width / 2, 348);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `600 24px ${FONT}`;
  ctx.fillText(`Words finished: ${world.wordsDone}   •   Best combo: ${world.bestCombo}   •   Wave reached: ${world.wave}`, FIELD.width / 2, 420);
  ctx.fillStyle = world.score >= best && world.score > 0 ? PALETTE.echo : PALETTE.text;
  ctx.font = `800 26px ${FONT}`;
  ctx.fillText(world.score >= best && world.score > 0 ? `NEW BEST! ${best}` : `Best score: ${best}`, FIELD.width / 2, 470);
  ctx.fillStyle = PALETTE.good;
  ctx.font = `800 26px ${FONT}`;
  ctx.fillText('CLICK OR PRESS ENTER TO PLAY AGAIN', FIELD.width / 2, 524);
}

/** Paint one frame. `screen` is title, play or over. */
export function draw(ctx, world, screen, best) {
  drawBackdrop(ctx);
  drawTiles(ctx, world);
  if (screen === SCREEN_TITLE) {
    drawHud(ctx, world, best);
    drawTitle(ctx, world, best);
    return;
  }
  drawHud(ctx, world, best);
  drawTarget(ctx, world);
  drawTray(ctx, world);
  drawFlash(ctx, world);
  drawHint(ctx);
  if (screen === SCREEN_OVER) drawOver(ctx, world, best);
}
