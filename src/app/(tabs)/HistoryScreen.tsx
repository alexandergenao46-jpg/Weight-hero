import { supabase } from '@/services/supabase';

import {
  useCallback,
  useMemo,
  useState,
} from 'react';

import { useFocusEffect } from 'expo-router';

import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';

type WorkoutSet = {
  set_number: number;
  weight: number | string;
  reps: number;
  completed: boolean;
};

type ExerciseNameRelation =
  | {
      exercise_name: string;
    }
  | {
      exercise_name: string;
    }[]
  | null;

type WorkoutExercise = {
  workout_exercise_id: number;
  exercise_id: number;
  exercise_order: number;
  exercise: ExerciseNameRelation;
  workout_sets: WorkoutSet[];
};

type WorkoutHistoryItem = {
  workout_id: number;
  workout_name: string | null;
  workout_date: string;
  duration_minutes: number | null;
  workout_exercises: WorkoutExercise[];
};

type StatsRange =
  | 'day'
  | 'week'
  | 'month';

type ProgressPoint = {
  date: string;
  volume: number;
};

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

function parseLocalDate(
  dateString: string
) {
  const [
    year,
    month,
    day,
  ] = dateString
    .split('-')
    .map(Number);

  return new Date(
    year,
    month - 1,
    day
  );
}

function getRangeDates(
  range: StatsRange,
  offset: number
) {
  const today =
    new Date();

  if (range === 'day') {
    const target =
      new Date(today);

    target.setDate(
      target.getDate() +
        offset
    );

    const date =
      formatLocalDate(
        target
      );

    return {
      start: date,
      end: date,
    };
  }

  if (range === 'week') {
    const target =
      new Date(today);

    target.setDate(
      target.getDate() +
        offset * 7
    );

    const start =
      new Date(target);

    const weekday =
      start.getDay();

    const mondayAdjustment =
      weekday === 0
        ? -6
        : 1 -
          weekday;

    start.setDate(
      start.getDate() +
        mondayAdjustment
    );

    const end =
      new Date(start);

    end.setDate(
      start.getDate() +
        6
    );

    return {
      start:
        formatLocalDate(
          start
        ),

      end:
        formatLocalDate(
          end
        ),
    };
  }

  const target =
    new Date(
      today.getFullYear(),
      today.getMonth() +
        offset,
      1
    );

  const start =
    new Date(
      target.getFullYear(),
      target.getMonth(),
      1
    );

  const end =
    new Date(
      target.getFullYear(),
      target.getMonth() +
        1,
      0
    );

  return {
    start:
      formatLocalDate(
        start
      ),

    end:
      formatLocalDate(
        end
      ),
  };
}

function getPeriodLabel(
  range: StatsRange,
  startDate: string,
  endDate: string
) {
  const start =
    parseLocalDate(
      startDate
    );

  const end =
    parseLocalDate(
      endDate
    );

  if (range === 'day') {
    return start.toLocaleDateString(
      'en-US',
      {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }
    );
  }

  if (
    range === 'month'
  ) {
    return start.toLocaleDateString(
      'en-US',
      {
        month: 'long',
        year: 'numeric',
      }
    );
  }

  const startText =
    start.toLocaleDateString(
      'en-US',
      {
        month: 'short',
        day: 'numeric',
      }
    );

  const endText =
    end.toLocaleDateString(
      'en-US',
      {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }
    );

  return `${startText} – ${endText}`;
}

function getDateRange(
  startDate: string,
  endDate: string
) {
  const dates:
    string[] = [];

  const current =
    parseLocalDate(
      startDate
    );

  const end =
    parseLocalDate(
      endDate
    );

  while (
    current <= end
  ) {
    dates.push(
      formatLocalDate(
        current
      )
    );

    current.setDate(
      current.getDate() +
        1
    );
  }

  return dates;
}

function getShortDate(
  value: string
) {
  const date =
    parseLocalDate(
      value
    );

  return `${
    date.getMonth() + 1
  }/${date.getDate()}`;
}

function formatVolume(
  value: number
) {
  if (
    value >= 1000000
  ) {
    return `${(
      value /
      1000000
    ).toFixed(1)}M`;
  }

  if (
    value >= 1000
  ) {
    return `${(
      value /
      1000
    ).toFixed(1)}K`;
  }

  return String(value);
}

function getExerciseName(
  exercise:
    WorkoutExercise
) {
  if (
    Array.isArray(
      exercise.exercise
    )
  ) {
    return (
      exercise.exercise[0]
        ?.exercise_name ??
      'Exercise'
    );
  }

  return (
    exercise.exercise
      ?.exercise_name ??
    'Exercise'
  );
}

function getWorkoutTotals(
  workout:
    WorkoutHistoryItem
) {
  let sets = 0;
  let reps = 0;
  let volume = 0;

  workout.workout_exercises.forEach(
    (exercise) => {
      exercise.workout_sets.forEach(
        (set) => {
          if (
            !set.completed
          ) {
            return;
          }

          const weight =
            Number(
              set.weight
            ) || 0;

          const setReps =
            Number(
              set.reps
            ) || 0;

          sets += 1;

          reps +=
            setReps;

          volume +=
            weight *
            setReps;
        }
      );
    }
  );

  return {
    sets,
    reps,
    volume,
  };
}

function VolumeLineChart({
  data,
}: {
  data: ProgressPoint[];
}) {
  const {
    width:
      screenWidth,
  } =
    useWindowDimensions();

  const canvasHeight =
    190;

  const topPadding = 25;

  const bottomPadding =
    35;

  const usableHeight =
    canvasHeight -
    topPadding -
    bottomPadding;

  const rawMaxVolume =
    Math.max(
      ...data.map(
        (point) =>
          point.volume
      ),
      0
    );

  const maxVolume =
    Math.max(
      rawMaxVolume,
      1
    );

  const availableWidth =
    Math.max(
      screenWidth - 130,
      300
    );

  const graphWidth =
    data.length <= 7
      ? availableWidth
      : Math.max(
          availableWidth,
          30 +
            (data.length -
              1) *
              55
        );

  const spacing =
    data.length > 1
      ? (graphWidth -
          30) /
        (data.length -
          1)
      : 0;

  const points =
    data.map(
      (
        point,
        index
      ) => {
        const x =
          data.length === 1
            ? graphWidth /
              2
            : 15 +
              index *
                spacing;

        const percentage =
          point.volume /
          maxVolume;

        const y =
          topPadding +
          usableHeight *
            (1 -
              percentage);

        return {
          ...point,
          x,
          y,
        };
      }
    );

  return (
    <View
      style={
        styles.chartCard
      }
    >
      <Text
        style={
          styles.chartTitle
        }
      >
        Overall Volume
      </Text>

      <Text
        style={
          styles.chartSubtitle
        }
      >
        Total weight × reps
        per day
      </Text>

      <View
        style={
          styles.chartBody
        }
      >
        <View
          style={
            styles.yAxis
          }
        >
          <Text
            style={
              styles.axisText
            }
          >
            {formatVolume(
              rawMaxVolume
            )}
          </Text>

          <Text
            style={
              styles.axisText
            }
          >
            {formatVolume(
              Math.round(
                rawMaxVolume /
                  2
              )
            )}
          </Text>

          <Text
            style={
              styles.axisText
            }
          >
            0
          </Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={
            false
          }
        >
          <View
            style={{
              width:
                graphWidth,

              height:
                canvasHeight,

              position:
                'relative',
            }}
          >
            <View
              style={[
                styles.gridLine,
                {
                  top:
                    topPadding,
                },
              ]}
            />

            <View
              style={[
                styles.gridLine,
                {
                  top:
                    topPadding +
                    usableHeight /
                      2,
                },
              ]}
            />

            <View
              style={[
                styles.gridLine,
                {
                  top:
                    topPadding +
                    usableHeight,
                },
              ]}
            />

            {/* Lines */}
            {points
              .slice(
                0,
                -1
              )
              .map(
                (
                  point,
                  index
                ) => {
                  const next =
                    points[
                      index +
                        1
                    ];

                  const dx =
                    next.x -
                    point.x;

                  const dy =
                    next.y -
                    point.y;

                  const length =
                    Math.sqrt(
                      dx *
                        dx +
                        dy *
                          dy
                    );

                  const angle =
                    Math.atan2(
                      dy,
                      dx
                    ) *
                    (180 /
                      Math.PI);

                  const left =
                    (point.x +
                      next.x) /
                      2 -
                    length /
                      2;

                  const top =
                    (point.y +
                      next.y) /
                      2 -
                    1.5;

                  return (
                    <View
                      key={`line-${point.date}`}
                      style={[
                        styles.lineSegment,
                        {
                          width:
                            length,

                          left,

                          top,

                          transform:
                            [
                              {
                                rotate: `${angle}deg`,
                              },
                            ],
                        },
                      ]}
                    />
                  );
                }
              )}

            {/* Points */}
            {points.map(
              (point) => (
                <View
                  key={
                    point.date
                  }
                >
                  <View
                    style={[
                      styles.point,
                      {
                        left:
                          point.x -
                          6,

                        top:
                          point.y -
                          6,
                      },
                    ]}
                  />

                  {point.volume >
                    0 &&
                  data.length <=
                    10 ? (
                    <Text
                      style={[
                        styles.pointValue,
                        {
                          left:
                            point.x -
                            30,

                          top:
                            Math.max(
                              0,
                              point.y -
                                25
                            ),
                        },
                      ]}
                    >
                      {formatVolume(
                        point.volume
                      )}
                    </Text>
                  ) : null}

                  <Text
                    style={[
                      styles.dateLabel,
                      {
                        left:
                          point.x -
                          25,

                        top:
                          canvasHeight -
                          23,
                      },
                    ]}
                  >
                    {getShortDate(
                      point.date
                    )}
                  </Text>
                </View>
              )
            )}
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

export default function HistoryScreen() {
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

  const [
    expandedWorkouts,
    setExpandedWorkouts,
  ] = useState<
    Record<
      number,
      boolean
    >
  >({});



  const loadWorkoutHistory =
  useCallback(async () => {
      try {
        setLoading(true);

        setErrorMessage('');

        const {
          data: {
            user,
          },
          error:
            userError,
        } =
          await supabase.auth.getUser();

        if (
          userError
        ) {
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
              'workouts'
            )
            .select(`
              workout_id,
              workout_name,
              workout_date,
              duration_minutes,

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
            .order(
              'workout_id',
              {
                ascending:
                  false,
              }
            );

        if (error) {
          throw error;
        }

        const formatted =
          (
            data ?? []
          ).map(
            (
              workout: any
            ) => ({
              ...workout,

              workout_exercises:
                (
                  workout.workout_exercises ??
                  []
                )
                  .map(
                    (
                      exercise: any
                    ) => ({
                      ...exercise,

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

        setWorkouts(
          formatted
        );
      } catch (error) {
        console.error(
          'Workout history error:',
          error
        );

        setErrorMessage(
          'Could not load workout history.'
        );
      } finally {
        setLoading(false);
      }
    }, []);
    
useFocusEffect(
  useCallback(() => {
    void loadWorkoutHistory();
  }, [loadWorkoutHistory])
);


  const selectRange = (
    value: StatsRange
  ) => {
    setRange(value);

    setPeriodOffset(0);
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
    useMemo(() => {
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
        Don't display future
        days in the current
        week/month.
      */
      if (
        periodOffset === 0 &&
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

  const toggleWorkout = (
    workoutId: number
  ) => {
    setExpandedWorkouts(
      (current) => ({
        ...current,

        [workoutId]:
          !current[
            workoutId
          ],
      })
    );
  };

  if (loading) {
    return (
      <View
        style={
          styles.center
        }
      >
        <ActivityIndicator
          size="large"
          color="#34A853"
        />

        <Text
          style={
            styles.loadingText
          }
        >
          Loading workouts...
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={
        styles.container
      }
      contentContainerStyle={
        styles.content
      }
    >
      <Text
        style={
          styles.title
        }
      >
        Stats
      </Text>

      {/* Day / Week / Month */}
      <View
        style={
          styles.rangeRow
        }
      >
        {(
          [
            'day',
            'week',
            'month',
          ] as StatsRange[]
        ).map(
          (value) => (
            <TouchableOpacity
              key={
                value
              }
              style={[
                styles.rangeButton,

                range ===
                  value &&
                  styles.rangeButtonActive,
              ]}
              onPress={() =>
                selectRange(
                  value
                )
              }
            >
              <Text
                style={
                  styles.rangeButtonText
                }
              >
                {value.toUpperCase()}
              </Text>
            </TouchableOpacity>
          )
        )}
      </View>

      {/* Previous / Next */}
      <View
        style={
          styles.periodNavigation
        }
      >
        <TouchableOpacity
          style={
            styles.periodArrow
          }
          onPress={() =>
            setPeriodOffset(
              (current) =>
                current -
                1
            )
          }
        >
          <Text
            style={
              styles.periodArrowText
            }
          >
            ←
          </Text>
        </TouchableOpacity>

        <Text
          style={
            styles.periodLabel
          }
        >
          {periodLabel}
        </Text>

        <TouchableOpacity
          disabled={
            periodOffset ===
            0
          }
          style={[
            styles.periodArrow,

            periodOffset ===
              0 &&
              styles.periodArrowDisabled,
          ]}
          onPress={() =>
            setPeriodOffset(
              (current) =>
                Math.min(
                  current +
                    1,
                  0
                )
            )
          }
        >
          <Text
            style={
              styles.periodArrowText
            }
          >
            →
          </Text>
        </TouchableOpacity>
      </View>

      {/* Stats */}
      <View
        style={
          styles.statsGrid
        }
      >
        <View
          style={
            styles.statCard
          }
        >
          <Text
            style={
              styles.statNumber
            }
          >
            {
              stats.workouts
            }
          </Text>

          <Text
            style={
              styles.statLabel
            }
          >
            Workouts
          </Text>
        </View>

        <View
          style={
            styles.statCard
          }
        >
          <Text
            style={
              styles.statNumber
            }
          >
            {stats.sets}
          </Text>

          <Text
            style={
              styles.statLabel
            }
          >
            Sets
          </Text>
        </View>

        <View
          style={
            styles.statCard
          }
        >
          <Text
            style={
              styles.statNumber
            }
          >
            {stats.reps}
          </Text>

          <Text
            style={
              styles.statLabel
            }
          >
            Reps
          </Text>
        </View>

        <View
          style={
            styles.statCard
          }
        >
          <Text
            style={
              styles.statNumber
            }
          >
            {stats.volume.toLocaleString()}
          </Text>

          <Text
            style={
              styles.statLabel
            }
          >
            Volume (lb)
          </Text>
        </View>
      </View>

      <VolumeLineChart
        data={
          progressData
        }
      />

      <Text
        style={
          styles.historyTitle
        }
      >
        Workout History
      </Text>

      {!errorMessage &&
      filteredWorkouts.length ===
        0 ? (
        <Text
          style={
            styles.emptyText
          }
        >
          No workouts in this period.
        </Text>
      ) : null}

      {errorMessage ? (
        <Text
          style={
            styles.errorText
          }
        >
          {errorMessage}
        </Text>
      ) : null}

      {/* Workout Cards */}
      {filteredWorkouts.map(
        (workout) => {
          const totals =
            getWorkoutTotals(
              workout
            );

          const expanded =
            !!expandedWorkouts[
              workout
                .workout_id
            ];

          return (
            <View
              key={
                workout.workout_id
              }
              style={
                styles.workoutCard
              }
            >
              <TouchableOpacity
                style={
                  styles.workoutHeader
                }
                onPress={() =>
                  toggleWorkout(
                    workout.workout_id
                  )
                }
              >
                <View
                  style={
                    styles.workoutHeaderText
                  }
                >
                  <Text
                    style={
                      styles.workoutName
                    }
                  >
                    {workout.workout_name ||
                      'Workout'}
                  </Text>

                  <Text
                    style={
                      styles.workoutInfo
                    }
                  >
                    {
                      workout.workout_date
                    }{' '}
                    •{' '}
                    {workout.duration_minutes ??
                      0}{' '}
                    min
                  </Text>

                  <Text
                    style={
                      styles.workoutSummary
                    }
                  >
                    {
                      workout
                        .workout_exercises
                        .length
                    }{' '}
                    {workout
                      .workout_exercises
                      .length ===
                    1
                      ? 'exercise'
                      : 'exercises'}{' '}
                    •{' '}
                    {
                      totals.sets
                    }{' '}
                    sets •{' '}
                    {totals.volume.toLocaleString()}{' '}
                    lb volume
                  </Text>
                </View>

                <Text
                  style={
                    styles.chevron
                  }
                >
                  {expanded
                    ? '▲'
                    : '▼'}
                </Text>
              </TouchableOpacity>

              {expanded ? (
                <View
                  style={
                    styles.workoutDetails
                  }
                >
                  {workout.workout_exercises.map(
                    (
                      exercise
                    ) => (
                      <View
                        key={
                          exercise.workout_exercise_id
                        }
                        style={
                          styles.historyExercise
                        }
                      >
                        <Text
                          style={
                            styles.historyExerciseName
                          }
                        >
                          {getExerciseName(
                            exercise
                          )}
                        </Text>

                        {exercise.workout_sets
                          .filter(
                            (
                              set
                            ) =>
                              set.completed
                          )
                          .map(
                            (
                              set
                            ) => (
                              <View
                                key={
                                  set.set_number
                                }
                                style={
                                  styles.setRow
                                }
                              >
                                <Text
                                  style={
                                    styles.setNumber
                                  }
                                >
                                  Set{' '}
                                  {
                                    set.set_number
                                  }
                                </Text>

                                <Text
                                  style={
                                    styles.setData
                                  }
                                >
                                  {Number(
                                    set.weight
                                  )}{' '}
                                  lb ×{' '}
                                  {
                                    set.reps
                                  }
                                </Text>
                              </View>
                            )
                          )}
                      </View>
                    )
                  )}
                </View>
              ) : null}
            </View>
          );
        }
      )}
    </ScrollView>
  );
}

const styles =
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor:
        '#282828',
    },

    content: {
      padding: 20,
      paddingBottom: 50,
    },

    center: {
      flex: 1,
      backgroundColor:
        '#282828',
      justifyContent:
        'center',
      alignItems:
        'center',
    },

    loadingText: {
      color: '#FFFFFF',
      marginTop: 10,
    },

    title: {
      color: '#FFFFFF',
      fontSize: 30,
      fontWeight: '900',
      marginBottom: 18,
    },

    rangeRow: {
      flexDirection: 'row',
      gap: 10,
      marginBottom: 14,
    },

    rangeButton: {
      flex: 1,
      backgroundColor:
        '#1E293B',
      borderRadius: 10,
      paddingVertical: 12,
      alignItems: 'center',
    },

    rangeButtonActive: {
      backgroundColor:
        '#34A853',
    },

    rangeButtonText: {
      color: '#FFFFFF',
      fontWeight: '900',
      fontSize: 13,
    },

    periodNavigation: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 18,
      gap: 10,
    },

    periodArrow: {
      width: 46,
      height: 42,
      borderRadius: 10,
      backgroundColor:
        '#1E293B',
      alignItems: 'center',
      justifyContent:
        'center',
    },

    periodArrowDisabled: {
      opacity: 0.35,
    },

    periodArrowText: {
      color: '#BCF16E',
      fontSize: 22,
      fontWeight: '900',
    },

    periodLabel: {
      flex: 1,
      color: '#FFFFFF',
      textAlign: 'center',
      fontSize: 16,
      fontWeight: '800',
    },

    statsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 12,
      marginBottom: 28,
    },

    statCard: {
      flexBasis: '45%',
      flexGrow: 1,
      backgroundColor:
        '#BCF16E',
      borderRadius: 12,
      padding: 18,
      alignItems: 'center',
    },

    statNumber: {
      color: '#1E293B',
      fontSize: 26,
      fontWeight: '900',
    },

    statLabel: {
      color: '#333333',
      fontSize: 13,
      fontWeight: '700',
      marginTop: 3,
    },

    chartCard: {
      backgroundColor:
        '#1E293B',
      borderRadius: 14,
      padding: 16,
      marginBottom: 30,
    },

    chartTitle: {
      color: '#FFFFFF',
      fontSize: 21,
      fontWeight: '900',
    },

    chartSubtitle: {
      color: '#9CA3AF',
      fontSize: 12,
      marginTop: 3,
      marginBottom: 15,
    },

    chartBody: {
      flexDirection: 'row',
    },

    yAxis: {
      width: 50,
      height: 155,
      justifyContent:
        'space-between',
      paddingTop: 15,
      paddingBottom: 7,
    },

    axisText: {
      color: '#9CA3AF',
      fontSize: 10,
      textAlign: 'right',
      paddingRight: 6,
    },

    gridLine: {
      position: 'absolute',
      left: 0,
      right: 0,
      height: 1,
      backgroundColor:
        '#374151',
    },

    lineSegment: {
      position: 'absolute',
      height: 3,
      borderRadius: 2,
      backgroundColor:
        '#BCF16E',
    },

    point: {
      position: 'absolute',
      width: 12,
      height: 12,
      borderRadius: 6,
      backgroundColor:
        '#BCF16E',
      borderWidth: 2,
      borderColor:
        '#FFFFFF',
    },

    pointValue: {
      position: 'absolute',
      width: 60,
      color: '#FFFFFF',
      fontSize: 10,
      fontWeight: '700',
      textAlign: 'center',
    },

    dateLabel: {
      position: 'absolute',
      width: 50,
      color: '#9CA3AF',
      fontSize: 10,
      textAlign: 'center',
    },

    historyTitle: {
      color: '#FFFFFF',
      fontSize: 24,
      fontWeight: '900',
      marginBottom: 14,
    },

    emptyText: {
      color: '#9CA3AF',
      textAlign: 'center',
      paddingVertical: 25,
    },

    errorText: {
      color: '#F87171',
      textAlign: 'center',
      marginBottom: 20,
    },

    workoutCard: {
      backgroundColor:
        '#BCF16E',
      borderRadius: 12,
      marginBottom: 12,
      overflow: 'hidden',
    },

    workoutHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 17,
    },

    workoutHeaderText: {
      flex: 1,
    },

    workoutName: {
      color: '#1E293B',
      fontSize: 19,
      fontWeight: '900',
    },

    workoutInfo: {
      color: '#333333',
      fontSize: 13,
      marginTop: 4,
    },

    workoutSummary: {
      color: '#333333',
      fontSize: 12,
      fontWeight: '700',
      marginTop: 5,
    },

    chevron: {
      color: '#1E293B',
      fontSize: 16,
      fontWeight: '900',
      paddingLeft: 15,
    },

    workoutDetails: {
      borderTopWidth: 1,
      borderTopColor:
        '#8FD14F',
      padding: 17,
      paddingTop: 10,
    },

    historyExercise: {
      marginTop: 10,
      paddingBottom: 10,
      borderBottomWidth: 1,
      borderBottomColor:
        '#8FD14F',
    },

    historyExerciseName: {
      color: '#1E293B',
      fontSize: 16,
      fontWeight: '900',
      marginBottom: 7,
    },

    setRow: {
      flexDirection: 'row',
      justifyContent:
        'space-between',
      paddingVertical: 4,
    },

    setNumber: {
      color: '#333333',
      fontWeight: '700',
    },

    setData: {
      color: '#1E293B',
      fontWeight: '800',
    },
  });