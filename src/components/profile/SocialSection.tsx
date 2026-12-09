import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { ActivityIndicator, Linking, Text, TextInput, View } from 'react-native';
import { Action, Heading, Label, Panel, useDashboard } from '@/components/ui/Dashboard';
import { supabase } from '@/services/supabase';
import { getRankFromLevel } from '@/utils/rankSystem';

type Relationship = 'none' | 'incoming' | 'outgoing' | 'friend';
type Player = {user_id:string; username:string; relationship:Relationship; xp?:number; level?:number};
type RankRow = {placement:number; username:string; xp:number; level:number; is_you:boolean};
type FriendAction = 'send'|'accept'|'decline'|'cancel'|'remove';
const message=(e:unknown)=>(e as {message?:string})?.message || 'Unable to complete request.';
const invite=(process.env.EXPO_PUBLIC_DISCORD_INVITE_URL ?? '').trim();
const validInvite=/^https:\/\/(?:discord\.gg\/|discord\.com\/invite\/)[A-Za-z0-9-]+\/?$/.test(invite);

export default function SocialSection({onClose}:{onClose:()=>void}) {
 const {colors,scale}=useDashboard();
 const [query,setQuery]=useState(''); const [searched,setSearched]=useState('');
 const [results,setResults]=useState<Player[]>([]); const [friends,setFriends]=useState<Player[]>([]);
 const [ranking,setRanking]=useState<RankRow[]>([]); const [busy,setBusy]=useState(false);
 const [error,setError]=useState(''); const [loaded,setLoaded]=useState(false);
 const lock=useRef(false); const generation=useRef(0);
 const load=useCallback(async (search:string, token:number)=>{
   const [list,board,found]=await Promise.all([
     supabase.rpc('weight_hero_friends_list'),supabase.rpc('weight_hero_friends_xp'),
     search.length>=2?supabase.rpc('weight_hero_friends_search',{p_query:search}):Promise.resolve({data:[],error:null})
   ]);
   if(token!==generation.current)return;
   if(list.error)throw list.error;if(board.error)throw board.error;if(found.error)throw found.error;
   setFriends((list.data??[]) as Player[]);setRanking((board.data??[]) as RankRow[]);
   setResults((found.data??[]) as Player[]);setSearched(search);setLoaded(true);
 },[]);
 const run=useCallback(async (work:(token:number)=>Promise<void>)=>{
   if(lock.current)return;lock.current=true;const token=++generation.current;setBusy(true);setError('');
   try{await work(token);}catch(e){if(token===generation.current)setError(message(e));}
   finally{if(token===generation.current){lock.current=false;setBusy(false);}}
 },[]);
 useFocusEffect(useCallback(()=>{void run(t=>load('',t));return()=>{generation.current++;lock.current=false;};},[run,load]));
 function change(id:string,action:FriendAction){void run(async t=>{const {error}=await supabase.rpc('weight_hero_friend_action',{p_other:id,p_action:action});if(error)throw error;await load(searched,t);});}
 function playerRow(p:Player){return <View key={p.user_id} style={{backgroundColor:colors.inner,borderRadius:10,padding:scale(10),gap:scale(6)}}>
   <Text style={{color:colors.text,fontSize:scale(15),fontWeight:'800'}}>{p.username}</Text>
   {p.relationship==='friend'?<><Label>Friend{p.level===undefined?'':` · ${getRankFromLevel(Number(p.level)||1).name} · Level ${p.level}`} </Label><Action label="Remove friend" secondary disabled={busy} onPress={()=>change(p.user_id,'remove')}/></>:p.relationship==='incoming'?<><Label>Incoming request</Label><View style={{flexDirection:'row',gap:6}}><View style={{flex:1}}><Action label="Accept" disabled={busy} onPress={()=>change(p.user_id,'accept')}/></View><View style={{flex:1}}><Action label="Decline" secondary disabled={busy} onPress={()=>change(p.user_id,'decline')}/></View></View></>:p.relationship==='outgoing'?<><Label>Request sent</Label><Action label="Cancel request" secondary disabled={busy} onPress={()=>change(p.user_id,'cancel')}/></>:<Action label="Send friend request" disabled={busy} onPress={()=>change(p.user_id,'send')}/>}
 </View>;}
 return <Panel>
  <Heading small>Friends & community</Heading><Label>Find other heroes by username. Friends must accept your request before they appear in your private friends list. Photos, email and workout records are not shared.</Label>
  <TextInput accessibilityLabel="Search usernames" placeholder="Search username (2+ characters)" placeholderTextColor={colors.muted} value={query} maxLength={50} onChangeText={setQuery} editable={!busy} autoCapitalize="none" autoCorrect={false} onSubmitEditing={()=>void run(t=>load(query.trim(),t))} style={{backgroundColor:colors.inner,color:colors.text,borderColor:colors.border,borderWidth:1,borderRadius:10,minHeight:48,padding:scale(10),fontSize:scale(14)}}/>
  <Action label="Search players" disabled={busy||query.trim().length<2} onPress={()=>void run(t=>load(query.trim(),t))}/>
  <Action label="Refresh friends & leaderboard" secondary disabled={busy} onPress={()=>void run(t=>load(searched,t))}/>
  {busy?<ActivityIndicator color={colors.accent}/>:null}{error?<Label>{error} — verify friends.sql was executed.</Label>:null}
  {searched?<><Heading small>Search results</Heading>{results.length?results.map(p=>playerRow(friends.find(f=>f.user_id===p.user_id)??p)):<Label>No matching players.</Label>}</>:null}
  {loaded?<>{(['incoming','outgoing','friend'] as const).map(rel=><View key={rel} style={{gap:scale(8)}}><Heading small>{rel==='incoming'?'Incoming requests':rel==='outgoing'?'Sent requests':'My friends'}</Heading>{friends.filter(p=>p.relationship===rel).length?friends.filter(p=>p.relationship===rel).map(playerRow):<Label>{rel==='friend'?'No accepted friends yet.':'No requests.'}</Label>}</View>)}
   <Heading small>Friends EXP leaderboard</Heading><Label>You and accepted friends · lifetime EXP · top 100 · ties share placement.</Label>
   {ranking.map((p,i)=><View key={`${p.placement}:${i}`} style={{flexDirection:'row',alignItems:'center',gap:8,padding:scale(10),backgroundColor:colors.inner,borderRadius:10,borderWidth:1,borderColor:p.is_you?colors.accent:colors.border}}><Text style={{color:colors.accent,fontWeight:'900',fontSize:scale(17)}}>#{p.placement}</Text><View style={{flex:1,minWidth:0}}><Text style={{color:colors.text,fontWeight:'800'}}>{p.username}{p.is_you?' (You)':''}</Text><Label>{getRankFromLevel(Number(p.level)||1).name} · Level {p.level}</Label></View><Text style={{color:colors.text,fontWeight:'800'}}>{Number(p.xp).toLocaleString()} XP</Text></View>)}
   <Label>For friends-only strength scores, choose Friends only in Ranks → Strength. Only opted-in players appear.</Label></>:null}
  <Heading small>Discord</Heading><Label>{validInvite?'Join the Weight Hero community on Discord.':'Community invite not configured yet.'}</Label>
  <Action label="Join Discord" disabled={!validInvite} onPress={()=>{if(validInvite)void Linking.openURL(invite).catch(e=>setError(message(e)));}}/>
  <Action label="Close community" secondary onPress={onClose}/>
 </Panel>;
}
