
import { useDashboard } from '@/components/ui/Dashboard';
import { useAppStyles } from '@/hooks/use-app-styles';

import type {
  StatsRange,
} from '@/types/workoutHistory';

import {
  StyleSheet,
  Text,
  View,
} from 'react-native';

import PressableButton from '@/components/ui/PressableButton';

type Props = {
  range: StatsRange;
  periodLabel: string;
  canGoNext: boolean;

  onRangeChange: (range: StatsRange) => void;
  onPrevious: () => void;
  onNext: () => void;
};

export default function StatsPeriodSelector({
  range,
  periodLabel,
  canGoNext,
  onRangeChange,
  onPrevious,
  onNext,
}: Props) {
  const styles = useAppStyles(baseStyles);
  const { colors } = useDashboard();

  const ranges: StatsRange[] = [
    'day',
    'week',
    'month',
  ];

  const rangeLabels: Record<StatsRange, string> = {
    day: 'Day',
    week: 'Week',
    month: 'Month',
  };

  const activityLabels: Record<StatsRange, string> = {
    day: 'Daily activity',
    week: 'Weekly activity',
    month: 'Monthly activity',
  };

  return (
    <>
      {/* Day, Week and Month selector */}

      <View
        style={[
          styles.rangeRow,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
          },
        ]}
      >
        {ranges.map(value => {
          const active = range === value;

          return (
            <PressableButton
              key={value}
              style={[
                styles.rangeButton,
                {
                  backgroundColor: active
                    ? '#BCF16E'
                    : colors.surface,
                },
              ]}
              onPress={() => onRangeChange(value)}
            >
              <Text
                style={[
                  styles.rangeButtonText,
                  {
                    color: active
                      ? '#17210D'
                      : colors.muted,
                  },
                ]}
              >
                {rangeLabels[value]}
              </Text>
            </PressableButton>
          );
        })}
      </View>

      {/* Date navigation */}

      <View style={styles.periodNavigation}>
        {/* Previous period */}

        <PressableButton
          style={[
            styles.periodArrow,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
          onPress={onPrevious}
        >
          <Text
            style={[
              styles.periodArrowText,
              { color: colors.accent },
            ]}
          >
            ‹
          </Text>
        </PressableButton>

        {/* Current date or period */}

        <View style={styles.periodCenter}>
          <Text
            style={[
              styles.activityLabel,
              { color: colors.muted },
            ]}
          >
            {activityLabels[range]}
          </Text>

          <Text
            style={[
              styles.periodLabel,
              { color: colors.text },
            ]}
          >
            {periodLabel}
          </Text>
        </View>

        {/* Next period */}

        <PressableButton
          disabled={!canGoNext}
          style={[
            styles.periodArrow,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
            !canGoNext && styles.periodArrowDisabled,
          ]}
          onPress={onNext}
        >
          <Text
            style={[
              styles.periodArrowText,
              { color: colors.accent },
            ]}
          >
            ›
          </Text>
        </PressableButton>
      </View>
    </>
  );
}

// ============================================
// STYLES
// ============================================

const baseStyles = StyleSheet.create({
  rangeRow: {
    flexDirection: 'row',

    backgroundColor: '#1B2835',

    borderWidth: 1,
    borderColor: '#334456',
    borderRadius: 14,

    padding: 4,
    gap: 4,

    marginBottom: 4,
  },

  rangeButton: {
    flex: 1,
    minWidth: 0,
    minHeight: 46,

    borderRadius: 10,

    paddingVertical: 10,
    paddingHorizontal: 6,

    alignItems: 'center',
    justifyContent: 'center',
  },

  rangeButtonText: {
    color: '#A0ADBC',

    fontWeight: '700',
    fontSize: 14,

    textAlign: 'center',
  },

  periodNavigation: {
    flexDirection: 'row',

    alignItems: 'center',
    justifyContent: 'space-between',

    gap: 10,

    marginBottom: 6,
  },

  periodArrow: {
    width: 48,
    height: 48,

    backgroundColor: '#1B2835',

    borderWidth: 1,
    borderColor: '#334456',
    borderRadius: 12,

    alignItems: 'center',
    justifyContent: 'center',
  },

  periodArrowDisabled: {
    opacity: 0.35,
  },

  periodArrowText: {
    color: '#BCF16E',

    fontSize: 30,
    fontWeight: '600',

    lineHeight: 34,
  },

  periodCenter: {
    flex: 1,
    minWidth: 0,

    alignItems: 'center',
    justifyContent: 'center',

    gap: 4,
  },

  activityLabel: {
    color: '#A0ADBC',

    fontSize: 11,
    fontWeight: '500',

    textAlign: 'center',
  },

  periodLabel: {
    color: '#FFFFFF',

    fontSize: 15,
    fontWeight: '700',

    textAlign: 'center',
  },
});
