import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useDashboard } from '@/components/ui/Dashboard';

import type {
  SessionExercise,
} from '@/contexts/ActiveWorkoutContext';

import type {
  ExerciseLibraryItem,
} from '@/services/workoutService';

import {
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import PressableButton from '@/components/ui/PressableButton';

import {
  getMuscleGroupGif,
} from '@/constants/muscleGroupGifs';

type Props = {
  visible: boolean;

  search: string;

  exercises: ExerciseLibraryItem[];

  sessionExercises: SessionExercise[];

  onSearchChange: (value: string) => void;

  onClose: () => void;

  onAddExercise: (
    exercise: ExerciseLibraryItem
  ) => void;
};

export default function AddExerciseModal({
  visible,
  search,
  exercises,
  sessionExercises,
  onSearchChange,
  onClose,
  onAddExercise,
}: Props) {
  const { colors, contentWidth } =
    useDashboard();
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View
  style={[
    styles.modalOverlay,
    { paddingTop: insets.top },
  ]}
>
  <View
    style={[
      styles.modalCard,
      {
        maxWidth: contentWidth,
        backgroundColor: colors.bg,
        borderColor: colors.border,
        paddingBottom: Math.max(insets.bottom, 16),
      },
    ]}
  >
          {/* Modal handle */}

          <View
            style={[
              styles.modalHandle,
              {
                backgroundColor: colors.muted,
              },
            ]}
          />

          {/* Modal header */}

          <View style={styles.modalHeader}>
            <View style={styles.titleContainer}>
              <Text
                style={[
                  styles.modalTitle,
                  { color: colors.text },
                ]}
              >
                Add Exercise
              </Text>

              <Text
                style={[
                  styles.modalSubtitle,
                  { color: colors.muted },
                ]}
              >
                Choose an exercise for your workout.
              </Text>
            </View>

            <PressableButton
              style={[
                styles.closeButton,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
              onPress={onClose}
            >
              <Ionicons
                name="close"
                size={24}
                color={colors.text}
              />
            </PressableButton>
          </View>

          {/* Search bar */}

          <View
            style={[
              styles.searchContainer,
              {
                backgroundColor: colors.inner,
                borderColor: colors.border,
              },
            ]}
          >
            <Ionicons
              name="search-outline"
              size={21}
              color={colors.muted}
            />

            <TextInput
              style={[
                styles.searchInput,
                { color: colors.text },
              ]}
              value={search}
              onChangeText={onSearchChange}
              placeholder="Search exercise or muscle group..."
              placeholderTextColor={colors.muted}
              autoCorrect={false}
              autoCapitalize="none"
            />

            {search.length > 0 && (
              <PressableButton
                onPress={() => onSearchChange('')}
                style={styles.clearButton}
              >
                <Ionicons
                  name="close-circle"
                  size={20}
                  color={colors.muted}
                />
              </PressableButton>
            )}
          </View>

          {/* Exercise count */}

          <View style={styles.listHeader}>
            <Text
              style={[
                styles.exerciseCount,
                { color: colors.muted },
              ]}
            >
              {exercises.length}{' '}
              {exercises.length === 1
                ? 'exercise'
                : 'exercises'} available
            </Text>

            <Text
              style={[
                styles.addedCount,
                { color: colors.accent },
              ]}
            >
              {sessionExercises.length} added
            </Text>
          </View>

          {/* Exercise library */}

          <FlatList
            data={exercises}
            keyExtractor={item =>
              String(item.exercise_id)
            }
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            initialNumToRender={6}
            maxToRenderPerBatch={6}
            windowSize={3}
            contentContainerStyle={
              styles.exerciseList
            }
            renderItem={({ item }) => {
              const alreadyAdded =
                sessionExercises.some(
                  exercise =>
                    exercise.exerciseId ===
                    item.exercise_id
                );

              const muscleGif =
                getMuscleGroupGif(
                  item.muscle_group ?? ''
                );

              return (
                <PressableButton
                  style={[
                    styles.libraryExercise,
                    {
                      backgroundColor:
                        colors.surface,

                      borderColor: alreadyAdded
                        ? colors.accent
                        : colors.border,
                    },
                  ]}
                  disabled={alreadyAdded}
                  onPress={() =>
                    onAddExercise(item)
                  }
                >
                  {/* Original muscle GIF */}

                  <View
                    style={[
                      styles.gifContainer,
                      {
                        backgroundColor:
                          colors.inner,
                      },
                    ]}
                  >
                    {muscleGif ? (
                      <Image
                        source={muscleGif}
                        style={styles.exerciseGif}
                        contentFit="contain"
                        autoplay={true}
                      />
                    ) : (
                      <Ionicons
                        name="barbell-outline"
                        size={28}
                        color={colors.accent}
                      />
                    )}
                  </View>

                  {/* Exercise name and muscle group */}

                  <View style={styles.exerciseInfo}>
                    <Text
                      style={[
                        styles.libraryExerciseName,
                        { color: colors.text },
                      ]}
                    >
                      {item.exercise_name}
                    </Text>

                    <Text
                      style={[
                        styles.libraryExerciseGroup,
                        { color: colors.accent },
                      ]}
                    >
                      {item.muscle_group}
                    </Text>

                    {alreadyAdded && (
                      <Text
                        style={[
                          styles.addedLabel,
                          { color: colors.muted },
                        ]}
                      >
                        Already added
                      </Text>
                    )}
                  </View>

                  {/* Add exercise button */}

                  <View
                    style={[
                      styles.addButton,
                      {
                        backgroundColor: alreadyAdded
                          ? colors.inner
                          : '#BCF16E',
                      },
                    ]}
                  >
                    <Ionicons
                      name={
                        alreadyAdded
                          ? 'checkmark'
                          : 'add'
                      }
                      size={24}
                      color={
                        alreadyAdded
                          ? colors.accent
                          : '#17210D'
                      }
                    />
                  </View>
                </PressableButton>
              );
            }}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Ionicons
                  name="search-outline"
                  size={40}
                  color={colors.muted}
                />

                <Text
                  style={[
                    styles.emptyTitle,
                    { color: colors.text },
                  ]}
                >
                  No exercises found
                </Text>

                <Text
                  style={[
                    styles.emptyText,
                    { color: colors.muted },
                  ]}
                >
                  Try searching for another exercise
                  or muscle group.
                </Text>
              </View>
            }
          />
        </View>
      </View>
    </Modal>
  );
}

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,

    backgroundColor: 'rgba(0,0,0,0.7)',

    justifyContent: 'flex-end',
    alignItems: 'center',
  },

  modalCard: {
    width: '100%',
    height: '85%',

    borderWidth: 1,
    borderBottomWidth: 0,

    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,

    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
  },

  modalHandle: {
    width: 36,
    height: 4,

    borderRadius: 2,

    alignSelf: 'center',

    marginBottom: 18,

    opacity: 0.6,
  },

  modalHeader: {
    flexDirection: 'row',

    alignItems: 'center',

    gap: 12,

    marginBottom: 18,
  },

  titleContainer: {
    flex: 1,
    minWidth: 0,

    gap: 4,
  },

  modalTitle: {
    fontSize: 25,
    fontWeight: '800',
  },

  modalSubtitle: {
    fontSize: 13,
    fontWeight: '400',
  },

  closeButton: {
    width: 44,
    height: 44,

    borderWidth: 1,
    borderRadius: 12,

    alignItems: 'center',
    justifyContent: 'center',
  },

  searchContainer: {
    flexDirection: 'row',

    alignItems: 'center',

    borderWidth: 1,
    borderRadius: 12,

    minHeight: 50,

    paddingHorizontal: 12,

    gap: 10,

    marginBottom: 16,
  },

  searchInput: {
    flex: 1,
    minWidth: 0,

    fontSize: 14,

    paddingVertical: 12,
  },

  clearButton: {
    width: 30,
    height: 36,

    alignItems: 'center',
    justifyContent: 'center',
  },

  listHeader: {
    flexDirection: 'row',

    alignItems: 'center',
    justifyContent: 'space-between',

    marginBottom: 12,
  },

  exerciseCount: {
    fontSize: 12,
    fontWeight: '500',
  },

  addedCount: {
    fontSize: 12,
    fontWeight: '700',
  },

  exerciseList: {
    paddingBottom: 24,

    gap: 10,
  },

  libraryExercise: {
    flexDirection: 'row',

    alignItems: 'center',

    borderWidth: 1,
    borderRadius: 14,

    padding: 10,

    gap: 12,

    minHeight: 84,
  },

  gifContainer: {
    width: 64,
    height: 64,

    borderRadius: 10,

    overflow: 'hidden',

    alignItems: 'center',
    justifyContent: 'center',
  },

  exerciseGif: {
    width: '100%',
    height: '100%',
  },

  exerciseInfo: {
    flex: 1,
    minWidth: 0,

    gap: 4,
  },

  libraryExerciseName: {
    fontSize: 16,
    fontWeight: '800',
  },

  libraryExerciseGroup: {
    fontSize: 12,
    fontWeight: '600',
  },

  addedLabel: {
    fontSize: 11,
    fontWeight: '500',
  },

  addButton: {
    width: 38,
    height: 38,

    borderRadius: 10,

    alignItems: 'center',
    justifyContent: 'center',
  },

  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',

    paddingVertical: 40,
    paddingHorizontal: 20,

    gap: 12,
  },

  emptyTitle: {
    fontSize: 17,
    fontWeight: '800',
  },

  emptyText: {
    fontSize: 13,

    textAlign: 'center',
    lineHeight: 20,
  },
});
