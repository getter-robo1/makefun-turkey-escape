// Turkey Trot — the farmer. He runs behind the turkey at the left edge, and
// the gap between them is the game's tension: every hit lunges him closer,
// every corn kernel pushes him back a little. Close enough and he shouts.

const Farmer = {
  gap: CONFIG.farmerGapStart, // px behind the turkey's x
  runPhase: 0,
  shoutTimer: 0,
  shout: '',
  shouts: ['Come back here!', 'Thanksgiving is coming!', 'My dinner!', 'Get back here, bird!', 'You are the main course!'],

  reset() {
    this.gap = CONFIG.farmerGapStart;
    this.shoutTimer = 0;
    this.shout = '';
  },

  x() {
    return Turkey.x - this.gap - 46;
  },

  update(dt, speed) {
    this.runPhase += dt * (speed / 34);
    this.shoutTimer -= dt;
    if (this.shoutTimer <= 0) {
      this.shoutTimer = rand(3.5, 6);
      this.shout = this.gap < 110 ? pick(this.shouts) : '';
    }
  },

  draw(ctx, time) {
    const x = this.x();
    const y = CONFIG.groundY;
    if (x < -90) return; // fully off screen: still chasing, just unseen
    const legSwing = Math.sin(this.runPhase) * 16;

    ctx.save();
    ctx.translate(x, y);

    // Legs, pumping.
    ctx.strokeStyle = '#2e4a7a';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, -52);
    ctx.lineTo(-4 + legSwing, 0);
    ctx.moveTo(6, -52);
    ctx.lineTo(6 - legSwing, 0);
    ctx.stroke();

    // Overalls over a red plaid shirt.
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(-20, -108, 44, 58);
    ctx.fillStyle = '#2e4a7a';
    ctx.fillRect(-20, -78, 44, 30);
    ctx.fillStyle = '#f7d774';
    ctx.fillRect(-2, -78, 6, 30);
    ctx.fillStyle = '#2e4a7a';
    ctx.fillRect(-20, -108, 8, 32);
    ctx.fillRect(14, -108, 8, 32);

    // Arms, one waving a pitchfork.
    ctx.strokeStyle = '#c0392b';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-18, -100);
    ctx.lineTo(-30 + Math.sin(this.runPhase) * 6, -76);
    ctx.moveTo(20, -100);
    ctx.lineTo(30 - Math.sin(this.runPhase) * 6, -128);
    ctx.stroke();
    // Pitchfork.
    ctx.strokeStyle = '#8a6d3b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(32, -70);
    ctx.lineTo(44, -150);
    ctx.stroke();
    ctx.strokeStyle = '#cfd6dd';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(44, -150);
    ctx.lineTo(38, -168);
    ctx.moveTo(44, -150);
    ctx.lineTo(46, -169);
    ctx.moveTo(44, -150);
    ctx.lineTo(53, -166);
    ctx.stroke();

    // Head: beard, moustache, angry brows, straw hat.
    ctx.fillStyle = '#f0c08a';
    ctx.beginPath();
    ctx.arc(2, -122, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8e0cc';
    ctx.beginPath();
    ctx.ellipse(2, -110, 13, 9, 0, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(-3, -126, 2.4, 0, Math.PI * 2);
    ctx.arc(8, -126, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-7, -133);
    ctx.lineTo(1, -130);
    ctx.moveTo(4, -130);
    ctx.lineTo(12, -133);
    ctx.stroke();
    // Straw hat.
    ctx.fillStyle = '#e8c85a';
    ctx.beginPath();
    ctx.ellipse(2, -134, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(2, -138, 15, 10, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#a34a1d';
    ctx.fillRect(-13, -140, 30, 5);

    // A shout bubble when he is close.
    if (this.shout && this.gap < 170) {
      ctx.font = 'bold 17px "Trebuchet MS", Verdana, sans-serif';
      const w = ctx.measureText(this.shout).width + 22;
      const bx = 18;
      const by = -196;
      ctx.fillStyle = 'rgba(255, 252, 240, 0.96)';
      ctx.strokeStyle = '#5d3a1a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx, by, w, 32, 9);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bx + 12, by + 32);
      ctx.lineTo(bx + 4, by + 44);
      ctx.lineTo(bx + 24, by + 32);
      ctx.closePath();
      ctx.fillStyle = 'rgba(255, 252, 240, 0.96)';
      ctx.fill();
      ctx.fillStyle = '#3d2408';
      ctx.fillText(this.shout, bx + 11, by + 22);
    }

    // A red "!" when he is about to grab you.
    if (this.gap < 95) {
      ctx.fillStyle = '#d9382b';
      ctx.font = 'bold 34px "Trebuchet MS", Verdana, sans-serif';
      ctx.fillText('!', 34, -160 + Math.sin(time * 6) * 4);
    }

    ctx.restore();
  },
};
