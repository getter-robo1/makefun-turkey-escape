// Turkey Trot — the turkey. Drawn in code: a brown body, a fanned tail of
// autumn feathers, a red wattle, and legs that run, tuck in a jump, or fold
// flat in a duck. Its hitbox is smaller than its drawing, so a graze is a
// graze, not a hit.

const Turkey = {
  x: CONFIG.turkeyX,
  y: CONFIG.groundY, // feet
  vy: 0,
  onGround: true,
  ducking: false,
  hurtTimer: 0,
  runPhase: 0,
  jumpBuffer: 0, // a jump pressed just before landing fires on landing
  width: 66,
  height: 74,

  reset() {
    this.y = CONFIG.groundY;
    this.vy = 0;
    this.onGround = true;
    this.ducking = false;
    this.hurtTimer = 0;
    this.runPhase = 0;
    this.jumpBuffer = 0;
  },

  bodyHeight() {
    return this.ducking ? 46 : this.height;
  },

  box() {
    const h = this.bodyHeight();
    return { x: this.x - 22, y: this.y - h + 4, w: 44, h: h - 4 };
  },

  update(dt, speed) {
    this.runPhase += dt * (this.onGround ? speed / 34 : 6);
    if (this.hurtTimer > 0) this.hurtTimer -= dt;

    // Jump: press to leave the ground, release early for a shorter hop. A
    // press just before landing is buffered, so it fires on landing.
    if (Input.jumpPressed()) this.jumpBuffer = 0.12;
    if (this.onGround && this.jumpBuffer > 0) {
      this.vy = CONFIG.jumpVelocity;
      this.onGround = false;
      this.ducking = false;
      this.jumpBuffer = 0;
      AudioSys.jump();
    }
    this.jumpBuffer = Math.max(0, this.jumpBuffer - dt);
    if (!this.onGround && this.vy < -780 && !Input.isDown('Space') && !Input.isDown('ArrowUp') && !Input.isDown('KeyW')) {
      this.vy = -780; // a quick tap still hops ~145 px: enough for the oven
    }
    this.ducking = this.onGround && Input.duckHeld();

    this.vy += CONFIG.gravity * dt;
    this.y += this.vy * dt;
    if (this.y >= CONFIG.groundY) {
      if (!this.onGround && this.vy > 500) AudioSys.land();
      this.y = CONFIG.groundY;
      this.vy = 0;
      this.onGround = true;
    }
  },

  draw(ctx, time) {
    if (this.hurtTimer > 0 && Math.floor(time * 14) % 2 === 0) return; // hurt blink
    const x = this.x;
    const y = this.y;
    const duck = this.ducking;
    const air = !this.onGround;
    const legSwing = Math.sin(this.runPhase) * (this.onGround ? 14 : 0);

    ctx.save();
    ctx.translate(x, y);

    // Tail fan: five autumn feathers, swaying as it runs.
    const sway = Math.sin(this.runPhase * 0.5) * 0.06;
    const featherColors = ['#b3541e', '#d97b2b', '#e8a13c', '#8a5a2b', '#c65a35'];
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI * 0.72 + i * 0.28 + sway;
      const len = duck ? 34 : 46;
      const fx = Math.cos(a) * len;
      const fy = Math.sin(a) * len;
      ctx.strokeStyle = featherColors[i];
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-14, duck ? -18 : -30);
      ctx.lineTo(-14 + fx, duck ? -18 + fy * 0.6 : -30 + fy);
      ctx.stroke();
      ctx.fillStyle = '#f7d774';
      ctx.beginPath();
      ctx.arc(-14 + fx, duck ? -18 + fy * 0.6 : -30 + fy, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Legs.
    ctx.strokeStyle = '#e8862e';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    const legLift = air ? -8 : 0;
    ctx.beginPath();
    ctx.moveTo(-6, -14);
    ctx.lineTo(-6 + legSwing, legLift);
    ctx.moveTo(8, -14);
    ctx.lineTo(8 - legSwing, legLift);
    ctx.stroke();

    // Body.
    const bodyH = duck ? 34 : 46;
    const bodyY = duck ? -20 : -36;
    ctx.fillStyle = '#7a4a21';
    ctx.beginPath();
    ctx.ellipse(0, bodyY, 34, bodyH / 2 + 8, duck ? 0.35 : 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#96602c';
    ctx.beginPath();
    ctx.ellipse(2, bodyY - 4, 26, bodyH / 2, duck ? 0.35 : 0, 0, Math.PI * 2);
    ctx.fill();

    // Wing, flapping with the run, raised in the air.
    const flap = air ? -0.9 : Math.sin(this.runPhase) * 0.35;
    ctx.save();
    ctx.translate(-4, bodyY);
    ctx.rotate(flap);
    ctx.fillStyle = '#5d3a1a';
    ctx.beginPath();
    ctx.ellipse(-6, 2, 20, 10, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Head, neck and beak.
    const headX = duck ? 26 : 24;
    const headY = duck ? -34 : -62;
    ctx.strokeStyle = '#7a4a21';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(16, bodyY - 12);
    ctx.lineTo(headX - 4, headY + 8);
    ctx.stroke();
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.arc(headX, headY, 13, 0, Math.PI * 2);
    ctx.fill();
    // Beak.
    ctx.fillStyle = '#f2a007';
    ctx.beginPath();
    ctx.moveTo(headX + 10, headY - 2);
    ctx.lineTo(headX + 24, headY + 3);
    ctx.lineTo(headX + 10, headY + 7);
    ctx.closePath();
    ctx.fill();
    // Wattle.
    ctx.fillStyle = '#d9382b';
    ctx.beginPath();
    ctx.ellipse(headX + 12, headY + 10, 4, 7, 0.3, 0, Math.PI * 2);
    ctx.fill();
    // Eye, wide with panic.
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(headX + 4, headY - 4, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(headX + 6, headY - 4, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  },
};
