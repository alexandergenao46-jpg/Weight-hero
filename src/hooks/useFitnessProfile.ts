import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { supabase } from '@/services/supabase';
import { formatLocalDate } from '@/utils/workoutStats';
export type WeightEntry = {date:string; pounds:number};
export type FitnessData = {heightCm:number|null; goalWeight:number|null; entries:WeightEntry[]};
const empty:FitnessData={heightCm:null,goalWeight:null,entries:[]};
const positive=(v:unknown)=>typeof v==='number'&&Number.isFinite(v)&&v>0?v:null;
function parse(raw:unknown):FitnessData {
 const data=(raw&&typeof raw==='object'?raw:{}) as Partial<FitnessData>;
 return {heightCm:positive(data.heightCm),goalWeight:positive(data.goalWeight),entries:Array.isArray(data.entries)?data.entries.filter(e=>e&&typeof e.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(e.date)&&positive(e.pounds)!==null).sort((a,b)=>a.date.localeCompare(b.date)):[]};
}
// Private user-owned auth metadata: no new database schema. Limited to 365 daily entries.
export function useFitnessProfile(){
 const [data,setData]=useState<FitnessData>(empty);const [username,setUsername]=useState('');const [level,setLevel]=useState(1);const [loading,setLoading]=useState(true);const [error,setError]=useState('');
 useFocusEffect(useCallback(()=>{let live=true;setLoading(true);setError('');void (async()=>{try{const {data:{user},error}=await supabase.auth.getUser();if(error)throw error;if(!user)throw new Error('Sign in first.');if(live)setData(parse(user.user_metadata?.fitness_profile));const result=await supabase.from('profiles').select('username, level').eq('user_id',user.id).single();if(result.error)throw result.error;if(live){setUsername(result.data.username||'Hero');setLevel(Number(result.data.level)||1);}}catch(e){if(live)setError((e as {message?:string})?.message||'Unable to load profile.');}finally{if(live)setLoading(false);}})();return()=>{live=false;};},[]));
 async function save(changes:{heightCm?:number;goalWeight?:number;pounds?:number}){
  const {data:{user},error}=await supabase.auth.getUser();if(error)throw error;if(!user)throw new Error('Sign in first.');const old=parse(user.user_metadata?.fitness_profile);const today=formatLocalDate(new Date());const entries=changes.pounds===undefined?old.entries:[...old.entries.filter(e=>e.date!==today),{date:today,pounds:changes.pounds}].sort((a,b)=>a.date.localeCompare(b.date)).slice(-365);
  const next={heightCm:changes.heightCm??old.heightCm,goalWeight:changes.goalWeight??old.goalWeight,entries};const result=await supabase.auth.updateUser({data:{fitness_profile:next}});if(result.error)throw result.error;setData(next);
 }
 return {...data,currentWeight:data.entries[data.entries.length-1]?.pounds??null,username,level,loading,error,save};
}
