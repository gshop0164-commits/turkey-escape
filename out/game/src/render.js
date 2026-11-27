// Everything the eye sees, drawn on one canvas with plain shapes: the turkey,
// the farmer on its tail, the farmyard, the cornfield and the kitchen, plus the
// HUD and every screen. No images, no fonts from the network.
import { GROUND_Y, RUN, STAGES, TURKEY, VIEW } from './config.js';
import { KIND_CORN, KIND_DOG, KIND_FEATHER, KIND_FENCE, KIND_HAY, KIND_KNIFE, KIND_OVEN, KIND_PUMPKIN, KIND_STALK } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';
export const SCREEN_WIN = 'win';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;

  function drawBackground(state) {
    const stage = STAGES[state.stageIndex];
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0, stage.sky);
    sky.addColorStop(1, '#fbe3b0');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, VIEW.width, GROUND_Y + 4);

    // Sun and drifting clouds.
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(1080, 90, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    const drift = (state.time * 12) % 1400;
    for (const cx of [200 - drift, 700 - drift, 1200 - drift]) {
      const x = ((cx % 1400) + 1400) % 1400 - 60;
      ctx.beginPath();
      ctx.ellipse(x, 110, 70, 22, 0, 0, Math.PI * 2);
      ctx.ellipse(x + 40, 122, 50, 18, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    if (state.stageIndex < 2) {
      drawHills(state, stage);
      drawBarn(state);
      drawTrees(state);
    } else {
      drawKitchen(state);
    }

    // Ground: autumn grass, then the kitchen's checker floor.
    if (state.stageIndex < 2) {
      ctx.fillStyle = '#7d9b4a';
      ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
      ctx.fillStyle = '#6b8a3e';
      ctx.fillRect(0, GROUND_Y, VIEW.width, 10);
      ctx.fillStyle = '#a8642a';
      const off = (state.distance * RUN.pxPerMetre) % 90;
      for (let x = -off; x < VIEW.width; x += 90) {
        ctx.beginPath();
        ctx.ellipse(x + 30, GROUND_Y + 78, 16, 6, 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(x + 60, GROUND_Y + 100, 12, 5, -0.3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = '#c9a37e';
      ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
      ctx.fillStyle = '#b98d64';
      for (let x = 0; x < VIEW.width; x += 80) ctx.fillRect(x, GROUND_Y, 40, VIEW.height - GROUND_Y);
      ctx.fillStyle = '#a87a52';
      ctx.fillRect(0, GROUND_Y, VIEW.width, 8);
    }
  }

  function drawHills(state, stage) {
    ctx.fillStyle = stage.far;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (let x = 0; x <= VIEW.width; x += 40) {
      ctx.lineTo(x, GROUND_Y - 90 - Math.sin((x + state.distance * 12) * 0.004) * 40);
    }
    ctx.lineTo(VIEW.width, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = stage.near;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (let x = 0; x <= VIEW.width; x += 40) {
      ctx.lineTo(x, GROUND_Y - 34 - Math.sin((x + state.distance * 30) * 0.006) * 18);
    }
    ctx.lineTo(VIEW.width, GROUND_Y);
    ctx.closePath();
    ctx.fill();
  }

  function drawBarn(state) {
    const x = 980 - ((state.distance * RUN.pxPerMetre * 0.4) % 1600);
    if (x < -260 || x > VIEW.width + 40) return;
    ctx.fillStyle = '#a63a2a';
    ctx.fillRect(x, GROUND_Y - 190, 220, 190);
    ctx.fillStyle = '#7e2a1e';
    ctx.beginPath();
    ctx.moveTo(x - 14, GROUND_Y - 190);
    ctx.lineTo(x + 110, GROUND_Y - 260);
    ctx.lineTo(x + 234, GROUND_Y - 190);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f4e3c2';
    ctx.fillRect(x + 84, GROUND_Y - 110, 52, 110);
    ctx.strokeStyle = '#7e2a1e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + 84, GROUND_Y - 110);
    ctx.lineTo(x + 136, GROUND_Y);
    ctx.moveTo(x + 136, GROUND_Y - 110);
    ctx.lineTo(x + 84, GROUND_Y);
    ctx.stroke();
    ctx.fillStyle = '#f4e3c2';
    ctx.fillRect(x + 30, GROUND_Y - 165, 34, 34);
    ctx.fillRect(x + 156, GROUND_Y - 165, 34, 34);
  }

  function drawTrees(state) {
    const off = (state.distance * RUN.pxPerMetre * 0.6) % 420;
    for (let x = -off + 60; x < VIEW.width + 100; x += 420) {
      ctx.fillStyle = '#6e4a1f';
      ctx.fillRect(x, GROUND_Y - 120, 22, 120);
      ctx.fillStyle = '#d96a1e';
      ctx.beginPath();
      ctx.arc(x + 11, GROUND_Y - 150, 58, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8892a';
      ctx.beginPath();
      ctx.arc(x - 28, GROUND_Y - 120, 38, 0, Math.PI * 2);
      ctx.arc(x + 48, GROUND_Y - 118, 36, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawKitchen(state) {
    ctx.fillStyle = '#e8d5b5';
    ctx.fillRect(0, 0, VIEW.width, GROUND_Y);
    ctx.strokeStyle = 'rgba(122,59,34,0.25)';
    ctx.lineWidth = 2;
    for (let y = 40; y < GROUND_Y; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(VIEW.width, y);
      ctx.stroke();
    }
    for (let x = 40; x < VIEW.width; x += 96) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, GROUND_Y);
      ctx.stroke();
    }
    // Window with the autumn yard outside, and a hanging pan.
    ctx.fillStyle = '#7a4a22';
    ctx.fillRect(120, 90, 210, 170);
    ctx.fillStyle = '#f7b267';
    ctx.fillRect(134, 104, 182, 142);
    ctx.fillStyle = '#d96a1e';
    ctx.beginPath();
    ctx.arc(290, 210, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7d9b4a';
    ctx.fillRect(134, 210, 182, 36);
    ctx.strokeStyle = '#7a4a22';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(225, 104);
    ctx.lineTo(225, 246);
    ctx.moveTo(134, 175);
    ctx.lineTo(316, 175);
    ctx.stroke();
    // A frying pan hanging on the wall: round pan, handle to the side.
    ctx.strokeStyle = '#4a2415';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(560, 150, 42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(602, 150);
    ctx.lineTo(652, 150);
    ctx.stroke();
    ctx.fillStyle = '#4a2415';
    ctx.beginPath();
    ctx.arc(560, 150, 30, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawTurkey(t) {
    const x = t.x;
    const y = t.y;
    ctx.save();
    ctx.translate(x, y);
    if (t.sliding) ctx.translate(0, TURKEY.height - TURKEY.slideHeight);
    const runPhase = t.onGround ? (Date.now() / 90) % (Math.PI * 2) : 0;
    const legSwing = t.onGround ? Math.sin(runPhase) * 8 : 6;

    // Fan tail.
    ctx.fillStyle = '#8a5a2b';
    for (let i = -2; i <= 2; i += 1) {
      ctx.save();
      ctx.translate(14, 26);
      ctx.rotate(i * 0.42);
      ctx.beginPath();
      ctx.ellipse(0, -26, 9, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#c97b3d';
    for (let i = -1; i <= 1; i += 1) {
      ctx.save();
      ctx.translate(14, 26);
      ctx.rotate(i * 0.42);
      ctx.beginPath();
      ctx.ellipse(0, -22, 5, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Legs.
    ctx.strokeStyle = '#e8892a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(34, 52);
    ctx.lineTo(34 + legSwing, TURKEY.height);
    ctx.moveTo(48, 52);
    ctx.lineTo(48 - legSwing, TURKEY.height);
    ctx.stroke();
    // Body.
    ctx.fillStyle = '#6e4a1f';
    ctx.beginPath();
    ctx.ellipse(36, 34, 26, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.ellipse(36, 30, 20, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing.
    ctx.fillStyle = '#5a3a17';
    ctx.beginPath();
    ctx.ellipse(30, 34, 14, 10, -0.4, 0, Math.PI * 2);
    ctx.fill();
    // Neck and head.
    ctx.fillStyle = '#6e4a1f';
    ctx.beginPath();
    ctx.ellipse(58, 16, 7, 14, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.arc(62, 4, 10, 0, Math.PI * 2);
    ctx.fill();
    // Beak, wattle and eye.
    ctx.fillStyle = '#e8892a';
    ctx.beginPath();
    ctx.moveTo(70, 2);
    ctx.lineTo(80, 6);
    ctx.lineTo(70, 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.ellipse(66, 12, 3, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(64, 1, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(65, 1, 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawFarmer(state) {
    // The farmer runs behind the turkey; the gap shows how close the catch is.
    const gapPx = 30 + state.farmerGap * 110;
    const x = state.turkey.x - gapPx - 40;
    const y = GROUND_Y - 96;
    const phase = (Date.now() / 110) % (Math.PI * 2);
    const swing = Math.sin(phase) * 10;
    ctx.save();
    ctx.translate(x, y);
    // Legs and overalls.
    ctx.strokeStyle = '#2c3e50';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(20, 60);
    ctx.lineTo(20 + swing, 96);
    ctx.moveTo(34, 60);
    ctx.lineTo(34 - swing, 96);
    ctx.stroke();
    ctx.fillStyle = '#2c5d8a';
    roundRect(ctx, 12, 34, 30, 32, 6);
    ctx.fill();
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(12, 30, 30, 8);
    // Shirt arms reaching forward.
    ctx.strokeStyle = '#c0392b';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(38, 40);
    ctx.lineTo(56, 30 + swing * 0.4);
    ctx.stroke();
    // Head, hat and moustache.
    ctx.fillStyle = '#f2c89b';
    ctx.beginPath();
    ctx.arc(27, 18, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f7d774';
    ctx.beginPath();
    ctx.ellipse(27, 10, 20, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(16, -6, 22, 14);
    ctx.fillStyle = '#5a3a17';
    ctx.beginPath();
    ctx.ellipse(33, 24, 7, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(33, 15, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // "!" when he is very close.
    if (state.farmerGap < 0.3) {
      ctx.fillStyle = '#c0392b';
      ctx.font = 'bold 34px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', x + 27, y - 18);
    }
  }

  function drawObstacle(o) {
    if (o.kind === KIND_FENCE) {
      ctx.fillStyle = '#8a5a2b';
      ctx.fillRect(o.x, o.y + 8, 6, o.height - 8);
      ctx.fillRect(o.x + o.width - 6, o.y + 8, 6, o.height - 8);
      ctx.fillStyle = '#a8743c';
      ctx.fillRect(o.x - 4, o.y + 14, o.width + 8, 10);
      ctx.fillRect(o.x - 4, o.y + 40, o.width + 8, 10);
    } else if (o.kind === KIND_HAY) {
      ctx.fillStyle = '#d9a441';
      ctx.beginPath();
      ctx.ellipse(o.x + o.width / 2, o.y + o.height / 2, o.width / 2, o.height / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b07f2a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(o.x + o.width / 2, o.y + o.height / 2, o.width / 2 - 8, o.height / 2 - 8, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(o.x + 8, o.y + 14);
      ctx.lineTo(o.x + o.width - 8, o.y + o.height - 14);
      ctx.moveTo(o.x + o.width - 8, o.y + 14);
      ctx.lineTo(o.x + 8, o.y + o.height - 14);
      ctx.stroke();
    } else if (o.kind === KIND_DOG) {
      const run = (Date.now() / 90) % (Math.PI * 2);
      const leg = Math.sin(run) * 7;
      ctx.fillStyle = '#7a4a22';
      ctx.beginPath();
      ctx.ellipse(o.x + 44, o.y + 30, 34, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(o.x + 74, o.y + 16, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(o.x + 82, o.y + 6);
      ctx.lineTo(o.x + 88, o.y - 6);
      ctx.lineTo(o.x + 92, o.y + 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f2c89b';
      ctx.beginPath();
      ctx.ellipse(o.x + 84, o.y + 20, 8, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#5a3a17';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(o.x + 18, o.y + 44);
      ctx.lineTo(o.x + 18 + leg, o.y + o.height);
      ctx.moveTo(o.x + 66, o.y + 44);
      ctx.lineTo(o.x + 66 - leg, o.y + o.height);
      ctx.stroke();
      ctx.strokeStyle = '#5a3a17';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(o.x + 12, o.y + 22);
      ctx.lineTo(o.x - 2, o.y + 8);
      ctx.stroke();
      ctx.fillStyle = '#1a1a1a';
      ctx.beginPath();
      ctx.arc(o.x + 78, o.y + 12, 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (o.kind === KIND_OVEN) {
      ctx.fillStyle = '#3d3d3d';
      roundRect(ctx, o.x, o.y, o.width, o.height, 8);
      ctx.fill();
      ctx.fillStyle = '#1a1a1a';
      roundRect(ctx, o.x + 10, o.y + 34, o.width - 20, 52, 4);
      ctx.fill();
      // Flames licking out of the oven door.
      const flick = Math.sin(Date.now() / 90 + o.x) * 6;
      ctx.fillStyle = '#e8892a';
      ctx.beginPath();
      ctx.moveTo(o.x + 22, o.y + 80);
      ctx.quadraticCurveTo(o.x + 30 + flick, o.y + 44, o.x + 40, o.y + 80);
      ctx.moveTo(o.x + 52, o.y + 80);
      ctx.quadraticCurveTo(o.x + 62 - flick, o.y + 38, o.x + 72, o.y + 80);
      ctx.fill();
      ctx.fillStyle = '#f7d774';
      ctx.beginPath();
      ctx.moveTo(o.x + 30, o.y + 80);
      ctx.quadraticCurveTo(o.x + 36, o.y + 58, o.x + 44, o.y + 80);
      ctx.fill();
      ctx.fillStyle = '#c9c9c9';
      ctx.fillRect(o.x + 14, o.y + 12, o.width - 28, 8);
      ctx.fillStyle = '#e74c3c';
      ctx.beginPath();
      ctx.arc(o.x + o.width - 18, o.y + 16, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (o.kind === KIND_KNIFE) {
      const swing = Math.sin(o.swingPhase) * 46;
      ctx.save();
      ctx.translate(o.x + o.width / 2 + swing, o.y);
      ctx.strokeStyle = '#5a3a17';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 34);
      ctx.stroke();
      ctx.fillStyle = '#d7dee8';
      ctx.beginPath();
      ctx.moveTo(-13, 34);
      ctx.lineTo(13, 34);
      ctx.lineTo(4, 128);
      ctx.lineTo(-4, 128);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#8a94a6';
      ctx.beginPath();
      ctx.moveTo(-13, 34);
      ctx.lineTo(13, 34);
      ctx.lineTo(0, 52);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#5a3a17';
      ctx.fillRect(-7, 18, 14, 18);
      ctx.restore();
    } else if (o.kind === KIND_STALK) {
      ctx.strokeStyle = '#4a7a2a';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(o.x + 27, o.y + o.height);
      ctx.lineTo(o.x + 27, o.y + 20);
      ctx.stroke();
      ctx.fillStyle = '#6b9e2e';
      for (const [lx, ly, rot] of [[8, 60, -0.7], [46, 44, 0.7], [10, 110, -0.5], [44, 96, 0.5]]) {
        ctx.save();
        ctx.translate(o.x + lx, o.y + ly);
        ctx.rotate(rot);
        ctx.beginPath();
        ctx.ellipse(0, 0, 22, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = '#f7d774';
      ctx.beginPath();
      ctx.ellipse(o.x + 27, o.y + 34, 10, 20, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawPickup(p) {
    const bobY = p.y + Math.sin(p.bob) * 4;
    if (p.kind === KIND_CORN) {
      ctx.fillStyle = '#f7d774';
      ctx.beginPath();
      ctx.ellipse(p.x + 13, bobY + 13, 10, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#d9a441';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(p.x + 6, bobY + 6);
      ctx.lineTo(p.x + 20, bobY + 6);
      ctx.moveTo(p.x + 6, bobY + 13);
      ctx.lineTo(p.x + 20, bobY + 13);
      ctx.moveTo(p.x + 6, bobY + 20);
      ctx.lineTo(p.x + 20, bobY + 20);
      ctx.stroke();
      ctx.fillStyle = '#6b9e2e';
      ctx.beginPath();
      ctx.ellipse(p.x + 13, bobY + 2, 8, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === KIND_PUMPKIN) {
      ctx.fillStyle = '#e8892a';
      ctx.beginPath();
      ctx.ellipse(p.x + 20, bobY + 20, 20, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c96a1a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(p.x + 20, bobY + 20, 12, 16, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#4a7a2a';
      ctx.fillRect(p.x + 17, bobY - 2, 6, 8);
    } else if (p.kind === KIND_FEATHER) {
      ctx.fillStyle = '#f7d774';
      ctx.save();
      ctx.translate(p.x + 15, bobY + 15);
      ctx.rotate(-0.6 + Math.sin(p.bob) * 0.2);
      ctx.beginPath();
      ctx.ellipse(0, 0, 6, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#d9a441';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(0, 14);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawHud(state, best) {
    // Slim top bar: title on the left, HUD chips on the right.
    ctx.fillStyle = 'rgba(30,18,8,0.72)';
    roundRect(ctx, 12, 10, VIEW.width - 24, 46, 12);
    ctx.fill();
    ctx.fillStyle = '#f7d774';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('TURKEY ESCAPE', 26, 41);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'right';
    const stage = STAGES[state.stageIndex];
    ctx.fillText(`SCORE ${state.score}   ${Math.floor(state.distance)} m   ${stage.name}`, VIEW.width - 200, 41);
    // Hearts for lives.
    for (let i = 0; i < RUN.startLives; i += 1) {
      const x = VIEW.width - 172 + i * 30;
      const y = 33;
      ctx.fillStyle = i < state.lives ? '#e74c3c' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.moveTo(x, y + 8);
      ctx.bezierCurveTo(x - 10, y - 2, x - 5, y - 10, x, y - 3);
      ctx.bezierCurveTo(x + 5, y - 10, x + 10, y - 2, x, y + 8);
      ctx.fill();
    }
    // Farmer proximity: how close the catch is.
    ctx.fillStyle = 'rgba(30,18,8,0.55)';
    roundRect(ctx, 12, 64, 220, 26, 8);
    ctx.fill();
    ctx.fillStyle = '#f7d774';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('FARMER', 22, 82);
    const barW = 120;
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(92, 70, barW, 12);
    ctx.fillStyle = state.farmerGap < 0.3 ? '#e74c3c' : '#e8892a';
    ctx.fillRect(92, 70, barW * (1 - state.farmerGap), 12);
    // Speed + best.
    ctx.fillStyle = 'rgba(30,18,8,0.55)';
    roundRect(ctx, VIEW.width - 232, 64, 220, 26, 8);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`SPEED ${Math.round(state.speed / 10)} km/h   BEST ${Math.max(best, state.score)}`, VIEW.width - 22, 82);
    // Stage message.
    if (state.messageLeft > 0) {
      ctx.fillStyle = 'rgba(30,18,8,0.72)';
      const w = ctx.measureText(state.message).width + 40;
      roundRect(ctx, (VIEW.width - w) / 2, 110, w, 40, 10);
      ctx.fill();
      ctx.fillStyle = '#f7d774';
      ctx.font = 'bold 19px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(state.message, VIEW.width / 2, 137);
    }
    // Hit flash.
    if (state.flash > 0) {
      ctx.fillStyle = `rgba(231,76,60,${Math.min(0.35, state.flash)})`;
      ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    }
  }

  function drawPanel(title, lines, accent, footer) {
    ctx.fillStyle = 'rgba(20,12,6,0.55)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = '#fff8e7';
    roundRect(ctx, 340, 150, 600, 400, 18);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 5;
    roundRect(ctx, 340, 150, 600, 400, 18);
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.font = 'bold 44px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, 640, 220);
    ctx.fillStyle = '#3d2b1a';
    ctx.font = '20px sans-serif';
    lines.forEach((line, i) => ctx.fillText(line, 640, 275 + i * 34));
    if (footer) {
      ctx.fillStyle = '#8a5a2b';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText(footer, 640, 510);
    }
  }

  function draw(state, screen, best, opts) {
    opts = opts || {};
    drawBackground(state);
    for (const o of state.obstacles) drawObstacle(o);
    for (const p of state.pickups) if (p.active) drawPickup(p);
    if (screen !== SCREEN_TITLE) drawFarmer(state);
    const blink = state.invulnerableLeft > 0 && Math.floor(state.time * 12) % 2 === 0;
    if (!blink) drawTurkey(state.turkey);

    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) drawHud(state, best);

    if (screen === SCREEN_TITLE) {
      ctx.fillStyle = 'rgba(20,12,6,0.45)';
      ctx.fillRect(0, 0, VIEW.width, VIEW.height);
      // Slim title banner at the top, the yard and the turkey stay visible.
      ctx.fillStyle = 'rgba(30,18,8,0.85)';
      ctx.fillRect(0, 56, VIEW.width, 118);
      ctx.fillStyle = '#f7d774';
      ctx.font = 'bold 62px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('TURKEY ESCAPE', 640, 122);
      ctx.fillStyle = '#fff';
      ctx.font = '22px sans-serif';
      ctx.fillText('Thanksgiving is coming — run, gobble, and do NOT become dinner.', 640, 158);
      ctx.fillStyle = '#fff8e7';
      roundRect(ctx, 300, 300, 680, 220, 16);
      ctx.fill();
      ctx.fillStyle = '#3d2b1a';
      ctx.font = '20px sans-serif';
      ctx.fillText('SPACE / ↑ / CLICK — jump over fences, hay & the dog', 640, 348);
      ctx.fillText('↓ / S — slide under the corn stalks', 640, 384);
      ctx.fillText('Grab corn, pumpkins & golden feathers for points', 640, 420);
      ctx.fillText('Outrun the farmer for 1,500 m — through the kitchen!', 640, 456);
      ctx.fillStyle = '#c0392b';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText('Press SPACE or click to start', 640, 586);
      ctx.fillStyle = '#fff';
      ctx.font = '16px sans-serif';
      ctx.fillText(`Best score: ${best}`, 640, 620);
    }

    if (screen === SCREEN_PAUSED) {
      drawPanel('PAUSED', ['The turkey is catching its breath.', 'The farmer waits. He is patient.'], '#e8892a', 'Press P to keep running');
    }

    if (screen === SCREEN_OVER) {
      drawPanel('CAUGHT!', [
        `The farmer got you at ${Math.floor(state.distance)} m.`,
        `Score: ${state.score}    Best: ${Math.max(best, state.score)}`,
        'Thanksgiving dinner is served… next year, run faster.',
      ], '#c0392b', 'Press R or SPACE to run again');
    }

    if (screen === SCREEN_WIN) {
      drawPanel('ESCAPED!', [
        'You outran the farmer, the dog, the oven and the knife,',
        'and vanished into the autumn woods — free turkey!',
        `Final score: ${state.score}    Best: ${Math.max(best, state.score)}`,
      ], '#4a7a2a', 'Press R or SPACE to run again');
    }

  }

  return { draw };
}
