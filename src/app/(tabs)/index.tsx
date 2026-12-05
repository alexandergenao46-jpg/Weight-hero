import { Page, Heading, Label, Panel, Metric, Action } from '@/components/ui/Dashboard';
import PlayerProgressCard from '@/components/progression/PlayerProgressCard';
import StatsPeriodSelector from '@/components/stats/StatsPeriodSelector';
import StatsSummary from '@/components/stats/StatsSummary';
import VolumeLineChart from '@/components/stats/VolumeLineChart';
import WorkoutHistoryCard from '@/components/stats/WorkoutHistoryCard';
import { useWorkoutHistory } from '@/hooks/useWorkoutHistory';
import { useFitnessProfile } from '@/hooks/useFitnessProfile';
import { displayWeight, usePreferences } from '@/contexts/PreferencesContext';
import { router } from 'expo-router';
import { useState } from 'react';
import { calculateGymStreak } from '@/services/streakService';
import { formatLocalDate, getExerciseName } from '@/utils/workoutStats';
import { ActivityIndicator, View } from 'react-native';
export default function HomeScreen() {
 const history=useWorkoutHistory(); const fitness=useFitnessProfile(); const {unit}=usePreferences();
 const [expanded,setExpanded]=useState(false); const completed = history.workouts.filter(w => w.workout_exercises.some(e => e.workout_sets.some(s => s.completed)));
 const recent=completed[0];
 const dates = completed.map(w => w.end_time && Number.isFinite(Date.parse(w.end_time)) ? formatLocalDate(new Date(w.end_time)) : w.workout_date.slice(0,10));
 const best = new Map<number,{name:string;weight:number}>();
 for (const w of completed) for (const e of w.workout_exercises) for (const s of e.workout_sets) {
   const weight = Number(s.weight);
   if (s.completed && s.reps>0 && Number.isFinite(weight) && weight>0 && weight>(best.get(e.exercise_id)?.weight??0)) best.set(e.exercise_id,{name:getExerciseName(e),weight});
 }
 const records = [...best.values()].sort((a,b)=>b.weight-a.weight).slice(0,3);
 const weight=(v:number|null)=>v===null?'—':`${displayWeight(v,unit)} ${unit}`;
 return <Page><Heading>Weight Hero Pro+</Heading><Label>Your training dashboard</Label>
 <PlayerProgressCard compact />
 <View style={{flexDirection:'row',gap:8}}><Metric label="Current weight" value={weight(fitness.currentWeight)}/><Metric label="Goal weight" value={weight(fitness.goalWeight)}/></View>
 <View style={{flexDirection:"row",gap:8}}><Metric label="Current streak" value={history.loading||history.errorMessage?"—":`${calculateGymStreak(dates)} days`}/><Metric label="Workouts this month" value={history.loading||history.errorMessage?"—":dates.filter(d=>d.startsWith(formatLocalDate(new Date()).slice(0,7))).length}/></View>
 <Heading small>Most recent workout</Heading>
 {history.loading?<ActivityIndicator/>:history.errorMessage?<Label>{history.errorMessage}</Label>:recent?<WorkoutHistoryCard workout={recent} expanded={expanded} onToggle={()=>setExpanded(v=>!v)}/>:<Panel><Label>No workouts yet. Start your first session in Workout.</Label></Panel>}
 <Heading small>Training activity</Heading><StatsPeriodSelector range={history.range} periodLabel={history.periodLabel} canGoNext={history.canGoNext} onRangeChange={history.selectRange} onPrevious={history.goPrevious} onNext={history.goNext}/>
 {history.loading?<ActivityIndicator/>:history.errorMessage?<Label>{history.errorMessage}</Label>:<><StatsSummary stats={history.stats}/><VolumeLineChart data={history.progressData}/></>}
 {!history.loading&&!history.errorMessage&&records.length>0&&<Panel><Heading small>Heaviest recorded lifts</Heading>{records.map(r=><View key={r.name} style={{flexDirection:"row",justifyContent:"space-between",gap:6}}><Label>{r.name}</Label><Label>{weight(r.weight)}</Label></View>)}</Panel>}
 <Action label="Workout calendar" secondary onPress={()=>router.navigate('/(tabs)/Profile')}/>
 </Page>;
}
