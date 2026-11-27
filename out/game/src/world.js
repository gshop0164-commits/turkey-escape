// The run itself: the turkey, the farmer on its tail, the farm scrolling past,
// and everything it can hit or eat. Pure logic, no DOM: the same file drives
// the browser game and the Node logic tests, and a seeded run replays exactly.
import { GROUND_Y, RUN, SCORE, STAGES, STEP, TURKEY, VIEW } from './config.js';

export const KIND_FENCE = 'fence';
export const KIND_HAY = 'hay';
export const KIND_DOG = 'dog';
export const KIND_OVEN = 'oven';
export const KIND_KNIFE = 'knife';
export const KIND_STALK = 'stalk';
export const KIND_CORN = 'corn';
export const KIND_PUMPKIN = 'pumpkin';
export const KIND_FEATHER = 'feather';

export const EVENT_HIT = 1;
export const EVENT_PICKUP = 2;
export const EVENT_OVER = 4;
export const EVENT_WIN = 8;
export const EVENT_STAGE = 16;

const OBSTACLE_DEFS = {
  [KIND_FENCE]: { width: 46, height: 74, jump: true },
  [KIND_HAY]: { width: 70, height: 58, jump: true },
  [KIND_DOG]: { width: 86, height: 52, jump: true },
  [KIND_OVEN]: { width: 80, height: 92, jump: true },
  [KIND_KNIFE]: { width: 30, height: 130, jump: false, swing: true },
  [KIND_STALK]: { width: 54, height: 150, jump: false, low: true },
};

function stageFor(distance) {
  let stage = STAGES[0];
  for (const s of STAGES) if (distance >= s.from) stage = s;
  return stage;
}

function obstacleKinds(stageIndex) {
  if (stageIndex === 0) return [KIND_FENCE, KIND_HAY, KIND_DOG];
  if (stageIndex === 1) return [KIND_FENCE, KIND_HAY, KIND_DOG, KIND_STALK];
  return [KIND_OVEN, KIND_KNIFE, KIND_DOG];
}

export function createWorld(random) {
  const state = freshState();

  function freshState() {
    return {
      distance: 0,
      score: 0,
      scoreFrac: 0,
      lives: RUN.startLives,
      speed: RUN.startSpeed,
      turkey: { x: TURKEY.x, y: GROUND_Y - TURKEY.height, vy: 0, onGround: true, sliding: false, slideLeft: 0 },
      farmerGap: 0.55, // 0 = caught, 1 = far ahead; a hit pulls the farmer closer
      obstacles: [],
      pickups: [],
      nextSpawnAt: 420,
      nextCornAt: 260,
      invulnerableLeft: 0,
      time: 0,
      stageIndex: 0,
      over: false,
      won: false,
      flash: 0,
      message: '',
      messageLeft: 0,
    };
  }

  function turkeyBox() {
    const t = state.turkey;
    const height = t.sliding ? TURKEY.slideHeight : TURKEY.height;
    return { x: t.x + 8, y: t.y + (TURKEY.height - height), width: TURKEY.width - 16, height };
  }

  function spawnObstacle(x) {
    const kinds = obstacleKinds(state.stageIndex);
    const kind = random.pick(kinds);
    const def = OBSTACLE_DEFS[kind];
    const obstacle = {
      kind,
      x,
      y: GROUND_Y - def.height,
      width: def.width,
      height: def.height,
      passed: false,
      swingPhase: random.range(0, Math.PI * 2),
      active: true,
    };
    if (kind === KIND_KNIFE) obstacle.y = GROUND_Y - def.height - 40;
    if (kind === KIND_STALK) obstacle.y = GROUND_Y - def.height;
    state.obstacles.push(obstacle);
    return obstacle;
  }

  function spawnCornArc(x) {
    const n = 4 + Math.floor(random.next() * 3);
    for (let i = 0; i < n; i += 1) {
      const lift = Math.sin((i / (n - 1)) * Math.PI) * 120;
      state.pickups.push({ kind: KIND_CORN, x: x + i * 44, y: GROUND_Y - 96 - lift, width: 26, height: 26, active: true, bob: random.range(0, 6.28) });
    }
  }

  function spawnPickup(x) {
    const roll = random.next();
    if (roll < 0.12) {
      state.pickups.push({ kind: KIND_FEATHER, x, y: GROUND_Y - 190, width: 30, height: 30, active: true, bob: 0 });
    } else if (roll < 0.42) {
      state.pickups.push({ kind: KIND_PUMPKIN, x, y: GROUND_Y - 46, width: 40, height: 36, active: true, bob: 0 });
    } else {
      spawnCornArc(x);
    }
  }

  function hitTurkey(obstacle) {
    if (state.invulnerableLeft > 0 || state.over) return 0;
    state.lives -= 1;
    state.invulnerableLeft = RUN.invulnerableSeconds;
    state.farmerGap = Math.max(0, state.farmerGap - 0.3);
    state.flash = 0.35;
    obstacle.active = false;
    if (state.lives <= 0) {
      state.over = true;
      state.won = false;
      return EVENT_HIT | EVENT_OVER;
    }
    return EVENT_HIT;
  }

  function overlaps(a, b) {
    return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
  }

  // Advance the world one fixed step. `move` is -1, 0 or 1 (unused: the turkey
  // runs on its own, the player jumps and slides), `jump` and `slide` are the
  // actions pressed this step. Returns an event bitmask.
  function step(dt, jump, slide) {
    if (state.over) return state.won ? EVENT_WIN : EVENT_OVER;
    let events = 0;
    state.time += dt;
    if (state.flash > 0) state.flash -= dt;
    if (state.messageLeft > 0) state.messageLeft -= dt;
    if (state.invulnerableLeft > 0) state.invulnerableLeft -= dt;

    const t = state.turkey;
    if (jump && t.onGround && !t.sliding) {
      t.vy = TURKEY.jumpVelocity;
      t.onGround = false;
    }
    // Sliding refreshes while held: a long slide under a stalk or the knife
    // keeps going as long as the player (or the pilot) keeps sliding.
    if (slide && t.onGround) {
      t.sliding = true;
      t.slideLeft = TURKEY.slideTime;
    }
    if (t.sliding) {
      t.slideLeft -= dt;
      if (t.slideLeft <= 0) t.sliding = false;
    }
    if (!t.onGround) {
      t.vy += TURKEY.gravity * dt;
      t.y += t.vy * dt;
      if (t.y >= GROUND_Y - TURKEY.height) {
        t.y = GROUND_Y - TURKEY.height;
        t.vy = 0;
        t.onGround = true;
      }
    }

    const targetSpeed = Math.min(RUN.maxSpeed, RUN.startSpeed + state.distance * RUN.speedPerMetre);
    state.speed += (targetSpeed - state.speed) * Math.min(1, dt * 0.5);
    const moved = state.speed * dt;
    state.distance += moved / RUN.pxPerMetre;
    state.scoreFrac += (moved / RUN.pxPerMetre) * SCORE.metre;
    const whole = Math.floor(state.scoreFrac);
    state.score += whole;
    state.scoreFrac -= whole;

    // The farmer gains when the turkey dawdles, loses ground when it eats.
    state.farmerGap = Math.max(0.12, Math.min(0.95, state.farmerGap + dt * 0.006));

    const stage = stageFor(state.distance);
    const stageIndex = STAGES.indexOf(stage);
    if (stageIndex !== state.stageIndex) {
      state.stageIndex = stageIndex;
      state.message = stageIndex === 2 ? 'Into the kitchen — dodge the oven and the knife!' : 'Cornfield ahead — keep running!';
      state.messageLeft = 3;
      events |= EVENT_STAGE;
    }

    if (state.distance * RUN.pxPerMetre >= state.nextSpawnAt) {
      // Gaps are measured in seconds, not pixels: the turkey's jump lasts a
      // fixed 0.8 s, so at higher speed the same pixel gap would arrive too
      // soon to land and jump again. Keep at least ~1.15 s between obstacles.
      const gap = random.range(1.15, 1.9) * state.speed;
      spawnObstacle(VIEW.width + 60);
      // A trailing double counts toward the next gap: measure the next spawn
      // from the last obstacle placed, never from the spawn line, or the next
      // obstacle can land almost on top of the double's tail.
      let lastOffset = 0;
      if (random.chance(0.35)) {
        lastOffset = random.range(1.0, 1.4) * state.speed;
        spawnObstacle(VIEW.width + 60 + lastOffset);
      }
      state.nextSpawnAt = state.distance * RUN.pxPerMetre + lastOffset + gap;
    }
    if (state.distance * RUN.pxPerMetre >= state.nextCornAt) {
      spawnPickup(VIEW.width + 80);
      state.nextCornAt = state.distance * RUN.pxPerMetre + random.range(420, 900);
    }

    const box = turkeyBox();
    for (const o of state.obstacles) {
      o.x -= moved;
      if (o.kind === KIND_KNIFE) o.swingPhase += dt * 3.2;
      if (!o.active) continue;
      const ob = { x: o.x + 6, y: o.y + 6, width: o.width - 12, height: o.height - 12 };
      if (o.kind === KIND_KNIFE) {
        const swing = Math.sin(o.swingPhase) * 46;
        ob.x += swing;
        ob.y += 30;
        ob.height -= 30;
      }
      if (o.kind === KIND_STALK) {
        // Only the low branches block: a sliding turkey ducks under them,
        // a standing one runs straight into them.
        ob.height = 100;
      }
      if (overlaps(box, ob)) events |= hitTurkey(o);
      if (!o.passed && o.x + o.width < t.x) {
        o.passed = true;
        state.score += 5;
      }
    }
    state.obstacles = state.obstacles.filter((o) => o.x > -220);

    for (const p of state.pickups) {
      p.x -= moved;
      p.bob += dt * 4;
      if (!p.active) continue;
      const pb = { x: p.x, y: p.y + Math.sin(p.bob) * 4, width: p.width, height: p.height };
      if (overlaps(box, pb)) {
        p.active = false;
        state.score += SCORE[p.kind];
        state.farmerGap = Math.min(0.95, state.farmerGap + (p.kind === KIND_CORN ? 0.02 : 0.06));
        events |= EVENT_PICKUP;
      }
    }
    state.pickups = state.pickups.filter((p) => p.x > -80 && p.active);

    if (state.distance >= RUN.winDistance) {
      state.over = true;
      state.won = true;
      events |= EVENT_WIN;
    }
    return events;
  }

  function reset() {
    const fresh = freshState();
    for (const key of Object.keys(fresh)) state[key] = fresh[key];
  }

  return { state, step, reset, turkeyBox, stageFor };
}
