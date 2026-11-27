// Turkey Trot — everything drawn on top of the world: the HUD (score, distance
// and progress to the woods, hearts, stage, pause and mute), floating score
// popups, stage banners, the hit flash, and the title, pause and end screens.

const HUD = {
  popups: [],
  banner: null,

  addPopup(x, y, text, color) {
    this.popups.push({ x, y, text, color: color || '#fff3d6', life: 1.1 });
  },

  showBanner(text, sub) {
    this.banner = { text, sub: sub || '', life: 2.4 };
  },

  update(dt) {
    for (const p of this.popups) {
      p.y -= 42 * dt;
      p.life -= dt;
    }
    this.popups = this.popups.filter((p) => p.life > 0);
    if (this.banner) {
      this.banner.life -= dt;
      if (this.banner.life <= 0) this.banner = null;
    }
  },

  drawHeart(ctx, x, y, size, filled) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size / 20, size / 20);
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.bezierCurveTo(-11, -4, -7, -13, 0, -6);
    ctx.bezierCurveTo(7, -13, 11, -4, 0, 6);
    ctx.closePath();
    ctx.fillStyle = filled ? '#e63946' : 'rgba(255,255,255,0.25)';
    ctx.fill();
    ctx.strokeStyle = '#7a1f28';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  },

  drawButton(ctx, x, y, w, h, label, fontSize) {
    ctx.fillStyle = 'rgba(60, 32, 8, 0.82)';
    ctx.strokeStyle = '#f7d774';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = `bold ${fontSize || 22}px "Trebuchet MS", Verdana, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + w / 2, y + h / 2 + 1);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  },

  drawHUD(ctx, game) {
    // Score, top left. A dark outline keeps the text readable over the sky.
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(60, 32, 8, 0.85)';
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 30px "Trebuchet MS", Verdana, sans-serif';
    ctx.strokeText(`SCORE ${Math.floor(game.score)}`, 22, 44);
    ctx.fillText(`SCORE ${Math.floor(game.score)}`, 22, 44);
    ctx.font = 'bold 17px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillStyle = '#ffe9a8';
    ctx.strokeText(`BEST ${game.best}`, 22, 70);
    ctx.fillText(`BEST ${game.best}`, 22, 70);

    // Distance and the road to the woods, top centre.
    const barX = 460;
    const barW = 360;
    const barY = 26;
    ctx.fillStyle = 'rgba(60, 32, 8, 0.6)';
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW, 16, 8);
    ctx.fill();
    ctx.fillStyle = '#7fae4e';
    const progress = Math.min(1, game.distance / CONFIG.goalDistance);
    ctx.beginPath();
    ctx.roundRect(barX, barY, Math.max(16, barW * progress), 16, 8);
    ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 19px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeText(`${Math.floor(game.distance)} m  ·  ${CONFIG.stages[game.stageIdx].name}`, barX + barW / 2, barY + 44);
    ctx.fillText(`${Math.floor(game.distance)} m  ·  ${CONFIG.stages[game.stageIdx].name}`, barX + barW / 2, barY + 44);
    ctx.textAlign = 'left';
    // A little pine marking the woods at the end of the road.
    ctx.fillStyle = '#2e6b34';
    ctx.beginPath();
    ctx.moveTo(barX + barW + 20, barY - 4);
    ctx.lineTo(barX + barW + 11, barY + 16);
    ctx.lineTo(barX + barW + 29, barY + 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5d3a1a';
    ctx.fillRect(barX + barW + 17, barY + 16, 6, 7);

    // Hearts, top right.
    for (let i = 0; i < CONFIG.lives; i++) {
      this.drawHeart(ctx, 1150 + i * 34, 36, 26, i < game.lives);
    }

    // Pause and mute buttons.
    Input.registerButton({ x: 1072, y: 16, w: 40, h: 40, label: 'pause', onClick: () => game.togglePause() });
    Input.registerButton({ x: 1024, y: 16, w: 40, h: 40, label: 'mute', onClick: () => game.toggleMute() });
    this.drawButton(ctx, 1072, 16, 40, 40, 'II', 18);
    this.drawButton(ctx, 1024, 16, 40, 40, AudioSys.muted ? '✕' : '♪', 18);

    // Floating popups.
    ctx.font = 'bold 20px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    for (const p of this.popups) {
      ctx.globalAlpha = Math.min(1, p.life * 2);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';

    // Stage banner.
    if (this.banner) {
      const a = Math.min(1, this.banner.life);
      ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(60, 32, 8, 0.75)';
      ctx.beginPath();
      ctx.roundRect(390, 250, 500, 92, 14);
      ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.font = 'bold 34px "Trebuchet MS", Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(this.banner.text, 640, 292);
      if (this.banner.sub) {
        ctx.font = '19px "Trebuchet MS", Verdana, sans-serif';
        ctx.fillStyle = '#fff3d6';
        ctx.fillText(this.banner.sub, 640, 324);
      }
      ctx.textAlign = 'left';
      ctx.globalAlpha = 1;
    }
  },

  drawFlash(ctx, alpha) {
    if (alpha <= 0) return;
    const grad = ctx.createRadialGradient(640, 360, 200, 640, 360, 760);
    grad.addColorStop(0, 'rgba(214, 40, 40, 0)');
    grad.addColorStop(1, `rgba(214, 40, 40, ${alpha})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  },

  drawTitleScreen(ctx, game) {
    // Soft shade so the text reads over the farm.
    ctx.fillStyle = 'rgba(40, 18, 4, 0.42)';
    ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 84px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('TURKEY TROT', 640, 190);
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 34px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('— Pardon or Platter —', 640, 240);

    ctx.font = '21px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillStyle = '#fff3d6';
    ctx.fillText('Thanksgiving is coming, and the farmer has picked you for dinner.', 640, 300);
    ctx.fillText('Run 1200 m to the woods. Dodge the oven and the carving knife.', 640, 332);

    ctx.font = 'bold 19px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillStyle = '#ffd24a';
    ctx.fillText('SPACE / CLICK — jump      ↓ — duck      P — pause      M — mute', 640, 392);

    if (game.best > 0) {
      ctx.fillStyle = '#ffe9a8';
      ctx.font = 'bold 20px "Trebuchet MS", Verdana, sans-serif';
      ctx.fillText(`Best score: ${game.best}`, 640, 432);
    }

    Input.registerButton({ x: 510, y: 470, w: 260, h: 66, label: 'start', onClick: () => game.start() });
    this.drawButton(ctx, 510, 470, 260, 66, '▶  START', 26);
    ctx.textAlign = 'left';
  },

  drawPauseOverlay(ctx, game) {
    ctx.fillStyle = 'rgba(40, 18, 4, 0.55)';
    ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 56px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('PAUSED', 640, 320);
    ctx.fillStyle = '#fff3d6';
    ctx.font = '21px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('The farmer waits. The turkey catches its breath.', 640, 360);
    Input.registerButton({ x: 510, y: 400, w: 260, h: 60, label: 'resume', onClick: () => game.togglePause() });
    this.drawButton(ctx, 510, 400, 260, 60, 'RESUME', 24);
    ctx.textAlign = 'left';
  },

  drawEndScreen(ctx, game, won) {
    ctx.fillStyle = 'rgba(40, 18, 4, 0.55)';
    ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);

    ctx.fillStyle = 'rgba(60, 32, 8, 0.88)';
    ctx.strokeStyle = '#f7d774';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(340, 150, 600, 380, 18);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    if (won) {
      ctx.fillStyle = '#8fd45f';
      ctx.font = 'bold 64px "Trebuchet MS", Verdana, sans-serif';
      ctx.fillText('PARDONED!', 640, 240);
      ctx.fillStyle = '#fff3d6';
      ctx.font = '22px "Trebuchet MS", Verdana, sans-serif';
      ctx.fillText('You made it to the woods. The farmer can keep his oven.', 640, 286);
    } else {
      ctx.fillStyle = '#ff7a5c';
      ctx.font = 'bold 64px "Trebuchet MS", Verdana, sans-serif';
      ctx.fillText('CAUGHT!', 640, 240);
      ctx.fillStyle = '#fff3d6';
      ctx.font = '22px "Trebuchet MS", Verdana, sans-serif';
      ctx.fillText('The farmer got you. Dinner is served… almost.', 640, 286);
      ctx.fillText('Next time, mind the oven.', 640, 318);
    }

    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 26px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(`Score  ${Math.floor(game.score)}`, 640, 380);
    ctx.font = '21px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillStyle = '#fff3d6';
    ctx.fillText(`Distance  ${Math.floor(game.distance)} m  ·  Best  ${game.best}`, 640, 414);

    Input.registerButton({ x: 490, y: 448, w: 300, h: 60, label: 'again', onClick: () => game.start() });
    this.drawButton(ctx, 490, 448, 300, 60, '↻  PLAY AGAIN', 24);
    ctx.textAlign = 'left';
  },
};
