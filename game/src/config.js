// Turkey Trot — tuning: every number the game balances on lives here, so a
// play-test can change the feel without touching the mechanics.

const CONFIG = {
  width: 1280,
  height: 720,
  groundY: 620,

  // The turkey runs at a fixed x; the world scrolls past it.
  turkeyX: 230,

  // Physics (pixels, seconds). The jump hangs long enough that a jump
  // started a little early still clears a wide obstacle.
  gravity: 2100,
  jumpVelocity: -1050,
  jumpCut: 0.45, // releasing jump early keeps this much of the upward speed

  // Speed in px/s grows with distance; 50 px of ground is one metre.
  baseSpeed: 330,
  maxSpeed: 660,
  speedPerMetre: 0.25,
  pxPerMetre: 50,

  // The run: three stages, harder as the kitchen gets closer.
  goalDistance: 1200,
  stages: [
    { name: 'The Farmyard', from: 0, skyTop: '#f7a44a', skyBottom: '#f2d492', sun: '#fff3c4', hills: ['#c98a4b', '#a96f38'], ground: '#8a5a2b', grass: '#7fae4e' },
    { name: 'The Cornfield', from: 400, skyTop: '#e8803f', skyBottom: '#f7c46a', sun: '#ffe9a8', hills: ['#b3742f', '#96602c'], ground: '#7d4f24', grass: '#c9a13b' },
    { name: 'The Kitchen Yard', from: 800, skyTop: '#c65a35', skyBottom: '#eda85e', sun: '#ffd98a', hills: ['#96482c', '#7c3c24'], ground: '#6e4520', grass: '#8a7a35' },
  ],

  lives: 3,
  invulnerableSeconds: 1.6,
  farmerGapStart: 150, // px behind the turkey
  farmerGapOnHit: 95, // px closer the farmer lunges on every hit
  farmerGapMin: 55, // closest the farmer ever gets while you still live
  farmerGapOnCorn: 7, // px the farmer falls back for each corn kernel

  spawn: {
    // Seconds between spawn groups, flat at any speed: a full jump takes
    // 0.78 s, so groups are never closer than a jump plus a breath.
    minGapSeconds: 1.05,
    maxGapSeconds: 1.6,
    obstacleChance: 0.62,
    pickupChance: 0.30,
    emptyChance: 0.08,
  },

  score: { corn: 10, pie: 25, feather: 50, nearMiss: 5 },
};
