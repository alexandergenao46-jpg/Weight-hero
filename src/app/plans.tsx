
import { useDashboard } from '@/components/ui/Dashboard';
import { useActiveWorkout, type SessionExercise } from '@/contexts/ActiveWorkoutContext';
import {
  getExerciseLibrary,
  getPlanCompletions,
  getPlanWeekStart,
  getPreviousExerciseSets,
  type PlanCompletion,
} from '@/services/workoutService';

import PressableButton from '@/components/ui/PressableButton';
import { Ionicons } from '@expo/vector-icons';
import { Stack, router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

type Move = {
  id: number;
  name: string;
  sets: number;
  reps: number;
};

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

const move = (id: number, name: string, sets: number, reps: number): Move =>
  ({ id, name, sets, reps });

const day = (name: string, moves: Move[] = []): Day => ({ name, moves });
const rest = day('Rest');

const push = [
  move(1, 'Bench Press', 3, 8),
  move(45, 'Incline Dumbbell Press', 3, 10),
  move(37, 'Seated Dumbbell Shoulder Press', 3, 10),
  move(10, 'Lateral Raise', 3, 12),
  move(3, 'Tricep Pushdown', 3, 12),
];

const pull = [
  move(32, 'Lat Pulldown', 3, 10),
  move(22, 'Seated Cable Row', 3, 10),
  move(33, 'Face Pull', 3, 12),
  move(34, 'Dumbbell Curl', 3, 10),
  move(19, 'Hammer Curl', 2, 12),
];

const legs = [
  move(6, 'Front Squat', 3, 8),
  move(31, 'Romanian Deadlift', 3, 10),
  move(35, 'Leg Press', 3, 10),
  move(13, 'Seated Leg Curl', 3, 12),
  move(29, 'Seated Calf Raise', 3, 15),
];

const upperA = [
  push[0], pull[0], pull[1], push[2],
  move(34, 'Dumbbell Curl', 2, 12),
  move(3, 'Tricep Pushdown', 2, 12),
];

const upperB = [
  push[1],
  move(26, 'Chest-Supported Row', 3, 10),
  pull[0], push[3], pull[4],
  move(44, 'Skull Crusher', 2, 12),
];

const lowerB = [
  legs[2],
  move(27, 'Hip Thrust', 3, 10),
  move(11, 'Bulgarian Split Squat', 3, 10),
  move(4, 'Lying Leg Curl', 3, 12),
  legs[4],
];

const fullA = [
  legs[0], push[0], pull[1],
  move(31, 'Romanian Deadlift', 2, 10),
  move(10, 'Lateral Raise', 2, 12),
];

const fullB = [
  legs[2], push[1], pull[0],
  move(13, 'Seated Leg Curl', 2, 12),
  move(34, 'Dumbbell Curl', 2, 12),
];

const fullC = [
  lowerB[2],
  move(42, 'Machine Chest Press', 3, 10),
  upperB[1],
  move(27, 'Hip Thrust', 2, 10),
  move(3, 'Tricep Pushdown', 2, 12),
];

const chest = [
  push[0], push[1],
  move(24, 'Cable Fly', 3, 12),
  move(28, 'Chest Dip', 2, 10),
];

const back = [
  pull[0],
  move(21, 'Barbell Bent-Over Row', 3, 8),
  pull[1],
  move(23, 'Straight-Arm Pulldown', 2, 12),
];

const shoulders = [
  move(17, 'Overhead Press', 3, 8),
  push[3],
  move(20, 'Reverse Pec Deck', 3, 12),
  move(82, 'Dumbbell Shrug', 3, 12),
];

const arms = [
  move(69, 'Barbell Curl', 3, 10),
  move(19, 'Hammer Curl', 3, 12),
  push[4],
  move(44, 'Skull Crusher', 3, 10),
];

const plans: Plan[] = [
  {
    key: 'ppl',
    name: 'Push / Pull / Legs',
    description: '6 days per week',
    details: 'Train each major muscle group twice a week.',
    icon: 'barbell-outline',
    days: [
      day('Push', push), day('Pull', pull), day('Legs', legs),
      rest, day('Push', push), day('Pull', pull), day('Legs', legs),
    ],
  },
  {
    key: 'upper_lower',
    name: 'Upper / Lower',
    description: '4 days per week',
    details: 'Balanced strength, muscle growth and recovery.',
    icon: 'layers-outline',
    days: [
      day('Upper A', upperA), day('Lower A', legs), rest,
      day('Upper B', upperB), day('Lower B', lowerB), rest, rest,
    ],
  },
  {
    key: 'full_body',
    name: 'Full Body',
    description: '3 days per week',
    details: 'Train your entire body with more recovery time.',
    icon: 'body-outline',
    days: [
      day('Full Body A', fullA), rest, day('Full Body B', fullB),
      rest, day('Full Body C', fullC), rest, rest,
    ],
  },
  {
    key: 'bro_split',
    name: 'Bro Split',
    description: '5 days per week',
    details: 'Focus on individual muscle groups each day.',
    icon: 'flame-outline',
    days: [
      day('Chest', chest), day('Back', back), day('Legs', legs),
      day('Shoulders', shoulders), day('Arms', arms), rest, rest,
    ],
  },
];

const weekdays = [
  'Monday', 'Tuesday', 'Wednesday', 'Thursday',
  'Friday', 'Saturday', 'Sunday',
];

const shortDays = weekdays.map(d => d.slice(0, 3));
const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

export default function PlansScreen() {
  const { colors, contentWidth } = useDashboard();
  const { active, startWorkout } = useActiveWorkout();

  const [selected, setSelected] = useState<number | null>(null);
  const [selectedDay, setSelectedDay] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [completions, setCompletions] = useState<PlanCompletion[]>([]);
  const [weekStart, setWeekStart] = useState(getPlanWeekStart);
  const [progressError, setProgressError] = useState('');
  const [loadingProgress, setLoadingProgress] = useState(true);

  const plan = selected === null ? null : plans[selected];
  const workout = plan?.days[selectedDay];
  const totalSets = workout?.moves.reduce((n, m) => n + m.sets, 0) ?? 0;

  const panel = {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  };

  const inner = { backgroundColor: colors.inner };
  const text = { color: colors.text };
  const muted = { color: colors.muted };
  const accent = { color: colors.accent };

  useFocusEffect(useCallback(() => {
    let mounted = true;
    const week = getPlanWeekStart();

    setWeekStart(week);
    setCompletions([]);
    setProgressError('');
    setLoadingProgress(true);

    getPlanCompletions(week)
      .then(data => { if (mounted) setCompletions(data); })
      .catch(() => {
        if (mounted) setProgressError('Could not load weekly progress.');
      })
      .finally(() => {
        if (mounted) setLoadingProgress(false);
      });

    return () => { mounted = false; };
  }, []));

  const isCompleted = (p: Plan, i: number) =>
    p.days[i].moves.length > 0 &&
    completions.some(c =>
      c.planKey === p.key &&
      c.weekStart === weekStart &&
      c.dayIndex === i
    );

  const trainingCount = (p: Plan) =>
    p.days.filter(d => d.moves.length > 0).length;

  const completedCount = (p: Plan) =>
    p.days.filter((_, i) => isCompleted(p, i)).length;

  const percentage = (p: Plan) =>
    Math.round(completedCount(p) / Math.max(trainingCount(p), 1) * 100);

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

  async function begin() {
    if (active || busy || !plan || !workout?.moves.length) return;

    const selectedWeek = getPlanWeekStart();
    setBusy(true);
    setError('');

    try {
      const library = await getExerciseLibrary();

      const matched = workout.moves.map(m => ({
        m,
        item: library.find(e =>
          Number(e.exercise_id) === m.id &&
          normalize(e.exercise_name) === normalize(m.name)
        ),
      }));

      const missing = matched.filter(x => !x.item).map(x => x.m.name);

      if (missing.length) {
        setError('Not found in exercise library: ' + missing.join(', '));
        return;
      }

      const exercises: SessionExercise[] = await Promise.all(
        matched.map(async ({ m, item }) => {
          const e = item!;

          return {
            exerciseId: e.exercise_id,
            name: e.exercise_name,
            group: e.muscle_group,
            previousSets: await getPreviousExerciseSets(e.exercise_id).catch(() => []),
            sets: Array.from({ length: m.sets }, (_, i) => ({
              id: i + 1,
              weight: '',
              reps: String(m.reps),
              done: false,
            })),
          };
        })
      );

      startWorkout(exercises, {
        planKey: plan.key,
        weekStart: selectedWeek,
        dayIndex: selectedDay,
      });

      router.replace('/(tabs)/workout');
    } catch {
      setError('Could not load the workout. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }

  function progress(p: Plan) {
    return !loadingProgress && !progressError ? (
      <>
        <View style={styles.between}>
          <Text style={muted}>Weekly progress</Text>
          <Text style={[styles.bold, accent]}>
            {completedCount(p)} / {trainingCount(p)}
          </Text>
        </View>

        <View style={[styles.track, { backgroundColor: colors.border }]}>
          <View style={[
            styles.fill,
            {
              backgroundColor: colors.accent,
              width: `${percentage(p)}%`,
            },
          ]} />
        </View>
      </>
    ) : null;
  }

  function calendar(p: Plan) {
    return (
      <View style={[styles.calendar, inner]}>
        <View style={styles.week}>
          {p.days.map((d, i) => {
            const done = isCompleted(p, i);
            const restDay = !d.moves.length;

            return (
              <View key={i} style={styles.calendarDay}>
                <Text style={[styles.tiny, muted]}>{shortDays[i]}</Text>
                <View style={[
                  styles.dayTile,
                  {
                    backgroundColor: done ? '#BCF16E' : colors.surface,
                    borderColor: done ? '#BCF16E' : colors.border,
                  },
                ]}>
                  <Ionicons
                    name={done ? 'checkmark' : restDay ? 'moon-outline' : 'barbell-outline'}
                    size={16}
                    color={done ? '#17210D' : restDay ? colors.muted : colors.accent}
                  />
                </View>
              </View>
            );
          })}
        </View>
        {progress(p)}
      </View>
    );
  }

  return (
    <>
      <Stack.Screen options={{
        headerShown: true,
        title: 'Workout Plans',
        headerStyle: { backgroundColor: colors.bg },
        headerTintColor: colors.text,
        headerShadowVisible: false,
        headerLeft: () => (
          <PressableButton onPress={goBack} disabled={busy}
            accessibilityLabel="Go back"
            style={[styles.backButton, panel]}>
            <Ionicons name="arrow-back" size={22} color={colors.accent} />
          </PressableButton>
        ),
      }} />

      <ScrollView
        style={{ flex: 1, backgroundColor: colors.bg }}
        contentContainerStyle={[
          styles.content,
          { maxWidth: Math.min(contentWidth, 750) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {loadingProgress && (
          <View style={styles.row}>
            <ActivityIndicator color={colors.accent} />
            <Text style={muted}>Loading weekly progress...</Text>
          </View>
        )}

        {progressError ? <Text style={styles.error}>{progressError}</Text> : null}

        {!plan ? (
          <>
            <Text style={[styles.label, accent]}>TRAIN YOUR WAY</Text>
            <Text style={[styles.title, text]}>Choose your routine</Text>
            <Text style={muted}>Find a workout plan that fits your goals and schedule.</Text>

            {plans.map((p, i) => (
              <PressableButton key={p.key}
                style={[styles.card, panel]}
                onPress={() => {
                  setSelected(i);
                  setSelectedDay(0);
                  setError('');
                }}
              >
                <View style={styles.row}>
                  <View style={[styles.iconBox, inner]}>
                    <Ionicons name={p.icon} size={27} color={colors.accent} />
                  </View>

                  <View style={styles.flex}>
                    <Text style={[styles.heading, text]}>{p.name}</Text>
                    <Text style={accent}>{p.description}</Text>
                  </View>

                  <Ionicons name="chevron-forward" size={22} color={colors.muted} />
                </View>

                <Text style={[styles.description, muted]}>{p.details}</Text>
                {calendar(p)}
              </PressableButton>
            ))}
          </>
        ) : (
          <>
            <Text style={[styles.label, accent]}>YOUR WORKOUT PLAN</Text>
            <Text style={[styles.title, text]}>{plan.name}</Text>
            <Text style={muted}>{plan.description}</Text>

            <View style={[styles.card, panel]}>
              <View style={styles.row}>
                <View style={[styles.iconBox, inner]}>
                  <Ionicons name="calendar-outline" size={25} color={colors.accent} />
                </View>
                <View style={styles.flex}>
                  <Text style={[styles.heading, text]}>Weekly Progress</Text>
                  <Text style={[styles.small, muted]}>Week of {weekStart}</Text>
                </View>
                {!loadingProgress && !progressError && (
                  <Text style={[styles.heading, accent]}>{percentage(plan)}%</Text>
                )}
              </View>
              {progress(plan)}
            </View>

            <View style={styles.between}>
              <Text style={[styles.heading, text]}>Weekly Schedule</Text>
              <Text style={[styles.small, muted]}>Select a day</Text>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.week}>
              {plan.days.map((d, i) => {
                const chosen = selectedDay === i;
                const done = isCompleted(plan, i);
                const restDay = !d.moves.length;
                const color = chosen ? '#17210D' : colors.text;

                return (
                  <PressableButton key={i} disabled={busy}
                    onPress={() => {
                      setSelectedDay(i);
                      setError('');
                    }}
                    style={[
                      styles.scheduleDay,
                      {
                        backgroundColor: chosen ? '#BCF16E' : colors.surface,
                        borderColor: chosen ? '#BCF16E' : done ? colors.accent : colors.border,
                      },
                    ]}
                  >
                    <Text style={[styles.bold, { color }]}>{shortDays[i]}</Text>
                    <Ionicons
                      name={done ? 'checkmark-circle' : restDay ? 'moon-outline' : 'barbell-outline'}
                      size={23}
                      color={chosen ? '#17210D' : restDay ? colors.muted : colors.accent}
                    />
                    <Text style={[styles.tiny, { color, textAlign: 'center' }]}>{d.name}</Text>
                    {done && <Text style={[styles.tiny, { color }]}>Done</Text>}
                  </PressableButton>
                );
              })}
            </ScrollView>

            <View style={[styles.card, panel]}>
              <View style={styles.row}>
                <View style={styles.flex}>
                  <Text style={muted}>{weekdays[selectedDay]}</Text>
                  <Text style={[styles.title, text]}>{workout?.name} Day</Text>
                </View>
                <View style={[styles.iconBox, inner]}>
                  <Ionicons name={workout?.moves.length ? 'barbell-outline' : 'moon-outline'}
                    size={26} color={colors.accent} />
                </View>
              </View>

              <View style={styles.row}>
                {[
                  { label: 'Exercises', value: workout?.moves.length ?? 0 },
                  { label: 'Total Sets', value: totalSets },
                ].map(m => (
                  <View key={m.label} style={[styles.metric, inner]}>
                    <Text style={[styles.number, accent]}>{m.value}</Text>
                    <Text style={[styles.small, muted]}>{m.label}</Text>
                  </View>
                ))}
              </View>

              {isCompleted(plan, selectedDay) && (
                <Text style={[styles.bold, accent]}>✓ Workout completed this week</Text>
              )}
            </View>

            {workout?.moves.length ? (
              <>
                <Text style={[styles.heading, text]}>Workout Exercises</Text>

                {workout.moves.map((m, i) => (
                  <View key={`${m.id}-${i}`} style={[styles.card, styles.row, panel]}>
                    <View style={[styles.iconBox, inner]}>
                      <Ionicons name="barbell-outline" size={23} color={colors.accent} />
                    </View>
                    <View style={styles.flex}>
                      <Text style={[styles.bold, text]}>{m.name}</Text>
                      <Text style={[styles.small, muted]}>Exercise {i + 1}</Text>
                    </View>
                    <View style={[styles.setsBox, inner]}>
                      <Text style={[styles.heading, accent]}>{m.sets} × {m.reps}</Text>
                      <Text style={[styles.tiny, muted]}>Sets × Reps</Text>
                    </View>
                  </View>
                ))}
              </>
            ) : (
              <View style={[styles.card, styles.recovery, panel]}>
                <Ionicons name="moon-outline" size={44} color={colors.accent} />
                <Text style={[styles.heading, text]}>Recovery Day</Text>
                <Text style={[muted, { textAlign: 'center' }]}>
                  Rest, recover and prepare for your next workout.
                </Text>
              </View>
            )}

            {error ? <Text style={styles.error}>{error}</Text> : null}

            {(active || !!workout?.moves.length) && (
              <PressableButton
                disabled={busy}
                style={[styles.startButton, busy && { opacity: 0.5 }]}
                onPress={() => active ? router.replace('/(tabs)/workout') : void begin()}
              >
                {busy ? (
                  <ActivityIndicator color="#17210D" />
                ) : (
                  <Ionicons name="play" size={22} color="#17210D" />
                )}

                <Text style={styles.startText}>
                  {active ? 'Resume Workout'
                    : busy ? 'Loading Workout...'
                    : isCompleted(plan, selectedDay) ? 'Repeat Workout'
                    : 'Start Workout'}
                </Text>
              </PressableButton>
            )}
          </>
        )}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  content: {
    width: '100%', alignSelf: 'center',
    padding: 14, paddingBottom: 50, gap: 14,
  },
  card: {
    borderWidth: 1, borderRadius: 18, padding: 14, gap: 12,
  },
  row: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
  },
  between: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', gap: 8,
  },
  flex: { flex: 1, minWidth: 0, gap: 4 },
  title: { fontSize: 27, fontWeight: '800' },
  heading: { fontSize: 18, fontWeight: '800' },
  label: { fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  bold: { fontWeight: '700' },
  small: { fontSize: 12 },
  tiny: { fontSize: 10 },
  description: { fontSize: 13, lineHeight: 20 },
  number: { fontSize: 25, fontWeight: '800' },
  iconBox: {
    width: 46, height: 46, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  backButton: {
    width: 40, height: 40, borderRadius: 10,
    borderWidth: 1, alignItems: 'center',
    justifyContent: 'center', marginRight: 12,
  },
  calendar: { borderRadius: 12, padding: 10, gap: 12 },
  week: { flexDirection: 'row', gap: 6 },
  calendarDay: { flex: 1, minWidth: 0, alignItems: 'center', gap: 6 },
  dayTile: {
    width: '100%', minHeight: 34, borderRadius: 8,
    borderWidth: 1, alignItems: 'center', justifyContent: 'center',
  },
  track: { height: 7, borderRadius: 5, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 5 },
  scheduleDay: {
    width: 68, minHeight: 110, borderRadius: 12,
    borderWidth: 1, padding: 6, gap: 8,
    alignItems: 'center', justifyContent: 'center',
  },
  metric: {
    flex: 1, borderRadius: 12, padding: 12,
    alignItems: 'center', gap: 4,
  },
  setsBox: {
    minWidth: 65, padding: 8, borderRadius: 9,
    alignItems: 'center', gap: 3,
  },
  recovery: { alignItems: 'center', padding: 24 },
  startButton: {
    backgroundColor: '#BCF16E', borderRadius: 14,
    minHeight: 54, padding: 14, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  startText: { color: '#17210D', fontSize: 16, fontWeight: '800' },
  error: { color: '#F87171', fontSize: 13, lineHeight: 19 },
});
