import {
  getPreviousExerciseSets,
  saveWorkout,
  type PreviousSet,
} from '@/services/workoutService';

import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';

import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

type SetRow = {
  id: number;
  weight: string;
  reps: string;
  done: boolean;
};

function formatTime(totalMs: number) {
  const totalCs = Math.floor(totalMs / 10);
  const cs = totalCs % 100;

  const totalSeconds = Math.floor(totalCs / 100);

  const hrs = Math.floor(totalSeconds / 3600);

  const mins = Math.floor(
    (totalSeconds % 3600) / 60
  );

  const secs = totalSeconds % 60;

  const mm = String(mins).padStart(2, '0');
  const ss = String(secs).padStart(2, '0');
  const cc = String(cs).padStart(2, '0');

  return hrs > 0
    ? `${hrs}:${mm}:${ss}.${cc}`
    : `${mm}:${ss}.${cc}`;
}

const groupGifs: Record<string, any> = {
  'Upper Chest': require('../../assets/gifs/upperchest.gif'),
  'Lower Chest': require('../../assets/gifs/lowerchest.gif'),
  'Front Delts': require('../../assets/gifs/frontdelts.gif'),
  'Middle Delt': require('../../assets/gifs/middledelt.gif'),
  'Rear Delt': require('../../assets/gifs/reardelt.gif'),
  Biceps: require('../../assets/gifs/biceps.gif'),
  Forearms: require('../../assets/gifs/forearms.gif'),
  Abs: require('../../assets/gifs/abs.gif'),
  Obliques: require('../../assets/gifs/obliques.gif'),
  Traps: require('../../assets/gifs/traps.gif'),
  'Upper Back': require('../../assets/gifs/upperback.gif'),
};

export default function WorkoutSession() {
  const {
    exerciseId,
    name,
    group,
  } = useLocalSearchParams<{
    exerciseId: string;
    name: string;
    group: string;
  }>();

  const numericExerciseId = Number(exerciseId);

  const [seconds, setSeconds] = useState(0);

  const [
    finishingWorkout,
    setFinishingWorkout,
  ] = useState(false);

  const [finishError, setFinishError] =
    useState('');

  const [workoutStartTime] = useState(
    new Date()
  );

  const [running, setRunning] =
    useState(true);

  const [sets, setSets] =
    useState<SetRow[]>([
      {
        id: 1,
        weight: '',
        reps: '',
        done: false,
      },
    ]);

  const [
    previousSets,
    setPreviousSets,
  ] = useState<PreviousSet[]>([]);

  // Timer
  useEffect(() => {
    if (!running) return;

    let last = Date.now();

    const id = setInterval(() => {
      const now = Date.now();
      const delta = now - last;

      last = now;

      setSeconds(
        (ms) => ms + delta
      );
    }, 30);

    return () => clearInterval(id);
  }, [running]);

  // Load the previous completed sets
  // for this exercise.
  useEffect(() => {
    async function loadPreviousSets() {
      if (
        !numericExerciseId ||
        Number.isNaN(
          numericExerciseId
        )
      ) {
        return;
      }

      try {
        const previous =
          await getPreviousExerciseSets(
            numericExerciseId
          );

        setPreviousSets(previous);

        console.log(
          'Previous sets:',
          previous
        );
      } catch (error) {
        console.error(
          'Could not load previous sets:',
          error
        );
      }
    }

    loadPreviousSets();
  }, [numericExerciseId]);

  const updateSet = (
    id: number,
    changes: Partial<SetRow>
  ) => {
    setSets((prev) =>
      prev.map((set) =>
        set.id === id
          ? {
              ...set,
              ...changes,
            }
          : set
      )
    );
  };

  const addSet = () => {
    setSets((prev) => [
      ...prev,
      {
        id: prev.length
          ? prev[prev.length - 1].id + 1
          : 1,

        weight: '',
        reps: '',
        done: false,
      },
    ]);
  };

  const removeSet = (id: number) => {
    setSets((prev) =>
      prev.filter(
        (set) => set.id !== id
      )
    );
  };

  const handleFinishWorkout =
    async () => {
      setFinishError('');

      const completedSets =
        sets.filter(
          (set) => set.done
        );

      if (
        completedSets.length === 0
      ) {
        setFinishError(
          'Complete at least one set before finishing the workout.'
        );

        return;
      }

      if (
        !numericExerciseId ||
        Number.isNaN(
          numericExerciseId
        )
      ) {
        setFinishError(
          'Exercise ID is missing or invalid.'
        );

        return;
      }

      const formattedSets =
        completedSets.map(
          (set, index) => ({
            setNumber: index + 1,

            weight:
              Number(set.weight) || 0,

            reps:
              Number(set.reps) || 0,

            completed: true,
          })
        );

      try {
        setFinishingWorkout(true);

        setRunning(false);

        const endTime =
          new Date();

        console.log(
          'Saving workout...'
        );

        console.log(
          'Exercise ID:',
          numericExerciseId
        );

        console.log(
          'Exercise:',
          name
        );

        console.log(
          'Sets:',
          formattedSets
        );

        const result =
          await saveWorkout({
            exerciseId:
              numericExerciseId,

            exerciseName:
              name || 'Workout',

            startTime:
              workoutStartTime,

            endTime,

            sets:
              formattedSets,
          });

        console.log(
          'Workout saved:',
          result
        );

        router.replace('/');
      } catch (error) {
        console.error(
          'Finish workout error:',
          error
        );

        setFinishError(
          'Could not save the workout. Check the console for the error.'
        );
      } finally {
        setFinishingWorkout(
          false
        );
      }
    };

  return (
    <View style={styles.container}>
      {group &&
        groupGifs[group] && (
          <Image
            source={groupGifs[group]}
            style={styles.bgGif}
            resizeMode="contain"
          />
        )}

      <TouchableOpacity
        onPress={() =>
          router.back()
        }
      >
        <Text style={styles.back}>
          ← Back
        </Text>
      </TouchableOpacity>

      <View style={styles.timerRow}>
        <Text style={styles.timer}>
          {formatTime(seconds)}
        </Text>

        <View
          style={
            styles.timerButtonGroup
          }
        >
          <TouchableOpacity
            style={
              styles.timerButton
            }
            onPress={() =>
              setRunning(
                (current) =>
                  !current
              )
            }
            disabled={
              finishingWorkout
            }
          >
            <Text
              style={
                styles.timerButtonText
              }
            >
              {running
                ? 'Pause'
                : 'Resume'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={
              styles.finishButton
            }
            onPress={
              handleFinishWorkout
            }
            disabled={
              finishingWorkout
            }
          >
            <Text
              style={
                styles.finishButtonText
              }
            >
              {finishingWorkout
                ? 'Saving...'
                : 'Finish'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.title}>
        {name}
      </Text>

      {/* Table header */}
      <View style={styles.tableHeader}>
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
          lbs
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

      <ScrollView>
        {sets.map(
          (set, index) => {
            // Find the matching set number
            // from the previous workout.
            const previousSet =
              previousSets.find(
                (previous) =>
                  previous.set_number ===
                  index + 1
              );

            return (
              <View
                key={set.id}
                style={[
                  styles.row,
                  set.done &&
                    styles.rowDone,
                ]}
              >
                {/* Set Number */}
                <Text
                  style={[
                    styles.setNumber,
                    styles.colSet,
                  ]}
                >
                  {index + 1}
                </Text>

                {/* Previous Workout */}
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
                    {previousSet
                      ? `${previousSet.weight} × ${previousSet.reps}`
                      : '--'}
                  </Text>
                </View>

                {/* Weight */}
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
                      updateSet(
                        set.id,
                        {
                          weight:
                            text,
                        }
                      )
                    }
                    placeholder="0"
                    placeholderTextColor="#6b7280"
                    keyboardType="numeric"
                  />
                </View>

                {/* Reps */}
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
                      updateSet(
                        set.id,
                        {
                          reps:
                            text,
                        }
                      )
                    }
                    placeholder="0"
                    placeholderTextColor="#6b7280"
                    keyboardType="numeric"
                  />
                </View>

                {/* Complete */}
                <View
                  style={
                    styles.colCheck
                  }
                >
                  <TouchableOpacity
                    style={[
                      styles.checkBox,
                      set.done &&
                        styles.checkBoxDone,
                    ]}
                    onPress={() =>
                      updateSet(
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
                  </TouchableOpacity>
                </View>

                {/* Delete */}
                <View
                  style={
                    styles.colDelete
                  }
                >
                  <TouchableOpacity
                    onPress={() =>
                      removeSet(
                        set.id
                      )
                    }
                  >
                    <Text
                      style={
                        styles.deleteText
                      }
                    >
                      ✕
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          }
        )}

        <TouchableOpacity
          style={
            styles.addButton
          }
          onPress={addSet}
        >
          <Text
            style={
              styles.addButtonText
            }
          >
            + Add Set
          </Text>
        </TouchableOpacity>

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
    </View>
  );
}

const styles =
  StyleSheet.create({
    container: {
      flex: 1,
      padding: 20,
      paddingTop: 50,
      backgroundColor:
        '#282828',
    },

    back: {
      color: '#34A853',
      fontSize: 16,
      marginBottom: 20,
    },

    timerRow: {
      flexDirection: 'row',
      justifyContent:
        'space-between',
      alignItems: 'center',
      backgroundColor:
        '#BCF16E',
      padding: 16,
      borderRadius: 12,
      marginBottom: 24,
    },

    timer: {
      fontSize: 36,
      fontWeight: 'bold',
      color: '#34A853',
    },

    timerButtonGroup: {
      flexDirection: 'row',
      gap: 10,
    },

    timerButton: {
      backgroundColor:
        '#34A853',
      paddingVertical: 10,
      paddingHorizontal: 20,
      borderRadius: 10,
    },

    timerButtonText: {
      color: '#1E293B',
      fontSize: 16,
      fontWeight: '700',
    },

    finishButton: {
      backgroundColor:
        '#1E293B',
      paddingVertical: 10,
      paddingHorizontal: 20,
      borderRadius: 10,
    },

    finishButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '700',
    },

    title: {
      fontSize: 28,
      fontWeight: 'bold',
      color: '#FFFFFF',
      marginBottom: 20,
    },

    tableHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
      paddingBottom: 8,
    },

    headerText: {
      color: '#9ca3af',
      fontSize: 14,
      fontWeight: '600',
      textAlign: 'center',
    },

    row: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor:
        '#BCF16E',
      paddingVertical: 10,
      paddingHorizontal: 12,
      borderRadius: 10,
      marginBottom: 8,
    },

    rowDone: {
      backgroundColor:
        '#8FD14F',
    },

    setNumber: {
      color: '#333333',
      fontSize: 16,
      fontWeight: '700',
      textAlign: 'center',
    },

    colSet: {
      width: 50,
    },

    // NEW
    colPrevious: {
      width: 110,
      alignItems: 'center',
      justifyContent: 'center',
    },

    // NEW
    previousText: {
      color: '#333333',
      fontSize: 15,
      fontWeight: '700',
      textAlign: 'center',
    },

    colInput: {
      flex: 1,
      paddingHorizontal: 6,
    },

    colCheck: {
      width: 50,
      alignItems: 'center',
    },

    input: {
      backgroundColor:
        '#FFFFFF',
      color: '#333333',
      fontSize: 16,
      textAlign: 'center',
      paddingVertical: 8,
      borderRadius: 8,
    },

    checkBox: {
      width: 32,
      height: 32,
      borderRadius: 8,
      backgroundColor:
        '#FFFFFF',
      alignItems: 'center',
      justifyContent:
        'center',
    },

    checkBoxDone: {
      backgroundColor:
        '#34A853',
    },

    checkMark: {
      color: '#1E293B',
      fontWeight: '900',
      fontSize: 18,
    },

    addButton: {
      backgroundColor:
        '#BCF16E',
      paddingVertical: 14,
      borderRadius: 10,
      alignItems: 'center',
      marginTop: 4,
      marginBottom: 20,
    },

    addButtonText: {
      color: '#34A853',
      fontSize: 16,
      fontWeight: '700',
    },

    colDelete: {
      width: 36,
      alignItems: 'center',
    },

    deleteText: {
      color: '#f87171',
      fontSize: 18,
      fontWeight: '700',
    },

    bgGif: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      width: '100%',
      height: '100%',
      opacity: 0.2,
    },

    finishError: {
      color: '#f87171',
      fontSize: 14,
      textAlign: 'center',
      marginBottom: 30,
    },
  });