import { useProfileAvatar } from '@/hooks/useProfileAvatar';
import { ProfileAvatar, AvatarEditor } from '@/components/profile/ProfileAvatar';
import { useState } from 'react';
import { ActivityIndicator, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Page, Heading, Label, Panel, Action, Metric, useDashboard } from '@/components/ui/Dashboard';
import FlipCard from '@/components/ui/FlipCard';
import WorkoutCalendar from '@/components/profile/WorkoutCalendar';
import BodyWeightProgress from '@/components/profile/BodyWeightProgress';
import AchievementSection from '@/components/profile/AchievementSection';
import { useWorkoutHistory } from '@/hooks/useWorkoutHistory';
import { useFitnessProfile } from '@/hooks/useFitnessProfile';
import { displayWeight, usePreferences } from '@/contexts/PreferencesContext';
export default function ProfileScreen(){
 const {colors,scale,contentWidth}=useDashboard();const {unit}=usePreferences();const fitness=useFitnessProfile();const history=useWorkoutHistory();const [extra,setExtra]=useState<'fitness'|'achievements'|'social'|'avatar'|null>(null);const avatar=useProfileAvatar();const {fontScale}=useWindowDimensions();
 const cardHeight=Math.max(390,Math.min(510,contentWidth*1.15)) + Math.max(0,fontScale-1)*250;
 const face={height:cardHeight,borderWidth:2,borderColor:colors.accent,padding:scale(14),justifyContent:'space-between' as const};
 const fmt=(v:number|null)=>v===null?'—':`${displayWeight(v,unit)} ${unit}`;
 return <Page><Heading>Profile</Heading>{fitness.error?<Label>{fitness.error}</Label>:null}
 <FlipCard front={flip=><Panel style={face}><Pressable accessibilityRole="button" accessibilityLabel="Flip profile card to settings" onPress={flip} style={{flex:1,justifyContent:'space-between',gap:8}}><View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}><Heading small>{fitness.username||'Your Hero'}</Heading><Ionicons name="sync-outline" color={colors.accent} size={24}/></View><View style={{flex:1,minHeight:0,alignItems:'center',justifyContent:'center',backgroundColor:colors.inner,borderRadius:12}}><ProfileAvatar avatar={avatar} size={Math.min(164,contentWidth*.40)}/><Text style={{position:'absolute',bottom:8,color:colors.accent,fontWeight:'800'}}>WEIGHT HERO</Text></View><View style={{flexDirection:'row',gap:6}}><Metric label="Height" value={fitness.heightCm===null?'—':`${fitness.heightCm} cm`}/><Metric label="Weight" value={fmt(fitness.currentWeight)}/><Metric label="Level" value={fitness.loading?'—':fitness.level}/></View><Text style={{textAlign:'center',fontSize:scale(12),color:colors.accent,fontWeight:'800'}}>TAP TO FLIP · SETTINGS & MORE</Text></Pressable></Panel>} back={flip=><Panel style={face}><Pressable accessibilityRole="button" accessibilityLabel="Flip back to hero card" onPress={flip} style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',minHeight:48}}><Heading small>Hero control panel</Heading><Ionicons name="sync-outline" size={24} color={colors.accent}/></Pressable><View style={{flex:1,flexDirection:'row',flexWrap:'wrap',alignContent:'center',gap:8}}>{[{label:'Settings',go:()=>router.push('/settings')},{label:'Edit profile',go:()=>setExtra('fitness')},{label:'Change picture',go:()=>setExtra('avatar')},{label:'Achievements',go:()=>setExtra('achievements')},{label:'Friends / Discord',go:()=>setExtra('social')}].map(a=><View key={a.label} style={{width:'47%',flexGrow:1}}><Action label={a.label} secondary onPress={a.go}/></View>)}</View><Label>Choose a personal picture or curated avatar.</Label><Action label="FLIP BACK" onPress={flip}/></Panel>}/>
 {extra==='avatar'&&<AvatarEditor avatar={avatar} onClose={()=>setExtra(null)}/>}
 {extra==='fitness'&&<><BodyWeightProgress fitness={fitness}/><Action label="Close profile editor" secondary onPress={()=>setExtra(null)}/></>}{extra==='achievements'&&<>{history.loading?<ActivityIndicator/>:history.errorMessage?<Label>{history.errorMessage}</Label>:<AchievementSection workouts={history.workouts}/>}<Action label="Close achievements" secondary onPress={()=>setExtra(null)}/></>}{extra==='social'&&<Panel><Heading small>Community</Heading><Label>Friends and Discord are planned. A community invite link and friendship database have not been configured.</Label><Action label="Close" secondary onPress={()=>setExtra(null)}/></Panel>}
 <Heading small>Workout calendar</Heading>{history.loading?<ActivityIndicator/>:history.errorMessage?<Panel><Label>{history.errorMessage}</Label><Action label="Retry" onPress={()=>void history.reload()}/></Panel>:<WorkoutCalendar workouts={history.workouts}/>}
 {extra!=='fitness'&&<BodyWeightProgress fitness={fitness}/>}
 </Page>;
}
