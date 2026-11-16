import XpProgressBar from '@/components/progression/XpProgressBar';

import {
    getExerciseProgress,
    type ExerciseProgress,
} from '@/services/progressionService';

import { supabase } from '@/services/supabase';

import { useFocusEffect } from 'expo-router';

import {
    useCallback,
    useState,
} from 'react';

import {
    ActivityIndicator,
    StyleSheet,
    Text,
    View,
} from 'react-native';

type ExerciseDisplay = ExerciseProgress & {
  exerciseName: string;
  muscleGroup: string;
};

export default function ExerciseProgressSection() {
  const [
    exercises,
    setExercises,
  ] = useState<
    ExerciseDisplay[]
  >([]);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    errorMessage,
    setErrorMessage,
  ] = useState('');

  const loadProgress =
    useCallback(async () => {
      try {
        setLoading(true);
        setErrorMessage('');

        /*
          First load the user's
          progression records.
        */
        const progress =
          await getExerciseProgress();

        if (
          progress.length === 0
        ) {
          setExercises([]);
          return;
        }

        const exerciseIds =
          progress.map(
            (item) =>
              item.exerciseId
          );

        /*
          Then get the exercise names
          belonging to those IDs.
        */
        const {
          data:
            exerciseRows,
          error,
        } =
          await supabase
            .from('exercises')
            .select(`
              exercise_id,
              exercise_name,
              muscle_group
            `)
            .in(
              'exercise_id',
              exerciseIds
            );

        if (error) {
          throw error;
        }

        const nameMap =
          new Map<
            number,
            {
              name: string;
              group: string;
            }
          >();

        (
          exerciseRows ?? []
        ).forEach(
          (exercise) => {
            nameMap.set(
              Number(
                exercise.exercise_id
              ),
              {
                name:
                  exercise.exercise_name,

                group:
                  exercise.muscle_group,
              }
            );
          }
        );

        const combined =
          progress
            .map(
              (
                item
              ): ExerciseDisplay => {
                const info =
                  nameMap.get(
                    item.exerciseId
                  );

                return {
                  ...item,

                  exerciseName:
                    info?.name ??
                    'Exercise',

                  muscleGroup:
                    info?.group ??
                    '',
                };
              }
            )
            .sort(
              (a, b) =>
                b.level -
                  a.level ||
                b.xp -
                  a.xp ||
                a.exerciseName.localeCompare(
                  b.exerciseName
                )
            );

        setExercises(
          combined
        );
      } catch (error) {
        console.error(
          'Could not load exercise progress:',
          error
        );

        setErrorMessage(
          'Could not load exercise progression.'
        );
      } finally {
        setLoading(false);
      }
    }, []);

  /*
    Refresh automatically whenever
    Stats comes back into focus.
  */
  useFocusEffect(
    useCallback(() => {
      void loadProgress();
    }, [
      loadProgress,
    ])
  );

  return (
    <View
      style={
        styles.section
      }
    >
      <Text
        style={
          styles.title
        }
      >
        Exercise Progress
      </Text>

      <Text
        style={
          styles.subtitle
        }
      >
        Train exercises to earn XP and increase their individual levels.
      </Text>

      {loading ? (
        <View
          style={
            styles.loading
          }
        >
          <ActivityIndicator
            color="#BCF16E"
          />

          <Text
            style={
              styles.loadingText
            }
          >
            Loading progression...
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

      {!loading &&
      !errorMessage &&
      exercises.length ===
        0 ? (
        <View
          style={
            styles.emptyCard
          }
        >
          <Text
            style={
              styles.emptyTitle
            }
          >
            No exercise XP yet
          </Text>

          <Text
            style={
              styles.emptyText
            }
          >
            Finish a workout to begin leveling your exercises.
          </Text>
        </View>
      ) : null}

      {exercises.map(
        (exercise) => (
          <View
            key={
              exercise.exerciseId
            }
            style={
              styles.card
            }
          >
            <View
              style={
                styles.header
              }
            >
              <View
                style={
                  styles.headerText
                }
              >
                <Text
                  style={
                    styles.exerciseName
                  }
                >
                  {
                    exercise.exerciseName
                  }
                </Text>

                <Text
                  style={
                    styles.muscleGroup
                  }
                >
                  {
                    exercise.muscleGroup
                  }
                </Text>
              </View>

              <View
                style={
                  styles.levelBadge
                }
              >
                <Text
                  style={
                    styles.levelLabel
                  }
                >
                  LVL
                </Text>

                <Text
                  style={
                    styles.levelNumber
                  }
                >
                  {
                    exercise.level
                  }
                </Text>
              </View>
            </View>

            <View
              style={
                styles.xpArea
              }
            >
              <XpProgressBar
                totalXp={
                  exercise.xp
                }
                width={250}
              />
            </View>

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
                  {exercise.weightMax >
                  0
                    ? `${exercise.weightMax} lb`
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
                  Rep PR
                </Text>

                <Text
                  style={
                    styles.statValue
                  }
                >
                  {exercise.repMax >
                  0
                    ? exercise.repMax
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
                  {
                    exercise.totalSets
                  }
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
                    exercise.totalVolume
                  ).toLocaleString()}
                </Text>
              </View>
            </View>
          </View>
        )
      )}
    </View>
  );
}

const styles =
  StyleSheet.create({
    section: {
      marginBottom: 30,
    },

    title: {
      color: '#FFFFFF',

      fontSize: 24,

      fontWeight: '900',
    },

    subtitle: {
      color: '#9CA3AF',

      fontSize: 13,

      marginTop: 4,

      marginBottom: 14,
    },

    loading: {
      backgroundColor:
        '#1E293B',

      borderRadius: 12,

      padding: 18,

      alignItems: 'center',
    },

    loadingText: {
      color: '#D1D5DB',

      marginTop: 8,
    },

    errorText: {
      color: '#F87171',

      textAlign: 'center',

      marginVertical: 15,
    },

    emptyCard: {
      backgroundColor:
        '#1E293B',

      borderRadius: 12,

      padding: 20,

      alignItems: 'center',
    },

    emptyTitle: {
      color: '#BCF16E',

      fontSize: 17,

      fontWeight: '900',
    },

    emptyText: {
      color: '#9CA3AF',

      fontSize: 12,

      marginTop: 5,

      textAlign: 'center',
    },

    card: {
      backgroundColor:
        '#1E293B',

      borderRadius: 14,

      padding: 16,

      marginBottom: 12,
    },

    header: {
      flexDirection: 'row',

      alignItems: 'center',
    },

    headerText: {
      flex: 1,
    },

    exerciseName: {
      color: '#FFFFFF',

      fontSize: 18,

      fontWeight: '900',
    },

    muscleGroup: {
      color: '#BCF16E',

      fontSize: 12,

      fontWeight: '700',

      marginTop: 3,
    },

    levelBadge: {
      backgroundColor:
        '#BCF16E',

      borderRadius: 9,

      minWidth: 58,

      paddingVertical: 6,

      alignItems: 'center',
    },

    levelLabel: {
      color: '#1E293B',

      fontSize: 9,

      fontWeight: '900',
    },

    levelNumber: {
      color: '#1E293B',

      fontSize: 18,

      fontWeight: '900',
    },

    xpArea: {
      marginTop: 14,

      alignItems:
        'flex-start',
    },

    statsRow: {
      flexDirection: 'row',

      gap: 7,

      marginTop: 14,
    },

    stat: {
      flex: 1,

      backgroundColor:
        '#111827',

      borderRadius: 8,

      paddingVertical: 8,

      paddingHorizontal: 4,

      alignItems: 'center',
    },

    statLabel: {
      color: '#9CA3AF',

      fontSize: 9,

      fontWeight: '700',
    },

    statValue: {
      color: '#FFFFFF',

      fontSize: 11,

      fontWeight: '900',

      marginTop: 3,
    },
  });