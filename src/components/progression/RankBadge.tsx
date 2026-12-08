import { useAppStyles } from '@/hooks/use-app-styles';
import { Image } from 'expo-image';

import {
    StyleSheet,
    Text,
    View,
} from 'react-native';

import {
    getRankFromLevel,
    getRankProgress,
    type RankName,
} from '@/utils/rankSystem';

type Props = {
  level: number;
  size?: number;
  showDetails?: boolean;
};

const rankGifs: Record<
  RankName,
  any
> = {
  Bronze: require(
    '../../../assets/progression/rank/Rank Bronze.gif'
  ),

  Silver: require(
    '../../../assets/progression/rank/Rank Silver.gif'
  ),

  Gold: require(
    '../../../assets/progression/rank/Rank Gold.gif'
  ),

  Platinum: require(
    '../../../assets/progression/rank/Rank Platinum.gif'
  ),

  Diamond: require(
    '../../../assets/progression/rank/Rank Diamond.gif'
  ),
};

export default function RankBadge({
  level,
  size = 150,
  showDetails = true,
}: Props) {
  const styles = useAppStyles(baseStyles);
  const rank =
    getRankFromLevel(
      level
    );

  const progress =
    getRankProgress(
      level
    );

  return (
    <View
      style={
        styles.container
      }
    >
      <Image
        source={
          rankGifs[
            rank.name
          ]
        }
        style={{
          width: size,
          height: size,
        }}
        contentFit="contain"
      />

      {showDetails ? (
        <>
          <Text
            style={
              styles.rankName
            }
          >
            {rank.name}
          </Text>

          <Text
            style={
              styles.levelText
            }
          >
            Overall Level{' '}
            {level}
          </Text>

          {rank.nextRank ? (
            <Text
              style={
                styles.nextRankText
              }
            >
              Next Rank:{' '}
              {
                rank.nextRank
              }{' '}
              at Level{' '}
              {
                rank.nextRankLevel
              }
            </Text>
          ) : (
            <Text
              style={
                styles.nextRankText
              }
            >
              Highest Rank
            </Text>
          )}

          {rank.nextRank ? (
            <View
              style={
                styles.rankProgressBackground
              }
            >
              <View
                style={[
                  styles.rankProgressFill,

                  {
                    width: `${
                      progress.progress *
                      100
                    }%`,
                  },
                ]}
              />
            </View>
          ) : null}
        </>
      ) : null}
    </View>
  );
}

const baseStyles =
  StyleSheet.create({
    container: {
      alignItems:
        'center',
    },

    rankName: {
      color: '#BCF16E',

      fontSize: 24,

      fontWeight: '900',

      marginTop: 4,
    },

    levelText: {
      color: '#FFFFFF',

      fontSize: 15,

      fontWeight: '800',

      marginTop: 2,
    },

    nextRankText: {
      color: '#9CA3AF',

      fontSize: 12,

      fontWeight: '600',

      marginTop: 4,
    },

    rankProgressBackground: {
      width: 220,

      height: 8,

      backgroundColor:
        '#374151',

      borderRadius: 4,

      overflow:
        'hidden',

      marginTop: 10,
    },

    rankProgressFill: {
      height: '100%',

      backgroundColor:
        '#BCF16E',

      borderRadius: 4,
    },
  });