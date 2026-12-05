import { useResponsive } from '@/hooks/useResponsive';
import { useAppStyles } from '@/hooks/use-app-styles';
import RankBadge from '@/components/progression/RankBadge';
import XpProgressBar from '@/components/progression/XpProgressBar';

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
} from 'react-native';

export default function PlayerProgressCard({compact = false}: {compact?: boolean}) {
  const {contentWidth} = useResponsive();
  const styles = useAppStyles(baseStyles);
  const [
    progress,
    setProgress,
  ] =
    useState<PlayerProgress | null>(
      null
    );

  const [
    loading,
    setLoading,
  ] =
    useState(true);

  const [
    errorMessage,
    setErrorMessage,
  ] =
    useState('');

  const loadProgress =
    useCallback(async () => {
      try {
        setLoading(true);
        setErrorMessage('');

        const data =
          await getPlayerProgress();

        setProgress(data);
      } catch (error) {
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

  /*
    Refresh whenever the Profile
    tab becomes active.

    That means finishing a workout
    and returning to Profile will
    immediately show the new XP.
  */
  useFocusEffect(
    useCallback(() => {
      void loadProgress();
    }, [
      loadProgress,
    ])
  );

  if (loading) {
    return (
      <View
        style={
          styles.card
        }
      >
        <ActivityIndicator
          color="#BCF16E"
        />

        <Text
          style={
            styles.loadingText
          }
        >
          Loading progression...
        </Text>
      </View>
    );
  }

  if (
    errorMessage ||
    !progress
  ) {
    return (
      <View
        style={
          styles.card
        }
      >
        <Text
          style={
            styles.errorText
          }
        >
          {errorMessage ||
            'Progression unavailable.'}
        </Text>
      </View>
    );
  }

  return (
    <View
      style={
        styles.card
      }
    >
      <Text
        style={
          styles.title
        }
      >
        Player Progress
      </Text>

      <Text
        style={
          styles.subtitle
        }
      >
        Your exercise XP contributes to your overall level.
      </Text>

      {/* Animated rank badge */}

      <RankBadge
        level={
          progress.level
        }
        size={compact ? 88 : Math.min(170,contentWidth * .45)}
      />

      {/* Overall XP */}

      <View
        style={
          styles.xpSection
        }
      >
        <Text
          style={
            styles.overallXpLabel
          }
        >
          Overall XP
        </Text>

        <XpProgressBar
          totalXp={
            progress.xp
          }
          width={Math.min(280,contentWidth * .78)}
        />

        <Text
          style={
            styles.totalXp
          }
        >
          {progress.xp.toLocaleString()}{' '}
          total XP
        </Text>
      </View>
    </View>
  );
}

const baseStyles =
  StyleSheet.create({
    card: {
      backgroundColor:
        '#1E293B',

      borderRadius: 16,

      padding: 20,

      marginBottom: 20,

      alignItems:
        'center',
    },

    title: {
      color: '#FFFFFF',

      fontSize: 24,

      fontWeight: '900',

      alignSelf:
        'flex-start',
    },

    subtitle: {
      color: '#9CA3AF',

      fontSize: 12,

      marginTop: 4,

      marginBottom: 12,

      alignSelf:
        'flex-start',
    },

    xpSection: {
      marginTop: 14,

      alignItems:
        'center',
    },

    overallXpLabel: {
      color: '#FFFFFF',

      fontSize: 15,

      fontWeight: '900',

      marginBottom: 8,
    },

    totalXp: {
      color: '#9CA3AF',

      fontSize: 12,

      fontWeight: '700',

      marginTop: 5,
    },

    loadingText: {
      color: '#D1D5DB',

      marginTop: 8,
    },

    errorText: {
      color: '#F87171',

      textAlign: 'center',
    },
  });