import { useAppStyles } from '@/hooks/use-app-styles';
import { usePreferences, displayWeight } from '@/contexts/PreferencesContext';
import XpProgressBar from '@/components/progression/XpProgressBar';

import {
  useActiveWorkout,
} from '@/contexts/ActiveWorkoutContext';

import {
  getExerciseProgress,
  type ExerciseProgress,
} from '@/services/progressionService';

import {
  supabase,
} from '@/services/supabase';

import {
  router,
  useFocusEffect,
} from 'expo-router';

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

// ============================================
// TYPES
// ============================================

type Exercise = {
  exercise_id: number;
  exercise_name: string;
  muscle_group: string;

  instructions:
    | string
    | null;
};

type ExerciseGroup = {
  muscle: string;
  items: Exercise[];
};

// ============================================
// MUSCLE ORDER
// ============================================

const muscleOrder = [
  'Upper Chest',
  'Lower Chest',
  'Front Delts',
  'Middle Delt',
  'Rear Delt',
  'Biceps',
  'Forearms',
  'Abs',
  'Obliques',
  'Traps',
  'Upper Back',
];

// ============================================
// MUSCLE GIFS
// ============================================

const groupGifs:
  Record<
    string,
    any
  > = {
    'Upper Chest': require('../../assets/gifs/upperchest.gif'),

    'Lower Chest': require('../../assets/gifs/lowerchest.gif'),

    'Front Delts': require('../../assets/gifs/frontdelts.gif'),

    'Middle Delt': require('../../assets/gifs/middledelt.gif'),

    'Rear Delt': require('../../assets/gifs/reardelt.gif'),

    Biceps: require('../../assets/gifs/biceps.gif'),

    Forearms: require('../../assets/gifs/forearms.gif'),

    Abs: require('../../assets/gifs/abs.gif'),

    Obliques: require('../../assets/gifs/obliques.gif'),

    Traps: require('../../assets/gifs/traps.gif'),

    'Upper Back': require('../../assets/gifs/upperback.gif'),
  };

// ============================================
// SCREEN
// ============================================

export default function ExercisesScreen() {
  const styles = useAppStyles(baseStyles);
  const { unit } = usePreferences();
  const {
    active,
    startWorkout,
    addExerciseToWorkout,
  } =
    useActiveWorkout();

  const [
    exercises,
    setExercises,
  ] =
    useState<
      Exercise[]
    >([]);

  const [
    progression,
    setProgression,
  ] =
    useState<
      ExerciseProgress[]
    >([]);

  const [
    loading,
    setLoading,
  ] =
    useState(true);

  const [
    errorMessage,
    setErrorMessage,
  ] =
    useState('');

  const [
    openGroups,
    setOpenGroups,
  ] =
    useState<
      Record<
        string,
        boolean
      >
    >({});

  // ==========================================
  // LOAD EXERCISE LIBRARY
  // ==========================================

  useEffect(() => {
    async function loadExercises() {
      try {
        setLoading(
          true
        );

        setErrorMessage(
          ''
        );

        const {
          data,
          error,
        } =
          await supabase
            .from(
              'exercises'
            )
            .select(`
              exercise_id,
              exercise_name,
              muscle_group,
              instructions
            `)
            .order(
              'exercise_name'
            );

        if (error) {
          throw error;
        }

        setExercises(
          data ?? []
        );
      } catch (error) {
        console.error(
          'Could not load exercises:',
          error
        );

        setErrorMessage(
          'Could not load the exercise library.'
        );
      } finally {
        setLoading(
          false
        );
      }
    }

    void loadExercises();
  }, []);

  // ==========================================
  // LOAD XP / LEVEL DATA
  // ==========================================

  const loadProgress =
    useCallback(
      async () => {
        try {
          const data =
            await getExerciseProgress();

          setProgression(
            data
          );
        } catch (error) {
          /*
            Don't break the exercise
            library if progression
            fails to load.
          */
          console.error(
            'Could not load exercise progression:',
            error
          );
        }
      },
      []
    );

  /*
    Refresh every time we return
    to this screen.

    Example:

    Finish workout
         ↓
    XP updates
         ↓
    Return to exercises
         ↓
    New level/XP appears
  */
  useFocusEffect(
    useCallback(() => {
      void loadProgress();
    }, [
      loadProgress,
    ])
  );

  // ==========================================
  // PROGRESSION LOOKUP MAP
  // ==========================================

  const progressMap =
    useMemo(() => {
      const map =
        new Map<
          number,
          ExerciseProgress
        >();

      progression.forEach(
        (progress) => {
          map.set(
            progress.exerciseId,
            progress
          );
        }
      );

      return map;
    }, [
      progression,
    ]);

  // ==========================================
  // GROUP EXERCISES
  // ==========================================

  const groups =
    useMemo<
      ExerciseGroup[]
    >(() => {
      const grouped =
        new Map<
          string,
          Exercise[]
        >();

      exercises.forEach(
        (exercise) => {
          const muscle =
            exercise.muscle_group;

          const current =
            grouped.get(
              muscle
            ) ?? [];

          current.push(
            exercise
          );

          grouped.set(
            muscle,
            current
          );
        }
      );

      const orderedGroups =
        muscleOrder
          .filter(
            (muscle) =>
              grouped.has(
                muscle
              )
          )
          .map(
            (muscle) => ({
              muscle,

              items:
                grouped.get(
                  muscle
                ) ?? [],
            })
          );

      /*
        Still show future muscle
        groups that aren't in the
        predefined order.
      */
      grouped.forEach(
        (
          items,
          muscle
        ) => {
          if (
            !muscleOrder.includes(
              muscle
            )
          ) {
            orderedGroups.push({
              muscle,
              items,
            });
          }
        }
      );

      return orderedGroups;
    }, [
      exercises,
    ]);

  // ==========================================
  // GROUP OPEN / CLOSE
  // ==========================================

  const toggleGroup = (
    muscle: string
  ) => {
    setOpenGroups(
      (current) => ({
        ...current,

        [muscle]:
          !current[
            muscle
          ],
      })
    );
  };

  // ==========================================
  // START / ADD EXERCISE
  // ==========================================

  const handleExercisePress =
    async (
      exercise: Exercise
    ) => {
      if (!active) {
        startWorkout();
      }

      await addExerciseToWorkout({
        exercise_id:
          exercise.exercise_id,

        exercise_name:
          exercise.exercise_name,

        muscle_group:
          exercise.muscle_group,
      });

      router.navigate(
        '/workout'
      );
    };

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <View
        style={
          styles.center
        }
      >
        <ActivityIndicator
          size="large"
          color="#BCF16E"
        />

        <Text
          style={
            styles.loadingText
          }
        >
          Loading exercises...
        </Text>
      </View>
    );
  }

  // ==========================================
  // UI
  // ==========================================

  return (
    <ScrollView
      style={
        styles.container
      }
      contentContainerStyle={
        styles.content
      }
    >
      <View
        style={
          styles.header
        }
      >
        <TouchableOpacity
          onPress={() =>
            router.back()
          }
        >
          <Text
            style={
              styles.backText
            }
          >
            ← Back
          </Text>
        </TouchableOpacity>

        <Text
          style={
            styles.title
          }
        >
          Exercise Library
        </Text>

        <Text
          style={
            styles.subtitle
          }
        >
          Train exercises to earn XP and increase their level.
        </Text>
      </View>

      {/* Active workout message */}

      {active ? (
        <View
          style={
            styles.activeWorkoutNotice
          }
        >
          <Text
            style={
              styles.activeWorkoutText
            }
          >
            Workout in progress
          </Text>

          <Text
            style={
              styles.activeWorkoutSubtext
            }
          >
            Selecting an exercise will add it to your current workout.
          </Text>
        </View>
      ) : null}

      {/* Error */}

      {errorMessage ? (
        <Text
          style={
            styles.errorText
          }
        >
          {errorMessage}
        </Text>
      ) : null}

      {/* Exercise groups */}

      {groups.map(
        (group) => {
          const isOpen =
            !!openGroups[
              group.muscle
            ];

          return (
            <View
              key={
                group.muscle
              }
              style={
                styles.groupContainer
              }
            >
              {/* Muscle Header */}

              <TouchableOpacity
                style={
                  styles.groupHeader
                }
                activeOpacity={
                  0.8
                }
                onPress={() =>
                  toggleGroup(
                    group.muscle
                  )
                }
              >
                <View
                  style={
                    styles.groupHeaderText
                  }
                >
                  <Text
                    style={
                      styles.groupTitle
                    }
                  >
                    {
                      group.muscle
                    }
                  </Text>

                  <Text
                    style={
                      styles.groupCount
                    }
                  >
                    {
                      group.items
                        .length
                    }{' '}
                    {group.items
                      .length ===
                    1
                      ? 'exercise'
                      : 'exercises'}
                  </Text>
                </View>

                <View
                  style={
                    styles.headerRight
                  }
                >
                  <Text
                    style={
                      styles.chevron
                    }
                  >
                    {isOpen
                      ? '▲'
                      : '▼'}
                  </Text>

                  {groupGifs[
                    group.muscle
                  ] ? (
                    <Image
                      source={
                        groupGifs[
                          group
                            .muscle
                        ]
                      }
                      style={
                        styles.groupGif
                      }
                      resizeMode="contain"
                    />
                  ) : null}
                </View>
              </TouchableOpacity>

              {/* Exercises */}

              {isOpen &&
                group.items.map(
                  (
                    exercise
                  ) => {
                    const progress =
                      progressMap.get(
                        exercise.exercise_id
                      );

                    /*
                      If the user has
                      never trained the
                      exercise:

                      XP = 0
                      Level = 1
                    */
                    const xp =
                      progress?.xp ??
                      0;

                    const level =
                      progress?.level ??
                      1;

                    const weightMax =
                      progress?.weightMax ??
                      0;

                    return (
                      <TouchableOpacity
                        key={
                          exercise.exercise_id
                        }
                        style={
                          styles.card
                        }
                        activeOpacity={
                          0.7
                        }
                        onPress={() =>
                          void handleExercisePress(
                            exercise
                          )
                        }
                      >
                        {/* Top */}

                        <View
                          style={
                            styles.exerciseTop
                          }
                        >
                          <View
                            style={
                              styles.exerciseTextArea
                            }
                          >
                            <Text
                              style={
                                styles.exerciseName
                              }
                            >
                              {
                                exercise.exercise_name
                              }
                            </Text>

                            <Text
                              style={
                                styles.exerciseLevel
                              }
                            >
                              Level{' '}
                              {level}
                            </Text>
                          </View>

                          <Text
                            style={
                              styles.addText
                            }
                          >
                            +
                          </Text>
                        </View>

                        {/* XP Bar */}

                        <View
                          style={
                            styles.xpContainer
                          }
                        >
                          <XpProgressBar
                            totalXp={
                              xp
                            }
                            width={
                              230
                            }
                          />
                        </View>

                        {/* Stats */}

                        <View
                          style={
                            styles.statsRow
                          }
                        >
                          <View
                            style={
                              styles.stat
                            }
                          >
                            <Text
                              style={
                                styles.statLabel
                              }
                            >
                              Weight PR
                            </Text>

                            <Text
                              style={
                                styles.statValue
                              }
                            >
                              {weightMax >
                              0
                                ? `${displayWeight(weightMax, unit)} ${unit}`
                                : '--'}
                            </Text>
                          </View>

                          <View
                            style={
                              styles.stat
                            }
                          >
                            <Text
                              style={
                                styles.statLabel
                              }
                            >
                              Sets
                            </Text>

                            <Text
                              style={
                                styles.statValue
                              }
                            >
                              {progress?.totalSets ??
                                0}
                            </Text>
                          </View>

                          <View
                            style={
                              styles.stat
                            }
                          >
                            <Text
                              style={
                                styles.statLabel
                              }
                            >
                              Volume
                            </Text>

                            <Text
                              style={
                                styles.statValue
                              }
                            >
                              {Math.round(
                                progress?.totalVolume ??
                                  0
                              ).toLocaleString()}
                            </Text>
                          </View>
                        </View>

                        {/* Instructions */}

                        {exercise.instructions ? (
                          <Text
                            style={
                              styles.instructions
                            }
                            numberOfLines={
                              2
                            }
                          >
                            {
                              exercise.instructions
                            }
                          </Text>
                        ) : null}
                      </TouchableOpacity>
                    );
                  }
                )}
            </View>
          );
        }
      )}
    </ScrollView>
  );
}

// ============================================
// STYLES
// ============================================

const baseStyles =
  StyleSheet.create({
    container: {
      flex: 1,

      backgroundColor:
        '#282828',
    },

    content: {
      padding: 18,

      paddingBottom: 60,
    },

    center: {
      flex: 1,

      backgroundColor:
        '#282828',

      alignItems:
        'center',

      justifyContent:
        'center',
    },

    loadingText: {
      color: '#FFFFFF',

      marginTop: 12,

      fontSize: 15,
    },

    header: {
      marginBottom: 18,
    },

    backText: {
      color: '#BCF16E',

      fontSize: 16,

      fontWeight: '700',

      marginBottom: 14,
    },

    title: {
      color: '#FFFFFF',

      fontSize: 30,

      fontWeight: '900',
    },

    subtitle: {
      color: '#9CA3AF',

      fontSize: 14,

      marginTop: 5,
    },

    activeWorkoutNotice: {
      backgroundColor:
        '#1E293B',

      borderRadius: 12,

      padding: 14,

      marginBottom: 18,

      borderWidth: 1,

      borderColor:
        '#34A853',
    },

    activeWorkoutText: {
      color: '#BCF16E',

      fontSize: 15,

      fontWeight: '900',
    },

    activeWorkoutSubtext: {
      color: '#D1D5DB',

      fontSize: 12,

      marginTop: 4,
    },

    errorText: {
      color: '#F87171',

      textAlign: 'center',

      marginBottom: 18,
    },

    groupContainer: {
      marginBottom: 14,
    },

    groupHeader: {
      minHeight: 82,

      backgroundColor:
        '#BCF16E',

      borderRadius: 12,

      paddingHorizontal: 16,

      paddingVertical: 10,

      flexDirection:
        'row',

      alignItems:
        'center',

      justifyContent:
        'space-between',
    },

    groupHeaderText: {
      flex: 1,
    },

    groupTitle: {
      color: '#1E293B',

      fontSize: 20,

      fontWeight: '900',
    },

    groupCount: {
      color: '#374151',

      fontSize: 12,

      fontWeight: '600',

      marginTop: 4,
    },

    headerRight: {
      flexDirection:
        'row',

      alignItems:
        'center',

      gap: 12,
    },

    chevron: {
      color: '#1E293B',

      fontSize: 15,

      fontWeight: '900',
    },

    groupGif: {
      width: 65,

      height: 65,
    },

    card: {
      backgroundColor:
        '#1E293B',

      borderRadius: 12,

      padding: 15,

      marginTop: 8,
    },

    exerciseTop: {
      flexDirection:
        'row',

      alignItems:
        'center',
    },

    exerciseTextArea: {
      flex: 1,

      paddingRight: 12,
    },

    exerciseName: {
      color: '#FFFFFF',

      fontSize: 17,

      fontWeight: '900',
    },

    exerciseLevel: {
      color: '#BCF16E',

      fontSize: 13,

      fontWeight: '800',

      marginTop: 3,
    },

    addText: {
      color: '#BCF16E',

      fontSize: 28,

      fontWeight: '900',
    },

    xpContainer: {
      marginTop: 12,

      alignItems:
        'flex-start',
    },

    statsRow: {
      flexDirection:
        'row',

      marginTop: 12,

      gap: 8,
    },

    stat: {
      flex: 1,

      backgroundColor:
        '#111827',

      borderRadius: 8,

      padding: 8,

      alignItems:
        'center',
    },

    statLabel: {
      color: '#9CA3AF',

      fontSize: 10,

      fontWeight: '700',
    },

    statValue: {
      color: '#FFFFFF',

      fontSize: 12,

      fontWeight: '900',

      marginTop: 2,
    },

    instructions: {
      color: '#9CA3AF',

      fontSize: 12,

      lineHeight: 17,

      marginTop: 12,
    },
  });