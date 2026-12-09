import { useAppStyles } from '@/hooks/use-app-styles';
import {
    Image,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import {
    getLevelProgress,
    getXpBarStep,
} from '@/utils/xpSystem';

type Props = {
  totalXp: number;

  width?: number;

  showXpText?: boolean;
};

/*
  Your sprite sheet is:

  1536 × 2048

  arranged as:

  3 columns × 4 rows

  Each cell:
  512 × 512

  The actual EXP bar inside each
  cell occupies roughly:

  360 × 40

  starting 72px in and 232px down
  inside each 512px cell.

  There are 11 usable states:

  0%   10%   20%
  30%  40%   50%
  60%  70%   80%
  90%  100%
*/

const SPRITE_WIDTH = 1536;
const SPRITE_HEIGHT = 2048;

const CELL_WIDTH = 512;
const CELL_HEIGHT = 512;

const BAR_SOURCE_WIDTH = 360;
const BAR_SOURCE_HEIGHT = 40;

const BAR_X_OFFSET = 72;
const BAR_Y_OFFSET = 232;

export default function XpProgressBar({
  totalXp,

  width = 280,

  showXpText = true,
}: Props) {
  const styles = useAppStyles(baseStyles);
  const progress =
    getLevelProgress(
      totalXp
    );

  const step =
    getXpBarStep(
      totalXp
    );

  /*
    Sprite position:

    Step 0 = row 0 col 0
    Step 1 = row 0 col 1
    Step 2 = row 0 col 2
    Step 3 = row 1 col 0
    etc.
  */
  const column =
    step % 3;

  const row =
    Math.floor(
      step / 3
    );

  const scale =
    width /
    BAR_SOURCE_WIDTH;

  const barHeight =
    BAR_SOURCE_HEIGHT *
    scale;

  const spriteWidth =
    SPRITE_WIDTH *
    scale;

  const spriteHeight =
    SPRITE_HEIGHT *
    scale;

  const left =
    -(
      column *
        CELL_WIDTH +
      BAR_X_OFFSET
    ) *
    scale;

  const top =
    -(
      row *
        CELL_HEIGHT +
      BAR_Y_OFFSET
    ) *
    scale;

  return (
    <View
      style={
        styles.wrapper
      }
    >
      <View
        style={[
          styles.spriteWindow,

          {
            width,
            height:
              barHeight,
          },
        ]}
      >
        <Image
          source={require(
                '../../../assets/progression/xp/EXP_FINAL.png'
        )}
          resizeMode="stretch"
          style={{
            position:
              'absolute',

            width:
              spriteWidth,

            height:
              spriteHeight,

            left,

            top,
          }}
        />
      </View>

      {showXpText ? (
        <View
          style={
            styles.textRow
          }
        >
          <Text
            style={
              styles.levelText
            }
          >
            Level{' '}
            {progress.level}
          </Text>

          <Text
            style={
              styles.xpText
            }
          >
            {
              progress.xpIntoLevel
            }
            {' / '}
            {
              progress.xpNeededForLevel
            }
            {' XP'}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const baseStyles =
  StyleSheet.create({
    wrapper: {
      alignItems:
        'center',
    },

    spriteWindow: {
      overflow:
        'hidden',
    },

    textRow: {
      width: '100%',

      flexDirection:
        'row',

      justifyContent:
        'space-between',

      alignItems:
        'center',

      marginTop: 6,
    },

    levelText: {
      color: '#BCF16E',

      fontSize: 14,

      fontWeight: '900',
    },

    xpText: {
      color: '#D1D5DB',

      fontSize: 12,

      fontWeight: '700',
    },
  });