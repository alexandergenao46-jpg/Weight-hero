import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image, //used for gifs
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

import { supabase } from '@/services/supabase';

type Exercise = {
  exercise_id: number;
  exercise_name: string;
  muscle_group: string;
  instructions: string | null;
};

const groupGifs: Record<string, any> = {
  'Upper Chest': require('../../assets/gifs/upperchest.gif'),
  'Lower Chest': require('../../assets/gifs/lowerchest.gif'),
  'Front Delts': require('../../assets/gifs/frontdelts.gif'),
  'Middle Delt': require('../../assets/gifs/middledelt.gif'),
  'Rear Delt': require('../../assets/gifs/reardelt.gif'),
  Biceps: require('../../assets/gifs/biceps.gif'),
  Forearms: require('../../assets/gifs/forearms.gif'),
  Abs: require('../../assets/gifs/abs.gif'),
  Obliques: require('../../assets/gifs/obliques.gif'),
  Traps: require('../../assets/gifs/traps.gif'),
  'Upper Back': require('../../assets/gifs/upperback.gif'),
};

const GROUP_ORDER = [
  'Upper Chest',
  'Lower Chest',
  'Front Delts',
  'Middle Delt',
  'Rear Delt',
  'Biceps',
  'Forearms',
  'Abs',
  'Obliques',
  'Traps',
  'Upper Back',
];

export default function WorkoutScreen() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  useEffect(() => {
    async function loadExercises() {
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

  // Group exercises by muscle group, sorted alphabetically
  // Always show the main groups in order, leftovers go to "Other"
  const groups = useMemo(() => {
    const map: Record<string, Exercise[]> = {};
    for (const name of GROUP_ORDER) map[name] = [];
    map['Other'] = [];

    for (const ex of exercises) {
      const match = GROUP_ORDER.find(
        (name) => name.toLowerCase() === (ex.muscle_group || '').trim().toLowerCase()
      );
      map[match ?? 'Other'].push(ex);
    }

    return [...GROUP_ORDER, 'Other'].map((muscle) => ({
      muscle,
      items: map[muscle],
    }));
  }, [exercises]);

  const toggleGroup = (muscle: string) => {
    setExpanded((prev) => ({ ...prev, [muscle]: !prev[muscle] }));
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Weight Hero Pro+</Text>
      <Text style={styles.subtitle}>Exercise Library</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#34A853" />
      ) : error ? (
        <Text style={styles.error}>Error: {error}</Text>
      ) : (
        <FlatList
          data={groups}
          keyExtractor={(group) => group.muscle}
          ListEmptyComponent={
            <Text style={styles.empty}>No exercises found.</Text>
          }
          renderItem={({ item: group }) => {
            const isOpen = !!expanded[group.muscle];

            return (
              <View style={styles.groupWrapper}>
                <TouchableOpacity
                  style={styles.groupHeader}
                  onPress={() => toggleGroup(group.muscle)}
                  activeOpacity={0.7}
                >
                  <View>
                    <Text style={styles.groupTitle}>{group.muscle}</Text>
                    <Text style={styles.groupCount}>
                      {group.items.length}{' '}
                      {group.items.length === 1 ? 'exercise' : 'exercises'}
                    </Text>
                  </View>
                 <View style={styles.headerRight}>
  <Text style={styles.chevron}>{isOpen ? '▲' : '▼'}</Text>
  {groupGifs[group.muscle] && (
    <Image
      source={groupGifs[group.muscle]}
      style={styles.groupGif}
      resizeMode="contain"
    />
  )}
</View>
                </TouchableOpacity>

                {isOpen &&
                  group.items.map((ex) => (
                    <TouchableOpacity  key={ex.exercise_id}
  style={styles.card}
  activeOpacity={0.7}
 onPress={() =>
  router.push({
    pathname: '/workout-session',
    params: {
      exerciseId: String(ex.exercise_id),
      name: ex.exercise_name,
      group: group.muscle,
    },
  })
}
>
                      <Text style={styles.exerciseName}>
                        {ex.exercise_name}
                      </Text>
                      <Text style={styles.instructions}>
                        {ex.instructions || 'No instructions available.'}
                      </Text>
                    </TouchableOpacity>
                  ))}
              </View>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#FFFFFF',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#34A853',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 20,
    color: '#333333',
    marginBottom: 20,
  },
  groupWrapper: {
    marginBottom: 12,
  },
  groupHeader: {
    backgroundColor: '#BCF16E',
    paddingVertical: 12,
    paddingLeft: 18,
    paddingRight: 12,
    minHeight: 160,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderLeftWidth: 4,
    borderLeftColor: '#34A853',
  },
   groupTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: 'white',
    textShadowColor: '#4B5563',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 4,
  },
  groupCount: {
    fontSize: 13,
    color: '#9ca3af',
    marginTop: 3,
  },
  chevron: {
    fontSize: 16,
    color: '#1E293B',
  },  
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  groupGif: {
    width: 128,
    height: 139,
  },
    card: {
    backgroundColor: '#E5E7EB',
    padding: 15,
    borderRadius: 10,
    marginTop: 8,
    marginLeft: 12,
    borderWidth: 1,
    borderColor: '#BBB',
  },
  exerciseName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
  },
  instructions: {
    fontSize: 14,
    color: '#555555',
    marginTop: 8,
  },
  error: {
    color: '#D32F2F',
  },
    empty: {
    color: '#333333',
  },
});
