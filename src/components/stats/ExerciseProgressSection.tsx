
import ExerciseProgressCard from '@/components/stats/ExerciseProgressCard';
import { useDashboard } from '@/components/ui/Dashboard';
import PressableButton from '@/components/ui/PressableButton';

import {
  getExerciseProgress,
  type ExerciseProgress,
} from '@/services/progressionService';

import { supabase } from '@/services/supabase';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';

import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';

type ExercisePerformance = {
  bestWeight: number;
  bestReps: number;
  maxVolume: number;
  estimatedOneRepMax: number;
  oneRepMaxWeight: number;
  oneRepMaxReps: number;
};

type ExerciseDisplay = ExerciseProgress &
  ExercisePerformance & {
    exerciseName: string;
    muscleGroup: string;
  };

type Sort = 'level' | 'lowest' | 'name';

const sortOptions: { value: Sort; label: string }[] = [
  { value: 'level', label: 'Highest level' },
  { value: 'lowest', label: 'Lowest level' },
  { value: 'name', label: 'Name' },
];

export default function ExerciseProgressSection() {
  const { colors } = useDashboard();
  const { width } = useWindowDimensions();

  const [gridWidth, setGridWidth] = useState(0);
  const [visibleLimit, setVisibleLimit] = useState(12);
  const [search, setSearch] = useState('');
  const [group, setGroup] = useState('All');
  const [sort, setSort] = useState<Sort>('level');
  const [dropdown, setDropdown] =
    useState<'group' | 'sort' | null>(null);

  const [exercises, setExercises] =
    useState<ExerciseDisplay[]>([]);

  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const availableWidth = Math.min(
    gridWidth || width * 0.9,
    720
  );

  const cardWidth = Math.max(
    1,
    Math.floor((availableWidth - 10) / 2)
  );

  const panel = {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  };

  const text = { color: colors.text };
  const muted = { color: colors.muted };
  const accent = { color: colors.accent };

  // Load exercise progression and workout history
  const loadProgress = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMessage('');

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;
      if (!user) throw new Error('No user is currently logged in.');

      const progress = await getExerciseProgress();

      if (!progress.length) {
        setExercises([]);
        return;
      }

      const exerciseIds = progress.map(item => item.exerciseId);

      const {
        data: exerciseRows,
        error: exerciseError,
      } = await supabase
        .from('exercises')
        .select('exercise_id, exercise_name, muscle_group')
        .in('exercise_id', exerciseIds);

      if (exerciseError) throw exerciseError;

      const nameMap = new Map(
        (exerciseRows ?? []).map(e => [
          Number(e.exercise_id),
          {
            name: e.exercise_name,
            group: e.muscle_group,
          },
        ])
      );

      const {
        data: workoutExerciseRows,
        error: historyError,
      } = await supabase
        .from('workout_exercises')
        .select(`
          exercise_id,
          workouts!inner(user_id),
          workout_sets(
            set_number,
            weight,
            reps,
            completed
          )
        `)
        .eq('workouts.user_id', user.id)
        .in('exercise_id', exerciseIds);

      if (historyError) throw historyError;

      const performanceMap =
        new Map<number, ExercisePerformance>();

      // Original performance calculations
      (workoutExerciseRows ?? []).forEach((row: any) => {
        const exerciseId = Number(row.exercise_id);

        const current = performanceMap.get(exerciseId) ?? {
          bestWeight: 0,
          bestReps: 0,
          maxVolume: 0,
          estimatedOneRepMax: 0,
          oneRepMaxWeight: 0,
          oneRepMaxReps: 0,
        };

        let workoutVolume = 0;

        (row.workout_sets ?? []).forEach((set: any) => {
          if (!set.completed) return;

          const weight = Number(set.weight) || 0;
          const reps = Number(set.reps) || 0;

          workoutVolume += weight * reps;

          if (
            weight > current.bestWeight ||
            (weight === current.bestWeight &&
              reps > current.bestReps)
          ) {
            current.bestWeight = weight;
            current.bestReps = reps;
          }

          if (weight > 0 && reps >= 1 && reps <= 12) {
            const estimated =
              reps === 1 ? weight : weight * (1 + reps / 30);

            if (estimated > current.estimatedOneRepMax) {
              current.estimatedOneRepMax = estimated;
              current.oneRepMaxWeight = weight;
              current.oneRepMaxReps = reps;
            }
          }
        });

        current.maxVolume = Math.max(
          current.maxVolume,
          workoutVolume
        );

        performanceMap.set(exerciseId, current);
      });

      const combined: ExerciseDisplay[] = progress
        .map(item => {
          const info = nameMap.get(item.exerciseId);
          const performance = performanceMap.get(item.exerciseId);

          return {
            ...item,
            exerciseName: info?.name ?? 'Exercise',
            muscleGroup: info?.group ?? '',
            bestWeight: performance?.bestWeight ?? item.weightMax ?? 0,
            bestReps: performance?.bestReps ?? item.repMax ?? 0,
            maxVolume: performance?.maxVolume ?? 0,
            estimatedOneRepMax: Math.round(
              performance?.estimatedOneRepMax ?? 0
            ),
            oneRepMaxWeight: performance?.oneRepMaxWeight ?? 0,
            oneRepMaxReps: performance?.oneRepMaxReps ?? 0,
          };
        })
        .sort((a, b) =>
          b.level - a.level ||
          b.xp - a.xp ||
          a.exerciseName.localeCompare(b.exerciseName)
        );

      setExercises(combined);
    } catch (error) {
      console.error('Could not load exercise progress:', error);
      setErrorMessage('Could not load exercise progression.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadProgress();
    }, [loadProgress])
  );

  // Muscle groups and sorting
  const groups = useMemo(
    () => [
      'All',
      ...Array.from(
        new Set(
          exercises.map(e => e.muscleGroup)
            .filter(g => g && g !== 'All')
        )
      ).sort(),
    ],
    [exercises]
  );

  const visibleExercises = useMemo(() => {
    const query = search.trim().toLowerCase();

    return exercises
      .filter(e =>
        (group === 'All' || e.muscleGroup === group) &&
        (
          e.exerciseName.toLowerCase().includes(query) ||
          e.muscleGroup.toLowerCase().includes(query)
        )
      )
      .sort((a, b) =>
        sort === 'name'
          ? a.exerciseName.localeCompare(b.exerciseName)
          : sort === 'lowest'
          ? a.level - b.level || a.xp - b.xp
          : b.level - a.level || b.xp - a.xp
      );
  }, [exercises, search, group, sort]);

  function openExercise(id: number, about = false) {
    router.push({
      pathname: '/exercise/[id]',
      params: about
        ? { id: String(id), section: 'about' }
        : { id: String(id) },
    });
  }

  return (
    <View style={styles.section}>
      <Text style={[styles.title, text]}>
        Exercise Collection
      </Text>

      <Text style={[styles.subtitle, muted]}>
        Level up your exercises and build your collection.
      </Text>

      {/* Search and filters */}
      {!loading && !errorMessage && exercises.length > 0 && (
        <>
          <View style={[
            styles.searchBox,
            panel,
            { backgroundColor: colors.inner },
          ]}>
            <Ionicons
              name="search-outline"
              size={21}
              color={colors.muted}
            />

            <TextInput
              value={search}
              onChangeText={value => {
                setSearch(value);
                setVisibleLimit(12);
              }}
              placeholder="Search exercises..."
              placeholderTextColor={colors.muted}
              autoCorrect={false}
              style={[styles.searchInput, text]}
            />

            {!!search && (
              <PressableButton
                accessibilityLabel="Clear search"
                onPress={() => {
                  setSearch('');
                  setVisibleLimit(12);
                }}
              >
                <Ionicons
                  name="close-circle"
                  size={20}
                  color={colors.muted}
                />
              </PressableButton>
            )}
          </View>

          <View style={styles.filterRow}>
            <PressableButton
              style={[styles.filterButton, panel]}
              onPress={() => setDropdown('group')}
            >
              <Ionicons
                name="filter-outline"
                size={17}
                color={colors.accent}
              />

              <Text
                numberOfLines={1}
                style={[styles.filterText, text]}
              >
                {group === 'All' ? 'All muscles' : group}
              </Text>

              <Ionicons
                name="chevron-down"
                size={15}
                color={colors.muted}
              />
            </PressableButton>

            <PressableButton
              style={[styles.filterButton, panel]}
              onPress={() => setDropdown('sort')}
            >
              <Ionicons
                name="swap-vertical-outline"
                size={17}
                color={colors.accent}
              />

              <Text
                numberOfLines={1}
                style={[styles.filterText, text]}
              >
                {sortOptions.find(o => o.value === sort)?.label}
              </Text>

              <Ionicons
                name="chevron-down"
                size={15}
                color={colors.muted}
              />
            </PressableButton>
          </View>

          <Text style={[styles.small, muted]}>
            {visibleExercises.length} exercises
          </Text>
        </>
      )}

      {/* Dropdown menu */}
      <Modal
        visible={dropdown !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setDropdown(null)}
      >
        <View style={styles.overlay}>
          <View style={[
            styles.dropdown,
            panel,
            { backgroundColor: colors.bg },
          ]}>
            <View style={styles.dropdownHeader}>
              <Text style={[styles.heading, text]}>
                {dropdown === 'group' ? 'Muscle Group' : 'Sort By'}
              </Text>

              <PressableButton
                style={styles.closeButton}
                onPress={() => setDropdown(null)}
                accessibilityLabel="Close menu"
              >
                <Ionicons
                  name="close"
                  size={24}
                  color={colors.text}
                />
              </PressableButton>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {dropdown === 'group'
                ? groups.map(g => (
                    <PressableButton
                      key={g}
                      style={[
                        styles.option,
                        {
                          backgroundColor: colors.inner,
                          borderColor:
                            group === g ? colors.accent : colors.border,
                        },
                      ]}
                      onPress={() => {
                        setGroup(g);
                        setVisibleLimit(12);
                        setDropdown(null);
                      }}
                    >
                      <Text style={[styles.optionText, text]}>
                        {g === 'All' ? 'All muscles' : g}
                      </Text>

                      {group === g && (
                        <Ionicons
                          name="checkmark-circle"
                          size={21}
                          color={colors.accent}
                        />
                      )}
                    </PressableButton>
                  ))
                : sortOptions.map(option => (
                    <PressableButton
                      key={option.value}
                      style={[
                        styles.option,
                        {
                          backgroundColor: colors.inner,
                          borderColor:
                            sort === option.value
                              ? colors.accent
                              : colors.border,
                        },
                      ]}
                      onPress={() => {
                        setSort(option.value);
                        setVisibleLimit(12);
                        setDropdown(null);
                      }}
                    >
                      <Text style={[styles.optionText, text]}>
                        {option.label}
                      </Text>

                      {sort === option.value && (
                        <Ionicons
                          name="checkmark-circle"
                          size={21}
                          color={colors.accent}
                        />
                      )}
                    </PressableButton>
                  ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Loading */}
      {loading && (
        <View style={[styles.messageCard, panel]}>
          <ActivityIndicator color={colors.accent} />
          <Text style={muted}>Loading collection...</Text>
        </View>
      )}

      {/* Error */}
      {!loading && !!errorMessage && (
        <View style={[styles.messageCard, panel]}>
          <Ionicons
            name="alert-circle-outline"
            size={30}
            color="#F87171"
          />

          <Text style={[styles.centerText, text]}>
            {errorMessage}
          </Text>

          <PressableButton onPress={loadProgress}>
            <Text style={[styles.heading, accent]}>
              Try Again
            </Text>
          </PressableButton>
        </View>
      )}

      {/* Empty collection */}
      {!loading && !errorMessage && !exercises.length && (
        <View style={[styles.messageCard, panel]}>
          <Ionicons
            name="layers-outline"
            size={38}
            color={colors.accent}
          />

          <Text style={[styles.heading, text]}>
            Your collection is empty
          </Text>

          <Text style={[styles.centerText, muted]}>
            Complete exercises during a workout to unlock
            their progression cards.
          </Text>
        </View>
      )}

      {/* No search results */}
      {!loading && !errorMessage &&
        exercises.length > 0 && !visibleExercises.length && (
          <View style={[styles.messageCard, panel]}>
            <Ionicons
              name="search-outline"
              size={32}
              color={colors.muted}
            />

            <Text style={[styles.heading, text]}>
              No matching exercises
            </Text>

            <PressableButton
              onPress={() => {
                setSearch('');
                setGroup('All');
                setVisibleLimit(12);
              }}
            >
              <Text style={accent}>Clear filters</Text>
            </PressableButton>
          </View>
        )}

      {/* Original trading cards */}
      {!loading && !errorMessage && (
        <View
          style={styles.cardGrid}
          onLayout={({ nativeEvent }) =>
            setGridWidth(nativeEvent.layout.width)
          }
        >
          {visibleExercises
            .slice(0, visibleLimit)
            .map(exercise => (
              <View
                key={exercise.exerciseId}
                style={{ width: cardWidth, flexShrink: 0 }}
              >
                <ExerciseProgressCard
                  cardWidth={cardWidth}
                  exerciseId={exercise.exerciseId}
                  exerciseName={exercise.exerciseName}
                  muscleGroup={exercise.muscleGroup}
                  level={exercise.level}
                  xp={exercise.xp}
                  bestWeight={exercise.bestWeight}
                  bestReps={exercise.bestReps}
                  maxVolume={exercise.maxVolume}
                  estimatedOneRepMax={exercise.estimatedOneRepMax}
                  oneRepMaxWeight={exercise.oneRepMaxWeight}
                  oneRepMaxReps={exercise.oneRepMaxReps}
                  totalSets={exercise.totalSets}
                  totalReps={exercise.totalReps}
                  totalVolume={exercise.totalVolume}
                  weightPr={exercise.weightMax}
                  repPr={exercise.repMax}
                  onViewStats={id => openExercise(id)}
                  onAbout={id => openExercise(id, true)}
                />
              </View>
            ))}
        </View>
      )}

      {/* Load more cards */}
      {!loading && !errorMessage &&
        visibleExercises.length > visibleLimit && (
          <PressableButton
            onPress={() => setVisibleLimit(v => v + 12)}
            style={[
              styles.showMore,
              panel,
              { borderColor: colors.accent },
            ]}
          >
            <Text style={[styles.filterText, accent]}>
              Show More ({visibleLimit} / {visibleExercises.length})
            </Text>

            <Ionicons
              name="chevron-down"
              size={18}
              color={colors.accent}
            />
          </PressableButton>
        )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    width: '100%',
    marginBottom: 24,
    gap: 12,
  },

  title: {
    fontSize: 23,
    fontWeight: '800',
  },

  heading: {
    fontSize: 17,
    fontWeight: '800',
  },

  subtitle: {
    fontSize: 13,
    lineHeight: 20,
  },

  small: {
    fontSize: 12,
    fontWeight: '500',
  },

  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    gap: 10,
  },

  searchInput: {
    flex: 1,
    minWidth: 0,
    fontSize: 14,
    paddingVertical: 12,
  },

  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },

  filterButton: {
    flex: 1,
    minWidth: 0,
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 9,
    gap: 6,
  },

  filterText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
  },

  cardGrid: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 10,
    rowGap: 14,
  },

  messageCard: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 22,
    alignItems: 'center',
    gap: 12,
  },

  centerText: {
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
  },

  showMore: {
    minHeight: 48,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },

  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },

  dropdown: {
    width: '100%',
    maxWidth: 400,
    maxHeight: '75%',
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
    gap: 12,
  },

  dropdownHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  closeButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },

  option: {
    minHeight: 48,
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginBottom: 7,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  optionText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
  },
});
