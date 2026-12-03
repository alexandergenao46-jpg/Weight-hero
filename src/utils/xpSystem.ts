// ============================================
// WEIGHT HERO PRO+ XP SYSTEM
// ============================================

export type XpSetInput = {
  weight: number;
  reps: number;
  completed?: boolean;
};

export type ExerciseXpResult = {
  xpEarned: number;

  totalSets: number;
  totalReps: number;
  totalVolume: number;

  newWeightMax: number;
  newRepMax: number;

  weightPrBroken: boolean;
  repPrBroken: boolean;

  weightPrBonus: number;
  repPrBonus: number;
};

// --------------------------------------------
// XP SETTINGS
// --------------------------------------------

// Every completed set gives XP
export const BASE_SET_XP = 10;

// 100 lb of set volume = 1 extra XP
//
// Example:
// 185 lb × 8 reps = 1,480 volume
// 1,480 / 100 = 14 bonus XP
export const VOLUME_PER_XP = 100;

// Prevent extremely heavy/high-rep sets
// from giving ridiculous amounts of XP.
export const MAX_VOLUME_BONUS_PER_SET = 40;

// Personal record bonuses
export const WEIGHT_PR_BONUS = 25;
export const REP_PR_BONUS = 15;

// --------------------------------------------
// FAIR-PLAY LIMITS
// --------------------------------------------
//
// These must match the award_workout_xp
// function in supabase/anti_cheat.sql, which is
// what actually awards XP once that SQL is run.

// A set only counts if it has 1-100 reps...
export const MIN_REPS_PER_SET = 1;
export const MAX_REPS_PER_SET = 100;

// ...and a weight between 0 (bodyweight) and 1,500 lb.
export const MAX_WEIGHT_PER_SET = 1500;

// Only the first 10 valid sets of an exercise
// in one workout earn XP. Stops "add 50 empty
// sets" farming.
export const MAX_XP_SETS_PER_EXERCISE = 10;

export function isValidXpSet(
  weight: number,
  reps: number
) {
  const w = Number(weight);
  const r = Number(reps);

  return (
    Number.isFinite(w) &&
    Number.isFinite(r) &&
    w >= 0 &&
    w <= MAX_WEIGHT_PER_SET &&
    r >= MIN_REPS_PER_SET &&
    r <= MAX_REPS_PER_SET
  );
}

// --------------------------------------------
// SET XP
// --------------------------------------------

export function calculateSetXp(
  weight: number,
  reps: number
) {
  const safeWeight =
    Math.max(
      0,
      Number(weight) || 0
    );

  const safeReps =
    Math.max(
      0,
      Number(reps) || 0
    );

  const volume =
    safeWeight *
    safeReps;

  const volumeBonus =
    Math.min(
      MAX_VOLUME_BONUS_PER_SET,
      Math.floor(
        volume /
          VOLUME_PER_XP
      )
    );

  return (
    BASE_SET_XP +
    volumeBonus
  );
}

// --------------------------------------------
// EXERCISE XP FOR ONE WORKOUT
// --------------------------------------------

export function calculateExerciseWorkoutXp(
  sets: XpSetInput[],
  previousWeightMax = 0,
  previousRepMax = 0
): ExerciseXpResult {
  const completedSets =
    sets
      .filter(
        (set) =>
          set.completed !==
            false &&
          isValidXpSet(
            set.weight,
            set.reps
          )
      )
      .slice(
        0,
        MAX_XP_SETS_PER_EXERCISE
      );

  let xpEarned = 0;

  let totalReps = 0;
  let totalVolume = 0;

  let workoutWeightMax = 0;
  let workoutRepMax = 0;

  completedSets.forEach(
    (set) => {
      const weight =
        Math.max(
          0,
          Number(
            set.weight
          ) || 0
        );

      const reps =
        Math.max(
          0,
          Number(
            set.reps
          ) || 0
        );

      xpEarned +=
        calculateSetXp(
          weight,
          reps
        );

      totalReps += reps;

      totalVolume +=
        weight * reps;

      workoutWeightMax =
        Math.max(
          workoutWeightMax,
          weight
        );

      workoutRepMax =
        Math.max(
          workoutRepMax,
          reps
        );
    }
  );

  // ------------------------------------------
  // PR CHECKS
  // ------------------------------------------

  const weightPrBroken =
    workoutWeightMax >
    previousWeightMax;

  const repPrBroken =
    workoutRepMax >
    previousRepMax;

  const weightPrBonus =
    weightPrBroken
      ? WEIGHT_PR_BONUS
      : 0;

  const repPrBonus =
    repPrBroken
      ? REP_PR_BONUS
      : 0;

  xpEarned +=
    weightPrBonus +
    repPrBonus;

  return {
    xpEarned,

    totalSets:
      completedSets.length,

    totalReps,

    totalVolume,

    newWeightMax:
      Math.max(
        previousWeightMax,
        workoutWeightMax
      ),

    newRepMax:
      Math.max(
        previousRepMax,
        workoutRepMax
      ),

    weightPrBroken,

    repPrBroken,

    weightPrBonus,

    repPrBonus,
  };
}

// ============================================
// LEVEL SYSTEM
// ============================================
//
// Total XP required:
//
// Level 1 = 0 XP
// Level 2 = 100 XP
// Level 3 = 300 XP
// Level 4 = 600 XP
// Level 5 = 1,000 XP
// Level 6 = 1,500 XP
//
// Each level takes slightly more XP
// than the previous one.
//
// XP needed from:
// Level 1 → 2 = 100
// Level 2 → 3 = 200
// Level 3 → 4 = 300
// Level 4 → 5 = 400
// etc.
//
// Formula:
// 50 × (level - 1) × level
// ============================================

export function getXpRequiredForLevel(
  level: number
) {
  const safeLevel =
    Math.max(
      1,
      Math.floor(level)
    );

  return (
    50 *
    (safeLevel - 1) *
    safeLevel
  );
}

// --------------------------------------------
// FIND LEVEL FROM TOTAL XP
// --------------------------------------------

export function getLevelFromXp(
  totalXp: number
) {
  const xp =
    Math.max(
      0,
      Number(totalXp) ||
        0
    );

  /*
    Inverse of:

    XP =
    50 × (level - 1) × level
  */

  const completedLevels =
    Math.floor(
      (
        -1 +
        Math.sqrt(
          1 +
            0.08 * xp
        )
      ) / 2
    );

  return (
    completedLevels +
    1
  );
}

// --------------------------------------------
// LEVEL PROGRESS
// --------------------------------------------

export function getLevelProgress(
  totalXp: number
) {
  const xp =
    Math.max(
      0,
      Number(totalXp) ||
        0
    );

  const level =
    getLevelFromXp(
      xp
    );

  const currentLevelXp =
    getXpRequiredForLevel(
      level
    );

  const nextLevelXp =
    getXpRequiredForLevel(
      level + 1
    );

  const xpIntoLevel =
    xp -
    currentLevelXp;

  const xpNeededForLevel =
    nextLevelXp -
    currentLevelXp;

  const progress =
    xpNeededForLevel >
    0
      ? xpIntoLevel /
        xpNeededForLevel
      : 0;

  return {
    level,

    totalXp: xp,

    currentLevelXp,

    nextLevelXp,

    xpIntoLevel,

    xpNeededForLevel,

    progress:
      Math.min(
        1,
        Math.max(
          0,
          progress
        )
      ),
  };
}

// ============================================
// XP BAR SPRITE STEP
// ============================================
//
// Your XP bar image has states approximately:
//
// 0%
// 10%
// 20%
// 30%
// 40%
// 50%
// 60%
// 70%
// 80%
// 90%
// 100%
//
// This converts level progress into
// a number from 0 through 10.
// ============================================

export function getXpBarStep(
  totalXp: number
) {
  const {
    progress,
  } =
    getLevelProgress(
      totalXp
    );

  return Math.min(
    10,
    Math.max(
      0,
      Math.round(
        progress * 10
      )
    )
  );
}