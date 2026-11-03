import { supabase } from '@/services/supabase';

type WorkoutSetInput = {
  setNumber: number;
  weight: number;
  reps: number;
  completed: boolean;
};

type SaveWorkoutInput = {
  exerciseId: number;
  exerciseName: string;
  startTime: Date;
  endTime: Date;
  sets: WorkoutSetInput[];
};

export type PreviousSet = {
  set_number: number;
  weight: number;
  reps: number;
};

function formatLocalDate(date: Date) {
  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, '0');

  const day = String(
    date.getDate()
  ).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

async function getCurrentUserId() {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error) {
    throw error;
  }

  if (!user) {
    throw new Error(
      'No user is currently logged in.'
    );
  }

  return user.id;
}

export async function saveWorkout(
  input: SaveWorkoutInput
) {
  const userId =
    await getCurrentUserId();

  let workoutId: number | null = null;

  try {
    const durationMinutes = Math.max(
      1,
      Math.round(
        (
          input.endTime.getTime() -
          input.startTime.getTime()
        ) / 60000
      )
    );

    // 1. Create workout
    const {
      data: workout,
      error: workoutError,
    } = await supabase
      .from('workouts')
      .insert({
        user_id: userId,

        workout_name:
          input.exerciseName,

        workout_date:
          formatLocalDate(
            input.endTime
          ),

        start_time:
          input.startTime.toISOString(),

        end_time:
          input.endTime.toISOString(),

        duration_minutes:
          durationMinutes,
      })
      .select('workout_id')
      .single();

    if (workoutError) {
      throw workoutError;
    }

    workoutId =
      workout.workout_id;

    // 2. Connect exercise to workout
    const {
      data: workoutExercise,
      error: exerciseError,
    } = await supabase
      .from('workout_exercises')
      .insert({
        workout_id: workoutId,

        exercise_id:
          input.exerciseId,

        exercise_order: 1,
      })
      .select(
        'workout_exercise_id'
      )
      .single();

    if (exerciseError) {
      throw exerciseError;
    }

    // 3. Save completed sets
    const setRows =
      input.sets.map((set) => ({
        workout_exercise_id:
          workoutExercise
            .workout_exercise_id,

        set_number:
          set.setNumber,

        weight:
          set.weight,

        reps:
          set.reps,

        completed:
          set.completed,
      }));

    if (setRows.length > 0) {
      const {
        error: setsError,
      } = await supabase
        .from('workout_sets')
        .insert(setRows);

      if (setsError) {
        throw setsError;
      }
    }

    console.log(
      'Workout saved successfully:',
      workoutId
    );

    return {
      workoutId,
    };
  } catch (error) {
    console.error(
      'Error saving workout:',
      error
    );

    if (workoutId !== null) {
      await supabase
        .from('workouts')
        .delete()
        .eq(
          'workout_id',
          workoutId
        );
    }

    throw error;
  }
}

// ------------------------------------
// Get previous sets for an exercise
// ------------------------------------

export async function getPreviousExerciseSets(
  exerciseId: number
): Promise<PreviousSet[]> {
  const userId =
    await getCurrentUserId();

  // 1. Get this user's workouts,
  // newest first.
  const {
    data: workouts,
    error: workoutError,
  } = await supabase
    .from('workouts')
    .select(
      'workout_id, end_time'
    )
    .eq(
      'user_id',
      userId
    )
    .not(
      'end_time',
      'is',
      null
    )
    .order(
      'end_time',
      {
        ascending: false,
      }
    );

  if (workoutError) {
    throw workoutError;
  }

  if (
    !workouts ||
    workouts.length === 0
  ) {
    return [];
  }

  const workoutIds =
    workouts.map(
      (workout) =>
        workout.workout_id
    );

  // 2. Find which of those workouts
  // contained this exercise.
  const {
    data: exerciseRows,
    error: exerciseError,
  } = await supabase
    .from('workout_exercises')
    .select(`
      workout_exercise_id,
      workout_id
    `)
    .eq(
      'exercise_id',
      exerciseId
    )
    .in(
      'workout_id',
      workoutIds
    );

  if (exerciseError) {
    throw exerciseError;
  }

  if (
    !exerciseRows ||
    exerciseRows.length === 0
  ) {
    return [];
  }

  // Because workouts are already
  // newest -> oldest, find the first
  // workout containing this exercise.
  let previousWorkoutExerciseId:
    number | null = null;

  for (
    const workout
    of workouts
  ) {
    const match =
      exerciseRows.find(
        (row) =>
          row.workout_id ===
          workout.workout_id
      );

    if (match) {
      previousWorkoutExerciseId =
        match.workout_exercise_id;

      break;
    }
  }

  if (
    previousWorkoutExerciseId ===
    null
  ) {
    return [];
  }

  // 3. Get the completed sets
  // from that workout.
  const {
    data: previousSets,
    error: setsError,
  } = await supabase
    .from('workout_sets')
    .select(`
      set_number,
      weight,
      reps
    `)
    .eq(
      'workout_exercise_id',
      previousWorkoutExerciseId
    )
    .eq(
      'completed',
      true
    )
    .order(
      'set_number',
      {
        ascending: true,
      }
    );

  if (setsError) {
    throw setsError;
  }

  return (
    previousSets?.map(
      (set) => ({
        set_number:
          set.set_number,

        weight:
          Number(set.weight),

        reps:
          Number(set.reps),
      })
    ) ?? []
  );
}