// Turkey Trot — the game loop and state machine: title, run, pause, caught
// and escaped. It owns the score, the distance, the spawning director, the
// collisions and the restart. The demo query (?demo=title|play|caught|
// escaped) only sets a starting state for the maker's screenshots; a plain
// open of index.html always starts on the title screen.

const Game = {
  canvas: null,
  ctx: null,
  state: 'title', // title | playing | paused | caught | escaped
  score: 0,
  distance: 0,
  lives: CONFIG.lives,
  best: 0,
  speed: CONFIG.baseSpeed,
  scrollX: 0,
  stageIdx: 0,
  spawnTimer: 1.2,
  shake: 0,
  flash: 0,
  time: 0,
  last: 0,

  init() {
    this.canvas = document.getElementById('game');
    this.ctx = this.canvas.getContext('2d');
    Input.init(this.canvas);
    World.init();
    this.best = this.loadBest();

    // Maker's screenshot shortcut: ?demo= sets a starting state. A plain
    // open has no query and always starts on the title screen.
    const demo = new URLSearchParams(window.location.search).get('demo');
    if (demo === 'caught') {
      this.state = 'caught';
      this.score = 1240;
      this.distance = 863;
      this.lives = 0;
    } else if (demo === 'escaped') {
      this.state = 'escaped';
      this.score = 3120;
      this.distance = CONFIG.goalDistance;
      this.lives = 2;
    } else if (demo === 'play') {
      this.resetRun();
      this.state = 'playing';
      this.distance = 640;
      this.stageIdx = 1;
      Obstacles.spawn(1, this.speed, 'fence').x = 760;
      Obstacles.spawn(1, this.speed, 'haybale').x = 1080;
      Pickups.spawnLine(1);
      Farmer.gap = 92;
    } else if (demo === 'kitchen') {
      this.resetRun();
      this.state = 'playing';
      this.distance = 850;
      this.stageIdx = 2;
      Obstacles.spawn(2, this.speed, 'oven').x = 720;
      Obstacles.spawn(2, this.speed, 'knifeSwing').x = 1010;
      Pickups.spawnLine(2);
      Farmer.gap = 88;
    }

    this.last = performance.now();
    requestAnimationFrame((t) => this.loop(t));
  },

  loadBest() {
    try {
      return Number(window.localStorage.getItem('turkeyTrotBest') || 0) || 0;
    } catch (e) {
      return 0;
    }
  },

  saveBest() {
    if (this.score > this.best) {
      this.best = Math.floor(this.score);
      try {
        window.localStorage.setItem('turkeyTrotBest', String(this.best));
      } catch (e) {
        /* storage unavailable: the best score just lives for this visit */
      }
    }
  },

  resetRun() {
    this.score = 0;
    this.distance = 0;
    this.lives = CONFIG.lives;
    this.speed = CONFIG.baseSpeed;
    this.scrollX = 0;
    this.stageIdx = 0;
    this.spawnTimer = 1.1;
    this.shake = 0;
    this.flash = 0;
    Turkey.reset();
    Farmer.reset();
    this.farmerTargetGap = CONFIG.farmerGapStart;
    Obstacles.reset();
    Pickups.reset();
    HUD.popups.length = 0;
    HUD.banner = null;
  },

  start() {
    AudioSys.ensure();
    this.resetRun();
    this.state = 'playing';
    HUD.showBanner('Stage 1 — The Farmyard', 'Run! The farmer is right behind you.');
  },

  togglePause() {
    if (this.state === 'playing') this.state = 'paused';
    else if (this.state === 'paused') this.state = 'playing';
  },

  toggleMute() {
    AudioSys.toggleMute();
  },

  speedNow() {
    return Math.min(CONFIG.maxSpeed, CONFIG.baseSpeed + this.distance * CONFIG.speedPerMetre);
  },

  loop(now) {
    const dt = Math.min(0.033, Math.max(0.001, (now - this.last) / 1000));
    this.last = now;
    this.time += dt;
    this.update(dt);
    this.draw();
    Input.endFrame();
    requestAnimationFrame((t) => this.loop(t));
  },

  update(dt) {
    // Buttons first: a click on one swallows the click entirely.
    const buttonClicked = Input.handleClick();

    if (Input.wasPressed('KeyM')) this.toggleMute();

    if (this.state === 'title') {
      World.update(dt);
      Turkey.runPhase += dt * 4;
      if (Input.jumpPressed() || Input.wasPressed('Enter') || (Input.click && !buttonClicked)) {
        this.start();
      }
      return;
    }

    if (this.state === 'paused') {
      if (Input.wasPressed('KeyP') || Input.wasPressed('Escape')) this.togglePause();
      return;
    }

    if (this.state === 'caught' || this.state === 'escaped') {
      World.update(dt * 0.3);
      if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 26);
      if (this.flash > 0) this.flash = Math.max(0, this.flash - dt * 1.4);
      if (Input.wasPressed('KeyR') || Input.wasPressed('Enter') || Input.jumpPressed()) this.start();
      return;
    }

    // Playing.
    if (Input.wasPressed('KeyP') || Input.wasPressed('Escape')) {
      this.togglePause();
      return;
    }

    this.speed = this.speedNow();
    this.scrollX += this.speed * dt;
    this.distance += (this.speed * dt) / CONFIG.pxPerMetre;
    this.score += (this.speed * dt) / CONFIG.pxPerMetre; // a point a metre, before pickups

    const nextStage = World.stageAt(this.distance);
    if (nextStage !== this.stageIdx) {
      this.stageIdx = nextStage;
      const stage = CONFIG.stages[nextStage];
      HUD.showBanner(`Stage ${nextStage + 1} — ${stage.name}`, nextStage === 1 ? 'Corn stalks and quicker feet.' : 'The kitchen! Mind the oven and the knife.');
      AudioSys.stageUp();
    }

    World.update(dt);
    Turkey.update(dt, this.speed);
    Farmer.update(dt, this.speed);
    Obstacles.update(dt, this.speed);
    Pickups.update(dt, this.speed);
    HUD.update(dt);
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 26);
    if (this.flash > 0) this.flash = Math.max(0, this.flash - dt * 1.4);

    // The farmer eases toward his target gap: close after a hit, pushed back
    // by every corn kernel.
    const targetGap = this.farmerTargetGap;
    if (targetGap !== undefined) {
      Farmer.gap += (targetGap - Farmer.gap) * Math.min(1, dt * 1.2);
    }

    // Spawning director: groups of obstacles and pickups, with breathing room.
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      const roll = Math.random();
      if (roll < CONFIG.spawn.obstacleChance) {
        Obstacles.spawn(this.stageIdx, this.speed);
        if (Math.random() < 0.35) Pickups.spawnLine(this.stageIdx);
      } else if (roll < CONFIG.spawn.obstacleChance + CONFIG.spawn.pickupChance) {
        Pickups.spawnLine(this.stageIdx);
      }
      const gap = rand(CONFIG.spawn.minGapSeconds, CONFIG.spawn.maxGapSeconds);
      this.spawnTimer = gap;
    }

    // A click anywhere else is a jump.
    if (Input.click && !buttonClicked) {
      Input.pressed.add('Space');
    }

    this.checkCollisions();

    if (this.distance >= CONFIG.goalDistance) {
      this.state = 'escaped';
      this.saveBest();
      AudioSys.escaped();
    }
  },

  farmerTargetGap: CONFIG.farmerGapStart,

  checkCollisions() {
    const tBox = Turkey.box();

    // Pickups first: a kernel is worth the farmer falling back.
    for (const p of Pickups.list) {
      if (p.got) continue;
      if (this.overlap(tBox, Pickups.box(p))) {
        p.got = true;
        const value = p.kind === 'corn' ? CONFIG.score.corn : p.kind === 'pie' ? CONFIG.score.pie : CONFIG.score.feather;
        this.score += value;
        if (p.kind === 'corn') {
          this.farmerTargetGap = Math.min(CONFIG.farmerGapStart, this.farmerTargetGap + CONFIG.farmerGapOnCorn);
          AudioSys.pickup();
        } else if (p.kind === 'pie') {
          AudioSys.pickup();
        } else {
          this.farmerTargetGap = Math.min(CONFIG.farmerGapStart, this.farmerTargetGap + 42);
          AudioSys.feather();
        }
        HUD.addPopup(p.x, p.y - 26, `+${value}`, p.kind === 'feather' ? '#ffd24a' : '#fff3d6');
      }
    }

    // Obstacles: a hit costs a heart and the farmer lunges closer.
    if (Turkey.hurtTimer > 0) return;
    for (const o of Obstacles.list) {
      const oBox = Obstacles.box(o);
      if (this.overlap(tBox, oBox)) {
        this.lives -= 1;
        Turkey.hurtTimer = CONFIG.invulnerableSeconds;
        this.farmerTargetGap = Math.max(CONFIG.farmerGapMin, this.farmerTargetGap - CONFIG.farmerGapOnHit);
        Farmer.gap = this.farmerTargetGap;
        this.shake = 11;
        this.flash = 0.5;
        AudioSys.hit();
        HUD.addPopup(Turkey.x, Turkey.y - 90, 'OUCH!', '#ff7a5c');
        if (this.lives <= 0) {
          this.state = 'caught';
          this.saveBest();
          AudioSys.caught();
        }
        return;
      }
      // A clean pass, close by: a near miss.
      if (!o.passed && o.x + o.w < Turkey.x - 24) {
        o.passed = true;
        const verticalGap = this.verticalGap(tBox, oBox);
        if (verticalGap < 42) {
          this.score += CONFIG.score.nearMiss;
          HUD.addPopup(Turkey.x + 30, Turkey.y - 90, `Close! +${CONFIG.score.nearMiss}`, '#8fd45f');
          AudioSys.nearMiss();
        }
      }
    }
  },

  overlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  },

  verticalGap(a, b) {
    // How far apart the two boxes are vertically (0 when they touch).
    if (a.y + a.h <= b.y) return b.y - (a.y + a.h);
    if (b.y + b.h <= a.y) return a.y - (b.y + b.h);
    return 0;
  },

  draw() {
    const ctx = this.ctx;
    ctx.save();
    if (this.shake > 0) {
      ctx.translate(rand(-this.shake, this.shake) * 0.5, rand(-this.shake, this.shake) * 0.5);
    }
    World.draw(ctx, this.time, this.distance, this.scrollX);
    // The farmer runs behind the turkey, so he draws first.
    Farmer.draw(ctx, this.time);
    Obstacles.draw(ctx, this.time);
    Pickups.draw(ctx);
    Turkey.draw(ctx, this.time);

    Input.clearButtons();
    if (this.state === 'playing' || this.state === 'paused') {
      HUD.drawHUD(ctx, this);
      if (this.state === 'paused') HUD.drawPauseOverlay(ctx, this);
    } else if (this.state === 'title') {
      HUD.drawTitleScreen(ctx, this);
    } else {
      HUD.drawEndScreen(ctx, this, this.state === 'escaped');
    }
    HUD.drawFlash(ctx, this.flash);
    ctx.restore();
  },
};

Game.init();
