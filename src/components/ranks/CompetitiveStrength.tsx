import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { ActivityIndicator, Text, View } from 'react-native';
import { Action, Heading, Label, Panel, useDashboard } from '@/components/ui/Dashboard';
import { useFitnessProfile } from '@/hooks/useFitnessProfile';
import { displayWeight, usePreferences } from '@/contexts/PreferencesContext';
import { supabase } from '@/services/supabase';

const lifts = ['Bench Press', 'Barbell Squat', 'Deadlift'] as const;
const filters = [ ['all', 'Everyone'], ['weight', 'My weight class'], ['height', 'My height class'], ['both', 'Both classes'] ] as const;
type Lift = typeof lifts[number];
type Filter = typeof filters[number][0];
type Row = { placement: number; username: string; strength_ratio: number; is_you: boolean };
const errorText = (e: unknown) => (e as {message?: string})?.message || 'Unable to load competition.';

export default function CompetitiveStrength() {
  const { colors, scale } = useDashboard();
  const { unit } = usePreferences();
  const fitness = useFitnessProfile();
  const [joined, setJoined] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [accountError, setAccountError] = useState('');
  const [lift, setLift] = useState<Lift>('Bench Press');
  const [filter, setFilter] = useState<Filter>('all');
  const [friendsOnly,setFriendsOnly]=useState(false);
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState<{key:string; rows:Row[]; error:string} | null>(null);
  const key = `${lift}:${filter}:${friendsOnly}:${version}`;

  useFocusEffect(useCallback(() => {
    let active = true;
    setJoined(null);
    setAccountError('');
    void (async () => {
      try {
        const {data:{user},error} = await supabase.auth.getUser();
        if (error) throw error;
        if (!user) throw new Error('Sign in first.');
        if (active) { setJoined(user.user_metadata?.strength_competition === true); setVersion(v=>v+1); }
      } catch (e) { if (active) setAccountError(errorText(e)); }
    })();
    return () => { active = false; };
  }, []));

  useEffect(() => {
    if (!joined) return;
    let active = true;
    void (async () => {
      try {
        const {data,error} = await supabase.rpc(friendsOnly?'weight_hero_friends_strength':'weight_hero_strength_leaderboard', {p_exercise:lift,p_filter:filter});
        if (error) throw error;
        const rows = ((data ?? []) as Row[]).map(r=>({...r, placement:Number(r.placement), strength_ratio:Number(r.strength_ratio)}));
        if (active) setResult({key,rows,error:''});
      } catch(e) {
        if (active) setResult({key,rows:[],error:errorText(e)});
      }
    })();
    return () => {active = false;};
  }, [joined,lift,filter,friendsOnly,key]);

  async function changeConsent(next:boolean) {
    if (busy) return;
    setBusy(true); setAccountError('');
    try {
      const {error} = await supabase.auth.updateUser({data:{strength_competition:next}});
      if (error) throw error;
      setJoined(next); setResult(null); setVersion(v=>v+1);
    } catch(e) { setAccountError(errorText(e)); }
    finally { setBusy(false); }
  }

  const validWeight = fitness.currentWeight !== null && fitness.currentWeight >= 50 && fitness.currentWeight <= 1000;
  const validHeight = fitness.heightCm !== null && fitness.heightCm >= 90 && fitness.heightCm <= 250;
  const weightBand = validWeight ? Math.floor(fitness.currentWeight! / 25) * 25 : null;
  const heightBand = validHeight ? Math.floor(fitness.heightCm! / 10) * 10 : null;
  const missingClass = ((filter==='weight'||filter==='both')&&!validWeight) || ((filter==='height'||filter==='both')&&!validHeight);
  const ready = result?.key === key;
  return <Panel>
    <Heading small>Strength competition</Heading>
    <Label>Compare the same lift by estimated 1RM divided by recorded body weight. Separate from EXP. Self-reported, recreational rankings — not verified competition.</Label>
    <Label>Joining shares your username, rounded strength ratio and leaderboard placement with other participants, including size-class comparisons. Exact height, weight and workout records are not returned, but class membership may be inferred. Leave at any time to remove yourself from future results.</Label>
    {accountError ? <Label>{accountError}</Label> : null}
    {joined===null ? (accountError ? <Label>Return to this tab to retry.</Label> : <ActivityIndicator color={colors.accent}/>) : <Action label={joined?'Leave strength competition':'Join strength competition'} secondary={joined} disabled={busy} onPress={()=>void changeConsent(!joined)}/>}
    {joined ? <>
      <Label>Choose a lift</Label>
      <View style={{flexDirection:'row',flexWrap:'wrap',gap:scale(6)}}>{lifts.map(l=><View key={l} style={{flexGrow:1,minWidth:'28%'}}><Action label={l} secondary={lift!==l} onPress={()=>setLift(l)}/></View>)}</View>
      <Label>Competition group</Label>
      <View style={{flexDirection:'row',gap:scale(6)}}><View style={{flex:1}}><Action label="All players" secondary={friendsOnly} onPress={()=>setFriendsOnly(false)}/></View><View style={{flex:1}}><Action label="Friends only" secondary={!friendsOnly} onPress={()=>setFriendsOnly(true)}/></View></View>
      {friendsOnly?<Label>Only you and accepted friends who joined strength competition are included.</Label>:null}
      <Label>Compare with</Label>
      <View style={{flexDirection:'row',flexWrap:'wrap',gap:scale(6)}}>{filters.map(([id,label])=><View key={id} style={{flexGrow:1,minWidth:'45%'}}><Action label={label} secondary={filter!==id} onPress={()=>setFilter(id)}/></View>)}</View>
      <Label>My weight class: {weightBand===null?'Log your body weight in Profile':`${displayWeight(weightBand,unit)} to under ${displayWeight(weightBand+25,unit)} ${unit}`} · My height class: {heightBand===null?'Enter your height in Profile':`${heightBand} to under ${heightBand+10} cm`}</Label>
      <Label>Classes use 25 lb and 10 cm bands. Your current class is based on your latest weight and height. A lift qualifies only if logged body weight exists on or within 30 days before that workout; weight class is based on that historical measurement. Height uses the current profile value.</Label>
      <Action label="Refresh leaderboard" secondary onPress={()=>setVersion(v=>v+1)}/>
      {fitness.loading ? <ActivityIndicator color={colors.accent}/> : missingClass ? <Label>Enter the missing measurement in Profile to use this filter.</Label> : !ready ? <ActivityIndicator color={colors.accent}/> : result.error ? <Label>{result.error} — check that {friendsOnly?'friends.sql':'strength_leaderboard.sql'} has been installed.</Label> : result.rows.length===0 ? <Label>No qualifying scores yet. Log body weight before training, then save a completed set of 1–12 reps on this lift.</Label> : <>
        <Label>Top 100 results · equal rounded ratios share a place</Label>
        {result.rows.map((r,i)=><View key={`${r.placement}:${i}`} style={{backgroundColor:colors.inner,borderRadius:10,padding:scale(10),borderWidth:1,borderColor:r.is_you?colors.accent:colors.border,flexDirection:'row',alignItems:'center',gap:scale(8)}}>
          <Text style={{fontSize:scale(18),fontWeight:'900',color:colors.accent}}>#{r.placement}</Text>
          <Text style={{flex:1,minWidth:0,fontWeight:'700',color:colors.text,fontSize:scale(14)}}>{r.username}{r.is_you?' (You)':''}</Text>
          <Text style={{fontWeight:'900',color:colors.text,fontSize:scale(15)}}>{r.strength_ratio.toFixed(3)}× BW</Text>
        </View>)}
        {!result.rows.some(r=>r.is_you) ? <Label>You may not have a qualifying lift in this filter or may be outside the top 100.</Label> : null}
      </>}
    </> : null}
  </Panel>;
}
