
import RankBadge from '@/components/progression/RankBadge';
import XpProgressBar from '@/components/progression/XpProgressBar';
import { useDashboard } from '@/components/ui/Dashboard';
import { useAppStyles } from '@/hooks/use-app-styles';
import { useResponsive } from '@/hooks/useResponsive';
import { supabase } from '@/services/supabase';

import {
  getPlayerProgress,
  type PlayerProgress,
} from '@/services/progressionService';

import { useFocusEffect } from 'expo-router';

import {
  useCallback,
  useState,
} from 'react';

import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

export default function PlayerProgressCard({
  compact = false,
}: {
  compact?: boolean;
}) {
  const { contentWidth } = useResponsive();
  const { width: screenWidth } = useWindowDimensions();
  const { colors } = useDashboard();

  const styles = useAppStyles(baseStyles);

  const availableWidth = Math.max(
    0,
    Math.min(contentWidth, screenWidth * 0.94) - 36
  );

  const xpWidth = Math.min(
    320,
    availableWidth * 0.95
  );

  const [progress, setProgress] =
    useState<PlayerProgress | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [errorMessage, setErrorMessage] =
    useState('');

  // ============================================
  // LOAD PLAYER PROGRESSION
  // ============================================

  const loadProgress = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMessage('');

      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) {
        throw sessionError;
      }

      if (!session) {
        setProgress(null);

        setErrorMessage(
          'Sign in to view your progression.'
        );

        return;
      }

      const data = await getPlayerProgress();

      setProgress(data);

    } catch (error) {
      if (
        error instanceof Error &&
        error.name === 'AuthSessionMissingError'
      ) {
        setProgress(null);

        setErrorMessage(
          'Sign in to view your progression.'
        );

        return;
      }

      console.error(
        'Could not load player progression:',
        error
      );

      setErrorMessage(
        'Could not load player progression.'
      );

    } finally {
      setLoading(false);
    }
  }, []);

  // Refresh progression when the screen
  // becomes active again.

  useFocusEffect(
    useCallback(() => {
      void loadProgress();
    }, [loadProgress])
  );

  // ============================================
  // CARD THEME
  // ============================================

  const cardTheme = {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (loading) {
    return (
      <View style={[styles.card, cardTheme]}>
        <ActivityIndicator
          color={colors.accent}
        />

        <Text
          style={[
            styles.loadingText,
            { color: colors.muted },
          ]}
        >
          Loading progression...
        </Text>
      </View>
    );
  }

  // ============================================
  // ERROR STATE
  // ============================================

  if (errorMessage || !progress) {
    return (
      <View style={[styles.card, cardTheme]}>
        <Text style={styles.errorText}>
          {errorMessage ||
            'Progression unavailable.'}
        </Text>
      </View>
    );
  }

  // ============================================
  // PLAYER PROGRESS CARD
  // ============================================

  return (
    <View
      style={[
        styles.card,
        cardTheme,
        compact && styles.compactCard,
      ]}
    >
      {/* Card header */}

      <View style={styles.header}>
        <Text
          style={[
            styles.title,
            { color: colors.text },
          ]}
        >
          Player Progress
        </Text>

        {!compact && (
          <Text
            style={[
              styles.subtitle,
              { color: colors.muted },
            ]}
          >
            Your exercise XP contributes to
            your overall level.
          </Text>
        )}
      </View>

      {/* Original animated rank badge */}

      <View style={styles.rankSection}>
        <RankBadge
          level={progress.level}
          size={
            compact
              ? 100
              : Math.min(
                  170,
                  contentWidth * 0.45
                )
          }
        />
      </View>

      {/* Section divider */}

      <View
        style={[
          styles.divider,
          { backgroundColor: colors.border },
        ]}
      />

      {/* Overall XP section */}

      <View style={styles.xpSection}>
        <View style={styles.xpHeader}>
          <Text
            style={[
              styles.overallXpLabel,
              { color: colors.text },
            ]}
          >
            Overall XP
          </Text>

          <Text
            style={[
              styles.totalXp,
              { color: colors.muted },
            ]}
          >
            {progress.xp.toLocaleString()} total XP
          </Text>
        </View>

        {/* Original pixel-art XP bar */}

        <View style={styles.xpBarContainer}>
          <XpProgressBar
            totalXp={progress.xp}
            width={xpWidth}
          />
        </View>
      </View>
    </View>
  );
}

// ============================================
// STYLES
// ============================================

const baseStyles = StyleSheet.create({
  card: {
    backgroundColor: '#1B2835',

    borderWidth: 1,
    borderColor: '#334456',
    borderRadius: 18,

    padding: 18,
    marginBottom: 4,

    alignItems: 'center',
    gap: 14,
  },

  compactCard: {
    padding: 16,
    gap: 12,
  },

  header: {
    width: '100%',
    gap: 4,
  },

  title: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: '800',
    letterSpacing: -0.4,
  },

  subtitle: {
    color: '#A0ADBC',
    fontSize: 13,
    lineHeight: 19,
  },

  rankSection: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },

  divider: {
    width: '100%',
    height: 1,
    backgroundColor: '#334456',
    marginVertical: 2,
  },

  xpSection: {
    width: '100%',
    alignItems: 'center',
    gap: 12,
  },

  xpHeader: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },

  overallXpLabel: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },

  totalXp: {
    color: '#A0ADBC',
    fontSize: 12,
    fontWeight: '600',
  },

  xpBarContainer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 4,
  },

  loadingText: {
    color: '#A0ADBC',
    fontSize: 13,
    marginTop: 8,
  },

  errorText: {
    color: '#F87171',
    textAlign: 'center',
    fontSize: 13,
  },
});
