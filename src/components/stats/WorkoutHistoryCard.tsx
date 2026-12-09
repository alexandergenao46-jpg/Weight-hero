import { useAppStyles } from '@/hooks/use-app-styles';
import { usePreferences, displayWeight } from '@/contexts/PreferencesContext';
import type {
    WorkoutHistoryItem,
} from '@/types/workoutHistory';

import {
    getExerciseName,
    getWorkoutTotals,
} from '@/utils/workoutStats';

import {
  StyleSheet,
  Text,
  View,
} from 'react-native';
import PressableButton from '@/components/ui/PressableButton';

type Props = {
  workout:
    WorkoutHistoryItem;

  expanded: boolean;

  onToggle:
    () => void;
};

export default function WorkoutHistoryCard({
  workout,
  expanded,
  onToggle,
}: Props) {
  const styles = useAppStyles(baseStyles);
  const { unit } = usePreferences();
  const totals =
    getWorkoutTotals(
      workout
    );

  return (
    <View
      style={
        styles.workoutCard
      }
    >
      <PressableButton
        style={
          styles.workoutHeader
        }
        onPress={
          onToggle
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
              .length === 1
              ? 'exercise'
              : 'exercises'}{' '}
            • {totals.sets}{' '}
            sets •{' '}
            {displayWeight(totals.volume, unit).toLocaleString()}{' '}
            {unit} volume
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
      </PressableButton>

      {expanded ? (
        <View
          style={
            styles.workoutDetails
          }
        >
          {workout.workout_exercises.map(
            (exercise) => (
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
                    (set) =>
                      set.completed
                  )
                  .map(
                    (set) => (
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
                          {displayWeight(Number(set.weight), unit)}{' '}
                          {unit} ×{' '}
                          {set.reps}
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

const baseStyles =
  StyleSheet.create({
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