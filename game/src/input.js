// Turkey Trot — keyboard and mouse input. Keys are tracked as "down" and as
// "pressed this frame" (the game loop consumes the pressed set once a frame).
// Clicks are reported in canvas coordinates, and buttons registered by the HUD
// get first refusal of a click.

const Input = {
  down: new Set(),
  pressed: new Set(),
  click: null, // {x, y} in canvas pixels, consumed once by the loop
  buttons: [], // {x, y, w, h, onClick, label}

  init(canvas) {
    window.addEventListener('keydown', (e) => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
      if (!e.repeat) this.pressed.add(e.code);
      this.down.add(e.code);
      AudioSys.ensure();
    });
    window.addEventListener('keyup', (e) => {
      this.down.delete(e.code);
    });
    canvas.addEventListener('pointerdown', (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * CONFIG.width;
      const y = ((e.clientY - rect.top) / rect.height) * CONFIG.height;
      this.click = { x, y };
      AudioSys.ensure();
    });
    window.addEventListener('blur', () => {
      this.down.clear();
    });
  },

  isDown(code) {
    return this.down.has(code);
  },

  wasPressed(code) {
    return this.pressed.has(code);
  },

  jumpPressed() {
    return this.wasPressed('Space') || this.wasPressed('ArrowUp') || this.wasPressed('KeyW');
  },

  duckHeld() {
    return this.isDown('ArrowDown') || this.isDown('KeyS');
  },

  endFrame() {
    this.pressed.clear();
    this.click = null;
  },

  registerButton(button) {
    this.buttons.push(button);
  },

  clearButtons() {
    this.buttons.length = 0;
  },

  // A click on a registered button runs it and swallows the click; anything
  // else is a gameplay click (a jump). Returns true when a button ate it.
  handleClick() {
    if (!this.click) return false;
    const { x, y } = this.click;
    for (const b of this.buttons) {
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        this.click = null;
        AudioSys.click();
        b.onClick();
        return true;
      }
    }
    return false;
  },
};
