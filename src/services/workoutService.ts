import { supabase } from '@/services/supabase';

import {
  calculateExerciseWorkoutXp,
  getLevelFromXp,
} from '@/utils/xpSystem';

// ============================================
// TYPES
// ============================================

export type WorkoutSetInput = {
  setNumber: number;
  weight: number;
  reps: number;
  completed: boolean;
};

export type WorkoutExerciseInput = {
  exerciseId: number;
  exerciseName: string;
  sets: WorkoutSetInput[];
};

export type PlanCompletion = {
  planKey: string;
  weekStart: string;
  dayIndex: number;
};

type SaveWorkoutInput = {
  workoutName?: string;

  startTime: Date;
  endTime: Date;

  exercises: WorkoutExerciseInput[];
  planCompletion?: PlanCompletion | null;
};

export type PreviousSet = {
  set_number: number;
  weight: number;
  reps: number;
};

export type ExerciseLibraryItem = {
  exercise_id: number;
  exercise_name: string;
  muscle_group: string;
};

export type ExerciseXpAward = {
  exerciseId: number;
  exerciseName: string;

  xpEarned: number;

  oldXp: number;
  newXp: number;

  oldLevel: number;
  newLevel: number;

  leveledUp: boolean;

  weightPrBroken: boolean;
  repPrBroken: boolean;

  newWeightMax: number;
  newRepMax: number;
};

export type SaveWorkoutResult = {
  workoutId: number;

  totalXpEarned: number;

  oldPlayerXp: number;
  oldPlayerLevel: number;
  playerLeveledUp: boolean;
  playerXp: number;
  playerLevel: number;

  progressionUpdated: boolean;

  exerciseXp: ExerciseXpAward[];
};

// ============================================
// HELPERS
// ============================================

function formatLocalDate(
  date: Date
) {
  const year =
    date.getFullYear();

  const month =
    String(
      date.getMonth() + 1
    ).padStart(
      2,
      '0'
    );

  const day =
    String(
      date.getDate()
    ).padStart(
      2,
      '0'
    );

  return `${year}-${month}-${day}`;
}

// ============================================
// EXERCISE LIBRARY
// ============================================

export async function getExerciseLibrary() {
  const {
    data,
    error,
  } =
    await supabase
      .from('exercises')
      .select(`
        exercise_id,
        exercise_name,
        muscle_group
      `)
      .order(
        'exercise_name',
        {
          ascending: true,
        }
      );

  if (error) {
    throw error;
  }

  return (
    data ??
    []
  ) as ExerciseLibraryItem[];
}

// ============================================
// PREVIOUS EXERCISE SETS
// ============================================

export async function getPreviousExerciseSets(
  exerciseId: number
): Promise<PreviousSet[]> {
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

  /*
    Find this user's most recent
    workout containing the exercise.
  */
  const {
    data,
    error,
  } =
    await supabase
      .from(
        'workout_exercises'
      )
      .select(`
        workout_exercise_id,
        workout_id,

        workouts!inner (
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
          ascending: false,
        }
      )
      .limit(1);

  if (error) {
    throw error;
  }

  const previousWorkout =
    data?.[0];

  if (
    !previousWorkout
  ) {
    return [];
  }

  const rawSets =
    previousWorkout
      .workout_sets ??
    [];

  return rawSets
    .filter(
      (set: any) =>
        set.completed
    )
    .map(
      (
        set: any
      ): PreviousSet => ({
        set_number:
          Number(
            set.set_number
          ),

        weight:
          Number(
            set.weight
          ) || 0,

        reps:
          Number(
            set.reps
          ) || 0,
      })
    )
    .sort(
      (a, b) =>
        a.set_number -
        b.set_number
    );
}

// ============================================
// PROGRESSION / XP
// ============================================

/*
  Server-side XP (anti-cheat).

  Supabase calculates XP from the workout that was
  just saved (see supabase/anti_cheat.sql), so the
  app can't send made-up XP numbers.

  Until that SQL has been run, the database won't
  have award_workout_xp yet, so we fall back to the
  old in-app calculation below.
*/
type WorkoutXpProgression = {
  awards: ExerciseXpAward[];
  totalXpEarned: number;
  oldPlayerXp: number;
  oldPlayerLevel: number;
  playerLeveledUp: boolean;
  playerXp: number;
  playerLevel: number;
};

function isMissingServerXpFunction(error: any) {
  const code = String(error?.code ?? '');
  const message = String(error?.message ?? '');

  return (
    code === 'PGRST202' ||
    code === '42883' ||
    (message.includes('award_workout_xp') &&
      message.toLowerCase().includes('could not find'))
  );
}

async function awardWorkoutXp(
  userId: string,
  workoutId: number,
  exercises: WorkoutExerciseInput[]
): Promise<WorkoutXpProgression> {
  const { data, error } = await supabase.rpc('award_workout_xp', {
    p_workout_id: workoutId,
  });

  if (error) {
    if (isMissingServerXpFunction(error)) {
      console.warn(
        'award_workout_xp not found in Supabase yet. Using in-app XP. Run supabase/anti_cheat.sql to turn on server-side XP.'
      );

      return awardWorkoutXpLegacy(userId, exercises);
    }

    throw error;
  }

  const names = new Map(
    exercises.map((exercise) => [
      Number(exercise.exerciseId),
      exercise.exerciseName,
    ])
  );

  const result = (data ?? {}) as any;

  const awards: ExerciseXpAward[] = (result.awards ?? []).map(
    (award: any) => ({
      exerciseId: Number(award.exerciseId),
      exerciseName: names.get(Number(award.exerciseId)) ?? 'Exercise',
      xpEarned: Number(award.xpEarned) || 0,
      oldXp: Number(award.oldXp) || 0,
      newXp: Number(award.newXp) || 0,
      oldLevel: Number(award.oldLevel) || 1,
      newLevel: Number(award.newLevel) || 1,
      leveledUp: Boolean(award.leveledUp),
      weightPrBroken: Boolean(award.weightPrBroken),
      repPrBroken: Boolean(award.repPrBroken),
      newWeightMax: Number(award.newWeightMax) || 0,
      newRepMax: Number(award.newRepMax) || 0,
    })
  );

  return {
    awards,
    totalXpEarned: Number(result.totalXpEarned) || 0,
    oldPlayerXp: Number(result.oldPlayerXp) || 0,
    oldPlayerLevel: Number(result.oldPlayerLevel) || 1,
    playerLeveledUp: Boolean(result.playerLeveledUp),
    playerXp: Number(result.playerXp) || 0,
    playerLevel: Number(result.playerLevel) || 1,
  };
}

/*
  Old in-app XP calculation. Only used until
  supabase/anti_cheat.sql has been run; after that
  Supabase blocks these writes.
*/
async function awardWorkoutXpLegacy(
  userId: string,
  exercises:
    WorkoutExerciseInput[]
) {
  const { data: previousProfile, error: previousProfileError } = await supabase
    .from('profiles').select('xp,level').eq('user_id', userId).single();
  if (previousProfileError) throw previousProfileError;
  const oldPlayerXp = Number(previousProfile?.xp) || 0;
  const oldPlayerLevel = Number(previousProfile?.level) || 1;
  const exerciseIds =
    exercises.map(
      (exercise) =>
        exercise.exerciseId
    );

  /*
    Read the user's current
    progression for the exercises
    involved in this workout.
  */
  const {
    data:
      existingStats,
    error:
      statsError,
  } =
    await supabase
      .from(
        'user_exercise_stats'
      )
      .select(`
        exercise_id,
        weight_max,
        rep_max,
        rank_value,
        xp,
        level,
        total_sets,
        total_reps,
        total_volume
      `)
      .eq(
        'user_id',
        userId
      )
      .in(
        'exercise_id',
        exerciseIds
      );

  if (statsError) {
    throw statsError;
  }

  const existingMap =
    new Map<
      number,
      any
    >();

  (
    existingStats ?? []
  ).forEach(
    (stat) => {
      existingMap.set(
        Number(
          stat.exercise_id
        ),
        stat
      );
    }
  );

  const rowsToSave:
    any[] = [];

  const awards:
    ExerciseXpAward[] =
    [];

  for (
    const exercise of
    exercises
  ) {
    const current =
      existingMap.get(
        exercise.exerciseId
      );

    const oldXp =
      Number(
        current?.xp
      ) || 0;

    const oldLevel =
      Number(
        current?.level
      ) || 1;

    const previousWeightMax =
      Number(
        current?.weight_max
      ) || 0;

    const previousRepMax =
      Number(
        current?.rep_max
      ) || 0;

    const result =
      calculateExerciseWorkoutXp(
        exercise.sets.map(
          (set) => ({
            weight:
              set.weight,

            reps:
              set.reps,

            completed:
              set.completed,
          })
        ),

        previousWeightMax,
        previousRepMax
      );

    const newXp =
      oldXp +
      result.xpEarned;

    const newLevel =
      getLevelFromXp(
        newXp
      );

    rowsToSave.push({
      user_id:
        userId,

      exercise_id:
        exercise.exerciseId,

      weight_max:
        result.newWeightMax,

      rep_max:
        result.newRepMax,

      /*
        Leave rank_value alone
        for now.

        Chris/Alex can build the
        actual rank system later.
      */
      rank_value:
        Number(
          current?.rank_value
        ) || 0,

      xp:
        newXp,

      level:
        newLevel,

      total_sets:
        (
          Number(
            current?.total_sets
          ) || 0
        ) +
        result.totalSets,

      total_reps:
        (
          Number(
            current?.total_reps
          ) || 0
        ) +
        result.totalReps,

      total_volume:
        (
          Number(
            current?.total_volume
          ) || 0
        ) +
        result.totalVolume,

      updated_at:
        new Date()
          .toISOString(),
    });

    awards.push({
      exerciseId:
        exercise.exerciseId,

      exerciseName:
        exercise.exerciseName,

      xpEarned:
        result.xpEarned,

      oldXp,

      newXp,

      oldLevel,

      newLevel,

      leveledUp:
        newLevel >
        oldLevel,

      weightPrBroken:
        result.weightPrBroken,

      repPrBroken:
        result.repPrBroken,

      newWeightMax:
        result.newWeightMax,

      newRepMax:
        result.newRepMax,
    });
  }

  /*
    Insert new exercise progression
    rows or update existing ones.
  */
  if (
    rowsToSave.length >
    0
  ) {
    const {
      error:
        upsertError,
    } =
      await supabase
        .from(
          'user_exercise_stats'
        )
        .upsert(
          rowsToSave,
          {
            onConflict:
              'user_id,exercise_id',
          }
        );

    if (upsertError) {
      throw upsertError;
    }
  }

  /*
    Rather than blindly adding XP
    to profiles.xp, recalculate the
    player's XP from all exercise XP.

    This keeps overall XP synced with
    the individual exercise records.
  */
  const {
    data:
      allExerciseStats,
    error:
      allStatsError,
  } =
    await supabase
      .from(
        'user_exercise_stats'
      )
      .select('xp')
      .eq(
        'user_id',
        userId
      );

  if (
    allStatsError
  ) {
    throw allStatsError;
  }

  const playerXp =
    (
      allExerciseStats ??
      []
    ).reduce(
      (
        total,
        stat
      ) =>
        total +
        (
          Number(
            stat.xp
          ) || 0
        ),
      0
    );

  const playerLevel =
    getLevelFromXp(
      playerXp
    );

  const {
    error:
      profileError,
  } =
    await supabase
      .from('profiles')
      .update({
        xp:
          playerXp,

        level:
          playerLevel,
      })
      .eq(
        'user_id',
        userId
      ).select('user_id').single();

  if (
    profileError
  ) {
    throw profileError;
  }

  const totalXpEarned =
    awards.reduce(
      (
        total,
        award
      ) =>
        total +
        award.xpEarned,
      0
    );

  return {
    awards,

    totalXpEarned,
    oldPlayerXp,
    oldPlayerLevel,
    playerLeveledUp: playerLevel > oldPlayerLevel,

    playerXp,

    playerLevel,
  };
}

// ============================================
// SAVE WORKOUT
// ============================================

export async function saveWorkout(
  input:
    SaveWorkoutInput
): Promise<SaveWorkoutResult> {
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

  /*
    Only exercises containing at
    least one completed set should
    actually be saved.
  */
  const exercises =
    input.exercises
      .map(
        (exercise) => ({
          ...exercise,

          sets:
            exercise.sets.filter(
              (set) =>
                set.completed
            ),
        })
      )
      .filter(
        (exercise) =>
          exercise.sets
            .length > 0
      );

  if (
    exercises.length ===
    0
  ) {
    throw new Error(
      'There are no completed sets to save.'
    );
  }

  const durationMinutes =
    Math.max(
      0,

      Math.round(
        (
          input.endTime.getTime() -
          input.startTime.getTime()
        ) /
          60000
      )
    );

  let createdWorkoutId:
    number | null =
    null;

  try {
    // ----------------------------------------
    // CREATE WORKOUT
    // ----------------------------------------

    const {
      data:
        workout,
      error:
        workoutError,
    } =
      await supabase
        .from(
          'workouts'
        )
        .insert({
          user_id:
            user.id,

          workout_name:
            input.workoutName ??
            'Workout',

          workout_date:
            formatLocalDate(
              input.startTime
            ),

          start_time:
            input.startTime.toISOString(),

          end_time:
            input.endTime.toISOString(),

          duration_minutes:
            durationMinutes,
        })
        .select(
          'workout_id'
        )
        .single();

    if (
      workoutError
    ) {
      throw workoutError;
    }

    if (!workout) {
      throw new Error(
        'Workout was created but no workout ID was returned.'
      );
    }

    createdWorkoutId =
      Number(
        workout.workout_id
      );

    // ----------------------------------------
    // SAVE EXERCISES + SETS
    // ----------------------------------------

    for (
      let index = 0;
      index <
      exercises.length;
      index++
    ) {
      const exercise =
        exercises[index];

      const {
        data:
          workoutExercise,
        error:
          exerciseError,
      } =
        await supabase
          .from(
            'workout_exercises'
          )
          .insert({
            workout_id:
              createdWorkoutId,

            exercise_id:
              exercise.exerciseId,

            exercise_order:
              index + 1,
          })
          .select(
            'workout_exercise_id'
          )
          .single();

      if (
        exerciseError
      ) {
        throw exerciseError;
      }

      if (
        !workoutExercise
      ) {
        throw new Error(
          `Could not create workout exercise for ${exercise.exerciseName}.`
        );
      }

      const workoutExerciseId =
        Number(
          workoutExercise.workout_exercise_id
        );

      const setRows =
        exercise.sets.map(
          (
            set,
            setIndex
          ) => ({
            workout_exercise_id:
              workoutExerciseId,

            set_number:
              set.setNumber ??
              setIndex +
                1,

            weight:
              set.weight,

            reps:
              set.reps,

            completed:
              true,
          })
        );

      const {
        error:
          setsError,
      } =
        await supabase
          .from(
            'workout_sets'
          )
          .insert(
            setRows
          );

      if (setsError) {
        throw setsError;
      }
    }
    // Mark the planned day only after all completed sets are saved.
    if (input.planCompletion) {
      const { error: planError } = await supabase
        .from('workouts')
        .update({
          plan_key: input.planCompletion.planKey,
          plan_week: input.planCompletion.weekStart,
          plan_day: input.planCompletion.dayIndex,
        })
        .eq('workout_id', createdWorkoutId)
        .eq('user_id', user.id)
        .select('workout_id')
        .single();

      if (planError) throw planError;
    }
  } catch (error) {
    /*
      If workout creation fails
      halfway through, deleting the
      workout cascades to its
      workout_exercises and sets.
    */
    if (
      createdWorkoutId !==
      null
    ) {
      const {
        error:
          cleanupError,
      } =
        await supabase
          .from(
            'workouts'
          )
          .delete()
          .eq(
            'workout_id',
            createdWorkoutId
          );

      if (
        cleanupError
      ) {
        console.error(
          'Workout cleanup failed:',
          cleanupError
        );
      }
    }

    throw error;
  }

  // ==========================================
  // AWARD XP
  // ==========================================
  //
  // The workout is already safely saved at
  // this point.
  //
  // If progression ever has an unexpected
  // issue, we DON'T delete the user's actual
  // workout history.
  // ==========================================

  try {
    const progression =
      await awardWorkoutXp(
        user.id,
        createdWorkoutId!,
        exercises
      );

    console.log(
      'XP awarded:',
      progression
    );

    return {
      workoutId:
        createdWorkoutId!,

      totalXpEarned:
        progression.totalXpEarned,

      oldPlayerXp: progression.oldPlayerXp,
      oldPlayerLevel: progression.oldPlayerLevel,
      playerLeveledUp: progression.playerLeveledUp,
      playerXp:
        progression.playerXp,

      playerLevel:
        progression.playerLevel,

      progressionUpdated:
        true,

      exerciseXp:
        progression.awards,
    };
  } catch (
    progressionError
  ) {
    console.error(
      'Workout saved, but XP update failed:',
      progressionError
    );

    /*
      Important:
      don't tell the rest of the app
      that the workout failed.

      Workout history has already been
      saved successfully.
    */
    return {
      workoutId:
        createdWorkoutId!,

      totalXpEarned:
        0,

      oldPlayerXp: 0,
      oldPlayerLevel: 1,
      playerLeveledUp: false,
      playerXp:
        0,

      playerLevel:
        1,

      progressionUpdated:
        false,

      exerciseXp: [],
    };
  }
}

// ============================================
// WEEKLY WORKOUT PLAN PROGRESS
// ============================================

export function getPlanWeekStart(date: Date = new Date()): string {
  const monday = new Date(date);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return formatLocalDate(monday);
}

export async function getPlanCompletions(
  weekStart: string
): Promise<PlanCompletion[]> {
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!user) return [];

  const { data, error } = await supabase
    .from('workouts')
    .select('plan_key, plan_week, plan_day')
    .eq('user_id', user.id)
    .eq('plan_week', weekStart)
    .not('plan_key', 'is', null)
    .not('plan_day', 'is', null);

  if (error) throw error;

  return (data ?? []).map((row) => ({
    planKey: row.plan_key,
    weekStart: row.plan_week,
    dayIndex: Number(row.plan_day),
  }));
}
