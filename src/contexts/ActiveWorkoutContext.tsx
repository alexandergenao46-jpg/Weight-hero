import { usePreferences, type WeightUnit } from '@/contexts/PreferencesContext';
import {
  getPreviousExerciseSets,
  type ExerciseLibraryItem,
  type PlanCompletion,
  type PreviousSet,
} from '@/services/workoutService';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

// ============================================
// WORKOUT TYPES
// ============================================

export type WorkoutSet = {
  id: number;
  weight: string;
  reps: string;
  done: boolean;
};

export type SessionExercise = {
  exerciseId: number;
  name: string;
  group: string;
  sets: WorkoutSet[];
  previousSets: PreviousSet[];
};

type ActiveWorkoutContextValue = {
  active: boolean;
  workoutUnit: WeightUnit;
  sessionExercises: SessionExercise[];
  startedAt: number | null;
  elapsedMs: number;
  running: boolean;

  planCompletion: PlanCompletion | null;

  startWorkout: (
    initialExercises?: SessionExercise[],
    completion?: PlanCompletion | null
  ) => void;

  endWorkout: () => void;

  toggleRunning: () => void;

  addExerciseToWorkout: (
    exercise: ExerciseLibraryItem
  ) => Promise<void>;

  removeExercise: (exerciseId: number) => void;

  updateSet: (
    exerciseId: number,
    setId: number,
    changes: Partial<WorkoutSet>
  ) => void;

  addSet: (exerciseId: number) => void;

  removeSet: (
    exerciseId: number,
    setId: number
  ) => void;
};

// ============================================
// WORKOUT CONTEXT
// ============================================

const ActiveWorkoutContext =
  createContext<ActiveWorkoutContextValue | null>(null);

const emptySet = (id: number): WorkoutSet => ({
  id,
  weight: '',
  reps: '',
  done: false,
});

// ============================================
// ACTIVE WORKOUT PROVIDER
// ============================================

export function ActiveWorkoutProvider({
  children,
}: {
  children: ReactNode;
}) {

  const { unit } = usePreferences();
  const [workoutUnit, setWorkoutUnit] = useState<WeightUnit>(unit);
  const [active, setActive] = useState(false);

  const [sessionExercises, setSessionExercises] =
    useState<SessionExercise[]>([]);

  // Remember the selected workout plan and day
  const [planCompletion, setPlanCompletion] =
    useState<PlanCompletion | null>(null);

  const [startedAt, setStartedAt] =
    useState<number | null>(null);

  const [pausedAt, setPausedAt] =
    useState<number | null>(null);

  const [pausedMs, setPausedMs] = useState(0);

  const [now, setNow] = useState(Date.now());

  const running = active && pausedAt === null;

  // ==========================================
  // WORKOUT TIMER
  // ==========================================

  useEffect(() => {
    if (!running) return;

    const timerId = setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => clearInterval(timerId);
  }, [running]);

  const elapsedMs =
    startedAt === null
      ? 0
      : Math.max(
          0,
          (pausedAt ?? now) - startedAt - pausedMs
        );

  // ==========================================
  // START WORKOUT
  // ==========================================

  const startWorkout = useCallback(
    (
      initialExercises: SessionExercise[] = [],
      completion: PlanCompletion | null = null
    ) => {

      // Prevent an existing workout from being overwritten
      if (active) return;

      setWorkoutUnit(unit);
      const start = Date.now();

      setStartedAt(start);
      setNow(start);
      setPausedAt(null);
      setPausedMs(0);

      // Load exercises from a pre-made plan
      // or start an empty manual workout
      setSessionExercises(initialExercises);

      // Remember which plan and day was selected
      setPlanCompletion(completion);

      setActive(true);
    },
    [active, unit]
  );

  // ==========================================
  // END WORKOUT
  // ==========================================

  const endWorkout = useCallback(() => {
    setActive(false);
    setSessionExercises([]);
    setStartedAt(null);
    setPausedAt(null);
    setPausedMs(0);

    // Clear plan information after the session ends
    setPlanCompletion(null);
  }, []);

  // ==========================================
  // PAUSE / RESUME TIMER
  // ==========================================

  const toggleRunning = useCallback(() => {
    if (!active) return;

    if (pausedAt === null) {

      setPausedAt(Date.now());

    } else {

      const resumedAt = Date.now();

      setPausedMs(
        (prev) => prev + resumedAt - pausedAt
      );

      setPausedAt(null);
      setNow(resumedAt);
    }

  }, [active, pausedAt]);

  // ==========================================
  // ADD EXERCISE
  // ==========================================

  const addExerciseToWorkout = useCallback(
    async (item: ExerciseLibraryItem) => {

      setSessionExercises((current) => {

        // Prevent duplicate exercises
        if (
          current.some(
            (exercise) =>
              exercise.exerciseId === item.exercise_id
          )
        ) {
          return current;
        }

        return [
          ...current,
          {
            exerciseId: item.exercise_id,
            name: item.exercise_name,
            group: item.muscle_group,
            sets: [emptySet(1)],
            previousSets: [],
          },
        ];
      });

      // Retrieve previous workout history
      try {

        const previous =
          await getPreviousExerciseSets(
            item.exercise_id
          );

        setSessionExercises((current) =>
          current.map((exercise) =>
            exercise.exerciseId === item.exercise_id
              ? {
                  ...exercise,
                  previousSets: previous,
                }
              : exercise
          )
        );

      } catch (error) {

        console.error(
          'Could not load previous exercise sets:',
          error
        );

      }
    },
    []
  );

  // ==========================================
  // REMOVE EXERCISE
  // ==========================================

  const removeExercise = useCallback(
    (exerciseId: number) => {

      setSessionExercises((current) =>
        current.filter(
          (exercise) =>
            exercise.exerciseId !== exerciseId
        )
      );

    },
    []
  );

  // ==========================================
  // UPDATE SET
  // ==========================================

  const updateSet = useCallback(
    (
      exerciseId: number,
      setId: number,
      changes: Partial<WorkoutSet>
    ) => {

      setSessionExercises((current) =>
        current.map((exercise) =>

          exercise.exerciseId === exerciseId

            ? {
                ...exercise,

                sets: exercise.sets.map((set) =>

                  set.id === setId

                    ? {
                        ...set,
                        ...changes,
                      }

                    : set
                ),
              }

            : exercise
        )
      );

    },
    []
  );

  // ==========================================
  // ADD SET
  // ==========================================

  const addSet = useCallback(
    (exerciseId: number) => {

      setSessionExercises((current) =>
        current.map((exercise) => {

          if (exercise.exerciseId !== exerciseId) {
            return exercise;
          }

          const nextId = exercise.sets.length

            ? Math.max(
                ...exercise.sets.map((set) => set.id)
              ) + 1

            : 1;

          return {
            ...exercise,

            sets: [
              ...exercise.sets,
              emptySet(nextId),
            ],
          };

        })
      );

    },
    []
  );

  // ==========================================
  // REMOVE SET
  // ==========================================

  const removeSet = useCallback(
    (
      exerciseId: number,
      setId: number
    ) => {

      setSessionExercises((current) =>
        current.map((exercise) =>

          exercise.exerciseId === exerciseId

            ? {
                ...exercise,

                sets: exercise.sets.filter(
                  (set) => set.id !== setId
                ),
              }

            : exercise
        )
      );

    },
    []
  );

  // ==========================================
  // SHARE WORKOUT INFORMATION
  // ==========================================

  const value = useMemo(
    () => ({

      active,
      workoutUnit,
      sessionExercises,
      startedAt,
      elapsedMs,
      running,

      // Workout plan tracking
      planCompletion,

      startWorkout,
      endWorkout,
      toggleRunning,
      addExerciseToWorkout,
      removeExercise,
      updateSet,
      addSet,
      removeSet,

    }),
    [
      active,
      workoutUnit,
      sessionExercises,
      startedAt,
      elapsedMs,
      running,
      planCompletion,
      startWorkout,
      endWorkout,
      toggleRunning,
      addExerciseToWorkout,
      removeExercise,
      updateSet,
      addSet,
      removeSet,
    ]
  );

  return (
    <ActiveWorkoutContext.Provider value={value}>
      {children}
    </ActiveWorkoutContext.Provider>
  );
}

// ============================================
// USE ACTIVE WORKOUT
// ============================================

export function useActiveWorkout() {

  const context = useContext(ActiveWorkoutContext);

  if (!context) {
    throw new Error(
      'useActiveWorkout must be used inside ActiveWorkoutProvider'
    );
  }

  return context;
}