import type { WorkoutHistoryItem } from '@/types/workoutHistory';
import { getWorkoutTotals } from '@/utils/workoutStats';
import { Panel, Heading, Label, useDashboard } from '@/components/ui/Dashboard';
import { View, Text } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
// Deterministic milestones: no mutable coins or invented rewards. Recomputed from recorded workouts.
export default function AchievementSection({workouts}:{workouts:WorkoutHistoryItem[]}){
 const {colors}=useDashboard();const completed=workouts.filter(w=>getWorkoutTotals(w).sets>0);const count=completed.length;const exercises=new Set(completed.flatMap(w=>w.workout_exercises.filter(e=>e.workout_sets.some(s=>s.completed)).map(e=>e.exercise_id))).size;const sets=completed.reduce((n,w)=>n+getWorkoutTotals(w).sets,0);const milestones=[{name:'First workout',done:count>=1,coins:10},{name:'10 workouts',done:count>=10,coins:50},{name:'50 workouts',done:count>=50,coins:100},{name:'100 sets',done:sets>=100,coins:50},{name:'10 exercises',done:exercises>=10,coins:50},{name:'25 exercises',done:exercises>=25,coins:100}];
 return <Panel><Heading small>Achievements</Heading><Label>{milestones.filter(m=>m.done).length} / {milestones.length} ribbons · {milestones.reduce((n,m)=>n+(m.done?m.coins:0),0)} earned coins</Label><View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{milestones.map(m=><View key={m.name} style={{width:'47%',flexGrow:1,backgroundColor:colors.inner,borderRadius:10,padding:10,gap:5,opacity:m.done?1:.6}}><Ionicons name={m.done?'ribbon':'lock-closed-outline'} size={28} color={m.done?'#D4AF37':colors.muted}/><Text style={{color:colors.text,fontWeight:'700'}}>{m.name}</Text><Label>{m.done?'Unlocked':'Locked'} · {m.coins} coins</Label></View>)}</View><Label>Coins are milestone totals, not a spendable balance yet.</Label></Panel>;
}
