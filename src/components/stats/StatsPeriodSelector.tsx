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

  onRangeChange: (
    range:
      StatsRange
  ) => void;

  onPrevious:
    () => void;

  onNext:
    () => void;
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
  const ranges:
    StatsRange[] = [
      'day',
      'week',
      'month',
    ];

  return (
    <>
      <View
        style={
          styles.rangeRow
        }
      >
        {ranges.map(
          (value) => (
            <PressableButton
              key={
                value
              }
              style={[
                styles.rangeButton,

                range ===
                  value &&
                  styles.rangeButtonActive,
              ]}
              onPress={() =>
                onRangeChange(
                  value
                )
              }
            >
              <Text
                style={
                  styles.rangeButtonText
                }
              >
                {value.toUpperCase()}
              </Text>
            </PressableButton>
          )
        )}
      </View>

      <View
        style={
          styles.periodNavigation
        }
      >
        <PressableButton
          style={
            styles.periodArrow
          }
          onPress={
            onPrevious
          }
        >
          <Text
            style={
              styles.periodArrowText
            }
          >
            ←
          </Text>
        </PressableButton>

        <Text
          style={
            styles.periodLabel
          }
        >
          {periodLabel}
        </Text>

        <PressableButton
          disabled={
            !canGoNext
          }
          style={[
            styles.periodArrow,

            !canGoNext &&
              styles.periodArrowDisabled,
          ]}
          onPress={
            onNext
          }
        >
          <Text
            style={
              styles.periodArrowText
            }
          >
            →
          </Text>
        </PressableButton>
      </View>
    </>
  );
}

const baseStyles =
  StyleSheet.create({
    rangeRow: {
      flexDirection: 'row',

      gap: 10,

      marginBottom: 14,
    },

    rangeButton: {
      flex: 1,

      backgroundColor:
        '#1E293B',

      borderRadius: 10,

      paddingVertical: 12,

      alignItems: 'center',
    },

    rangeButtonActive: {
      backgroundColor:
        '#34A853',
    },

    rangeButtonText: {
      color: '#FFFFFF',

      fontWeight: '900',

      fontSize: 13,
    },

    periodNavigation: {
      flexDirection: 'row',

      alignItems: 'center',

      gap: 10,

      marginBottom: 18,
    },

    periodArrow: {
      width: 46,

      height: 42,

      borderRadius: 10,

      backgroundColor:
        '#1E293B',

      alignItems: 'center',

      justifyContent:
        'center',
    },

    periodArrowDisabled: {
      opacity: 0.35,
    },

    periodArrowText: {
      color: '#BCF16E',

      fontSize: 22,

      fontWeight: '900',
    },

    periodLabel: {
      flex: 1,

      color: '#FFFFFF',

      textAlign: 'center',

      fontSize: 16,

      fontWeight: '800',
    },
  });