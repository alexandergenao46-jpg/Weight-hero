import { supabase } from '@/services/supabase';

export type ExerciseProgress = {
  exerciseId: number;

  xp: number;
  level: number;

  weightMax: number;
  repMax: number;

  totalSets: number;
  totalReps: number;
  totalVolume: number;

  rankValue: number;
};

export type PlayerProgress = {
  xp: number;
  level: number;
};

// ============================================
// GET ALL EXERCISE PROGRESSION
// ============================================

export async function getExerciseProgress(): Promise<
  ExerciseProgress[]
> {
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

  const {
    data,
    error,
  } =
    await supabase
      .from(
        'user_exercise_stats'
      )
      .select(`
        exercise_id,
        xp,
        level,
        weight_max,
        rep_max,
        total_sets,
        total_reps,
        total_volume,
        rank_value
      `)
      .eq(
        'user_id',
        user.id
      );

  if (error) {
    throw error;
  }

  return (
    data ?? []
  ).map(
    (row) => ({
      exerciseId:
        Number(
          row.exercise_id
        ),

      xp:
        Number(
          row.xp
        ) || 0,

      level:
        Number(
          row.level
        ) || 1,

      weightMax:
        Number(
          row.weight_max
        ) || 0,

      repMax:
        Number(
          row.rep_max
        ) || 0,

      totalSets:
        Number(
          row.total_sets
        ) || 0,

      totalReps:
        Number(
          row.total_reps
        ) || 0,

      totalVolume:
        Number(
          row.total_volume
        ) || 0,

      rankValue:
        Number(
          row.rank_value
        ) || 0,
    })
  );
}

// ============================================
// GET ONE EXERCISE
// ============================================

export async function getExerciseProgressById(
  exerciseId: number
): Promise<
  ExerciseProgress | null
> {
  const allProgress =
    await getExerciseProgress();

  return (
    allProgress.find(
      (progress) =>
        progress.exerciseId ===
        exerciseId
    ) ?? null
  );
}

// ============================================
// GET PLAYER PROGRESSION
// ============================================

export async function getPlayerProgress(): Promise<PlayerProgress> {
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

  const {
    data,
    error,
  } =
    await supabase
      .from('profiles')
      .select(`
        xp,
        level
      `)
      .eq(
        'user_id',
        user.id
      )
      .single();

  if (error) {
    throw error;
  }

  return {
    xp:
      Number(
        data.xp
      ) || 0,

    level:
      Number(
        data.level
      ) || 1,
  };
}