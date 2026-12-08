import { useCallback, useState, useRef } from 'react';
import { useFocusEffect } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { decode } from 'base64-arraybuffer';
import { supabase } from '@/services/supabase';
export const AVATARS = ['default','strength','flame','shield','star','lightning','mountain'] as const;
export type AvatarId = typeof AVATARS[number];
type Choice = {kind:'preset';id:AvatarId}|{kind:'photo';path:string};
const initial:Choice={kind:'preset',id:'default'};
const bucket='weight-hero-private-avatars';
function parse(value:unknown,uid:string):Choice{
 if(value && typeof value==='object'){
  const v=value as Record<string,unknown>;
  if(v.kind==='preset'&&AVATARS.includes(v.id as AvatarId)) return {kind:'preset',id:v.id as AvatarId};
  if(v.kind==='photo'&&typeof v.path==='string'&&v.path.startsWith(uid+'/')&&/^\d+-[a-z0-9]+\.jpg$/.test(v.path.slice(uid.length+1)))return {kind:'photo',path:v.path};
 }
 return initial;
}
async function signed(choice:Choice){if(choice.kind!=='photo')return null;const {data,error}=await supabase.storage.from(bucket).createSignedUrl(choice.path,3600);if(error)throw error;return data.signedUrl;}
async function remove(path:string){const {error}=await supabase.storage.from(bucket).remove([path]);if(error)throw error;}
export function useProfileAvatar(){
 const [choice,setChoice]=useState<Choice>(initial),[uri,setUri]=useState<string|null>(null),[busy,setBusy]=useState(false),[loading,setLoading]=useState(true),[error,setError]=useState('');const inFlight=useRef(false);
 useFocusEffect(useCallback(()=>{let live=true;async function load(){try{const {data:{user},error}=await supabase.auth.getUser();if(error)throw error;if(!user)throw new Error('Sign in first.');const next=parse(user.user_metadata?.hero_avatar,user.id);if(live)setChoice(next);const url=await signed(next);if(live)setUri(url);}catch(e){if(live){setUri(null);setError((e as {message?:string})?.message||'Avatar unavailable.');}}finally{if(live)setLoading(false);}}setLoading(true);setError('');void load();const timer=setInterval(()=>{if(!inFlight.current)void load();},45*60*1000);return()=>{live=false;clearInterval(timer);};},[]));
 async function change(preset?:AvatarId){if(inFlight.current||loading)return;inFlight.current=true;setBusy(true);setError('');let uploaded:string|null=null;let committed=false;try{
  // Open the picker immediately on a user gesture (required on web).
  const result=preset===undefined?await ImagePicker.launchImageLibraryAsync({mediaTypes:['images'],allowsEditing:true,aspect:[1,1],quality:0.65,base64:true}):null;
  if(result?.canceled)return;
  const {data:{user},error}=await supabase.auth.getUser();if(error)throw error;if(!user)throw new Error('Sign in first.');const old=parse(user.user_metadata?.hero_avatar,user.id);
  let next:Choice;
  if(preset!==undefined)next={kind:'preset',id:preset};else{
   const base64=result?.assets?.[0]?.base64;if(!base64)throw new Error('No image data. Try a JPEG photo.');const bytes=decode(base64);const header=new Uint8Array(bytes);if(header[0]!==255||header[1]!==216||header[2]!==255)throw new Error('Please select a JPEG photo.');if(bytes.byteLength>2*1024*1024)throw new Error('Choose a smaller image (2 MB maximum).');
   const path=`${user.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.jpg`;const {error}=await supabase.storage.from(bucket).upload(path,bytes,{contentType:'image/jpeg',upsert:false});if(error)throw error;uploaded=path;next={kind:'photo',path};
  }
  const url=await signed(next);const saved=await supabase.auth.updateUser({data:{hero_avatar:next}});if(saved.error)throw saved.error;committed=true;setChoice(next);setUri(url);
  if(old.kind==='photo'&&(next.kind!=='photo'||old.path!==next.path)){try{await remove(old.path);}catch{setError('Picture updated, but the previous private file could not be deleted.');}}
 }catch(e){if(uploaded&&!committed){try{await remove(uploaded);}catch{/* private orphan; cleanup can be done in Storage */}}setError((e as {message?:string})?.message||'Could not update picture.');}finally{setBusy(false);inFlight.current=false;}}
 return {choice,uri,busy,loading,error,choose:(id:AvatarId)=>change(id),upload:()=>change()};
}
