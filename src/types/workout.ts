export type WorkoutSetInput = {
  setNumber: number;
  weight: number;
  reps: number;
  completed: boolean;
};

export type WorkoutExerciseInput = {
  exerciseId: number;
  exerciseName?: string;
  sets: WorkoutSetInput[];
};

export type SaveWorkoutInput = {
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

export type ExerciseHistory = {
  exerciseId: number;
  exerciseName: string;
  sets: PreviousSet[];
};