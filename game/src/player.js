// The player's Lumen Skiff: thrust movement, mouse aim, timed fire.
// SPDX-License-Identifier: MIT

export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.radius = 14;
    this.angle = -Math.PI / 2;
    this.fireTimer = 0;
    this.invuln = 0;
    this.thrust = 0;
    this.alive = true;
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.angle = -Math.PI / 2;
    this.fireTimer = 0;
    this.invuln = 2;
    this.alive = true;
  }

  update(dt, input, arena, powerups) {
    const move = input.moveVector();
    const accel = 1500;
    this.vx += move.x * accel * dt;
    this.vy += move.y * accel * dt;
    this.vx *= Math.pow(0.0015, dt);
    this.vy *= Math.pow(0.0015, dt);
    const maxSpeed = 330;
    const speed = Math.hypot(this.vx, this.vy);
    if (speed > maxSpeed) {
      this.vx = (this.vx / speed) * maxSpeed;
      this.vy = (this.vy / speed) * maxSpeed;
    }
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.x = Math.max(this.radius + 6, Math.min(arena.w - this.radius - 6, this.x));
    this.y = Math.max(this.radius + 56, Math.min(arena.h - this.radius - 6, this.y));
    this.thrust = Math.min(1, speed / maxSpeed);
    this.angle = Math.atan2(input.mouse.y - this.y, input.mouse.x - this.x);
    if (this.fireTimer > 0) this.fireTimer -= dt;
    if (this.invuln > 0) this.invuln -= dt;
    void powerups;
  }

  fire(powerups) {
    const interval = powerups.has('rapid') ? 0.075 : 0.125;
    this.fireTimer = interval;
    const shots = powerups.has('triple') ? [-0.16, 0, 0.16] : [0];
    const speed = 620;
    return shots.map((off) => ({
      x: this.x + Math.cos(this.angle + off) * 20,
      y: this.y + Math.sin(this.angle + off) * 20,
      vx: Math.cos(this.angle + off) * speed,
      vy: Math.sin(this.angle + off) * speed,
      r: 4,
      color: powerups.has('triple') ? '#7df9ff' : '#ffe66d',
    }));
  }

  draw(ctx, powerups) {
    ctx.save();
    ctx.translate(this.x, this.y);
    if (this.invuln > 0 && Math.floor(this.invuln * 12) % 2 === 0) ctx.globalAlpha = 0.35;
    // Engine flame, stronger with thrust.
    if (this.thrust > 0.08) {
      const len = 10 + this.thrust * 16 + Math.random() * 4;
      ctx.fillStyle = '#ff9f1c';
      ctx.beginPath();
      ctx.moveTo(Math.cos(this.angle + Math.PI) * 12, Math.sin(this.angle + Math.PI) * 12);
      ctx.lineTo(Math.cos(this.angle + Math.PI) * (12 + len), Math.sin(this.angle + Math.PI) * (12 + len));
      ctx.lineTo(Math.cos(this.angle + Math.PI) * 12 + Math.cos(this.angle + Math.PI / 2) * 4, Math.sin(this.angle + Math.PI) * 12 + Math.sin(this.angle + Math.PI / 2) * 4);
      ctx.closePath();
      ctx.fill();
    }
    ctx.rotate(this.angle);
    // Skiff hull: a swept dart in lumen blue with a bright core.
    ctx.fillStyle = '#2ec4ff';
    ctx.beginPath();
    ctx.moveTo(20, 0);
    ctx.lineTo(-12, -11);
    ctx.lineTo(-6, 0);
    ctx.lineTo(-12, 11);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#eafcff';
    ctx.beginPath();
    ctx.arc(4, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Shield ring while the shield relic holds.
    if (powerups.has('shield')) {
      ctx.save();
      ctx.strokeStyle = 'rgba(125,249,255,0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius + 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    // Aim reticle at the mouse.
    ctx.save();
    ctx.strokeStyle = 'rgba(255,230,109,0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(this._aimX ?? this.x, this._aimY ?? this.y, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}
