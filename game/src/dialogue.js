// The Keeper's Light — every line of dialogue in the game, in one place.
// Mara remembers what has happened: the lines she gives depend on the flags
// the player has set, so talking to her again after progress says something new.

/** Lines Mara gives when the player talks to her, chosen by game state. */
export function maraLines(state) {
  const f = state.flags;
  if (f.radioTuned) {
    return [
      'There. The Halcyon answers, and dawn will bring the oil.',
      'You did well, keeper. The light returns — because of you.',
    ];
  }
  if (f.lanternLit && !f.maraPraisedLight) {
    state.flags.maraPraisedLight = true;
    return [
      'Ah — real light. I had forgotten how warm it looks.',
      'Keep it burning, Wren. The dark out there is patient.',
    ];
  }
  if (f.noteRead) {
    return [
      '87.3, then. The Halcyon listens on that frequency at dawn.',
      'Tune the radio, Wren. Tell them the lamp is dark and we need oil.',
    ];
  }
  if (f.drawerOpen) {
    return [
      'Read the note aloud, child. My eyes are not what they were.',
      'Whatever I wrote down is in there — I always write it down.',
    ];
  }
  if (f.metMara) {
    return [
      'The drawer, child. Whatever I wrote down is in there.',
      'Locked, of course. I keep the key somewhere safe... or did I?',
    ];
  }
  state.flags.metMara = true;
  return [
    "You're late, Wren. The lamp's been dark an hour.",
    'The storm took the light, and my knees took the stairs.',
    "The logbook's in the drawer — locked, of course. I keep the key somewhere safe... or did I?",
  ];
}

/** The note found in the drawer. Reading it sets the radio frequency. */
export const NOTE_LINES = [
  "Mara's note, in a shaky hand: 'Tune the radio to 87.3.'",
  "'The supply ship Halcyon listens on that frequency at dawn.'",
  "'Tell them the lamp is dark. Tell them we need oil.'",
];

/** What the radio says once it is tuned to 87.3. */
export const HALCYON_LINES = [
  '... crackle ... Halcyon answering. We read you, Greyhook Point.',
  "'Lamp dark, oil needed — understood. We reach you at dawn.'",
  "'Hold the light, keeper. Dawn is coming.'",
];

/** One-off lines for the other hotspots and actions. */
export const LINES = {
  drawerLocked: ["Locked. The keyhole is brass, worn smooth."],
  drawerNoKey: ["Locked. It needs a key — a brass one, by the look of it."],
  drawerOpened: ["The key turns. Inside, under the logbook, lies a folded note."],
  radioStatic: ["Only static. I need the right frequency before anyone can hear me."],
  radioTuning: ["The dial creeps... 87.3. The static thins — a voice!"],
  lanternTaken: ["You take the brass lantern. It is heavier than it looks."],
  lanternLit: ["A match flares. The lantern catches, and warm light fills the room."],
  lanternAlreadyLit: ["The lantern burns steady and warm."],
  windowLook: ["Rain lashes the glass. Far out, the lighthouse beam sweeps the dark sea — dark, because its lamp is out."],
  doorLocked: ["The storm howls outside. Best stay in until the light is lit."],
  doorAfter: ["Dawn will open that door. For now, rest, keeper."],
  keyUsedWrong: ["The key does not fit here."],
  matchesUsedWrong: ["Nothing here needs a flame."],
  noteTaken: ["You pocket the note. 87.3 — you will not forget it."],
};
