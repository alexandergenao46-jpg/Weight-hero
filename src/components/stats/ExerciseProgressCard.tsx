
import PressableButton from '@/components/ui/PressableButton';
import { getMuscleGroupGif } from '@/constants/muscleGroupGifs';
import { displayWeight, usePreferences } from '@/contexts/PreferencesContext';
import { getExerciseRankFromLevel } from '@/utils/rankSystem';
import { getLevelProgress } from '@/utils/xpSystem';

import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRef, useState } from 'react';

import {
  Animated,
  Platform,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

const rankGifs: Record<string, any> = {
  Bronze: require('../../../assets/progression/rank/Rank Bronze.gif'),
  Silver: require('../../../assets/progression/rank/Rank Silver.gif'),
  Gold: require('../../../assets/progression/rank/Rank Gold.gif'),
  Platinum: require('../../../assets/progression/rank/Rank Platinum.gif'),
  Diamond: require('../../../assets/progression/rank/Rank Diamond.gif'),
};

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
  onViewStats?: (exerciseId: number) => void;
  onAbout?: (exerciseId: number) => void;
};

function formatNumber(value: number) {
  if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
  return Math.round(value).toLocaleString();
}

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
  const { fontScale } = useWindowDimensions();

  const compact = cardWidth < 280;
  const scale = compact
    ? Math.min(1.25, Math.max(0.85, cardWidth / 180))
    : Math.min(1.3, Math.max(1, cardWidth / 300));

  const size = (value: number) => Math.round(value * scale);

  const cardHeight = Math.ceil(
    Math.max(
      compact ? 390 : 480,
      cardWidth * (compact ? 2.15 : 1.6),
      size(390) * Math.max(1, fontScale)
    )
  );

  const [flipped, setFlipped] = useState(false);
  const flipBusy = useRef(false);
  const animation = useRef(new Animated.Value(0)).current;

  const rank = getExerciseRankFromLevel(level);
  const theme = rankThemes[rank.name];
  const progress = getLevelProgress(xp);

  const muscleGif = getMuscleGroupGif(muscleGroup);
  const rankGif = rankGifs[rank.name];

  const accent = { color: theme.accent };
  const dark = { backgroundColor: theme.dark };
  const border = { borderColor: theme.border };

  const weight = (value: number) =>
    value > 0 ? `${displayWeight(value, unit)} ${unit}` : '--';

  const volume = (value: number) =>
    `${formatNumber(displayWeight(value, unit))} ${unit}`;

  // Original 3D flip animation
  function flipCard() {
    if (flipBusy.current) return;

    flipBusy.current = true;

    Animated.spring(animation, {
      toValue: flipped ? 0 : 180,
      friction: 8,
      tension: 10,
      useNativeDriver: Platform.OS !== 'web',
    }).start(() => {
      flipBusy.current = false;
    });

    setFlipped(current => !current);
  }

  const frontRotation = animation.interpolate({
    inputRange: [0, 180],
    outputRange: ['0deg', '180deg'],
  });

  const backRotation = animation.interpolate({
    inputRange: [0, 180],
    outputRange: ['180deg', '360deg'],
  });

  const frontOpacity = animation.interpolate({
    inputRange: [89, 90],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  const backOpacity = animation.interpolate({
    inputRange: [89, 90],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  const records = [
    { label: 'Weight PR', value: weight(weightPr) },
    { label: 'Rep PR', value: repPr || '--' },
    { label: 'Total Sets', value: totalSets },
    { label: 'Total Reps', value: totalReps },
    { label: 'Lifetime Volume', value: volume(totalVolume) },
  ];

  function muscleImage(imageSize: number, play: boolean) {
    return (
      <View style={[
        styles.muscleBox,
        border,
        dark,
        { width: imageSize, height: imageSize },
      ]}>
        {muscleGif ? (
          <Image
            source={muscleGif}
            style={styles.image}
            contentFit="contain"
            autoplay={Platform.OS === 'web' || play}
          />
        ) : (
          <Text style={[styles.bold, accent]}>
            {muscleGroup.charAt(0).toUpperCase()}
          </Text>
        )}
      </View>
    );
  }

  function flipHint(back = false) {
    return (
      <View style={styles.hint}>
        <Ionicons
          name="sync-outline"
          size={size(12)}
          color={theme.accent}
        />
        <Text style={[
          styles.hintText,
          accent,
          { fontSize: size(9) },
        ]}>
          {back ? 'FLIP BACK' : 'TAP TO FLIP'}
        </Text>
      </View>
    );
  }

  return (
    <View style={{
      width: cardWidth,
      height: cardHeight,
      position: 'relative',
    }}>

      {/* FRONT OF CARD */}
      <Animated.View
        pointerEvents={flipped ? 'none' : 'auto'}
        accessibilityElementsHidden={flipped}
        importantForAccessibility={
          flipped ? 'no-hide-descendants' : 'auto'
        }
        style={[
          styles.card,
          border,
          {
            backgroundColor: theme.background,
            opacity: frontOpacity,
            transform: [
              { perspective: 1000 },
              { rotateY: frontRotation },
            ],
          },
        ]}
      >
        <PressableButton
          onPress={flipCard}
          style={[styles.face, { padding: size(9) }]}
        >
          {/* Muscle GIF and level */}
          <View style={styles.between}>
            {muscleImage(size(36), !flipped)}

            <View style={[
              styles.levelBadge,
              { backgroundColor: theme.accent },
            ]}>
              <Text style={[
                styles.darkText,
                { fontSize: size(10) },
              ]}>
                LVL {level}
              </Text>
            </View>
          </View>

          {/* Exercise name */}
          <View style={styles.titleArea}>
            <Text
              numberOfLines={3}
              style={[
                styles.exerciseName,
                { fontSize: size(14) },
              ]}
            >
              {exerciseName}
            </Text>

            <Text style={[
              styles.bold,
              accent,
              { fontSize: size(10) },
            ]}>
              {muscleGroup}
            </Text>
          </View>

          {/* Original animated rank artwork */}
          <View style={[
            styles.artArea,
            { minHeight: size(85) },
          ]}>
            {rankGif ? (
              <Image
                source={rankGif}
                style={styles.rankImage}
                contentFit="contain"
                autoplay={Platform.OS === 'web' || !flipped}
              />
            ) : (
              <Text style={[styles.bold, accent]}>
                {rank.name}
              </Text>
            )}
          </View>

          <View style={[styles.rankLabel, dark, border]}>
            <Text style={[
              styles.bold,
              accent,
              { fontSize: size(11) },
            ]}>
              {rank.name.toUpperCase()}
            </Text>
          </View>

          {/* Original XP calculation */}
          <View style={styles.xpSection}>
            <View style={styles.between}>
              <Text style={[
                styles.bold,
                accent,
                { fontSize: size(10) },
              ]}>
                XP
              </Text>

              <Text style={[
                styles.white,
                { fontSize: size(10) },
              ]}>
                {progress.xpIntoLevel} / {progress.xpNeededForLevel}
              </Text>
            </View>

            <View style={[styles.progressTrack, dark]}>
              <View style={{
                height: '100%',
                borderRadius: 4,
                backgroundColor: theme.accent,
                width: `${Math.min(100, Math.max(0, progress.progress * 100))}%`,
              }} />
            </View>
          </View>

          {/* Front statistics */}
          <View style={[styles.frontStats, dark]}>
            <View style={styles.stat}>
              <Text style={[
                styles.statLabel,
                { fontSize: size(8) },
              ]}>
                HEAVIEST
              </Text>

              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={[
                  styles.statValue,
                  { fontSize: size(13) },
                ]}
              >
                {weight(bestWeight)}
              </Text>

              <Text style={[
                accent,
                { fontSize: size(10) },
              ]}>
                {bestReps > 0 ? `× ${bestReps}` : '—'}
              </Text>
            </View>

            <View style={[
              styles.divider,
              { backgroundColor: theme.border },
            ]} />

            <View style={styles.stat}>
              <Text style={[
                styles.statLabel,
                { fontSize: size(8) },
              ]}>
                MAX VOLUME
              </Text>

              <Text style={[
                styles.statValue,
                { fontSize: size(13) },
              ]}>
                {formatNumber(displayWeight(maxVolume, unit))}
              </Text>

              <Text style={[
                accent,
                { fontSize: size(10) },
              ]}>
                {unit}
              </Text>
            </View>
          </View>

          {flipHint()}
        </PressableButton>
      </Animated.View>

      {/* BACK OF CARD */}
      <Animated.View
        pointerEvents={flipped ? 'auto' : 'none'}
        accessibilityElementsHidden={!flipped}
        importantForAccessibility={
          !flipped ? 'no-hide-descendants' : 'auto'
        }
        style={[
          styles.card,
          border,
          {
            backgroundColor: theme.dark,
            opacity: backOpacity,
            transform: [
              { perspective: 1000 },
              { rotateY: backRotation },
            ],
          },
        ]}
      >
        <PressableButton
          onPress={flipCard}
          style={[styles.face, { padding: size(9) }]}
        >
          {/* Back header */}
          <View style={styles.row}>
            {muscleImage(size(30), flipped)}

            <View style={styles.flex}>
              <Text
                numberOfLines={2}
                style={[
                  styles.bold,
                  styles.white,
                  { fontSize: size(12) },
                ]}
              >
                {exerciseName}
              </Text>

              <Text style={[
                accent,
                { fontSize: size(9) },
              ]}>
                {rank.name} • Level {level}
              </Text>
            </View>
          </View>

          {/* Projected one-rep max */}
          <View style={[
            styles.oneRepBox,
            { backgroundColor: theme.accent },
          ]}>
            <Text style={[
              styles.darkText,
              { fontSize: size(9) },
            ]}>
              PROJECTED 1RM
            </Text>

            <Text style={[
              styles.darkText,
              { fontSize: size(22) },
            ]}>
              {weight(estimatedOneRepMax)}
            </Text>

            <Text style={[
              styles.darkText,
              { fontSize: size(8), textAlign: 'center' },
            ]}>
              {estimatedOneRepMax > 0
                ? `From ${weight(oneRepMaxWeight)} × ${oneRepMaxReps}`
                : 'Requires a 1–12 rep set'}
            </Text>
          </View>

          {/* Personal records */}
          <Text style={[
            styles.bold,
            accent,
            { fontSize: size(10), textAlign: 'center' },
          ]}>
            PERSONAL RECORDS
          </Text>

          <View style={styles.records}>
            {records.map(record => (
              <View
                key={record.label}
                style={[
                  styles.record,
                  { backgroundColor: theme.background },
                ]}
              >
                <Text style={[
                  styles.statLabel,
                  { fontSize: size(9) },
                ]}>
                  {record.label}
                </Text>

                <Text style={[
                  styles.statValue,
                  { fontSize: size(12) },
                ]}>
                  {record.value}
                </Text>
              </View>
            ))}
          </View>

          {/* XP required for next level */}
          <View style={[styles.nextLevel, border]}>
            <Text style={[
              styles.statLabel,
              { fontSize: size(9) },
            ]}>
              NEXT LEVEL
            </Text>

            <Text style={[
              styles.bold,
              accent,
              { fontSize: size(11) },
            ]}>
              {Math.max(
                0,
                progress.xpNeededForLevel - progress.xpIntoLevel
              )} XP NEEDED
            </Text>
          </View>

          {/* Original navigation callbacks */}
          <View style={styles.buttons}>
            <PressableButton
              style={[styles.button, border]}
              onPress={event => {
                event.stopPropagation();
                onAbout?.(exerciseId);
              }}
            >
              <Text style={[
                styles.bold,
                accent,
                { fontSize: size(10) },
              ]}>
                ABOUT
              </Text>
            </PressableButton>

            <PressableButton
              style={[
                styles.button,
                border,
                { backgroundColor: theme.accent },
              ]}
              onPress={event => {
                event.stopPropagation();
                onViewStats?.(exerciseId);
              }}
            >
              <Text style={[
                styles.darkText,
                { fontSize: size(10) },
              ]}>
                VIEW STATS
              </Text>
            </PressableButton>
          </View>

          {flipHint(true)}
        </PressableButton>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  borderWidth: 2,
  borderRadius: 15,
  overflow: 'hidden',
  backfaceVisibility: 'hidden',
},

  face: {
    flex: 1,
    gap: 8,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },

  between: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 5,
  },

  flex: {
    flex: 1,
    minWidth: 0,
  },

  bold: { fontWeight: '800' },
  white: { color: '#FFFFFF' },

  darkText: {
    color: '#111827',
    fontWeight: '900',
  },

  muscleBox: {
    borderWidth: 1,
    borderRadius: 8,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },

  image: {
    width: '100%',
    height: '100%',
  },

  levelBadge: {
    borderRadius: 7,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },

  titleArea: {
    alignItems: 'center',
    gap: 4,
  },

  exerciseName: {
    color: '#FFFFFF',
    fontWeight: '900',
    textAlign: 'center',
  },

  artArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },

  rankImage: {
    width: '100%',
    height: '100%',
  },

  rankLabel: {
    alignSelf: 'center',
    borderWidth: 1,
    borderRadius: 7,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },

  xpSection: {
    gap: 5,
  },

  progressTrack: {
    height: 7,
    borderRadius: 4,
    overflow: 'hidden',
  },

  frontStats: {
    flexDirection: 'row',
    borderRadius: 9,
    paddingVertical: 9,
    paddingHorizontal: 3,
  },

  stat: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 3,
  },

  statLabel: {
    color: '#B8C0CC',
    fontWeight: '700',
    textAlign: 'center',
  },

  statValue: {
    color: '#FFFFFF',
    fontWeight: '900',
    textAlign: 'center',
  },

  divider: {
    width: 1,
    opacity: 0.4,
  },

  hint: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
  },

  hintText: {
    fontWeight: '800',
  },

  oneRepBox: {
    borderRadius: 9,
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 5,
    gap: 2,
  },

  records: {
    gap: 4,
  },

  record: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 7,
    paddingVertical: 6,
    borderRadius: 6,
    gap: 5,
  },

  nextLevel: {
    borderWidth: 1,
    borderRadius: 7,
    padding: 6,
    alignItems: 'center',
    gap: 3,
  },

  buttons: {
    flexDirection: 'row',
    gap: 5,
    marginTop: 'auto',
  },

  button: {
    flex: 1,
    minWidth: 0,
    minHeight: 44,
    borderWidth: 1,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
});
