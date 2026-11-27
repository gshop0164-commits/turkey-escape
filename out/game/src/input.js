// Keyboard and mouse input, edge-triggered: the game asks each frame what was
// pressed since the last one, so a quick tap never gets lost between frames.
export const ACTION_JUMP = 'jump';
export const ACTION_SLIDE = 'slide';
export const ACTION_CONFIRM = 'confirm';
export const ACTION_PAUSE = 'pause';
export const ACTION_RESTART = 'restart';
export const ACTION_MUTE = 'mute';

const KEY_MAP = {
  Space: ACTION_JUMP,
  ArrowUp: ACTION_JUMP,
  KeyW: ACTION_JUMP,
  ArrowDown: ACTION_SLIDE,
  KeyS: ACTION_SLIDE,
  Enter: ACTION_CONFIRM,
  KeyP: ACTION_PAUSE,
  Escape: ACTION_PAUSE,
  KeyR: ACTION_RESTART,
  KeyM: ACTION_MUTE,
};

export function createInput(canvas) {
  const pressed = new Set();
  const held = new Set();

  function onKeyDown(event) {
    const action = KEY_MAP[event.code];
    if (!action) return;
    event.preventDefault();
    if (!event.repeat) pressed.add(action);
    held.add(action);
  }
  function onKeyUp(event) {
    const action = KEY_MAP[event.code];
    if (action) held.delete(action);
  }
  function onPointer(event) {
    event.preventDefault();
    pressed.add(ACTION_JUMP);
    held.add(ACTION_JUMP);
  }
  function onPointerUp() {
    held.delete(ACTION_JUMP);
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointer);
  window.addEventListener('pointerup', onPointerUp);

  return {
    /** Actions pressed since the last poll, then cleared. */
    poll() {
      const out = new Set(pressed);
      pressed.clear();
      return out;
    },
    isHeld(action) {
      return held.has(action);
    },
  };
}
