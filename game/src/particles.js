// Particles, floating score text and harvestable light orbs.
// SPDX-License-Identifier: MIT

export class Particles {
  constructor() {
    this.list = [];
    this.texts = [];
    this.orbs = [];
  }

  burst(x, y, color, n, speed) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = speed * (0.3 + Math.random() * 0.7);
      this.list.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.5 + Math.random() * 0.4, max: 0.9, color, r: 1.5 + Math.random() * 2.5 });
    }
  }

  floatText(x, y, text, color) {
    this.texts.push({ x, y, text, color, life: 1.1 });
  }

  dropOrbs(x, y, n, rng) {
    for (let i = 0; i < n; i++) {
      const a = rng.range(0, Math.PI * 2);
      const v = rng.range(30, 110);
      this.orbs.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 5, value: 5, life: 9 });
    }
  }

  update(dt, player, magnetOn) {
    for (const p of this.list) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.96;
      p.vy *= 0.96;
      p.life -= dt;
    }
    this.list = this.list.filter((p) => p.life > 0);
    for (const t of this.texts) {
      t.y -= 34 * dt;
      t.life -= dt;
    }
    this.texts = this.texts.filter((t) => t.life > 0);
    for (const o of this.orbs) {
      if (magnetOn && player) {
        const dx = player.x - o.x;
        const dy = player.y - o.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d < 320) {
          o.vx += (dx / d) * 900 * dt;
          o.vy += (dy / d) * 900 * dt;
        }
      }
      o.x += o.vx * dt;
      o.y += o.vy * dt;
      o.vx *= 0.94;
      o.vy *= 0.94;
      o.life -= dt;
    }
    this.orbs = this.orbs.filter((o) => o.life > 0);
  }

  draw(ctx) {
    for (const o of this.orbs) {
      const pulse = 0.7 + Math.sin(o.life * 6) * 0.3;
      ctx.save();
      ctx.globalAlpha = Math.min(1, o.life);
      ctx.fillStyle = '#ffe66d';
      ctx.beginPath();
      ctx.arc(o.x, o.y, o.r * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fffbe6';
      ctx.beginPath();
      ctx.arc(o.x, o.y, o.r * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    for (const p of this.list) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.save();
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const t of this.texts) {
      ctx.globalAlpha = Math.min(1, t.life);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
    }
    ctx.restore();
  }
}
