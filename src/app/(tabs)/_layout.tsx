import { usePreferences } from '@/contexts/PreferencesContext';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const tabs: {
  name: string;
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  activeIcon: keyof typeof Ionicons.glyphMap;
}[] = [
  {
    name: 'index',
    title: 'Home',
    icon: 'home-outline',
    activeIcon: 'home',
  },
  {
    name: 'workout',
    title: 'Workout',
    icon: 'barbell-outline',
    activeIcon: 'barbell',
  },
  {
    name: 'HistoryScreen',
    title: 'Ranks',
    icon: 'trophy-outline',
    activeIcon: 'trophy',
  },
  {
    name: 'Profile',
    title: 'Profile',
    icon: 'person-outline',
    activeIcon: 'person',
  },
];

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const { theme } = usePreferences();
  const light = theme === 'light';

  const colors = {
    surface: light ? '#FFFFFF' : '#1B2835',
    border: light ? '#D5DDE5' : '#334456',
    muted: light ? '#475569' : '#A0ADBC',
    accent: light ? '#426B0B' : '#BCF16E',
  };

  return (
    <Tabs
      screenOptions={{
        headerShown: false,

        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,

        tabBarActiveBackgroundColor: 'transparent',
        tabBarInactiveBackgroundColor: 'transparent',

        tabBarHideOnKeyboard: true,
        tabBarLabelPosition: 'below-icon',

        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          elevation: 0,
          height: 69 + insets.bottom,
          paddingBottom: 6 + insets.bottom,
          paddingTop: 4,
        },

        tabBarItemStyle: {
          paddingTop: 3,
        },

        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
          marginTop: 2,
        },
      }}
    >
      {tabs.map(tab => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,

            tabBarIcon: ({ focused }) => (
              <View
                style={[
                  styles.iconContainer,
                  {
                    backgroundColor: focused
                      ? '#BCF16E'
                      : 'transparent',
                  },
                ]}
              >
                <Ionicons
                  name={
                    focused
                      ? tab.activeIcon
                      : tab.icon
                  }
                  size={22}
                  color={
                    focused
                      ? '#17210D'
                      : colors.muted
                  }
                />
              </View>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconContainer: {
    width: 48,
    height: 30,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
