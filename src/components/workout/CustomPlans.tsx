import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { Pressable, Text, TextInput, View } from 'react-native';
import { supabase } from '@/services/supabase';
import { getExerciseLibrary, getPreviousExerciseSets, type ExerciseLibraryItem } from '@/services/workoutService';
import { useActiveWorkout, type SessionExercise } from '@/contexts/ActiveWorkoutContext';
import { Action, Heading, Label, Panel, useDashboard } from '@/components/ui/Dashboard';

type Plan = { id: string; name: string; exercises: { id: number; sets: number; reps: number }[] };
function readPlans(value: unknown): Plan[] {
  if (!Array.isArray(value)) return [];
  return value.filter(p => p && typeof p.id === 'string' && typeof p.name === 'string' && Array.isArray(p.exercises) && p.exercises.length > 0 && p.exercises.every((e: any) => e && Number.isInteger(e.id) && Number.isInteger(e.sets) && e.sets >= 1 && e.sets <= 10 && Number.isInteger(e.reps) && e.reps >= 1 && e.reps <= 100));
}
export default function CustomPlans() {
  const { colors } = useDashboard();
  const { active, startWorkout } = useActiveWorkout();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [library, setLibrary] = useState<ExerciseLibraryItem[]>([]);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Plan['exercises']>([]);
  const [sets, setSets] = useState('3');
  const [reps, setReps] = useState('8');
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState('');
  useFocusEffect(useCallback(() => {
    let live = true;
    setLoaded(false);
    void (async () => {
      try {
        const [{ data: { user }, error }, items] = await Promise.all([supabase.auth.getUser(), getExerciseLibrary()]);
        if (error || !user) throw error || new Error('Sign in first.');
        if (live) { setPlans(readPlans(user.user_metadata?.custom_plans)); setLibrary(items); setLoaded(true); setError(''); }
      } catch { if (live) setError('Could not load custom plans.'); }
    })();
    return () => { live = false; };
  }, []));
  async function changePlans(change: (current: Plan[]) => Plan[]) {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) throw error || new Error('Sign in first.');
    const next = change(readPlans(user.user_metadata?.custom_plans));
    const result = await supabase.auth.updateUser({ data: { custom_plans: next } });
    if (result.error) throw result.error;
    setPlans(next);
  }
  function add(id: number) {
    const s = Number(sets), r = Number(reps);
    if (!Number.isInteger(s) || s < 1 || s > 10 || !Number.isInteger(r) || r < 1 || r > 100) { setError('Use 1–10 sets and 1–100 reps.'); return; }
    if (selected.length >= 20) { setError('Up to 20 exercises per plan.'); return; }
    setSelected(old => [...old, { id, sets: s, reps: r }]); setError('');
  }
  async function save() {
    if (!name.trim() || !selected.length) { setError('Enter a plan name and add exercises.'); return; }
    setBusy(true); setError('');
    try {
      const plan = { id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, name: name.trim(), exercises: selected };
      await changePlans(old => { if (old.length >= 20) throw new Error('Delete an old plan first (20 plan limit).'); return [...old, plan]; });
      setEditing(false); setName(''); setSelected([]);
    } catch (e) { setError((e as {message?: string}).message || 'Could not save plan.'); } finally { setBusy(false); }
  }
  async function begin(plan: Plan) {
    if (active || busy) return;
    setBusy(true); setError('');
    try {
      const exercises: SessionExercise[] = await Promise.all(plan.exercises.map(async e => {
        const item = library.find(x => x.exercise_id === e.id);
        if (!item) throw new Error('An exercise in this plan is no longer in the library.');
        return { exerciseId: item.exercise_id, name: item.exercise_name, group: item.muscle_group, previousSets: await getPreviousExerciseSets(item.exercise_id).catch(() => []), sets: Array.from({ length: e.sets }, (_, i) => ({ id: i + 1, weight: '', reps: String(e.reps), done: false })) };
      }));
      startWorkout(exercises);
    } catch (e) { setError((e as {message?: string}).message || 'Could not start plan.'); } finally { setBusy(false); }
  }
  async function remove(id: string) {
    setBusy(true); setError('');
    try { await changePlans(old => old.filter(p => p.id !== id)); } catch { setError('Could not remove plan.'); } finally { setBusy(false); }
  }
  const input = { color: colors.text, backgroundColor: colors.inner, padding: 12, borderRadius: 8, minHeight: 48 };
  return <Panel><Heading small>Custom plans</Heading><Label>Save a personal routine and start it whenever you want. These are standalone sessions, not weekly scheduled plans.</Label>
    {error ? <Label>{error}</Label> : null}
    {plans.map(p => <View key={p.id} style={{ gap: 6, paddingVertical: 8 }}><Heading small>{p.name}</Heading><Label>{p.exercises.length} exercises</Label><Action label="Start routine" disabled={busy || !loaded} onPress={() => void begin(p)}/><Action label="Remove saved routine" disabled={busy} secondary onPress={() => void remove(p.id)}/></View>)}
    {!editing ? <Action label="Create custom plan" disabled={!loaded || busy} onPress={() => { setEditing(true); setError(''); }}/> : <>
      <Label>Plan name</Label><TextInput style={input} value={name} maxLength={60} onChangeText={setName} placeholder="My routine" placeholderTextColor={colors.muted}/>
      {selected.map(e => <View key={e.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><View style={{ flex: 1 }}><Label>{library.find(x => x.exercise_id === e.id)?.exercise_name} · {e.sets} × {e.reps}</Label></View><Pressable accessibilityRole="button" onPress={() => setSelected(old => old.filter(x => x.id !== e.id))} style={{ minHeight: 48, justifyContent: 'center' }}><Text style={{color:colors.accent}}>Remove</Text></Pressable></View>)}
      <View style={{ flexDirection: 'row', gap: 8 }}><View style={{ flex: 1 }}><Label>Sets for next exercise</Label><TextInput style={input} value={sets} onChangeText={setSets} keyboardType="number-pad"/></View><View style={{ flex: 1 }}><Label>Reps</Label><TextInput style={input} value={reps} onChangeText={setReps} keyboardType="number-pad"/></View></View>
      <TextInput style={input} value={search} onChangeText={setSearch} placeholder="Search exercise to add" placeholderTextColor={colors.muted}/>
      {library.filter(e => !selected.some(x => x.id === e.exercise_id) && `${e.exercise_name} ${e.muscle_group}`.toLowerCase().includes(search.toLowerCase())).slice(0, 8).map(e => <Action key={e.exercise_id} secondary label={`+ ${e.exercise_name}`} disabled={busy} onPress={() => add(e.exercise_id)}/>)}
      <Action label={busy ? 'Saving…' : 'Save plan'} disabled={busy} onPress={() => void save()}/><Action label="Cancel" secondary disabled={busy} onPress={() => { setEditing(false); setSelected([]); setName(''); }}/>
    </>}
  </Panel>;
}
