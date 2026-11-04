import {
  getExerciseLibrary,
  getPreviousExerciseSets,
  saveWorkout,
  type ExerciseLibraryItem,
  type PreviousSet,
} from '@/services/workoutService';

import {
  router,
  useLocalSearchParams,
} from 'expo-router';

import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  Image,
  Modal,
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

type SessionExercise = {
  exerciseId: number;
  name: string;
  group: string;
  sets: SetRow[];
  previousSets: PreviousSet[];
};

const groupGifs: Record<
  string,
  any
> = {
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

function createEmptySet(
  id: number
): SetRow {
  return {
    id,
    weight: '',
    reps: '',
    done: false,
  };
}

function formatTime(
  totalMs: number
) {
  const totalSeconds =
    Math.floor(
      totalMs / 1000
    );

  const hours =
    Math.floor(
      totalSeconds / 3600
    );

  const minutes =
    Math.floor(
      (totalSeconds %
        3600) /
        60
    );

  const seconds =
    totalSeconds % 60;

  const mm =
    String(
      minutes
    ).padStart(
      2,
      '0'
    );

  const ss =
    String(
      seconds
    ).padStart(
      2,
      '0'
    );

  if (hours > 0) {
    return `${hours}:${mm}:${ss}`;
  }

  return `${mm}:${ss}`;
}

export default function WorkoutSession() {
  const {
    exerciseId,
    name,
    group,
  } =
    useLocalSearchParams<{
      exerciseId: string;
      name: string;
      group: string;
    }>();

  const initialExerciseId =
    Number(exerciseId);

  const [
    sessionExercises,
    setSessionExercises,
  ] = useState<
    SessionExercise[]
  >([]);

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
    seconds,
    setSeconds,
  ] = useState(0);

  const [
    running,
    setRunning,
  ] = useState(true);

  const [
    finishingWorkout,
    setFinishingWorkout,
  ] = useState(false);

  const [
    finishError,
    setFinishError,
  ] = useState('');

  const [
    workoutStartTime,
  ] = useState(
    new Date()
  );

  const initialized =
    useRef(false);

  /*
    Initialize the workout with
    the exercise selected from the
    Exercise Library.
  */
  useEffect(() => {
    if (
      initialized.current
    ) {
      return;
    }

    initialized.current =
      true;

    if (
      !initialExerciseId ||
      Number.isNaN(
        initialExerciseId
      )
    ) {
      setFinishError(
        'Exercise ID is missing or invalid.'
      );

      return;
    }

    const initialExercise:
      SessionExercise = {
        exerciseId:
          initialExerciseId,

        name:
          name ||
          'Exercise',

        group:
          group || '',

        sets: [
          createEmptySet(1),
        ],

        previousSets: [],
      };

    setSessionExercises([
      initialExercise,
    ]);

    /*
      Load previous values for
      the initial exercise.
    */
    getPreviousExerciseSets(
      initialExerciseId
    )
      .then(
        (previous) => {
          setSessionExercises(
            (current) =>
              current.map(
                (exercise) =>
                  exercise.exerciseId ===
                  initialExerciseId
                    ? {
                        ...exercise,

                        previousSets:
                          previous,
                      }
                    : exercise
              )
          );
        }
      )
      .catch(
        (error) => {
          console.error(
            'Could not load previous sets:',
            error
          );
        }
      );
  }, [
    initialExerciseId,
    name,
    group,
  ]);

  /*
    Load exercises for the
    Add Exercise modal.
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
    Workout timer.
  */
  useEffect(() => {
    if (!running) {
      return;
    }

    const id =
      setInterval(
        () => {
          setSeconds(
            (current) =>
              current +
              1000
          );
        },
        1000
      );

    return () =>
      clearInterval(id);
  }, [running]);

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

  const updateSet = (
    exerciseIdValue: number,
    setId: number,
    changes: Partial<SetRow>
  ) => {
    setSessionExercises(
      (current) =>
        current.map(
          (exercise) => {
            if (
              exercise.exerciseId !==
              exerciseIdValue
            ) {
              return exercise;
            }

            return {
              ...exercise,

              sets:
                exercise.sets.map(
                  (set) =>
                    set.id ===
                    setId
                      ? {
                          ...set,
                          ...changes,
                        }
                      : set
                ),
            };
          }
        )
    );
  };

  const addSet = (
    exerciseIdValue: number
  ) => {
    setSessionExercises(
      (current) =>
        current.map(
          (exercise) => {
            if (
              exercise.exerciseId !==
              exerciseIdValue
            ) {
              return exercise;
            }

            const nextId =
              exercise.sets
                .length > 0
                ? Math.max(
                    ...exercise.sets.map(
                      (set) =>
                        set.id
                    )
                  ) + 1
                : 1;

            return {
              ...exercise,

              sets: [
                ...exercise.sets,

                createEmptySet(
                  nextId
                ),
              ],
            };
          }
        )
    );
  };

  const removeSet = (
    exerciseIdValue: number,
    setId: number
  ) => {
    setSessionExercises(
      (current) =>
        current.map(
          (exercise) => {
            if (
              exercise.exerciseId !==
              exerciseIdValue
            ) {
              return exercise;
            }

            return {
              ...exercise,

              sets:
                exercise.sets.filter(
                  (set) =>
                    set.id !==
                    setId
                ),
            };
          }
        )
    );
  };

  const removeExercise = (
    exerciseIdValue: number
  ) => {
    if (
      sessionExercises.length <=
      1
    ) {
      setFinishError(
        'A workout must contain at least one exercise.'
      );

      return;
    }

    setFinishError('');

    setSessionExercises(
      (current) =>
        current.filter(
          (exercise) =>
            exercise.exerciseId !==
            exerciseIdValue
        )
    );
  };

  const addExerciseToWorkout =
    async (
      item: ExerciseLibraryItem
    ) => {
      const alreadyAdded =
        sessionExercises.some(
          (exercise) =>
            exercise.exerciseId ===
            item.exercise_id
        );

      if (alreadyAdded) {
        return;
      }

      const newExercise:
        SessionExercise = {
          exerciseId:
            item.exercise_id,

          name:
            item.exercise_name,

          group:
            item.muscle_group,

          sets: [
            createEmptySet(
              1
            ),
          ],

          previousSets: [],
        };

      setSessionExercises(
        (current) => [
          ...current,
          newExercise,
        ]
      );

      setAddExerciseVisible(
        false
      );

      setExerciseSearch('');

      try {
        const previous =
          await getPreviousExerciseSets(
            item.exercise_id
          );

        setSessionExercises(
          (current) =>
            current.map(
              (exercise) =>
                exercise.exerciseId ===
                item.exercise_id
                  ? {
                      ...exercise,

                      previousSets:
                        previous,
                    }
                  : exercise
            )
        );
      } catch (error) {
        console.error(
          'Could not load previous sets:',
          error
        );
      }
    };

  const handleFinishWorkout =
    async () => {
      setFinishError('');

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
                        Number(
                          set.weight
                        ),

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
        Basic protection against
        accidental values such as
        210000 reps.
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

      try {
        setFinishingWorkout(
          true
        );

        setRunning(false);

        const endTime =
          new Date();

        const result =
          await saveWorkout({
            startTime:
              workoutStartTime,

            endTime,

            exercises:
              exercisesToSave,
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

        setRunning(true);
      } finally {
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
      {/* Header */}
      <View
        style={
          styles.header
        }
      >
        <TouchableOpacity
          onPress={() =>
            router.back()
          }
        >
          <Text
            style={
              styles.back
            }
          >
            ← Back
          </Text>
        </TouchableOpacity>

        <View
          style={
            styles.timerArea
          }
        >
          <Text
            style={
              styles.timer
            }
          >
            {formatTime(
              seconds
            )}
          </Text>

          <TouchableOpacity
            style={
              styles.pauseButton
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
                styles.pauseButtonText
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
                : 'Finish Workout'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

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

        {sessionExercises.map(
          (exercise) => (
            <View
              key={
                exercise.exerciseId
              }
              style={
                styles.exerciseCard
              }
            >
              {/* Exercise Header */}
              <View
                style={
                  styles.exerciseHeader
                }
              >
                {exercise.group &&
                groupGifs[
                  exercise.group
                ] ? (
                  <Image
                    source={
                      groupGifs[
                        exercise
                          .group
                      ]
                    }
                    style={
                      styles.exerciseGif
                    }
                    resizeMode="contain"
                  />
                ) : null}

                <View
                  style={
                    styles.exerciseTitleArea
                  }
                >
                  <Text
                    style={
                      styles.exerciseTitle
                    }
                  >
                    {
                      exercise.name
                    }
                  </Text>

                  <Text
                    style={
                      styles.exerciseGroup
                    }
                  >
                    {
                      exercise.group
                    }
                  </Text>
                </View>

                <TouchableOpacity
                  style={
                    styles.removeExerciseButton
                  }
                  onPress={() =>
                    removeExercise(
                      exercise.exerciseId
                    )
                  }
                >
                  <Text
                    style={
                      styles.removeExerciseText
                    }
                  >
                    Remove
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Table Header */}
              <View
                style={
                  styles.tableHeader
                }
              >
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

              {/* Sets */}
              {exercise.sets.map(
                (
                  set,
                  index
                ) => {
                  const previous =
                    exercise.previousSets.find(
                      (
                        previousSet
                      ) =>
                        previousSet.set_number ===
                        index +
                          1
                    );

                  return (
                    <View
                      key={
                        set.id
                      }
                      style={[
                        styles.row,

                        set.done &&
                          styles.rowDone,
                      ]}
                    >
                      <Text
                        style={[
                          styles.setNumber,
                          styles.colSet,
                        ]}
                      >
                        {index +
                          1}
                      </Text>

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
                          {previous
                            ? `${previous.weight} × ${previous.reps}`
                            : '--'}
                        </Text>
                      </View>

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
                              exercise.exerciseId,
                              set.id,
                              {
                                weight:
                                  text,
                              }
                            )
                          }
                          placeholder="0"
                          placeholderTextColor="#6b7280"
                          keyboardType="decimal-pad"
                        />
                      </View>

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
                              exercise.exerciseId,
                              set.id,
                              {
                                reps:
                                  text,
                              }
                            )
                          }
                          placeholder="0"
                          placeholderTextColor="#6b7280"
                          keyboardType="number-pad"
                        />
                      </View>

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
                              exercise.exerciseId,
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

                      <View
                        style={
                          styles.colDelete
                        }
                      >
                        <TouchableOpacity
                          onPress={() =>
                            removeSet(
                              exercise.exerciseId,
                              set.id
                            )
                          }
                        >
                          <Text
                            style={
                              styles.deleteText
                            }
                          >
                            ×
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                }
              )}

              <TouchableOpacity
                style={
                  styles.addSetButton
                }
                onPress={() =>
                  addSet(
                    exercise.exerciseId
                  )
                }
              >
                <Text
                  style={
                    styles.addSetButtonText
                  }
                >
                  + Add Set
                </Text>
              </TouchableOpacity>
            </View>
          )
        )}

        {/* Add another exercise */}
        <TouchableOpacity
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

      {/* Add Exercise Modal */}
      <Modal
        visible={
          addExerciseVisible
        }
        transparent
        animationType="slide"
        onRequestClose={() =>
          setAddExerciseVisible(
            false
          )
        }
      >
        <View
          style={
            styles.modalOverlay
          }
        >
          <View
            style={
              styles.modalCard
            }
          >
            <View
              style={
                styles.modalHeader
              }
            >
              <Text
                style={
                  styles.modalTitle
                }
              >
                Add Exercise
              </Text>

              <TouchableOpacity
                onPress={() =>
                  setAddExerciseVisible(
                    false
                  )
                }
              >
                <Text
                  style={
                    styles.modalClose
                  }
                >
                  ×
                </Text>
              </TouchableOpacity>
            </View>

            <TextInput
              style={
                styles.searchInput
              }
              value={
                exerciseSearch
              }
              onChangeText={
                setExerciseSearch
              }
              placeholder="Search exercise or muscle group..."
              placeholderTextColor="#6b7280"
            />

            <ScrollView>
              {filteredExerciseLibrary.map(
                (item) => {
                  const alreadyAdded =
                    sessionExercises.some(
                      (
                        exercise
                      ) =>
                        exercise.exerciseId ===
                        item.exercise_id
                    );

                  return (
                    <TouchableOpacity
                      key={
                        item.exercise_id
                      }
                      style={[
                        styles.libraryExercise,

                        alreadyAdded &&
                          styles.libraryExerciseAdded,
                      ]}
                      disabled={
                        alreadyAdded
                      }
                      onPress={() =>
                        addExerciseToWorkout(
                          item
                        )
                      }
                    >
                      <View>
                        <Text
                          style={
                            styles.libraryExerciseName
                          }
                        >
                          {
                            item.exercise_name
                          }
                        </Text>

                        <Text
                          style={
                            styles.libraryExerciseGroup
                          }
                        >
                          {
                            item.muscle_group
                          }
                        </Text>
                      </View>

                      <Text
                        style={
                          styles.libraryAddText
                        }
                      >
                        {alreadyAdded
                          ? 'Added'
                          : '+'}
                      </Text>
                    </TouchableOpacity>
                  );
                }
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles =
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor:
        '#282828',
    },

    header: {
      paddingHorizontal: 18,
      paddingTop: 16,
      paddingBottom: 12,
      borderBottomWidth: 1,
      borderBottomColor:
        '#374151',
    },

    back: {
      color: '#BCF16E',
      fontSize: 16,
      fontWeight: '700',
      marginBottom: 12,
    },

    timerArea: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },

    timer: {
      color: '#BCF16E',
      fontSize: 24,
      fontWeight: '900',
      marginRight: 'auto',
    },

    pauseButton: {
      backgroundColor:
        '#374151',
      paddingVertical: 10,
      paddingHorizontal: 16,
      borderRadius: 10,
    },

    pauseButtonText: {
      color: '#FFFFFF',
      fontWeight: '700',
    },

    finishButton: {
      backgroundColor:
        '#34A853',
      paddingVertical: 10,
      paddingHorizontal: 16,
      borderRadius: 10,
    },

    finishButtonText: {
      color: '#FFFFFF',
      fontWeight: '800',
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

    exerciseCard: {
      backgroundColor:
        '#1E293B',
      borderRadius: 14,
      padding: 16,
      marginBottom: 18,
    },

    exerciseHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 18,
    },

    exerciseGif: {
      width: 60,
      height: 60,
      borderRadius: 10,
      marginRight: 12,
    },

    exerciseTitleArea: {
      flex: 1,
    },

    exerciseTitle: {
      color: '#FFFFFF',
      fontSize: 21,
      fontWeight: '900',
    },

    exerciseGroup: {
      color: '#BCF16E',
      fontSize: 13,
      marginTop: 3,
    },

    removeExerciseButton: {
      backgroundColor:
        '#374151',
      borderRadius: 8,
      paddingVertical: 8,
      paddingHorizontal: 10,
    },

    removeExerciseText: {
      color: '#F87171',
      fontWeight: '700',
      fontSize: 12,
    },

    tableHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 8,
    },

    headerText: {
      color: '#9CA3AF',
      fontSize: 12,
      fontWeight: '700',
      textAlign: 'center',
    },

    row: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor:
        '#BCF16E',
      paddingVertical: 8,
      borderRadius: 9,
      marginBottom: 8,
    },

    rowDone: {
      backgroundColor:
        '#8FD14F',
    },

    colSet: {
      width: 42,
      textAlign: 'center',
    },

    colPrevious: {
      width: 90,
      alignItems: 'center',
      justifyContent: 'center',
    },

    colInput: {
      flex: 1,
      paddingHorizontal: 4,
    },

    colCheck: {
      width: 44,
      alignItems: 'center',
    },

    colDelete: {
      width: 32,
      alignItems: 'center',
    },

    setNumber: {
      color: '#1E293B',
      fontWeight: '800',
    },

    previousText: {
      color: '#1E293B',
      fontSize: 12,
      fontWeight: '700',
    },

    input: {
      backgroundColor:
        '#FFFFFF',
      color: '#1E293B',
      borderRadius: 7,
      paddingVertical: 8,
      paddingHorizontal: 4,
      textAlign: 'center',
      fontWeight: '700',
    },

    checkBox: {
      width: 30,
      height: 30,
      borderRadius: 7,
      backgroundColor:
        '#FFFFFF',
      justifyContent:
        'center',
      alignItems: 'center',
    },

    checkBoxDone: {
      backgroundColor:
        '#34A853',
    },

    checkMark: {
      color: '#FFFFFF',
      fontSize: 18,
      fontWeight: '900',
    },

    deleteText: {
      color: '#B91C1C',
      fontSize: 22,
      fontWeight: '900',
    },

    addSetButton: {
      backgroundColor:
        '#374151',
      paddingVertical: 11,
      borderRadius: 9,
      alignItems: 'center',
      marginTop: 4,
    },

    addSetButtonText: {
      color: '#BCF16E',
      fontWeight: '800',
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
      color: '#1E293B',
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

    modalOverlay: {
      flex: 1,
      backgroundColor:
        'rgba(0,0,0,0.7)',
      justifyContent:
        'flex-end',
    },

    modalCard: {
      backgroundColor:
        '#282828',
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      padding: 20,
      height: '80%',
    },

    modalHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 15,
    },

    modalTitle: {
      color: '#FFFFFF',
      fontSize: 24,
      fontWeight: '900',
      flex: 1,
    },

    modalClose: {
      color: '#FFFFFF',
      fontSize: 32,
      fontWeight: '500',
    },

    searchInput: {
      backgroundColor:
        '#1E293B',
      color: '#FFFFFF',
      borderRadius: 10,
      padding: 13,
      marginBottom: 15,
    },

    libraryExercise: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent:
        'space-between',
      backgroundColor:
        '#1E293B',
      borderRadius: 10,
      padding: 14,
      marginBottom: 8,
    },

    libraryExerciseAdded: {
      opacity: 0.45,
    },

    libraryExerciseName: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '800',
    },

    libraryExerciseGroup: {
      color: '#BCF16E',
      fontSize: 12,
      marginTop: 3,
    },

    libraryAddText: {
      color: '#BCF16E',
      fontSize: 22,
      fontWeight: '900',
    },
  });