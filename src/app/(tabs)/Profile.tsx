import RankBadge from '@/components/progression/RankBadge';
import { usePreferences } from '@/contexts/PreferencesContext';
import { useAppStyles } from '@/hooks/use-app-styles';
import { getGymStreak } from '@/services/streakService';
import { supabase } from '@/services/supabase';
import { getRankFromLevel } from '@/utils/rankSystem';
import { getLevelProgress } from '@/utils/xpSystem';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import PressableButton from '@/components/ui/PressableButton';

type Profile = { username: string; xp: number; level: number; streak: number | null };

export default function ProfileScreen() {
  const styles = useAppStyles(baseStyles);
  const { theme } = usePreferences();
  const light = theme === 'light';
  const accent = light ? '#426B0B' : '#BCF16E';
  const surfaceOverrides = light ? lightStyles : undefined;
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [loggingOut, setLoggingOut] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const animation = useRef(new Animated.Value(0)).current;
  const { width } = useWindowDimensions();
  const compact = width < 380;
  const cardPadding = compact ? 16 : 24;
  const xpProgress = getLevelProgress(profile?.xp ?? 0);

  useFocusEffect(useCallback(() => {
    let active = true;
    let inFlight = false;
    async function loadProfile() {
      if (inFlight || !active) return;
      inFlight = true;
      try {
        setLoading(true);
        setErrorMessage('');
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError) throw authError;
        if (!user) throw new Error('No user is logged in.');
        const [result, streak] = await Promise.all([
          supabase.from('profiles').select('username, xp, level').eq('user_id', user.id).single(),
          getGymStreak(user.id).catch(error => {
            console.warn('Could not load gym streak:', error);
            return null;
          }),
        ]);
        if (result.error) throw result.error;
        if (active) setProfile({ username: result.data.username || 'Player', xp: Number(result.data.xp) || 0, level: Number(result.data.level) || 1, streak });
      } catch (error) {
        if (active) setErrorMessage(error instanceof Error ? error.message : String((error as { message?: string })?.message || 'Unable to load profile.'));
      } finally {
        inFlight = false;
        if (active) setLoading(false);
      }
    }
    void loadProfile();
    const interval = setInterval(() => { void loadProfile(); }, 60000);
    return () => { active = false; clearInterval(interval); };
  }, []));

  const flipCard = () => {
    const nextValue = flipped ? 0 : 180;
    Animated.spring(animation, { toValue: nextValue, friction: 8, tension: 10, useNativeDriver: Platform.OS !== 'web' }).start();
    setFlipped(current => !current);
  };
  const frontRotation = animation.interpolate({ inputRange: [0, 180], outputRange: ['0deg', '180deg'] });
  const backRotation = animation.interpolate({ inputRange: [0, 180], outputRange: ['180deg', '360deg'] });
  const frontOpacity = animation.interpolate({ inputRange: [0, 89, 90, 180], outputRange: [1, 1, 0, 0], extrapolate: 'clamp' });
  const backOpacity = animation.interpolate({ inputRange: [0, 90, 91, 180], outputRange: [0, 0, 1, 1], extrapolate: 'clamp' });

  const handleLogout = async () => {
    setLoggingOut(true);
    setErrorMessage('');
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      router.replace('/login');
    } catch (error) {
      setErrorMessage(String((error as { message?: string })?.message || 'Unable to log out.'));
    } finally { setLoggingOut(false); }
  };

  if (loading && !profile) return <View style={styles.loading}><ActivityIndicator size="large" color={accent} /></View>;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator
    >
      <Text style={styles.title}>Profile</Text>
      {profile && <>
        <View style={styles.cardContainer}>
          <Animated.View pointerEvents={flipped ? 'none' : 'auto'} accessibilityElementsHidden={flipped} importantForAccessibility={flipped ? 'no-hide-descendants' : 'auto'} style={[styles.face, surfaceOverrides?.face, { padding: cardPadding, opacity: frontOpacity, transform: [{ perspective: 1000 }, { rotateY: frontRotation }] }]}>
            <PressableButton onPress={flipCard} accessibilityLabel="Flip profile card to account settings" style={styles.faceContent}>
              <View style={styles.cardHeader}>
                <Text style={styles.brand}>WEIGHT HERO</Text>
                <MaterialCommunityIcons name="rotate-3d-variant" size={21} color={accent} />
              </View>
              <View style={styles.identity}>
                <RankBadge level={profile.level} size={compact ? 144 : 170} showDetails={false} />
                <Text style={styles.username}>{profile.username}</Text>
                <Text style={styles.rank}>{getRankFromLevel(profile.level).name.toUpperCase()}</Text>
              </View>
              <View style={[styles.section, surfaceOverrides?.section]}>
                <Text style={styles.label}>EXPERIENCE</Text>
                <View
                  style={styles.xpTrack}
                  accessibilityRole="progressbar"
                  accessibilityLabel="Experience progress"
                  accessibilityValue={{ min: 0, max: 100, now: Math.round(xpProgress.progress * 100) }}
                >
                  <View style={[styles.xpFill, { width: `${xpProgress.progress * 100}%` as `${number}%` }]} />
                </View>
                <View style={styles.xpTextRow}>
                  <Text style={styles.xpLevel}>Level {xpProgress.level}</Text>
                  <Text style={styles.xpAmount}>{xpProgress.xpIntoLevel.toLocaleString()} / {xpProgress.xpNeededForLevel.toLocaleString()} XP</Text>
                </View>
                <Text style={styles.totalXp}>{profile.xp.toLocaleString()} total XP</Text>
              </View>
              <View style={[styles.section, surfaceOverrides?.section, styles.streakBox]}>
                <View style={[styles.streakIcon, surfaceOverrides?.streakIcon]}>
                  <MaterialCommunityIcons name="fire" size={32} color={accent} />
                </View>
                <View style={styles.streakDetails}>
                  <Text style={styles.streakLabel}>GYM STREAK</Text>
                  <Text style={styles.streak}>
                    {profile.streak === null ? 'Unavailable' : `${profile.streak} ${profile.streak === 1 ? 'day' : 'days'}`}
                  </Text>
                </View>
              </View>
            </PressableButton>
            <View style={styles.actions}>
              <PressableButton
                onPress={() => router.push('/rank')}
                accessibilityRole="button"
                accessibilityLabel="View rank and compare with other players"
                style={styles.button}
              >
                <MaterialCommunityIcons name="trophy-outline" size={21} color="#243512" />
                <Text style={styles.buttonText}>VIEW RANK</Text>
                <MaterialCommunityIcons name="chevron-right" size={21} color="#243512" />
              </PressableButton>
              <PressableButton onPress={flipCard} style={styles.flipHint} accessibilityRole="button" accessibilityLabel="Flip to account settings">
                <Text style={styles.hint}>Tap to flip card</Text>
              </PressableButton>
            </View>
          </Animated.View>
          <Animated.View pointerEvents={flipped ? 'auto' : 'none'} accessibilityElementsHidden={!flipped} importantForAccessibility={!flipped ? 'no-hide-descendants' : 'auto'} style={[styles.face, surfaceOverrides?.face, styles.back, { padding: cardPadding, opacity: backOpacity, transform: [{ perspective: 1000 }, { rotateY: backRotation }] }]}>
            <PressableButton onPress={flipCard} accessibilityLabel="Flip back to player profile" style={styles.backHeader}>
              <View style={styles.cardHeader}>
                <Text style={styles.brand}>WEIGHT HERO</Text>
                <MaterialCommunityIcons name="rotate-3d-variant" size={21} color={accent} />
              </View>
              <View style={styles.accountIntro}>
                <MaterialCommunityIcons name="account-cog-outline" size={52} color={accent} />
                <Text style={styles.username}>Account</Text>
                <Text style={styles.secondary}>Manage your profile</Text>
              </View>
            </PressableButton>
            <View style={styles.backActions}>
              <PressableButton onPress={() => router.push('/settings')} accessibilityRole="button" style={styles.button}>
                <MaterialCommunityIcons name="cog-outline" size={21} color="#243512" />
                <Text style={styles.buttonText}>SETTINGS</Text>
                <MaterialCommunityIcons name="chevron-right" size={21} color="#243512" />
              </PressableButton>
              <PressableButton onPress={handleLogout} disabled={loggingOut} accessibilityRole="button" style={[styles.button, styles.logout, surfaceOverrides?.logout, loggingOut && styles.pressed]}>
                <MaterialCommunityIcons name="logout" size={21} color={light ? '#B91C1C' : '#FCA5A5'} />
                <Text style={styles.logoutText}>{loggingOut ? 'LOGGING OUT...' : 'LOG OUT'}</Text>
                <MaterialCommunityIcons name="chevron-right" size={21} color={light ? '#B91C1C' : '#FCA5A5'} />
              </PressableButton>
            </View>
            <PressableButton onPress={flipCard} style={styles.backFlipHint} accessibilityRole="button" accessibilityLabel="Flip to player profile"><Text style={styles.hint}>Tap to flip card</Text></PressableButton>
          </Animated.View>
        </View>
      </>}
      {!profile && !loading && (
        <View style={styles.cardContainer}>
          <View style={[styles.face, surfaceOverrides?.face, { padding: cardPadding, gap: 16 }]}>
            <PressableButton onPress={() => router.push('/settings')} style={styles.button} accessibilityRole="button">
              <Text style={styles.buttonText}>SETTINGS</Text>
            </PressableButton>
            <PressableButton onPress={handleLogout} disabled={loggingOut} style={[styles.button, styles.logout, surfaceOverrides?.logout]} accessibilityRole="button">
              <Text style={styles.logoutText}>{loggingOut ? 'LOGGING OUT...' : 'LOG OUT'}</Text>
            </PressableButton>
          </View>
        </View>
      )}
      {!!errorMessage && <Text style={styles.error}>{errorMessage}</Text>}
    </ScrollView>
  );
}

const baseStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#282828',
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 32,
    paddingBottom: 48,
    alignItems: 'center',
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#282828',
  },
  title: {
    fontSize: 34,
    fontWeight: '900',
    color: '#BCF16E',
    marginBottom: 26,
  },
  cardContainer: {
    width: '100%',
    maxWidth: 460,
    position: 'relative',
  },
  face: {
    backgroundColor: '#1E293B',
    borderColor: '#BCF16E',
    borderWidth: 1,
    borderRadius: 24,
    backfaceVisibility: 'hidden',
  },
  faceContent: {
    width: '100%',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#374151',
  },
  brand: {
    color: '#BCF16E',
    fontWeight: '900',
    letterSpacing: 2.5,
    fontSize: 13,
  },
  identity: {
    alignItems: 'center',
    paddingTop: 18,
    paddingBottom: 26,
    gap: 10,
  },
  username: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '900',
    textAlign: 'center',
    maxWidth: '100%',
  },
  rank: {
    color: '#BCF16E',
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 2,
  },
  secondary: {
    color: '#D1D5DB',
    fontSize: 15,
    textAlign: 'center',
  },
  section: {
    width: '100%',
    backgroundColor: '#172130',
    borderColor: '#374151',
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    gap: 10,
  },
  label: {
    color: '#D1D5DB',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  xpTrack: {
    width: '100%',
    height: 14,
    backgroundColor: '#374151',
    borderRadius: 7,
    overflow: 'hidden',
  },
  xpFill: {
    height: '100%',
    backgroundColor: '#BCF16E',
    borderRadius: 7,
  },
  xpTextRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  xpLevel: {
    color: '#BCF16E',
    fontSize: 14,
    fontWeight: '900',
  },
  xpAmount: {
    color: '#D1D5DB',
    fontSize: 12,
    fontWeight: '700',
  },
  totalXp: {
    color: '#9CA3AF',
    fontSize: 12,
    textAlign: 'right',
  },
  streakBox: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    minHeight: 88,
  },
  streakIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: 'rgba(188, 241, 110, 0.10)',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  streakDetails: {
    flex: 1,
    gap: 5,
  },
  streakLabel: {
    color: '#BCF16E',
    fontWeight: '800',
    fontSize: 12,
    letterSpacing: 1,
  },
  streak: {
    color: '#BCF16E',
    fontSize: 25,
    fontWeight: '900',
  },
  actions: {
    marginTop: 24,
    gap: 16,
  },
  button: {
    width: '100%',
    backgroundColor: '#BCF16E',
    minHeight: 56,
    paddingHorizontal: 16,
    paddingVertical: 15,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  buttonText: {
    flex: 1,
    color: '#243512',
    fontSize: 15,
    fontWeight: '900',
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
  hint: {
    color: '#9CA3AF',
    fontSize: 13,
    textAlign: 'center',
  },
  flipHint: {
    minHeight: 44,
    justifyContent: 'center',
  },
  back: {
  ...StyleSheet.absoluteFill,
  
  },
  backHeader: {
    flex: 1,
  },
  accountIntro: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 24,
  },
  backActions: {
    gap: 20,
    marginTop: 24,
  },
  logout: {
    backgroundColor: '#30232E',
    borderColor: '#85434B',
    borderWidth: 1,
  },
  logoutText: {
    flex: 1,
    color: '#FCA5A5',
    fontSize: 15,
    fontWeight: '900',
    textAlign: 'center',
  },
  backFlipHint: {
    marginTop: 16,
    minHeight: 44,
    justifyContent: 'center',
  },
  error: {
    color: '#F87171',
    textAlign: 'center',
    marginTop: 16,
  },
});

// The shared theme hook maps standard colors. These overrides cover the
// custom card colors that are not in the teammate's shared palette.
const lightStyles = StyleSheet.create({
  face: { borderColor: '#426B0B' },
  section: { backgroundColor: '#F3F5F7', borderColor: '#CBD5E1' },
  streakIcon: { backgroundColor: '#E4EBD8' },
  logout: { backgroundColor: '#FEE2E2', borderColor: '#FCA5A5' },
});
