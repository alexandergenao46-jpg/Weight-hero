import { useAppStyles } from '@/hooks/use-app-styles';
import { usePreferences, displayWeight } from '@/contexts/PreferencesContext';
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

type Props = {
  data:
    ProgressPoint[];
};

export default function VolumeLineChart({
  data,
}: Props) {
  const styles = useAppStyles(baseStyles);
  const { unit } = usePreferences();
  const formatDisplayVolume = (value: number) => formatVolume(displayWeight(value, unit));
  const {
    width:
      screenWidth,
  } =
    useWindowDimensions();

  const canvasHeight =
    190;

  const topPadding =
    25;

  const bottomPadding =
    35;

  const usableHeight =
    canvasHeight -
    topPadding -
    bottomPadding;

  const rawMaxVolume =
    data.length > 0
      ? Math.max(
          ...data.map(
            (point) =>
              point.volume
          )
        )
      : 0;

  const maxVolume =
    Math.max(
      rawMaxVolume,
      1
    );

  const availableWidth =
    Math.max(
      screenWidth - 130,
      300
    );

  const graphWidth =
    data.length <= 7
      ? availableWidth
      : Math.max(
          availableWidth,

          30 +
            (data.length -
              1) *
              55
        );

  const spacing =
    data.length > 1
      ? (graphWidth -
          30) /
        (data.length -
          1)
      : 0;

  const points =
    data.map(
      (
        point,
        index
      ) => {
        const x =
          data.length === 1
            ? graphWidth /
              2
            : 15 +
              index *
                spacing;

        const percentage =
          point.volume /
          maxVolume;

        const y =
          topPadding +
          usableHeight *
            (1 -
              percentage);

        return {
          ...point,
          x,
          y,
        };
      }
    );

  return (
    <View
      style={
        styles.chartCard
      }
    >
      <Text
        style={
          styles.chartTitle
        }
      >
        Overall Volume
      </Text>

      <Text
        style={
          styles.chartSubtitle
        }
      >
        Total weight × reps per day ({unit})
      </Text>

      <View
        style={
          styles.chartBody
        }
      >
        <View
          style={
            styles.yAxis
          }
        >
          <Text
            style={
              styles.axisText
            }
          >
            {formatDisplayVolume(
              rawMaxVolume
            )}
          </Text>

          <Text
            style={
              styles.axisText
            }
          >
            {formatDisplayVolume(
              Math.round(
                rawMaxVolume /
                  2
              )
            )}
          </Text>

          <Text
            style={
              styles.axisText
            }
          >
            0
          </Text>
        </View>

        <ScrollView
          horizontal

          showsHorizontalScrollIndicator={
            false
          }
        >
          <View
            style={{
              width:
                graphWidth,

              height:
                canvasHeight,

              position:
                'relative',
            }}
          >
            <View
              style={[
                styles.gridLine,

                {
                  top:
                    topPadding,
                },
              ]}
            />

            <View
              style={[
                styles.gridLine,

                {
                  top:
                    topPadding +
                    usableHeight /
                      2,
                },
              ]}
            />

            <View
              style={[
                styles.gridLine,

                {
                  top:
                    topPadding +
                    usableHeight,
                },
              ]}
            />

            {points
              .slice(
                0,
                -1
              )
              .map(
                (
                  point,
                  index
                ) => {
                  const next =
                    points[
                      index +
                        1
                    ];

                  const dx =
                    next.x -
                    point.x;

                  const dy =
                    next.y -
                    point.y;

                  const length =
                    Math.sqrt(
                      dx * dx +
                        dy * dy
                    );

                  const angle =
                    Math.atan2(
                      dy,
                      dx
                    ) *
                    (180 /
                      Math.PI);

                  const left =
                    (point.x +
                      next.x) /
                      2 -
                    length /
                      2;

                  const top =
                    (point.y +
                      next.y) /
                      2 -
                    1.5;

                  return (
                    <View
                      key={`line-${point.date}`}
                      style={[
                        styles.lineSegment,

                        {
                          width:
                            length,

                          left,

                          top,

                          transform:
                            [
                              {
                                rotate: `${angle}deg`,
                              },
                            ],
                        },
                      ]}
                    />
                  );
                }
              )}

            {points.map(
              (point) => (
                <View
                  key={
                    point.date
                  }
                >
                  <View
                    style={[
                      styles.point,

                      {
                        left:
                          point.x -
                          6,

                        top:
                          point.y -
                          6,
                      },
                    ]}
                  />

                  {point.volume >
                    0 &&
                  data.length <=
                    10 ? (
                    <Text
                      style={[
                        styles.pointValue,

                        {
                          left:
                            point.x -
                            30,

                          top:
                            Math.max(
                              0,

                              point.y -
                                25
                            ),
                        },
                      ]}
                    >
                      {formatDisplayVolume(
                        point.volume
                      )}
                    </Text>
                  ) : null}

                  <Text
                    style={[
                      styles.dateLabel,

                      {
                        left:
                          point.x -
                          25,

                        top:
                          canvasHeight -
                          23,
                      },
                    ]}
                  >
                    {getShortDate(
                      point.date
                    )}
                  </Text>
                </View>
              )
            )}
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

const baseStyles =
  StyleSheet.create({
    chartCard: {
      backgroundColor:
        '#1E293B',

      borderRadius: 14,

      padding: 16,

      marginBottom: 30,
    },

    chartTitle: {
      color: '#FFFFFF',

      fontSize: 21,

      fontWeight: '900',
    },

    chartSubtitle: {
      color: '#9CA3AF',

      fontSize: 12,

      marginTop: 3,

      marginBottom: 15,
    },

    chartBody: {
      flexDirection: 'row',
    },

    yAxis: {
      width: 50,

      height: 155,

      justifyContent:
        'space-between',

      paddingTop: 15,

      paddingBottom: 7,
    },

    axisText: {
      color: '#9CA3AF',

      fontSize: 10,

      textAlign: 'right',

      paddingRight: 6,
    },

    gridLine: {
      position: 'absolute',

      left: 0,

      right: 0,

      height: 1,

      backgroundColor:
        '#374151',
    },

    lineSegment: {
      position: 'absolute',

      height: 3,

      borderRadius: 2,

      backgroundColor:
        '#BCF16E',
    },

    point: {
      position: 'absolute',

      width: 12,

      height: 12,

      borderRadius: 6,

      backgroundColor:
        '#BCF16E',

      borderWidth: 2,

      borderColor:
        '#FFFFFF',
    },

    pointValue: {
      position: 'absolute',

      width: 60,

      color: '#FFFFFF',

      fontSize: 10,

      fontWeight: '700',

      textAlign: 'center',
    },

    dateLabel: {
      position: 'absolute',

      width: 50,

      color: '#9CA3AF',

      fontSize: 10,

      textAlign: 'center',
    },
  });