import XpProgressBar from '@/components/progression/XpProgressBar';
import { displayWeight, usePreferences } from '@/contexts/PreferencesContext';
import { useAppStyles } from '@/hooks/use-app-styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  getExerciseDetails,
  type ExerciseDetails,
  type ExerciseHistoryEntry,
} from '@/services/exerciseDetailsService';

import {
  getLevelProgress,
} from '@/utils/xpSystem';

import {
  getExerciseRankFromLevel,
} from '@/utils/rankSystem';

import {
  router,
  useFocusEffect,
  useLocalSearchParams,
} from 'expo-router';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
} from 'react';

import PressableButton from '@/components/ui/PressableButton';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

// ============================================
// HELPERS
// ============================================

function formatNumber(
  value: number
) {
  if (value >= 1000000) {
    return `${(
      value / 1000000
    ).toFixed(1)}M`;
  }

  if (value >= 1000) {
    return `${(
      value / 1000
    ).toFixed(1)}K`;
  }

  return Math.round(
    value
  ).toLocaleString();
}

function formatDate(
  value: string
) {
  if (!value) {
    return '--';
  }

  const date =
    new Date(value);

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return value;
  }

  return date.toLocaleDateString(
    undefined,
    {
      month: 'short',
      day: 'numeric',
    }
  );
}

// ============================================
// SIMPLE BAR GRAPH
// ============================================

type ChartPoint = {
  label: string;
  value: number;
};

type BarChartProps = {
  title: string;
  subtitle: string;
  points: ChartPoint[];
  suffix?: string;
};

function BarChart({
  title,
  subtitle,
  points,
  suffix = '',
}: BarChartProps) {
  const styles = useAppStyles(baseStyles);
  const visiblePoints =
    points.slice(-8);

  const maxValue =
    Math.max(
      1,

      ...visiblePoints.map(
        (point) =>
          point.value
      )
    );

  return (
    <View
      style={
        styles.chartCard
      }
    >
      <Text
        style={
          styles.chartTitle
        }
      >
        {title}
      </Text>

      <Text
        style={
          styles.chartSubtitle
        }
      >
        {subtitle}
      </Text>

      {visiblePoints.length ===
      0 ? (
        <Text
          style={
            styles.noChartData
          }
        >
          Not enough data yet.
        </Text>
      ) : (
        <View
          style={
            styles.chart
          }
        >
          {visiblePoints.map(
            (
              point,
              index
            ) => {
              const ratio =
                point.value /
                maxValue;

              const height =
                Math.max(
                  4,
                  ratio * 105
                );

              return (
                <View
                  key={`${point.label}-${index}`}
                  style={
                    styles.chartColumn
                  }
                >
                  <Text
                    style={
                      styles.chartValue
                    }
                    numberOfLines={
                      1
                    }
                  >
                    {Math.round(
                      point.value
                    )}
                    {suffix}
                  </Text>

                  <View
                    style={
                      styles.barArea
                    }
                  >
                    <View
                      style={[
                        styles.bar,

                        {
                          height,
                        },
                      ]}
                    />
                  </View>

                  <Text
                    style={
                      styles.chartLabel
                    }
                    numberOfLines={
                      1
                    }
                  >
                    {
                      point.label
                    }
                  </Text>
                </View>
              );
            }
          )}
        </View>
      )}
    </View>
  );
}

// ============================================
// DETAILS SCREEN
// ============================================

export default function ExerciseDetailsScreen() {
  const styles = useAppStyles(baseStyles);
  const insets = useSafeAreaInsets();
  const { unit } = usePreferences();
  const {
    id,
    section,
  } =
    useLocalSearchParams<{
      id: string;
      section?: string;
    }>();

  const exerciseId =
    Number(id);

  // ==========================================
  // PAGE DATA
  // ==========================================

  const [
    details,
    setDetails,
  ] =
    useState<
      ExerciseDetails | null
    >(null);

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
  // SCROLL VIEW
  // ==========================================

  const scrollViewRef =
    useRef<
      ComponentRef<
        typeof ScrollView
      > | null
    >(null);

  const [
    aboutY,
    setAboutY,
  ] =
    useState<
      number | null
    >(null);

  // ==========================================
  // LOAD DATA
  // ==========================================

  const loadDetails =
    useCallback(
      async () => {
        if (
          !exerciseId ||
          Number.isNaN(
            exerciseId
          )
        ) {
          setErrorMessage(
            'Invalid exercise.'
          );

          setLoading(
            false
          );

          return;
        }

        try {
          setLoading(
            true
          );

          setErrorMessage(
            ''
          );

          const data =
            await getExerciseDetails(
              exerciseId
            );

          setDetails(
            data
          );
        } catch (
          error
        ) {
          console.error(
            'Exercise details error:',
            error
          );

          setErrorMessage(
            'Could not load exercise details.'
          );
        } finally {
          setLoading(
            false
          );
        }
      },
      [
        exerciseId,
      ]
    );

  useFocusEffect(
    useCallback(() => {
      void loadDetails();
    }, [
      loadDetails,
    ])
  );

  // ==========================================
  // ABOUT AUTO-SCROLL
  // ==========================================

  useEffect(() => {
    if (
      section !==
        'about' ||
      !details ||
      aboutY ===
        null
    ) {
      return;
    }

    requestAnimationFrame(
      () => {
        scrollViewRef.current?.scrollTo({
          y: Math.max(
            0,
            aboutY - 20
          ),

          animated: true,
        });
      }
    );
  }, [
    section,
    details,
    aboutY,
  ]);

  // ==========================================
  // DERIVED STATS
  // ==========================================

  const bestOneRepMax =
    useMemo(() => {
      if (!details) {
        return {
          value: 0,
          weight: 0,
          reps: 0,
        };
      }

      let bestValue =
        0;

      let sourceWeight =
        0;

      let sourceReps =
        0;

      details.history.forEach(
        (
          workout
        ) => {
          workout.sets.forEach(
            (
              set
            ) => {
              if (
                set.estimatedOneRepMax !==
                  null &&
                set.estimatedOneRepMax >
                  bestValue
              ) {
                bestValue =
                  set.estimatedOneRepMax;

                sourceWeight =
                  set.weight;

                sourceReps =
                  set.reps;
              }
            }
          );
        }
      );

      return {
        value:
          bestValue,

        weight:
          sourceWeight,

        reps:
          sourceReps,
      };
    }, [
      details,
    ]);

  const maxWorkoutVolume =
    useMemo(() => {
      if (!details) {
        return 0;
      }

      return Math.max(
        0,

        ...details.history.map(
          (
            workout
          ) =>
            workout.volume
        )
      );
    }, [
      details,
    ]);

  const volumeChart =
    useMemo(
      () =>
        details?.history.map(
          (
            workout
          ) => ({
            label:
              formatDate(
                workout.date
              ),

            value:
              workout.volume,
          })
        ) ?? [],
      [
        details,
      ]
    );

  const strengthChart =
    useMemo(
      () =>
        details?.history
          .filter(
            (
              workout
            ) =>
              workout.estimatedOneRepMax !==
              null
          )
          .map(
            (
              workout
            ) => ({
              label:
                formatDate(
                  workout.date
                ),

              value:
                workout.estimatedOneRepMax ??
                0,
            })
          ) ?? [],
      [
        details,
      ]
    );

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <View
        style={
          styles.center
        }
      >
        <ActivityIndicator
          size="large"
          color="#BCF16E"
        />

        <Text
          style={
            styles.loadingText
          }
        >
          Loading exercise...
        </Text>
      </View>
    );
  }

  // ==========================================
  // ERROR
  // ==========================================

  if (
    errorMessage ||
    !details
  ) {
    return (
      <View
        style={
          styles.center
        }
      >
        <Text
          style={
            styles.errorText
          }
        >
          {errorMessage ||
            'Exercise not found.'}
        </Text>

        <PressableButton
          style={
            styles.backButton
          }
          onPress={() =>
            router.replace(
              '/(tabs)/HistoryScreen'
            )
          }
        >
          <Text
            style={
              styles.backButtonText
            }
          >
            Back to Stats
          </Text>
        </PressableButton>
      </View>
    );
  }

  // ==========================================
  // LEVEL / RANK
  // ==========================================

  const rank =
    getExerciseRankFromLevel(
      details.level
    );

  const levelProgress =
    getLevelProgress(
      details.xp
    );

  const xpRemaining =
    Math.max(
      0,

      levelProgress.xpNeededForLevel -
        levelProgress.xpIntoLevel
    );

  const historyNewestFirst =
    [
      ...details.history,
    ].reverse();

  // ==========================================
  // UI
  // ==========================================

  return (
    <ScrollView
      ref={scrollViewRef}
      style={[
        styles.container,
        { paddingTop: insets.top },
      ]}
      contentContainerStyle={styles.content}
>
      {/* ====================================
          BACK
          ==================================== */}

      <PressableButton
        onPress={() =>
          router.replace(
            '/(tabs)/HistoryScreen'
          )
        }
        style={
          styles.topBack
        }
      >
        <Text
          style={
            styles.topBackText
          }
        >
          ← Stats
        </Text>
      </PressableButton>

      {/* ====================================
          HERO
          ==================================== */}

      <View
        style={
          styles.hero
        }
      >
        <View
          style={
            styles.heroTop
          }
        >
          <View
            style={
              styles.heroText
            }
          >
            <Text
              style={
                styles.exerciseName
              }
            >
              {
                details.exerciseName
              }
            </Text>

            <Text
              style={
                styles.muscleGroup
              }
            >
              {
                details.muscleGroup
              }
            </Text>
          </View>

          <View
            style={
              styles.levelBadge
            }
          >
            <Text
              style={
                styles.levelBadgeLabel
              }
            >
              LVL
            </Text>

            <Text
              style={
                styles.levelBadgeNumber
              }
            >
              {
                details.level
              }
            </Text>
          </View>
        </View>

        <Text
          style={
            styles.rankText
          }
        >
          {rank.name}{' '}
          Exercise
        </Text>

        <View
          style={
            styles.xpArea
          }
        >
          <XpProgressBar
            totalXp={
              details.xp
            }
            width={
              280
            }
          />
        </View>

        <Text
          style={
            styles.nextLevelText
          }
        >
          {xpRemaining}{' '}
          XP to Level{' '}
          {details.level +
            1}
        </Text>
      </View>

      {/* ====================================
          STRENGTH OVERVIEW
          ==================================== */}

      <Text
        style={
          styles.sectionTitle
        }
      >
        Strength Overview
      </Text>

      <View
        style={
          styles.statGrid
        }
      >
        <View
          style={
            styles.bigStat
          }
        >
          <Text
            style={
              styles.bigStatLabel
            }
          >
            PROJECTED 1RM
          </Text>

          <Text
            style={
              styles.bigStatValue
            }
          >
            {bestOneRepMax.value >
            0
              ? `${displayWeight(bestOneRepMax.value, unit)} ${unit}`
              : '--'}
          </Text>

          <Text
            style={
              styles.bigStatSub
            }
          >
            {bestOneRepMax.value >
            0
              ? `From ${displayWeight(bestOneRepMax.weight, unit)} ${unit} × ${bestOneRepMax.reps}`
              : 'Requires a 1–12 rep set'}
          </Text>
        </View>

        <View
          style={
            styles.bigStat
          }
        >
          <Text
            style={
              styles.bigStatLabel
            }
          >
            HEAVIEST WEIGHT
          </Text>

          <Text
            style={
              styles.bigStatValue
            }
          >
            {details.weightMax >
            0
              ? `${displayWeight(details.weightMax, unit)} ${unit}`
              : '--'}
          </Text>
        </View>

        <View
          style={
            styles.bigStat
          }
        >
          <Text
            style={
              styles.bigStatLabel
            }
          >
            REP PR
          </Text>

          <Text
            style={
              styles.bigStatValue
            }
          >
            {details.repMax ||
              '--'}
          </Text>
        </View>

        <View
          style={
            styles.bigStat
          }
        >
          <Text
            style={
              styles.bigStatLabel
            }
          >
            MAX WORKOUT VOLUME
          </Text>

          <Text
            style={
              styles.bigStatValue
            }
          >
            {
              formatNumber(displayWeight(maxWorkoutVolume, unit))
            }{' '}
            {unit}
          </Text>
        </View>
      </View>

      {/* ====================================
          LIFETIME STATS
          ==================================== */}

      <Text
        style={
          styles.sectionTitle
        }
      >
        Lifetime Stats
      </Text>

      <View
        style={
          styles.lifetimeRow
        }
      >
        <View
          style={
            styles.smallStat
          }
        >
          <Text
            style={
              styles.smallStatValue
            }
          >
            {
              details.totalSets
            }
          </Text>

          <Text
            style={
              styles.smallStatLabel
            }
          >
            Sets
          </Text>
        </View>

        <View
          style={
            styles.smallStat
          }
        >
          <Text
            style={
              styles.smallStatValue
            }
          >
            {
              details.totalReps
            }
          </Text>

          <Text
            style={
              styles.smallStatLabel
            }
          >
            Reps
          </Text>
        </View>

        <View
          style={
            styles.smallStat
          }
        >
          <Text
            style={
              styles.smallStatValue
            }
          >
            {
              formatNumber(displayWeight(details.totalVolume, unit))
            }
          </Text>

          <Text
            style={
              styles.smallStatLabel
            }
          >
            Volume ({unit})
          </Text>
        </View>

        <View
          style={
            styles.smallStat
          }
        >
          <Text
            style={
              styles.smallStatValue
            }
          >
            {
              details.history.length
            }
          </Text>

          <Text
            style={
              styles.smallStatLabel
            }
          >
            Workouts
          </Text>
        </View>
      </View>

      {/* ====================================
          PROGRESS GRAPHS
          ==================================== */}

      <Text
        style={
          styles.sectionTitle
        }
      >
        Progress
      </Text>

      <BarChart
        title="Projected Strength"
        subtitle="Best estimated 1RM from each workout"
        points={strengthChart.map(p => ({ ...p, value: displayWeight(p.value, unit) }))}
        suffix={` ${unit}`}
      />

      <BarChart
        title="Workout Volume"
        subtitle="Total weight × reps for this exercise"
        points={volumeChart.map(p => ({ ...p, value: displayWeight(p.value, unit) }))}
        suffix={` ${unit}`}
      />

      {/* ====================================
          EXERCISE HISTORY
          ==================================== */}

      <Text
        style={
          styles.sectionTitle
        }
      >
        Exercise History
      </Text>

      {historyNewestFirst.length ===
      0 ? (
        <View
          style={
            styles.emptyCard
          }
        >
          <Text
            style={
              styles.emptyText
            }
          >
            No workout history yet.
          </Text>
        </View>
      ) : (
        historyNewestFirst.map(
          (
            workout
          ) => (
            <WorkoutEntry
              key={
                workout.workoutId
              }
              workout={
                workout
              }
            />
          )
        )
      )}

      {/* ====================================
          ABOUT
          ==================================== */}

      <View
        style={
          styles.aboutSection
        }
        onLayout={(
          event
        ) => {
          setAboutY(
            event.nativeEvent.layout.y
          );
        }}
      >
        <Text
          style={
            styles.sectionTitle
          }
        >
          About
        </Text>

        <View
          style={
            styles.aboutCard
          }
        >
          <Text
            style={
              styles.aboutTitle
            }
          >
            {
              details.exerciseName
            }
          </Text>

          <Text
            style={
              styles.aboutGroup
            }
          >
            Target:{' '}
            {
              details.muscleGroup
            }
          </Text>

          <Text
            style={
              styles.instructions
            }
          >
            {details.instructions ||
              'No exercise instructions have been added yet.'}
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

// ============================================
// WORKOUT HISTORY ENTRY
// ============================================

function WorkoutEntry({
  workout,
}: {
  workout:
    ExerciseHistoryEntry;
}) {
  const styles = useAppStyles(baseStyles);
  const { unit } = usePreferences();
  return (
    <View
      style={
        styles.historyCard
      }
    >
      <View
        style={
          styles.historyHeader
        }
      >
        <Text
          style={
            styles.historyDate
          }
        >
          {
            formatDate(
              workout.date
            )
          }
        </Text>

        <Text
          style={
            styles.historyVolume
          }
        >
          {
            formatNumber(displayWeight(workout.volume, unit))
          }{' '}
          {unit} volume
        </Text>
      </View>

      <View
        style={
          styles.historySummary
        }
      >
        <Text
          style={
            styles.historySummaryText
          }
        >
          Best set:{' '}
          {displayWeight(workout.bestWeight, unit)}{' '}
          {unit} ×{' '}
          {
            workout.bestReps
          }
        </Text>

        <Text
          style={
            styles.historySummaryText
          }
        >
          Projected 1RM:{' '}
          {workout.estimatedOneRepMax !==
          null
            ? `${displayWeight(workout.estimatedOneRepMax, unit)} ${unit}`
            : '--'}
        </Text>
      </View>

      {workout.sets.map(
        (
          set
        ) => (
          <View
            key={
              set.setNumber
            }
            style={
              styles.setRow
            }
          >
            <Text
              style={
                styles.setNumber
              }
            >
              Set{' '}
              {
                set.setNumber
              }
            </Text>

            <Text
              style={
                styles.setPerformance
              }
            >
              {displayWeight(set.weight, unit)}{' '}
              {unit} ×{' '}
              {
                set.reps
              }
            </Text>

            <Text
              style={
                styles.setEstimate
              }
            >
              {set.estimatedOneRepMax !==
              null
                ? `~${displayWeight(set.estimatedOneRepMax, unit)} ${unit} 1RM`
                : ''}
            </Text>
          </View>
        )
      )}
    </View>
  );
}

// ============================================
// STYLES
// ============================================

const baseStyles =
  StyleSheet.create({
    container: {
      flex: 1,

      backgroundColor:
        '#282828',
    },

    content: {
      width:
        '100%',

      maxWidth:
        900,

      alignSelf:
        'center',

      padding:
        22,

      paddingBottom:
        70,
    },

    center: {
      flex: 1,

      backgroundColor:
        '#282828',

      alignItems:
        'center',

      justifyContent:
        'center',

      padding:
        20,
    },

    loadingText: {
      color:
        '#FFFFFF',

      marginTop:
        10,
    },

    errorText: {
      color:
        '#F87171',

      fontSize:
        15,

      marginBottom:
        20,
    },

    backButton: {
      backgroundColor:
        '#BCF16E',

      borderRadius:
        10,

      paddingVertical:
        11,

      paddingHorizontal:
        20,
    },

    backButtonText: {
      color:
        '#1E293B',

      fontWeight:
        '900',
    },

    topBack: {
      alignSelf: 'flex-start',
      marginBottom: 12,
      minHeight: 44,
      justifyContent: 'center',
    },

    topBackText: {
      color:
        '#BCF16E',

      fontSize:
        15,

      fontWeight:
        '900',
    },

    // ========================================
    // HERO
    // ========================================

    hero: {
      backgroundColor:
        '#1E293B',

      borderRadius:
        18,

      padding:
        20,

      marginBottom:
        28,
    },

    heroTop: {
      flexDirection:
        'row',

      alignItems:
        'center',
    },

    heroText: {
      flex: 1,

      paddingRight:
        15,
    },

    exerciseName: {
      color:
        '#FFFFFF',

      fontSize:
        30,

      fontWeight:
        '900',
    },

    muscleGroup: {
      color:
        '#BCF16E',

      fontSize:
        14,

      fontWeight:
        '800',

      marginTop:
        3,
    },

    levelBadge: {
      width:
        64,

      height:
        64,

      borderRadius:
        14,

      backgroundColor:
        '#BCF16E',

      alignItems:
        'center',

      justifyContent:
        'center',
    },

    levelBadgeLabel: {
      color:
        '#1E293B',

      fontSize:
        9,

      fontWeight:
        '900',
    },

    levelBadgeNumber: {
      color:
        '#1E293B',

      fontSize:
        25,

      fontWeight:
        '900',
    },

    rankText: {
      color:
        '#D1D5DB',

      fontSize:
        13,

      fontWeight:
        '800',

      marginTop:
        12,
    },

    xpArea: {
      marginTop:
        15,

      alignItems:
        'flex-start',
    },

    nextLevelText: {
      color:
        '#9CA3AF',

      fontSize:
        11,

      fontWeight:
        '700',

      marginTop:
        5,
    },

    // ========================================
    // SECTIONS
    // ========================================

    sectionTitle: {
      color:
        '#FFFFFF',

      fontSize:
        23,

      fontWeight:
        '900',

      marginBottom:
        12,

      marginTop:
        6,
    },

    // ========================================
    // MAJOR STATS
    // ========================================

    statGrid: {
      flexDirection:
        'row',

      flexWrap:
        'wrap',

      justifyContent:
        'space-between',

      gap:
        10,

      marginBottom:
        26,
    },

    bigStat: {
      width:
        '48%',

      minHeight:
        110,

      backgroundColor:
        '#1E293B',

      borderRadius:
        13,

      padding:
        15,

      justifyContent:
        'center',
    },

    bigStatLabel: {
      color:
        '#9CA3AF',

      fontSize:
        9,

      fontWeight:
        '900',
    },

    bigStatValue: {
      color:
        '#FFFFFF',

      fontSize:
        24,

      fontWeight:
        '900',

      marginTop:
        4,
    },

    bigStatSub: {
      color:
        '#BCF16E',

      fontSize:
        10,

      fontWeight:
        '700',

      marginTop:
        3,
    },

    // ========================================
    // LIFETIME
    // ========================================

    lifetimeRow: {
      flexDirection:
        'row',

      flexWrap:
        'wrap',

      gap:
        8,

      marginBottom:
        28,
    },

    smallStat: {
      flex: 1,

      minWidth:
        120,

      backgroundColor:
        '#111827',

      borderRadius:
        10,

      padding:
        14,

      alignItems:
        'center',
    },

    smallStatValue: {
      color:
        '#FFFFFF',

      fontSize:
        18,

      fontWeight:
        '900',
    },

    smallStatLabel: {
      color:
        '#9CA3AF',

      fontSize:
        9,

      fontWeight:
        '700',

      marginTop:
        3,
    },

    // ========================================
    // CHARTS
    // ========================================

    chartCard: {
      backgroundColor:
        '#1E293B',

      borderRadius:
        14,

      padding:
        16,

      marginBottom:
        14,
    },

    chartTitle: {
      color:
        '#FFFFFF',

      fontSize:
        17,

      fontWeight:
        '900',
    },

    chartSubtitle: {
      color:
        '#9CA3AF',

      fontSize:
        10,

      marginTop:
        2,
    },

    noChartData: {
      color:
        '#6B7280',

      textAlign:
        'center',

      paddingVertical:
        35,
    },

    chart: {
      height:
        155,

      flexDirection:
        'row',

      alignItems:
        'flex-end',

      justifyContent:
        'space-around',

      marginTop:
        15,

      gap:
        5,
    },

    chartColumn: {
      flex: 1,

      height:
        145,

      alignItems:
        'center',

      justifyContent:
        'flex-end',
    },

    chartValue: {
      color:
        '#FFFFFF',

      fontSize:
        8,

      fontWeight:
        '800',

      marginBottom:
        4,
    },

    barArea: {
      height:
        108,

      width:
        '65%',

      justifyContent:
        'flex-end',
    },

    bar: {
      width:
        '100%',

      backgroundColor:
        '#BCF16E',

      borderTopLeftRadius:
        4,

      borderTopRightRadius:
        4,
    },

    chartLabel: {
      color:
        '#9CA3AF',

      fontSize:
        7,

      marginTop:
        5,
    },

    // ========================================
    // HISTORY
    // ========================================

    historyCard: {
      backgroundColor:
        '#1E293B',

      borderRadius:
        13,

      padding:
        15,

      marginBottom:
        10,
    },

    historyHeader: {
      flexDirection:
        'row',

      justifyContent:
        'space-between',

      alignItems:
        'center',

      marginBottom:
        8,
    },

    historyDate: {
      color:
        '#FFFFFF',

      fontSize:
        15,

      fontWeight:
        '900',
    },

    historyVolume: {
      color:
        '#BCF16E',

      fontSize:
        10,

      fontWeight:
        '800',
    },

    historySummary: {
      flexDirection:
        'row',

      flexWrap:
        'wrap',

      gap:
        15,

      marginBottom:
        10,
    },

    historySummaryText: {
      color:
        '#9CA3AF',

      fontSize:
        10,

      fontWeight:
        '700',
    },

    setRow: {
      flexDirection:
        'row',

      alignItems:
        'center',

      borderTopWidth:
        1,

      borderTopColor:
        '#374151',

      paddingVertical:
        8,
    },

    setNumber: {
      width:
        65,

      color:
        '#9CA3AF',

      fontSize:
        10,

      fontWeight:
        '700',
    },

    setPerformance: {
      flex: 1,

      color:
        '#FFFFFF',

      fontSize:
        12,

      fontWeight:
        '800',
    },

    setEstimate: {
      color:
        '#BCF16E',

      fontSize:
        9,

      fontWeight:
        '700',
    },

    emptyCard: {
      backgroundColor:
        '#1E293B',

      borderRadius:
        12,

      padding:
        20,

      marginBottom:
        20,
    },

    emptyText: {
      color:
        '#9CA3AF',

      textAlign:
        'center',
    },

    // ========================================
    // ABOUT
    // ========================================

    aboutSection: {
      width:
        '100%',

      marginTop:
        8,
    },

    aboutCard: {
      backgroundColor:
        '#1E293B',

      borderRadius:
        14,

      padding:
        18,

      marginBottom:
        25,
    },

    aboutTitle: {
      color:
        '#FFFFFF',

      fontSize:
        18,

      fontWeight:
        '900',
    },

    aboutGroup: {
      color:
        '#BCF16E',

      fontSize:
        11,

      fontWeight:
        '800',

      marginTop:
        3,

      marginBottom:
        12,
    },

    instructions: {
      color:
        '#D1D5DB',

      fontSize:
        13,

      lineHeight:
        20,
    },
  });