// ============================================
// MUSCLE GROUP GIFS
// ============================================
//
// One shared list used by the exercise library,
// workout cards, and exercise progress cards.
//
// To add art for a new muscle group:
// 1. Drop the GIF in assets/gifs/
// 2. Add a line to MUSCLE_GROUP_GIFS below using
//    the exact muscle_group name from Supabase.
// ============================================

export const MUSCLE_GROUP_GIFS: Record<string, any> = {
  // Chest
  'Upper Chest': require('../../assets/gifs/upperchest.gif'),
  'Lower Chest': require('../../assets/gifs/lowerchest.gif'),

  // Shoulders
  'Front Delts': require('../../assets/gifs/frontdelts.gif'),
  'Middle Delt': require('../../assets/gifs/middledelt.gif'),
  'Rear Delt': require('../../assets/gifs/reardelt.gif'),

  // Arms
  Biceps: require('../../assets/gifs/biceps.gif'),
  Forearms: require('../../assets/gifs/forearms.gif'),
  Triceps: require('../../assets/gifs/triceps.gif'),

  // Core
  Abs: require('../../assets/gifs/abs.gif'),
  Obliques: require('../../assets/gifs/obliques.gif'),

  // Back
  Traps: require('../../assets/gifs/traps.gif'),
  'Upper Back': require('../../assets/gifs/upperback.gif'),
  Lats: require('../../assets/gifs/lats.gif'),

  // Legs
  Glutes: require('../../assets/gifs/glutes.gif'),
  Hamstrings: require('../../assets/gifs/hamstrings.gif'),
  Calves: require('../../assets/gifs/calves.gif'),
  Quads: require('../../assets/gifs/quads.gif'),
};

// Other spellings that should reuse an existing GIF.
const ALIASES: Record<string, string> = {
  chest: 'Upper Chest',

  'front delt': 'Front Delts',
  'middle delts': 'Middle Delt',
  'side delt': 'Middle Delt',
  'side delts': 'Middle Delt',
  'rear delts': 'Rear Delt',
  shoulders: 'Front Delts',

  bicep: 'Biceps',
  forearm: 'Forearms',
  tricep: 'Triceps',

  core: 'Abs',
  abdominals: 'Abs',
  oblique: 'Obliques',

  trap: 'Traps',
  back: 'Upper Back',
  lat: 'Lats',

  glute: 'Glutes',
  hamstring: 'Hamstrings',
  calf: 'Calves',
  quadriceps: 'Quads',
};

// Normalize muscle group names.
const normalize = (name: string) =>
  String(name ?? '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');

// Create a shared lookup table.
const LOOKUP = new Map<string, any>();

Object.entries(MUSCLE_GROUP_GIFS).forEach(([name, gif]) => {
  LOOKUP.set(normalize(name), gif);
});

Object.entries(ALIASES).forEach(([alias, target]) => {
  LOOKUP.set(normalize(alias), MUSCLE_GROUP_GIFS[target]);
});

const warnedMissing = new Set<string>();

/*
  Returns the GIF for a muscle group, or null if
  there is no art yet. In development it logs each
  missing group once so it's easy to see what
  still needs a GIF.
*/
export function getMuscleGroupGif(muscleGroup: string): any | null {
  const gif = LOOKUP.get(normalize(muscleGroup)) ?? null;

  if (!gif && __DEV__ && muscleGroup && !warnedMissing.has(muscleGroup)) {
    warnedMissing.add(muscleGroup);
    console.warn(`[Weight Hero] No GIF yet for muscle group: "${muscleGroup}"`);
  }

  return gif;
}