// The Keeper's Light — boot, game loop and input. The canvas is a fixed
// 1280x720 stage, scaled to fit the browser window; clicks are mapped back
// into stage coordinates. `?shot=<name>&seed=1` stages a deterministic scene
// for screenshots instead of starting at the title screen.

import { DIALOGUE_BOX, INVENTORY, VIEW, advanceDialogue, clickInventory, clickScene, createWorld, inventorySlotAt, resetWorld, updateHover, updateWorld } from './world.js';
import { render } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const state = createWorld();
window.__game = state; // play-testing hook: inspect state from the console

let scale = 1;
let offsetX = 0;
let offsetY = 0;

function resize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = w;
  canvas.height = h;
  scale = Math.min(w / VIEW.width, h / VIEW.height);
  offsetX = (w - VIEW.width * scale) / 2;
  offsetY = (h - VIEW.height * scale) / 2;
}
window.addEventListener('resize', resize);
resize();

function toStage(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (clientX - rect.left - offsetX) / scale,
    y: (clientY - rect.top - offsetY) / scale,
  };
}

function announce(text) {
  if (status) status.textContent = text;
}

canvas.addEventListener('mousemove', (event) => {
  const p = toStage(event.clientX, event.clientY);
  updateHover(state, p.x, p.y);
  canvas.style.cursor = state.hover ? 'pointer' : 'default';
});

canvas.addEventListener('click', (event) => {
  const p = toStage(event.clientX, event.clientY);
  if (state.screen === 'title') {
    state.screen = 'play';
    announce('The game begins. The lamp is dark. Find a way to call for help.');
    return;
  }
  if (state.screen === 'end') {
    resetWorld(state);
    announce('A new night at Greyhook Point.');
    return;
  }
  if (state.dialogue) {
    advanceDialogue(state);
    return;
  }
  if (p.y >= VIEW.panelY) {
    const slot = inventorySlotAt(p.x, p.y);
    if (slot >= 0) clickInventory(state, slot);
    return;
  }
  clickScene(state, p.x, p.y);
});

window.addEventListener('keydown', (event) => {
  if (event.key === ' ' || event.key === 'Enter') {
    if (state.dialogue) {
      advanceDialogue(state);
      event.preventDefault();
    } else if (state.screen === 'title') {
      state.screen = 'play';
    }
  }
  if (event.key === 'Escape') state.selected = null;
});

// Stage a screenshot scene when the URL asks for one; otherwise title screen.
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  stageShot(shot, state);
} else {
  state.screen = 'title';
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (state.screen === 'play') updateWorld(state, dt);
  ctx.save();
  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);
  // Letterbox the stage on a dark surround.
  ctx.fillStyle = '#14100c';
  ctx.fillRect(-offsetX / scale, -offsetY / scale, canvas.width / scale, canvas.height / scale);
  render(ctx, state);
  ctx.restore();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
