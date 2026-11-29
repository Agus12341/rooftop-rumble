// The match: rounds, the timer, KO and the best-of-3 flow. One match object
// holds both fighters, the phase and the effects (hitstop, shake, sparks).
import { FLOOR_Y, MAX_HEALTH, ROUND_SECONDS, ROUNDS_TO_WIN } from './config.js';
import { createFighter, jump, resetFighter, setCrouch, stepFighter, walk } from './fighters.js';
import { resolveAttack, separate, tryAttack } from './combat.js';

export const PHASE_INTRO = 'intro';
export const PHASE_FIGHT = 'fight';
export const PHASE_KO = 'ko';
export const PHASE_MATCH_END = 'matchEnd';

export function createMatch() {
  const match = {
    p1: createFighter('sari', 1),
    p2: createFighter('bimo', 2),
    round: 1,
    timerFrames: ROUND_SECONDS * 60,
    phase: PHASE_INTRO,
    phaseFrame: 0,
    banner: 'ROUND 1',
    winner: null,
    roundWinner: null,
    hitstop: 0,
    shake: 0,
    sparks: [],
    dummy: false,
    events: [],
  };
  return match;
}

/** Start a round: fresh fighters, full timer, short intro banner. */
export function startRound(match) {
  resetFighter(match.p1, match.round);
  resetFighter(match.p2, match.round);
  match.timerFrames = ROUND_SECONDS * 60;
  match.phase = PHASE_INTRO;
  match.phaseFrame = 0;
  match.banner = `ROUND ${match.round}`;
  match.roundWinner = null;
  match.hitstop = 0;
  match.shake = 0;
  match.sparks = [];
}

/** The round is over when a fighter is down or the timer runs out. */
export function roundOver(match) {
  if (match.p1.hp <= 0 || match.p2.hp <= 0) return true;
  return match.timerFrames <= 0;
}

function decideRoundWinner(match) {
  if (match.p1.hp <= 0 && match.p2.hp <= 0) return null;
  if (match.p1.hp <= 0) return match.p2;
  if (match.p2.hp <= 0) return match.p1;
  if (match.p1.hp === match.p2.hp) return null;
  return match.p1.hp > match.p2.hp ? match.p1 : match.p2;
}

/** End the round: award the win, show the KO banner, or replay a drawn round. */
export function endRound(match) {
  const winner = decideRoundWinner(match);
  match.phase = PHASE_KO;
  match.phaseFrame = 0;
  if (!winner) {
    match.banner = 'DRAW';
    match.roundWinner = null;
    return;
  }
  match.roundWinner = winner;
  winner.roundsWon += 1;
  const loser = winner === match.p1 ? match.p2 : match.p1;
  if (loser.hp > 0) loser.hp = 0;
  loser.state = 'down';
  loser.stateFrame = 0;
  winner.state = 'win';
  winner.stateFrame = 0;
  match.banner = winner.id === 'sari' ? 'SARI WINS THE ROUND' : 'BIMO WINS THE ROUND';
  if (winner.roundsWon >= ROUNDS_TO_WIN) {
    match.winner = winner;
    match.phase = PHASE_MATCH_END;
    match.banner = winner.id === 'sari' ? 'SARI WINS THE MATCH' : 'BIMO WINS THE MATCH';
  }
}

/** One fixed step of the match while the fight runs. Returns events for sound. */
export function stepMatch(match, input1, input2) {
  const events = [];
  if (match.phase === PHASE_INTRO) {
    match.phaseFrame += 1;
    if (match.phaseFrame >= 90) {
      match.phase = PHASE_FIGHT;
      match.phaseFrame = 0;
      match.banner = 'FIGHT';
    }
    return events;
  }
  if (match.phase === PHASE_KO) {
    match.phaseFrame += 1;
    if (match.phaseFrame >= 150) {
      if (match.winner) {
        match.phase = PHASE_MATCH_END;
        match.phaseFrame = 0;
      } else if (match.roundWinner) {
        match.round += 1;
        startRound(match);
      } else {
        startRound(match);
      }
    }
    return events;
  }
  if (match.phase !== PHASE_FIGHT) return events;

  // Hitstop freezes both fighters for a few frames after a landed hit.
  if (match.hitstop > 0) {
    match.hitstop -= 1;
    return events;
  }
  if (match.shake > 0) match.shake -= 1;
  for (const s of match.sparks) s.life -= 1;
  match.sparks = match.sparks.filter((s) => s.life > 0);

  // Face each other.
  match.p1.facing = match.p1.x <= match.p2.x ? 1 : -1;
  match.p2.facing = match.p2.x <= match.p1.x ? 1 : -1;

  applyInput(match.p1, input1);
  applyInput(match.p2, match.dummy ? dummyInput(match) : input2);

  stepFighter(match.p1);
  stepFighter(match.p2);
  separate(match.p1, match.p2);

  const e1 = resolveAttack(match.p1, match.p2, match);
  const e2 = resolveAttack(match.p2, match.p1, match);
  if (e1) events.push({ player: 1, ...e1 });
  if (e2) events.push({ player: 2, ...e2 });

  match.timerFrames -= 1;
  if (match.timerFrames < 0) match.timerFrames = 0;
  if (roundOver(match)) {
    endRound(match);
    events.push({ player: 0, type: 'ko' });
  }
  return events;
}

function applyInput(f, input) {
  if (!input) return;
  if (f.state === 'down' || f.state === 'win') return;
  // Crouch is the block: S for P1, Down for P2. A crouching fighter ducks
  // into a guard (Bimo ducks into his barrel) and takes no damage from a
  // blocked hit; a throw at point-blank range still beats it.
  f.blocking = input.crouch && !f.airborne && f.state !== 'attack';
  if (input.jumpPressed) jump(f);
  setCrouch(f, input.crouch);
  if (!f.crouching && !f.blocking) {
    walk(f, (input.right ? 1 : 0) - (input.left ? 1 : 0));
  }
  if (input.attack) tryAttack(f, input.attack);
}

/** A simple training dummy: stands, blocks sometimes, walks in sometimes. */
export function dummyInput(match) {
  const f = match.p2;
  const foe = match.p1;
  const dist = Math.abs(foe.x - f.x);
  const t = match.phaseFrame + f.stateFrame;
  const block = (t % 240) > 170;
  return {
    left: dist > 220 && foe.x < f.x,
    right: dist > 220 && foe.x > f.x,
    jumpPressed: false,
    crouch: block,
    attack: dist < 130 && (t % 90) < 4 ? 'jab' : null,
  };
}

/** Seconds left on the round timer, whole seconds. */
export function timerSeconds(match) {
  return Math.ceil(match.timerFrames / 60);
}

export { FLOOR_Y, MAX_HEALTH };
