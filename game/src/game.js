// VOIDLIGHT HARVEST — game state, loop, collisions, scoring and wave flow.
// SPDX-License-Identifier: MIT

import { makeRng } from './rng.js';
import { SoundBank } from './audio.js';
import { Input } from './input.js';
import { Player } from './player.js';
import { Enemy } from './enemies.js';
import { RelicSet, RelicDrop, RELIC_KEYS } from './powerups.js';
import { Particles } from './particles.js';
import { Hud } from './hud.js';
import { TOTAL_WAVES, buildSpawnQueue, spawnInterval, isBossWave } from './waves.js';

export const ARENA = { w: 960, h: 640 };

export class Game {
  constructor(canvas, seed = 1) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.arena = ARENA;
    this.totalWaves = TOTAL_WAVES;
    this.rng = makeRng(seed);
    this.input = new Input(canvas);
    this.sound = new SoundBank();
    this.player = new Player(ARENA.w / 2, ARENA.h - 120);
    this.relics = new RelicSet();
    this.particles = new Particles();
    this.state = 'title'; // title | playing | paused | intermission | over | victory
    this.waveState = 'fight';
    this.score = 0;
    this.best = 0;
    this.lives = 3;
    this.wave = 1;
    this.wavesCleared = 0;
    this.kills = 0;
    this.shotsFired = 0;
    this.shotsHit = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.multiplier = 1;
    this.enemies = [];
    this.bullets = [];
    this.enemyBullets = [];
    this.relicDrops = [];
    this.spawnQueue = [];
    this.spawnTimer = 0;
    this.stateTimer = 0;
    this.time = 0;
    this.shake = 0;
    this.lastWaveBonus = 0;
    this.stars = [];
    for (let i = 0; i < 110; i++) {
      this.stars.push({
        x: this.rng.range(0, ARENA.w),
        y: this.rng.range(0, ARENA.h),
        r: this.rng.range(0.5, 2.1),
        depth: this.rng.range(0.25, 1),
        tw: this.rng.range(0, Math.PI * 2),
      });
    }
  }

  get enemiesLeft() {
    return this.enemies.length + this.spawnQueue.length;
  }

  get accuracy() {
    return this.shotsFired === 0 ? 0 : Math.round((this.shotsHit / this.shotsFired) * 100);
  }

  startGame() {
    this.score = 0;
    this.lives = 3;
    this.wave = 1;
    this.wavesCleared = 0;
    this.kills = 0;
    this.shotsFired = 0;
    this.shotsHit = 0;
    this.combo = 0;
    this.multiplier = 1;
    this.enemies = [];
    this.bullets = [];
    this.enemyBullets = [];
    this.relicDrops = [];
    this.relics.clear();
    this.player.reset(ARENA.w / 2, ARENA.h - 120);
    this.beginWave(1);
    this.state = 'playing';
    this.sound.unlock();
  }

  beginWave(n) {
    this.wave = n;
    this.waveState = isBossWave(n) ? 'boss' : 'fight';
    this.spawnQueue = buildSpawnQueue(n, this.rng);
    this.spawnTimer = 0.6;
    if (isBossWave(n)) this.sound.bossWarn();
  }

  waveCleared() {
    this.wavesCleared = this.wave;
    this.lastWaveBonus = 100 * this.wave + 50 * this.lives;
    this.score += this.lastWaveBonus;
    this.sound.waveClear();
    if (this.wave >= this.totalWaves) {
      this.state = 'victory';
      this.best = Math.max(this.best, this.score);
      this.stateTimer = 0;
      return;
    }
    this.state = 'intermission';
    this.stateTimer = 2.6;
  }

  gameOver() {
    this.state = 'over';
    this.stateTimer = 0;
    this.best = Math.max(this.best, this.score);
    this.sound.gameOver();
    this.particles.burst(this.player.x, this.player.y, '#2ec4ff', 60, 260);
  }

  spawnNext() {
    const kind = this.spawnQueue.shift();
    const edge = this.rng.int(0, 3);
    let x;
    let y;
    if (edge === 0) { x = this.rng.range(40, ARENA.w - 40); y = -30; }
    else if (edge === 1) { x = this.rng.range(40, ARENA.w - 40); y = ARENA.h + 30; }
    else if (edge === 2) { x = -30; y = this.rng.range(80, ARENA.h - 40); }
    else { x = ARENA.w + 30; y = this.rng.range(80, ARENA.h - 40); }
    if (kind === 'herald') {
      x = ARENA.w / 2;
      y = 120;
    }
    this.enemies.push(new Enemy(kind, x, y, this.wave, this.rng));
  }

  killEnemy(enemy, index) {
    const gained = enemy.score * this.multiplier * (this.relics.has('score2') ? 2 : 1);
    this.score += gained;
    this.kills++;
    this.combo++;
    this.comboTimer = 3;
    this.multiplier = Math.min(5, 1 + Math.floor(this.combo / 8));
    this.particles.burst(enemy.x, enemy.y, enemy.color, enemy.kind === 'herald' ? 70 : 18, 220);
    this.particles.floatText(enemy.x, enemy.y - 10, `+${gained}`, '#ffe66d');
    this.particles.dropOrbs(enemy.x, enemy.y, enemy.orbs, this.rng);
    this.sound.kill();
    if (enemy.kind === 'splitter') {
      for (let i = 0; i < 2; i++) {
        const mote = new Enemy('mote', enemy.x + (i === 0 ? -14 : 14), enemy.y, this.wave, this.rng);
        this.enemies.push(mote);
      }
    }
    if (enemy.kind === 'bomber') {
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        this.enemyBullets.push({ x: enemy.x, y: enemy.y, vx: Math.cos(a) * 150, vy: Math.sin(a) * 150, r: 5, color: '#ff2e63' });
      }
    }
    if (enemy.kind === 'herald') {
      this.particles.burst(enemy.x, enemy.y, '#ffd60a', 90, 320);
      this.dropRelic(enemy.x, enemy.y);
    } else if (this.rng.chance(0.12)) {
      this.dropRelic(enemy.x, enemy.y);
    }
    this.enemies.splice(index, 1);
  }

  dropRelic(x, y) {
    const kind = this.rng.pick(RELIC_KEYS);
    this.relicDrops.push(new RelicDrop(kind, x, y));
  }

  applyRelic(kind) {
    if (kind === 'bomb') {
      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const e = this.enemies[i];
        if (e.kind !== 'herald') this.killEnemy(e, i);
        else {
          e.hp -= 25;
          e.flash = 0.15;
        }
      }
      this.enemyBullets = [];
      this.shake = 0.5;
      this.particles.burst(this.player.x, this.player.y, '#ff9f1c', 50, 380);
    } else if (kind === 'life') {
      this.lives = Math.min(5, this.lives + 1);
      this.particles.floatText(this.player.x, this.player.y - 24, '+1 LIFE', '#ff5d73');
    } else {
      this.relics.grant(kind);
      this.particles.floatText(this.player.x, this.player.y - 24, kind.toUpperCase(), '#8affc1');
    }
    this.sound.relic();
  }

  damagePlayer() {
    if (this.player.invuln > 0 || this.state !== 'playing') return;
    if (this.relics.has('shield')) {
      this.relics.timers.delete('shield');
      this.player.invuln = 1.5;
      this.particles.burst(this.player.x, this.player.y, '#8affc1', 24, 200);
      this.sound.hit();
      return;
    }
    this.lives--;
    this.combo = 0;
    this.multiplier = 1;
    this.shake = 0.45;
    this.sound.hurt();
    this.particles.burst(this.player.x, this.player.y, '#ff5d73', 30, 240);
    if (this.lives <= 0) {
      this.player.alive = false;
      this.gameOver();
    } else {
      this.player.invuln = 2;
    }
  }

  update(dt) {
    this.time += dt;
    if (this.shake > 0) this.shake -= dt;
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) {
        this.combo = 0;
        this.multiplier = 1;
      }
    }

    if (this.state === 'title') {
      this.updateDrift(dt);
      if (this.input.wasPressed('Enter', ' ') || this.input.mouse.down) this.startGame();
    } else if (this.state === 'playing') {
      if (this.input.wasPressed('p', 'P', 'Escape')) {
        this.state = 'paused';
      } else {
        this.updatePlaying(dt);
      }
    } else if (this.state === 'paused') {
      if (this.input.wasPressed('p', 'P', 'Escape') || this.input.mouse.down) this.state = 'playing';
    } else if (this.state === 'intermission') {
      this.updateDrift(dt);
      this.stateTimer -= dt;
      if (this.stateTimer <= 0) {
        this.beginWave(this.wave + 1);
        this.state = 'playing';
      }
    } else if (this.state === 'over' || this.state === 'victory') {
      this.updateDrift(dt);
      this.stateTimer += dt;
      if (this.input.wasPressed('Enter', ' ') && this.stateTimer > 0.8) this.startGame();
    }
    if (this.input.wasPressed('m', 'M')) this.sound.toggleMute();
    this.input.endFrame();
  }

  updateDrift(dt) {
    // Background life behind overlays: stars twinkle, particles settle.
    this.particles.update(dt, null, false);
  }

  updatePlaying(dt) {
    const slow = this.relics.has('slow') ? 0.5 : 1;
    this.player.update(dt, this.input, this.arena, this.relics);
    this.player._aimX = this.input.mouse.x;
    this.player._aimY = this.input.mouse.y;
    this.relics.update(dt);

    // Firing. (fireTimer is counted down in player.update.)
    if ((this.input.mouse.down || this.input.down(' ')) && this.player.fireTimer <= 0) {
      const shots = this.player.fire(this.relics);
      this.bullets.push(...shots);
      this.shotsFired += shots.length;
      this.sound.shoot();
    }

    // Spawning.
    if (this.spawnQueue.length > 0) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.spawnTimer = spawnInterval(this.wave);
        this.spawnNext();
      }
    }

    // Enemies.
    for (const e of this.enemies) e.update(dt * slow, this.player, this.enemyBullets, this.rng);

    // Player bullets.
    for (const b of this.bullets) {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
    }
    this.bullets = this.bullets.filter((b) => b.x > -20 && b.x < ARENA.w + 20 && b.y > -20 && b.y < ARENA.h + 20);

    // Bullet vs enemy.
    for (let bi = this.bullets.length - 1; bi >= 0; bi--) {
      const b = this.bullets[bi];
      let consumed = false;
      for (let ei = this.enemies.length - 1; ei >= 0; ei--) {
        const e = this.enemies[ei];
        const d = Math.hypot(e.x - b.x, e.y - b.y);
        if (d < e.radius + b.r) {
          this.bullets.splice(bi, 1);
          consumed = true;
          this.shotsHit++;
          e.hp -= 1;
          e.flash = 0.1;
          this.particles.burst(b.x, b.y, e.color, 4, 120);
          this.sound.hit();
          if (e.hp <= 0) this.killEnemy(e, ei);
          break;
        }
      }
      void consumed;
    }

    // Enemy bullets.
    for (const b of this.enemyBullets) {
      b.x += b.vx * dt * slow;
      b.y += b.vy * dt * slow;
    }
    this.enemyBullets = this.enemyBullets.filter((b) => b.x > -30 && b.x < ARENA.w + 30 && b.y > -30 && b.y < ARENA.h + 30);
    for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
      const b = this.enemyBullets[i];
      if (Math.hypot(b.x - this.player.x, b.y - this.player.y) < b.r + this.player.radius - 2) {
        this.enemyBullets.splice(i, 1);
        this.damagePlayer();
      }
    }

    // Enemy contact with the player.
    for (const e of this.enemies) {
      if (Math.hypot(e.x - this.player.x, e.y - this.player.y) < e.radius + this.player.radius - 3) {
        this.damagePlayer();
        if (e.kind !== 'herald') {
          e.hp = 0;
          const idx = this.enemies.indexOf(e);
          if (idx >= 0) this.killEnemy(e, idx);
        }
        break;
      }
    }

    // Relic pickups.
    for (let i = this.relicDrops.length - 1; i >= 0; i--) {
      const r = this.relicDrops[i];
      r.update(dt);
      if (r.dead) {
        this.relicDrops.splice(i, 1);
        continue;
      }
      if (Math.hypot(r.x - this.player.x, r.y - this.player.y) < r.r + this.player.radius) {
        this.applyRelic(r.kind);
        this.relicDrops.splice(i, 1);
      }
    }

    // Orbs.
    this.particles.update(dt, this.player, this.relics.has('magnet'));
    for (let i = this.particles.orbs.length - 1; i >= 0; i--) {
      const o = this.particles.orbs[i];
      if (Math.hypot(o.x - this.player.x, o.y - this.player.y) < o.r + this.player.radius) {
        this.score += o.value * (this.relics.has('score2') ? 2 : 1);
        this.particles.orbs.splice(i, 1);
        this.sound.orb();
      }
    }

    // Wave cleared?
    if (this.spawnQueue.length === 0 && this.enemies.length === 0 && this.state === 'playing') {
      this.waveCleared();
    }
  }

  draw() {
    const ctx = this.ctx;
    ctx.save();
    if (this.shake > 0) {
      ctx.translate((Math.random() - 0.5) * this.shake * 22, (Math.random() - 0.5) * this.shake * 22);
    }
    // Deep-space backdrop.
    const bg = ctx.createLinearGradient(0, 0, 0, ARENA.h);
    bg.addColorStop(0, '#070a1d');
    bg.addColorStop(0.6, '#0a0620');
    bg.addColorStop(1, '#12041f');
    ctx.fillStyle = bg;
    ctx.fillRect(-30, -30, ARENA.w + 60, ARENA.h + 60);
    // Parallax starfield.
    for (const s of this.stars) {
      const a = 0.35 + 0.65 * Math.abs(Math.sin(this.time * 0.7 * s.depth + s.tw));
      ctx.globalAlpha = a * s.depth;
      ctx.fillStyle = '#cfe8ff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Faint nebula blobs.
    ctx.fillStyle = 'rgba(80,40,160,0.10)';
    ctx.beginPath();
    ctx.ellipse(200, 140, 220, 90, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(20,90,140,0.10)';
    ctx.beginPath();
    ctx.ellipse(760, 480, 240, 100, -0.3, 0, Math.PI * 2);
    ctx.fill();

    if (this.state === 'title') {
      this.drawTitleBackdrop();
      Hud.drawTitle(ctx, this);
    } else {
      for (const r of this.relicDrops) r.draw(ctx);
      for (const e of this.enemies) e.draw(ctx);
      if (this.player.alive && this.state !== 'over') this.player.draw(ctx, this.relics);
      // Bullets.
      for (const b of this.bullets) {
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const b of this.enemyBullets) {
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.5)';
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r + 2, 0, Math.PI * 2);
        ctx.stroke();
      }
      this.particles.draw(ctx);
      Hud.drawTopBar(ctx, this);
      if (this.state === 'paused') Hud.drawPaused(ctx, this);
      else if (this.state === 'intermission') Hud.drawIntermission(ctx, this);
      else if (this.state === 'over') Hud.drawGameOver(ctx, this);
      else if (this.state === 'victory') Hud.drawVictory(ctx, this);
    }
    ctx.restore();
  }

  drawTitleBackdrop() {
    // A few drifting ember-kin behind the title, kept to the top and bottom
    // bands so they never cross the title text.
    const kinds = ['mote', 'darter', 'weaver', 'splitter'];
    for (let i = 0; i < 7; i++) {
      const kind = kinds[i % kinds.length];
      const x = 90 + ((i * 137 + this.time * 12) % 780);
      const band = i % 2 === 0 ? 100 : 500;
      const y = band + ((i * 37) % 60) + Math.sin(this.time + i) * 8;
      const ghost = new Enemy(kind, x, y, 1, this.rng);
      ghost.t = this.time + i;
      ghost.draw(this.ctx);
    }
  }
}
