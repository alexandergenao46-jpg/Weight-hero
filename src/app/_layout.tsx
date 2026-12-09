import { configureNotifications, refreshStreakWarning } from '@/services/notificationService';
import { PreferencesProvider } from '@/contexts/PreferencesContext';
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

  const [loading, setLoading] =
    useState(true);

  const segments = useSegments();

  useEffect(() => {
    /*
      Check for an existing login
      when the app starts.
    */
    supabase.auth
      .getSession()
      .then(({ data }) => {
        setSession(
          data.session
        );

        setLoading(false);
      });

    /*
      Listen for authentication
      changes including:

      - login
      - logout
      - password recovery
      - session changes
    */
    const {
      data: {
        subscription,
      },
    } =
      supabase.auth.onAuthStateChange(
        (
          event,
          newSession
        ) => {
          console.log(
            'Auth event:',
            event
          );

          setSession(
            newSession
          );

          setLoading(false);
        }
      );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Set up notifications and keep the streak warning up to date.
  const userId = session?.user.id;

  useEffect(() => {
    configureNotifications();

    if (userId) {
      void refreshStreakWarning(userId);
    }
  }, [userId]);

  useEffect(() => {
    if (loading) {
      return;
    }

    const currentRoute =
      segments[0];

    /*
      Routes that users are allowed
      to visit without being logged in.
    */
    const isPublicAuthScreen =
      currentRoute === 'login' ||
      currentRoute === 'signup' ||
      currentRoute ===
        'forgot-password';

    /*
      reset-password must be handled
      separately.

      Supabase password recovery can
      create a temporary authenticated
      session, so we do not want the
      normal logged-in redirect to kick
      the user away from this screen.
    */
    const isResetPasswordScreen =
      currentRoute ===
      'reset-password';

    /*
      Logged OUT:

      Protect the normal app,
      but allow the authentication
      and password recovery screens.
    */
    if (
      !session &&
      !isPublicAuthScreen &&
      !isResetPasswordScreen
    ) {
      router.replace(
        '/login'
      );

      return;
    }

    /*
      Logged IN:

      Do not let normal authenticated
      users stay on Login, Signup, or
      Forgot Password.

      reset-password is intentionally
      NOT included here.
    */
    if (
      session &&
      isPublicAuthScreen
    ) {
      router.replace('/');

      return;
    }
  }, [
    session,
    loading,
    segments,
  ]);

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

  return (
    <PreferencesProvider session={session}>
    <ActiveWorkoutProvider
      key={
        session?.user.id ??
        'signed-out'
      }
    >
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      >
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
          name="forgot-password"
          options={{
            title:
              'Forgot Password',
            headerShown: false,
          }}
        />

        <Stack.Screen
          name="reset-password"
          options={{
            title:
              'Reset Password',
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
    </PreferencesProvider>
  );
}

const styles =
  StyleSheet.create({
    loadingContainer: {
      flex: 1,

      alignItems:
        'center',

      justifyContent:
        'center',

      backgroundColor:
        '#282828',
    },
  });