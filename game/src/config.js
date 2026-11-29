// Rooftop Rumble: shared numbers for the whole game. One place for the canvas
// size, the floor, the round length and the palette, so every module agrees.
export const CANVAS_W = 1280;
export const CANVAS_H = 720;
export const FLOOR_Y = 612;
export const STEP = 1 / 60;
export const ROUND_SECONDS = 60;
export const ROUNDS_TO_WIN = 2;
export const GRAVITY = 2400;
export const WALK_SPEED = 260;
export const JUMP_SPEED = 820;
export const MAX_HEALTH = 100;
export const HITSTOP_FRAMES = 3;
export const BLOCK_HITSTOP_FRAMES = 2;
export const THROW_RANGE = 78;
export const THROW_DAMAGE = 6;

// Muted dusk palette: the stage stays quiet so the two fighters read at a glance.
export const COLORS = {
  skyTop: '#2e2a4a',
  skyMid: '#6b4a63',
  skyLow: '#c97e5a',
  sun: '#e8a56b',
  skylineFar: '#3a3352',
  skylineNear: '#2c2740',
  roof: '#4a4457',
  roofEdge: '#5d5670',
  roofLine: '#332e42',
  tank: '#54486a',
  line: '#7a6a72',
  clothA: '#c9b458',
  clothB: '#7fa3a1',
  clothC: '#b06a5e',
  sariSkin: '#e8b98d',
  sariDress: '#3f7d6b',
  sariScarf: '#e8c84a',
  sariBroom: '#8a6a42',
  sariBristle: '#d9a441',
  bimoSkin: '#d9a06b',
  bimoRobe: '#7a4a6b',
  bimoBarrel: '#9a7a4a',
  bimoHoop: '#5e4632',
  spark: '#ffd94a',
  guard: '#8fd8ff',
  barBg: '#1c1826',
  barP1: '#e8b23a',
  barP2: '#4a9a8a',
  barChip: '#ffffff',
  text: '#f2ead8',
  dim: '#b8aFA3',
};
