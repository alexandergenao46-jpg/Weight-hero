import { useAppStyles } from '@/hooks/use-app-styles';
import RankBadge from '@/components/progression/RankBadge';

import {
    getNearbyLeaderboard,
    type LeaderboardData,
} from '@/services/rankService';

import {
    router,
    useFocusEffect,
} from 'expo-router';

import {
    useCallback,
    useState,
} from 'react';

import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import PressableButton from '@/components/ui/PressableButton';

export default function RankScreen() {
  const styles = useAppStyles(baseStyles);
  const [
    leaderboard,
    setLeaderboard,
  ] =
    useState<LeaderboardData | null>(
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

  const loadLeaderboard =
    useCallback(async () => {
      try {
        setLoading(true);

        setErrorMessage('');

        const data =
          await getNearbyLeaderboard(
            2
          );

        setLeaderboard(
          data
        );
      } catch (error) {
        console.error(
          'Leaderboard error:',
          error
        );

        setErrorMessage(
          'Could not load the leaderboard.'
        );
      } finally {
        setLoading(false);
      }
    }, []);

  useFocusEffect(
    useCallback(() => {
      void loadLeaderboard();
    }, [
      loadLeaderboard,
    ])
  );

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <View
        style={
          styles.loadingContainer
        }
      >
        <ActivityIndicator
          size="large"
          color="#BCF16E"
        />

        <Text
          style={
            styles.loadingText
          }
        >
          Loading rank...
        </Text>
      </View>
    );
  }

  // ==========================================
  // ERROR
  // ==========================================

  if (
    errorMessage ||
    !leaderboard ||
    !leaderboard.currentPlayer
  ) {
    return (
      <View
        style={
          styles.loadingContainer
        }
      >
        <Text
          style={
            styles.errorText
          }
        >
          {errorMessage ||
            'Player rank could not be found.'}
        </Text>

        <PressableButton
          style={
            styles.backButton
          }
          onPress={() =>
            router.replace(
              '/(tabs)/HistoryScreen'
            )
          }
        >
          <Text
            style={
              styles.backButtonText
            }
          >
            Back to Ranks
          </Text>
        </PressableButton>
      </View>
    );
  }

  const currentPlayer =
    leaderboard.currentPlayer;

  // ==========================================
  // UI
  // ==========================================

  return (
    <ScrollView
      style={
        styles.container
      }
      contentContainerStyle={
        styles.content
      }
    >
      {/* ====================================
          BACK TO PROFILE
          ==================================== */}

      <PressableButton
        style={
          styles.topBack
        }
        onPress={() =>
          router.replace(
            '/(tabs)/HistoryScreen'
          )
        }
      >
        <Text
          style={
            styles.topBackText
          }
        >
          ← Ranks
        </Text>
      </PressableButton>

      {/* ====================================
          PAGE TITLE
          ==================================== */}

      <Text
        style={
          styles.title
        }
      >
        Rank
      </Text>

      <Text
        style={
          styles.subtitle
        }
      >
        See where you stand against other players.
      </Text>

      {/* ====================================
          CURRENT PLAYER
          ==================================== */}

      <View
        style={
          styles.rankCard
        }
      >
        <RankBadge
          level={
            currentPlayer.level
          }
          size={190}
        />

        {/* Placement */}

        <View
          style={
            styles.placementBox
          }
        >
          <Text
            style={
              styles.placementLabel
            }
          >
            YOUR POSITION
          </Text>

          <Text
            style={
              styles.placementNumber
            }
          >
            #
            {
              currentPlayer.placement
            }
          </Text>
        </View>

        {/* Username + XP */}

        <View
          style={
            styles.playerInfo
          }
        >
          <Text
            style={
              styles.username
            }
          >
            {
              currentPlayer.username
            }
          </Text>

          <Text
            style={
              styles.playerXp
            }
          >
            {currentPlayer.xp.toLocaleString()}{' '}
            XP
          </Text>
        </View>
      </View>

      {/* ====================================
          NEARBY PLAYERS
          ==================================== */}

      <Text
        style={
          styles.sectionTitle
        }
      >
        Nearby Players
      </Text>

      <Text
        style={
          styles.sectionSubtitle
        }
      >
        Players closest to your current leaderboard position.
      </Text>

      <View
        style={
          styles.leaderboardCard
        }
      >
        {leaderboard.players.map(
          (player) => (
            <View
              key={
                player.userId
              }
              style={[
                styles.playerRow,

                player.isCurrentUser &&
                  styles.currentPlayerRow,
              ]}
            >
              {/* Position */}

              <View
                style={
                  styles.positionArea
                }
              >
                <Text
                  style={[
                    styles.positionText,

                    player.isCurrentUser &&
                      styles.currentPlayerText,
                  ]}
                >
                  #
                  {
                    player.placement
                  }
                </Text>
              </View>

              {/* Player info */}

              <View
                style={
                  styles.nameArea
                }
              >
                <Text
                  style={[
                    styles.rowUsername,

                    player.isCurrentUser &&
                      styles.currentPlayerText,
                  ]}
                >
                  {
                    player.username
                  }

                  {player.isCurrentUser
                    ? '  (You)'
                    : ''}
                </Text>

                <Text
                  style={
                    styles.rowRank
                  }
                >
                  {
                    player.rankName
                  }{' '}
                  • Level{' '}
                  {
                    player.level
                  }
                </Text>
              </View>

              {/* XP */}

              <View
                style={
                  styles.xpArea
                }
              >
                <Text
                  style={[
                    styles.rowXp,

                    player.isCurrentUser &&
                      styles.currentPlayerText,
                  ]}
                >
                  {player.xp.toLocaleString()}
                </Text>

                <Text
                  style={
                    styles.xpLabel
                  }
                >
                  XP
                </Text>
              </View>
            </View>
          )
        )}
      </View>

      {/* ====================================
          EXPLANATION
          ==================================== */}

      <Text
        style={
          styles.explanation
        }
      >
        Leaderboard position is currently based on total XP earned across all exercises.
      </Text>
    </ScrollView>
  );
}

// ============================================
// STYLES
// ============================================

const baseStyles =
  StyleSheet.create({
    container: {
      flex: 1,

      backgroundColor:
        '#282828',
    },

    content: {
      width: '100%',

      maxWidth: 700,

      alignSelf:
        'center',

      padding: 22,

      paddingBottom: 60,
    },

    // ========================================
    // LOADING / ERROR
    // ========================================

    loadingContainer: {
      flex: 1,

      backgroundColor:
        '#282828',

      alignItems:
        'center',

      justifyContent:
        'center',

      padding: 20,
    },

    loadingText: {
      color: '#FFFFFF',

      marginTop: 10,
    },

    errorText: {
      color: '#F87171',

      fontSize: 15,

      textAlign:
        'center',

      marginBottom: 20,
    },

    // ========================================
    // BACK BUTTON
    // ========================================

    topBack: {
      alignSelf:
        'flex-start',

      marginBottom: 10,
    },

    topBackText: {
      color: '#BCF16E',

      fontSize: 15,

      fontWeight: '800',
    },

    backButton: {
      backgroundColor:
        '#BCF16E',

      paddingVertical: 11,

      paddingHorizontal: 25,

      borderRadius: 10,
    },

    backButtonText: {
      color: '#1E293B',

      fontWeight: '900',
    },

    // ========================================
    // TITLE
    // ========================================

    title: {
      color: '#FFFFFF',

      fontSize: 34,

      fontWeight: '900',
    },

    subtitle: {
      color: '#9CA3AF',

      fontSize: 13,

      marginTop: 4,

      marginBottom: 20,
    },

    // ========================================
    // CURRENT PLAYER CARD
    // ========================================

    rankCard: {
      backgroundColor:
        '#1E293B',

      borderRadius: 18,

      padding: 20,

      alignItems:
        'center',

      marginBottom: 30,
    },

    placementBox: {
      backgroundColor:
        '#BCF16E',

      borderRadius: 12,

      paddingVertical: 10,

      paddingHorizontal: 30,

      alignItems:
        'center',

      marginTop: 15,
    },

    placementLabel: {
      color: '#1E293B',

      fontSize: 10,

      fontWeight: '900',
    },

    placementNumber: {
      color: '#1E293B',

      fontSize: 30,

      fontWeight: '900',
    },

    playerInfo: {
      alignItems:
        'center',

      marginTop: 12,
    },

    username: {
      color: '#FFFFFF',

      fontSize: 20,

      fontWeight: '900',
    },

    playerXp: {
      color: '#BCF16E',

      fontSize: 14,

      fontWeight: '800',

      marginTop: 3,
    },

    // ========================================
    // NEARBY PLAYERS
    // ========================================

    sectionTitle: {
      color: '#FFFFFF',

      fontSize: 23,

      fontWeight: '900',
    },

    sectionSubtitle: {
      color: '#9CA3AF',

      fontSize: 12,

      marginTop: 3,

      marginBottom: 12,
    },

    leaderboardCard: {
      backgroundColor:
        '#1E293B',

      borderRadius: 14,

      overflow:
        'hidden',
    },

    playerRow: {
      minHeight: 70,

      flexDirection:
        'row',

      alignItems:
        'center',

      paddingHorizontal: 14,

      paddingVertical: 10,

      borderBottomWidth: 1,

      borderBottomColor:
        '#374151',
    },

    currentPlayerRow: {
      backgroundColor:
        '#354625',
    },

    // ========================================
    // POSITION
    // ========================================

    positionArea: {
      width: 55,
    },

    positionText: {
      color: '#FFFFFF',

      fontSize: 18,

      fontWeight: '900',
    },

    // ========================================
    // PLAYER INFO
    // ========================================

    nameArea: {
      flex: 1,
    },

    rowUsername: {
      color: '#FFFFFF',

      fontSize: 15,

      fontWeight: '800',
    },

    rowRank: {
      color: '#9CA3AF',

      fontSize: 11,

      marginTop: 3,
    },

    // ========================================
    // XP
    // ========================================

    xpArea: {
      alignItems:
        'flex-end',
    },

    rowXp: {
      color: '#FFFFFF',

      fontSize: 15,

      fontWeight: '900',
    },

    xpLabel: {
      color: '#9CA3AF',

      fontSize: 9,

      fontWeight: '800',
    },

    currentPlayerText: {
      color: '#BCF16E',
    },

    // ========================================
    // FOOTER
    // ========================================

    explanation: {
      color: '#9CA3AF',

      fontSize: 11,

      lineHeight: 17,

      textAlign:
        'center',

      marginTop: 14,
    },
  });