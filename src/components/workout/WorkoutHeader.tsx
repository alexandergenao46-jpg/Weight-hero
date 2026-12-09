
import { useDashboard } from '@/components/ui/Dashboard';

import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import PressableButton from '@/components/ui/PressableButton';

type Props = {
  elapsedMs: number;
  running: boolean;
  finishingWorkout: boolean;

  onHome: () => void;
  onToggleTimer: () => void;
  onFinish: () => void;
};

// ============================================
// FORMAT WORKOUT TIMER
// ============================================

function formatTime(totalMs: number) {
  const totalSeconds = Math.floor(
    totalMs / 1000
  );

  const hours = Math.floor(
    totalSeconds / 3600
  );

  const minutes = Math.floor(
    (totalSeconds % 3600) / 60
  );

  const seconds = totalSeconds % 60;

  const mm = String(minutes).padStart(
    2,
    '0'
  );

  const ss = String(seconds).padStart(
    2,
    '0'
  );

  if (hours > 0) {
    return `${hours}:${mm}:${ss}`;
  }

  return `${mm}:${ss}`;
}

// ============================================
// WORKOUT HEADER
// ============================================

export default function WorkoutHeader({
  elapsedMs,
  running,
  finishingWorkout,

  onHome,
  onToggleTimer,
  onFinish,
}: Props) {
  const { colors, contentWidth } =
    useDashboard();

  return (
    <View
      style={[
        styles.header,
        {
          backgroundColor: colors.bg,
        },
      ]}
    >
      <View
        style={[
          styles.headerCard,
          {
            maxWidth: contentWidth,
            backgroundColor: colors.surface,
            borderColor: colors.border,
          },
        ]}
      >
        {/* Timer controls */}

        <View style={styles.timerArea}>
          {/* Home button */}

          <PressableButton
            style={[
              styles.controlButton,
              {
                backgroundColor: colors.inner,
                borderColor: colors.border,
              },
            ]}
            onPress={onHome}
          >
            <Ionicons
              name="home-outline"
              size={22}
              color={colors.text}
            />
          </PressableButton>

          {/* Workout timer */}

          <View style={styles.timerContainer}>
            <Text
              style={[
                styles.timerLabel,
                {
                  color: colors.muted,
                },
              ]}
            >
              Workout duration
            </Text>

            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.65}
              style={[
                styles.timer,
                {
                  color: colors.accent,
                },
              ]}
            >
              {formatTime(elapsedMs)}
            </Text>
          </View>

          {/* Pause and resume button */}

          <PressableButton
            style={[
              styles.controlButton,
              {
                backgroundColor: colors.inner,
                borderColor: colors.border,
              },
              finishingWorkout &&
                styles.disabledButton,
            ]}
            onPress={onToggleTimer}
            disabled={finishingWorkout}
          >
            <Ionicons
              name={
                running
                  ? 'pause'
                  : 'play'
              }
              size={23}
              color={colors.accent}
            />
          </PressableButton>
        </View>

        {/* Finish workout button */}

        <PressableButton
          style={[
            styles.finishButton,

            finishingWorkout &&
              styles.disabledButton,
          ]}
          onPress={onFinish}
          disabled={finishingWorkout}
        >
          {finishingWorkout ? (
            <ActivityIndicator
              size="small"
              color="#17210D"
            />
          ) : (
            <Ionicons
              name="checkmark-circle-outline"
              size={22}
              color="#17210D"
            />
          )}

          <Text style={styles.finishButtonText}>
            {finishingWorkout
              ? 'Saving workout...'
              : 'Finish Workout'}
          </Text>
        </PressableButton>
      </View>
    </View>
  );
}

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 14,

    paddingTop: 12,
    paddingBottom: 4,
  },

  headerCard: {
    width: '100%',

    alignSelf: 'center',

    borderWidth: 1,
    borderRadius: 18,

    padding: 12,

    gap: 12,
  },

  timerArea: {
    flexDirection: 'row',

    alignItems: 'center',
    justifyContent: 'space-between',

    gap: 10,
  },

  timerContainer: {
    flex: 1,

    minWidth: 0,

    alignItems: 'center',
    justifyContent: 'center',

    gap: 3,
  },

  timerLabel: {
    fontSize: 12,

    fontWeight: '500',

    textAlign: 'center',
  },

  timer: {
    width: '100%',

    fontSize: 32,
    fontWeight: '800',

    fontVariant: ['tabular-nums'],

    textAlign: 'center',
  },

  controlButton: {
    width: 46,
    height: 46,

    borderWidth: 1,
    borderRadius: 12,

    alignItems: 'center',
    justifyContent: 'center',
  },

  finishButton: {
    flexDirection: 'row',

    alignItems: 'center',
    justifyContent: 'center',

    backgroundColor: '#BCF16E',

    minHeight: 48,

    borderRadius: 12,

    paddingHorizontal: 16,
    paddingVertical: 12,

    gap: 8,
  },

  finishButtonText: {
    color: '#17210D',

    fontSize: 15,
    fontWeight: '800',
  },

  disabledButton: {
    opacity: 0.5,
  },
});
