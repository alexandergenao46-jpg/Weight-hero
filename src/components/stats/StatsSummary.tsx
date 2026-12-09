
import { useDashboard } from '@/components/ui/Dashboard';

import {
  displayWeight,
  usePreferences,
} from '@/contexts/PreferencesContext';

import type {
  SummaryStats,
} from '@/types/workoutHistory';

import {
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

type Props = {
  stats: SummaryStats;
};

export default function StatsSummary({
  stats,
}: Props) {
  const { colors } = useDashboard();
  const { unit } = usePreferences();

  // ============================================
  // WORKOUT STATISTICS
  // ============================================

  const statistics = [
    {
      label: 'Workouts',
      value: stats.workouts,
      icon: 'barbell-outline' as const,
    },

    {
      label: 'Sets',
      value: stats.sets,
      icon: 'layers-outline' as const,
    },

    {
      label: 'Reps',
      value: stats.reps,
      icon: 'repeat-outline' as const,
    },

    {
      label: `Volume (${unit})`,
      value: displayWeight(
        stats.volume,
        unit
      ).toLocaleString(),
      icon: 'fitness-outline' as const,
    },
  ];

  // ============================================
  // STATISTIC CARDS
  // ============================================

  return (
    <View style={styles.statsGrid}>
      {[0, 2].map(start => (
        <View
          key={start}
          style={styles.statRow}
        >
          {statistics
            .slice(start, start + 2)
            .map(stat => (
              <View
                key={stat.label}
                style={[
                  styles.statCard,
                  {
                    backgroundColor:
                      colors.surface,

                    borderColor:
                      colors.border,
                  },
                ]}
              >
                {/* Statistic icon */}

                <View
                  style={[
                    styles.iconContainer,
                    {
                      backgroundColor:
                        colors.inner,
                    },
                  ]}
                >
                  <Ionicons
                    name={stat.icon}
                    size={21}
                    color={colors.accent}
                  />
                </View>

                {/* Statistic label */}

                <Text
                  style={[
                    styles.statLabel,
                    {
                      color: colors.muted,
                    },
                  ]}
                >
                  {stat.label}
                </Text>

                {/* Statistic value */}

                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.65}
                  style={[
                    styles.statNumber,
                    {
                      color: colors.accent,
                    },
                  ]}
                >
                  {stat.value}
                </Text>
              </View>
            ))}
        </View>
      ))}
    </View>
  );
}

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
  statsGrid: {
    gap: 10,

    marginBottom: 8,
  },

  statRow: {
    flexDirection: 'row',

    gap: 10,
  },

  statCard: {
    flex: 1,

    minWidth: 0,
    minHeight: 126,

    backgroundColor: '#1B2835',

    borderWidth: 1,
    borderColor: '#334456',
    borderRadius: 14,

    padding: 14,

    alignItems: 'flex-start',
    justifyContent: 'center',

    gap: 6,
  },

  iconContainer: {
    width: 36,
    height: 36,

    backgroundColor: '#131E29',

    borderRadius: 10,

    alignItems: 'center',
    justifyContent: 'center',

    marginBottom: 2,
  },

  statNumber: {
    color: '#BCF16E',

    fontSize: 26,
    fontWeight: '800',

    width: '100%',

    fontVariant: ['tabular-nums'],
  },

  statLabel: {
    color: '#A0ADBC',

    fontSize: 13,
    fontWeight: '500',
  },
});
