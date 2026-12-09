import PressableButton from '@/components/ui/PressableButton';
import { getMuscleGroupGif } from '@/constants/muscleGroupGifs';
import { displayWeight, usePreferences } from '@/contexts/PreferencesContext';
import { Image } from 'expo-image';
import {
  Animated, Platform, StyleSheet,
  Text, useWindowDimensions, View
} from 'react-native';

import {
  useRef,
  useState,
} from 'react';

import {
  getLevelProgress,
} from '@/utils/xpSystem';

import {
  getExerciseRankFromLevel,
} from '@/utils/rankSystem';

// ============================================
// MUSCLE GROUP GIFS
// ============================================


// ============================================
// RANK GIFS
// ============================================

const rankGifs: Record<string, any> = {
  Bronze: require('../../../assets/progression/rank/Rank Bronze.gif'),

  Silver: require('../../../assets/progression/rank/Rank Silver.gif'),

  Gold: require('../../../assets/progression/rank/Rank Gold.gif'),

  Platinum: require('../../../assets/progression/rank/Rank Platinum.gif'),

  Diamond: require('../../../assets/progression/rank/Rank Diamond.gif'),
};

// ============================================
// RANK THEMES
// ============================================

const rankThemes = {
  Bronze: {
    border: '#CD7F32',
    accent: '#D99A5B',
    background: '#2B211B',
    dark: '#17110E',
  },

  Silver: {
    border: '#C0C0C0',
    accent: '#E5E7EB',
    background: '#252A30',
    dark: '#111418',
  },

  Gold: {
    border: '#FFD700',
    accent: '#FFE66D',
    background: '#2C2817',
    dark: '#17140A',
  },
  Platinum: {
    border: '#94f4f7',
    accent: '#F3F4F6',
    background: '#212A2C',
    dark: '#0F1517',
  },

  Diamond: {
    border: '#67E8F9',
    accent: '#A5F3FC',
    background: '#172A30',
    dark: '#091519',
  },
} as const;

// ============================================
// PROPS
// ============================================

type Props = {
  cardWidth: number;
  exerciseId: number;

  exerciseName: string;
  muscleGroup: string;

  level: number;
  xp: number;

  bestWeight: number;
  bestReps: number;

  maxVolume: number;

  estimatedOneRepMax: number;
  oneRepMaxWeight: number;
  oneRepMaxReps: number;

  totalSets: number;
  totalReps: number;
  totalVolume: number;

  weightPr: number;
  repPr: number;

  onViewStats?: (
    exerciseId: number
  ) => void;

  onAbout?: (
    exerciseId: number
  ) => void;
};

// ============================================
// FORMAT LARGE NUMBERS
// ============================================

function formatNumber(
  value: number
) {
  if (value >= 1000000) {
    return `${(
      value / 1000000
    ).toFixed(1)}M`;
  }

  if (value >= 1000) {
    return `${(
      value / 1000
    ).toFixed(1)}K`;
  }

  return Math.round(
    value
  ).toLocaleString();
}

// ============================================
// CARD
// ============================================

export default function ExerciseProgressCard({
  cardWidth,
  exerciseId,

  exerciseName,
  muscleGroup,

  level,
  xp,

  bestWeight,
  bestReps,

  maxVolume,

  estimatedOneRepMax,
  oneRepMaxWeight,
  oneRepMaxReps,

  totalSets,
  totalReps,
  totalVolume,

  weightPr,
  repPr,

  onViewStats,
  onAbout,
}: Props) {
  const { unit } = usePreferences();
  const {fontScale} = useWindowDimensions();
  const compact = cardWidth < 280;
  // Scale the actual card's contents, not the full device screen.
  const cardScale = compact
    ? Math.min(1.25, Math.max(.90, cardWidth / 180))
    : Math.min(1.15, Math.max(.90, cardWidth / 345));
  const styles = scaleCardStyles(compact ? compactStyles : desktopStyles, cardScale);
  // Explicit width and height avoid Yoga deriving a wider card from aspectRatio.
  // Keep enough room for the more information-dense back face.
  const cardHeight = Math.ceil(Math.max(
    compact ? 334 : 430,
    cardWidth / (compact ? .56 : .72),
    (compact ? 334 : 430) * Math.max(1, fontScale),
  ));
  const [
    flipped,
    setFlipped,
  ] =
    useState(false);

  const flipBusy = useRef(false);
  const animation =
    useRef(
      new Animated.Value(0)
    ).current;

  const rank =
    getExerciseRankFromLevel(
      level
    );

  const theme =
    rankThemes[
      rank.name
    ];

  const levelProgress =
    getLevelProgress(
      xp
    );

  const muscleGif =
    getMuscleGroupGif(muscleGroup);

  const rankGif =
    rankGifs[
      rank.name
    ];

  // ==========================================
  // FLIP CARD
  // ==========================================

  const flipCard = () => {
    if (flipBusy.current) return;
    flipBusy.current = true;
    const nextValue =
      flipped
        ? 0
        : 180;

    Animated.spring(
      animation,
      {
        toValue:
          nextValue,

        friction: 8,

        tension: 10,

        useNativeDriver: Platform.OS !== 'web',
      }
    ).start(() => { flipBusy.current = false; });

    setFlipped(
      (current) =>
        !current
    );
  };

  const frontRotation =
    animation.interpolate({
      inputRange: [
        0,
        180,
      ],

      outputRange: [
        '0deg',
        '180deg',
      ],
    });

  const backRotation =
    animation.interpolate({
      inputRange: [
        0,
        180,
      ],

      outputRange: [
        '180deg',
        '360deg',
      ],
    });

  const frontOpacity =
    animation.interpolate({
      inputRange: [
        89,
        90,
      ],
      extrapolate: 'clamp',

      outputRange: [
        1,
        0,
      ],
    });

  const backOpacity =
    animation.interpolate({
      inputRange: [
        89,
        90,
      ],
      extrapolate: 'clamp',

      outputRange: [
        0,
        1,
      ],
    });

  return (
    <View
      style={[styles.wrapper, {width: cardWidth, height: cardHeight}]}
    >
      {/* ====================================
          FRONT
          ==================================== */}

      <Animated.View
        pointerEvents={
          flipped
            ? 'none'
            : 'auto'
        }
        style={[
          styles.card,

          {
            borderColor:
              theme.border,

            backgroundColor:
              theme.background,

            opacity:
              frontOpacity,

            transform: [
              {
                perspective:
                  1000,
              },

              {
                rotateY:
                  frontRotation,
              },
            ],
          },
        ]}
      >
        <PressableButton
          style={styles.cardPressArea}
          onPress={
            flipCard
          }
        >
          {/* ==================================
              HEADER
              ================================== */}

          <View
            style={
              styles.cardHeader
            }
          >
            {/* Muscle GIF */}

            <View
              style={[
                styles.muscleIconBox,

                {
                  borderColor:
                    theme.border,
                },
              ]}
            >
              {muscleGif ? (
                <Image
                  source={
                    muscleGif
                  }
                  style={
                    styles.muscleIcon
                  }
                  contentFit="contain"
                  autoplay={Platform.OS === 'web'}
                />
              ) : (
                <Text
                  style={[
                    styles.muscleFallback,

                    {
                      color:
                        theme.accent,
                    },
                  ]}
                >
                  {muscleGroup
                    .charAt(0)
                    .toUpperCase()}
                </Text>
              )}
            </View>

            {/* Exercise Name */}

            <View
              style={
                styles.titleArea
              }
            >
              <Text
                style={styles.exerciseName}
                numberOfLines={
                  2
                }
              >
                {
                  exerciseName
                }
              </Text>

              <Text
                style={[
                  styles.muscleGroup,

                  {
                    color:
                      theme.accent,
                  },
                ]}
              >
                {
                  muscleGroup
                }
              </Text>
            </View>

            {/* Level */}

            <View
              style={[
                styles.levelCircle,

                {
                  backgroundColor:
                    theme.accent,
                },
              ]}
            >
              <Text
                style={
                  styles.levelLabel
                }
              >
                LVL
              </Text>

              <Text
                style={
                  styles.levelNumber
                }
              >
                {level}
              </Text>
            </View>
          </View>

          {/* ==================================
              MAIN RANK ARTWORK
              ================================== */}

          <View
            style={[
              styles.artArea,

              {
                borderColor:
                  theme.border,
              },
            ]}
          >
            {rankGif ? (
              <Image
                source={
                  rankGif
                }
                style={
                  styles.rankGif
                }
                contentFit="contain"
                autoplay={Platform.OS === 'web'}
              />
            ) : (
              <Text
                style={[
                  styles.rankFallback,

                  {
                    color:
                      theme.accent,
                  },
                ]}
              >
                {
                  rank.name
                }
              </Text>
            )}

            <View
              style={[
                styles.rankLabel,

                {
                  borderColor:
                    theme.border,

                  backgroundColor:
                    theme.dark,
                },
              ]}
            >
              <Text
                style={[
                  styles.rankName,

                  {
                    color:
                      theme.accent,
                  },
                ]}
              >
                {
                  rank.name
                }
              </Text>
            </View>
          </View>

          {/* ==================================
              XP
              ================================== */}

          <View
            style={
              styles.xpSection
            }
          >
            <View
              style={
                styles.xpHeader
              }
            >
              <Text
                style={[
                  styles.xpLabel,

                  {
                    color:
                      theme.accent,
                  },
                ]}
              >
                XP
              </Text>

              <Text
                style={
                  styles.xpValue
                }
              >
                {
                  levelProgress.xpIntoLevel
                }
                {' / '}
                {
                  levelProgress.xpNeededForLevel
                }
              </Text>
            </View>

            <View
              style={
                styles.progressTrack
              }
            >
              <View
                style={[
                  styles.progressFill,

                  {
                    width: `${
                      levelProgress.progress *
                      100
                    }%`,

                    backgroundColor:
                      theme.accent,
                  },
                ]}
              />
            </View>
          </View>

          {/* ==================================
              FRONT STATS
              ================================== */}

          <View
            style={[
              styles.frontStats,

              {
                backgroundColor:
                  theme.dark,
              },
            ]}
          >
            <View
              style={
                styles.frontStat
              }
            >
              <Text
                style={
                  styles.frontStatLabel
                }
              >
                HEAVIEST
              </Text>

              <Text
                style={
                  styles.frontStatValue
                }
              >
                {bestWeight >
                0
                  ? `${displayWeight(bestWeight, unit)} ${unit}`
                  : '--'}
              </Text>

              <Text
                style={[
                  styles.frontStatSub,

                  {
                    color:
                      theme.accent,
                  },
                ]}
              >
                {bestReps >
                0
                  ? `× ${bestReps}`
                  : ''}
              </Text>
            </View>

            <View
              style={
                styles.divider
              }
            />

            <View
              style={
                styles.frontStat
              }
            >
              <Text
                style={
                  styles.frontStatLabel
                }
              >
                MAX VOLUME
              </Text>

              <Text
                style={
                  styles.frontStatValue
                }
              >
                {
                  formatNumber(displayWeight(maxVolume, unit))
                }
              </Text>

              <Text
                style={[
                  styles.frontStatSub,

                  {
                    color:
                      theme.accent,
                  },
                ]}
              >
                {unit}
              </Text>
            </View>
          </View>

          <Text
            style={
              styles.flipHint
            }
          >
            TAP TO FLIP
          </Text>
        </PressableButton>
      </Animated.View>

      {/* ====================================
          BACK
          ==================================== */}

      <Animated.View
        pointerEvents={
          flipped
            ? 'auto'
            : 'none'
        }
        style={[
          styles.card,

          {
            borderColor:
              theme.border,

            backgroundColor:
              theme.dark,

            opacity:
              backOpacity,

            transform: [
              {
                perspective:
                  1000,
              },

              {
                rotateY:
                  backRotation,
              },
            ],
          },
        ]}
      >
        <PressableButton
          style={styles.cardPressArea}
          onPress={
            flipCard
          }
        >
          {/* ==================================
              BACK HEADER
              ================================== */}

          <View
            style={
              styles.backHeader
            }
          >
            <View
              style={
                styles.backHeaderRow
              }
            >
              {muscleGif ? (
                <Image
                  source={
                    muscleGif
                  }
                  style={
                    styles.backMuscleIcon
                  }
                  contentFit="contain"
                  autoplay={Platform.OS === 'web' || flipped}
                />
              ) : null}

              <View
                style={
                  styles.backTitleArea
                }
              >
                <Text
                  style={
                    styles.backTitle
                  }
                  numberOfLines={
                    1
                  }
                >
                  {
                    exerciseName
                  }
                </Text>

                <Text
                  style={[
                    styles.backRank,

                    {
                      color:
                        theme.accent,
                    },
                  ]}
                >
                  {
                    rank.name
                  }{' '}
                  • Level{' '}
                  {level}
                </Text>
              </View>
            </View>
          </View>

          {/* ==================================
              PROJECTED 1RM
              ================================== */}

          <View
            style={[
              styles.oneRepMaxBox,

              {
                backgroundColor:
                  theme.accent,
              },
            ]}
          >
            <Text
              style={
                styles.oneRepLabel
              }
            >
              PROJECTED 1RM
            </Text>

            <Text
              style={
                styles.oneRepValue
              }
            >
              {estimatedOneRepMax >
              0
                ? `${displayWeight(estimatedOneRepMax, unit)} ${unit}`
                : '--'}
            </Text>

            <Text
              style={
                styles.oneRepSource
              }
            >
              {estimatedOneRepMax >
              0
                ? `From ${displayWeight(oneRepMaxWeight, unit)} ${unit} × ${oneRepMaxReps}`
                : 'Requires a 1–12 rep set'}
            </Text>
          </View>

          {/* ==================================
              DETAILED STATS
              ================================== */}

          <View
            style={
              styles.statGrid
            }
          >
            <View
              style={
                styles.backStat
              }
            >
              <Text
                style={
                  styles.backStatLabel
                }
              >
                Weight PR
              </Text>

              <Text
                style={
                  styles.backStatValue
                }
              >
                {weightPr >
                0
                  ? `${displayWeight(weightPr, unit)} ${unit}`
                  : '--'}
              </Text>
            </View>

            <View
              style={
                styles.backStat
              }
            >
              <Text
                style={
                  styles.backStatLabel
                }
              >
                Rep PR
              </Text>

              <Text
                style={
                  styles.backStatValue
                }
              >
                {repPr ||
                  '--'}
              </Text>
            </View>

            <View
              style={
                styles.backStat
              }
            >
              <Text
                style={
                  styles.backStatLabel
                }
              >
                Total Sets
              </Text>

              <Text
                style={
                  styles.backStatValue
                }
              >
                {
                  totalSets
                }
              </Text>
            </View>

            <View
              style={
                styles.backStat
              }
            >
              <Text
                style={
                  styles.backStatLabel
                }
              >
                Total Reps
              </Text>

              <Text
                style={
                  styles.backStatValue
                }
              >
                {
                  totalReps
                }
              </Text>
            </View>

            <View
              style={[
                styles.backStat,

                styles.fullStat,
              ]}
            >
              <Text
                style={
                  styles.backStatLabel
                }
              >
                Lifetime Volume
              </Text>

              <Text
                style={
                  styles.backStatValue
                }
              >
                {
                  formatNumber(displayWeight(totalVolume, unit))
                }{' '}
                {unit}
              </Text>
            </View>
          </View>

          {/* ==================================
              NEXT LEVEL
              ================================== */}

          <View
            style={[
              styles.nextLevelBox,

              {
                borderColor:
                  theme.border,
              },
            ]}
          >
            <Text
              style={
                styles.nextLevelLabel
              }
            >
              NEXT LEVEL
            </Text>

            <Text
              style={[
                styles.nextLevelValue,

                {
                  color:
                    theme.accent,
                },
              ]}
            >
              {Math.max(
                0,

                levelProgress.xpNeededForLevel -
                  levelProgress.xpIntoLevel
              )}{' '}
              XP NEEDED
            </Text>
          </View>

          {/* ==================================
              BUTTONS
              ================================== */}

          <View
            style={
              styles.buttonRow
            }
          >
            <PressableButton
              style={[
                styles.secondaryButton,

                {
                  borderColor:
                    theme.border,
                },
              ]}
              onPress={(
                event
              ) => {
                event.stopPropagation();

                onAbout?.(
                  exerciseId
                );
              }}
            >
              <Text
                style={[
                  styles.secondaryButtonText,

                  {
                    color:
                      theme.accent,
                  },
                ]}
              >
                ABOUT
              </Text>
            </PressableButton>

            <PressableButton
              style={[
                styles.primaryButton,

                {
                  backgroundColor:
                    theme.accent,
                },
              ]}
              onPress={(
                event
              ) => {
                event.stopPropagation();

                onViewStats?.(
                  exerciseId
                );
              }}
            >
              <Text
                style={
                  styles.primaryButtonText
                }
              >
                VIEW STATS
              </Text>
            </PressableButton>
          </View>

          <Text
            style={
              styles.flipHint
            }
          >
            TAP TO FLIP BACK
          </Text>
        </PressableButton>
      </Animated.View>
    </View>
  );
}

// ============================================
// STYLES
// ============================================

const desktopStyles =
  StyleSheet.create({
    wrapper: {
      position:
        'relative',
    },

    card: {
      position:
        'absolute',

      top: 0,
      left: 0,
      right: 0,
      bottom: 0,

      borderRadius:
        16,

      borderWidth:
        3,

      overflow:
        'hidden',

      backfaceVisibility:
        'hidden',
    },

    cardPressArea: {
      flex: 1,

      padding: 13,
    },

    // ========================================
    // HEADER
    // ========================================

    cardHeader: {
      flexDirection:
        'row',

      alignItems:
        'center',

      minHeight:
        54,
    },

    muscleIconBox: {
      width:
        48,

      height:
        48,

      borderRadius:
        10,

      borderWidth:
        1,

      backgroundColor:
        '#282828',

      overflow:
        'hidden',

      alignItems:
        'center',

      justifyContent:
        'center',

      marginRight:
        9,
    },

    muscleIcon: {
      width:
        '100%',

      height:
        '100%',
    },

    muscleFallback: {
      fontSize:
        20,

      fontWeight:
        '900',
    },

    titleArea: {
      flex: 1,

      paddingRight:
        8,
    },

    exerciseName: {
      color:
        '#FFFFFF',

      fontSize:
        16,

      fontWeight:
        '900',
    },

    muscleGroup: {
      fontSize:
        10,

      fontWeight:
        '800',

      marginTop:
        2,
    },

    levelCircle: {
      width:
        44,

      height:
        44,

      borderRadius:
        22,

      alignItems:
        'center',

      justifyContent:
        'center',
    },

    levelLabel: {
      color:
        '#111827',

      fontSize:
        7,

      fontWeight:
        '900',
    },

    levelNumber: {
      color:
        '#111827',

      fontSize:
        17,

      fontWeight:
        '900',
    },

    // ========================================
    // MAIN RANK ART
    // ========================================

    artArea: {
      flex: 1,

      minHeight:
        125,

      backgroundColor:
        '#282828',

      borderRadius:
        10,

      borderWidth:
        2,

      alignItems:
        'center',

      justifyContent:
        'center',

      marginVertical:
        10,

      overflow:
        'hidden',

      position:
        'relative',
    },

    rankGif: {
      width:
        '92%',

      height:
        '92%',
    },

    rankFallback: {
      fontSize:
        30,

      fontWeight:
        '900',

      textTransform:
        'uppercase',
    },

    rankLabel: {
      position:
        'absolute',

      bottom:
        7,

      borderWidth:
        1,

      borderRadius:
        8,

      paddingHorizontal:
        10,

      paddingVertical:
        4,
    },

    rankName: {
      fontSize:
        10,

      fontWeight:
        '900',

      textTransform:
        'uppercase',
    },

    // ========================================
    // XP
    // ========================================

    xpSection: {
      marginBottom:
        12,
    },

    xpHeader: {
      flexDirection:
        'row',

      justifyContent:
        'space-between',

      alignItems:
        'center',

      marginBottom:
        5,
    },

    xpLabel: {
      fontSize:
        10,

      fontWeight:
        '900',
    },

    xpValue: {
      color:
        '#FFFFFF',

      fontSize:
        10,

      fontWeight:
        '800',
    },

    progressTrack: {
      height:
        7,

      backgroundColor:
        '#374151',

      borderRadius:
        4,

      overflow:
        'hidden',
    },

    progressFill: {
      height:
        '100%',
    },

    // ========================================
    // FRONT STATS
    // ========================================

    frontStats: {
      flexDirection:
        'row',

      borderRadius:
        10,

      paddingVertical:
        10,

      marginTop:
        'auto',
    },

    frontStat: {
      flex: 1,

      alignItems:
        'center',
    },

    frontStatLabel: {
      color:
        '#9CA3AF',

      fontSize:
        8,

      fontWeight:
        '800',
    },

    frontStatValue: {
      color:
        '#FFFFFF',

      fontSize:
        15,

      fontWeight:
        '900',

      marginTop:
        3,
    },

    frontStatSub: {
      fontSize:
        9,

      fontWeight:
        '800',
    },

    divider: {
      width:
        1,

      backgroundColor:
        '#374151',
    },

    // ========================================
    // BACK
    // ========================================

    backHeader: {
      borderBottomWidth:
        1,

      borderBottomColor:
        '#374151',

      paddingBottom:
        8,

      marginBottom:
        9,
    },

    backHeaderRow: {
      flexDirection:
        'row',

      alignItems:
        'center',
    },

    backMuscleIcon: {
      width:
        35,

      height:
        35,

      marginRight:
        8,
    },

    backTitleArea: {
      flex: 1,
    },

    backTitle: {
      color:
        '#FFFFFF',

      fontSize:
        15,

      fontWeight:
        '900',
    },

    backRank: {
      fontSize:
        9,

      fontWeight:
        '800',

      marginTop:
        2,
    },

    // ========================================
    // 1RM
    // ========================================

    oneRepMaxBox: {
      borderRadius:
        10,

      alignItems:
        'center',

      paddingVertical:
        9,

      marginBottom:
        9,
    },

    oneRepLabel: {
      color:
        '#111827',

      fontSize:
        8,

      fontWeight:
        '900',
    },

    oneRepValue: {
      color:
        '#111827',

      fontSize:
        23,

      fontWeight:
        '900',
    },

    oneRepSource: {
      color:
        '#374151',

      fontSize:
        8,

      fontWeight:
        '700',
    },

    // ========================================
    // DETAILED STATS
    // ========================================

    statGrid: {
      flexDirection:
        'row',

      flexWrap:
        'wrap',

      gap:
        6,
    },

    backStat: {
      width:
        '48%',

      backgroundColor:
        '#1E293B',

      borderRadius:
        7,

      padding:
        7,
    },

    fullStat: {
      width:
        '100%',
    },

    backStatLabel: {
      color:
        '#9CA3AF',

      fontSize:
        8,

      fontWeight:
        '700',
    },

    backStatValue: {
      color:
        '#FFFFFF',

      fontSize:
        12,

      fontWeight:
        '900',

      marginTop:
        2,
    },

    // ========================================
    // NEXT LEVEL
    // ========================================

    nextLevelBox: {
      marginTop:
        8,

      padding:
        7,

      borderWidth:
        1,

      borderRadius:
        7,
    },

    nextLevelLabel: {
      color:
        '#9CA3AF',

      fontSize:
        7,

      fontWeight:
        '900',
    },

    nextLevelValue: {
      fontSize:
        10,

      fontWeight:
        '900',

      marginTop:
        2,
    },

    // ========================================
    // BUTTONS
    // ========================================

    buttonRow: {
      flexDirection:
        'row',

      gap:
        6,

      marginTop:
        'auto',
    },

    secondaryButton: {
      flex: 1,

      borderWidth:
        1,

      borderRadius:
        7,

      paddingVertical:
        8,

      alignItems:
        'center',
    },

    secondaryButtonText: {
      fontSize:
        9,

      fontWeight:
        '900',
    },

    primaryButton: {
      flex: 1,

      borderRadius:
        7,

      paddingVertical:
        8,

      alignItems:
        'center',
    },

    primaryButtonText: {
      color:
        '#111827',

      fontSize:
        9,

      fontWeight:
        '900',
    },

    // ========================================
    // FLIP TEXT
    // ========================================

    flipHint: {
      color:
        '#6B7280',

      fontSize:
        7,

      fontWeight:
        '800',

      textAlign:
        'center',

      marginTop:
        7,
    },
  });

// Preserve the desktop style; only compact cards use these overrides.
const compactStyles = StyleSheet.create({
  ...desktopStyles,
  card: { ...desktopStyles.card, borderWidth: 2, borderRadius: 10 },
  cardPressArea: { ...desktopStyles.cardPressArea, padding: 6 },
  cardHeader: { ...desktopStyles.cardHeader, minHeight: 40 },
  muscleIconBox: { ...desktopStyles.muscleIconBox, width: 26, height: 26, marginRight: 4, borderRadius: 5, flexShrink: 0 },
  muscleFallback: { ...desktopStyles.muscleFallback, fontSize: 13 },
  titleArea: { ...desktopStyles.titleArea, minWidth: 0, paddingRight: 3 },
  exerciseName: { ...desktopStyles.exerciseName, fontSize: 11 },
  muscleGroup: { ...desktopStyles.muscleGroup, fontSize: 9 },
  levelCircle: { ...desktopStyles.levelCircle, width: 26, height: 26, borderRadius: 13, flexShrink: 0 },
  levelLabel: { ...desktopStyles.levelLabel, fontSize: 6 },
  levelNumber: { ...desktopStyles.levelNumber, fontSize: 12 },
  artArea: { ...desktopStyles.artArea, minHeight: 75, marginVertical: 6, borderWidth: 1, borderRadius: 6 },
  rankLabel: { ...desktopStyles.rankLabel, bottom: 4, paddingHorizontal: 6, paddingVertical: 2 },
  rankName: { ...desktopStyles.rankName, fontSize: 8 },
  xpSection: { ...desktopStyles.xpSection, marginBottom: 6 },
  xpHeader: { ...desktopStyles.xpHeader, marginBottom: 3 },
  xpLabel: { ...desktopStyles.xpLabel, fontSize: 9 },
  xpValue: { ...desktopStyles.xpValue, fontSize: 9 },
  progressTrack: { ...desktopStyles.progressTrack, height: 5 },
  frontStats: { ...desktopStyles.frontStats, paddingVertical: 5, borderRadius: 6 },
  frontStat: { ...desktopStyles.frontStat, minWidth: 0 },
  frontStatLabel: { ...desktopStyles.frontStatLabel, fontSize: 8, textAlign: 'center' },
  frontStatValue: { ...desktopStyles.frontStatValue, fontSize: 11, textAlign: 'center' },
  frontStatSub: { ...desktopStyles.frontStatSub, fontSize: 8 },
  backHeader: { ...desktopStyles.backHeader, paddingBottom: 4, marginBottom: 5 },
  backMuscleIcon: { ...desktopStyles.backMuscleIcon, width: 24, height: 24, marginRight: 4 },
  backTitleArea: { ...desktopStyles.backTitleArea, minWidth: 0 },
  backTitle: { ...desktopStyles.backTitle, fontSize: 11 },
  backRank: { ...desktopStyles.backRank, fontSize: 8 },
  oneRepMaxBox: { ...desktopStyles.oneRepMaxBox, paddingVertical: 4, marginBottom: 5 },
  oneRepValue: { ...desktopStyles.oneRepValue, fontSize: 17 },
  statGrid: { ...desktopStyles.statGrid, gap: 4 },
  backStat: { ...desktopStyles.backStat, padding: 4, minWidth: 0 },
  backStatValue: { ...desktopStyles.backStatValue, fontSize: 10 },
  nextLevelBox: { ...desktopStyles.nextLevelBox, marginTop: 5, padding: 4 },
  buttonRow: { ...desktopStyles.buttonRow, gap: 4 },
  secondaryButton: { ...desktopStyles.secondaryButton, paddingVertical: 6, minWidth: 0, minHeight: 40, justifyContent: 'center' },
  primaryButton: { ...desktopStyles.primaryButton, paddingVertical: 6, minWidth: 0, minHeight: 40, justifyContent: 'center' },
  secondaryButtonText: { ...desktopStyles.secondaryButtonText, fontSize: 8, textAlign: 'center' },
  primaryButtonText: { ...desktopStyles.primaryButtonText, fontSize: 8, textAlign: 'center' },
  flipHint: { ...desktopStyles.flipHint, marginTop: 4 },
});

// Keep percentages, flex values, borders and animation geometry unchanged.
const scalableCardProperties = new Set(['fontSize','width','height','minHeight','padding','paddingVertical','paddingHorizontal','paddingRight','paddingBottom','marginRight','marginTop','marginBottom','marginVertical','borderRadius','gap','bottom']);
function scaleCardStyles<T extends object>(base:T, factor:number):T {
  return Object.fromEntries(Object.entries(base).map(([name,raw])=>{
    const style={...raw} as Record<string,unknown>;
    for(const [key,value] of Object.entries(style)){
      if(typeof value!=='number'||!scalableCardProperties.has(key))continue;
      if(key==='bottom'&&name==='card')continue;
      if(key==='width'&&name==='divider')continue;
      if(key==='minHeight'&&(name==='secondaryButton'||name==='primaryButton'))continue;
      style[key]=key==='fontSize'?Math.max(7,Math.round(value*factor)):Math.round(value*factor);
    }
    return [name,style];
  })) as T;
}
