import { supabase } from '@/services/supabase';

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

type SaveWorkoutInput = {
  workoutName?: string;
  startTime: Date;
  endTime: Date;
  exercises: WorkoutExerciseInput[];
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

export async function getExerciseLibrary(): Promise<
  ExerciseLibraryItem[]
> {
  const { data, error } =
    await supabase
      .from('exercises')
      .select(`
        exercise_id,
        exercise_name,
        muscle_group
      `)
      .order('muscle_group')
      .order('exercise_name');

  if (error) {
    throw error;
  }

  return data ?? [];
}

export async function saveWorkout(
  input: SaveWorkoutInput
) {
  const userId =
    await getCurrentUserId();

  /*
    Only save exercises that actually
    have completed sets.
  */
  const completedExercises =
    input.exercises
      .map((exercise) => ({
        ...exercise,

        sets:
          exercise.sets.filter(
            (set) =>
              set.completed
          ),
      }))
      .filter(
        (exercise) =>
          exercise.sets.length >
          0
      );

  if (
    completedExercises.length ===
    0
  ) {
    throw new Error(
      'Complete at least one set before saving the workout.'
    );
  }

  let workoutId:
    | number
    | null = null;

  try {
    const durationMinutes =
      Math.max(
        1,
        Math.round(
          (input.endTime.getTime() -
            input.startTime.getTime()) /
            60000
        )
      );

    let workoutName =
      input.workoutName?.trim();

    if (!workoutName) {
      if (
        completedExercises.length ===
        1
      ) {
        workoutName =
          completedExercises[0]
            .exerciseName;
      } else {
        workoutName = `${
          completedExercises[0]
            .exerciseName
        } + ${
          completedExercises.length -
          1
        } more`;
      }
    }

    /*
      Create one workout row.
    */
    const {
      data: workout,
      error: workoutError,
    } = await supabase
      .from('workouts')
      .insert({
        user_id: userId,

        workout_name:
          workoutName,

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

    /*
      Each exercise gets its own
      workout_exercises row.
    */
    for (
      let exerciseIndex = 0;
      exerciseIndex <
      completedExercises.length;
      exerciseIndex++
    ) {
      const exercise =
        completedExercises[
          exerciseIndex
        ];

      const {
        data:
          workoutExercise,
        error:
          workoutExerciseError,
      } = await supabase
        .from(
          'workout_exercises'
        )
        .insert({
          workout_id:
            workoutId,

          exercise_id:
            exercise.exerciseId,

          exercise_order:
            exerciseIndex + 1,
        })
        .select(
          'workout_exercise_id'
        )
        .single();

      if (
        workoutExerciseError
      ) {
        throw workoutExerciseError;
      }

      const setRows =
        exercise.sets.map(
          (set, index) => ({
            workout_exercise_id:
              workoutExercise.workout_exercise_id,

            set_number:
              index + 1,

            weight:
              set.weight,

            reps:
              set.reps,

            completed: true,
          })
        );

      if (
        setRows.length > 0
      ) {
        const {
          error: setsError,
        } = await supabase
          .from(
            'workout_sets'
          )
          .insert(setRows);

        if (setsError) {
          throw setsError;
        }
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

    /*
      If something fails after the
      workout was created, delete
      the workout.

      Your cascade rules should
      remove its exercises/sets too.
    */
    if (
      workoutId !== null
    ) {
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

export async function getPreviousExerciseSets(
  exerciseId: number
): Promise<PreviousSet[]> {
  const userId =
    await getCurrentUserId();

  /*
    Find this user's workouts
    newest first.
  */
  const {
    data: workouts,
    error: workoutError,
  } = await supabase
    .from('workouts')
    .select(`
      workout_id,
      end_time
    `)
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

  /*
    Find every instance of the
    requested exercise in those
    workouts.
  */
  const {
    data: exerciseRows,
    error: exerciseError,
  } = await supabase
    .from(
      'workout_exercises'
    )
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

  let previousWorkoutExerciseId:
    | number
    | null = null;

  /*
    workouts is already sorted
    newest -> oldest.
  */
  for (
    const workout of workouts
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
          Number(
            set.weight
          ),

        reps:
          Number(
            set.reps
          ),
      })
    ) ?? []
  );
}