// The Keeper's Light — game state, hotspots, and the puzzle chain.
// The whole mystery is a short chain: talk to Mara, unlock the drawer with
// the brass key, read the note, tune the radio to 87.3, and the ending plays.

import { HALCYON_LINES, LINES, NOTE_LINES, maraLines } from './dialogue.js';

export const VIEW = { width: 1280, height: 720, floorY: 505, panelY: 560 };

/** The inventory strip: four slots in the bottom panel, right of the dialogue box. */
export const INVENTORY = { x: 876, y: 572, slot: 88, gap: 12, count: 4 };

/** The dialogue box in the bottom panel. */
export const DIALOGUE_BOX = { x: 16, y: 572, w: 844, h: 136 };

/**
 * Hotspots in the scene. Each has a label, a rectangle to click, the floor
 * position the player walks to before acting, and a sparkle anchor so the
 * player can see at a glance that it can be used.
 */
export const HOTSPOTS = [
  { id: 'door', label: 'Door', rect: { x: 40, y: 180, w: 100, h: 325 }, approachX: 100, sparkle: { x: 90, y: 220 } },
  { id: 'drawer', label: 'Drawer', rect: { x: 170, y: 300, w: 130, h: 120 }, approachX: 235, sparkle: { x: 235, y: 315 } },
  { id: 'mara', label: 'Mara', rect: { x: 470, y: 290, w: 150, h: 215 }, approachX: 650, sparkle: { x: 545, y: 300 } },
  { id: 'window', label: 'Window', rect: { x: 640, y: 60, w: 240, h: 220 }, approachX: 760, sparkle: { x: 760, y: 90 } },
  { id: 'radio', label: 'Radio', rect: { x: 900, y: 300, w: 160, h: 110 }, approachX: 980, sparkle: { x: 980, y: 315 } },
  { id: 'lantern', label: 'Lantern', rect: { x: 1100, y: 300, w: 140, h: 110 }, approachX: 1170, sparkle: { x: 1170, y: 315 } },
];

const WALK_SPEED = 260;

export function createWorld() {
  return {
    screen: 'title', // title | play | end
    time: 0,
    frozenTime: null, // set by ?shot staging so screenshots are deterministic
    player: { x: 640, targetX: null, facing: 1, moving: false, bob: 0 },
    flags: {
      metMara: false,
      drawerOpen: false,
      noteRead: false,
      lanternTaken: false,
      lanternLit: false,
      radioTuned: false,
      maraPraisedLight: false,
    },
    inventory: [
      { id: 'key', name: 'Brass Key' },
      { id: 'matches', name: 'Matches' },
    ],
    selected: null, // inventory id selected for "use on" actions
    dialogue: null, // { speaker, lines, index }
    afterDialogue: null, // run once the dialogue box closes
    tuning: null, // { t, duration } while the radio dial sweeps
    radioFreq: 0,
    pendingAction: null, // { id } run when the player reaches the hotspot
    showHotspotLabels: false, // forced on for screenshots
    hover: null, // { kind: 'hotspot'|'item'|'floor', id?, label? }
    mouse: { x: 0, y: 0 },
  };
}

/** The current objective, shown at the top of the scene. */
export function objectiveText(state) {
  const f = state.flags;
  if (f.radioTuned) return 'The Halcyon is coming. Dawn will bring the light.';
  if (f.noteRead) return 'Tune the radio to 87.3.';
  if (f.drawerOpen) return 'Read the note from the drawer.';
  if (f.metMara) return 'The logbook is in the drawer. Find the key.';
  return 'The lamp is dark. Find a way to call for help.';
}

/** Open a dialogue box; `after` runs once the last line is dismissed. */
export function say(state, speaker, lines, after = null) {
  state.dialogue = { speaker, lines: lines.slice(), index: 0 };
  state.afterDialogue = after;
}

/** Advance the dialogue box; returns true when a line was showing. */
export function advanceDialogue(state) {
  const d = state.dialogue;
  if (!d) return false;
  d.index += 1;
  if (d.index >= d.lines.length) {
    state.dialogue = null;
    const after = state.afterDialogue;
    state.afterDialogue = null;
    if (after) after(state);
  }
  return true;
}

export function hotspotAt(state, x, y) {
  for (const h of HOTSPOTS) {
    if (h.id === 'lantern' && state.flags.lanternTaken) continue;
    const r = h.rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return h;
  }
  return null;
}

export function inventorySlotAt(x, y) {
  for (let i = 0; i < INVENTORY.count; i += 1) {
    const sx = INVENTORY.x + i * (INVENTORY.slot + INVENTORY.gap);
    if (x >= sx && x <= sx + INVENTORY.slot && y >= INVENTORY.y && y <= INVENTORY.y + INVENTORY.slot) return i;
  }
  return -1;
}

function hasItem(state, id) {
  return state.inventory.some((item) => item.id === id);
}

function addItem(state, item) {
  if (!hasItem(state, item.id) && state.inventory.length < INVENTORY.count) state.inventory.push(item);
}

function walkTo(state, x) {
  state.player.targetX = Math.max(80, Math.min(1230, x));
}

function startAction(state, hotspot) {
  walkTo(state, hotspot.approachX);
  state.pendingAction = { id: hotspot.id };
}

/** What happens when the player reaches a hotspot and acts on it. */
function doAction(state, id) {
  const f = state.flags;
  if (id === 'mara') {
    say(state, 'Mara', maraLines(state));
    return;
  }
  if (id === 'drawer') {
    if (!f.drawerOpen) {
      if (state.selected === 'key') {
        f.drawerOpen = true;
        state.selected = null;
        say(state, 'Wren', LINES.drawerOpened, (s) => {
          s.flags.noteRead = true;
          addItem(s, { id: 'note', name: 'Torn Note' });
          say(s, 'Note', NOTE_LINES);
        });
      } else if (state.selected) {
        say(state, 'Wren', LINES.keyUsedWrong);
      } else {
        say(state, 'Wren', LINES.drawerLocked);
      }
      return;
    }
    if (!f.noteRead) {
      f.noteRead = true;
      addItem(state, { id: 'note', name: 'Torn Note' });
      say(state, 'Note', NOTE_LINES);
      return;
    }
    say(state, 'Wren', ['The drawer stands open. The logbook says only: lamp dark, oil low.']);
    return;
  }
  if (id === 'radio') {
    if (state.selected) {
      say(state, 'Wren', LINES.matchesUsedWrong);
      return;
    }
    if (f.radioTuned) {
      say(state, 'Radio', ["'Halcyon answering. We reach you at dawn. Hold the light.'"]);
      return;
    }
    if (!f.noteRead) {
      say(state, 'Wren', LINES.radioStatic);
      return;
    }
    state.tuning = { t: 0, duration: 1.6 };
    say(state, 'Wren', LINES.radioTuning);
    return;
  }
  if (id === 'lantern') {
    if (f.lanternTaken) return;
    f.lanternTaken = true;
    addItem(state, { id: 'lantern', name: 'Brass Lantern' });
    say(state, 'Wren', LINES.lanternTaken);
    return;
  }
  if (id === 'window') {
    say(state, 'Wren', LINES.windowLook);
    return;
  }
  if (id === 'door') {
    say(state, 'Wren', f.radioTuned ? LINES.doorAfter : LINES.doorLocked);
  }
}

/** A click on the scene (not the bottom panel): hotspot, or walk to the floor. */
export function clickScene(state, x, y) {
  if (state.screen !== 'play') return;
  if (state.tuning) return;
  const hotspot = hotspotAt(state, x, y);
  if (hotspot) {
    startAction(state, hotspot);
    return;
  }
  if (y > 420 && y < VIEW.panelY) {
    state.pendingAction = null;
    walkTo(state, x);
  }
}

/** A click on an inventory slot: select the item, or use it on another item. */
export function clickInventory(state, slot) {
  if (state.screen !== 'play' || state.dialogue || state.tuning) return;
  const item = state.inventory[slot];
  if (!item) return;
  if (state.selected === 'matches' && item.id === 'lantern') {
    if (state.flags.lanternLit) {
      say(state, 'Wren', LINES.lanternAlreadyLit);
    } else {
      state.flags.lanternLit = true;
      state.selected = null;
      say(state, 'Wren', LINES.lanternLit);
    }
    return;
  }
  if (state.selected === 'key' && item.id === 'note') {
    state.selected = null;
    say(state, 'Note', NOTE_LINES);
    return;
  }
  state.selected = state.selected === item.id ? null : item.id;
}

/** Hover info for the cursor and the label near the mouse. */
export function updateHover(state, x, y) {
  state.mouse = { x, y };
  if (state.screen !== 'play') {
    state.hover = null;
    return;
  }
  if (y >= VIEW.panelY) {
    const slot = inventorySlotAt(x, y);
    if (slot >= 0 && state.inventory[slot]) {
      state.hover = { kind: 'item', id: state.inventory[slot].id, label: state.inventory[slot].name };
      return;
    }
    state.hover = null;
    return;
  }
  const hotspot = hotspotAt(state, x, y);
  if (hotspot) {
    const label = state.selected
      ? `Use ${itemName(state, state.selected)} on ${hotspot.label}`
      : hotspot.label;
    state.hover = { kind: 'hotspot', id: hotspot.id, label };
    return;
  }
  state.hover = y > 420 ? { kind: 'floor', label: 'Walk here' } : null;
}

function itemName(state, id) {
  const item = state.inventory.find((i) => i.id === id);
  return item ? item.name : id;
}

/** Per-frame update: walking, the radio tuning sweep, and the clock. */
export function updateWorld(state, dt) {
  state.time += dt;
  const p = state.player;
  if (p.targetX !== null) {
    const dx = p.targetX - p.x;
    const step = WALK_SPEED * dt;
    if (Math.abs(dx) <= step) {
      p.x = p.targetX;
      p.targetX = null;
      p.moving = false;
      const action = state.pendingAction;
      state.pendingAction = null;
      if (action) doAction(state, action.id);
    } else {
      p.x += Math.sign(dx) * step;
      p.facing = Math.sign(dx);
      p.moving = true;
      p.bob += dt * 10;
    }
  }
  if (state.tuning) {
    state.tuning.t += dt;
    const k = Math.min(1, state.tuning.t / state.tuning.duration);
    state.radioFreq = 87.3 * k;
    if (k >= 1) {
      state.tuning = null;
      state.flags.radioTuned = true;
      state.radioFreq = 87.3;
      say(state, 'Radio', HALCYON_LINES, (s) => {
        s.screen = 'end';
      });
    }
  }
}

/** Reset to a fresh game (used by "play again" on the ending screen). */
export function resetWorld(state) {
  const fresh = createWorld();
  fresh.screen = 'play';
  Object.assign(state, fresh);
}
