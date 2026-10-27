import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { supabase } from '@/services/supabase';

export default function ProfileScreen() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const loadUser = async () => {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (error) {
        setErrorMessage(error.message);
        setLoading(false);
        return;
      }

      if (user?.email) {
        setEmail(user.email);
      }

      setLoading(false);
    };

    loadUser();
  }, []);

  const handleLogout = async () => {
    setLoggingOut(true);
    setErrorMessage('');

    const { error } = await supabase.auth.signOut();

    setLoggingOut(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    router.replace('/login');
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Profile</Text>

      <View style={styles.profileCard}>
        <Text style={styles.label}>Logged in as</Text>

        <Text style={styles.email}>
          {email || 'No email found'}
        </Text>
      </View>

      {errorMessage ? (
        <Text style={styles.errorText}>
          {errorMessage}
        </Text>
      ) : null}

      <Pressable
        onPress={handleLogout}
        disabled={loggingOut}
        style={({ pressed }) => [
          styles.logoutButton,
          pressed && styles.logoutButtonPressed,
          loggingOut && styles.logoutButtonDisabled,
        ]}
      >
        <Text style={styles.logoutButtonText}>
          {loggingOut ? 'LOGGING OUT...' : 'LOG OUT'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 25,
    alignItems: 'center',
  },

  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  title: {
    fontSize: 36,
    fontWeight: '900',
    color: '#34A853',
    marginTop: 40,
    marginBottom: 30,
  },

  profileCard: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#BCF16E',
    padding: 25,
    borderRadius: 20,
    marginBottom: 25,
  },

  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#555555',
    marginBottom: 5,
  },

  email: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E293B',
  },

  errorText: {
    color: '#D32F2F',
    fontSize: 14,
    marginBottom: 15,
  },

  logoutButton: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#D32F2F',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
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
});