import { ActiveWorkoutProvider } from '@/contexts/ActiveWorkoutContext';
import { PreferencesProvider } from '@/contexts/PreferencesContext';
import { configureNotifications, refreshStreakWarning } from '@/services/notificationService';
import { supabase } from '@/services/supabase';
import type { Session } from '@supabase/supabase-js';
import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

export default function RootLayout() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // INITIAL_SESSION is emitted after Supabase restores its persisted session.
    // A single source of auth state avoids a late getSession result overwriting it.
    let live = true;
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, newSession) => {
        if (!live) return;
        setSession(newSession);
        setLoading(false);
      }
    );
    return () => { live = false; subscription.unsubscribe(); };
  }, []);

  const userId = session?.user.id;
  useEffect(() => {
    if (!userId) return;
    try {
      configureNotifications();
      void refreshStreakWarning(userId).catch(error => {
        console.warn('Could not refresh streak notification:', error);
      });
    } catch (error) {
      console.warn('Could not configure notifications:', error);
    }
  }, [userId]);

  if (loading) {
    return <View style={styles.loadingContainer}><ActivityIndicator size="large" color="#BCF16E" /></View>;
  }

  // Protect app routes before their components mount. Keep password recovery
  // reachable whether or not a recovery session has been established yet.
  return (
    <PreferencesProvider session={session}>
      <ActiveWorkoutProvider key={userId ?? 'signed-out'}>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Protected guard={!session}>
            <Stack.Screen name="login" />
            <Stack.Screen name="signup" />
            <Stack.Screen name="forgot-password" />
          </Stack.Protected>
          <Stack.Protected guard={!!session}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="exercise/[id]" />
            <Stack.Screen name="exercises" />
            <Stack.Screen name="explore" />
            <Stack.Screen name="plans" />
            <Stack.Screen name="rank" />
            <Stack.Screen name="settings" />
          </Stack.Protected>
          <Stack.Screen name="reset-password" />
        </Stack>
      </ActiveWorkoutProvider>
    </PreferencesProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#282828',
  },
});
