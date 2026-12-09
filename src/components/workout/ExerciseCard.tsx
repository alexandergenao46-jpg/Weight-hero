import { Image } from 'expo-image';
import { useAppStyles } from '@/hooks/use-app-styles';
import { useActiveWorkout } from '@/contexts/ActiveWorkoutContext';
import { displayWeight } from '@/contexts/PreferencesContext';
import type {
  SessionExercise,
  WorkoutSet,
} from '@/contexts/ActiveWorkoutContext';

import {

  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import PressableButton from '@/components/ui/PressableButton';

import { getMuscleGroupGif } from '@/constants/muscleGroupGifs';

type Props = {
  exercise: SessionExercise;

  onUpdateSet: (
    exerciseId: number,
    setId: number,
    changes: Partial<WorkoutSet>
  ) => void;

  onAddSet: (
    exerciseId: number
  ) => void;

  onRemoveSet: (
    exerciseId: number,
    setId: number
  ) => void;

  onRemoveExercise: (
    exerciseId: number
  ) => void;
};

export default function ExerciseCard({
  exercise,

  onUpdateSet,
  onAddSet,
  onRemoveSet,
  onRemoveExercise,
}: Props) {
  const styles = useAppStyles(baseStyles);
  const { workoutUnit } = useActiveWorkout();
  const muscleGif = getMuscleGroupGif(exercise.group ?? '');
  return (
    <View
      style={
        styles.exerciseCard
      }
    >
      <View
        style={
          styles.exerciseHeader
        }
      >
        {muscleGif ? (
          <Image
            source={muscleGif}
            style={
              styles.exerciseGif
            }
            contentFit="contain"
          />
        ) : null}

        <View
          style={
            styles.exerciseTitleArea
          }
        >
          <Text
            style={
              styles.exerciseTitle
            }
          >
            {exercise.name}
          </Text>

          <Text
            style={
              styles.exerciseGroup
            }
          >
            {exercise.group}
          </Text>
        </View>

        <PressableButton
          style={
            styles.removeExerciseButton
          }
          onPress={() =>
            onRemoveExercise(
              exercise.exerciseId
            )
          }
        >
          <Text
            style={
              styles.removeExerciseText
            }
          >
            Remove
          </Text>
        </PressableButton>
      </View>

      <View
        style={
          styles.tableHeader
        }
      >
        <Text
          style={[
            styles.headerText,
            styles.colSet,
          ]}
        >
          Set
        </Text>

        <Text
          style={[
            styles.headerText,
            styles.colPrevious,
          ]}
        >
          Previous
        </Text>

        <Text
          style={[
            styles.headerText,
            styles.colInput,
          ]}
        >
          {workoutUnit}
        </Text>

        <Text
          style={[
            styles.headerText,
            styles.colInput,
          ]}
        >
          Reps
        </Text>

        <Text
          style={[
            styles.headerText,
            styles.colCheck,
          ]}
        >
          ✓
        </Text>

        <View
          style={
            styles.colDelete
          }
        />
      </View>

      {exercise.sets.map(
        (
          set,
          index
        ) => {
          const previous =
            exercise.previousSets.find(
              (
                previousSet
              ) =>
                previousSet.set_number ===
                index + 1
            );

          return (
            <View
              key={
                set.id
              }
              style={[
                styles.row,

                set.done &&
                  styles.rowDone,
              ]}
            >
              <Text
                style={[
                  styles.setNumber,
                  styles.colSet,
                ]}
              >
                {index + 1}
              </Text>

              <View
                style={
                  styles.colPrevious
                }
              >
                <Text
                  style={
                    styles.previousText
                  }
                >
                  {previous
                    ? `${displayWeight(previous.weight, workoutUnit)} × ${previous.reps}`
                    : '--'}
                </Text>
              </View>

              <View
                style={
                  styles.colInput
                }
              >
                <TextInput
                  style={
                    styles.input
                  }
                  value={
                    set.weight
                  }
                  onChangeText={(
                    text
                  ) =>
                    onUpdateSet(
                      exercise.exerciseId,
                      set.id,
                      {
                        weight:
                          text,
                      }
                    )
                  }
                  placeholder="0"
                  placeholderTextColor="#6b7280"
                  keyboardType="decimal-pad"
                />
              </View>

              <View
                style={
                  styles.colInput
                }
              >
                <TextInput
                  style={
                    styles.input
                  }
                  value={
                    set.reps
                  }
                  onChangeText={(
                    text
                  ) =>
                    onUpdateSet(
                      exercise.exerciseId,
                      set.id,
                      {
                        reps:
                          text,
                      }
                    )
                  }
                  placeholder="0"
                  placeholderTextColor="#6b7280"
                  keyboardType="number-pad"
                />
              </View>

              <View
                style={
                  styles.colCheck
                }
              >
                <PressableButton
                  style={[
                    styles.checkBox,

                    set.done &&
                      styles.checkBoxDone,
                  ]}
                  onPress={() =>
                    onUpdateSet(
                      exercise.exerciseId,
                      set.id,
                      {
                        done:
                          !set.done,
                      }
                    )
                  }
                >
                  <Text
                    style={
                      styles.checkMark
                    }
                  >
                    {set.done
                      ? '✓'
                      : ''}
                  </Text>
                </PressableButton>
              </View>

              <View
                style={
                  styles.colDelete
                }
              >
                <PressableButton
                  onPress={() =>
                    onRemoveSet(
                      exercise.exerciseId,
                      set.id
                    )
                  }
                >
                  <Text
                    style={
                      styles.deleteText
                    }
                  >
                    ×
                  </Text>
                </PressableButton>
              </View>
            </View>
          );
        }
      )}

      <PressableButton
        style={
          styles.addSetButton
        }
        onPress={() =>
          onAddSet(
            exercise.exerciseId
          )
        }
      >
        <Text
          style={
            styles.addSetButtonText
          }
        >
          + Add Set
        </Text>
      </PressableButton>
    </View>
  );
}

const baseStyles =
  StyleSheet.create({
    exerciseCard: {
      backgroundColor:
        '#1E293B',

      borderRadius: 14,

      padding: 16,

      marginBottom: 18,
    },

    exerciseHeader: {
      flexDirection: 'row',

      alignItems: 'center',

      marginBottom: 18,
    },

    exerciseGif: {
      width: '16%',
      aspectRatio: 1,
      maxWidth: 80,

      borderRadius: 10,

      marginRight: 12,
    },

    exerciseTitleArea: {
      flex: 1,
      minWidth: 0,
    },

    exerciseTitle: {
      color: '#FFFFFF',

      fontSize: 21,

      fontWeight: '900',
    },

    exerciseGroup: {
      color: '#BCF16E',

      fontSize: 13,

      marginTop: 3,
    },

    removeExerciseButton: {
      backgroundColor:
        '#374151',

      borderRadius: 8,

      paddingVertical: 8,

      paddingHorizontal: 10,
    },

    removeExerciseText: {
      color: '#F87171',

      fontWeight: '700',

      fontSize: 12,
    },

    tableHeader: {
      flexDirection: 'row',

      alignItems: 'center',

      marginBottom: 8,
    },

    headerText: {
      color: '#9CA3AF',

      fontSize: 12,

      fontWeight: '700',

      textAlign: 'center',
    },

    row: {
      flexDirection: 'row',

      alignItems: 'center',

      backgroundColor:
        '#BCF16E',

      paddingVertical: 8,

      borderRadius: 9,

      marginBottom: 8,
    },

    rowDone: {
      backgroundColor:
        '#8FD14F',
    },

    colSet: {
      width: '10%',

      textAlign: 'center',
    },

    colPrevious: {
      width: '22%',

      alignItems: 'center',

      justifyContent:
        'center',
    },

    colInput: {
      flex: 1,

      paddingHorizontal: 2,
    },

    colCheck: {
      width: '13%',

      alignItems: 'center',
    },

    colDelete: {
      width: '10%',

      alignItems: 'center',
    },

    setNumber: {
      color: '#1E293B',

      fontWeight: '800',
    },

    previousText: {
      color: '#1E293B',

      fontSize: 12,

      fontWeight: '700',
    },

    input: {
      minWidth: 0,
      minHeight: 44,
      backgroundColor:
        '#FFFFFF',

      color: '#1E293B',

      borderRadius: 7,

      paddingVertical: 8,

      paddingHorizontal: 4,

      textAlign: 'center',

      fontWeight: '700',
    },

    checkBox: {
      width: '90%',
      maxWidth: 42,
      minHeight: 40,

      borderRadius: 7,

      backgroundColor:
        '#FFFFFF',

      justifyContent:
        'center',

      alignItems: 'center',
    },

    checkBoxDone: {
      backgroundColor:
        '#34A853',
    },

    checkMark: {
      color: '#FFFFFF',

      fontSize: 18,

      fontWeight: '900',
    },

    deleteText: {
      color: '#B91C1C',

      fontSize: 22,

      fontWeight: '900',
    },

    addSetButton: {
      backgroundColor:
        '#374151',

      paddingVertical: 11,

      borderRadius: 9,

      alignItems: 'center',

      marginTop: 4,
    },

    addSetButtonText: {
      color: '#BCF16E',

      fontWeight: '800',
    },
  });