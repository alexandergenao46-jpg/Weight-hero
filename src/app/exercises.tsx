import {
  useActiveWorkout,
} from '@/contexts/ActiveWorkoutContext';

import {
  supabase,
} from '@/services/supabase';

import {
  router,
} from 'expo-router';

import {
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

const groupGifs:
  Record<string, any> = {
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

export default function ExercisesScreen() {
  const {
    active,
    startWorkout,
    addExerciseToWorkout,
  } =
    useActiveWorkout();

  const [
    exercises,
    setExercises,
  ] = useState<
    Exercise[]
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
    openGroups,
    setOpenGroups,
  ] = useState<
    Record<
      string,
      boolean
    >
  >({});

  /*
    Load exercises from Supabase.
  */
  useEffect(() => {
    async function loadExercises() {
      try {
        setLoading(true);

        setErrorMessage('');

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
        setLoading(false);
      }
    }

    loadExercises();
  }, []);

  /*
    Convert the flat Supabase
    exercise list into muscle
    groups.
  */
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

      /*
        Display our known muscle
        groups in the preferred
        order first.
      */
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
        If the database later gets
        a new muscle group that is
        not in muscleOrder, still
        display it.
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
            orderedGroups.push(
              {
                muscle,
                items,
              }
            );
          }
        }
      );

      return orderedGroups;
    }, [
      exercises,
    ]);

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

  /*
    Add an exercise to the
    persistent active workout.

    If no workout exists yet,
    start one first.
  */
  const handleExercisePress =
    async (
      exercise: Exercise
    ) => {
      if (!active) {
        startWorkout();
      }

      await addExerciseToWorkout(
        {
          exercise_id:
            exercise.exercise_id,

          exercise_name:
            exercise.exercise_name,

          muscle_group:
            exercise.muscle_group,
        }
      );

      /*
        Go to the Workout tab.

        ActiveWorkoutContext keeps
        the session alive while
        moving between tabs.
      */
      router.navigate(
        '/workout'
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
          Choose an exercise to add it to your workout.
        </Text>
      </View>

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

      {errorMessage ? (
        <Text
          style={
            styles.errorText
          }
        >
          {errorMessage}
        </Text>
      ) : null}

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

              {isOpen &&
                group.items.map(
                  (
                    exercise
                  ) => (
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
                      </View>

                      <Text
                        style={
                          styles.addText
                        }
                      >
                        +
                      </Text>
                    </TouchableOpacity>
                  )
                )}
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

      borderRadius: 10,

      padding: 15,

      marginTop: 8,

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

      fontSize: 16,

      fontWeight: '800',
    },

    instructions: {
      color: '#9CA3AF',

      fontSize: 12,

      lineHeight: 17,

      marginTop: 5,
    },

    addText: {
      color: '#BCF16E',

      fontSize: 28,

      fontWeight: '900',
    },
  });