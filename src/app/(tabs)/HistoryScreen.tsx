
import PlayerProgressCard from '@/components/progression/PlayerProgressCard';
import CompetitiveStrength from '@/components/ranks/CompetitiveStrength';
import LockedExercises from '@/components/ranks/LockedExercises';
import StrengthSection from '@/components/ranks/StrengthSection';
import ExerciseProgressSection from '@/components/stats/ExerciseProgressSection';
import PressableButton from '@/components/ui/PressableButton';

import {
  Action,
  Heading,
  Label,
  Page,
  useDashboard,
} from '@/components/ui/Dashboard';

import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

type Section = 'collection' | 'leaderboard' | 'strength';

const tabs: {
  key: Section;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  {
    key: 'collection',
    label: 'Collection',
    icon: 'layers-outline',
  },
  {
    key: 'leaderboard',
    label: 'Leaderboard',
    icon: 'trophy-outline',
  },
  {
    key: 'strength',
    label: 'Strength',
    icon: 'barbell-outline',
  },
];

export default function RanksScreen() {
  const { colors } = useDashboard();
  const [section, setSection] = useState<Section>('collection');

  const panel = {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  };

  return (
    <Page>
      <View style={styles.header}>
        <Heading>Ranks</Heading>
        <Label>Train. Progress. Rank up.</Label>
      </View>

      <PlayerProgressCard />

      {/* Section navigation */}
      <View style={[
        styles.tabs,
        {
          backgroundColor: colors.inner,
          borderColor: colors.border,
        },
      ]}>
        {tabs.map(tab => {
          const selected = section === tab.key;
          const color = selected ? '#17210D' : colors.muted;

          return (
            <PressableButton
              key={tab.key}
              onPress={() => setSection(tab.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              style={[
                styles.tab,
                {
                  backgroundColor: selected
                    ? '#BCF16E'
                    : colors.inner,
                },
              ]}
            >
              <Ionicons
                name={tab.icon}
                size={23}
                color={color}
              />

              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={[styles.tabText, { color }]}
              >
                {tab.label}
              </Text>
            </PressableButton>
          );
        })}
      </View>

      {/* Exercise collection */}
      {section === 'collection' && (
        <>
          <Heading small>Your Collection</Heading>
          <LockedExercises />
          <ExerciseProgressSection />
        </>
      )}

      {/* Global EXP leaderboard */}
      {section === 'leaderboard' && (
        <View style={[styles.card, panel]}>
          <View style={[
            styles.iconBox,
            { backgroundColor: colors.inner },
          ]}>
            <Ionicons
              name="trophy-outline"
              size={38}
              color={colors.accent}
            />
          </View>

          <Text style={[
            styles.cardTitle,
            { color: colors.text },
          ]}>
            Global Leaderboard
          </Text>

          <Text style={[
            styles.description,
            { color: colors.muted },
          ]}>
            Compare your total EXP and rank against
            other players.
          </Text>

          <View style={{ width: '100%' }}>
            <Action
              label="View Leaderboard"
              onPress={() => router.push('/rank')}
            />
          </View>
        </View>
      )}

      {/* Personal and competitive strength */}
      {section === 'strength' && (
        <>
          <Heading small>Strength Overview</Heading>
          <CompetitiveStrength />
          <StrengthSection />
        </>
      )}

      <View style={[styles.infoCard, panel]}>
        <Ionicons
          name="information-circle-outline"
          size={22}
          color={colors.accent}
        />

        <Text style={[
          styles.infoText,
          { color: colors.muted },
        ]}>
          Exercise and player ranks measure EXP.
          Relative strength is a separate measurement.
        </Text>
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: 4,
  },

  tabs: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 14,
    padding: 5,
    gap: 4,
  },

  tab: {
    flex: 1,
    minWidth: 0,
    minHeight: 64,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
    paddingVertical: 10,
    gap: 6,
  },

  tabText: {
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },

  card: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 20,
    alignItems: 'center',
    gap: 14,
  },

  iconBox: {
    width: 76,
    height: 76,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },

  cardTitle: {
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
  },

  description: {
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
  },

  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 10,
  },

  infoText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
  },
});
