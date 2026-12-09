// ============================================
// WEIGHT HERO RANK SYSTEM
// ============================================

export type RankName =
  | 'Bronze'
  | 'Silver'
  | 'Gold'
  | 'Platinum'
  | 'Diamond';

export type PlayerRank = {
  name: RankName;

  minimumLevel: number;

  nextRank: RankName | null;

  nextRankLevel: number | null;
};

export type RankThresholds = Record<RankName, number>;

// Lowest rank first. Used to walk the ladder.
export const RANK_ORDER: RankName[] = [
  'Bronze',
  'Silver',
  'Gold',
  'Platinum',
  'Diamond',
];

// ============================================
// OVERALL (PLAYER) RANK THRESHOLDS
// ============================================
//
// Bronze   = Level 1 - 9
// Silver   = Level 10 - 19
// Gold     = Level 20 - 34
// Platinum = Level 35 - 49
// Diamond  = Level 50+
//
// Rough pace at ~550 XP per workout
// (5 exercises x 4 sets):
//
// Silver   ~ 8 workouts    (~3 weeks at 3/week)
// Gold     ~ 35 workouts   (~3 months)
// Platinum ~ 110 workouts  (~8-9 months)
// Diamond  ~ 220 workouts  (~1.5 years)
// ============================================

export const RANK_THRESHOLDS: RankThresholds = {
  Bronze: 1,
  Silver: 10,
  Gold: 20,
  Platinum: 35,
  Diamond: 50,
};

// ============================================
// EXERCISE RANK THRESHOLDS
// ============================================
//
// Exercise levels use the same XP curve as the
// player level, but a single exercise only earns
// ~100-150 XP per session, so its ranks come
// sooner:
//
// Silver   = Level 5   (~8 sessions)
// Gold     = Level 10  (~35 sessions)
// Platinum = Level 15  (~80 sessions)
// Diamond  = Level 20  (~150 sessions)
// ============================================

export const EXERCISE_RANK_THRESHOLDS: RankThresholds = {
  Bronze: 1,
  Silver: 5,
  Gold: 10,
  Platinum: 15,
  Diamond: 20,
};

function toSafeLevel(level: number) {
  return Math.max(1, Math.floor(Number(level) || 1));
}

// ============================================
// GET RANK FROM LEVEL
// ============================================

export function getRankFromLevel(
  level: number,
  thresholds: RankThresholds = RANK_THRESHOLDS
): PlayerRank {
  const safeLevel = toSafeLevel(level);

  let index = 0;

  RANK_ORDER.forEach((name, i) => {
    if (safeLevel >= thresholds[name]) {
      index = i;
    }
  });

  const name = RANK_ORDER[index];
  const nextRank = RANK_ORDER[index + 1] ?? null;

  return {
    name,

    minimumLevel: thresholds[name],

    nextRank,

    nextRankLevel: nextRank ? thresholds[nextRank] : null,
  };
}

export function getExerciseRankFromLevel(level: number): PlayerRank {
  return getRankFromLevel(level, EXERCISE_RANK_THRESHOLDS);
}

// ============================================
// PROGRESS THROUGH CURRENT RANK
// ============================================

export function getRankProgress(
  level: number,
  thresholds: RankThresholds = RANK_THRESHOLDS
) {
  const safeLevel = toSafeLevel(level);

  const rank = getRankFromLevel(safeLevel, thresholds);

  const levelsIntoRank = safeLevel - rank.minimumLevel;

  // Diamond is the highest rank.
  if (rank.nextRankLevel === null) {
    return {
      rank,

      levelsIntoRank,

      levelsNeeded: 0,

      progress: 1,
    };
  }

  const levelsNeeded = rank.nextRankLevel - rank.minimumLevel;

  const progress = levelsNeeded > 0 ? levelsIntoRank / levelsNeeded : 0;

  return {
    rank,

    levelsIntoRank,

    levelsNeeded,

    progress: Math.min(1, Math.max(0, progress)),
  };
}
