import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useDashboard } from '@/components/ui/Dashboard';

import WorkoutCompleteModal from '@/components/progression/WorkoutCompleteModal';

import { toPounds } from '@/contexts/PreferencesContext';

import type {
  SaveWorkoutResult,
} from '@/services/workoutService';

import AddExerciseModal from '@/components/workout/AddExerciseModal';
import ExerciseCard from '@/components/workout/ExerciseCard';
import WorkoutHeader from '@/components/workout/WorkoutHeader';

import {
  useActiveWorkout,
} from '@/contexts/ActiveWorkoutContext';

import {
  getExerciseLibrary,
  saveWorkout,
  type ExerciseLibraryItem,
} from '@/services/workoutService';

import { router } from 'expo-router';

import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import {
  handleWorkoutSavedNotifications,
} from '@/services/notificationService';

import PressableButton from '@/components/ui/PressableButton';

export default function WorkoutSessionView() {
  const { colors, contentWidth } = useDashboard();
  const insets = useSafeAreaInsets();

  const {
    sessionExercises,
    workoutUnit,
    planCompletion,
    startedAt,
    elapsedMs,
    running,
    toggleRunning,
    endWorkout,
    addExerciseToWorkout,
    removeExercise,
    updateSet,
    addSet,
    removeSet,
  } = useActiveWorkout();

  const [
    exerciseLibrary,
    setExerciseLibrary,
  ] = useState<ExerciseLibraryItem[]>([]);

  const [
    addExerciseVisible,
    setAddExerciseVisible,
  ] = useState(false);

  const [
    exerciseSearch,
    setExerciseSearch,
  ] = useState('');

  const [
    finishingWorkout,
    setFinishingWorkout,
  ] = useState(false);

  const [
    finishError,
    setFinishError,
  ] = useState('');

  const [result, setResult] =
    useState<SaveWorkoutResult | null>(null);

  const savingRef = useRef(false);

  // ============================================
  // LIVE WORKOUT PROGRESS
  // ============================================

  const exerciseCount =
    sessionExercises.length;

  const totalSets = sessionExercises.reduce(
    (total, exercise) =>
      total + exercise.sets.length,
    0
  );

  const completedSets = sessionExercises.reduce(
    (total, exercise) =>
      total +
      exercise.sets.filter(set => set.done).length,
    0
  );

  const completionPercentage =
    totalSets > 0
      ? Math.round(
          (completedSets / totalSets) * 100
        )
      : 0;

  // ============================================
  // LOAD EXERCISE LIBRARY
  // ============================================

  useEffect(() => {
    async function loadLibrary() {
      try {
        const data =
          await getExerciseLibrary();

        setExerciseLibrary(data);
      } catch (error) {
        console.error(
          'Could not load exercise library:',
          error
        );
      }
    }

    loadLibrary();
  }, []);

  // ============================================
  // FILTER EXERCISE LIBRARY
  // ============================================

  const filteredExerciseLibrary = useMemo(() => {
    const search = exerciseSearch
      .trim()
      .toLowerCase();

    return exerciseLibrary.filter(exercise => {
      if (!search) {
        return true;
      }

      return (
        exercise.exercise_name
          .toLowerCase()
          .includes(search) ||

        exercise.muscle_group
          .toLowerCase()
          .includes(search)
      );
    });
  }, [exerciseLibrary, exerciseSearch]);

  // ============================================
  // EXERCISE MODAL
  // ============================================

  const closeExerciseModal = () => {
    setAddExerciseVisible(false);
    setExerciseSearch('');
  };

  const handleAddExercise = (
    item: ExerciseLibraryItem
  ) => {
    void addExerciseToWorkout(item);

    setAddExerciseVisible(false);
    setExerciseSearch('');
    setFinishError('');
  };

  // ============================================
  // FINISH AND SAVE WORKOUT
  // ============================================

  const handleFinishWorkout = async () => {
    if (savingRef.current || result) {
      return;
    }

    setFinishError('');

    // End empty workouts without saving.

    if (sessionExercises.length === 0) {
      endWorkout();
      return;
    }

    // Only save completed sets.

    const exercisesToSave = sessionExercises
      .map(exercise => {
        const completedSets =
          exercise.sets.filter(
            set => set.done
          );

        return {
          exerciseId: exercise.exerciseId,

          exerciseName: exercise.name,

          sets: completedSets.map(
            (set, index) => ({
              setNumber: index + 1,

              weight: toPounds(
                Number(set.weight),
                workoutUnit
              ),

              reps: Number(set.reps),

              completed: true,
            })
          ),
        };
      })
      .filter(
        exercise => exercise.sets.length > 0
      );

    if (exercisesToSave.length === 0) {
      setFinishError(
        'Complete at least one set before finishing the workout.'
      );

      return;
    }

    // ============================================
    // INPUT VALIDATION
    // ============================================

    for (const exercise of exercisesToSave) {
      for (const set of exercise.sets) {
        if (
          !Number.isFinite(set.weight) ||
          set.weight < 0
        ) {
          setFinishError(
            `${exercise.exerciseName}: weight must be 0 or greater.`
          );

          return;
        }

        if (set.weight > 5000) {
          setFinishError(
            `${exercise.exerciseName}: weight looks too high. Check the value before saving.`
          );

          return;
        }

        if (
          !Number.isInteger(set.reps) ||
          set.reps < 1
        ) {
          setFinishError(
            `${exercise.exerciseName}: reps must be at least 1.`
          );

          return;
        }

        if (set.reps > 1000) {
          setFinishError(
            `${exercise.exerciseName}: reps looks too high. Check the value before saving.`
          );

          return;
        }
      }
    }

    if (startedAt === null) {
      setFinishError(
        'No active workout found. Start a workout first.'
      );

      return;
    }

    // ============================================
    // SAVE WORKOUT TO DATABASE
    // ============================================

    savingRef.current = true;

    try {
      setFinishingWorkout(true);

      const endTime = new Date();

      const result = await saveWorkout({
        startTime: new Date(startedAt),

        endTime,

        exercises: exercisesToSave,

        planCompletion,
      });

      console.log(
        'Workout saved:',
        result
      );

      setResult(result);

      void handleWorkoutSavedNotifications(
        result
      );

    } catch (error) {
      console.error(
        'Finish workout error:',
        error
      );

      setFinishError(
        'Could not save the workout. Check the console for the error.'
      );

    } finally {
      savingRef.current = false;

      setFinishingWorkout(false);
    }
  };

  // ============================================
  // WORKOUT SCREEN
  // ============================================

  return (
  <View
    style={[
      styles.container,
      {
        backgroundColor: colors.bg,
        paddingTop: insets.top,
      },
    ]}
  >
      {/* Existing workout timer and header */}

      <WorkoutHeader
        elapsedMs={elapsedMs}
        running={running}
        finishingWorkout={finishingWorkout}
        onHome={() => router.navigate('/')}
        onToggleTimer={toggleRunning}
        onFinish={handleFinishWorkout}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          {
            maxWidth: contentWidth,
          },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Page heading */}

        <View style={styles.titleRow}>
          <View style={styles.titleContent}>
            <Text
              style={[
                styles.pageTitle,
                { color: colors.text },
              ]}
            >
              Workout
            </Text>

            <Text
              style={[
                styles.pageSubtitle,
                { color: colors.muted },
              ]}
            >
              Track your sets and progress.
            </Text>
          </View>

          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
          >
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor: running
                    ? colors.accent
                    : '#F59E0B',
                },
              ]}
            />

            <Text
              style={[
                styles.statusText,
                {
                  color: running
                    ? colors.accent
                    : '#F59E0B',
                },
              ]}
            >
              {running ? 'Active' : 'Paused'}
            </Text>
          </View>
        </View>

        {/* Workout overview */}

        <View
          style={[
            styles.overviewCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          <View style={styles.metricsRow}>
            {/* Exercise count */}

            <View style={styles.metric}>
              <Ionicons
                name="barbell-outline"
                size={23}
                color={colors.accent}
              />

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
                styles.metricDivider,
                {
                  backgroundColor: colors.border,
                },
              ]}
            />

            {/* Completed sets */}

            <View style={styles.metric}>
              <Ionicons
                name="checkmark-circle-outline"
                size={23}
                color={colors.accent}
              />

              <Text
                style={[
                  styles.metricValue,
                  { color: colors.accent },
                ]}
              >
                {completedSets}/{totalSets}
              </Text>

              <Text
                style={[
                  styles.metricLabel,
                  { color: colors.muted },
                ]}
              >
                Completed sets
              </Text>
            </View>
          </View>

          {/* Workout completion progress */}

          <View style={styles.progressSection}>
            <View style={styles.progressHeader}>
              <Text
                style={[
                  styles.progressLabel,
                  { color: colors.muted },
                ]}
              >
                Workout progress
              </Text>

              <Text
                style={[
                  styles.progressPercentage,
                  { color: colors.accent },
                ]}
              >
                {completionPercentage}%
              </Text>
            </View>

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

                    width:
                      `${completionPercentage}%`,
                  },
                ]}
              />
            </View>
          </View>
        </View>

        {/* Empty workout state */}

        {exerciseCount === 0 && (
          <View
            style={[
              styles.emptyWorkoutCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
          >
            <View
              style={[
                styles.emptyIcon,
                {
                  backgroundColor: colors.inner,
                },
              ]}
            >
              <Ionicons
                name="barbell-outline"
                size={36}
                color={colors.accent}
              />
            </View>

            <Text
              style={[
                styles.emptyWorkoutTitle,
                { color: colors.text },
              ]}
            >
              Ready to train
            </Text>

            <Text
              style={[
                styles.emptyWorkoutText,
                { color: colors.muted },
              ]}
            >
              Add your first exercise to begin
              logging your workout.
              {'\n'}
              {running
                ? 'Your workout timer is running.'
                : 'Your workout timer is paused.'}
            </Text>
          </View>
        )}

        {/* Exercise section heading */}

        {exerciseCount > 0 && (
          <View style={styles.exerciseHeading}>
            <Text
              style={[
                styles.sectionTitle,
                { color: colors.text },
              ]}
            >
              Your Exercises
            </Text>

            <Text
              style={[
                styles.sectionCount,
                { color: colors.muted },
              ]}
            >
              {exerciseCount} added
            </Text>
          </View>
        )}

        {/* Existing exercise cards */}

        {sessionExercises.map(exercise => (
          <ExerciseCard
            key={exercise.exerciseId}
            exercise={exercise}
            onUpdateSet={updateSet}
            onAddSet={addSet}
            onRemoveSet={removeSet}
            onRemoveExercise={removeExercise}
          />
        ))}

        {/* Add Exercise button */}

        <PressableButton
          style={styles.addExerciseButton}
          onPress={() =>
            setAddExerciseVisible(true)
          }
        >
          <Ionicons
            name="add-circle-outline"
            size={23}
            color="#17210D"
          />

          <Text
            style={styles.addExerciseButtonText}
          >
            Add Exercise
          </Text>
        </PressableButton>

        {/* Workout validation errors */}

        {finishError ? (
          <View
            style={[
              styles.errorCard,
              {
                backgroundColor: colors.surface,
              },
            ]}
          >
            <Ionicons
              name="alert-circle-outline"
              size={23}
              color="#F87171"
            />

            <Text
              style={[
                styles.finishError,
                {
                  color: colors.text,
                },
              ]}
            >
              {finishError}
            </Text>
          </View>
        ) : null}
      </ScrollView>

      {/* Existing Add Exercise modal */}

      <AddExerciseModal
        visible={addExerciseVisible}
        search={exerciseSearch}
        exercises={filteredExerciseLibrary}
        sessionExercises={sessionExercises}
        onSearchChange={setExerciseSearch}
        onClose={closeExerciseModal}
        onAddExercise={handleAddExercise}
      />

      {/* Existing workout completion effects */}

      {result && (
        <WorkoutCompleteModal
          result={result}
          onContinue={() => {
            setResult(null);
            endWorkout();
          }}
        />
      )}
    </View>
  );
}

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
  container: {
    flex: 1,

    backgroundColor: '#101820',
  },

  scrollView: {
    flex: 1,
  },

  scrollContent: {
    width: '100%',

    alignSelf: 'center',

    paddingHorizontal: 14,
    paddingTop: 16,
    paddingBottom: 80,

    gap: 14,
  },

  titleRow: {
    flexDirection: 'row',

    alignItems: 'center',
    justifyContent: 'space-between',

    gap: 10,
  },

  titleContent: {
    flex: 1,
    minWidth: 0,

    gap: 4,
  },

  pageTitle: {
    fontSize: 29,
    fontWeight: '800',
  },

  pageSubtitle: {
    fontSize: 13,
    fontWeight: '400',
  },

  statusBadge: {
    flexDirection: 'row',

    alignItems: 'center',

    borderWidth: 1,
    borderRadius: 20,

    paddingHorizontal: 10,
    paddingVertical: 7,

    gap: 6,
  },

  statusDot: {
    width: 7,
    height: 7,

    borderRadius: 4,
  },

  statusText: {
    fontSize: 12,
    fontWeight: '700',
  },

  overviewCard: {
    borderWidth: 1,
    borderRadius: 18,

    padding: 16,

    gap: 18,
  },

  metricsRow: {
    flexDirection: 'row',

    alignItems: 'center',
    justifyContent: 'space-between',

    gap: 12,
  },

  metric: {
    flex: 1,
    minWidth: 0,

    alignItems: 'center',

    gap: 6,
  },

  metricDivider: {
    width: 1,
    height: 60,
  },

  metricValue: {
    fontSize: 27,
    fontWeight: '800',

    fontVariant: ['tabular-nums'],
  },

  metricLabel: {
    fontSize: 12,
    fontWeight: '500',

    textAlign: 'center',
  },

  progressSection: {
    gap: 8,
  },

  progressHeader: {
    flexDirection: 'row',

    alignItems: 'center',
    justifyContent: 'space-between',
  },

  progressLabel: {
    fontSize: 12,
    fontWeight: '500',
  },

  progressPercentage: {
    fontSize: 13,
    fontWeight: '800',
  },

  progressTrack: {
    height: 8,

    width: '100%',

    borderRadius: 4,

    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',

    borderRadius: 4,
  },

  emptyWorkoutCard: {
    borderWidth: 1,
    borderRadius: 18,

    padding: 22,

    alignItems: 'center',

    gap: 12,
  },

  emptyIcon: {
    width: 70,
    height: 70,

    borderRadius: 20,

    alignItems: 'center',
    justifyContent: 'center',
  },

  emptyWorkoutTitle: {
    fontSize: 21,
    fontWeight: '800',

    textAlign: 'center',
  },

  emptyWorkoutText: {
    fontSize: 14,

    lineHeight: 21,

    textAlign: 'center',
  },

  exerciseHeading: {
    flexDirection: 'row',

    alignItems: 'center',
    justifyContent: 'space-between',

    paddingTop: 4,
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: '800',
  },

  sectionCount: {
    fontSize: 12,
    fontWeight: '500',
  },

  addExerciseButton: {
    flexDirection: 'row',

    alignItems: 'center',
    justifyContent: 'center',

    backgroundColor: '#BCF16E',

    borderRadius: 14,

    minHeight: 54,

    paddingHorizontal: 16,
    paddingVertical: 14,

    gap: 8,
  },

  addExerciseButtonText: {
    color: '#17210D',

    fontSize: 16,
    fontWeight: '800',
  },

  errorCard: {
    flexDirection: 'row',

    alignItems: 'center',

    borderWidth: 1,
    borderColor: '#F87171',
    borderRadius: 12,

    padding: 14,

    gap: 10,
  },

  finishError: {
    flex: 1,

    fontSize: 13,
    fontWeight: '600',

    lineHeight: 19,
  },
});
