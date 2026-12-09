
import { useDashboard } from '@/components/ui/Dashboard';
import { useAppStyles } from '@/hooks/use-app-styles';

import {
  displayWeight,
  usePreferences,
} from '@/contexts/PreferencesContext';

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
  workout: WorkoutHistoryItem;
  expanded: boolean;
  onToggle: () => void;
};

export default function WorkoutHistoryCard({
  workout,
  expanded,
  onToggle,
}: Props) {
  const styles = useAppStyles(baseStyles);
  const { colors } = useDashboard();
  const { unit } = usePreferences();

  const totals = getWorkoutTotals(workout);

  const exerciseCount =
    workout.workout_exercises.length;

  const volume = displayWeight(
    totals.volume,
    unit
  ).toLocaleString();

  return (
    <View
      style={[
        styles.workoutCard,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
      ]}
    >
      {/* Workout summary */}

      <PressableButton
        style={styles.workoutHeader}
        onPress={onToggle}
      >
        {/* Workout title */}

        <View style={styles.headerRow}>
          <View style={styles.workoutHeaderText}>
            <Text
              style={[
                styles.workoutName,
                { color: colors.text },
              ]}
            >
              {workout.workout_name || 'Workout'}
            </Text>

            <Text
              style={[
                styles.workoutInfo,
                { color: colors.muted },
              ]}
            >
              {workout.workout_date}
              {' • '}
              {workout.duration_minutes ?? 0} min
            </Text>
          </View>

          <Text
            style={[
              styles.chevron,
              { color: colors.accent },
            ]}
          >
            {expanded ? '▲' : '▼'}
          </Text>
        </View>

        {/* Divider */}

        <View
          style={[
            styles.divider,
            { backgroundColor: colors.border },
          ]}
        />

        {/* Workout statistics */}

        <View style={styles.metricsRow}>
          <View
            style={[
              styles.metricCard,
              { backgroundColor: colors.inner },
            ]}
          >
            <Text
              style={[
                styles.metricValue,
                { color: colors.accent },
              ]}
            >
              {exerciseCount}
            </Text>

            <Text
              style={[
                styles.metricLabel,
                { color: colors.muted },
              ]}
            >
              {exerciseCount === 1
                ? 'Exercise'
                : 'Exercises'}
            </Text>
          </View>

          <View
            style={[
              styles.metricCard,
              { backgroundColor: colors.inner },
            ]}
          >
            <Text
              style={[
                styles.metricValue,
                { color: colors.accent },
              ]}
            >
              {totals.sets}
            </Text>

            <Text
              style={[
                styles.metricLabel,
                { color: colors.muted },
              ]}
            >
              {totals.sets === 1 ? 'Set' : 'Sets'}
            </Text>
          </View>
        </View>

        {/* Total workout volume */}

        <View
          style={[
            styles.volumeCard,
            { backgroundColor: colors.inner },
          ]}
        >
          <Text
            style={[
              styles.metricLabel,
              { color: colors.muted },
            ]}
          >
            Total volume
          </Text>

          <Text
            style={[
              styles.volumeValue,
              { color: colors.accent },
            ]}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {volume} {unit}
          </Text>
        </View>

        {/* Expand or collapse indicator */}

        <Text
          style={[
            styles.detailsButton,
            { color: colors.accent },
          ]}
        >
          {expanded
            ? 'Hide workout details'
            : 'View workout details'}
        </Text>
      </PressableButton>

      {/* Expanded workout details */}

      {expanded && (
        <View
          style={[
            styles.workoutDetails,
            { borderTopColor: colors.border },
          ]}
        >
          <Text
            style={[
              styles.detailsTitle,
              { color: colors.text },
            ]}
          >
            Completed Exercises
          </Text>

          {workout.workout_exercises.map(
            exercise => (
              <View
                key={exercise.workout_exercise_id}
                style={[
                  styles.historyExercise,
                  {
                    backgroundColor: colors.inner,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.historyExerciseName,
                    { color: colors.text },
                  ]}
                >
                  {getExerciseName(exercise)}
                </Text>

                {exercise.workout_sets
                  .filter(set => set.completed)
                  .map(set => (
                    <View
                      key={set.set_number}
                      style={[
                        styles.setRow,
                        {
                          borderTopColor:
                            colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.setNumber,
                          { color: colors.muted },
                        ]}
                      >
                        Set {set.set_number}
                      </Text>

                      <Text
                        style={[
                          styles.setData,
                          { color: colors.text },
                        ]}
                      >
                        {displayWeight(
                          Number(set.weight),
                          unit
                        )}{' '}
                        {unit} × {set.reps}
                      </Text>
                    </View>
                  ))}
              </View>
            )
          )}
        </View>
      )}
    </View>
  );
}

// ============================================
// STYLES
// ============================================

const baseStyles = StyleSheet.create({
  workoutCard: {
    backgroundColor: '#1B2835',

    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#334456',

    marginBottom: 4,

    overflow: 'hidden',
  },

  workoutHeader: {
    flexDirection: 'column',
    alignItems: 'stretch',

    padding: 14,
    gap: 12,
  },

  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',

    gap: 12,
  },

  workoutHeaderText: {
    flex: 1,
    minWidth: 0,

    gap: 4,
  },

  workoutName: {
    color: '#FFFFFF',

    fontSize: 19,
    fontWeight: '800',
  },

  workoutInfo: {
    color: '#A0ADBC',

    fontSize: 13,
  },

  chevron: {
    color: '#BCF16E',

    fontSize: 14,
    fontWeight: '700',
  },

  divider: {
    height: 1,
    width: '100%',

    backgroundColor: '#334456',
  },

  metricsRow: {
    flexDirection: 'row',

    gap: 10,
  },

  metricCard: {
    flex: 1,
    minWidth: 0,

    backgroundColor: '#131E29',

    borderRadius: 12,
    padding: 12,

    alignItems: 'center',
    justifyContent: 'center',

    gap: 4,
  },

  metricValue: {
    color: '#BCF16E',

    fontSize: 23,
    fontWeight: '800',

    fontVariant: ['tabular-nums'],
  },

  metricLabel: {
    color: '#A0ADBC',

    fontSize: 12,
    fontWeight: '500',
  },

  volumeCard: {
    backgroundColor: '#131E29',

    borderRadius: 12,
    padding: 12,

    gap: 4,
  },

  volumeValue: {
    color: '#BCF16E',

    fontSize: 23,
    fontWeight: '800',

    fontVariant: ['tabular-nums'],
  },

  detailsButton: {
    color: '#BCF16E',

    fontSize: 12,
    fontWeight: '600',

    textAlign: 'center',

    paddingVertical: 4,
  },

  workoutDetails: {
    borderTopWidth: 1,
    borderTopColor: '#334456',

    padding: 14,
    gap: 10,
  },

  detailsTitle: {
    color: '#FFFFFF',

    fontSize: 16,
    fontWeight: '800',
  },

  historyExercise: {
    backgroundColor: '#131E29',

    borderWidth: 1,
    borderColor: '#334456',
    borderRadius: 12,

    padding: 12,

    gap: 6,
  },

  historyExerciseName: {
    color: '#FFFFFF',

    fontSize: 15,
    fontWeight: '800',

    marginBottom: 4,
  },

  setRow: {
    flexDirection: 'row',

    alignItems: 'center',
    justifyContent: 'space-between',

    borderTopWidth: 1,
    borderTopColor: '#334456',

    paddingVertical: 8,
    gap: 8,
  },

  setNumber: {
    color: '#A0ADBC',

    fontSize: 13,
    fontWeight: '500',
  },

  setData: {
    color: '#FFFFFF',

    fontSize: 13,
    fontWeight: '700',

    textAlign: 'right',
    flexShrink: 1,
  },
});
