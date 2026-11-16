// ============================================
// WEIGHT HERO RANK SYSTEM
// ============================================

export type RankName =
  | 'Bronze'
  | 'Silver'
  | 'Gold'
  | 'Diamond';

export type PlayerRank = {
  name: RankName;

  minimumLevel: number;

  nextRank: RankName | null;

  nextRankLevel: number | null;
};

// ============================================
// RANK THRESHOLDS
// ============================================
//
// Bronze  = Level 1 - 9
// Silver  = Level 10 - 19
// Gold    = Level 20 - 34
// Diamond = Level 35+
//
// We can rebalance these later without
// changing the UI.
// ============================================

export const RANK_THRESHOLDS = {
  Bronze: 1,
  Silver: 10,
  Gold: 20,
  Diamond: 35,
} as const;

// ============================================
// GET RANK FROM PLAYER LEVEL
// ============================================

export function getRankFromLevel(
  level: number
): PlayerRank {
  const safeLevel =
    Math.max(
      1,
      Math.floor(
        Number(level) || 1
      )
    );

  if (
    safeLevel >=
    RANK_THRESHOLDS.Diamond
  ) {
    return {
      name: 'Diamond',

      minimumLevel:
        RANK_THRESHOLDS.Diamond,

      nextRank: null,

      nextRankLevel: null,
    };
  }

  if (
    safeLevel >=
    RANK_THRESHOLDS.Gold
  ) {
    return {
      name: 'Gold',

      minimumLevel:
        RANK_THRESHOLDS.Gold,

      nextRank: 'Diamond',

      nextRankLevel:
        RANK_THRESHOLDS.Diamond,
    };
  }

  if (
    safeLevel >=
    RANK_THRESHOLDS.Silver
  ) {
    return {
      name: 'Silver',

      minimumLevel:
        RANK_THRESHOLDS.Silver,

      nextRank: 'Gold',

      nextRankLevel:
        RANK_THRESHOLDS.Gold,
    };
  }

  return {
    name: 'Bronze',

    minimumLevel:
      RANK_THRESHOLDS.Bronze,

    nextRank: 'Silver',

    nextRankLevel:
      RANK_THRESHOLDS.Silver,
  };
}

// ============================================
// PROGRESS THROUGH CURRENT RANK
// ============================================

export function getRankProgress(
  level: number
) {
  const safeLevel =
    Math.max(
      1,
      Math.floor(
        Number(level) || 1
      )
    );

  const rank =
    getRankFromLevel(
      safeLevel
    );

  /*
    Diamond is currently our
    highest rank.
  */
  if (
    rank.nextRankLevel ===
    null
  ) {
    return {
      rank,

      levelsIntoRank:
        safeLevel -
        rank.minimumLevel,

      levelsNeeded: 0,

      progress: 1,
    };
  }

  const levelsIntoRank =
    safeLevel -
    rank.minimumLevel;

  const levelsNeeded =
    rank.nextRankLevel -
    rank.minimumLevel;

  const progress =
    levelsNeeded > 0
      ? levelsIntoRank /
        levelsNeeded
      : 0;

  return {
    rank,

    levelsIntoRank,

    levelsNeeded,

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