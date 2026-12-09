import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Animated, Platform, View } from 'react-native';
// Both faces remain in the same footprint. Hidden face cannot receive taps.
export default function FlipCard({front,back}:{front:(flip:()=>void)=>ReactNode;back:(flip:()=>void)=>ReactNode}){
 const [flipped,setFlipped]=useState(false);const anim=useRef(new Animated.Value(0)).current;const busy=useRef(false);
 function flip(){if(busy.current)return;busy.current=true;const next=!flipped;setFlipped(next);Animated.spring(anim,{toValue:next?180:0,friction:9,tension:12,useNativeDriver:Platform.OS!=='web'}).start(()=>{busy.current=false;});}
 const rotation=(back:boolean)=>anim.interpolate({inputRange:[0,180],outputRange:back?['180deg','360deg']:['0deg','180deg']});const opacity=(back:boolean)=>anim.interpolate({inputRange:[0,89,91,180],outputRange:back?[0,0,1,1]:[1,1,0,0],extrapolate:'clamp'});
 return <View style={{display:'flex',position:'relative'}}><Animated.View pointerEvents={flipped?'none':'auto'} accessibilityElementsHidden={flipped} importantForAccessibility={flipped?'no-hide-descendants':'auto'} style={{opacity:opacity(false),transform:[{perspective:1000},{rotateY:rotation(false)}],backfaceVisibility:'hidden'}}>{front(flip)}</Animated.View><Animated.View pointerEvents={flipped?'auto':'none'} accessibilityElementsHidden={!flipped} importantForAccessibility={!flipped?'no-hide-descendants':'auto'} style={{position:'absolute',top:0,bottom:0,left:0,right:0,opacity:opacity(true),transform:[{perspective:1000},{rotateY:rotation(true)}],backfaceVisibility:'hidden'}}>{back(flip)}</Animated.View></View>;
}
