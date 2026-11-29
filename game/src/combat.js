// Hit resolution: attack boxes against hurt boxes, blocking, throws, hitstop
// and pushback. One call per fixed step, attacker and defender both ways.
import { BLOCK_HITSTOP_FRAMES, HITSTOP_FRAMES, THROW_DAMAGE, THROW_RANGE } from './config.js';
import { attackBox, hurtBox, startMove } from './fighters.js';
import { MOVES } from './moves.js';

function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function gapBetween(a, b) {
  const aBox = hurtBox(a);
  const bBox = hurtBox(b);
  if (a.x < b.x) return bBox.x - (aBox.x + aBox.w);
  return aBox.x - (bBox.x + bBox.w);
}

/**
 * Resolve one attacker's move against the defender this step.
 * Returns an event: null, or { type: 'hit' | 'block' | 'throw', damage, move }.
 * A throw happens when a light attack starts at point-blank range against a
 * blocking opponent: it beats the block, as the controls hint says.
 */
export function resolveAttack(att, def, match) {
  if (att.state !== 'attack' || !att.moveKey || att.moveHit) return null;
  const move = MOVES[att.id][att.moveKey];
  if (att.moveFrame < move.startup || att.moveFrame >= move.startup + move.active) return null;
  const box = attackBox(att);
  if (!box) return null;
  if (!boxesOverlap(box, hurtBox(def))) return null;
  if (def.state === 'down') return null;
  att.moveHit = true;

  const isThrow = att.moveKey === 'jab' && def.blocking && gapBetween(att, def) <= THROW_RANGE;
  if (isThrow) {
    def.hp = Math.max(0, def.hp - THROW_DAMAGE);
    def.state = 'hurt';
    def.stateFrame = 0;
    def.flash = 6;
    def.vx = att.facing * 160;
    match.hitstop = HITSTOP_FRAMES;
    match.sparks.push({ x: (att.x + def.x) / 2, y: def.y - 90, life: 10, kind: 'throw' });
    return { type: 'throw', damage: THROW_DAMAGE, move };
  }

  if (def.blocking && !def.airborne) {
    def.guardFlash = 10;
    def.vx = att.facing * 90;
    match.hitstop = BLOCK_HITSTOP_FRAMES;
    match.sparks.push({ x: def.x - att.facing * (def.width / 2), y: def.y - 80, life: 8, kind: 'guard' });
    return { type: 'block', damage: 0, move };
  }

  def.hp = Math.max(0, def.hp - move.damage);
  def.state = 'hurt';
  def.stateFrame = 0;
  def.flash = 6;
  def.vx = att.facing * move.pushback;
  match.hitstop = move.hitstop;
  if (move.shake > 0) match.shake = move.shake;
  const cx = def.x - att.facing * (def.width / 2 + 6);
  match.sparks.push({ x: cx, y: def.y - 95, life: 12, kind: 'hit' });
  return { type: 'hit', damage: move.damage, move };
}

/** Try to start a buffered attack for a fighter; returns the move key or null. */
export function tryAttack(f, moveKey) {
  if (!moveKey) return null;
  return startMove(f, moveKey) ? moveKey : null;
}

/** Keep the two fighters from walking through each other. */
export function separate(a, b) {
  const aBox = hurtBox(a);
  const bBox = hurtBox(b);
  const overlap = Math.min(aBox.x + aBox.w, bBox.x + bBox.w) - Math.max(aBox.x, bBox.x);
  if (overlap <= 0) return;
  const push = overlap / 2 + 1;
  if (a.x < b.x) { a.x -= push; b.x += push; }
  else { a.x += push; b.x -= push; }
}
