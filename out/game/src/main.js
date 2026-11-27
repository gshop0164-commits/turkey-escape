// Boot and the one loop: input is read every frame, the world advances in fixed
// 1/60 s steps (several in a slow frame, none in a fast one), and the renderer
// paints what is there. The game moves between five screens: title, play,
// paused, caught and escaped.
//
// ?seed=N fixes the farm's random pattern. ?shot=start|play|kitchen|end (with
// &seed=N) stages that scene instead of running the loop, paints it twice and
// sets window.__shotReady for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_HIT, EVENT_OVER, EVENT_PICKUP, EVENT_WIN } from './world.js';
import { ACTION_CONFIRM, ACTION_JUMP, ACTION_MUTE, ACTION_PAUSE, ACTION_RESTART, ACTION_SLIDE, createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const input = createInput(canvas);
const audio = createAudio();

let screen = SCREEN_TITLE;
let best = readBest();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  screen = scene.screen;
  status.textContent = `Turkey Escape — ${name} scene`;
  let painted = 0;
  function paint() {
    renderer.draw(world.state, screen, scene.best, { banner: scene.banner });
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function startRun() {
  world.reset();
  screen = SCREEN_PLAY;
  status.textContent = 'Run!';
}

function endRun(won) {
  screen = won ? SCREEN_WIN : SCREEN_OVER;
  if (world.state.score > best) {
    best = world.state.score;
    saveBest(best);
  }
  status.textContent = won ? 'Escaped!' : 'Caught!';
  if (won) audio.win();
  else audio.lose();
}

function frame(now) {
  requestAnimationFrame(frame);
  const actions = input.poll();
  if (actions.has(ACTION_MUTE)) {
    audio.toggleMute();
    status.textContent = audio.isMuted() ? 'Muted (M to unmute)' : 'Sound on';
  }
  if (actions.has(ACTION_JUMP) || actions.has(ACTION_CONFIRM)) audio.unlock();

  if (screen === SCREEN_TITLE) {
    if (actions.has(ACTION_CONFIRM) || actions.has(ACTION_JUMP)) {
      audio.click();
      startRun();
    }
    renderer.draw(world.state, screen, best);
    return;
  }

  if (screen === SCREEN_PAUSED) {
    if (actions.has(ACTION_PAUSE) || actions.has(ACTION_CONFIRM)) screen = SCREEN_PLAY;
    if (actions.has(ACTION_RESTART)) startRun();
    renderer.draw(world.state, screen, best);
    return;
  }

  if (screen === SCREEN_OVER || screen === SCREEN_WIN) {
    if (actions.has(ACTION_RESTART) || actions.has(ACTION_CONFIRM) || actions.has(ACTION_JUMP)) {
      audio.click();
      startRun();
    }
    renderer.draw(world.state, screen, best);
    return;
  }

  // Playing.
  const dt = Math.min(MAX_FRAME, (now - (frame.last ?? now)) / 1000);
  frame.last = now;
  if (actions.has(ACTION_PAUSE)) {
    screen = SCREEN_PAUSED;
    renderer.draw(world.state, screen, best);
    return;
  }
  const jump = actions.has(ACTION_JUMP);
  const slide = actions.has(ACTION_SLIDE) || input.isHeld(ACTION_SLIDE);
  if (jump) audio.jump();
  if (actions.has(ACTION_SLIDE)) audio.slide();

  let elapsed = 0;
  while (elapsed < dt) {
    const stepDt = Math.min(STEP, dt - elapsed);
    const events = world.step(stepDt, jump && elapsed === 0, slide);
    elapsed += stepDt;
    if (events & EVENT_PICKUP) audio.corn();
    if (events & EVENT_HIT) {
      audio.hit();
      status.textContent = 'Ouch! The farmer is closer!';
    }
    if (events & EVENT_OVER) endRun(false);
    if (events & EVENT_WIN) endRun(true);
    if (world.state.over) break;
  }
  renderer.draw(world.state, screen, best);
}

if (shot) {
  runShot(shot);
} else {
  status.textContent = 'Press SPACE or click to start';
  requestAnimationFrame(frame);
}
