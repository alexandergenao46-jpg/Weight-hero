import { useAppStyles } from '@/hooks/use-app-styles';
import WorkoutCompleteModal from '@/components/progression/WorkoutCompleteModal';
import { toPounds } from '@/contexts/PreferencesContext';
import type { SaveWorkoutResult } from '@/services/workoutService';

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

import {
  router,
} from 'expo-router';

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
import { handleWorkoutSavedNotifications } from '@/services/notificationService';
import PressableButton from '@/components/ui/PressableButton';

export default function WorkoutSessionView() {
  const styles = useAppStyles(baseStyles);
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
  } =
    useActiveWorkout();

  const [
    exerciseLibrary,
    setExerciseLibrary,
  ] = useState<
    ExerciseLibraryItem[]
  >([]);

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

  const [result, setResult] = useState<SaveWorkoutResult | null>(null);
  const savingRef = useRef(false);

  /*
    Load the exercise library
    for the Add Exercise modal.
  */
  useEffect(() => {
    async function loadLibrary() {
      try {
        const data =
          await getExerciseLibrary();

        setExerciseLibrary(
          data
        );
      } catch (error) {
        console.error(
          'Could not load exercise library:',
          error
        );
      }
    }

    loadLibrary();
  }, []);

  /*
    Filter the exercise library
    using the search field.
  */
  const filteredExerciseLibrary =
    useMemo(() => {
      const search =
        exerciseSearch
          .trim()
          .toLowerCase();

      return exerciseLibrary.filter(
        (exercise) => {
          if (!search) {
            return true;
          }

          return (
            exercise.exercise_name
              .toLowerCase()
              .includes(
                search
              ) ||

            exercise.muscle_group
              .toLowerCase()
              .includes(
                search
              )
          );
        }
      );
    }, [
      exerciseLibrary,
      exerciseSearch,
    ]);

  /*
    Close Add Exercise and
    clear its search field.
  */
  const closeExerciseModal =
    () => {
      setAddExerciseVisible(
        false
      );

      setExerciseSearch('');
    };

  /*
    Add an exercise to the
    persistent active workout.
  */
  const handleAddExercise =
    (
      item:
        ExerciseLibraryItem
    ) => {
      void addExerciseToWorkout(
        item
      );

      setAddExerciseVisible(
        false
      );

      setExerciseSearch('');

      setFinishError('');
    };

  /*
    Validate and save the
    entire workout.
  */
  const handleFinishWorkout =
    async () => {
      if (savingRef.current || result) return;
      setFinishError('');

      /*
        If a workout was started
        but nothing was added,
        simply end it.
      */
      if (
        sessionExercises.length ===
        0
      ) {
        endWorkout();

        return;
      }

      /*
        Only save completed sets.
      */
      const exercisesToSave =
        sessionExercises
          .map(
            (exercise) => {
              const completedSets =
                exercise.sets.filter(
                  (set) =>
                    set.done
                );

              return {
                exerciseId:
                  exercise.exerciseId,

                exerciseName:
                  exercise.name,

                sets:
                  completedSets.map(
                    (
                      set,
                      index
                    ) => ({
                      setNumber:
                        index +
                        1,

                      weight:
                        toPounds(Number(set.weight), workoutUnit),

                      reps:
                        Number(
                          set.reps
                        ),

                      completed:
                        true,
                    })
                  ),
              };
            }
          )
          .filter(
            (exercise) =>
              exercise.sets
                .length > 0
          );

      if (
        exercisesToSave.length ===
        0
      ) {
        setFinishError(
          'Complete at least one set before finishing the workout.'
        );

        return;
      }

      /*
        Input validation.
      */
      for (
        const exercise of
        exercisesToSave
      ) {
        for (
          const set of
          exercise.sets
        ) {
          if (
            !Number.isFinite(
              set.weight
            ) ||
            set.weight < 0
          ) {
            setFinishError(
              `${exercise.exerciseName}: weight must be 0 or greater.`
            );

            return;
          }

          if (
            set.weight > 5000
          ) {
            setFinishError(
              `${exercise.exerciseName}: weight looks too high. Check the value before saving.`
            );

            return;
          }

          if (
            !Number.isInteger(
              set.reps
            ) ||
            set.reps < 1
          ) {
            setFinishError(
              `${exercise.exerciseName}: reps must be at least 1.`
            );

            return;
          }

          if (
            set.reps > 1000
          ) {
            setFinishError(
              `${exercise.exerciseName}: reps looks too high. Check the value before saving.`
            );

            return;
          }
        }
      }

      /*
        startedAt comes from the
        ActiveWorkoutContext.
      */
      if (
        startedAt === null
      ) {
        setFinishError(
          'No active workout found. Start a workout first.'
        );

        return;
      }

      savingRef.current = true;
      try {
        setFinishingWorkout(
          true
        );

        const endTime =
          new Date();

        const result =
          await saveWorkout({
            startTime:
              new Date(
                startedAt
              ),

            endTime,

            exercises:
              exercisesToSave,

            planCompletion,
          });

        console.log(
          'Workout saved:',
          result
        );

        /*
          Clear the persistent
          active workout after
          successful save.
        */

        setResult(result);

        void handleWorkoutSavedNotifications(result);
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
        setFinishingWorkout(
          false
        );
      }
    };

  return (
    <View
      style={
        styles.container
      }
    >
      <WorkoutHeader
        elapsedMs={
          elapsedMs
        }
        running={
          running
        }
        finishingWorkout={
          finishingWorkout
        }
        onHome={() =>
          router.navigate('/')
        }
        onToggleTimer={
          toggleRunning
        }
        onFinish={
          handleFinishWorkout
        }
      />

      <ScrollView
        contentContainerStyle={
          styles.scrollContent
        }
      >
        <Text
          style={
            styles.pageTitle
          }
        >
          Workout
        </Text>

        <Text
          style={
            styles.exerciseCount
          }
        >
          {
            sessionExercises.length
          }{' '}
          {sessionExercises.length ===
          1
            ? 'exercise'
            : 'exercises'}
        </Text>

        {sessionExercises.length ===
        0 ? (
          <View
            style={
              styles.emptyWorkoutCard
            }
          >
            <Text
              style={
                styles.emptyWorkoutTitle
              }
            >
              Your workout has started!
            </Text>

            <Text
              style={
                styles.emptyWorkoutText
              }
            >
              Tap Add Exercise to pick your first exercise. Your workout timer is running.
            </Text>
          </View>
        ) : null}

        {sessionExercises.map(
          (exercise) => (
            <ExerciseCard
              key={
                exercise.exerciseId
              }
              exercise={
                exercise
              }
              onUpdateSet={
                updateSet
              }
              onAddSet={
                addSet
              }
              onRemoveSet={
                removeSet
              }
              onRemoveExercise={
                removeExercise
              }
            />
          )
        )}

        <PressableButton
          style={
            styles.addExerciseButton
          }
          onPress={() =>
            setAddExerciseVisible(
              true
            )
          }
        >
          <Text
            style={
              styles.addExerciseButtonText
            }
          >
            + Add Exercise
          </Text>
        </PressableButton>

        {finishError ? (
          <Text
            style={
              styles.finishError
            }
          >
            {finishError}
          </Text>
        ) : null}
      </ScrollView>

      <AddExerciseModal
        visible={
          addExerciseVisible
        }
        search={
          exerciseSearch
        }
        exercises={
          filteredExerciseLibrary
        }
        sessionExercises={
          sessionExercises
        }
        onSearchChange={
          setExerciseSearch
        }
        onClose={
          closeExerciseModal
        }
        onAddExercise={
          handleAddExercise
        }
      />
      
      <>{result && <WorkoutCompleteModal result={result} onContinue={() => { setResult(null); endWorkout(); }} />}</>
    </View>
  );
}

const baseStyles =
  StyleSheet.create({
    container: {
      flex: 1,

      backgroundColor:
        '#282828',
    },

    scrollContent: {
      padding: 18,

      paddingBottom: 60,
    },

    pageTitle: {
      color: '#FFFFFF',

      fontSize: 30,

      fontWeight: '900',
    },

    exerciseCount: {
      color: '#9CA3AF',

      fontSize: 14,

      marginTop: 3,

      marginBottom: 20,
    },

    emptyWorkoutCard: {
      backgroundColor:
        '#4f7911',

      borderRadius: 14,

      padding: 24,

      marginBottom: 22,

      alignItems: 'center',
    },

    emptyWorkoutTitle: {
      color: '#BCF16E',

      fontSize: 20,

      fontWeight: '800',

      marginBottom: 8,
    },

    emptyWorkoutText: {
      color: '#D1D5DB',

      fontSize: 15,

      textAlign: 'center',

      lineHeight: 22,
    },

    addExerciseButton: {
      backgroundColor:
        '#BCF16E',

      paddingVertical: 15,

      borderRadius: 12,

      alignItems: 'center',

      marginBottom: 20,
    },

    addExerciseButtonText: {
      color: '#4f7911',

      fontSize: 16,

      fontWeight: '900',
    },

    finishError: {
      color: '#F87171',

      fontSize: 14,

      fontWeight: '600',

      textAlign: 'center',

      marginBottom: 20,
    },
  });