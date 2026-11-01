import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

type SetRow = {
  id: number;
  weight: string;
  reps: string;
  done: boolean;
};

function formatTime(totalMs: number) {
  const totalCs = Math.floor(totalMs / 10);
  const cs = totalCs % 100;
  const totalSeconds = Math.floor(totalCs / 100);
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  const mm = String(mins).padStart(2, '0');
  const ss = String(secs).padStart(2, '0');
  const cc = String(cs).padStart(2, '0');
  return hrs > 0 ? `${hrs}:${mm}:${ss}.${cc}` : `${mm}:${ss}.${cc}`;
}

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

export default function WorkoutSession() {
  const { name, group } = useLocalSearchParams<{ name: string; group: string }>();

  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(true);
  const [sets, setSets] = useState<SetRow[]>([
    { id: 1, weight: '', reps: '', done: false },
  ]);

    useEffect(() => {
    if (!running) return;
    let last = Date.now();
    const id = setInterval(() => {
      const now = Date.now();
      const delta = now - last;
      last = now;
      setSeconds((ms) => ms + delta);
    }, 30);
    return () => clearInterval(id);
  }, [running]);

  const updateSet = (id: number, changes: Partial<SetRow>) => {
    setSets((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...changes } : s))
    );
  };

  const addSet = () => {
    setSets((prev) => [
      ...prev,
      {
        id: prev.length ? prev[prev.length - 1].id + 1 : 1,
        weight: '',
        reps: '',
        done: false,
      },
    ]);
  };

  const removeSet = (id: number) => {
    setSets((prev) => prev.filter((s) => s.id !== id));
  };

  return (
    <View style={styles.container}>

            {group && groupGifs[group] && (
        <Image
          source={groupGifs[group]}
          style={styles.bgGif}
          resizeMode="contain"
        />
      )}

      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.back}>← Back</Text>
      </TouchableOpacity>

      <View style={styles.timerRow}>
        <Text style={styles.timer}>{formatTime(seconds)}</Text>
        <TouchableOpacity
          style={styles.timerButton}
          onPress={() => setRunning((r) => !r)}
        >
          <Text style={styles.timerButtonText}>
            {running ? 'Pause' : 'Resume'}
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.title}>{name}</Text>

      <View style={styles.tableHeader}>
        <Text style={[styles.headerText, styles.colSet]}>Set</Text>
        <Text style={[styles.headerText, styles.colInput]}>lbs</Text>
        <Text style={[styles.headerText, styles.colInput]}>Reps</Text>
        <Text style={[styles.headerText, styles.colCheck]}>✓</Text>
        <View style={styles.colDelete} />
      </View>

      <ScrollView>
        {sets.map((s, index) => (
          <View
            key={s.id}
            style={[styles.row, s.done && styles.rowDone]}
          >
            <Text style={[styles.setNumber, styles.colSet]}>{index + 1}</Text>

            <View style={styles.colInput}>
              <TextInput
                style={styles.input}
                value={s.weight}
                onChangeText={(t) => updateSet(s.id, { weight: t })}
                placeholder="0"
                placeholderTextColor="#6b7280"
                keyboardType="numeric"
              />
            </View>

            <View style={styles.colInput}>
              <TextInput
                style={styles.input}
                value={s.reps}
                onChangeText={(t) => updateSet(s.id, { reps: t })}
                placeholder="0"
                placeholderTextColor="#6b7280"
                keyboardType="numeric"
              />
            </View>

            <View style={styles.colCheck}>
              <TouchableOpacity
                style={[styles.checkBox, s.done && styles.checkBoxDone]}
                onPress={() => updateSet(s.id, { done: !s.done })}
              >
                <Text style={styles.checkMark}>{s.done ? '✓' : ''}</Text>
              </TouchableOpacity>
            </View>

            
            <View style={styles.colDelete}>
              <TouchableOpacity onPress={() => removeSet(s.id)}>
                <Text style={styles.deleteText}>✕</Text>
              </TouchableOpacity>
            </View>


          </View>

          
        ))}

        <TouchableOpacity style={styles.addButton} onPress={addSet}>
          <Text style={styles.addButtonText}>+ Add Set</Text>
        </TouchableOpacity>

      </ScrollView>

      
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 50,
    backgroundColor: '#282828',
  },
  back: {
    color: '#34A853',
    fontSize: 16,
    marginBottom: 20,
  },
  timerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#BCF16E',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  timer: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#34A853',
  },
  timerButton: {
    backgroundColor: '#34A853',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  timerButtonText: {
    color: '#1E293B',
    fontSize: 16,
    fontWeight: '700',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 20,
  },
  tableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingBottom: 8,
  },
  headerText: {
    color: '#9ca3af',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#BCF16E',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginBottom: 8,
  },
  rowDone: {
    backgroundColor: '#8FD14F',
  },
  setNumber: {
    color: '#333333',
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  colSet: {
    width: 50,
  },
  colInput: {
    flex: 1,
    paddingHorizontal: 6,
  },
  colCheck: {
    width: 50,
    alignItems: 'center',
  },
  input: {
    backgroundColor: '#FFFFFF',
    color: '#333333',
    fontSize: 16,
    textAlign: 'center',
    paddingVertical: 8,
    borderRadius: 8,
  },
  checkBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBoxDone: {
    backgroundColor: '#34A853',
  },
  checkMark: {
    color: '#1E293B',
    fontWeight: '900',
    fontSize: 18,
  },

    addButton: {
    backgroundColor: '#BCF16E',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 30,
  },
  addButtonText: {
    color: '#34A853',
    fontSize: 16,
    fontWeight: '700',
  },
  colDelete: {
    width: 36,
    alignItems: 'center',
  },
  deleteText: {
    color: '#f87171',
    fontSize: 18,
    fontWeight: '700',
  },
    bgGif: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
    opacity: 0.2,
  },

});