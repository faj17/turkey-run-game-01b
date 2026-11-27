// config.js — tuning constants, stage definitions and autumn palettes.
// Every number that shapes how the game feels lives here, so tuning
// never requires hunting through gameplay code.
export const CONFIG = {
  width: 1280,
  height: 720,
  groundY: 600,
  gravity: 0.55,
  jumpVelocity: -13.5,
  doubleJumpVelocity: -11,
  runAccel: 0.6,
  maxRunSpeed: 7.2,
  dashSpeed: 14,
  dashTime: 14,
  dashCooldown: 55,
  baseScroll: 3.2,
  scrollRamp: 0.0016,
  maxScroll: 7.5,
  turkeyStartX: 320,
  farmerStartGap: 260,
  spotRise: 0.9,
  spotFall: 1.6,
  spotHideFall: 3.2,
  invulnFrames: 90,
  lives: 3,
  escapeDistance: 2400,
  cornScore: 10,
  stageScore: 250,
};

export const STAGES = [
  {
    id: 0, name: 'FARMYARD', length: 1200,
    sky: ['#f7c873', '#e8873a'], ground: '#8a5a2b', grass: '#7da23c',
    hazardRate: 0.55, knifeRate: 0, ovenRate: 0,
    blurb: 'Run for the barn!',
  },
  {
    id: 1, name: 'BARN', length: 1400,
    sky: ['#e8a34c', '#b4552d'], ground: '#6e4520', grass: '#a8873a',
    hazardRate: 0.8, knifeRate: 0.35, ovenRate: 0,
    blurb: 'Through the barn — mind the tools!',
  },
  {
    id: 2, name: 'KITCHEN', length: 1600,
    sky: ['#d97b3f', '#8f3b2a'], ground: '#5d3a24', grass: '#c98f2e',
    hazardRate: 0.9, knifeRate: 0.7, ovenRate: 0.8,
    blurb: 'The kitchen! The oven is lit — reach the forest gate!',
  },
];

export const PALETTE = {
  turkeyBody: '#8b5a2b',
  turkeyWing: '#6e4520',
  turkeyHead: '#c97b4a',
  turkeyBeak: '#e8a020',
  turkeyWattle: '#c0392b',
  tailA: '#b4552d',
  tailB: '#e8a020',
  tailC: '#7da23c',
  farmerShirt: '#4a7ab5',
  farmerOveralls: '#3a5a8a',
  farmerHat: '#d9b36c',
  farmerSkin: '#e8b88a',
  ovenBody: '#4a4a52',
  ovenGlow: '#ff7b1c',
  knifeBlade: '#d8dde2',
  knifeHandle: '#3a2a1a',
  corn: '#f2c230',
  hay: '#e0b64a',
  leaf: '#c96a1e',
};

// Deterministic RNG (mulberry32) so ?seed=N replays the same level.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
