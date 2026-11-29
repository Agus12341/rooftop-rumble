// Both players' keyboard maps, with a short input buffer so a move pressed
// just before recovery ends still comes out when the fighter is free.
// P1: A/D move, W jump, S crouch/block, F light, G heavy.
// P2: arrows, K light, L heavy. T toggles the training dummy, M mutes, Enter starts.
import { moveFor } from './moves.js';

const BUFFER_FRAMES = 8;

export const ACTION_CONFIRM = 1;
export const ACTION_DUMMY = 2;
export const ACTION_MUTE = 4;

const P1_KEYS = {
  left: 'KeyA', right: 'KeyD', jump: 'KeyW', crouch: 'KeyS',
  light: 'KeyF', heavy: 'KeyG',
};
const P2_KEYS = {
  left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', crouch: 'ArrowDown',
  light: 'KeyK', heavy: 'KeyL',
};

export function createInput() {
  const held = new Set();
  const pressed = new Set();
  const state = {
    held, pressed,
    buffer1: null, bufferAge1: 99,
    buffer2: null, bufferAge2: 99,
    actions: 0,
    onKeyDown: null,
  };

  function onKeyDown(e) {
    if (e.repeat) return;
    held.add(e.code);
    pressed.add(e.code);
    if (e.code === 'Enter' || e.code === 'Space') state.actions |= ACTION_CONFIRM;
    if (e.code === 'KeyT') state.actions |= ACTION_DUMMY;
    if (e.code === 'KeyM') state.actions |= ACTION_MUTE;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
    if (state.onKeyDown) state.onKeyDown(e.code);
  }
  function onKeyUp(e) {
    held.delete(e.code);
  }
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  state.dispose = () => {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
  };
  return state;
}

/** Read one player's held keys and fresh presses into a per-step input. */
export function readPlayer(input, keys, fighterId, buffer, bufferAge) {
  const held = input.held;
  const pressed = input.pressed;
  const crouch = held.has(keys.crouch);
  let move = null;
  if (pressed.has(keys.light) || pressed.has(keys.heavy)) {
    move = moveFor(fighterId, pressed.has(keys.light), pressed.has(keys.heavy), crouch);
  }
  let nextBuffer = buffer;
  let nextAge = bufferAge + 1;
  if (move) { nextBuffer = move; nextAge = 0; }
  const attack = nextAge <= BUFFER_FRAMES ? nextBuffer : null;
  if (attack) { nextBuffer = null; nextAge = 99; }
  return {
    out: {
      left: held.has(keys.left),
      right: held.has(keys.right),
      jumpPressed: pressed.has(keys.jump),
      crouch,
      attack,
    },
    buffer: nextBuffer,
    bufferAge: nextAge,
  };
}

export function playerInput(input, which, fighterId) {
  const keys = which === 1 ? P1_KEYS : P2_KEYS;
  if (which === 1) {
    const r = readPlayer(input, keys, fighterId, input.buffer1, input.bufferAge1);
    input.buffer1 = r.buffer;
    input.bufferAge1 = r.bufferAge;
    return r.out;
  }
  const r = readPlayer(input, keys, fighterId, input.buffer2, input.bufferAge2);
  input.buffer2 = r.buffer;
  input.bufferAge2 = r.bufferAge;
  return r.out;
}

/** Take and clear the one-shot actions (confirm, dummy toggle, mute). */
export function takeActions(input) {
  const a = input.actions;
  input.actions = 0;
  return a;
}

/** Clear the edge-triggered presses after each fixed step. */
export function clearPresses(input) {
  input.pressed.clear();
}
