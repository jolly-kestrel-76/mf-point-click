// The screenshot scenes behind ?shot=cover|play|radio|end. Each one sets the
// real game state to a fixed moment — the same flags, inventory and dialogue
// a player would reach by playing — and freezes the clock, so the frame is
// what the game really looks like and the same seed always gives the same frame.

import { LINES, NOTE_LINES, HALCYON_LINES } from './dialogue.js';
import { say } from './world.js';

/** Freeze animations at a fixed moment so the shot is deterministic. */
function freeze(state) {
  state.frozenTime = 2.4;
  state.showHotspotLabels = true;
}

/**
 * Set `state` to the named scene (cover, play, radio or end; any other name
 * is the cover) and return the screen to draw over it.
 */
export function stageShot(name, state) {
  state.screen = 'play';
  state.player.x = 700;
  state.player.facing = -1;
  if (name === 'end') {
    state.flags.radioTuned = true;
    state.flags.noteRead = true;
    state.flags.drawerOpen = true;
    state.flags.lanternTaken = true;
    state.flags.lanternLit = true;
    state.inventory.push({ id: 'lantern', name: 'Brass Lantern' });
    state.inventory.push({ id: 'note', name: 'Torn Note' });
    state.screen = 'end';
    freeze(state);
    return;
  }
  if (name === 'radio') {
    state.flags.metMara = true;
    state.flags.drawerOpen = true;
    state.flags.noteRead = true;
    state.flags.lanternTaken = true;
    state.flags.lanternLit = true;
    state.flags.radioTuned = true;
    state.radioFreq = 87.3;
    state.inventory.push({ id: 'lantern', name: 'Brass Lantern' });
    state.inventory.push({ id: 'note', name: 'Torn Note' });
    say(state, 'Radio', HALCYON_LINES);
    state.player.x = 1090;
    state.player.facing = -1;
    freeze(state);
    return;
  }
  if (name === 'play') {
    state.flags.metMara = true;
    state.flags.drawerOpen = true;
    state.flags.noteRead = true;
    state.flags.lanternTaken = true;
    state.inventory.push({ id: 'lantern', name: 'Brass Lantern' });
    state.inventory.push({ id: 'note', name: 'Torn Note' });
    say(state, 'Note', NOTE_LINES);
    state.player.x = 300;
    state.player.facing = -1;
    freeze(state);
    return;
  }
  // Cover: the first thing a player sees after talking to Mara — the room,
  // both characters, the hotspots labelled, her first line, and the two
  // starting items in the inventory.
  state.flags.metMara = true;
  say(state, 'Mara', ["You're late, Wren. The lamp's been dark an hour."]);
  freeze(state);
}
