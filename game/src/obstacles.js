// Turkey Trot — the things that can end the run. Five kinds, each with its own
// dodge: jump the fence, the hay bale, the pumpkin and the oven; duck the
// swinging knife, jump the one sliding along the ground. Every hitbox is
// smaller than its drawing, and a clean pass close by is a near miss (+5).

const Obstacles = {
  list: [],

  // What can appear in each stage: the kitchen yard is where the oven and the
  // knife live.
  table: [
    ['fence', 'pumpkin', 'haybale'],
    ['fence', 'pumpkin', 'haybale', 'knifeGround', 'oven'],
    ['fence', 'haybale', 'oven', 'knifeSwing', 'knifeGround', 'pumpkin'],
  ],

  reset() {
    this.list.length = 0;
  },

  spawn(stageIdx, speed, forcedKind) {
    const kinds = this.table[Math.min(stageIdx, this.table.length - 1)];
    const kind = forcedKind || pick(kinds);
    const x = CONFIG.width + 90;
    const base = { kind, x, passed: false, nearMissed: false, t: 0 };
    if (kind === 'fence') Object.assign(base, { w: 26, h: 62 });
    if (kind === 'pumpkin') Object.assign(base, { w: 52, h: 44 });
    if (kind === 'haybale') Object.assign(base, { w: 74, h: 78 });
    if (kind === 'oven') Object.assign(base, { w: 80, h: 88 });
    if (kind === 'knifeGround') Object.assign(base, { w: 64, h: 26 });
    if (kind === 'knifeSwing') Object.assign(base, { w: 30, h: 150, swing: rand(0, Math.PI * 2) });
    this.list.push(base);
    return base;
  },

  update(dt, speed) {
    for (const o of this.list) {
      o.x -= speed * dt;
      o.t += dt;
      if (o.kind === 'knifeSwing') o.swing += dt * 2.4;
      if (o.kind === 'knifeGround') o.x -= 60 * dt; // it slides at you
    }
    this.list = this.list.filter((o) => o.x + o.w > -140);
  },

  // The hitbox, shrunk from the drawing so a graze is a graze.
  box(o) {
    const g = CONFIG.groundY;
    if (o.kind === 'knifeSwing') {
      // The blade hangs from a rope: it only threatens the top half, so a
      // duck slips under it. Its swing moves the blade side to side.
      const angle = Math.sin(o.swing) * 0.5;
      const bladeX = o.x + 15 + Math.sin(angle) * 105;
      const bladeY = CONFIG.groundY - 195 + Math.cos(angle) * 105;
      return { x: bladeX - 13, y: bladeY - 32, w: 26, h: 64 };
    }
    if (o.kind === 'knifeGround') return { x: o.x + 8, y: g - 20, w: o.w - 16, h: 20 };
    if (o.kind === 'oven') return { x: o.x + 14, y: g - o.h + 16, w: o.w - 32, h: o.h - 16 };
    return { x: o.x + 5, y: g - o.h + 6, w: o.w - 10, h: o.h - 6 };
  },

  draw(ctx, time) {
    const g = CONFIG.groundY;
    for (const o of this.list) {
      if (o.kind === 'fence') this.drawFence(ctx, o, g);
      if (o.kind === 'pumpkin') this.drawPumpkin(ctx, o, g);
      if (o.kind === 'haybale') this.drawHaybale(ctx, o, g);
      if (o.kind === 'oven') this.drawOven(ctx, o, g, time);
      if (o.kind === 'knifeGround') this.drawKnifeGround(ctx, o, g);
      if (o.kind === 'knifeSwing') this.drawKnifeSwing(ctx, o, g);
    }
  },

  drawFence(ctx, o, g) {
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(o.x, g - o.h, 8, o.h);
    ctx.fillRect(o.x + o.w - 8, g - o.h, 8, o.h);
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(o.x - 4, g - o.h + 8, o.w + 8, 9);
    ctx.fillRect(o.x - 4, g - o.h + 30, o.w + 8, 9);
    ctx.fillStyle = '#a5713d';
    ctx.beginPath();
    ctx.moveTo(o.x - 4, g - o.h + 8);
    ctx.lineTo(o.x + 4, g - o.h - 4);
    ctx.lineTo(o.x + 12, g - o.h + 8);
    ctx.closePath();
    ctx.fill();
  },

  drawPumpkin(ctx, o, g) {
    ctx.fillStyle = '#d97b2b';
    ctx.beginPath();
    ctx.ellipse(o.x + o.w / 2, g - o.h / 2, o.w / 2, o.h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c65a35';
    ctx.beginPath();
    ctx.ellipse(o.x + o.w / 2 - 12, g - o.h / 2, 8, o.h / 2 - 4, 0, 0, Math.PI * 2);
    ctx.ellipse(o.x + o.w / 2 + 12, g - o.h / 2, 8, o.h / 2 - 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5d7a24';
    ctx.fillRect(o.x + o.w / 2 - 3, g - o.h - 6, 6, 10);
    // A jack-o'-lantern grin: this pumpkin is on the farmer's side.
    ctx.fillStyle = '#3d2408';
    ctx.beginPath();
    ctx.moveTo(o.x + 12, g - 30);
    ctx.lineTo(o.x + 20, g - 22);
    ctx.lineTo(o.x + 28, g - 30);
    ctx.closePath();
    ctx.moveTo(o.x + 26, g - 30);
    ctx.lineTo(o.x + 34, g - 22);
    ctx.lineTo(o.x + 42, g - 30);
    ctx.closePath();
    ctx.fill();
  },

  drawHaybale(ctx, o, g) {
    ctx.fillStyle = '#c9a13b';
    ctx.beginPath();
    ctx.arc(o.x + o.w / 2, g - o.h / 2, o.h / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a8822a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(o.x + o.w / 2, g - o.h / 2, o.h / 2 - 8, 0, Math.PI * 2);
    ctx.arc(o.x + o.w / 2, g - o.h / 2, o.h / 2 - 18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#e8c85a';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      const a = i * 1.25;
      ctx.beginPath();
      ctx.moveTo(o.x + o.w / 2 + Math.cos(a) * 18, g - o.h / 2 + Math.sin(a) * 18);
      ctx.lineTo(o.x + o.w / 2 + Math.cos(a) * 34, g - o.h / 2 + Math.sin(a) * 34);
      ctx.stroke();
    }
  },

  drawOven(ctx, o, g, time) {
    // A wood-fired oven, glowing hot: the run's tallest jump.
    const flicker = 0.75 + Math.sin(time * 9 + o.x) * 0.12 + Math.sin(time * 23) * 0.08;
    ctx.fillStyle = '#4a4a52';
    ctx.fillRect(o.x, g - o.h, o.w, o.h);
    ctx.fillStyle = '#33333a';
    ctx.fillRect(o.x, g - o.h, o.w, 12);
    ctx.fillStyle = '#2b2b31';
    ctx.fillRect(o.x + 12, g - 62, o.w - 24, 62);
    // The glowing mouth.
    const glow = ctx.createRadialGradient(o.x + o.w / 2, g - 30, 4, o.x + o.w / 2, g - 30, 46);
    glow.addColorStop(0, `rgba(255, 214, 90, ${flicker})`);
    glow.addColorStop(0.5, `rgba(255, 120, 30, ${flicker * 0.8})`);
    glow.addColorStop(1, 'rgba(255, 80, 20, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(o.x + o.w / 2, g - 30, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c1c20';
    ctx.beginPath();
    ctx.arc(o.x + o.w / 2, g - 30, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(255, 180, 60, ${flicker})`;
    ctx.beginPath();
    ctx.arc(o.x + o.w / 2, g - 30, 13, 0, Math.PI * 2);
    ctx.fill();
    // Chimney with a wisp of smoke.
    ctx.fillStyle = '#33333a';
    ctx.fillRect(o.x + o.w - 30, g - o.h - 22, 18, 24);
    ctx.fillStyle = 'rgba(230, 225, 210, 0.5)';
    ctx.beginPath();
    ctx.arc(o.x + o.w - 21, g - o.h - 34 - Math.sin(time * 2) * 4, 7, 0, Math.PI * 2);
    ctx.fill();
    // "HOT!" warning.
    ctx.fillStyle = '#ffd24a';
    ctx.font = 'bold 15px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('HOT!', o.x + o.w / 2 - 20, g - o.h - 30);
  },

  drawKnifeGround(ctx, o, g) {
    // A carving knife sliding along the ground, blade first.
    ctx.save();
    ctx.translate(o.x + o.w / 2, g - 12);
    ctx.rotate(-0.12);
    ctx.fillStyle = '#5d3a1a';
    ctx.fillRect(-34, -5, 26, 10);
    ctx.fillStyle = '#dfe6ec';
    ctx.beginPath();
    ctx.moveTo(-8, -8);
    ctx.lineTo(30, -3);
    ctx.lineTo(36, 0);
    ctx.lineTo(30, 3);
    ctx.lineTo(-8, 8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#9aa5ad';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.lineTo(30, 0);
    ctx.stroke();
    ctx.restore();
  },

  drawKnifeSwing(ctx, o, g) {
    // A carving knife hanging from a rope, swinging over the path. Duck!
    // The blade hangs low enough to catch a standing turkey, high enough
    // that a duck slips under it.
    const pivotX = o.x + 15;
    const pivotY = g - 195;
    const angle = Math.sin(o.swing) * 0.5;
    const bladeX = pivotX + Math.sin(angle) * 105;
    const bladeY = pivotY + Math.cos(angle) * 105;
    ctx.strokeStyle = '#8a6d3b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(pivotX, pivotY - 12);
    ctx.lineTo(bladeX, bladeY);
    ctx.stroke();
    ctx.save();
    ctx.translate(bladeX, bladeY);
    ctx.rotate(angle + 0.5);
    ctx.fillStyle = '#dfe6ec';
    ctx.beginPath();
    ctx.moveTo(-6, -34);
    ctx.lineTo(8, -34);
    ctx.lineTo(14, 22);
    ctx.lineTo(1, 34);
    ctx.lineTo(-12, 22);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5d3a1a';
    ctx.fillRect(-8, -48, 18, 16);
    ctx.restore();
    // A small "DUCK!" hint above the rope.
    ctx.fillStyle = '#ffd24a';
    ctx.font = 'bold 14px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('DUCK!', pivotX - 22, pivotY - 22);
  },
};
