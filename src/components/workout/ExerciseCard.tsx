
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRef } from 'react';
import { Platform } from 'react-native';

import { useDashboard } from '@/components/ui/Dashboard';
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

import {
  getMuscleGroupGif,
} from '@/constants/muscleGroupGifs';

type Props = {
  exercise: SessionExercise;

  onUpdateSet: (
    exerciseId: number,
    setId: number,
    changes: Partial<WorkoutSet>
  ) => void;

  onAddSet: (exerciseId: number) => void;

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
  const { colors } = useDashboard();
  const gifRef = useRef<Image>(null);

  const { workoutUnit } = useActiveWorkout();

  const muscleGif = getMuscleGroupGif(
    exercise.group ?? ''
  );

  // ============================================
  // EXERCISE PROGRESS
  // ============================================

  const totalSets = exercise.sets.length;

  const completedSets = exercise.sets.filter(
    set => set.done
  ).length;

  const completionPercentage =
    totalSets > 0
      ? (completedSets / totalSets) * 100
      : 0;

  // ============================================
  // EXERCISE CARD
  // ============================================

  return (
    <View
      style={[
        styles.exerciseCard,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
      ]}
    >
      {/* Exercise header */}

      <View style={styles.exerciseHeader}>
        {muscleGif ? (
          <View
            style={[
              styles.gifContainer,
              {
                backgroundColor: colors.inner,
              },
            ]}
          >
            <Image
              ref={gifRef}
              source={muscleGif}
              style={styles.exerciseGif}
              contentFit="contain"
              autoplay={true}
              onLoad={() => {
                if (Platform.OS === 'android') {
                  void gifRef.current?.startAnimating();
                }
              }}
            />
          </View>
        ) : null}

        <View style={styles.exerciseTitleArea}>
          <Text
            style={[
              styles.exerciseTitle,
              { color: colors.text },
            ]}
          >
            {exercise.name}
          </Text>

          <Text
            style={[
              styles.exerciseGroup,
              { color: colors.accent },
            ]}
          >
            {exercise.group}
          </Text>

          <Text
            style={[
              styles.exerciseProgress,
              { color: colors.muted },
            ]}
          >
            {completedSets} of {totalSets} sets completed
          </Text>
        </View>

        {/* Remove exercise */}

        <PressableButton
          style={[
            styles.removeExerciseButton,
            {
              backgroundColor: colors.inner,
              borderColor: colors.border,
            },
          ]}
          onPress={() =>
            onRemoveExercise(
              exercise.exerciseId
            )
          }
        >
          <Ionicons
            name="trash-outline"
            size={20}
            color="#F87171"
          />
        </PressableButton>
      </View>

      {/* Exercise completion bar */}

      <View
        style={[
          styles.progressTrack,
          {
            backgroundColor: colors.inner,
          },
        ]}
      >
        <View
          style={[
            styles.progressFill,
            {
              backgroundColor: colors.accent,
              width: `${completionPercentage}%`,
            },
          ]}
        />
      </View>

      {/* Set table header */}

      <View style={styles.tableHeader}>
        <Text
          style={[
            styles.headerText,
            styles.colSet,
            { color: colors.muted },
          ]}
        >
          Set
        </Text>

        <Text
          style={[
            styles.headerText,
            styles.colPrevious,
            { color: colors.muted },
          ]}
        >
          Previous
        </Text>

        <Text
          style={[
            styles.headerText,
            styles.colInput,
            { color: colors.muted },
          ]}
        >
          {workoutUnit}
        </Text>

        <Text
          style={[
            styles.headerText,
            styles.colInput,
            { color: colors.muted },
          ]}
        >
          Reps
        </Text>

        <View style={styles.colCheck}>
          <Ionicons
            name="checkmark"
            size={18}
            color={colors.muted}
          />
        </View>

        <View style={styles.colDelete} />
      </View>

      {/* Workout sets */}

      {exercise.sets.map((set, index) => {
        const previous =
          exercise.previousSets.find(
            previousSet =>
              previousSet.set_number === index + 1
          );

        return (
          <View
            key={set.id}
            style={[
              styles.row,
              {
                backgroundColor: colors.inner,

                borderColor: set.done
                  ? colors.accent
                  : colors.border,
              },
              set.done && styles.rowDone,
            ]}
          >
            {/* Set number */}

            <Text
              style={[
                styles.setNumber,
                styles.colSet,
                {
                  color: set.done
                    ? colors.accent
                    : colors.text,
                },
              ]}
            >
              {index + 1}
            </Text>

            {/* Previous set */}

            <View style={styles.colPrevious}>
              <Text
                style={[
                  styles.previousText,
                  {
                    color: colors.muted,
                  },
                ]}
                numberOfLines={2}
              >
                {previous
                  ? `${displayWeight(
                      previous.weight,
                      workoutUnit
                    )} × ${previous.reps}`
                  : '--'}
              </Text>
            </View>

            {/* Weight input */}

            <View style={styles.colInput}>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    color: colors.text,
                  },
                ]}
                value={set.weight}
                onChangeText={text =>
                  onUpdateSet(
                    exercise.exerciseId,
                    set.id,
                    {
                      weight: text,
                    }
                  )
                }
                placeholder="0"
                placeholderTextColor={colors.muted}
                keyboardType="decimal-pad"
                selectTextOnFocus
              />
            </View>

            {/* Repetition input */}

            <View style={styles.colInput}>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    color: colors.text,
                  },
                ]}
                value={set.reps}
                onChangeText={text =>
                  onUpdateSet(
                    exercise.exerciseId,
                    set.id,
                    {
                      reps: text,
                    }
                  )
                }
                placeholder="0"
                placeholderTextColor={colors.muted}
                keyboardType="number-pad"
                selectTextOnFocus
              />
            </View>

            {/* Complete set checkbox */}

            <View style={styles.colCheck}>
              <PressableButton
                style={[
                  styles.checkBox,
                  {
                    backgroundColor: set.done
                      ? '#BCF16E'
                      : colors.surface,

                    borderColor: set.done
                      ? '#BCF16E'
                      : colors.border,
                  },
                ]}
                onPress={() =>
                  onUpdateSet(
                    exercise.exerciseId,
                    set.id,
                    {
                      done: !set.done,
                    }
                  )
                }
              >
                <Ionicons
                  name="checkmark"
                  size={22}
                  color={
                    set.done
                      ? '#17210D'
                      : colors.muted
                  }
                />
              </PressableButton>
            </View>

            {/* Remove set */}

            <View style={styles.colDelete}>
              <PressableButton
                style={styles.deleteButton}
                onPress={() =>
                  onRemoveSet(
                    exercise.exerciseId,
                    set.id
                  )
                }
              >
                <Ionicons
                  name="close"
                  size={20}
                  color="#F87171"
                />
              </PressableButton>
            </View>
          </View>
        );
      })}

      {/* Add set button */}

      <PressableButton
        style={[
          styles.addSetButton,
          {
            backgroundColor: colors.inner,
            borderColor: colors.border,
          },
        ]}
        onPress={() =>
          onAddSet(exercise.exerciseId)
        }
      >
        <Ionicons
          name="add"
          size={22}
          color={colors.accent}
        />

        <Text
          style={[
            styles.addSetButtonText,
            {
              color: colors.accent,
            },
          ]}
        >
          Add Set
        </Text>
      </PressableButton>
    </View>
  );
}

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
  exerciseCard: {
    borderWidth: 1,
    borderRadius: 18,

    padding: 12,

    gap: 10,
  },

  exerciseHeader: {
    flexDirection: 'row',
    alignItems: 'center',

    gap: 10,

    marginBottom: 2,
  },

  gifContainer: {
    width: '17%',
    maxWidth: 80,

    aspectRatio: 1,

    borderRadius: 12,

    overflow: 'hidden',

    alignItems: 'center',
    justifyContent: 'center',
  },

  exerciseGif: {
    width: '100%',
    height: '100%',
  },

  exerciseTitleArea: {
    flex: 1,
    minWidth: 0,

    gap: 4,
  },

  exerciseTitle: {
    fontSize: 19,
    fontWeight: '800',
  },

  exerciseGroup: {
    fontSize: 13,
    fontWeight: '600',
  },

  exerciseProgress: {
    fontSize: 11,
    fontWeight: '500',
  },

  removeExerciseButton: {
    width: 44,
    height: 44,

    borderWidth: 1,
    borderRadius: 10,

    alignItems: 'center',
    justifyContent: 'center',
  },

  progressTrack: {
    width: '100%',
    height: 6,

    borderRadius: 3,

    overflow: 'hidden',

    marginBottom: 4,
  },

  progressFill: {
    height: '100%',

    borderRadius: 3,
  },

  tableHeader: {
    flexDirection: 'row',

    alignItems: 'center',

    paddingHorizontal: 4,
  },

  headerText: {
    fontSize: 11,
    fontWeight: '600',

    textAlign: 'center',
  },

  row: {
    flexDirection: 'row',

    alignItems: 'center',

    borderWidth: 1,
    borderRadius: 10,

    paddingVertical: 6,
    paddingHorizontal: 3,
  },

  rowDone: {
    borderWidth: 1,
  },

  colSet: {
    width: '9%',

    textAlign: 'center',
  },

  colPrevious: {
    width: '22%',

    alignItems: 'center',
    justifyContent: 'center',

    paddingHorizontal: 2,
  },

  colInput: {
    flex: 1,
    minWidth: 0,

    paddingHorizontal: 2,
  },

  colCheck: {
    width: '15%',

    alignItems: 'center',
    justifyContent: 'center',
  },

  colDelete: {
    width: '10%',

    alignItems: 'center',
    justifyContent: 'center',
  },

  setNumber: {
    fontSize: 14,
    fontWeight: '800',
  },

  previousText: {
    fontSize: 11,
    fontWeight: '600',

    textAlign: 'center',
  },

  input: {
    minWidth: 0,
    minHeight: 44,

    borderWidth: 1,
    borderRadius: 8,

    paddingVertical: 8,
    paddingHorizontal: 2,

    fontSize: 14,
    fontWeight: '700',

    textAlign: 'center',

    fontVariant: ['tabular-nums'],
  },

  checkBox: {
    width: '92%',
    maxWidth: 44,
    minHeight: 44,

    borderWidth: 1,
    borderRadius: 8,

    alignItems: 'center',
    justifyContent: 'center',
  },

  deleteButton: {
    width: '100%',
    minHeight: 44,

    alignItems: 'center',
    justifyContent: 'center',
  },

  addSetButton: {
    flexDirection: 'row',

    alignItems: 'center',
    justifyContent: 'center',

    minHeight: 48,

    borderWidth: 1,
    borderRadius: 12,

    paddingVertical: 12,

    marginTop: 4,

    gap: 6,
  },

  addSetButtonText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
