import LockedExercises from '@/components/ranks/LockedExercises';
import { Page, Heading, Action, Label } from '@/components/ui/Dashboard';
import ExerciseProgressSection from '@/components/stats/ExerciseProgressSection';
import PlayerProgressCard from '@/components/progression/PlayerProgressCard';
import StrengthSection from '@/components/ranks/StrengthSection';
import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
export default function RanksScreen(){
 const [section,setSection]=useState<'collection'|'leaderboard'|'strength'>('collection');
 return <Page><Heading>Ranks</Heading><PlayerProgressCard/><View style={{flexDirection:'row',gap:8}}><View style={{flex:1}}><Action label="Collection" secondary={section!=='collection'} onPress={()=>setSection('collection')}/></View><View style={{flex:1}}><Action label="Leaderboard" secondary={section!=='leaderboard'} onPress={()=>setSection('leaderboard')}/></View><View style={{flex:1}}><Action label="Strength" secondary={section!=='strength'} onPress={()=>setSection('strength')}/></View></View>{section==='collection'?<><LockedExercises/><ExerciseProgressSection/></>:section==='strength'?<StrengthSection/>:<><Heading small>Global competition</Heading><Label>Compare overall experience with other players.</Label><Action label="OPEN LEADERBOARD" onPress={()=>router.push('/rank')}/></>}<Label>Exercise and player ranks measure EXP. Relative strength is a separate measurement.</Label></Page>;
}
