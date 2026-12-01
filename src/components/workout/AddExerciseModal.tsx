import { useAppStyles } from '@/hooks/use-app-styles';
import type {
  SessionExercise,
} from '@/contexts/ActiveWorkoutContext';

import type {
  ExerciseLibraryItem,
} from '@/services/workoutService';

import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import PressableButton from '@/components/ui/PressableButton';

type Props = {
  visible: boolean;

  search: string;

  exercises:
    ExerciseLibraryItem[];

  sessionExercises:
    SessionExercise[];

  onSearchChange: (
    value: string
  ) => void;

  onClose: () => void;

  onAddExercise: (
    exercise:
      ExerciseLibraryItem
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
  const styles = useAppStyles(baseStyles);
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={
        onClose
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

            <PressableButton
              onPress={
                onClose
              }
            >
              <Text
                style={
                  styles.modalClose
                }
              >
                ×
              </Text>
            </PressableButton>
          </View>

          <TextInput
            style={
              styles.searchInput
            }
            value={
              search
            }
            onChangeText={
              onSearchChange
            }
            placeholder="Search exercise or muscle group..."
            placeholderTextColor="#6b7280"
          />

          <ScrollView>
            {exercises.map(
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
                  <PressableButton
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
                      onAddExercise(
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
                  </PressableButton>
                );
              }
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const baseStyles =
  StyleSheet.create({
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