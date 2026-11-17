import { supabase } from '@/services/supabase';

export type ExerciseHistorySet = {
  setNumber: number;
  weight: number;
  reps: number;

  estimatedOneRepMax: number | null;
};

export type ExerciseHistoryEntry = {
  workoutId: number;

  date: string;

  volume: number;

  bestWeight: number;
  bestReps: number;

  estimatedOneRepMax: number | null;

  sets: ExerciseHistorySet[];
};

export type ExerciseDetails = {
  exerciseId: number;

  exerciseName: string;
  muscleGroup: string;

  instructions: string | null;

  gifUrl: string | null;
  videoUrl: string | null;

  xp: number;
  level: number;

  weightMax: number;
  repMax: number;

  totalSets: number;
  totalReps: number;
  totalVolume: number;

  history: ExerciseHistoryEntry[];
};

// ============================================
// ESTIMATED 1RM
// ============================================
//
// Epley formula.
//
// Only sets between 1–12 reps
// are used because high-rep sets
// become too inaccurate for a
// meaningful strength estimate.
// ============================================

function calculateEstimatedOneRepMax(
  weight: number,
  reps: number
): number | null {
  if (
    weight <= 0 ||
    reps < 1 ||
    reps > 12
  ) {
    return null;
  }

  if (reps === 1) {
    return Math.round(
      weight
    );
  }

  return Math.round(
    weight *
      (
        1 +
        reps / 30
      )
  );
}

// ============================================
// GET EXERCISE DETAILS
// ============================================

export async function getExerciseDetails(
  exerciseId: number
): Promise<ExerciseDetails> {
  const {
    data: {
      user,
    },

    error:
      userError,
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

  // ==========================================
  // EXERCISE INFORMATION
  // ==========================================

  const {
    data:
      exercise,

    error:
      exerciseError,
  } =
    await supabase
      .from(
        'exercises'
      )
      .select(`
        exercise_id,
        exercise_name,
        muscle_group,
        instructions,
        gif_url,
        video_url
      `)
      .eq(
        'exercise_id',
        exerciseId
      )
      .single();

  if (exerciseError) {
    throw exerciseError;
  }

  // ==========================================
  // USER EXERCISE PROGRESSION
  // ==========================================

  const {
    data:
      progression,

    error:
      progressionError,
  } =
    await supabase
      .from(
        'user_exercise_stats'
      )
      .select(`
        xp,
        level,
        weight_max,
        rep_max,
        total_sets,
        total_reps,
        total_volume
      `)
      .eq(
        'user_id',
        user.id
      )
      .eq(
        'exercise_id',
        exerciseId
      )
      .maybeSingle();

  if (progressionError) {
    throw progressionError;
  }

  // ==========================================
  // WORKOUT HISTORY
  // ==========================================

  const {
    data:
      workoutRows,

    error:
      historyError,
  } =
    await supabase
      .from(
        'workout_exercises'
      )
      .select(`
        workout_id,
        exercise_id,

        workouts!inner (
          workout_id,
          user_id,
          workout_date,
          start_time
        ),

        workout_sets (
          set_number,
          weight,
          reps,
          completed
        )
      `)
      .eq(
        'exercise_id',
        exerciseId
      )
      .eq(
        'workouts.user_id',
        user.id
      )
      .order(
        'workout_id',
        {
          ascending: true,
        }
      );

  if (historyError) {
    throw historyError;
  }

  // ==========================================
  // FORMAT HISTORY
  // ==========================================

  const history:
    ExerciseHistoryEntry[] =
    (
      workoutRows ?? []
    ).map(
      (
        row: any
      ) => {
        const completedSets =
          (
            row.workout_sets ??
            []
          )
            .filter(
              (
                set: any
              ) =>
                set.completed
            )
            .sort(
              (
                a: any,
                b: any
              ) =>
                Number(
                  a.set_number
                ) -
                Number(
                  b.set_number
                )
            );

        let volume =
          0;

        let bestWeight =
          0;

        let bestReps =
          0;

        let bestEstimatedOneRepMax:
          number | null =
          null;

        const sets:
          ExerciseHistorySet[] =
          completedSets.map(
            (
              set: any
            ) => {
              const weight =
                Number(
                  set.weight
                ) || 0;

              const reps =
                Number(
                  set.reps
                ) || 0;

              const estimatedOneRepMax =
                calculateEstimatedOneRepMax(
                  weight,
                  reps
                );

              volume +=
                weight *
                reps;

              if (
                weight >
                  bestWeight ||
                (
                  weight ===
                    bestWeight &&
                  reps >
                    bestReps
                )
              ) {
                bestWeight =
                  weight;

                bestReps =
                  reps;
              }

              if (
                estimatedOneRepMax !==
                  null &&
                (
                  bestEstimatedOneRepMax ===
                    null ||
                  estimatedOneRepMax >
                    bestEstimatedOneRepMax
                )
              ) {
                bestEstimatedOneRepMax =
                  estimatedOneRepMax;
              }

              return {
                setNumber:
                  Number(
                    set.set_number
                  ),

                weight,

                reps,

                estimatedOneRepMax,
              };
            }
          );

        const workout =
          Array.isArray(
            row.workouts
          )
            ? row.workouts[0]
            : row.workouts;

        return {
          workoutId:
            Number(
              row.workout_id
            ),

          date:
            workout?.workout_date ??
            workout?.start_time ??
            '',

          volume,

          bestWeight,

          bestReps,

          estimatedOneRepMax:
            bestEstimatedOneRepMax,

          sets,
        };
      }
    );

  // ==========================================
  // RETURN
  // ==========================================

  return {
    exerciseId:
      Number(
        exercise.exercise_id
      ),

    exerciseName:
      exercise.exercise_name,

    muscleGroup:
      exercise.muscle_group,

    instructions:
      exercise.instructions ??
      null,

    gifUrl:
      exercise.gif_url ??
      null,

    videoUrl:
      exercise.video_url ??
      null,

    xp:
      Number(
        progression?.xp
      ) || 0,

    level:
      Number(
        progression?.level
      ) || 1,

    weightMax:
      Number(
        progression?.weight_max
      ) || 0,

    repMax:
      Number(
        progression?.rep_max
      ) || 0,

    totalSets:
      Number(
        progression?.total_sets
      ) || 0,

    totalReps:
      Number(
        progression?.total_reps
      ) || 0,

    totalVolume:
      Number(
        progression?.total_volume
      ) || 0,

    history,
  };
}