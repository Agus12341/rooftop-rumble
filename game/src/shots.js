// Deterministic ?shot= states for the four screenshots. Each one stages a
// real match state directly (positions, health, move frames, sparks) and
// returns the screen to draw, so the same URL always paints the same frame.
// Names: faceoff, exchange, block, ko. Anything else is the faceoff.
import { PHASE_FIGHT, PHASE_KO, endRound, startRound } from './rounds.js';
import { MOVES } from './moves.js';

function put(f, x, state, moveKey, moveFrame) {
  f.x = x;
  f.state = state || 'idle';
  f.stateFrame = 0;
  f.moveKey = moveKey || null;
  f.moveFrame = moveFrame || 0;
  f.moveHit = false;
  f.crouching = state === 'crouch';
  f.blocking = false;
  f.flash = 0;
  f.guardFlash = 0;
}

export function stageShot(name, match) {
  match.sparks = [];
  match.hitstop = 0;
  match.shake = 0;
  match.dummy = false;
  startRound(match);
  match.phase = PHASE_FIGHT;
  match.phaseFrame = 60;
  match.banner = '';
  const p1 = match.p1;
  const p2 = match.p2;

  if (name === 'exchange') {
    // Sari's broom jab at full stretch, just landed: spark on Bimo, his
    // health down, both mid-action.
    put(p1, 560, 'attack', 'jab', MOVES.sari.jab.startup + 1);
    put(p2, 740, 'hurt', null, 0);
    p2.hp = 78;
    p2.flash = 6;
    p2.vx = 60;
    match.sparks.push({ x: 700, y: 500, life: 10, kind: 'hit' });
    match.timerFrames = 48 * 60;
    return { screen: 'fight' };
  }

  if (name === 'block') {
    // Bimo ducked into his barrel, blocking Sari's overhead mid-swing:
    // guard flash on the barrel, Sari in recovery.
    put(p1, 600, 'attack', 'heavy', MOVES.sari.heavy.startup + MOVES.sari.heavy.active + 2);
    put(p2, 800, 'crouch', null, 0);
    p2.crouching = true;
    p2.blocking = true;
    p2.guardFlash = 10;
    p2.hp = 92;
    match.sparks.push({ x: 758, y: 520, life: 8, kind: 'guard' });
    match.timerFrames = 41 * 60;
    return { screen: 'fight' };
  }

  if (name === 'ko') {
    // The round is over: Bimo down, K.O. banner and Sari up one round.
    p2.hp = 0;
    endRound(match);
    match.phase = PHASE_KO;
    match.phaseFrame = 20;
    match.timerFrames = 12 * 60;
    return { screen: 'fight' };
  }

  // faceoff (and the default): round 1, full health, both fighters ready,
  // the ROUND 1 banner up and the controls hint at the bottom.
  match.phase = 'intro';
  match.phaseFrame = 30;
  match.banner = 'ROUND 1';
  match.timerFrames = 60 * 60;
  return { screen: 'fight' };
}
