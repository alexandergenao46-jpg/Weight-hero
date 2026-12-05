import { usePreferences } from '@/contexts/PreferencesContext';
import { useResponsive } from '@/hooks/useResponsive';
import { Pressable, ScrollView, Text, View, type ViewStyle } from 'react-native';
import type { ReactNode } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
export function useDashboard() {
  const {theme} = usePreferences();
  const {scale, contentWidth} = useResponsive();
  const light = theme === 'light';
  const colors = {bg:light?'#F3F5F7':'#282828', surface:light?'#FFFFFF':'#1E293B', inner:light?'#E8EDF2':'#111827', text:light?'#172033':'#FFFFFF', muted:light?'#475569':'#9CA3AF', accent:light?'#426B0B':'#BCF16E', border:light?'#CBD5E1':'#374151'};
  return {colors,scale,contentWidth};
}
export function Page({children}: {children:ReactNode}) {
  const {colors,scale,contentWidth}=useDashboard();
  return <SafeAreaView edges={['top','left','right']} style={{flex:1,backgroundColor:colors.bg}}><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{width:'94%',maxWidth:contentWidth,alignSelf:'center',paddingVertical:scale(16),paddingBottom:40,gap:scale(14)}}>{children}</ScrollView></SafeAreaView>;
}
export function Heading({children,small=false}: {children:ReactNode;small?:boolean}) {const {colors,scale}=useDashboard();return <Text style={{color:colors.text,fontSize:scale(small?19:28),fontWeight:'900'}}>{children}</Text>}
export function Label({children}: {children:ReactNode}) {const {colors,scale}=useDashboard();return <Text style={{color:colors.muted,fontSize:scale(13)}}>{children}</Text>}
export function Panel({children,style}: {children:ReactNode;style?:ViewStyle}) {const {colors,scale}=useDashboard();return <View style={[{backgroundColor:colors.surface,borderRadius:14,padding:scale(14),gap:scale(8)},style]}>{children}</View>}
export function Action({label,onPress,disabled=false,secondary=false}: {label:string;onPress:()=>void;disabled?:boolean;secondary?:boolean}) {const {colors,scale}=useDashboard();return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} style={({pressed})=>({minHeight:48,justifyContent:'center',alignItems:'center',padding:8,borderRadius:10,backgroundColor:secondary?colors.inner:'#BCF16E',opacity:disabled ? .5 : pressed ? .75 : 1,borderWidth:secondary?1:0,borderColor:colors.border})}><Text style={{color:secondary?colors.text:'#17210D',fontWeight:'800',fontSize:scale(14),textAlign:'center'}}>{label}</Text></Pressable>}
export function Metric({label,value}: {label:string;value:string|number}) {const {colors,scale}=useDashboard();return <View style={{flex:1,minWidth:0,backgroundColor:colors.inner,borderRadius:10,padding:scale(8),gap:3}}><Text style={{color:colors.accent,fontSize:scale(19),fontWeight:'900'}}>{value}</Text><Text style={{color:colors.muted,fontSize:scale(11)}}>{label}</Text></View>}
