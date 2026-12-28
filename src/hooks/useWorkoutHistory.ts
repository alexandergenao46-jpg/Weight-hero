import { supabase } from '@/services/supabase';

import type {
    ProgressPoint,
    StatsRange,
    SummaryStats,
    WorkoutExercise,
    WorkoutHistoryItem,
    WorkoutSet,
} from '@/types/workoutHistory';

import {
    formatLocalDate,
    getDateRange,
    getPeriodLabel,
    getRangeDates,
    getWorkoutTotals,
} from '@/utils/workoutStats';

import {
    useFocusEffect,
} from 'expo-router';

import {
    useCallback,
    useMemo,
    useRef,
    useState,
} from 'react';

export function useWorkoutHistory() {
  const [
    workouts,
    setWorkouts,
  ] = useState<
    WorkoutHistoryItem[]
  >([]);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    errorMessage,
    setErrorMessage,
  ] = useState('');

  const [
    range,
    setRange,
  ] = useState<StatsRange>(
    'week'
  );

  const [
    periodOffset,
    setPeriodOffset,
  ] = useState(0);

  // Invalidate pending loads when another load begins or this screen loses focus.
  const requestId = useRef(0);

  const loadWorkoutHistory =
    useCallback(
      async () => {
        const id = ++requestId.current;
        const isCurrent = () => id === requestId.current;
        try {
          setLoading(true);

          setErrorMessage('');

          const { data: { session }, error: sessionError } = await supabase.auth.getSession();
          if (!isCurrent()) return;
          if (sessionError) throw sessionError;
          if (!session) {
            setWorkouts([]);
            return;
          }

          const {
            data: {
              user,
            },
            error:
              userError,
          } =
            await supabase.auth.getUser();

          if (!isCurrent()) return;
          if (
            userError
          ) {
            throw userError;
          }

          if (!user || user.id !== session.user.id) {
            setWorkouts([]);
            return;
          }

          const data: any[] = [];
          const pageSize = 500;
          for (let offset = 0; ; offset += pageSize) {
            const { data: page, error } = await supabase.from('workouts')
              .select(`
                workout_id,
                workout_name,
                workout_date,
                duration_minutes,
                end_time,

                workout_exercises (
                  workout_exercise_id,
                  exercise_id,
                  exercise_order,

                  exercise:exercises (
                    exercise_name
                  ),

                  workout_sets (
                    set_number,
                    weight,
                    reps,
                    completed
                  )
                )
              `)
              .eq(
                'user_id',
                user.id
              )
              .order(
                'workout_date',
                {
                  ascending:
                    false,
                }
              )
              .order('workout_id', { ascending: false }).range(offset, offset + pageSize - 1);
            if (!isCurrent()) return;
            if (error) throw error;
            data.push(...(page ?? []));
            if (!page || page.length < pageSize) break;
          }

          const formatted =
            (
              data ?? []
            ).map(
              (
                workout: any
              ): WorkoutHistoryItem => ({
                workout_id:
                  workout.workout_id,

                workout_name:
                  workout.workout_name,

                workout_date:
                  workout.workout_date,

                duration_minutes: workout.duration_minutes,
                end_time: workout.end_time,

                workout_exercises:
                  (
                    workout.workout_exercises ??
                    []
                  )
                    .map(
                      (
                        exercise: any
                      ): WorkoutExercise => ({
                        workout_exercise_id:
                          exercise.workout_exercise_id,

                        exercise_id:
                          exercise.exercise_id,

                        exercise_order:
                          exercise.exercise_order,

                        exercise:
                          exercise.exercise,

                        workout_sets:
                          (
                            exercise.workout_sets ??
                            []
                          ).sort(
                            (
                              a: WorkoutSet,
                              b: WorkoutSet
                            ) =>
                              a.set_number -
                              b.set_number
                          ),
                      })
                    )
                    .sort(
  (
                    a: WorkoutExercise,
                    b: WorkoutExercise
                ) =>
                    a.exercise_order -
                    b.exercise_order
                ),
              })
            );

          if (isCurrent()) setWorkouts(formatted);
        } catch (error) {
          if (!isCurrent()) return;
          if ((error as { name?: string })?.name === 'AuthSessionMissingError') {
            setWorkouts([]);
            setErrorMessage('');
            return;
          }
          console.warn('Workout history error:', error);

          setErrorMessage(
            'Could not load workout history.'
          );
        } finally {
          if (isCurrent()) setLoading(false);
        }
      },
      []
    );

  /*
    Reload every time the Stats
    tab comes back into focus.

    This preserves your partner's
    improvement.
  */
  useFocusEffect(
    useCallback(() => {
      void loadWorkoutHistory();
      return () => { requestId.current += 1; };
    }, [
      loadWorkoutHistory,
    ])
  );

  const selectRange = (
    newRange:
      StatsRange
  ) => {
    setRange(
      newRange
    );

    setPeriodOffset(0);
  };

  const goPrevious =
    () => {
      setPeriodOffset(
        (current) =>
          current - 1
      );
    };

  const goNext =
    () => {
      setPeriodOffset(
        (current) =>
          Math.min(
            current + 1,
            0
          )
      );
    };

  const rangeDates =
    useMemo(
      () =>
        getRangeDates(
          range,
          periodOffset
        ),
      [
        range,
        periodOffset,
      ]
    );

  const periodLabel =
    useMemo(
      () =>
        getPeriodLabel(
          range,
          rangeDates.start,
          rangeDates.end
        ),
      [
        range,
        rangeDates,
      ]
    );

  const filteredWorkouts =
    useMemo(
      () =>
        workouts.filter(
          (workout) =>
            workout.workout_date >=
              rangeDates.start &&
            workout.workout_date <=
              rangeDates.end
        ),
      [
        workouts,
        rangeDates,
      ]
    );

  const stats =
    useMemo<
      SummaryStats
    >(() => {
      let totalSets = 0;
      let totalReps = 0;
      let totalVolume = 0;

      filteredWorkouts.forEach(
        (workout) => {
          const totals =
            getWorkoutTotals(
              workout
            );

          totalSets +=
            totals.sets;

          totalReps +=
            totals.reps;

          totalVolume +=
            totals.volume;
        }
      );

      return {
        workouts:
          filteredWorkouts.length,

        sets:
          totalSets,

        reps:
          totalReps,

        volume:
          totalVolume,
      };
    }, [
      filteredWorkouts,
    ]);

  const progressData =
    useMemo<
      ProgressPoint[]
    >(() => {
      const today =
        formatLocalDate(
          new Date()
        );

      let graphEnd =
        rangeDates.end;

      /*
        For the current week or
        month, don't draw future
        dates as zero volume.
      */
      if (
        periodOffset ===
          0 &&
        graphEnd > today
      ) {
        graphEnd =
          today;
      }

      const dates =
        getDateRange(
          rangeDates.start,
          graphEnd
        );

      const volumes:
        Record<
          string,
          number
        > = {};

      dates.forEach(
        (date) => {
          volumes[
            date
          ] = 0;
        }
      );

      filteredWorkouts.forEach(
        (workout) => {
          const totals =
            getWorkoutTotals(
              workout
            );

          if (
            volumes[
              workout.workout_date
            ] !== undefined
          ) {
            volumes[
              workout.workout_date
            ] +=
              totals.volume;
          }
        }
      );

      return dates.map(
        (date) => ({
          date,

          volume:
            volumes[
              date
            ] ?? 0,
        })
      );
    }, [
      filteredWorkouts,
      rangeDates,
      periodOffset,
    ]);

  return {
    loading,
    errorMessage,

    range,
    periodOffset,
    periodLabel,
    workouts,
    filteredWorkouts,

    stats,
    progressData,

    selectRange,

    goPrevious,
    goNext,

    canGoNext:
      periodOffset < 0,

    reload:
      loadWorkoutHistory,
  };
}