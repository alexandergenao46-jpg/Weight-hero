import { useAppStyles } from '@/hooks/use-app-styles';
import {
  StyleSheet,
  Text,
  View,
} from 'react-native';
import PressableButton from '@/components/ui/PressableButton';

type Props = {
  elapsedMs: number;
  running: boolean;
  finishingWorkout: boolean;

  onHome: () => void;
  onToggleTimer: () => void;
  onFinish: () => void;
};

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

export default function WorkoutHeader({
  elapsedMs,
  running,
  finishingWorkout,

  onHome,
  onToggleTimer,
  onFinish,
}: Props) {
  const styles = useAppStyles(baseStyles);
  return (
    <View
      style={
        styles.header
      }
    >
      <PressableButton
        onPress={onHome}
      >
        <Text
          style={
            styles.back
          }
        >
          ← Home
        </Text>
      </PressableButton>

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
            elapsedMs
          )}
        </Text>

        <PressableButton
          style={
            styles.pauseButton
          }
          onPress={
            onToggleTimer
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
        </PressableButton>

        <PressableButton
          style={
            styles.finishButton
          }
          onPress={
            onFinish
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
        </PressableButton>
      </View>
    </View>
  );
}

const baseStyles =
  StyleSheet.create({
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
  });