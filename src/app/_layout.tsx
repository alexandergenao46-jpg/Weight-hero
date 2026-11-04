import { useEffect, useState } from 'react';

import {
  ActivityIndicator,
  StyleSheet,
  View,
} from 'react-native';

import {
  Stack,
  router,
  useSegments,
} from 'expo-router';

import type { Session } from '@supabase/supabase-js';

import { ActiveWorkoutProvider } from '@/contexts/ActiveWorkoutContext';
import { supabase } from '@/services/supabase';

export default function RootLayout() {
  const [session, setSession] =
    useState<Session | null>(null);

  const [loading, setLoading] = useState(true);

  const segments = useSegments();

  useEffect(() => {
    // Check for an existing login when app starts
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });

    // Listen for login/logout changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (_event, newSession) => {
        setSession(newSession);
        setLoading(false);
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (loading) {
      return;
    }

    const currentRoute = segments[0];

    const onAuthScreen =
      currentRoute === 'login' ||
      currentRoute === 'signup';

    // Not logged in:
    // force the user to the login page
    if (!session && !onAuthScreen) {
      router.replace('/login');
      return;
    }

    // Already logged in:
    // don't allow them to stay on login/signup
    if (session && onAuthScreen) {
      router.replace('/');
    }
  }, [session, loading, segments]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
  <ActiveWorkoutProvider key={session?.user.id ?? 'signed-out'}>
    <Stack>
      <Stack.Screen
        name="login"
        options={{
          title: 'Login',
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="signup"
        options={{
          title: 'Create Account',
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="(tabs)"
        options={{
          headerShown: false,
        }}
      />

        </Stack>
  </ActiveWorkoutProvider>
  
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
})