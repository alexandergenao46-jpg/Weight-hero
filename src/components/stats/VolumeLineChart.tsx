
import { useDashboard } from '@/components/ui/Dashboard';

import {
  displayWeight,
  usePreferences,
} from '@/contexts/PreferencesContext';

import type {
  ProgressPoint,
} from '@/types/workoutHistory';

import {
  formatVolume,
  getShortDate,
} from '@/utils/workoutStats';

import {
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';

type Props = {
  data: ProgressPoint[];
};

export default function VolumeLineChart({
  data,
}: Props) {
  const { colors, contentWidth } = useDashboard();
  const { unit } = usePreferences();

  const { width: screenWidth } =
    useWindowDimensions();

  const [measuredWidth, setMeasuredWidth] =
    useState(0);

  // ============================================
  // VOLUME FORMATTING
  // ============================================

  const formatDisplayVolume = (value: number) =>
    formatVolume(displayWeight(value, unit));

  const totalVolume = data.reduce(
    (total, point) => total + point.volume,
    0
  );

  const rawMaxVolume =
    data.length > 0
      ? Math.max(
          ...data.map(point => point.volume)
        )
      : 0;

  const maxVolume = Math.max(
    rawMaxVolume,
    1
  );

  // ============================================
  // GRAPH DIMENSIONS
  // ============================================

  const canvasHeight = 210;

  const topPadding = 28;
  const bottomPadding = 36;

  const usableHeight =
    canvasHeight -
    topPadding -
    bottomPadding;

  const estimatedWidth = Math.max(
    100,
    Math.min(
      screenWidth * 0.94,
      contentWidth
    ) - 82
  );

  const availableWidth =
    measuredWidth > 0
      ? measuredWidth
      : estimatedWidth;

  const edgePadding = 28;

  const graphWidth = Math.max(
    availableWidth,
    edgePadding * 2 +
      Math.max(data.length - 1, 0) * 42
  );

  const spacing =
    data.length > 1
      ? (graphWidth - edgePadding * 2) /
        (data.length - 1)
      : 0;

  // ============================================
  // GRAPH POINTS
  // ============================================

  const points = data.map(
    (point, index) => {
      const x =
        data.length === 1
          ? graphWidth / 2
          : edgePadding +
            index * spacing;

      const percentage =
        point.volume / maxVolume;

      const y =
        topPadding +
        usableHeight *
          (1 - percentage);

      return {
        ...point,
        x,
        y,
      };
    }
  );

  const gridLevels = [
    1,
    0.75,
    0.5,
    0.25,
    0,
  ];

  const labelInterval = Math.max(
    1,
    Math.ceil(65 / Math.max(spacing, 1))
  );

  // ============================================
  // CHART
  // ============================================

  return (
    <View
      style={[
        styles.chartCard,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
      ]}
    >
      {/* Chart header */}

      <View style={styles.header}>
        <View
          style={[
            styles.iconContainer,
            {
              backgroundColor: colors.inner,
            },
          ]}
        >
          <Ionicons
            name="trending-up-outline"
            size={23}
            color={colors.accent}
          />
        </View>

        <View style={styles.headerText}>
          <Text
            style={[
              styles.chartTitle,
              { color: colors.text },
            ]}
          >
            Workout Volume
          </Text>

          <Text
            style={[
              styles.chartSubtitle,
              { color: colors.muted },
            ]}
          >
            Total weight × reps per day
          </Text>
        </View>
      </View>

      {/* Total volume */}

      <View style={styles.volumeSection}>
        <Text
          style={[
            styles.volumeLabel,
            { color: colors.muted },
          ]}
        >
          Total volume
        </Text>

        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.65}
          style={[
            styles.totalVolume,
            { color: colors.accent },
          ]}
        >
          {displayWeight(
            totalVolume,
            unit
          ).toLocaleString()}{' '}
          {unit}
        </Text>
      </View>

      {/* Divider */}

      <View
        style={[
          styles.divider,
          {
            backgroundColor: colors.border,
          },
        ]}
      />

      {data.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons
            name="stats-chart-outline"
            size={32}
            color={colors.muted}
          />

          <Text
            style={[
              styles.emptyTitle,
              { color: colors.text },
            ]}
          >
            No workout data yet
          </Text>

          <Text
            style={[
              styles.emptyText,
              { color: colors.muted },
            ]}
          >
            Complete a workout to start
            tracking your lifting volume.
          </Text>
        </View>
      ) : (
        <View style={styles.chartBody}>
          {/* Y-axis */}

          <View
            style={[
              styles.yAxis,
              {
                height: canvasHeight,
              },
            ]}
          >
            {gridLevels.map(level => (
              <Text
                key={level}
                numberOfLines={1}
                adjustsFontSizeToFit
                style={[
                  styles.axisText,
                  {
                    color: colors.muted,

                    top:
                      topPadding +
                      usableHeight *
                        (1 - level) -
                      7,
                  },
                ]}
              >
                {formatDisplayVolume(
                  Math.round(
                    maxVolume * level
                  )
                )}
              </Text>
            ))}
          </View>

          {/* Horizontally scrollable graph */}

          <View
            style={styles.graphContainer}
            onLayout={event => {
              const width =
                event.nativeEvent.layout.width;

              setMeasuredWidth(width);
            }}
          >
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              nestedScrollEnabled
            >
              <View
                style={{
                  width: graphWidth,
                  height: canvasHeight,
                  position: 'relative',
                }}
              >
                {/* Grid lines */}

                {gridLevels.map(level => (
                  <View
                    key={`grid-${level}`}
                    style={[
                      styles.gridLine,
                      {
                        borderColor:
                          colors.border,

                        top:
                          topPadding +
                          usableHeight *
                            (1 - level),
                      },
                    ]}
                  />
                ))}

                {/* Connecting lines */}

                {points
                  .slice(0, -1)
                  .map((point, index) => {
                    const next =
                      points[index + 1];

                    const dx =
                      next.x - point.x;

                    const dy =
                      next.y - point.y;

                    const length = Math.sqrt(
                      dx * dx + dy * dy
                    );

                    const angle =
                      Math.atan2(dy, dx) *
                      (180 / Math.PI);

                    const left =
                      (point.x + next.x) /
                        2 -
                      length / 2;

                    const top =
                      (point.y + next.y) /
                        2 -
                      1.5;

                    return (
                      <View
                        key={`line-${index}`}
                        style={[
                          styles.lineSegment,
                          {
                            backgroundColor:
                              colors.accent,

                            width: length,

                            left,
                            top,

                            transform: [
                              {
                                rotate:
                                  `${angle}deg`,
                              },
                            ],
                          },
                        ]}
                      />
                    );
                  })}

                {/* Graph points and dates */}

                {points.map(
                  (point, index) => (
                    <View
                      key={`${point.date}-${index}`}
                      style={
                        StyleSheet.absoluteFill
                      }
                      pointerEvents="none"
                    >
                      <View
                        style={[
                          styles.point,
                          {
                            backgroundColor:
                              colors.accent,

                            borderColor:
                              colors.surface,

                            left: point.x - 5,
                            top: point.y - 5,
                          },
                        ]}
                      />

                      {/* Individual point value */}

                      {point.volume > 0 &&
                        data.length <= 10 &&
                        (
                          index %
                            labelInterval ===
                            0 ||
                          index ===
                            points.length - 1
                        ) && (
                          <Text
                            style={[
                              styles.pointValue,
                              {
                                color:
                                  colors.text,

                                left:
                                  point.x - 28,

                                top: Math.max(
                                  0,
                                  point.y - 23
                                ),
                              },
                            ]}
                          >
                            {formatDisplayVolume(
                              point.volume
                            )}
                          </Text>
                        )}

                      {/* Date label */}

                      {(
                        data.length === 1 ||
                        index %
                          labelInterval ===
                          0 ||
                        index ===
                          points.length - 1
                      ) && (
                        <Text
                          style={[
                            styles.dateLabel,
                            {
                              color:
                                colors.muted,

                              left:
                                point.x - 27,

                              top:
                                canvasHeight -
                                24,
                            },
                          ]}
                        >
                          {getShortDate(
                            point.date
                          )}
                        </Text>
                      )}
                    </View>
                  )
                )}
              </View>
            </ScrollView>
          </View>
        </View>
      )}

      {/* Graph footer */}

      {data.length > 0 && (
        <View style={styles.footer}>
          <View
            style={[
              styles.legendDot,
              {
                backgroundColor:
                  colors.accent,
              },
            ]}
          />

          <Text
            style={[
              styles.footerText,
              { color: colors.muted },
            ]}
          >
            Daily lifting volume ({unit})
          </Text>

          {graphWidth > availableWidth && (
            <View style={styles.scrollHint}>
              <Ionicons
                name="swap-horizontal-outline"
                size={14}
                color={colors.muted}
              />

              <Text
                style={[
                  styles.footerText,
                  { color: colors.muted },
                ]}
              >
                Swipe
              </Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
  chartCard: {
    backgroundColor: '#1B2835',

    borderWidth: 1,
    borderColor: '#334456',
    borderRadius: 18,

    padding: 14,
    gap: 12,

    marginBottom: 8,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',

    gap: 10,
  },

  iconContainer: {
    width: 42,
    height: 42,

    borderRadius: 12,

    alignItems: 'center',
    justifyContent: 'center',
  },

  headerText: {
    flex: 1,
    minWidth: 0,

    gap: 3,
  },

  chartTitle: {
    fontSize: 19,
    fontWeight: '800',
  },

  chartSubtitle: {
    fontSize: 12,
    fontWeight: '400',
  },

  volumeSection: {
    gap: 4,

    paddingTop: 4,
  },

  volumeLabel: {
    fontSize: 12,
    fontWeight: '500',
  },

  totalVolume: {
    fontSize: 28,
    fontWeight: '800',

    fontVariant: ['tabular-nums'],
  },

  divider: {
    height: 1,
    width: '100%',
  },

  chartBody: {
    flexDirection: 'row',

    alignItems: 'flex-start',
  },

  yAxis: {
    width: 42,

    position: 'relative',
  },

  axisText: {
    position: 'absolute',

    width: '100%',

    fontSize: 10,

    textAlign: 'right',

    paddingRight: 6,
  },

  graphContainer: {
    flex: 1,
    minWidth: 0,
  },

  gridLine: {
    position: 'absolute',

    left: 0,
    right: 0,

    borderTopWidth: 1,
    borderStyle: 'dashed',
  },

  lineSegment: {
    position: 'absolute',

    height: 3,
    borderRadius: 2,
  },

  point: {
    position: 'absolute',

    width: 10,
    height: 10,

    borderRadius: 5,
    borderWidth: 2,
  },

  pointValue: {
    position: 'absolute',

    width: 56,

    fontSize: 10,
    fontWeight: '700',

    textAlign: 'center',
  },

  dateLabel: {
    position: 'absolute',

    width: 54,

    fontSize: 10,

    textAlign: 'center',
  },

  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',

    gap: 6,
  },

  legendDot: {
    width: 8,
    height: 8,

    borderRadius: 4,
  },

  footerText: {
    fontSize: 11,
    fontWeight: '500',
  },

  scrollHint: {
    marginLeft: 'auto',

    flexDirection: 'row',
    alignItems: 'center',

    gap: 4,
  },

  emptyState: {
    minHeight: 150,

    alignItems: 'center',
    justifyContent: 'center',

    gap: 10,

    padding: 16,
  },

  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',

    textAlign: 'center',
  },

  emptyText: {
    fontSize: 12,

    textAlign: 'center',
    lineHeight: 18,
  },
});
