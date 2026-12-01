import { useAppStyles } from '@/hooks/use-app-styles';
import ExerciseProgressSection from '@/components/stats/ExerciseProgressSection';

import StatsPeriodSelector from '@/components/stats/StatsPeriodSelector';

import StatsSummary from '@/components/stats/StatsSummary';

import VolumeLineChart from '@/components/stats/VolumeLineChart';

import WorkoutHistoryCard from '@/components/stats/WorkoutHistoryCard';

import {
  useWorkoutHistory,
} from '@/hooks/useWorkoutHistory';

import {
  useState,
} from 'react';

import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

export default function HistoryScreen() {
  const styles = useAppStyles(baseStyles);
  const history =
    useWorkoutHistory();

  const [
    expandedWorkouts,
    setExpandedWorkouts,
  ] = useState<
    Record<
      number,
      boolean
    >
  >({});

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

  if (
    history.loading
  ) {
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

      <StatsPeriodSelector
        range={
          history.range
        }
        periodLabel={
          history.periodLabel
        }
        canGoNext={
          history.canGoNext
        }
        onRangeChange={
          history.selectRange
        }
        onPrevious={
          history.goPrevious
        }
        onNext={
          history.goNext
        }
      />

      {/* Overall statistics */}

      <StatsSummary
        stats={
          history.stats
        }
      />

      {/* Overall volume graph */}

      <VolumeLineChart
        data={
          history.progressData
        }
      />

      {/* ====================================
          EXERCISE XP / LEVEL PROGRESSION
          ==================================== */}

      <ExerciseProgressSection />

      {/* ====================================
          WORKOUT HISTORY
          ==================================== */}

      <Text
        style={
          styles.historyTitle
        }
      >
        Workout History
      </Text>

      {history.errorMessage ? (
        <Text
          style={
            styles.errorText
          }
        >
          {
            history.errorMessage
          }
        </Text>
      ) : null}

      {!history.errorMessage &&
      history.filteredWorkouts
        .length === 0 ? (
        <Text
          style={
            styles.emptyText
          }
        >
          No workouts in this period.
        </Text>
      ) : null}

      {history.filteredWorkouts.map(
        (workout) => (
          <WorkoutHistoryCard
            key={
              workout.workout_id
            }
            workout={
              workout
            }
            expanded={
              !!expandedWorkouts[
                workout.workout_id
              ]
            }
            onToggle={() =>
              toggleWorkout(
                workout.workout_id
              )
            }
          />
        )
      )}
    </ScrollView>
  );
}

const baseStyles =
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
  });