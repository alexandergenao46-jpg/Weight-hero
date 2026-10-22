
import { DefaultTheme, Tabs, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { Text } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';

SplashScreen.preventAutoHideAsync();

export default function TabLayout() {
  return (
    <ThemeProvider value={DefaultTheme}>
      <AnimatedSplashOverlay />

      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: '#4ade80',
          tabBarInactiveTintColor: '#9ca3af',
          tabBarStyle: {
            backgroundColor: '#111827',
            borderTopColor: '#374151',
            height: 65,
            paddingTop: 5,
          },
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: 'bold',
          },
        }}
      >
        {/* HOME */}
        <Tabs.Screen
          name="index"
          options={{
            title: 'Home',
            tabBarIcon: () => <Text>🏠</Text>,
          }}
        />

        {/* WORKOUT */}
        <Tabs.Screen
          name="workout"
          options={{
            title: 'Workout',
            tabBarIcon: () => <Text>💪</Text>,
          }}
        />

        {/* STATS */}
        <Tabs.Screen
          name="HistoryScreen"
          options={{
            title: 'Stats',
            tabBarIcon: () => <Text>📊</Text>,
          }}
        />

        {/* PROFILE */}
        <Tabs.Screen
          name="Profile"
          options={{
            title: 'Profile',
            tabBarIcon: () => <Text>👤</Text>,
          }}
        />
      </Tabs>
    </ThemeProvider>
  );
}
