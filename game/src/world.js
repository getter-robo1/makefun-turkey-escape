// Turkey Trot — the autumn farm the turkey runs through. Everything is drawn
// in code: a dusk sky, a low sun, parallax hills, a barn, cornstalks in the
// cornfield stage, chimney smoke by the kitchen, a fence, and falling leaves.
// The world scrolls left as the turkey runs; nothing here is loaded from a file.

const World = {
  leaves: [],
  clouds: [],
  trees: [],
  seed: 0,

  init() {
    const rng = makeRng(20261127);
    this.clouds = [];
    for (let i = 0; i < 6; i++) {
      this.clouds.push({ x: rng() * 1600, y: 50 + rng() * 130, w: 120 + rng() * 160, s: 0.12 + rng() * 0.15 });
    }
    this.trees = [];
    for (let i = 0; i < 10; i++) {
      this.trees.push({ x: rng() * 1600, h: 70 + rng() * 70, w: 46 + rng() * 30 });
    }
    this.leaves = [];
    for (let i = 0; i < 26; i++) {
      this.leaves.push(this.newLeaf(true));
    }
  },

  newLeaf(anywhere) {
    return {
      x: anywhere ? Math.random() * CONFIG.width : CONFIG.width + rand(0, 200),
      y: anywhere ? Math.random() * 420 : rand(-30, 60),
      size: rand(6, 13),
      vy: rand(28, 70),
      vx: rand(-26, -8),
      rot: rand(0, Math.PI * 2),
      vr: rand(-1.6, 1.6),
      color: pick(['#d97b2b', '#e8a13c', '#c65a35', '#b3541e', '#e0b13e']),
    };
  },

  update(dt) {
    for (let i = 0; i < this.leaves.length; i++) {
      const l = this.leaves[i];
      l.x += l.vx * dt;
      l.y += l.vy * dt;
      l.rot += l.vr * dt;
      if (l.y > CONFIG.groundY + 10 || l.x < -20) this.leaves[i] = this.newLeaf(false);
    }
  },

  stageAt(distance) {
    let idx = 0;
    CONFIG.stages.forEach((s, i) => {
      if (distance >= s.from) idx = i;
    });
    return idx;
  },

  draw(ctx, time, distance, scrollX) {
    const stage = CONFIG.stages[this.stageAt(distance)];
    const W = CONFIG.width;
    const H = CONFIG.height;
    const g = CONFIG.groundY;

    // Sky.
    const sky = ctx.createLinearGradient(0, 0, 0, g);
    sky.addColorStop(0, stage.skyTop);
    sky.addColorStop(1, stage.skyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, g);

    // Low sun with a soft glow.
    const sunX = 1020;
    const sunY = 130;
    const glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 130);
    glow.addColorStop(0, stage.sun);
    glow.addColorStop(1, 'rgba(255, 220, 140, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sunX - 140, sunY - 140, 280, 280);
    ctx.fillStyle = stage.sun;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 46, 0, Math.PI * 2);
    ctx.fill();

    // Clouds, slow parallax.
    ctx.fillStyle = 'rgba(255, 244, 214, 0.85)';
    for (const c of this.clouds) {
      const x = (((c.x - scrollX * c.s) % 1700) + 1700) % 1700 - 200;
      ctx.beginPath();
      ctx.ellipse(x, c.y, c.w / 2, 20, 0, 0, Math.PI * 2);
      ctx.ellipse(x + c.w * 0.28, c.y + 8, c.w / 3, 16, 0, 0, Math.PI * 2);
      ctx.ellipse(x - c.w * 0.28, c.y + 9, c.w / 3, 15, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Two hill layers.
    this.hills(ctx, scrollX * 0.25, g, stage.hills[0], 90, 260);
    this.hills(ctx, scrollX * 0.45, g, stage.hills[1], 60, 190);

    // Barn silhouette, drifting past slowly.
    const barnX = (((-scrollX * 0.55) % 2400) + 2400) % 2400 - 300;
    ctx.fillStyle = '#7c2f22';
    ctx.fillRect(barnX, g - 150, 190, 150);
    ctx.beginPath();
    ctx.moveTo(barnX - 12, g - 148);
    ctx.lineTo(barnX + 95, g - 215);
    ctx.lineTo(barnX + 202, g - 148);
    ctx.closePath();
    ctx.fillStyle = '#5d2118';
    ctx.fill();
    ctx.fillStyle = '#f7d774';
    ctx.fillRect(barnX + 76, g - 96, 38, 96);
    ctx.fillStyle = '#3d150e';
    ctx.fillRect(barnX + 76, g - 96, 38, 6);
    ctx.fillRect(barnX + 93, g - 96, 4, 96);

    // Cornstalks behind the fence in the cornfield stage.
    if (this.stageAt(distance) >= 1) {
      ctx.strokeStyle = '#7d8f2e';
      ctx.lineWidth = 4;
      for (let i = 0; i < 9; i++) {
        const x = (((i * 173 - scrollX * 0.7) % 1500) + 1500) % 1500 - 120;
        const h = 120 + (i % 3) * 22;
        ctx.beginPath();
        ctx.moveTo(x, g);
        ctx.lineTo(x + 8, g - h);
        ctx.moveTo(x, g - h * 0.5);
        ctx.lineTo(x - 22, g - h * 0.62);
        ctx.moveTo(x + 4, g - h * 0.66);
        ctx.lineTo(x + 26, g - h * 0.8);
        ctx.stroke();
      }
    }

    // The kitchen house and its chimney smoke in the kitchen stage.
    if (this.stageAt(distance) >= 2) {
      ctx.fillStyle = '#6e2a1c';
      ctx.fillRect(1140, g - 140, 140, 140);
      ctx.beginPath();
      ctx.moveTo(1128, g - 138);
      ctx.lineTo(1210, g - 196);
      ctx.lineTo(1292, g - 138);
      ctx.closePath();
      ctx.fillStyle = '#4a1a12';
      ctx.fill();
      ctx.fillStyle = '#f7d774';
      ctx.fillRect(1196, g - 84, 30, 84);
      ctx.fillStyle = '#3d150e';
      ctx.fillRect(1196, g - 84, 30, 6);
      ctx.fillStyle = '#5d2118';
      ctx.fillRect(1176, g - 200, 36, 62);
      ctx.fillStyle = 'rgba(240, 235, 220, 0.55)';
      for (let i = 0; i < 4; i++) {
        const p = ((time * 0.25 + i * 0.25) % 1);
        ctx.beginPath();
        ctx.arc(1194 + i * 8 + Math.sin(time + i * 2) * 8, g - 210 - p * 150, 12 + p * 22, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Trees, mid parallax.
    for (const t of this.trees) {
      const x = (((t.x - scrollX * 0.6) % 1600) + 1600) % 1600 - 160;
      ctx.fillStyle = '#6e3d16';
      ctx.fillRect(x + t.w / 2 - 5, g - t.h * 0.45, 10, t.h * 0.45);
      ctx.fillStyle = '#a34a1d';
      ctx.beginPath();
      ctx.arc(x + t.w / 2, g - t.h * 0.55, t.w * 0.62, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c96a24';
      ctx.beginPath();
      ctx.arc(x + t.w * 0.2, g - t.h * 0.7, t.w * 0.4, 0, Math.PI * 2);
      ctx.arc(x + t.w * 0.85, g - t.h * 0.68, t.w * 0.36, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ground.
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, g, W, H - g);
    ctx.fillStyle = stage.grass;
    ctx.fillRect(0, g, W, 14);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    for (let i = 0; i < 24; i++) {
      const x = (((i * 97 - scrollX) % 1400) + 1400) % 1400 - 60;
      ctx.beginPath();
      ctx.ellipse(x, g + 34 + (i % 4) * 16, 14, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Grass tufts scrolling with the ground.
    ctx.strokeStyle = stage.grass;
    ctx.lineWidth = 2;
    for (let i = 0; i < 18; i++) {
      const x = (((i * 83 - scrollX) % 1400) + 1400) % 1400 - 60;
      ctx.beginPath();
      ctx.moveTo(x, g + 2);
      ctx.lineTo(x - 4, g - 10);
      ctx.moveTo(x + 4, g + 2);
      ctx.lineTo(x + 8, g - 9);
      ctx.stroke();
    }

    // Fence posts scrolling with the ground.
    ctx.fillStyle = '#5d3a1a';
    for (let i = 0; i < 12; i++) {
      const x = (((i * 130 - scrollX) % 1560) + 1560) % 1560 - 140;
      ctx.fillRect(x, g - 56, 10, 56);
    }
    ctx.fillRect(0, g - 50, W, 6);
    ctx.fillRect(0, g - 30, W, 6);

    // Falling leaves, in front of the world.
    for (const l of this.leaves) {
      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.rotate(l.rot);
      ctx.fillStyle = l.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, l.size, l.size * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  },

  hills(ctx, offset, groundY, color, height, wavelength) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    for (let x = 0; x <= CONFIG.width; x += 16) {
      const y = groundY - height * 0.5 - Math.sin((x + offset) / wavelength * Math.PI * 2) * height * 0.5 - height * 0.5;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(CONFIG.width, groundY);
    ctx.closePath();
    ctx.fill();
  },
};
