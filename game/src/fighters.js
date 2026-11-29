// The two fighters: their bodies, their states and how they move. Sari is
// tall and lanky with a long broom; Bimo is short and round inside a barrel.
// A fighter is plain data; combat.js decides hits, rounds.js decides rounds.
import { FLOOR_Y, GRAVITY, JUMP_SPEED, MAX_HEALTH, WALK_SPEED } from './config.js';
import { MOVES } from './moves.js';

export const FIGHTER_DEFS = {
  sari: {
    name: 'SARI',
    fullName: 'Sari the Sweeper',
    width: 56, height: 168, crouchHeight: 96,
    color: '#3f7d6b', accent: '#e8c84a',
    startX: 380,
  },
  bimo: {
    name: 'BIMO',
    fullName: 'Bimo the Barrel Monk',
    width: 92, height: 118, crouchHeight: 78,
    color: '#7a4a6b', accent: '#9a7a4a',
    startX: 900,
  },
};

export function createFighter(id, side) {
  const def = FIGHTER_DEFS[id];
  return {
    id, side,
    name: def.name, fullName: def.fullName,
    width: def.width, height: def.height, crouchHeight: def.crouchHeight,
    x: def.startX, y: FLOOR_Y, vx: 0, vy: 0,
    facing: side === 1 ? 1 : -1,
    hp: MAX_HEALTH,
    state: 'idle',
    stateFrame: 0,
    moveKey: null,
    moveFrame: 0,
    moveHit: false,
    blocking: false,
    crouching: false,
    airborne: false,
    roundsWon: 0,
    flash: 0,
    guardFlash: 0,
  };
}

/** Put a fighter back at its start spot for a new round, keeping its round wins. */
export function resetFighter(f, round) {
  const def = FIGHTER_DEFS[f.id];
  f.x = round === 1 ? def.startX : f.side === 1 ? 380 : 900;
  f.y = FLOOR_Y;
  f.vx = 0; f.vy = 0;
  f.facing = f.side === 1 ? 1 : -1;
  f.hp = MAX_HEALTH;
  f.state = 'idle';
  f.stateFrame = 0;
  f.moveKey = null;
  f.moveFrame = 0;
  f.moveHit = false;
  f.blocking = false;
  f.crouching = false;
  f.airborne = false;
  f.flash = 0;
  f.guardFlash = 0;
}

/** Start a move: returns false when the fighter cannot act right now. */
export function startMove(f, moveKey) {
  if (f.state === 'attack' || f.state === 'hurt' || f.state === 'down' || f.airborne) return false;
  const move = MOVES[f.id][moveKey];
  if (!move) return false;
  f.state = 'attack';
  f.stateFrame = 0;
  f.moveKey = moveKey;
  f.moveFrame = 0;
  f.moveHit = false;
  f.vx = 0;
  return true;
}

/** The attack box of a fighter mid-move, or null when no active frames run. */
export function attackBox(f) {
  if (f.state !== 'attack' || !f.moveKey) return null;
  const move = MOVES[f.id][f.moveKey];
  if (f.moveFrame < move.startup || f.moveFrame >= move.startup + move.active) return null;
  const front = f.facing === 1 ? f.x + f.width / 2 : f.x - f.width / 2;
  const reach = move.reach;
  const top = move.low ? f.y - move.height : f.y - f.height + 30;
  return {
    x: f.facing === 1 ? front : front - reach,
    y: top,
    w: reach,
    h: move.height,
  };
}

/** The hurt box a fighter occupies right now (crouched and blocking shrink it). */
export function hurtBox(f) {
  const h = f.crouching || f.state === 'down' ? f.crouchHeight : f.height;
  return { x: f.x - f.width / 2, y: f.y - h, w: f.width, h };
}

/** One fixed step of movement and move timing. Returns 'landed' on a jump landing. */
export function stepFighter(f) {
  f.stateFrame += 1;
  if (f.flash > 0) f.flash -= 1;
  if (f.guardFlash > 0) f.guardFlash -= 1;

  if (f.state === 'attack' && f.moveKey) {
    const move = MOVES[f.id][f.moveKey];
    f.moveFrame += 1;
    if (move.travel > 0 && f.moveFrame >= move.startup && f.moveFrame < move.startup + move.active) {
      f.x += f.facing * move.travel * (1 / 60);
    }
    const total = move.startup + move.active + move.recovery;
    if (f.moveFrame >= total) {
      f.state = f.crouching ? 'crouch' : 'idle';
      f.stateFrame = 0;
      f.moveKey = null;
      f.moveFrame = 0;
    }
  } else if (f.state === 'hurt' && f.stateFrame >= 12) {
    f.state = 'idle';
    f.stateFrame = 0;
  }

  if (f.airborne) {
    f.vy += GRAVITY * (1 / 60);
    f.y += f.vy * (1 / 60);
    if (f.y >= FLOOR_Y) {
      f.y = FLOOR_Y;
      f.vy = 0;
      f.airborne = false;
      f.state = 'idle';
      f.stateFrame = 0;
      return 'landed';
    }
  }

  f.x += f.vx * (1 / 60);
  f.vx *= 0.86;
  if (Math.abs(f.vx) < 4) f.vx = 0;
  if (f.x < 40 + f.width / 2) f.x = 40 + f.width / 2;
  if (f.x > 1240 - f.width / 2) f.x = 1240 - f.width / 2;
  return null;
}

/** Walk toward `dir` (-1, 0, 1) when the fighter is free to move. */
export function walk(f, dir) {
  if (f.state !== 'idle' && f.state !== 'walk' && f.state !== 'crouch') return;
  if (f.blocking) return;
  if (dir === 0) {
    if (f.state === 'walk') { f.state = 'idle'; f.stateFrame = 0; }
    return;
  }
  f.x += dir * WALK_SPEED * (1 / 60);
  if (f.state !== 'walk') { f.state = 'walk'; f.stateFrame = 0; }
}

/** Jump when standing on the floor. */
export function jump(f) {
  if (f.airborne || f.state === 'attack' || f.state === 'hurt' || f.state === 'down') return false;
  f.airborne = true;
  f.vy = -JUMP_SPEED;
  f.state = 'jump';
  f.stateFrame = 0;
  return true;
}

/** Crouch or stand back up; crouching while holding back is the block. */
export function setCrouch(f, on) {
  if (f.airborne || f.state === 'attack' || f.state === 'hurt' || f.state === 'down') return;
  f.crouching = on;
  if (on && f.state !== 'crouch') { f.state = 'crouch'; f.stateFrame = 0; }
  if (!on && f.state === 'crouch') { f.state = 'idle'; f.stateFrame = 0; }
}
