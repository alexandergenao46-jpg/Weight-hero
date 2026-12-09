
import {
  Action,
  Heading,
  Label,
  Metric,
  Page,
  Panel,
} from '@/components/ui/Dashboard';

import PlayerProgressCard from '@/components/progression/PlayerProgressCard';
import StatsPeriodSelector from '@/components/stats/StatsPeriodSelector';
import StatsSummary from '@/components/stats/StatsSummary';
import VolumeLineChart from '@/components/stats/VolumeLineChart';
import WorkoutHistoryCard from '@/components/stats/WorkoutHistoryCard';

import { displayWeight, usePreferences } from '@/contexts/PreferencesContext';
import { useFitnessProfile } from '@/hooks/useFitnessProfile';
import { useWorkoutHistory } from '@/hooks/useWorkoutHistory';
import { calculateGymStreak } from '@/services/streakService';
import { formatLocalDate, getExerciseName } from '@/utils/workoutStats';

import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

export default function HomeScreen() {
  const history = useWorkoutHistory();
  const fitness = useFitnessProfile();
  const { unit } = usePreferences();

  const [expanded, setExpanded] = useState(false);

  // Completed workouts
  const completed = history.workouts.filter(w =>
    w.workout_exercises.some(e =>
      e.workout_sets.some(s => s.completed)
    )
  );

  const recent = completed[0];

  // Workout dates
  const dates = completed.map(w =>
    w.end_time && Number.isFinite(Date.parse(w.end_time))
      ? formatLocalDate(new Date(w.end_time))
      : w.workout_date.slice(0, 10)
  );

  // Personal records
  const best = new Map<
    number,
    { name: string; weight: number }
  >();

  for (const w of completed) {
    for (const e of w.workout_exercises) {
      for (const s of e.workout_sets) {
        const weight = Number(s.weight);

        if (
          s.completed &&
          s.reps > 0 &&
          Number.isFinite(weight) &&
          weight > 0 &&
          weight > (best.get(e.exercise_id)?.weight ?? 0)
        ) {
          best.set(e.exercise_id, {
            name: getExerciseName(e),
            weight,
          });
        }
      }
    }
  }

  const records = [...best.values()]
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 3);

  const weight = (v: number | null) =>
    v === null
      ? '—'
      : `${displayWeight(v, unit)} ${unit}`;

  const currentMonth = formatLocalDate(new Date()).slice(0, 7);

  const monthlyWorkouts = dates.filter(d =>
    d.startsWith(currentMonth)
  ).length;

  const unavailable =
    history.loading || !!history.errorMessage;

  return (
    <Page>
      {/* Header */}
      <View style={styles.header}>
        <Heading>Weight Hero Pro+</Heading>
        <Label>Your training dashboard</Label>
      </View>

      {/* Original player rank and XP */}
      <PlayerProgressCard compact />

      {/* Quick workout actions */}
      <Panel>
        <Heading small>Ready to train?</Heading>

        <Label>
          Start a workout or choose your next training plan.
        </Label>

        <View style={styles.actions}>
          <Action
            label="Start Workout"
            onPress={() =>
              router.navigate('/(tabs)/workout')
            }
          />

          <Action
            label="Browse Plans"
            secondary
            onPress={() => router.navigate('/plans')}
          />
        </View>
      </Panel>

      {/* Fitness overview */}
      <View style={styles.section}>
        <Heading small>Fitness Overview</Heading>

        <View style={styles.metricRow}>
          <Metric
            label="Current weight"
            value={weight(fitness.currentWeight)}
          />

          <Metric
            label="Goal weight"
            value={weight(fitness.goalWeight)}
          />
        </View>

        <View style={styles.metricRow}>
          <Metric
            label="Current streak"
            value={
              unavailable
                ? '—'
                : `${calculateGymStreak(dates)} days`
            }
          />

          <Metric
            label="Workouts this month"
            value={
              unavailable ? '—' : monthlyWorkouts
            }
          />
        </View>
      </View>

      {/* Most recent workout */}
      <View style={styles.section}>
        <Heading small>Most Recent Workout</Heading>

        {history.loading ? (
          <ActivityIndicator />
        ) : history.errorMessage ? (
          <Panel>
            <Label>{history.errorMessage}</Label>
          </Panel>
        ) : recent ? (
          <WorkoutHistoryCard
            workout={recent}
            expanded={expanded}
            onToggle={() => setExpanded(v => !v)}
          />
        ) : (
          <Panel>
            <Label>
              No workouts yet. Start your first session
              to begin tracking your progress.
            </Label>
          </Panel>
        )}
      </View>

      {/* Training statistics */}
      <View style={styles.section}>
        <Heading small>Training Activity</Heading>

        <StatsPeriodSelector
          range={history.range}
          periodLabel={history.periodLabel}
          canGoNext={history.canGoNext}
          onRangeChange={history.selectRange}
          onPrevious={history.goPrevious}
          onNext={history.goNext}
        />

        {history.loading ? (
          <ActivityIndicator />
        ) : history.errorMessage ? (
          <Panel>
            <Label>{history.errorMessage}</Label>
          </Panel>
        ) : (
          <>
            <StatsSummary stats={history.stats} />

            <VolumeLineChart
              data={history.progressData}
            />
          </>
        )}
      </View>

      {/* Heaviest recorded lifts */}
      {!history.loading &&
        !history.errorMessage &&
        records.length > 0 && (
          <Panel>
            <Heading small>
              Heaviest Recorded Lifts
            </Heading>

            <View style={styles.records}>
              {records.map((r, index) => (
                <View
                  key={r.name}
                  style={styles.recordRow}
                >
                  <View style={styles.recordName}>
                    <Label>
                      {index + 1}. {r.name}
                    </Label>
                  </View>

                  <Label>{weight(r.weight)}</Label>
                </View>
              ))}
            </View>
          </Panel>
        )}

      {/* Workout calendar */}
      <Action
        label="Workout Calendar"
        secondary
        onPress={() =>
          router.navigate('/(tabs)/Profile')
        }
      />
    </Page>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: 4,
    marginBottom: 4,
  },

  section: {
    gap: 12,
    marginTop: 8,
  },

  actions: {
    gap: 10,
    marginTop: 12,
  },

  metricRow: {
    flexDirection: 'row',
    gap: 10,
  },

  records: {
    gap: 12,
    marginTop: 8,
  },

  recordRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 6,
  },

  recordName: {
    flex: 1,
  },
});

