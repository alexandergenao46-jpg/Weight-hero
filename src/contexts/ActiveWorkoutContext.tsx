import {
    getPreviousExerciseSets,
    type ExerciseLibraryItem,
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
  sessionExercises: SessionExercise[];
  startedAt: number | null;
  elapsedMs: number;
  running: boolean;
  startWorkout: () => void;
  endWorkout: () => void;
  toggleRunning: () => void;
  addExerciseToWorkout: (exercise: ExerciseLibraryItem) => Promise<void>;
  removeExercise: (exerciseId: number) => void;
  updateSet: (exerciseId: number, setId: number, changes: Partial<WorkoutSet>) => void;
  addSet: (exerciseId: number) => void;
  removeSet: (exerciseId: number, setId: number) => void;
};

const ActiveWorkoutContext = createContext<ActiveWorkoutContextValue | null>(null);

const emptySet = (id: number): WorkoutSet => ({
  id,
  weight: '',
  reps: '',
  done: false,
});

/**
 * The provider lives ABOVE the tab navigator. A session therefore survives
 * switching to Home, Stats or Profile and returning to Workout.
 */
export function ActiveWorkoutProvider({ children }: { children: ReactNode }) {
  const [active, setActive] = useState(false);
  const [sessionExercises, setSessionExercises] = useState<SessionExercise[]>([]);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [pausedAt, setPausedAt] = useState<number | null>(null);
  const [pausedMs, setPausedMs] = useState(0);
  const [now, setNow] = useState(Date.now());

  const running = active && pausedAt === null;

  // Wall-clock based rather than incrementing seconds; accurate while switching tabs.
  useEffect(() => {
    if (!running) return;
    const timerId = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timerId);
  }, [running]);

  const elapsedMs = startedAt === null
    ? 0
    : Math.max(0, (pausedAt ?? now) - startedAt - pausedMs);

  const startWorkout = useCallback(() => {
    // Re-entering the tab must NOT wipe an existing session.
    if (active) return;
    const start = Date.now();
    setStartedAt(start);
    setNow(start);
    setPausedAt(null);
    setPausedMs(0);
    setSessionExercises([]);
    setActive(true);
  }, [active]);

  const endWorkout = useCallback(() => {
    setActive(false);
    setSessionExercises([]);
    setStartedAt(null);
    setPausedAt(null);
    setPausedMs(0);
  }, []);

  const toggleRunning = useCallback(() => {
    if (!active) return;
    if (pausedAt === null) {
      setPausedAt(Date.now());
    } else {
      const resumedAt = Date.now();
      setPausedMs((prev) => prev + resumedAt - pausedAt);
      setPausedAt(null);
      setNow(resumedAt);
    }
  }, [active, pausedAt]);

  const addExerciseToWorkout = useCallback(async (item: ExerciseLibraryItem) => {
    setSessionExercises((current) => {
      if (current.some((exercise) => exercise.exerciseId === item.exercise_id)) {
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
    try {
      const previous = await getPreviousExerciseSets(item.exercise_id);
      setSessionExercises((current) => current.map((exercise) =>
        exercise.exerciseId === item.exercise_id
          ? { ...exercise, previousSets: previous }
          : exercise
      ));
    } catch (error) {
      console.error('Could not load previous exercise sets:', error);
    }
  }, []);

  const removeExercise = useCallback((exerciseId: number) => {
    // Removing the final exercise is valid in an add-as-you-go workout.
    setSessionExercises((current) => current.filter((exercise) => exercise.exerciseId !== exerciseId));
  }, []);

  const updateSet = useCallback((exerciseId: number, setId: number, changes: Partial<WorkoutSet>) => {
    setSessionExercises((current) => current.map((exercise) =>
      exercise.exerciseId === exerciseId
        ? { ...exercise, sets: exercise.sets.map((set) =>
            set.id === setId ? { ...set, ...changes } : set) }
        : exercise
    ));
  }, []);

  const addSet = useCallback((exerciseId: number) => {
    setSessionExercises((current) => current.map((exercise) => {
      if (exercise.exerciseId !== exerciseId) return exercise;
      const nextId = exercise.sets.length
        ? Math.max(...exercise.sets.map((set) => set.id)) + 1
        : 1;
      return { ...exercise, sets: [...exercise.sets, emptySet(nextId)] };
    }));
  }, []);

  const removeSet = useCallback((exerciseId: number, setId: number) => {
    setSessionExercises((current) => current.map((exercise) =>
      exercise.exerciseId === exerciseId
        ? { ...exercise, sets: exercise.sets.filter((set) => set.id !== setId) }
        : exercise
    ));
  }, []);

  const value = useMemo(() => ({
    active, sessionExercises, startedAt, elapsedMs, running,
    startWorkout, endWorkout, toggleRunning, addExerciseToWorkout,
    removeExercise, updateSet, addSet, removeSet,
  }), [
    active, sessionExercises, startedAt, elapsedMs, running,
    startWorkout, endWorkout, toggleRunning, addExerciseToWorkout,
    removeExercise, updateSet, addSet, removeSet,
  ]);

  return (
    <ActiveWorkoutContext.Provider value={value}>
      {children}
    </ActiveWorkoutContext.Provider>
  );
}

export function useActiveWorkout() {
  const context = useContext(ActiveWorkoutContext);
  if (!context) {
    throw new Error('useActiveWorkout must be used inside ActiveWorkoutProvider');
  }
  return context;
}
