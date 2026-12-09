
import { usePreferences } from '@/contexts/PreferencesContext';
import { useResponsive } from '@/hooks/useResponsive';

import {
  Pressable,
  ScrollView,
  Text,
  View,
  type ViewStyle,
} from 'react-native';

import type { ReactNode } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';

// ============================================
// DASHBOARD THEME
// ============================================

export function useDashboard() {
  const { theme } = usePreferences();
  const { scale, contentWidth } = useResponsive();

  const light = theme === 'light';

  const colors = {
    bg: light ? '#F3F5F7' : '#101820',
    surface: light ? '#FFFFFF' : '#1B2835',
    inner: light ? '#E8EDF2' : '#131E29',
    text: light ? '#172033' : '#FFFFFF',
    muted: light ? '#475569' : '#A0ADBC',
    accent: light ? '#426B0B' : '#BCF16E',
    border: light ? '#D5DDE5' : '#334456',
  };

  return {
    colors,
    scale,
    contentWidth,
  };
}

// ============================================
// PAGE CONTAINER
// ============================================

export function Page({
  children,
}: {
  children: ReactNode;
}) {
  const { colors, scale, contentWidth } = useDashboard();

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={{
        flex: 1,
        backgroundColor: colors.bg,
      }}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          width: '94%',
          maxWidth: contentWidth,
          alignSelf: 'center',
          paddingTop: scale(12),
          paddingBottom: 40,
          gap: 12,
        }}
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

// ============================================
// HEADINGS
// ============================================

export function Heading({
  children,
  small = false,
}: {
  children: ReactNode;
  small?: boolean;
}) {
  const { colors, scale } = useDashboard();

  return (
    <Text
      accessibilityRole="header"
      style={{
        color: colors.text,
        fontSize: Math.min(
          scale(small ? 19 : 28),
          small ? 23 : 34
        ),
        fontWeight: '800',
        letterSpacing: -0.4,
      }}
    >
      {children}
    </Text>
  );
}

// ============================================
// SECONDARY TEXT
// ============================================

export function Label({
  children,
}: {
  children: ReactNode;
}) {
  const { colors, scale } = useDashboard();

  return (
    <Text
      style={{
        color: colors.muted,
        fontSize: Math.min(scale(14), 17),
        lineHeight: Math.min(scale(20), 24),
        fontWeight: '400',
      }}
    >
      {children}
    </Text>
  );
}

// ============================================
// DASHBOARD PANELS
// ============================================

export function Panel({
  children,
  style,
}: {
  children: ReactNode;
  style?: ViewStyle;
}) {
  const { colors, scale } = useDashboard();

  return (
    <View
      style={[
        {
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.border,
          borderRadius: 18,
          padding: Math.min(scale(14), 20),
          gap: 10,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

// ============================================
// ACTION BUTTONS
// ============================================

export function Action({
  label,
  onPress,
  disabled = false,
  secondary = false,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  secondary?: boolean;
}) {
  const { colors, scale } = useDashboard();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 50,
        justifyContent: 'center',
        alignItems: 'center',

        paddingVertical: 12,
        paddingHorizontal: 16,

        borderRadius: 12,

        backgroundColor: secondary
          ? colors.inner
          : '#BCF16E',

        borderWidth: 1,

        borderColor: secondary
          ? colors.border
          : '#BCF16E',

        opacity: disabled
          ? 0.45
          : pressed
            ? 0.8
            : 1,

        transform: [
          {
            scale: pressed && !disabled
              ? 0.98
              : 1,
          },
        ],
      })}
    >
      <Text
        style={{
          color: secondary
            ? colors.text
            : '#17210D',

          fontWeight: '700',
          fontSize: Math.min(scale(15), 18),
          textAlign: 'center',
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

// ============================================
// STATISTIC CARDS
// ============================================

export function Metric({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  const { colors, scale } = useDashboard();

  return (
    <View
      style={{
        flex: 1,
        minWidth: 0,
        minHeight: 88,

        backgroundColor: colors.surface,

        borderRadius: 14,
        borderWidth: 1,
        borderColor: colors.border,

        padding: Math.min(scale(12), 16),

        justifyContent: 'center',
        gap: 6,
      }}
    >
      <Text
        style={{
          color: colors.muted,
          fontSize: Math.min(scale(12), 15),
          fontWeight: '500',
        }}
      >
        {label}
      </Text>

      <Text
        adjustsFontSizeToFit
        numberOfLines={1}
        minimumFontScale={0.7}
        style={{
          color: colors.accent,
          fontSize: Math.min(scale(23), 28),
          fontWeight: '800',
          fontVariant: ['tabular-nums'],
        }}
      >
        {value}
      </Text>
    </View>
  );
}
