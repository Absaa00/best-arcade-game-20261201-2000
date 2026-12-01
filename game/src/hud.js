// HUD and screens: title, pause, game over, victory — all drawn on the canvas so
// every screenshot shows the score, lives and wave number in one frame.
// SPDX-License-Identifier: MIT

export class Hud {
  static drawTopBar(ctx, game) {
    const w = game.arena.w;
    ctx.save();
    // Top bar backdrop.
    ctx.fillStyle = 'rgba(5,8,20,0.72)';
    ctx.fillRect(0, 0, w, 52);
    ctx.strokeStyle = 'rgba(120,180,255,0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 52.5);
    ctx.lineTo(w, 52.5);
    ctx.stroke();

    // Wave, left.
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#9fd8ff';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(`WAVE ${game.wave}/${game.totalWaves}`, 16, 20);
    ctx.fillStyle = '#5f7fa8';
    ctx.font = '13px sans-serif';
    ctx.fillText(game.waveState === 'boss' ? 'HERALD APPROACHES' : `${game.enemiesLeft} HOSTILES LEFT`, 16, 40);

    // Score, centre — the biggest number on screen.
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe66d';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(String(game.score).padStart(6, '0'), w / 2, 22);
    ctx.fillStyle = '#5f7fa8';
    ctx.font = '12px sans-serif';
    ctx.fillText(`BEST ${String(game.best).padStart(6, '0')}`, w / 2, 42);

    // Lives, right, as hearts.
    ctx.textAlign = 'right';
    ctx.font = 'bold 20px sans-serif';
    let hearts = '';
    for (let i = 0; i < game.lives; i++) hearts += '♥';
    ctx.fillStyle = '#ff5d73';
    ctx.fillText(hearts || '—', w - 16, 21);
    ctx.fillStyle = '#9fd8ff';
    ctx.font = '13px sans-serif';
    ctx.fillText(`CREDITS ${game.lives}`, w - 16, 41);

    // Combo, under the score.
    if (game.combo >= 4) {
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ff9f1c';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText(`COMBO x${game.multiplier}  (${game.combo} CHAIN)`, w / 2, 66);
    }

    // Boss health bar.
    const boss = game.enemies.find((e) => e.kind === 'herald');
    if (boss) {
      const bw = 420;
      const bx = (w - bw) / 2;
      const by = 58;
      ctx.fillStyle = 'rgba(255,214,10,0.25)';
      ctx.fillRect(bx, by, bw, 8);
      ctx.fillStyle = '#ffd60a';
      ctx.fillRect(bx, by, bw * (boss.hp / boss.maxHp), 8);
      ctx.fillStyle = '#ffd60a';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('EMBER HERALD', w / 2, by + 20);
    }

    // Active relics, bottom-left, with seconds left.
    let ry = game.arena.h - 18;
    ctx.textAlign = 'left';
    for (const relic of game.relics.list()) {
      ctx.fillStyle = relic.color;
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText(`${relic.glyph} ${relic.name} ${Math.ceil(relic.secs)}s`, 14, ry);
      ry -= 20;
    }
    ctx.restore();
  }

  static drawTitle(ctx, game) {
    const { w, h } = game.arena;
    ctx.save();
    ctx.fillStyle = 'rgba(3,5,14,0.55)';
    ctx.fillRect(0, 0, w, h);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe66d';
    ctx.font = 'bold 54px sans-serif';
    ctx.fillText('VOIDLIGHT', w / 2, h / 2 - 132);
    ctx.fillStyle = '#2ec4ff';
    ctx.fillText('HARVEST', w / 2, h / 2 - 76);
    ctx.fillStyle = '#eafcff';
    ctx.font = 'bold 19px sans-serif';
    ctx.fillText('12 WAVES  ·  5 EMBER-KIN  ·  8 RELICS  ·  3 HERALDS', w / 2, h / 2 - 34);
    ctx.fillStyle = '#9fd8ff';
    ctx.font = '15px sans-serif';
    ctx.fillText('Harvest the falling light. Break the ember-kin. Survive all 12 waves.', w / 2, h / 2 + 2);
    ctx.fillStyle = '#5f7fa8';
    ctx.font = '14px sans-serif';
    ctx.fillText('WASD / ARROWS — fly      MOUSE — aim      HOLD CLICK / SPACE — fire', w / 2, h / 2 + 34);
    ctx.fillText('P — pause      M — mute      Touch a relic to claim it', w / 2, h / 2 + 58);
    const pulse = 0.65 + 0.35 * Math.sin(game.time * 3);
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('— PRESS ENTER OR CLICK TO LAUNCH —', w / 2, h / 2 + 108);
    ctx.restore();
    ctx.fillStyle = '#5f7fa8';
    ctx.font = '12px sans-serif';
    ctx.fillText('An original arcade game. No network. No account. Just you and the void.', w / 2, h - 24);
    ctx.restore();
  }

  static drawPaused(ctx, game) {
    const { w, h } = game.arena;
    ctx.save();
    ctx.fillStyle = 'rgba(3,5,14,0.7)';
    ctx.fillRect(0, 0, w, h);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#eafcff';
    ctx.font = 'bold 40px sans-serif';
    ctx.fillText('PAUSED', w / 2, h / 2 - 10);
    ctx.fillStyle = '#9fd8ff';
    ctx.font = '16px sans-serif';
    ctx.fillText('Press P or click to resume', w / 2, h / 2 + 28);
    ctx.restore();
  }

  static drawIntermission(ctx, game) {
    const { w, h } = game.arena;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#8affc1';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText(`WAVE ${game.wave} CLEARED`, w / 2, h / 2 - 40);
    ctx.fillStyle = '#ffe66d';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(`WAVE BONUS +${game.lastWaveBonus}`, w / 2, h / 2 + 2);
    ctx.fillStyle = '#9fd8ff';
    ctx.font = '16px sans-serif';
    ctx.fillText(game.wave + 1 <= game.totalWaves ? `Wave ${game.wave + 1} incoming…` : '', w / 2, h / 2 + 34);
    ctx.restore();
  }

  static drawGameOver(ctx, game) {
    const { w, h } = game.arena;
    ctx.save();
    ctx.fillStyle = 'rgba(20,3,8,0.86)';
    ctx.fillRect(0, 0, w, h);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff5d73';
    ctx.font = 'bold 46px sans-serif';
    ctx.fillText('SIGNAL LOST', w / 2, h / 2 - 118);
    ctx.fillStyle = '#9fd8ff';
    ctx.font = '16px sans-serif';
    ctx.fillText('The void keeps the light this time.', w / 2, h / 2 - 82);
    ctx.fillStyle = '#5f7fa8';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('FINAL SCORE', w / 2, h / 2 - 44);
    ctx.fillStyle = '#ffe66d';
    ctx.font = 'bold 52px sans-serif';
    ctx.fillText(String(game.score).padStart(6, '0'), w / 2, h / 2 + 8);
    ctx.fillStyle = '#eafcff';
    ctx.font = '16px sans-serif';
    ctx.fillText(
      `Waves cleared ${game.wavesCleared} / ${game.totalWaves}    Kills ${game.kills}    Accuracy ${game.accuracy}%`,
      w / 2,
      h / 2 + 52,
    );
    ctx.fillStyle = '#8affc1';
    ctx.font = '15px sans-serif';
    ctx.fillText(`Best score ${String(game.best).padStart(6, '0')}`, w / 2, h / 2 + 82);
    const pulse = 0.65 + 0.35 * Math.sin(game.time * 3);
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('— PRESS ENTER TO FLY AGAIN —', w / 2, h / 2 + 126);
    ctx.restore();
    ctx.restore();
  }

  static drawVictory(ctx, game) {
    const { w, h } = game.arena;
    ctx.save();
    ctx.fillStyle = 'rgba(3,14,8,0.86)';
    ctx.fillRect(0, 0, w, h);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#8affc1';
    ctx.font = 'bold 46px sans-serif';
    ctx.fillText('HARVEST COMPLETE', w / 2, h / 2 - 118);
    ctx.fillStyle = '#eafcff';
    ctx.font = '16px sans-serif';
    ctx.fillText('All 12 waves broken. All 3 Heralds fallen. The void is yours.', w / 2, h / 2 - 82);
    ctx.fillStyle = '#5f7fa8';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('FINAL SCORE', w / 2, h / 2 - 44);
    ctx.fillStyle = '#ffe66d';
    ctx.font = 'bold 52px sans-serif';
    ctx.fillText(String(game.score).padStart(6, '0'), w / 2, h / 2 + 8);
    ctx.fillStyle = '#eafcff';
    ctx.font = '16px sans-serif';
    ctx.fillText(
      `Waves cleared 12 / 12    Kills ${game.kills}    Accuracy ${game.accuracy}%`,
      w / 2,
      h / 2 + 52,
    );
    ctx.fillStyle = '#8affc1';
    ctx.font = '15px sans-serif';
    ctx.fillText(`Best score ${String(game.best).padStart(6, '0')}`, w / 2, h / 2 + 82);
    const pulse = 0.65 + 0.35 * Math.sin(game.time * 3);
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('— PRESS ENTER TO HARVEST AGAIN —', w / 2, h / 2 + 126);
    ctx.restore();
    ctx.restore();
  }
}
