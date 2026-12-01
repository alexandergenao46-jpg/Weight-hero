import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import PressableButton from '@/components/ui/PressableButton';
import { useState } from 'react';
import BubbleBurst from '@/components/effects/BubbleBurst';
import RankBadge from '@/components/progression/RankBadge';
import XpProgressBar from '@/components/progression/XpProgressBar';
import type { SaveWorkoutResult } from '@/services/workoutService';
import { getRankFromLevel } from '@/utils/rankSystem';
import { useAppStyles } from '@/hooks/use-app-styles';
export default function WorkoutCompleteModal({ result, onContinue }: {result: SaveWorkoutResult; onContinue: () => void}) {
  const styles = useAppStyles(baseStyles);
  const leveledUp = result.progressionUpdated && (result.playerLeveledUp || result.exerciseXp.some(a => a.leveledUp));
  const [playing, setPlaying] = useState(leveledUp);
  const rankUp = result.progressionUpdated && getRankFromLevel(result.oldPlayerLevel).name !== getRankFromLevel(result.playerLevel).name;
  return <Modal visible transparent animationType="fade" onRequestClose={onContinue}>
    <View style={styles.overlay}>
      <View style={styles.panel}>
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.title}>{rankUp ? 'RANK UP!' : leveledUp ? 'LEVEL UP!' : 'WORKOUT COMPLETE'}</Text>
          {result.progressionUpdated ? <>
            <Text style={styles.xp}>+{result.totalXpEarned} XP</Text>
            <RankBadge level={result.playerLevel} size={120} showDetails={false} />
            <Text style={styles.text}>Overall Level {result.oldPlayerLevel} → {result.playerLevel}</Text>
            {rankUp && <Text style={styles.text}>{getRankFromLevel(result.oldPlayerLevel).name} → {getRankFromLevel(result.playerLevel).name}</Text>}
            <XpProgressBar totalXp={result.playerXp} width={220} />
            {result.exerciseXp.map(a => <View key={a.exerciseId} style={styles.row}>
              <Text style={styles.text}>{a.exerciseName} · +{a.xpEarned} XP</Text>
              <Text style={styles.muted}>Level {a.oldLevel} → {a.newLevel}{a.leveledUp ? ' · LEVEL UP!' : ''}</Text>
            </View>)}
          </> : <Text style={styles.text}>Workout saved. Progression could not be fully updated. Check Stats before retrying anything.</Text>}
        </ScrollView>
        <PressableButton style={styles.button} onPress={onContinue}><Text style={styles.buttonText}>CONTINUE</Text></PressableButton>
      </View>
      <BubbleBurst playing={playing} onDone={() => setPlaying(false)} />
    </View>
  </Modal>;
}
const baseStyles = StyleSheet.create({
  overlay: {flex:1, backgroundColor:'rgba(0,0,0,0.75)', alignItems:'center', justifyContent:'center', padding:16},
  panel:{width:'100%',maxWidth:480,maxHeight:'90%',backgroundColor:'#1E293B',borderRadius:18,padding:16},
  content:{alignItems:'center',gap:12,paddingBottom:12},
  title:{color:'#BCF16E',fontSize:25,fontWeight:'900',textAlign:'center'}, xp:{color:'#BCF16E',fontSize:32,fontWeight:'900'},
  text:{color:'#FFFFFF',fontSize:15,fontWeight:'700'}, muted:{color:'#9CA3AF',fontSize:12},
  row:{width:'100%',backgroundColor:'#111827',borderRadius:10,padding:12},
  button:{backgroundColor:'#BCF16E',borderRadius:10,padding:14,alignItems:'center'},buttonText:{color:'#111827',fontWeight:'900'}
});
