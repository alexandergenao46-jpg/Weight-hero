import { useWorkoutHistory } from '@/hooks/useWorkoutHistory';
import { useFitnessProfile } from '@/hooks/useFitnessProfile';
import { displayWeight, usePreferences } from '@/contexts/PreferencesContext';
import { Heading, Label, Panel } from '@/components/ui/Dashboard';
import { ActivityIndicator, View } from 'react-native';
import { getExerciseName } from '@/utils/workoutStats';
export default function StrengthSection(){
 const history=useWorkoutHistory();const fitness=useFitnessProfile();const {unit}=usePreferences();const best=new Map<number,{name:string;weight:number;reps:number;estimate:number;ratio:number}>();
 for(const w of history.workouts){const date=w.workout_date.slice(0,10);const logs=fitness.entries.filter(e=>e.date<=date);const bw=logs[logs.length-1]?.pounds;if(!bw)continue;for(const e of w.workout_exercises){const name=getExerciseName(e);if(/assisted|pull.up|push.up|dip|plank|carry/i.test(name))continue;for(const s of e.workout_sets){const weight=Number(s.weight);if(!s.completed||!Number.isFinite(weight)||weight<=0||s.reps<1||s.reps>12)continue;const estimate=s.reps===1?weight:weight*(1+s.reps/30);const ratio=estimate/bw;if(ratio>(best.get(e.exercise_id)?.ratio??0))best.set(e.exercise_id,{name,weight,reps:s.reps,estimate,ratio});}}}
 const entries=[...best.values()].sort((a,b)=>b.ratio-a.ratio);
 return <Panel><Heading small>Relative strength</Heading><Label>Estimated one-rep max divided by the latest body weight recorded on or before the workout. Compare the same exercise only. Bodyweight and assistance-based movements are excluded.</Label>{history.loading||fitness.loading?<ActivityIndicator/>:history.errorMessage||fitness.error?<Label>{history.errorMessage||fitness.error}</Label>:!entries.length?<Label>Log your body weight, then complete a weighted exercise with 1–12 reps to see your strength ratio.</Label>:entries.map(e=><View key={e.name} style={{gap:3,paddingVertical:8}}><Heading small>{e.name}</Heading><Label>{e.ratio.toFixed(2)}× body weight · estimated {displayWeight(Math.round(e.estimate),unit)} {unit} 1RM</Label><Label>From {displayWeight(e.weight,unit)} {unit} × {e.reps}</Label></View>)}<Label>Personal estimates only. Competitive strength leaderboards require a separately secured scoring system.</Label></Panel>;
}
