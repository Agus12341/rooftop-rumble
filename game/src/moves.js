// The move table: every attack's startup, active and recovery frames, its
// reach in pixels, damage, pushback and whether it travels forward. The two
// fighters differ on purpose: Sari reaches far and recovers slowly on her
// heavy, Bimo reaches short but his charge covers ground.
export const MOVES = {
  sari: {
    jab: {
      name: 'Broom Jab',
      startup: 5, active: 3, recovery: 8,
      reach: 150, damage: 5, pushback: 60, hitstop: 3, shake: 0, travel: 0,
      low: false, height: 46,
    },
    heavy: {
      name: 'Overhead Sweep',
      startup: 14, active: 4, recovery: 22,
      reach: 170, damage: 12, pushback: 150, hitstop: 3, shake: 7, travel: 0,
      low: false, height: 60,
    },
    sweep: {
      name: 'Low Sweep',
      startup: 8, active: 4, recovery: 14,
      reach: 130, damage: 7, pushback: 110, hitstop: 3, shake: 0, travel: 0,
      low: true, height: 26,
    },
  },
  bimo: {
    jab: {
      name: 'Palm Strike',
      startup: 5, active: 3, recovery: 8,
      reach: 95, damage: 5, pushback: 60, hitstop: 3, shake: 0, travel: 0,
      low: false, height: 46,
    },
    heavy: {
      name: 'Shoulder Charge',
      startup: 12, active: 8, recovery: 18,
      reach: 110, damage: 11, pushback: 170, hitstop: 3, shake: 7, travel: 300,
      low: false, height: 56,
    },
    roll: {
      name: 'Barrel Roll',
      startup: 10, active: 10, recovery: 12,
      reach: 100, damage: 8, pushback: 120, hitstop: 3, shake: 0, travel: 330,
      low: true, height: 40,
    },
  },
};

/** The move a fighter starts from a light, heavy or crouch-light press. */
export function moveFor(fighterId, light, heavy, crouching) {
  const set = MOVES[fighterId];
  if (crouching && light && set.sweep) return 'sweep';
  if (crouching && heavy && set.roll) return 'roll';
  if (light) return 'jab';
  if (heavy) return 'heavy';
  return null;
}
