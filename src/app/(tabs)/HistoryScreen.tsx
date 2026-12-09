
import PlayerProgressCard from '@/components/progression/PlayerProgressCard';
import CompetitiveStrength from '@/components/ranks/CompetitiveStrength';
import LockedExercises from '@/components/ranks/LockedExercises';
import StrengthSection from '@/components/ranks/StrengthSection';
import ExerciseProgressSection from '@/components/stats/ExerciseProgressSection';
import { Action, Heading, Label, Page } from '@/components/ui/Dashboard';
import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

export default function RanksScreen() {
  const [section, setSection] = useState<
    'collection' | 'leaderboard' | 'strength'
  >('collection');

  return (
    <Page>
      <Heading>Ranks</Heading>

      <PlayerProgressCard />

      {/* Navigation buttons */}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <View style={{ flex: 1 }}>
          <Action
            label="Collection"
            secondary={section !== 'collection'}
            onPress={() => setSection('collection')}
          />
        </View>

        <View style={{ flex: 1 }}>
          <Action
            label="Leaderboard"
            secondary={section !== 'leaderboard'}
            onPress={() => setSection('leaderboard')}
          />
        </View>

        <View style={{ flex: 1 }}>
          <Action
            label="Strength"
            secondary={section !== 'strength'}
            onPress={() => setSection('strength')}
          />
        </View>
      </View>

      {/* Exercise collection */}
      {section === 'collection' && (
        <>
          <LockedExercises />
          <ExerciseProgressSection />
        </>
      )}

      {/* Global EXP leaderboard */}
      {section === 'leaderboard' && (
        <>
          <Heading small>Global competition</Heading>

          <Label>
            Compare overall experience with other players.
          </Label>

          <Action
            label="OPEN LEADERBOARD"
            onPress={() => router.push('/rank')}
          />
        </>
      )}

      {/* Personal and competitive strength */}
      {section === 'strength' && (
        <>
          <CompetitiveStrength />
          <StrengthSection />
        </>
      )}

      <Label>
        Exercise and player ranks measure EXP.
        Relative strength is a separate measurement.
      </Label>
    </Page>
  );
}
