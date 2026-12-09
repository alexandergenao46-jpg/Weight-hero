import RankBadge from '@/components/progression/RankBadge';
import { useDashboard } from '@/components/ui/Dashboard';
import PressableButton from '@/components/ui/PressableButton';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  getNearbyLeaderboard,
  type LeaderboardData,
} from '@/services/rankService';

import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

export default function RankScreen() {
  const { colors, contentWidth } = useDashboard();
  const insets = useSafeAreaInsets();

  const [leaderboard, setLeaderboard] =
    useState<LeaderboardData | null>(null);

  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const panel = {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  };

  const text = { color: colors.text };
  const muted = { color: colors.muted };
  const accent = { color: colors.accent };
  const inner = { backgroundColor: colors.inner };

  const goBack = () =>
    router.replace('/(tabs)/HistoryScreen');

  const loadLeaderboard = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMessage('');

      const data = await getNearbyLeaderboard(2);
      setLeaderboard(data);
    } catch (error) {
      console.error('Leaderboard error:', error);
      setErrorMessage('Could not load the leaderboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadLeaderboard();
    }, [loadLeaderboard])
  );

  if (loading) {
    return (
      <View style={[
        styles.center,
        { backgroundColor: colors.bg },
      ]}>
        <ActivityIndicator size="large" color={colors.accent} />
        <Text style={muted}>Loading rank...</Text>
      </View>
    );
  }

  if (errorMessage || !leaderboard?.currentPlayer) {
    return (
      <View style={[
        styles.center,
        { backgroundColor: colors.bg },
      ]}>
        <Ionicons
          name="alert-circle-outline"
          size={42}
          color="#F87171"
        />

        <Text style={[styles.error, text]}>
          {errorMessage || 'Player rank could not be found.'}
        </Text>

        <PressableButton
          style={styles.actionButton}
          onPress={loadLeaderboard}
        >
          <Text style={styles.actionText}>Try Again</Text>
        </PressableButton>

        <PressableButton onPress={goBack}>
          <Text style={[styles.bold, accent]}>
            Back to Ranks
          </Text>
        </PressableButton>
      </View>
    );
  }

  const currentPlayer = leaderboard.currentPlayer;

  return (
    <ScrollView
  style={{
    flex: 1,
    backgroundColor: colors.bg,
    paddingTop: insets.top,
  }}
  contentContainerStyle={[
    styles.content,
    { maxWidth: Math.min(contentWidth, 700) },
  ]}
  showsVerticalScrollIndicator={false}
>
      {/* Header */}

      <View style={styles.row}>
        <PressableButton
          style={[styles.backButton, panel]}
          onPress={goBack}
          accessibilityLabel="Back to Ranks"
        >
          <Ionicons
            name="arrow-back"
            size={22}
            color={colors.accent}
          />
        </PressableButton>

        <Text style={[styles.title, text]}>
          Leaderboard
        </Text>
      </View>

      <Text style={[styles.subtitle, muted]}>
        See where you rank against other players.
      </Text>

      {/* Current player rank */}

      <View style={[styles.rankCard, panel]}>
        <Text style={[styles.label, accent]}>
          YOUR RANK
        </Text>

        <RankBadge
          level={currentPlayer.level}
          size={150}
        />

        <Text style={[styles.username, text]}>
          {currentPlayer.username}
        </Text>

        <Text style={[styles.subtitle, muted]}>
          Level {currentPlayer.level}
        </Text>

        <View style={styles.metricsRow}>
          <View style={[styles.metric, inner]}>
            <Ionicons
              name="trophy-outline"
              size={22}
              color={colors.accent}
            />

            <Text style={[styles.metricValue, accent]}>
              #{currentPlayer.placement}
            </Text>

            <Text style={[styles.small, muted]}>
              Position
            </Text>
          </View>

          <View style={[styles.metric, inner]}>
            <Ionicons
              name="flash-outline"
              size={22}
              color={colors.accent}
            />

            <Text
              style={[styles.metricValue, accent]}
              adjustsFontSizeToFit
              numberOfLines={1}
            >
              {currentPlayer.xp.toLocaleString()}
            </Text>

            <Text style={[styles.small, muted]}>
              Total XP
            </Text>
          </View>
        </View>
      </View>

      {/* Nearby players */}

      <View style={styles.section}>
        <Text style={[styles.heading, text]}>
          Nearby Players
        </Text>

        <Text style={[styles.subtitle, muted]}>
          Players closest to your leaderboard position.
        </Text>
      </View>

      {leaderboard.players.map(player => {
        const isYou = player.isCurrentUser;

        const playerColor = isYou
          ? colors.accent
          : colors.text;

        return (
          <View
            key={player.userId}
            style={[
              styles.playerRow,
              panel,
              isYou && {
                borderColor: colors.accent,
                backgroundColor: colors.inner,
              },
            ]}
          >
            <View style={[styles.positionBox, inner]}>
              <Text style={[
                styles.position,
                { color: playerColor },
              ]}>
                #{player.placement}
              </Text>
            </View>

            <View style={styles.playerInfo}>
              <Text
                numberOfLines={1}
                style={[
                  styles.playerName,
                  { color: playerColor },
                ]}
              >
                {player.username}
                {isYou ? ' (You)' : ''}
              </Text>

              <Text style={[styles.small, muted]}>
                {player.rankName} • Level {player.level}
              </Text>
            </View>

            <View style={styles.xpArea}>
              <Text style={[
                styles.playerXp,
                { color: playerColor },
              ]}>
                {player.xp.toLocaleString()}
              </Text>

              <Text style={[styles.small, muted]}>
                XP
              </Text>
            </View>
          </View>
        );
      })}

      {/* Ranking explanation */}

      <View style={[styles.infoCard, panel]}>
        <Ionicons
          name="information-circle-outline"
          size={22}
          color={colors.accent}
        />

        <Text style={[styles.explanation, muted]}>
          Leaderboard position is based on total XP
          earned across all exercises.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    width: '100%',
    alignSelf: 'center',
    padding: 14,
    paddingBottom: 50,
    gap: 12,
  },

  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 14,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  title: {
    flex: 1,
    fontSize: 27,
    fontWeight: '800',
  },

  heading: {
    fontSize: 21,
    fontWeight: '800',
  },

  subtitle: {
    fontSize: 13,
    lineHeight: 20,
  },

  small: {
    fontSize: 11,
    fontWeight: '500',
  },

  label: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
  },

  bold: {
    fontWeight: '700',
  },

  rankCard: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
    alignItems: 'center',
    gap: 8,
  },

  username: {
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
  },

  metricsRow: {
    flexDirection: 'row',
    width: '100%',
    gap: 10,
    marginTop: 8,
  },

  metric: {
    flex: 1,
    minWidth: 0,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },

  metricValue: {
    fontSize: 25,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },

  section: {
    gap: 4,
    marginTop: 10,
  },

  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    minHeight: 70,
    gap: 10,
  },

  positionBox: {
    minWidth: 42,
    height: 42,
    paddingHorizontal: 5,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },

  position: {
    fontSize: 16,
    fontWeight: '800',
  },

  playerInfo: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },

  playerName: {
    fontSize: 14,
    fontWeight: '800',
  },

  xpArea: {
    alignItems: 'flex-end',
    gap: 4,
  },

  playerXp: {
    fontSize: 15,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },

  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 10,
    marginTop: 4,
  },

  explanation: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
  },

  actionButton: {
    backgroundColor: '#BCF16E',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 30,
  },

  actionText: {
    color: '#17210D',
    fontWeight: '800',
    fontSize: 15,
  },

  error: {
    fontSize: 15,
    textAlign: 'center',
  },
});
