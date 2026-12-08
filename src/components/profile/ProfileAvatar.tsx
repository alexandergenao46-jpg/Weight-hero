import Ionicons from '@expo/vector-icons/Ionicons';
import { Image, Pressable, Text, View, ActivityIndicator } from 'react-native';
import type { ComponentProps } from 'react';
import { AVATARS, type AvatarId, useProfileAvatar } from '@/hooks/useProfileAvatar';
import { Action, Heading, Label, Panel, useDashboard } from '@/components/ui/Dashboard';
const icons:Record<AvatarId,ComponentProps<typeof Ionicons>['name']>={default:'person',strength:'barbell',flame:'flame',shield:'shield',star:'star',lightning:'flash',mountain:'trail-sign'};
const shades:Record<AvatarId,string>={default:'#64748B',strength:'#426B0B',flame:'#B45309',shield:'#2563EB',star:'#A16207',lightning:'#7C3AED',mountain:'#0F766E'};
export function ProfileAvatar({avatar,size}:{avatar:ReturnType<typeof useProfileAvatar>;size:number}){
 const id=avatar.choice.kind==='preset'?avatar.choice.id:'default';
 return <View style={{width:size,height:size,borderRadius:size/2,backgroundColor:shades[id],alignItems:'center',justifyContent:'center',overflow:'hidden',borderWidth:2,borderColor:'#83B747'}}>{avatar.uri?<Image source={{uri:avatar.uri}} accessibilityLabel="Your profile picture" style={{width:'100%',height:'100%'}} resizeMode="cover"/>:<Ionicons name={icons[id]} size={size*.52} color="#FFFFFF"/>}</View>;
}
export function AvatarEditor({avatar,onClose}:{avatar:ReturnType<typeof useProfileAvatar>;onClose:()=>void}){
 const {colors,scale}=useDashboard();return <Panel><Heading small>Profile picture</Heading><Label>Choose an avatar or upload your own JPEG photo. Uploaded photos are private to your account in this version.</Label>{avatar.loading?<ActivityIndicator/>:<><View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{AVATARS.map(id=><Pressable key={id} disabled={avatar.busy} accessibilityRole="button" accessibilityLabel={`Choose ${id} avatar`} accessibilityState={{selected:avatar.choice.kind==='preset'&&avatar.choice.id===id}} onPress={()=>void avatar.choose(id)} style={{flexBasis:'30%',flexGrow:1,minHeight:74,alignItems:'center',justifyContent:'center',padding:8,borderRadius:10,borderWidth:2,borderColor:avatar.choice.kind==='preset'&&avatar.choice.id===id?colors.accent:colors.border,backgroundColor:colors.inner}}><Ionicons name={icons[id]} size={scale(27)} color={colors.text}/><Text style={{fontSize:scale(12),color:colors.text,textTransform:'capitalize'}}>{id}</Text></Pressable>)}</View><Action label={avatar.busy?'Saving…':'Upload photo'} disabled={avatar.busy} onPress={()=>void avatar.upload()}/><Action label="Remove photo / use default" disabled={avatar.busy} secondary onPress={()=>void avatar.choose('default')}/></>}{avatar.error?<Label>{avatar.error}</Label>:null}<Action label="Close" secondary disabled={avatar.busy} onPress={onClose}/></Panel>;
}
