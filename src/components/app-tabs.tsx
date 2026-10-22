
import { NativeTabs } from 'expo-router/unstable-native-tabs';

export default function AppTabs() {
  return (
    <NativeTabs
      backgroundColor="#111827"
      indicatorColor="#243044"
      tintColor="#22c55e"
      labelStyle={{
        selected: { color: '#4ade80' },
      }}
    >
      {/* HOME */}
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>
          Home
        </NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf="house.fill"
          md="home"
        />
      </NativeTabs.Trigger>

      {/* WORKOUT */}
      <NativeTabs.Trigger name="workout">
        <NativeTabs.Trigger.Label>
          Workout
        </NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf="dumbbell.fill"
          md="fitness_center"
        />
      </NativeTabs.Trigger>

      {/* STATS */}
      <NativeTabs.Trigger name="HistoryScreen">
        <NativeTabs.Trigger.Label>
          Stats
        </NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf="chart.bar.fill"
          md="bar_chart"
        />
      </NativeTabs.Trigger>

      {/* PROFILE */}
      <NativeTabs.Trigger name="Profile">
        <NativeTabs.Trigger.Label>
          Profile
        </NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf="person.fill"
          md="person"
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
