// Staged screenshot scenes: each one plays the real rules forward from a fresh
// world for a fixed number of steps, steered by a simple autopilot, so the frame
// is what a real game looks like and the same seed always gives the same frame.
// The cover is a mid-run play scene with a slim title banner on top.
import { GROUND_Y, RUN, STEP, TURKEY, VIEW } from './config.js';
import { EVENT_OVER, EVENT_WIN, KIND_DOG, KIND_KNIFE, KIND_STALK } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';

/**
 * The autopilot: jump late over fences, hay, dogs and ovens (a jump clears
 * about 175 px, so it waits until the obstacle is ~0.35 s away), and slide
 * under corn stalks and the swinging kitchen knife, whose blade hangs low
 * enough that a jump would run into it.
 */
export function autopilot(state) {
  const turkeyRight = TURKEY.x + TURKEY.width;
  let jump = false;
  let slide = false;
  for (const o of state.obstacles) {
    if (!o.active) continue;
    const approach = state.speed;
    const gap = o.x - turkeyRight;
    if (gap < 0 || gap > approach * 0.55) continue;
    if (o.kind === KIND_STALK || o.kind === KIND_KNIFE) {
      if (gap < approach * 0.45) slide = true;
    } else if (gap < approach * 0.20) {
      jump = true;
    }
  }
  return { jump, slide };
}

function playFor(world, seconds) {
  const state = world.state;
  for (let i = 0; i < seconds / STEP; i += 1) {
    const act = autopilot(state);
    const events = world.step(STEP, act.jump, act.slide);
    if (events & (EVENT_OVER | EVENT_WIN)) break;
  }
}

/**
 * Set `world` to the named scene and return the screen to draw, the best score
 * to show, and whether to draw the slim cover banner on top.
 */
export function stageShot(name, world) {
  world.reset();
  const state = world.state;
  if (name === 'start') {
    playFor(world, 5);
    return { screen: SCREEN_TITLE, best: 0, banner: false };
  }
  if (name === 'kitchen') {
    // Fast-forward into the kitchen stage, then let the autopilot play on.
    state.distance = 1005;
    state.stageIndex = 2;
    state.score = 1240;
    state.nextSpawnAt = 1005 * RUN.pxPerMetre + 200;
    state.nextCornAt = 1005 * RUN.pxPerMetre + 300;
    playFor(world, 14);
    return { screen: state.over ? (state.won ? SCREEN_WIN : SCREEN_OVER) : SCREEN_PLAY, best: Math.max(1240, state.score), banner: false };
  }
  if (name === 'end') {
    // A turkey that never jumps or slides runs into the farm and gets caught,
    // as a player who freezes does.
    for (let i = 0; i < 600 / STEP; i += 1) {
      if (world.step(STEP, false, false) & EVENT_OVER) break;
    }
    return { screen: state.won ? SCREEN_WIN : SCREEN_OVER, best: state.score, banner: false };
  }
  // Default: the cover — a lively mid-run play scene, caught with the turkey
  // mid-jump over an obstacle, the HUD's slim title bar on top.
  playFor(world, 24);
  if (!state.over) {
    // Keep playing until the next jump starts, then freeze a quarter second
    // into it: the turkey sails over the fence with the farm behind it.
    for (let i = 0; i < 30 / STEP && state.turkey.onGround; i += 1) {
      const act = autopilot(state);
      if (world.step(STEP, act.jump, act.slide) & (EVENT_OVER | EVENT_WIN)) break;
      if (!state.turkey.onGround) {
        for (let j = 0; j < 0.28 / STEP; j += 1) world.step(STEP, false, false);
        break;
      }
    }
  }
  return { screen: state.over ? (state.won ? SCREEN_WIN : SCREEN_OVER) : SCREEN_PLAY, best: state.score, banner: false };
}
