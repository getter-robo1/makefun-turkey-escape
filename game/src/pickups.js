// Turkey Trot — the things worth stopping for: corn (+10), pumpkin pie (+25)
// and the rare golden feather (+50, and it shoves the farmer back). Pickups
// are laid out in little arcs and lines, sometimes over an obstacle, so the
// greedy line is also the risky one.

const Pickups = {
  list: [],

  reset() {
    this.list.length = 0;
  },

  spawnLine(stageIdx) {
    const roll = Math.random();
    const kind = roll < 0.62 ? 'corn' : roll < 0.88 ? 'pie' : 'feather';
    const n = kind === 'corn' ? randInt(3, 5) : kind === 'pie' ? 2 : 1;
    const x0 = CONFIG.width + 90;
    for (let i = 0; i < n; i++) {
      const arc = kind === 'corn' ? Math.sin((i / Math.max(1, n - 1)) * Math.PI) * 70 : 0;
      this.list.push({
        kind,
        x: x0 + i * 46,
        y: CONFIG.groundY - 56 - arc,
        t: rand(0, Math.PI * 2),
        got: false,
      });
    }
  },

  update(dt, speed) {
    for (const p of this.list) {
      p.x -= speed * dt;
      p.t += dt * 3;
    }
    this.list = this.list.filter((p) => p.x > -60 && !p.got);
  },

  box(p) {
    return { x: p.x - 18, y: p.y - 18, w: 36, h: 36 };
  },

  draw(ctx) {
    for (const p of this.list) {
      const bob = Math.sin(p.t) * 4;
      if (p.kind === 'corn') this.drawCorn(ctx, p.x, p.y + bob, p.t);
      if (p.kind === 'pie') this.drawPie(ctx, p.x, p.y + bob, p.t);
      if (p.kind === 'feather') this.drawFeather(ctx, p.x, p.y + bob, p.t);
    }
  },

  drawCorn(ctx, x, y, t) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(t * 0.5) * 0.15);
    ctx.fillStyle = '#f2c230';
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9a41f';
    for (let r = -1; r <= 1; r++) {
      for (let c = -1; c <= 1; c++) {
        ctx.beginPath();
        ctx.arc(c * 6, r * 8, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = '#5d7a24';
    ctx.beginPath();
    ctx.ellipse(-8, 8, 5, 10, 0.5, 0, Math.PI * 2);
    ctx.ellipse(8, 8, 5, 10, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  },

  drawPie(ctx, x, y, t) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(t * 0.5) * 0.1);
    // A slice of pumpkin pie with a dollop of cream.
    ctx.fillStyle = '#e8862e';
    ctx.beginPath();
    ctx.moveTo(-14, 10);
    ctx.lineTo(14, 10);
    ctx.lineTo(4, -12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c96a24';
    ctx.beginPath();
    ctx.moveTo(-14, 10);
    ctx.lineTo(14, 10);
    ctx.lineTo(14, 15);
    ctx.lineTo(-14, 15);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff8ea';
    ctx.beginPath();
    ctx.arc(0, -10, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  },

  drawFeather(ctx, x, y, t) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(t) * 0.25);
    // A golden feather, glowing: the rarest pickup.
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 34);
    glow.addColorStop(0, 'rgba(255, 214, 90, 0.85)');
    glow.addColorStop(1, 'rgba(255, 214, 90, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2c230';
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 20, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d9a41f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-2, -18);
    ctx.lineTo(4, 20);
    ctx.stroke();
    ctx.restore();
  },
};
