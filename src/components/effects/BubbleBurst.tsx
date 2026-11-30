import { useEffect, useMemo } from 'react';
import {
    Animated,
    Easing,
    StyleSheet,
    useWindowDimensions,
    View,
    Platform,
} from 'react-native';

const BUBBLE_COUNT = 18;

type Props = {
  playing: boolean;
  onDone?: () => void;
};

export default function BubbleBurst({ playing, onDone }: Props) {
  const { width, height } = useWindowDimensions();

  const bubbles = useMemo(
    () =>
      Array.from({ length: BUBBLE_COUNT }, (_, i) => ({
        id: i,
        size: 30 + Math.random() * 50,
        left: Math.random() * Math.max(width - 80, 1),
        delay: Math.random() * 700,
        duration: 1400 + Math.random() * 800,
        progress: new Animated.Value(0),
      })),
    [playing, width]
  );

  useEffect(() => {
    if (!playing) return;

    const animation = Animated.parallel(
      bubbles.map((b) =>
        Animated.timing(b.progress, {
          toValue: 1,
          duration: b.duration,
          delay: b.delay,
          easing: Easing.out(Easing.quad),
          useNativeDriver: Platform.OS !== 'web',
        })
      )
    );
    animation.start(({ finished }) => {
      if (finished) onDone?.();
    });
    return () => animation.stop();
  }, [playing, bubbles]);

  if (!playing) return null;

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {bubbles.map((b) => {
        // Rise from the bottom to about halfway up the screen
        const translateY = b.progress.interpolate({
          inputRange: [0, 1],
          outputRange: [0, -height * 0.5],
        });

        // Grow slightly at the very end, like a pop
        const scale = b.progress.interpolate({
          inputRange: [0, 0.85, 1],
          outputRange: [1, 1, 1.5],
        });

        // Fade in quickly, then fade out as it pops
        const opacity = b.progress.interpolate({
          inputRange: [0, 0.1, 0.8, 1],
          outputRange: [0, 1, 1, 0],
        });

        return (
          <Animated.Image
            key={b.id}
            source={require('../../../assets/effects/bubble.png')}
            resizeMode="contain"
            style={{
              position: 'absolute',
              bottom: -b.size,
              left: b.left,
              width: b.size,
              height: b.size,
              opacity,
              transform: [{ translateY }, { scale }],
            }}
          />
        );
      })}
    </View>
  );
}