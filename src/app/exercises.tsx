import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { supabase } from '@/services/supabase';

type Exercise = {
  exercise_id: number;
  exercise_name: string;
  muscle_group: string;
  instructions: string | null;
};

export default function WorkoutScreen() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadExercises() {
      // Get the exercises from Supabase
      const { data, error } = await supabase
        .from('exercises')
        .select('exercise_id, exercise_name, muscle_group, instructions')
        .order('exercise_name');

      if (error) {
        setError(error.message);
      } else {
        setExercises(data ?? []);
      }

      setLoading(false);
    }

    loadExercises();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Weight Hero Pro+</Text>
      <Text style={styles.subtitle}>Exercise Library</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#22c55e" />
      ) : error ? (
        <Text style={styles.error}>Error: {error}</Text>
      ) : (
        <FlatList
          data={exercises}
          keyExtractor={(item) => item.exercise_id.toString()}
          ListEmptyComponent={
            <Text style={styles.empty}>No exercises found.</Text>
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.exerciseName}>
                {item.exercise_name}
              </Text>

              <Text style={styles.muscleGroup}>
                {item.muscle_group}
              </Text>

              <Text style={styles.instructions}>
                {item.instructions || 'No instructions available.'}
              </Text>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#111827',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#22c55e',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 20,
    color: 'white',
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#1f2937',
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
  },
  exerciseName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  muscleGroup: {
    fontSize: 16,
    color: '#22c55e',
    marginTop: 5,
  },
  instructions: {
    fontSize: 14,
    color: '#d1d5db',
    marginTop: 10,
  },
  error: {
    color: '#f87171',
  },
  empty: {
    color: 'white',
  },
});
