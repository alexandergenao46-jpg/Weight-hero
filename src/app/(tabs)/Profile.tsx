
import AchievementSection from '@/components/profile/AchievementSection';
import BodyWeightProgress from '@/components/profile/BodyWeightProgress';
import { AvatarEditor, ProfileAvatar } from '@/components/profile/ProfileAvatar';
import SocialSection from '@/components/profile/SocialSection';
import WorkoutCalendar from '@/components/profile/WorkoutCalendar';
import { Action, Heading, Label, Metric, Page, Panel, useDashboard } from '@/components/ui/Dashboard';
import FlipCard from '@/components/ui/FlipCard';
import { displayWeight, usePreferences } from '@/contexts/PreferencesContext';
import { useFitnessProfile } from '@/hooks/useFitnessProfile';
import { useProfileAvatar } from '@/hooks/useProfileAvatar';
import { useWorkoutHistory } from '@/hooks/useWorkoutHistory';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, Text, View, useWindowDimensions } from 'react-native';

export default function ProfileScreen(){
 const {colors,scale,contentWidth}=useDashboard();
 const {unit}=usePreferences();
 const fitness=useFitnessProfile();
 const history=useWorkoutHistory();
 const [extra,setExtra]=useState<'fitness'|'achievements'|'social'|'avatar'|null>(null);
 const avatar=useProfileAvatar();
 const {fontScale}=useWindowDimensions();
 const [avatarSpace,setAvatarSpace]=useState(0);
 const cardHeight=Math.max(365,Math.min(430,contentWidth*.94))+Math.max(0,fontScale-1)*270;
 const face={height:cardHeight,borderWidth:2,borderColor:colors.accent,padding:scale(14),justifyContent:'space-between' as const};
 const fmt=(v:number|null)=>v===null?'—':`${displayWeight(v,unit)} ${unit}`;

 return <Page>
 <Heading>Profile</Heading>
 {fitness.error?<Label>{fitness.error}</Label>:null}

 <FlipCard
 front={flip=><Panel style={face}>
 <Pressable accessibilityRole="button" accessibilityLabel="Flip profile card to settings" onPress={flip} style={{flex:1,justifyContent:'space-between',gap:8}}>

 <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}><Heading small>{fitness.username||'Your Hero'}</Heading><Ionicons name="sync-outline" color={colors.accent} size={24}/></View>

 <View style={{flex:1,minHeight:0,alignItems:'center',backgroundColor:colors.inner,borderRadius:12,padding:10,gap:8}}><View style={{flex:1,minHeight:0,width:'100%',alignItems:'center',justifyContent:'center'}} onLayout={({nativeEvent})=>{const {width,height}=nativeEvent.layout;setAvatarSpace(Math.min(width,height));}}>{avatarSpace>0&&<ProfileAvatar avatar={avatar} size={Math.min(206,avatarSpace)}/>}</View><Text style={{color:colors.accent,fontWeight:'800',textAlign:'center'}}>WEIGHT HERO</Text></View>

 <View style={{flexDirection:'row',gap:6}}><Metric label="Height" value={fitness.heightCm===null?'—':`${fitness.heightCm} cm`}/><Metric label="Weight" value={fmt(fitness.currentWeight)}/><Metric label="Level" value={fitness.loading?'—':fitness.level}/></View>

 <Text style={{textAlign:'center',fontSize:scale(12),color:colors.accent,fontWeight:'800'}}>TAP TO FLIP · SETTINGS & MORE</Text>
 </Pressable>
 </Panel>}

 back={flip=><Panel style={face}>
 <Pressable accessibilityRole="button" accessibilityLabel="Flip back to hero card" onPress={flip} style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',minHeight:48}}><Heading small>Hero control panel</Heading><Ionicons name="sync-outline" size={24} color={colors.accent}/></Pressable>

 <View style={{flex:1,flexDirection:'row',flexWrap:'wrap',alignContent:'center',gap:8}}>{[{label:'Settings',go:()=>router.push('/settings')},{label:'Edit profile',go:()=>setExtra('fitness')},{label:'Change picture',go:()=>setExtra('avatar')},{label:'Achievements',go:()=>setExtra('achievements')},{label:'Friends / Discord',go:()=>setExtra('social')}].map(a=><View key={a.label} style={{width:'47%',flexGrow:1}}><Action label={a.label} secondary onPress={a.go}/></View>)}</View>

 <Label>Choose a personal picture or curated avatar.</Label>
 <Action label="FLIP BACK" onPress={flip}/>
 </Panel>}/>

 {extra==='avatar'&&<AvatarEditor avatar={avatar} onClose={()=>setExtra(null)}/>}

 {extra==='fitness'&&<><BodyWeightProgress fitness={fitness}/><Action label="Close profile editor" secondary onPress={()=>setExtra(null)}/></>}

 {extra==='achievements'&&<>{history.loading?<ActivityIndicator/>:history.errorMessage?<Label>{history.errorMessage}</Label>:<AchievementSection workouts={history.workouts}/>}<Action label="Close achievements" secondary onPress={()=>setExtra(null)}/></>}

 {extra==='social'&&<SocialSection onClose={()=>setExtra(null)}/>}

 <Heading small>Workout calendar</Heading>
 {history.loading?<ActivityIndicator/>:history.errorMessage?<Panel><Label>{history.errorMessage}</Label><Action label="Retry" onPress={()=>void history.reload()}/></Panel>:<WorkoutCalendar workouts={history.workouts}/>}

 {extra!=='fitness'&&<BodyWeightProgress fitness={fitness}/>}
 </Page>;
}
