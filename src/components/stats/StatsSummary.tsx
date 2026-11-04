import type {
    SummaryStats,
} from '@/types/workoutHistory';

import {
    StyleSheet,
    Text,
    View,
} from 'react-native';

type Props = {
  stats:
    SummaryStats;
};

export default function StatsSummary({
  stats,
}: Props) {
  return (
    <View
      style={
        styles.statsGrid
      }
    >
      <View
        style={
          styles.statCard
        }
      >
        <Text
          style={
            styles.statNumber
          }
        >
          {
            stats.workouts
          }
        </Text>

        <Text
          style={
            styles.statLabel
          }
        >
          Workouts
        </Text>
      </View>

      <View
        style={
          styles.statCard
        }
      >
        <Text
          style={
            styles.statNumber
          }
        >
          {stats.sets}
        </Text>

        <Text
          style={
            styles.statLabel
          }
        >
          Sets
        </Text>
      </View>

      <View
        style={
          styles.statCard
        }
      >
        <Text
          style={
            styles.statNumber
          }
        >
          {stats.reps}
        </Text>

        <Text
          style={
            styles.statLabel
          }
        >
          Reps
        </Text>
      </View>

      <View
        style={
          styles.statCard
        }
      >
        <Text
          style={
            styles.statNumber
          }
        >
          {stats.volume.toLocaleString()}
        </Text>

        <Text
          style={
            styles.statLabel
          }
        >
          Volume (lb)
        </Text>
      </View>
    </View>
  );
}

const styles =
  StyleSheet.create({
    statsGrid: {
      flexDirection: 'row',

      flexWrap: 'wrap',

      gap: 12,

      marginBottom: 28,
    },

    statCard: {
      flexBasis: '45%',

      flexGrow: 1,

      backgroundColor:
        '#BCF16E',

      borderRadius: 12,

      padding: 18,

      alignItems: 'center',
    },

    statNumber: {
      color: '#1E293B',

      fontSize: 26,

      fontWeight: '900',
    },

    statLabel: {
      color: '#333333',

      fontSize: 13,

      fontWeight: '700',

      marginTop: 3,
    },
  });