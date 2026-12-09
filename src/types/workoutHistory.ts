export type WorkoutSet = {
  set_number: number;
  weight: number | string;
  reps: number;
  completed: boolean;
};

export type ExerciseNameRelation =
  | {
      exercise_name: string;
    }
  | {
      exercise_name: string;
    }[]
  | null;

export type WorkoutExercise = {
  workout_exercise_id: number;
  exercise_id: number;
  exercise_order: number;

  exercise:
    ExerciseNameRelation;

  workout_sets:
    WorkoutSet[];
};

export type WorkoutHistoryItem = {
  workout_id: number;

  workout_name:
    | string
    | null;

  workout_date: string;
  end_time?: string | null;

  duration_minutes:
    | number
    | null;

  workout_exercises:
    WorkoutExercise[];
};

export type StatsRange =
  | 'day'
  | 'week'
  | 'month';

export type ProgressPoint = {
  date: string;
  volume: number;
};

export type WorkoutTotals = {
  sets: number;
  reps: number;
  volume: number;
};

export type SummaryStats = {
  workouts: number;
  sets: number;
  reps: number;
  volume: number;
};