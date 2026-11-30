import { useAppStyles } from '@/hooks/use-app-styles';
import PlayerProgressCard from '@/components/progression/PlayerProgressCard';
import { supabase } from '@/services/supabase';

import { router } from 'expo-router';

import {
  useEffect,
  useState,
} from 'react';

import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

export default function ProfileScreen() {
  const styles = useAppStyles(baseStyles);
  const [
    email,
    setEmail,
  ] = useState('');

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    loggingOut,
    setLoggingOut,
  ] = useState(false);

  const [
    errorMessage,
    setErrorMessage,
  ] = useState('');

  // ==========================================
  // LOAD USER
  // ==========================================

  useEffect(() => {
    const loadUser =
      async () => {
        const {
          data: {
            user,
          },
          error,
        } =
          await supabase.auth.getUser();

        if (error) {
          setErrorMessage(
            error.message
          );

          setLoading(false);

          return;
        }

        if (user?.email) {
          setEmail(
            user.email
          );
        }

        setLoading(false);
      };

    void loadUser();
  }, []);

  // ==========================================
  // LOGOUT
  // ==========================================

  const handleLogout =
    async () => {
      setLoggingOut(true);

      setErrorMessage('');

      const {
        error,
      } =
        await supabase.auth.signOut();

      setLoggingOut(false);

      if (error) {
        setErrorMessage(
          error.message
        );

        return;
      }

      router.replace(
        '/login'
      );
    };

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
      </View>
    );
  }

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
      <Text
        style={
          styles.title
        }
      >
        Profile
      </Text>

      {/* ====================================
          USER INFO
          ==================================== */}

      <View
        style={
          styles.profileCard
        }
      >
        <Text
          style={
            styles.label
          }
        >
          Logged in as
        </Text>

        <Text
          style={
            styles.email
          }
        >
          {email ||
            'No email found'}
        </Text>
      </View>

      {/* ====================================
          PLAYER XP / LEVEL / RANK
          ==================================== */}

      <PlayerProgressCard />

      {/* ====================================
          VIEW RANK BUTTON
          ==================================== */}

      <Pressable
        onPress={() =>
          router.push('/rank')
        }
        style={({
          pressed,
        }) => [
          styles.rankButton,

          pressed &&
            styles.rankButtonPressed,
        ]}
      >
        <Text
          style={
            styles.rankButtonText
          }
        >
          VIEW RANK
        </Text>
      </Pressable>

      {/* ====================================
          SETTINGS BUTTON
          ==================================== */}

      <Pressable
        onPress={() => router.push('/settings')}
        style={({ pressed }) => [
          styles.settingsButton,
          pressed && styles.settingsButtonPressed,
        ]}
      >
        <Text style={styles.settingsButtonText}>SETTINGS</Text>
      </Pressable>


      {/* ====================================
          ERROR
          ==================================== */}

      {errorMessage ? (
        <Text
          style={
            styles.errorText
          }
        >
          {errorMessage}
        </Text>
      ) : null}

      {/* ====================================
          LOGOUT
          ==================================== */}

      <Pressable
        onPress={
          handleLogout
        }
        disabled={
          loggingOut
        }
        style={({
          pressed,
        }) => [
          styles.logoutButton,

          pressed &&
            styles.logoutButtonPressed,

          loggingOut &&
            styles.logoutButtonDisabled,
        ]}
      >
        <Text
          style={
            styles.logoutButtonText
          }
        >
          {loggingOut
            ? 'LOGGING OUT...'
            : 'LOG OUT'}
        </Text>
      </Pressable>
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
      padding: 25,

      paddingBottom: 60,

      alignItems:
        'center',
    },

    loadingContainer: {
      flex: 1,

      alignItems:
        'center',

      justifyContent:
        'center',

      backgroundColor:
        '#282828',
    },

    title: {
      fontSize: 36,

      fontWeight: '900',

      color: '#BCF16E',

      marginTop: 20,

      marginBottom: 25,
    },

    // ========================================
    // PROFILE CARD
    // ========================================

    profileCard: {
      width: '100%',

      maxWidth: 500,

      backgroundColor:
        '#BCF16E',

      padding: 22,

      borderRadius: 16,

      marginBottom: 20,
    },

    label: {
      fontSize: 13,

      fontWeight: '700',

      color: '#555555',

      marginBottom: 5,
    },

    email: {
      fontSize: 18,

      fontWeight: '800',

      color: '#4f7911',
    },

    // ========================================
    // VIEW RANK BUTTON
    // ========================================

    rankButton: {
      width: '100%',

      maxWidth: 500,

      backgroundColor:
        '#BCF16E',

      paddingVertical: 14,

      borderRadius: 10,

      alignItems:
        'center',

      marginBottom: 15,
    },

    rankButtonPressed: {
      opacity: 0.8,
    },

    rankButtonText: {
      color: '#4f7911',

      fontSize: 16,

      fontWeight: '900',
    },

    // ========================================
    // ERROR
    // ========================================

    errorText: {
      color: '#F87171',

      fontSize: 14,

      marginBottom: 15,

      textAlign:
        'center',
    },

    // ========================================
    // LOGOUT
    // ========================================

    logoutButton: {
      width: '100%',

      maxWidth: 500,

      backgroundColor:
        '#D32F2F',

      paddingVertical: 14,

      borderRadius: 10,

      alignItems:
        'center',
    },

    logoutButtonPressed: {
      opacity: 0.8,
    },

    logoutButtonDisabled: {
      opacity: 0.6,
    },

    logoutButtonText: {
      color: '#FFFFFF',

      fontSize: 16,

      fontWeight: '800',
    },

// ========================================
    // SETTINGS BUTTON
    // ========================================

    settingsButton: {
      width: '100%',

      maxWidth: 500,

      backgroundColor: '#1E293B',

      paddingVertical: 14,

      borderRadius: 10,

      alignItems: 'center',

      marginBottom: 15,

      borderWidth: 1,

      borderColor: '#BCF16E',
    },

    settingsButtonPressed: {
      opacity: 0.8,
    },

    settingsButtonText: {
      color: '#FFFFFF',

      fontSize: 16,

      fontWeight: '900',
    },
  });