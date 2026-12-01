// The 8 relics (power-ups): drops, timers and their effects.
// SPDX-License-Identifier: MIT

export const RELICS = {
  rapid: { name: 'RAPID FIRE', color: '#ffe66d', secs: 8, glyph: 'R' },
  triple: { name: 'TRIPLE SHOT', color: '#7df9ff', secs: 10, glyph: 'T' },
  shield: { name: 'AEGIS SHIELD', color: '#8affc1', secs: 12, glyph: 'S' },
  bomb: { name: 'NOVA BOMB', color: '#ff9f1c', secs: 0, glyph: 'B' },
  magnet: { name: 'ORB MAGNET', color: '#ff70a6', secs: 10, glyph: 'M' },
  slow: { name: 'SLOW FIELD', color: '#b8b8ff', secs: 8, glyph: 'Z' },
  life: { name: 'EXTRA LIFE', color: '#ff5d73', secs: 0, glyph: '+' },
  score2: { name: 'SCORE x2', color: '#ffd60a', secs: 10, glyph: 'x' },
};

export const RELIC_KEYS = Object.keys(RELICS);

export class RelicSet {
  constructor() {
    this.timers = new Map();
  }

  has(kind) {
    return this.timers.has(kind);
  }

  grant(kind) {
    const secs = RELICS[kind].secs;
    if (secs > 0) this.timers.set(kind, secs);
  }

  update(dt) {
    for (const [kind, left] of this.timers) {
      const next = left - dt;
      if (next <= 0) this.timers.delete(kind);
      else this.timers.set(kind, next);
    }
  }

  list() {
    return [...this.timers.entries()].map(([kind, secs]) => ({ kind, ...RELICS[kind], secs }));
  }

  clear() {
    this.timers.clear();
  }
}

// A floating relic pickup drifting down the arena.
export class RelicDrop {
  constructor(kind, x, y) {
    this.kind = kind;
    this.x = x;
    this.y = y;
    this.vy = 55;
    this.r = 15;
    this.t = 0;
    this.life = 11;
  }

  update(dt) {
    this.t += dt;
    this.y += this.vy * dt;
    this.life -= dt;
  }

  get dead() {
    return this.life <= 0;
  }

  draw(ctx) {
    const def = RELICS[this.kind];
    const bob = Math.sin(this.t * 4) * 3;
    ctx.save();
    ctx.translate(this.x, this.y + bob);
    if (this.life < 3 && Math.floor(this.life * 6) % 2 === 0) ctx.globalAlpha = 0.4;
    ctx.fillStyle = 'rgba(5,6,15,0.85)';
    ctx.strokeStyle = def.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, this.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = def.color;
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(def.glyph, 0, 1);
    ctx.restore();
  }
}
