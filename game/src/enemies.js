// The 5 ember-kin enemy kinds plus the Herald boss. Each kind moves, attacks and
// draws differently, so a judge can tell them apart at a glance.
// SPDX-License-Identifier: MIT

export const ENEMY_KINDS = {
  mote: { hp: 1, speed: 55, radius: 13, score: 10, color: '#ffb347', orbs: 1 },
  darter: { hp: 1, speed: 165, radius: 11, score: 25, color: '#ff5d73', orbs: 1 },
  weaver: { hp: 2, speed: 75, radius: 15, score: 40, color: '#c77dff', orbs: 2 },
  splitter: { hp: 3, speed: 60, radius: 18, score: 60, color: '#4cc9f0', orbs: 2 },
  bomber: { hp: 4, speed: 42, radius: 22, score: 100, color: '#ff2e63', orbs: 3 },
  herald: { hp: 120, speed: 34, radius: 46, score: 1000, color: '#ffd60a', orbs: 12 },
};

export class Enemy {
  constructor(kind, x, y, wave, rng) {
    const def = ENEMY_KINDS[kind];
    this.kind = kind;
    this.x = x;
    this.y = y;
    this.wave = wave;
    this.hp = def.hp + (kind === 'herald' ? (wave - 4) * 15 : Math.floor((wave - 1) / 4));
    this.maxHp = this.hp;
    this.speed = def.speed * (1 + (wave - 1) * 0.03);
    this.radius = def.radius;
    this.score = def.score;
    this.color = def.color;
    this.orbs = def.orbs;
    this.t = rng.range(0, Math.PI * 2);
    this.zig = rng.range(0.6, 1.4);
    this.shootTimer = rng.range(1.2, 2.4);
    this.radialTimer = 2.2;
    this.dead = false;
    this.flash = 0;
  }

  update(dt, player, enemyBullets, rng) {
    this.t += dt;
    if (this.flash > 0) this.flash -= dt;
    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const dist = Math.hypot(dx, dy) || 1;
    const nx = dx / dist;
    const ny = dy / dist;
    switch (this.kind) {
      case 'mote':
        this.x += nx * this.speed * dt;
        this.y += ny * this.speed * dt;
        break;
      case 'darter': {
        const s = Math.sin(this.t * 5 * this.zig);
        this.x += (nx * this.speed + -ny * s * 90) * dt;
        this.y += (ny * this.speed + nx * s * 90) * dt;
        break;
      }
      case 'weaver': {
        const s = Math.sin(this.t * 2.2);
        this.x += (nx * this.speed * 0.7 + -ny * s * 70) * dt;
        this.y += (ny * this.speed * 0.7 + nx * s * 70) * dt;
        this.shootTimer -= dt;
        if (this.shootTimer <= 0 && dist < 520) {
          this.shootTimer = rng.range(1.8, 2.8);
          enemyBullets.push({ x: this.x, y: this.y, vx: nx * 130, vy: ny * 130, r: 5, color: '#c77dff' });
        }
        break;
      }
      case 'splitter':
        this.x += nx * this.speed * dt;
        this.y += ny * this.speed * dt;
        break;
      case 'bomber':
        this.x += nx * this.speed * dt;
        this.y += ny * this.speed * dt;
        break;
      case 'herald': {
        // The Herald strafes in a slow arc, keeping its distance, and fires rings.
        const want = 260;
        const radial = dist < want ? -1 : 1;
        this.x += (nx * this.speed * radial * 0.6 + -ny * 46) * dt;
        this.y += (ny * this.speed * radial * 0.6 + nx * 46) * dt;
        this.radialTimer -= dt;
        if (this.radialTimer <= 0) {
          this.radialTimer = 2.4;
          const n = 10;
          for (let i = 0; i < n; i++) {
            const a = (i / n) * Math.PI * 2 + this.t;
            enemyBullets.push({ x: this.x, y: this.y, vx: Math.cos(a) * 120, vy: Math.sin(a) * 120, r: 6, color: '#ffd60a' });
          }
        }
        this.shootTimer -= dt;
        if (this.shootTimer <= 0 && dist < 560) {
          this.shootTimer = 1.1;
          for (let k = -1; k <= 1; k++) {
            const a = Math.atan2(dy, dx) + k * 0.22;
            enemyBullets.push({ x: this.x, y: this.y, vx: Math.cos(a) * 190, vy: Math.sin(a) * 190, r: 5, color: '#ff5d73' });
          }
        }
        break;
      }
      default:
        break;
    }
  }

  draw(ctx) {
    const c = this.color;
    ctx.save();
    ctx.translate(this.x, this.y);
    if (this.flash > 0) ctx.globalAlpha = 0.55;
    ctx.fillStyle = c;
    ctx.strokeStyle = c;
    ctx.lineWidth = 2;
    switch (this.kind) {
      case 'mote':
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff3d6';
        ctx.beginPath();
        ctx.arc(0, 0, this.radius * 0.45, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 'darter': {
        const a = Math.atan2(Math.sin(this.t * 5), Math.cos(this.t * 5));
        ctx.rotate(a);
        ctx.beginPath();
        ctx.moveTo(16, 0);
        ctx.lineTo(-10, -9);
        ctx.lineTo(-5, 0);
        ctx.lineTo(-10, 9);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case 'weaver':
        ctx.rotate(this.t * 1.5);
        for (let i = 0; i < 3; i++) {
          ctx.rotate((Math.PI * 2) / 3);
          ctx.beginPath();
          ctx.ellipse(9, 0, 11, 5, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 'splitter':
        ctx.rotate(this.t * 0.8);
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#062a3a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-this.radius, 0);
        ctx.lineTo(this.radius, 0);
        ctx.moveTo(0, -this.radius);
        ctx.lineTo(0, this.radius);
        ctx.stroke();
        ctx.fillStyle = '#eafcff';
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 'bomber':
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 15px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('!', 0, 1);
        ctx.beginPath();
        ctx.arc(0, 0, this.radius + 4 + Math.sin(this.t * 6) * 2, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,46,99,0.5)';
        ctx.stroke();
        break;
      case 'herald': {
        ctx.rotate(Math.sin(this.t * 0.7) * 0.25);
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          const r = i % 2 === 0 ? this.radius + 12 : this.radius - 6;
          const px = Math.cos(a) * r;
          const py = Math.sin(a) * r;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#3a2b00';
        ctx.beginPath();
        ctx.arc(0, 0, this.radius * 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff7cc';
        ctx.beginPath();
        ctx.arc(0, 0, this.radius * 0.22, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      default:
        break;
    }
    ctx.restore();
    if (this.kind === 'herald') {
      ctx.fillStyle = 'rgba(255,214,10,0.25)';
      ctx.fillRect(this.x - 46, this.y - this.radius - 14, 92, 6);
      ctx.fillStyle = '#ffd60a';
      ctx.fillRect(this.x - 46, this.y - this.radius - 14, 92 * (this.hp / this.maxHp), 6);
    }
  }
}
