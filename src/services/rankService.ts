import { supabase } from '@/services/supabase';
import {
    getRankFromLevel,
    type RankName,
} from '@/utils/rankSystem';

// ============================================
// TYPES
// ============================================

export type RankedPlayer = {
  userId: string;

  username: string;

  xp: number;
  level: number;

  placement: number;

  rankName: RankName;

  isCurrentUser: boolean;
};

export type LeaderboardData = {
  currentPlayer: RankedPlayer | null;

  players: RankedPlayer[];
};

// ============================================
// GET XP LEADERBOARD
// ============================================

export async function getLeaderboard(): Promise<LeaderboardData> {
  const {
    data: {
      user,
    },
    error: userError,
  } =
    await supabase.auth.getUser();

  if (userError) {
    throw userError;
  }

  if (!user) {
    throw new Error(
      'No user is currently logged in.'
    );
  }

  /*
    Load players ordered by
    overall XP.

    We ONLY use information from
    profiles here:

    username
    xp
    level

    No emails or private auth
    information are exposed.
  */
  const {
    data,
    error,
  } =
    await supabase
      .from('profiles')
      .select(`
        user_id,
        username,
        xp,
        level
      `)
      .order(
        'xp',
        {
          ascending: false,
        }
      )
      .order(
        'level',
        {
          ascending: false,
        }
      );

  if (error) {
    throw error;
  }

  const players: RankedPlayer[] =
    (data ?? []).map(
      (
        profile,
        index
      ) => {
        const level =
          Number(
            profile.level
          ) || 1;

        const rank =
          getRankFromLevel(
            level
          );

        return {
          userId:
            profile.user_id,

          username:
            profile.username ||
            'Player',

          xp:
            Number(
              profile.xp
            ) || 0,

          level,

          placement:
            index + 1,

          rankName:
            rank.name,

          isCurrentUser:
            profile.user_id ===
            user.id,
        };
      }
    );

  const currentPlayer =
    players.find(
      (player) =>
        player.isCurrentUser
    ) ?? null;

  return {
    currentPlayer,
    players,
  };
}

// ============================================
// GET PLAYERS NEAR CURRENT USER
// ============================================

export async function getNearbyLeaderboard(
  radius = 2
): Promise<LeaderboardData> {
  const leaderboard =
    await getLeaderboard();

  if (
    !leaderboard.currentPlayer
  ) {
    return {
      currentPlayer: null,
      players: [],
    };
  }

  const currentIndex =
    leaderboard.players.findIndex(
      (player) =>
        player.isCurrentUser
    );

  const start =
    Math.max(
      0,
      currentIndex - radius
    );

  const end =
    Math.min(
      leaderboard.players.length,
      currentIndex +
        radius +
        1
    );

  return {
    currentPlayer:
      leaderboard.currentPlayer,

    players:
      leaderboard.players.slice(
        start,
        end
      ),
  };
}