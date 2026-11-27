// Gobble Dash — keyboard + mouse input, one job: what the player is pressing.
// Keys are read per frame; "pressed" edges are consumed once per frame.
export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.pressed = new Set();
    this.mouseX = 0;
    this.mouseY = 0;
    this.clicked = false;
    this.anyKeyPressed = false;

    window.addEventListener('keydown', (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) {
        e.preventDefault();
      }
      if (!e.repeat) {
        this.pressed.add(e.code);
        this.anyKeyPressed = true;
      }
      this.keys.add(e.code);
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => {
      this.keys.clear();
      this.pressed.clear();
    });

    canvas.addEventListener('pointerdown', (e) => {
      const r = canvas.getBoundingClientRect();
      this.mouseX = ((e.clientX - r.left) / r.width) * canvas.width;
      this.mouseY = ((e.clientY - r.top) / r.height) * canvas.height;
      this.clicked = true;
      this.anyKeyPressed = true;
    });
  }

  left() {
    return this.keys.has('ArrowLeft') || this.keys.has('KeyA');
  }

  right() {
    return this.keys.has('ArrowRight') || this.keys.has('KeyD');
  }

  up() {
    return this.keys.has('ArrowUp') || this.keys.has('KeyW');
  }

  hideHeld() {
    return this.keys.has('ArrowDown') || this.keys.has('KeyS');
  }

  sprint() {
    return this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
  }

  jumpPressed() {
    return this.pressed.has('Space') || this.pressed.has('ArrowUp') || this.pressed.has('KeyW');
  }

  // Dash: X or K — a burst with i-frames, on a cooldown.
  dashPressed() {
    return this.pressed.has('KeyX') || this.pressed.has('KeyK');
  }

  // Decoy: C — toss a corn kernel to distract the dog.
  decoyPressed() {
    return this.pressed.has('KeyC');
  }

  // Pause: P or Escape.
  pausePressed() {
    return this.pressed.has('KeyP') || this.pressed.has('Escape');
  }

  // Difficulty select on the title screen: 1 / 2 / 3.
  difficultyPressed() {
    if (this.pressed.has('Digit1')) return 0;
    if (this.pressed.has('Digit2')) return 1;
    if (this.pressed.has('Digit3')) return 2;
    return -1;
  }

  // Next night after an escape: N — Thanksgiving Eve, harder, bigger scores.
  nextNightPressed() {
    return this.pressed.has('KeyN');
  }

  confirmPressed() {
    return (
      this.pressed.has('Enter') ||
      this.pressed.has('Space') ||
      this.pressed.has('KeyR')
    );
  }

  mutePressed() {
    return this.pressed.has('KeyM');
  }

  // Call once per frame after the game has read the edges.
  endFrame() {
    this.pressed.clear();
    this.clicked = false;
    this.anyKeyPressed = false;
  }
}
