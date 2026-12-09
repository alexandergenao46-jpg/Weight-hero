import { useAppStyles } from '@/hooks/use-app-styles';
import {
    useActiveWorkout,
    type SessionExercise,
} from '@/contexts/ActiveWorkoutContext';

import {
    getExerciseLibrary,
    getPlanCompletions,
    getPlanWeekStart,
    getPreviousExerciseSets,
    type PlanCompletion,
} from '@/services/workoutService';

import { Ionicons } from '@expo/vector-icons';
import { Stack, router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import PressableButton from '@/components/ui/PressableButton';

// ==================================================
// WORKOUT EXERCISES
// ==================================================

type Move = {
  id: number;
  name: string;
  sets: number;
  reps: number;
};

const move = (
  id: number,
  name: string,
  sets: number,
  reps: number
): Move => ({
  id,
  name,
  sets,
  reps,
});

// Push Day
const push = [
  move(1, 'Bench Press', 3, 8),
  move(45, 'Incline Dumbbell Press', 3, 10),
  move(37, 'Seated Dumbbell Shoulder Press', 3, 10),
  move(10, 'Lateral Raise', 3, 12),
  move(3, 'Tricep Pushdown', 3, 12),
];

// Pull Day
const pull = [
  move(32, 'Lat Pulldown', 3, 10),
  move(22, 'Seated Cable Row', 3, 10),
  move(33, 'Face Pull', 3, 12),
  move(34, 'Dumbbell Curl', 3, 10),
  move(19, 'Hammer Curl', 2, 12),
];

// Leg Day
const legs = [
  move(6, 'Front Squat', 3, 8),
  move(31, 'Romanian Deadlift', 3, 10),
  move(35, 'Leg Press', 3, 10),
  move(13, 'Seated Leg Curl', 3, 12),
  move(29, 'Seated Calf Raise', 3, 15),
];

// Upper Body A
const upperA = [
  push[0],
  pull[0],
  pull[1],
  push[2],
  move(34, 'Dumbbell Curl', 2, 12),
  move(3, 'Tricep Pushdown', 2, 12),
];

// Upper Body B
const upperB = [
  push[1],
  move(26, 'Chest-Supported Row', 3, 10),
  pull[0],
  push[3],
  pull[4],
  move(44, 'Skull Crusher', 2, 12),
];

// Lower Body B
const lowerB = [
  legs[2],
  move(27, 'Hip Thrust', 3, 10),
  move(11, 'Bulgarian Split Squat', 3, 10),
  move(4, 'Lying Leg Curl', 3, 12),
  legs[4],
];

// Full Body A
const fullA = [
  legs[0],
  push[0],
  pull[1],
  move(31, 'Romanian Deadlift', 2, 10),
  move(10, 'Lateral Raise', 2, 12),
];

// Full Body B
const fullB = [
  legs[2],
  push[1],
  pull[0],
  move(13, 'Seated Leg Curl', 2, 12),
  move(34, 'Dumbbell Curl', 2, 12),
];

// Full Body C
const fullC = [
  lowerB[2],
  move(42, 'Machine Chest Press', 3, 10),
  upperB[1],
  move(27, 'Hip Thrust', 2, 10),
  move(3, 'Tricep Pushdown', 2, 12),
];

// Chest Day
const chest = [
  push[0],
  push[1],
  move(24, 'Cable Fly', 3, 12),
  move(28, 'Chest Dip', 2, 10),
];

// Back Day
const back = [
  pull[0],
  move(21, 'Barbell Bent-Over Row', 3, 8),
  pull[1],
  move(23, 'Straight-Arm Pulldown', 2, 12),
];

// Shoulder Day
const shoulders = [
  move(17, 'Overhead Press', 3, 8),
  push[3],
  move(20, 'Reverse Pec Deck', 3, 12),
  move(82, 'Dumbbell Shrug', 3, 12),
];

// Arm Day
const arms = [
  move(69, 'Barbell Curl', 3, 10),
  move(19, 'Hammer Curl', 3, 12),
  push[4],
  move(44, 'Skull Crusher', 3, 10),
];

// ==================================================
// WORKOUT PLAN SCHEDULES
// ==================================================

type Day = {
  name: string;
  moves: Move[];
};

type Plan = {
  key: string;
  name: string;
  description: string;
  details: string;
  icon: keyof typeof Ionicons.glyphMap;
  days: Day[];
};

const day = (
  name: string,
  moves: Move[] = []
): Day => ({
  name,
  moves,
});

const rest = day('Rest');

const plans: Plan[] = [
  {
    key: 'ppl',
    name: 'Push / Pull / Legs',
    description: '6 days per week',
    details: 'Train each major muscle group twice a week.',
    icon: 'barbell-outline',
    days: [
      day('Push', push),
      day('Pull', pull),
      day('Legs', legs),
      rest,
      day('Push', push),
      day('Pull', pull),
      day('Legs', legs),
    ],
  },

  {
    key: 'upper_lower',
    name: 'Upper / Lower',
    description: '4 days per week',
    details: 'Balanced strength, muscle growth and recovery.',
    icon: 'layers-outline',
    days: [
      day('Upper A', upperA),
      day('Lower A', legs),
      rest,
      day('Upper B', upperB),
      day('Lower B', lowerB),
      rest,
      rest,
    ],
  },

  {
    key: 'full_body',
    name: 'Full Body',
    description: '3 days per week',
    details: 'Train your entire body with more recovery time.',
    icon: 'body-outline',
    days: [
      day('Full Body A', fullA),
      rest,
      day('Full Body B', fullB),
      rest,
      day('Full Body C', fullC),
      rest,
      rest,
    ],
  },

  {
    key: 'bro_split',
    name: 'Bro Split',
    description: '5 days per week',
    details: 'Focus on individual muscle groups each day.',
    icon: 'flame-outline',
    days: [
      day('Chest', chest),
      day('Back', back),
      day('Legs', legs),
      day('Shoulders', shoulders),
      day('Arms', arms),
      rest,
      rest,
    ],
  },
];

const weekdays = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

const shortDays = [
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
  'Sun',
];

const normalize = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]/g, '');

// ==================================================
// PLANS SCREEN
// ==================================================

export default function PlansScreen() {
  const styles = useAppStyles(baseStyles);
  const { active, startWorkout } = useActiveWorkout();

  const [selected, setSelected] = useState<number | null>(null);
  const [selectedDay, setSelectedDay] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [completions, setCompletions] = useState<PlanCompletion[]>([]);
  const [weekStart, setWeekStart] = useState(getPlanWeekStart);
  const [progressError, setProgressError] = useState('');
  const [loadingProgress, setLoadingProgress] = useState(true);

  useFocusEffect(useCallback(() => {
    let mounted = true;
    const week = getPlanWeekStart();
    setWeekStart(week);
    setCompletions([]);
    setProgressError('');
    setLoadingProgress(true);
    getPlanCompletions(week)
      .then(data => { if (mounted) setCompletions(data); })
      .catch(() => { if (mounted) setProgressError('Could not load weekly progress.'); })
      .finally(() => { if (mounted) setLoadingProgress(false); });
    return () => { mounted = false; };
  }, []));

  function isCompleted(p: Plan, i: number) {
    return p.days[i].moves.length > 0 && completions.some(c =>
      c.planKey === p.key && c.weekStart === weekStart && c.dayIndex === i
    );
  }
  const trainingCount = (p: Plan) => p.days.filter(d => d.moves.length > 0).length;
  const completedCount = (p: Plan) => p.days.filter((_, i) => isCompleted(p, i)).length;


  const plan = selected === null ? null : plans[selected];
  const workout = plan?.days[selectedDay];

  const totalSets =
    workout?.moves.reduce(
      (total, exercise) => total + exercise.sets,
      0
    ) ?? 0;

  // Back button
  function goBack() {
    if (busy) return;

    if (selected !== null) {
      setSelected(null);
      setError('');
    } else if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)/workout');
    }
  }

  // Start selected workout
  async function begin() {
    if (active || busy || !plan || !workout?.moves.length) return;
    const selectedWeek = getPlanWeekStart();

    setBusy(true);
    setError('');

    try {
      const library = await getExerciseLibrary();

      const matched = workout.moves.map((m) => ({
        m,
        item: library.find(
          (e) =>
            Number(e.exercise_id) === m.id &&
            normalize(e.exercise_name) === normalize(m.name)
        ),
      }));

      const missing = matched
        .filter((x) => !x.item)
        .map((x) => x.m.name);

      if (missing.length) {
        setError(
          'Not found in exercise library: ' +
          missing.join(', ')
        );

        return;
      }

      const exercises: SessionExercise[] =
        await Promise.all(
          matched.map(async ({ m, item }) => {
            const e = item!;

            const previousSets =
              await getPreviousExerciseSets(
                e.exercise_id
              ).catch(() => []);

            return {
              exerciseId: e.exercise_id,
              name: e.exercise_name,
              group: e.muscle_group,
              previousSets,

              sets: Array.from(
                { length: m.sets },
                (_, i) => ({
                  id: i + 1,
                  weight: '',
                  reps: String(m.reps),
                  done: false,
                })
              ),
            };
          })
        );

      startWorkout(exercises, { planKey: plan.key, weekStart: selectedWeek, dayIndex: selectedDay });
      router.replace('/(tabs)/workout');

    } catch {
      setError(
        'Could not load the workout. Check your connection and try again.'
      );

    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {/* Page Header */}

      <Stack.Screen
        options={{
          headerShown: true,
          title: 'Workout Plans',
          headerStyle: {
            backgroundColor: '#111827',
          },
          headerTintColor: '#FFFFFF',
          headerShadowVisible: false,

          headerLeft: () => (
            <PressableButton
              disabled={busy}
              onPress={goBack}
              accessibilityRole="button"
              accessibilityLabel="Go back"
              style={[
                styles.backButton,
                busy && { opacity: 0.5 },
              ]}
            >
              <Ionicons
                name="arrow-back"
                size={24}
                color="#BCF16E"
              />

              <Text style={styles.backText}>
                Back
              </Text>
            </PressableButton>
          ),
        }}
      />

      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >

        {loadingProgress ? <Text style={styles.subtitle}>Loading weekly progress…</Text> : null}
        {progressError ? <Text style={styles.error}>{progressError}</Text> : null}
        {/* Main Plans Page */}

        {!plan ? (
          <>
            <View style={styles.introSection}>
              <Text style={styles.label}>
                TRAIN YOUR WAY
              </Text>

              <Text style={styles.title}>
                CHOOSE YOUR ROUTINE
              </Text>

              <Text style={styles.subtitle}>
                Find a workout plan that fits your goals
                and schedule.
              </Text>
            </View>

            {plans.map((p, i) => (
              <PressableButton
                key={p.name}
                style={styles.planCard}
                onPress={() => {
                  setSelected(i);
                  setSelectedDay(0);
                  setError('');
                }}
              >
                <View style={styles.cardHeader}>

                  <View style={styles.iconBox}>
                    <Ionicons
                      name={p.icon}
                      size={30}
                      color="#BCF16E"
                    />
                  </View>

                  <View style={styles.cardText}>
                    <Text style={styles.planTitle}>
                      {p.name}
                    </Text>

                    <Text style={styles.greenText}>
                      {p.description}
                    </Text>
                  </View>

                  <Ionicons
                    name="chevron-forward"
                    size={22}
                    color="#BCF16E"
                  />
                </View>

                <Text style={styles.planDescription}>
                  {p.details}
                </Text>

                {/* Weekly Training Indicator */}

                <View style={styles.progressRow}>
                  {p.days.map((d, i) => (
                    <View key={i} style={styles.progressDay}>
                      <Text style={styles.dayWorkout}>{shortDays[i]}</Text>
                      <View style={[styles.progressSegment, d.moves.length ? styles.trainingSegment : styles.restSegment]} />
                      <Ionicons name={isCompleted(p, i) ? 'checkmark-circle' : d.moves.length ? 'ellipse-outline' : 'moon-outline'} size={16} color={isCompleted(p, i) ? '#BCF16E' : '#9CA3AF'} />
                    </View>
                  ))}
                </View>
                {!loadingProgress && !progressError && <Text style={styles.greenText}>{completedCount(p)} of {trainingCount(p)} workouts completed this week</Text>}
              </PressableButton>
            ))}
          </>

        ) : (
          <>

            {/* Selected Plan Header */}

            <View style={styles.introSection}>
              <Text style={styles.label}>
                YOUR WORKOUT PLAN
              </Text>

              <Text style={styles.title}>
                {plan.name.toUpperCase()}
              </Text>

              <Text style={styles.subtitle}>
                {plan.description}
              </Text>
            </View>

            {!loadingProgress && !progressError && (
              <View style={styles.workoutSummary}>
                <Text style={styles.sectionTitle}>WEEKLY PROGRESS · {completedCount(plan)}/{trainingCount(plan)}</Text>
                <View style={styles.progressTrack}>
                  <View style={[styles.progressFill, { width: `${completedCount(plan) / trainingCount(plan) * 100}%` }]} />
                </View>
              </View>
            )}
            {/* Horizontal Weekly Schedule */}

            <Text style={styles.sectionTitle}>
              WEEKLY SCHEDULE
            </Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.weekRow}
            >
              {plan.days.map((d, i) => {
                const isSelected = selectedDay === i;
                const isRest = d.moves.length === 0;
                const completed = isCompleted(plan, i);

                return (
                  <PressableButton
                    key={i}
                    disabled={busy}
                    onPress={() => {
                      setSelectedDay(i);
                      setError('');
                    }}
                    style={[
                      styles.dayCard,
                      isSelected && styles.selectedDay,
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayName,
                        isSelected && styles.selectedText,
                      ]}
                    >
                      {shortDays[i]}
                    </Text>

                    <Ionicons
                      name={
                        completed ? 'checkmark-circle' : isRest
                          ? 'moon-outline'
                          : 'barbell-outline'
                      }
                      size={22}
                      color={
                        isSelected
                          ? '#111827'
                          : '#BCF16E'
                      }
                    />

                    <Text
                      style={[
                        styles.dayWorkout,
                        isSelected && styles.selectedText,
                      ]}
                    >
                      {d.name}
                    </Text>
                    {completed && <Text style={[styles.greenText, isSelected && styles.selectedText]}>Done</Text>}
                  </PressableButton>
                );
              })}
            </ScrollView>

            {/* Selected Workout Information */}

            <View style={styles.workoutSummary}>
              <Text style={styles.summaryDay}>
                {weekdays[selectedDay].toUpperCase()}
              </Text>

              <Text style={styles.summaryTitle}>
                {workout?.name.toUpperCase()} DAY
              </Text>

              <Text style={styles.subtitle}>
                {workout?.moves.length ?? 0} exercises
                {'  •  '}
                {totalSets} sets
              </Text>
              {isCompleted(plan, selectedDay) && <Text style={styles.greenText}>✓ Workout completed this week</Text>}
            </View>

            {/* Exercise List */}

            {workout && workout.moves.length > 0 ? (
              <>
                <Text style={styles.sectionTitle}>
                  TODAY'S EXERCISES
                </Text>

                <View style={styles.exerciseList}>
                  {workout.moves.map((m, i) => (
                    <View
                      key={m.id}
                      style={[
                        styles.exerciseRow,
                        i !== workout.moves.length - 1 &&
                          styles.exerciseDivider,
                      ]}
                    >
                      <View style={styles.exerciseIcon}>
                        <Ionicons
                          name="barbell-outline"
                          size={24}
                          color="#BCF16E"
                        />
                      </View>

                      <View style={styles.exerciseInfo}>
                        <Text style={styles.exerciseName}>
                          {m.name}
                        </Text>

                        <Text style={styles.exerciseNumber}>
                          Exercise {i + 1}
                        </Text>
                      </View>

                      <View style={styles.setsContainer}>
                        <Text style={styles.setsText}>
                          {m.sets} × {m.reps}
                        </Text>

                        <Text style={styles.setsLabel}>
                          Sets × Reps
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>
              </>

            ) : (
              <View style={styles.restCard}>
                <Ionicons
                  name="moon-outline"
                  size={48}
                  color="#BCF16E"
                />

                <Text style={styles.restTitle}>
                  Recovery Day
                </Text>

                <Text style={styles.restDescription}>
                  Rest, recover and prepare for your
                  next workout.
                </Text>
              </View>
            )}

            {/* Error Message */}

            {error ? (
              <Text style={styles.error}>
                {error}
              </Text>
            ) : null}

            {/* Start Workout Button */}

            {active ? (
              <PressableButton
                style={styles.startButton}
                onPress={() =>
                  router.replace('/(tabs)/workout')
                }
              >
                <Ionicons
                  name="play"
                  size={22}
                  color="#111827"
                />

                <Text style={styles.startButtonText}>
                  RESUME WORKOUT
                </Text>
              </PressableButton>

            ) : workout && workout.moves.length > 0 ? (
              <PressableButton
                disabled={busy}
                style={[
                  styles.startButton,
                  busy && { opacity: 0.5 },
                ]}
                onPress={begin}
              >
                <Ionicons
                  name="play"
                  size={22}
                  color="#111827"
                />

                <Text style={styles.startButtonText}>
                  {busy
                    ? 'LOADING WORKOUT...'
                    : isCompleted(plan, selectedDay) ? 'REPEAT WORKOUT' : 'START WORKOUT'}
                </Text>
              </PressableButton>
            ) : null}
          </>
        )}
      </ScrollView>
    </>
  );
}

// ==================================================
// PAGE STYLING
// ==================================================

const baseStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#111827',
  },

  content: {
    width: '100%',
    maxWidth: 650,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 50,
  },

  // Back Button

  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginRight: 16,
    paddingVertical: 8,
  },

  backText: {
    color: '#BCF16E',
    fontSize: 16,
    fontWeight: '700',
  },

  // Page Heading

  introSection: {
    marginBottom: 28,
  },

  label: {
    color: '#34D058',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginBottom: 10,
  },

  title: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '900',
    marginBottom: 10,
  },

  subtitle: {
    color: '#9CA3AF',
    fontSize: 15,
    lineHeight: 23,
  },

  sectionTitle: {
    color: '#BCF16E',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 14,
    marginTop: 6,
  },

  // Workout Plan Cards

  planCard: {
    backgroundColor: '#202C3E',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#2E3B4E',
    padding: 20,
    marginBottom: 18,
  },

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },

  iconBox: {
    width: 54,
    height: 54,
    borderRadius: 14,
    backgroundColor: '#344638',
    justifyContent: 'center',
    alignItems: 'center',
  },

  cardText: {
    flex: 1,
  },

  planTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '800',
  },

  greenText: {
    color: '#BCF16E',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 5,
  },

  planDescription: {
    color: '#9CA3AF',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 16,
    marginBottom: 18,
  },

  // Weekly Training Indicators

  progressDay: { flex: 1, alignItems: 'center', gap: 6 },
  progressTrack: { height: 8, borderRadius: 8, backgroundColor: '#435064', overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#BCF16E', borderRadius: 8 },
  progressRow: {
    flexDirection: 'row',
    gap: 6,
  },

  progressSegment: {
    width: '100%',
    height: 5,
    borderRadius: 5,
  },

  trainingSegment: {
    backgroundColor: '#BCF16E',
  },

  restSegment: {
    backgroundColor: '#435064',
  },

  // Horizontal Calendar

  weekRow: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 8,
  },

  dayCard: {
    width: 74,
    minHeight: 108,
    paddingHorizontal: 5,
    paddingVertical: 12,
    backgroundColor: '#243044',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },

  selectedDay: {
    backgroundColor: '#BCF16E',
  },

  dayName: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },

  dayWorkout: {
    color: '#9CA3AF',
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },

  selectedText: {
    color: '#111827',
  },

  // Workout Summary

  workoutSummary: {
    backgroundColor: '#202C3E',
    borderRadius: 18,
    padding: 20,
    marginTop: 22,
    marginBottom: 24,
    borderLeftWidth: 4,
    borderLeftColor: '#BCF16E',
  },

  summaryDay: {
    color: '#9CA3AF',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 8,
  },

  summaryTitle: {
    color: '#BCF16E',
    fontSize: 25,
    fontWeight: '900',
    marginBottom: 8,
  },

  // Exercise List

  exerciseList: {
    backgroundColor: '#202C3E',
    borderRadius: 18,
    paddingHorizontal: 14,
    marginBottom: 24,
  },

  exerciseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 18,
    gap: 12,
  },

  exerciseDivider: {
    borderBottomWidth: 1,
    borderBottomColor: '#354256',
  },

  exerciseIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#344638',
    justifyContent: 'center',
    alignItems: 'center',
  },

  exerciseInfo: {
    flex: 1,
  },

  exerciseName: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 21,
  },

  exerciseNumber: {
    color: '#9CA3AF',
    fontSize: 12,
    marginTop: 5,
  },

  setsContainer: {
    alignItems: 'flex-end',
    minWidth: 65,
  },

  setsText: {
    color: '#BCF16E',
    fontSize: 18,
    fontWeight: '800',
  },

  setsLabel: {
    color: '#9CA3AF',
    fontSize: 10,
    marginTop: 5,
  },

  // Rest Day

  restCard: {
    backgroundColor: '#202C3E',
    borderRadius: 18,
    padding: 35,
    alignItems: 'center',
    gap: 15,
    marginBottom: 24,
  },

  restTitle: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: '800',
  },

  restDescription: {
    color: '#9CA3AF',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
  },

  // Start Workout Button

  startButton: {
    backgroundColor: '#BCF16E',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 8,
    marginBottom: 20,
  },

  startButtonText: {
    color: '#111827',
    fontSize: 18,
    fontWeight: '900',
  },

  error: {
    color: '#FCA5A5',
    fontSize: 14,
    marginBottom: 16,
  },
});