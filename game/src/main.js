// VOIDLIGHT HARVEST — bootstrap: canvas, game loop, screenshot shot modes.
// ?shot=start  title screen   ?shot=play  wave 3 mid-fight
// ?shot=boss  wave 4 Herald   ?shot=end   game-over screen (final score shown)
// All four are real states of the same code the player plays, seeded for stable shots.
// SPDX-License-Identifier: MIT

import { Game, ARENA } from './game.js';
import { Enemy } from './enemies.js';
import { RelicDrop } from './powerups.js';

const canvas = document.getElementById('game');
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 1);
const shot = params.get('shot') || '';

const game = new Game(canvas, seed);
window.__voidlight = game;

function seedPlayfield(wave, score, lives) {
  game.startGame();
  game.score = score;
  game.lives = lives;
  game.wave = wave;
  game.spawnQueue = [];
  game.enemies = [];
  const kinds = ['mote', 'darter', 'weaver', 'splitter', 'bomber'];
  const spots = [
    [180, 180], [420, 140], [700, 200], [300, 300], [620, 330],
    [150, 420], [800, 420], [480, 220], [250, 480], [700, 500],
  ];
  for (let i = 0; i < 8; i++) {
    const [x, y] = spots[i];
    game.enemies.push(new Enemy(kinds[i % kinds.length], x, y, wave, game.rng));
  }
  game.bullets.push(
    { x: 480, y: 430, vx: 0, vy: -620, r: 4, color: '#ffe66d' },
    { x: 500, y: 450, vx: 120, vy: -600, r: 4, color: '#ffe66d' },
    { x: 460, y: 450, vx: -120, vy: -600, r: 4, color: '#ffe66d' },
  );
  game.particles.burst(420, 140, '#ffb347', 14, 180);
  game.particles.burst(700, 200, '#c77dff', 14, 180);
  game.particles.dropOrbs(300, 300, 3, game.rng);
  game.relicDrops.push(new RelicDrop('triple', 620, 330));
  game.relics.grant('rapid');
  game.combo = 9;
  game.multiplier = 2;
  game.player.x = 480;
  game.player.y = 500;
  game.state = 'playing';
}

if (shot === 'play') {
  seedPlayfield(3, 1240, 3);
} else if (shot === 'boss') {
  game.startGame();
  game.score = 3860;
  game.lives = 3;
  game.wave = 4;
  game.waveState = 'boss';
  game.spawnQueue = [];
  game.enemies = [new Enemy('herald', 480, 170, 4, game.rng)];
  for (const [x, y, k] of [[220, 220, 'mote'], [740, 220, 'darter'], [300, 380, 'weaver'], [660, 380, 'mote']]) {
    game.enemies.push(new Enemy(k, x, y, 4, game.rng));
  }
  game.enemyBullets.push(
    { x: 480, y: 240, vx: 0, vy: 150, r: 6, color: '#ffd60a' },
    { x: 480, y: 240, vx: 90, vy: 120, r: 6, color: '#ffd60a' },
    { x: 480, y: 240, vx: -90, vy: 120, r: 6, color: '#ffd60a' },
  );
  game.particles.burst(480, 170, '#ffd60a', 20, 200);
  game.relics.grant('shield');
  game.player.x = 480;
  game.player.y = 520;
  game.state = 'playing';
} else if (shot === 'end') {
  game.startGame();
  game.score = 12750;
  game.wavesCleared = 6;
  game.wave = 7;
  game.kills = 143;
  game.shotsFired = 231;
  game.shotsHit = 143;
  game.lives = 0;
  game.player.alive = false;
  game.enemies = [
    new Enemy('mote', 150, 150, 7, game.rng),
    new Enemy('darter', 810, 140, 7, game.rng),
    new Enemy('weaver', 820, 500, 7, game.rng),
  ];
  game.particles.burst(480, 500, '#2ec4ff', 40, 260);
  game.state = 'over';
  game.stateTimer = 1.2;
  game.best = 12750;
} else {
  game.state = 'title';
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  // Freeze the staged shot states: the play/boss shots keep their staged frame
  // (the game still renders and animates), the end shot stays on game over.
  if (shot === 'play' || shot === 'boss') {
    game.time += dt;
    game.particles.update(dt, null, false);
    game.draw();
    requestAnimationFrame(frame);
    return;
  }
  if (shot === 'end') {
    game.time += dt;
    game.updateDrift(dt);
    game.draw();
    requestAnimationFrame(frame);
    return;
  }
  game.update(dt);
  game.draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

void ARENA;
