

import { Stack } from 'expo-router';
import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import WorkoutSessionView from '../../components/WorkoutSessionView';
import { useActiveWorkout } from '../../contexts/ActiveWorkoutContext';


export default function WorkoutScreen() {
  const [showPlansMessage, setShowPlansMessage] =
    useState(false);

  const { active, startWorkout } = useActiveWorkout();

  if (active) {
    return <WorkoutSessionView />;
  }

  return (

    <>
      <Stack.Screen
        options={{
          title: 'Workout',
          headerStyle: { backgroundColor: '#111827' },
          headerTintColor: '#ffffff',
          headerShadowVisible: false,
        }}
      />

      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.container}>

          {/* Weight Hero Logo */}
          <View style={styles.brandRow}>
            <View style={styles.logo}>
              <Text style={styles.logoText}>WH</Text>
            </View>

            <Text style={styles.brand}>
              WEIGHT HERO PRO+
            </Text>
          </View>

          <Text style={styles.label}>
            WORKOUT CENTER
          </Text>

          <Text style={styles.heading}>
            Ready to train?
          </Text>

          <Text style={styles.subtitle}>
            Choose how you want to work out today.
          </Text>

          {/* Start Workout */}
          <Pressable
            style={styles.goButton}
            onPress={startWorkout}
          >
            <Text style={styles.goIcon}>▶</Text>

            <Text style={styles.goTitle}>
              GO!
            </Text>

            <Text style={styles.goSubtitle}>
              Start a Workout
            </Text>

            <Text style={styles.goDescription}>
              Start your workout and add exercises as you go
            </Text>
          </Pressable>

          {/* Workout Plans */}
          <Pressable
            style={styles.plansButton}
            onPress={() =>
              setShowPlansMessage(!showPlansMessage)
            }
          >
            <Text style={styles.plansIcon}>▤</Text>

            <Text style={styles.plansTitle}>
              PLANS
            </Text>

            <Text style={styles.plansSubtitle}>
              Your Workout Plans
            </Text>

            <Text style={styles.plansDescription}>
              Create and organize your routines
            </Text>
          </Pressable>

          {showPlansMessage && (
            <Text style={styles.message}>
              Workout Plans will be added next!
            </Text>
          )}

          {/* Exercise Library Status */}
          <View style={styles.infoCard}>
            <Text style={styles.infoTitle}>
              ✓ Exercise Library Ready
            </Text>

            <Text style={styles.infoText}>
              Your Supabase exercise library is connected.
            </Text>
          </View>

        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#111827',
  },

  scrollContent: {
    flexGrow: 1,
    padding: 20,
  },

  container: {
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
    paddingTop: 20,
    paddingBottom: 40,
  },

  // Weight Hero Logo
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 35,
  },

  logo: {
    backgroundColor: '#BCF16E',
    padding: 12,
    borderRadius: 12,
    marginRight: 12,
  },

  logoText: {
    color: '#1E293B',
    fontWeight: '900',
    fontSize: 16,
  },

  brand: {
    fontSize: 20,
    fontWeight: '900',
    color: '#34A853',
  },

  // Workout Heading
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#34A853',
    marginBottom: 10,
  },

  heading: {
    fontSize: 30,
    fontWeight: '900',
    color: '#FFFFFF',
    marginBottom: 10,
  },

  subtitle: {
    fontSize: 16,
    color: '#9ca3af',
    marginBottom: 30,
  },

  // GO! Button
  goButton: {
    backgroundColor: '#BCF16E',
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    marginBottom: 20,
  },

  goIcon: {
    fontSize: 32,
    color: '#1E293B',
    marginBottom: 10,
  },

  goTitle: {
    fontSize: 42,
    fontWeight: '900',
    color: '#1E293B',
  },

  goSubtitle: {
    fontSize: 19,
    fontWeight: '700',
    color: '#1E293B',
    marginTop: 5,
  },

  goDescription: {
    fontSize: 13,
    color: '#1E293B',
    marginTop: 12,
    textAlign: 'center',
  },

  // PLANS Button
  plansButton: {
    backgroundColor: '#243044',
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    marginBottom: 20,
  },

  plansIcon: {
    fontSize: 36,
    color: '#34A853',
    marginBottom: 10,
  },

  plansTitle: {
    fontSize: 32,
    fontWeight: '900',
    color: '#FFFFFF',
  },

  plansSubtitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 5,
  },

  plansDescription: {
    fontSize: 13,
    color: '#9ca3af',
    marginTop: 12,
    textAlign: 'center',
  },

  // Coming Soon Message
  message: {
    color: '#34A853',
    textAlign: 'center',
    marginBottom: 20,
  },

  // Exercise Library Status
  infoCard: {
    backgroundColor: '#1b2838',
    padding: 20,
    borderRadius: 14,
  },

  infoTitle: {
    color: '#34A853',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },

  infoText: {
    color: '#9ca3af',
    fontSize: 14,
  },
});
