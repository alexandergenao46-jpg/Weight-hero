import { useWindowDimensions, TextInput, Pressable } from 'react-native';
import { useAppStyles } from '@/hooks/use-app-styles';
import ExerciseProgressCard from '@/components/stats/ExerciseProgressCard';

import {
  getExerciseProgress,
  type ExerciseProgress,
} from '@/services/progressionService';

import { supabase } from '@/services/supabase';

import {
  router,
  useFocusEffect,
} from 'expo-router';

import {
  useCallback,
  useState,
} from 'react';

import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from 'react-native';

// ============================================
// TYPES
// ============================================

type ExercisePerformance = {
  bestWeight: number;
  bestReps: number;

  maxVolume: number;

  estimatedOneRepMax: number;

  oneRepMaxWeight: number;
  oneRepMaxReps: number;
};

type ExerciseDisplay =
  ExerciseProgress & {
    exerciseName: string;

    muscleGroup: string;

    bestWeight: number;
    bestReps: number;

    maxVolume: number;

    estimatedOneRepMax: number;

    oneRepMaxWeight: number;
    oneRepMaxReps: number;
  };

// ============================================
// COMPONENT
// ============================================

export default function ExerciseProgressSection() {
  const styles = useAppStyles(baseStyles);
  const {width} = useWindowDimensions();
  const [gridWidth, setGridWidth] = useState(0);
  // Measure the actual grid, not the screen (safe areas and padding vary).
  const availableWidth = Math.min(gridWidth || width * 0.94, width * 0.94, 720);
  const cardWidth = Math.max(1, Math.floor(availableWidth * 0.485));
  const [visibleLimit, setVisibleLimit] = useState(12);
  const [search,setSearch] = useState('');
  const [group,setGroup] = useState('All');
  const [sort,setSort] = useState<'level'|'name'|'lowest'>('level');
  const [
    exercises,
    setExercises,
  ] =
    useState<
      ExerciseDisplay[]
    >([]);

  const [
    loading,
    setLoading,
  ] =
    useState(true);

  const [
    errorMessage,
    setErrorMessage,
  ] =
    useState('');

  // ==========================================
  // LOAD PROGRESSION
  // ==========================================

  const loadProgress =
    useCallback(
      async () => {
        try {
          setLoading(true);

          setErrorMessage('');

          // ==================================
          // CURRENT USER
          // ==================================

          const {
            data: {
              user,
            },

            error:
              userError,
          } =
            await supabase.auth.getUser();

          if (
            userError
          ) {
            throw userError;
          }

          if (!user) {
            throw new Error(
              'No user is currently logged in.'
            );
          }

          // ==================================
          // XP / LEVEL PROGRESSION
          // ==================================

          const progress =
            await getExerciseProgress();

          if (
            progress.length ===
            0
          ) {
            setExercises([]);

            return;
          }

          const exerciseIds =
            progress.map(
              (item) =>
                item.exerciseId
            );

          // ==================================
          // EXERCISE INFORMATION
          // ==================================

          const {
            data:
              exerciseRows,

            error:
              exerciseError,
          } =
            await supabase
              .from(
                'exercises'
              )
              .select(`
                exercise_id,
                exercise_name,
                muscle_group
              `)
              .in(
                'exercise_id',
                exerciseIds
              );

          if (
            exerciseError
          ) {
            throw exerciseError;
          }

          const nameMap =
            new Map<
              number,
              {
                name:
                  string;

                group:
                  string;
              }
            >();

          (
            exerciseRows ??
            []
          ).forEach(
            (
              exercise
            ) => {
              nameMap.set(
                Number(
                  exercise.exercise_id
                ),

                {
                  name:
                    exercise.exercise_name,

                  group:
                    exercise.muscle_group,
                }
              );
            }
          );

          // ==================================
          // WORKOUT HISTORY
          // ==================================

          const {
            data:
              workoutExerciseRows,

            error:
              historyError,
          } =
            await supabase
              .from(
                'workout_exercises'
              )
              .select(`
                exercise_id,

                workouts!inner (
                  user_id
                ),

                workout_sets (
                  set_number,
                  weight,
                  reps,
                  completed
                )
              `)
              .eq(
                'workouts.user_id',
                user.id
              )
              .in(
                'exercise_id',
                exerciseIds
              );

          if (
            historyError
          ) {
            throw historyError;
          }

          // ==================================
          // BUILD PERFORMANCE DATA
          // ==================================

          const performanceMap =
            new Map<
              number,
              ExercisePerformance
            >();

          (
            workoutExerciseRows ??
            []
          ).forEach(
            (
              row: any
            ) => {
              const exerciseId =
                Number(
                  row.exercise_id
                );

              const current =
                performanceMap.get(
                  exerciseId
                ) ?? {
                  bestWeight:
                    0,

                  bestReps:
                    0,

                  maxVolume:
                    0,

                  estimatedOneRepMax:
                    0,

                  oneRepMaxWeight:
                    0,

                  oneRepMaxReps:
                    0,
                };

              let workoutVolume =
                0;

              const sets =
                row.workout_sets ??
                [];

              sets.forEach(
                (
                  set: any
                ) => {
                  if (
                    !set.completed
                  ) {
                    return;
                  }

                  const weight =
                    Number(
                      set.weight
                    ) || 0;

                  const reps =
                    Number(
                      set.reps
                    ) || 0;

                  // ==========================
                  // VOLUME
                  // ==========================

                  workoutVolume +=
                    weight *
                    reps;

                  // ==========================
                  // HEAVIEST SET
                  // ==========================

                  if (
                    weight >
                      current.bestWeight ||
                    (
                      weight ===
                        current.bestWeight &&
                      reps >
                        current.bestReps
                    )
                  ) {
                    current.bestWeight =
                      weight;

                    current.bestReps =
                      reps;
                  }

                  // ==========================
                  // ESTIMATED 1RM
                  // ==========================

                  if (
                    weight >
                      0 &&
                    reps >=
                      1 &&
                    reps <=
                      12
                  ) {
                    const estimated =
                      reps ===
                      1
                        ? weight

                        : weight *
                          (
                            1 +
                            reps /
                              30
                          );

                    if (
                      estimated >
                      current.estimatedOneRepMax
                    ) {
                      current.estimatedOneRepMax =
                        estimated;

                      current.oneRepMaxWeight =
                        weight;

                      current.oneRepMaxReps =
                        reps;
                    }
                  }
                }
              );

              // ==============================
              // MAX SINGLE-WORKOUT VOLUME
              // ==============================

              current.maxVolume =
                Math.max(
                  current.maxVolume,

                  workoutVolume
                );

              performanceMap.set(
                exerciseId,

                current
              );
            }
          );

          // ==================================
          // COMBINE EVERYTHING
          // ==================================

          const combined =
            progress
              .map(
                (
                  item
                ): ExerciseDisplay => {
                  const info =
                    nameMap.get(
                      item.exerciseId
                    );

                  const performance =
                    performanceMap.get(
                      item.exerciseId
                    );

                  return {
                    ...item,

                    exerciseName:
                      info?.name ??
                      'Exercise',

                    muscleGroup:
                      info?.group ??
                      '',

                    bestWeight:
                      performance?.bestWeight ??
                      item.weightMax ??
                      0,

                    bestReps:
                      performance?.bestReps ??
                      item.repMax ??
                      0,

                    maxVolume:
                      performance?.maxVolume ??
                      0,

                    estimatedOneRepMax:
                      Math.round(
                        performance?.estimatedOneRepMax ??
                          0
                      ),

                    oneRepMaxWeight:
                      performance?.oneRepMaxWeight ??
                      0,

                    oneRepMaxReps:
                      performance?.oneRepMaxReps ??
                      0,
                  };
                }
              )

              .sort(
                (
                  a,
                  b
                ) =>
                  b.level -
                    a.level ||

                  b.xp -
                    a.xp ||

                  a.exerciseName.localeCompare(
                    b.exerciseName
                  )
              );

          setExercises(
            combined
          );
        } catch (
          error
        ) {
          console.error(
            'Could not load exercise progress:',
            error
          );

          setErrorMessage(
            'Could not load exercise progression.'
          );
        } finally {
          setLoading(false);
        }
      },
      []
    );

  // ==========================================
  // REFRESH WHEN STATS OPENS
  // ==========================================

  useFocusEffect(
    useCallback(() => {
      void loadProgress();
    }, [
      loadProgress,
    ])
  );

  // ==========================================
  // UI
  // ==========================================

  const visibleExercises = exercises.filter(e => (group === 'All' || e.muscleGroup === group) && e.exerciseName.toLowerCase().includes(search.trim().toLowerCase())).sort((a,b)=>sort==='name'?a.exerciseName.localeCompare(b.exerciseName):sort==='lowest'?a.level-b.level||a.xp-b.xp:b.level-a.level||b.xp-a.xp);
  return (
    <View
      style={
        styles.section
      }
    >
      <Text
        style={
          styles.title
        }
      >
        Exercise Collection
      </Text>

      <Text
        style={
          styles.subtitle
        }
      >
        Train exercises, earn XP, level them up, and build your collection.
      </Text>
      {!loading && !errorMessage && exercises.length > 0 && <View style={{gap:8,marginBottom:12}}>
        <TextInput value={search} onChangeText={v=>{setSearch(v);setVisibleLimit(12);}} placeholder="Search exercises" placeholderTextColor="#8B949E" style={{minHeight:48,borderWidth:1,borderColor:'#718096',borderRadius:8,padding:10,color:styles.title.color}}/>
        <View style={{flexDirection:'row',flexWrap:'wrap',gap:6}}>{['All',...new Set(exercises.map(e=>e.muscleGroup))].map(g=><Pressable accessibilityRole="button" accessibilityState={{selected:group===g}} key={g} onPress={()=>{setGroup(g);setVisibleLimit(12);}} style={{minHeight:40,justifyContent:'center',paddingHorizontal:9,borderWidth:1,borderRadius:8,borderColor:group===g?'#83B747':'#718096'}}><Text style={{color:styles.title.color,fontSize:width<380?12:13}}>{g}</Text></Pressable>)}</View>
        <Pressable accessibilityRole="button" onPress={()=>setSort(v=>v==='level'?'lowest':v==='lowest'?'name':'level')} style={{minHeight:48,justifyContent:'center'}}><Text style={{color:styles.title.color}}>Sort: {sort==='level'?'Highest level':sort==='lowest'?'Lowest level':'Name'} (tap to change)</Text></Pressable>
        {!exercises.some(e => (group === 'All' || e.muscleGroup === group) && e.exerciseName.toLowerCase().includes(search.trim().toLowerCase())) && <Text style={{color:styles.title.color}}>No matching exercises.</Text>}
      </View>}

      {/* ====================================
          LOADING
          ==================================== */}

      {loading ? (
        <View
          style={
            styles.loading
          }
        >
          <ActivityIndicator
            color="#BCF16E"
          />

          <Text
            style={
              styles.loadingText
            }
          >
            Loading collection...
          </Text>
        </View>
      ) : null}

      {/* ====================================
          ERROR
          ==================================== */}

      {errorMessage ? (
        <Text
          style={
            styles.errorText
          }
        >
          {
            errorMessage
          }
        </Text>
      ) : null}

      {/* ====================================
          EMPTY
          ==================================== */}

      {!loading &&
      !errorMessage &&
      exercises.length ===
        0 ? (
        <View
          style={
            styles.emptyCard
          }
        >
          <Text
            style={
              styles.emptyTitle
            }
          >
            Your collection is empty
          </Text>

          <Text
            style={
              styles.emptyText
            }
          >
            Complete exercises during a workout to unlock their progression cards.
          </Text>
        </View>
      ) : null}

      {/* ====================================
          TWO-COLUMN CARD GRID
          ==================================== */}

      {!loading &&
      !errorMessage ? (
        <View
          style={styles.cardGrid}
          onLayout={({ nativeEvent }) => setGridWidth(nativeEvent.layout.width)}
        >
          {visibleExercises.slice(0,visibleLimit).map(
            (
              exercise
            ) => (
              <View
                key={
                  exercise.exerciseId
                }
                style={[styles.cardSlot, { width: cardWidth }]}
              >
                <ExerciseProgressCard
                  cardWidth={cardWidth}
                  exerciseId={
                    exercise.exerciseId
                  }

                  exerciseName={
                    exercise.exerciseName
                  }

                  muscleGroup={
                    exercise.muscleGroup
                  }

                  level={
                    exercise.level
                  }

                  xp={
                    exercise.xp
                  }

                  bestWeight={
                    exercise.bestWeight
                  }

                  bestReps={
                    exercise.bestReps
                  }

                  maxVolume={
                    exercise.maxVolume
                  }

                  estimatedOneRepMax={
                    exercise.estimatedOneRepMax
                  }

                  oneRepMaxWeight={
                    exercise.oneRepMaxWeight
                  }

                  oneRepMaxReps={
                    exercise.oneRepMaxReps
                  }

                  totalSets={
                    exercise.totalSets
                  }

                  totalReps={
                    exercise.totalReps
                  }

                  totalVolume={
                    exercise.totalVolume
                  }

                  weightPr={
                    exercise.weightMax
                  }

                  repPr={
                    exercise.repMax
                  }

                  // =================================
                  // VIEW STATS
                  // Opens page at the top.
                  // =================================

                  onViewStats={(
                    exerciseId
                  ) => {
                    router.push({
                      pathname:
                        '/exercise/[id]',

                      params: {
                        id: String(
                          exerciseId
                        ),
                      },
                    });
                  }}

                  // =================================
                  // ABOUT
                  // Opens same page and tells it
                  // to scroll to About.
                  // =================================

                  onAbout={(
                    exerciseId
                  ) => {
                    router.push({
                      pathname:
                        '/exercise/[id]',

                      params: {
                        id: String(
                          exerciseId
                        ),

                        section:
                          'about',
                      },
                    });
                  }}
                />
              </View>
            )
          )}
        </View>
      ) : null}
      {!loading && !errorMessage && visibleExercises.length > visibleLimit && (
        <Pressable accessibilityRole="button" onPress={()=>setVisibleLimit(v=>v+12)} style={{minHeight:48,marginTop:12,justifyContent:'center',alignItems:'center',borderWidth:1,borderColor:'#83B747',borderRadius:8}}>
          <Text style={{color:styles.title.color}}>Show more ({Math.min(visibleLimit,visibleExercises.length)} / {visibleExercises.length})</Text>
        </Pressable>
      )}
    </View>
  );
}

// ============================================
// STYLES
// ============================================

const baseStyles =
  StyleSheet.create({
    section: {
      width:
        '100%',

      marginBottom:
        32,
    },

    title: {
      color:
        '#FFFFFF',

      fontSize:
        26,

      fontWeight:
        '900',
    },

    subtitle: {
      color:
        '#9CA3AF',

      fontSize:
        13,

      marginTop:
        4,

      marginBottom:
        18,
    },

    // ========================================
    // CARD GRID
    // ========================================

    cardGrid: {
      width:
        '100%',

      maxWidth:
        720,

      alignSelf:
        'center',

      flexDirection:
        'row',

      flexWrap:
        'wrap',

      justifyContent:
        'space-between',

      rowGap:
        18,
    },

    cardSlot: {
      minWidth: 0,
      flexShrink: 0,
    },

    // ========================================
    // LOADING
    // ========================================

    loading: {
      backgroundColor:
        '#1E293B',

      borderRadius:
        12,

      padding:
        20,

      alignItems:
        'center',
    },

    loadingText: {
      color:
        '#D1D5DB',

      marginTop:
        8,
    },

    // ========================================
    // ERROR
    // ========================================

    errorText: {
      color:
        '#F87171',

      textAlign:
        'center',

      marginVertical:
        15,
    },

    // ========================================
    // EMPTY
    // ========================================

    emptyCard: {
      backgroundColor:
        '#1E293B',

      borderRadius:
        14,

      padding:
        25,

      alignItems:
        'center',
    },

    emptyTitle: {
      color:
        '#BCF16E',

      fontSize:
        18,

      fontWeight:
        '900',
    },

    emptyText: {
      color:
        '#9CA3AF',

      fontSize:
        12,

      lineHeight:
        18,

      textAlign:
        'center',

      marginTop:
        6,

      maxWidth:
        360,
    },
  });