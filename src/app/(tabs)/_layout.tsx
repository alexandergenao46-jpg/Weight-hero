import { usePreferences } from '@/contexts/PreferencesContext';

import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';

export default function TabLayout() {
  const { theme } = usePreferences();
  const light = theme === 'light';
  return (
    <Tabs
      screenOptions={{
        headerShown: false,

        tabBarActiveTintColor: light ? '#426B0B' : '#BCF16E',
        tabBarInactiveTintColor: light ? '#475569' : '#9CA3AF',

        tabBarStyle: {
          backgroundColor: light ? '#FFFFFF' : '#1E293B',
          borderTopColor: light ? '#CBD5E1' : '#374151',
          borderTopWidth: 1,
          height: 65,
          paddingTop: 6,
          paddingBottom: 8,
        },

        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '700',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home-outline" size={size} color={typeof color === 'string' ? color : '#9CA3AF'} />
          ),
        }}
      />

      <Tabs.Screen
        name="workout"
        options={{
          title: 'Workout',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="barbell-outline" size={size} color={typeof color === 'string' ? color : '#9CA3AF'} />
          ),
        }}
      />

      <Tabs.Screen
        name="HistoryScreen"
        options={{
          title: 'Stats',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="stats-chart-outline" size={size} color={typeof color === 'string' ? color : '#9CA3AF'} />
          ),
        }}
      />

      <Tabs.Screen
        name="Profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-outline" size={size} color={typeof color === 'string' ? color : '#9CA3AF'} />
          ),
        }}
      />
    </Tabs>
  );
}
