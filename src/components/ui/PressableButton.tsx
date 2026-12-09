import type { ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  View,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

type Props = Omit<PressableProps, 'style' | 'children'> & {
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  /** How much darker the button gets while held. 0 = none, 1 = black. */
  darken?: number;
};

/*
  A Pressable that darkens slightly while it is held down.
  Use it anywhere you would use Pressable or TouchableOpacity.
*/
export default function PressableButton({
  style,
  children,
  darken = 0.12,
  ...rest
}: Props) {
  const flat = StyleSheet.flatten(style) || {};

  return (
    <Pressable style={style} {...rest}>
      {({ pressed }) => (
        <>
          {children}
          {pressed ? (
            <View
              pointerEvents="none"
              style={[
                StyleSheet.absoluteFill,
                {
                  backgroundColor: `rgba(0,0,0,${darken})`,
                  borderRadius: flat.borderRadius,
                  borderTopLeftRadius: flat.borderTopLeftRadius,
                  borderTopRightRadius: flat.borderTopRightRadius,
                  borderBottomLeftRadius: flat.borderBottomLeftRadius,
                  borderBottomRightRadius: flat.borderBottomRightRadius,
                },
              ]}
            />
          ) : null}
        </>
      )}
    </Pressable>
  );
}
