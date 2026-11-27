// Tunables for Turkey Escape: one place for every number the world and the
// renderer agree on, so balancing the run never means hunting through code.
export const VIEW = { width: 1280, height: 720 };
export const GROUND_Y = 600;
export const STEP = 1 / 60;

export const TURKEY = {
  x: 190,
  width: 64,
  height: 62,
  standHeight: 62,
  slideHeight: 34,
  jumpVelocity: -920,
  gravity: 2300,
  slideTime: 0.55,
};

export const RUN = {
  startSpeed: 270,
  maxSpeed: 580,
  speedPerMetre: 0.22,
  pxPerMetre: 50,
  winDistance: 1500,
  startLives: 3,
  invulnerableSeconds: 1.4,
};

export const STAGES = [
  { name: 'Farmyard', from: 0, sky: '#f7b267', far: '#c97b3d', near: '#8a5a2b' },
  { name: 'Cornfield', from: 500, sky: '#f2a65a', far: '#a8642a', near: '#6e4a1f' },
  { name: 'Farmhouse Kitchen', from: 1000, sky: '#e07840', far: '#7a3b22', near: '#4a2415' },
];

export const SCORE = { corn: 10, pumpkin: 50, feather: 100, metre: 1 };

export const BEST_KEY = 'turkey-escape-best';
