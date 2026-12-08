// ============================================
// WEIGHT HERO NOTIFICATIONS
// ============================================
//
// Three local notifications (no server needed):
//
// 1. Daily workout reminder at a time the
//    player picks in Settings.
// 2. Streak warning: 7 PM on the last day a
//    workout can still save the streak.
// 3. Rank up / level up after a workout.
//
// Settings live on the device (AsyncStorage),
// because notifications are per phone.
//
// Notifications only work in the phone app,
// not on web.
// ============================================

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { getGymStreak } from '@/services/streakService';
import { supabase } from '@/services/supabase';
import { getRankFromLevel } from '@/utils/rankSystem';
import { formatLocalDate } from '@/utils/workoutStats';

export type NotificationSettings = {
  reminderEnabled: boolean;
  reminderHour: number;
  reminderMinute: number;
  streakEnabled: boolean;
  progressEnabled: boolean;
};

export const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  reminderEnabled: false,
  reminderHour: 18,
  reminderMinute: 0,
  streakEnabled: false,
  progressEnabled: false,
};

export const notificationsSupported = Platform.OS !== 'web';

const STORAGE_KEY = 'weighthero.notificationSettings';
const REMINDER_ID = 'weighthero-daily-reminder';
const STREAK_ID = 'weighthero-streak-warning';
const STREAK_WARNING_HOUR = 19; // 7 PM

let configured = false;

// --------------------------------------------
// SETUP (call once when the app starts)
// --------------------------------------------

export function configureNotifications() {
  if (!notificationsSupported || configured) return;
  configured = true;

  // Show notifications even while the app is open.
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });

  if (Platform.OS === 'android') {
  void Notifications.setNotificationChannelAsync('default', {
    name: 'Weight Hero',
    importance: Notifications.AndroidImportance.DEFAULT,
  }).catch((error) => {
    console.warn(
      'Unable to configure Android notification channel:',
      error
     );
    });
  }
}

// --------------------------------------------
// SETTINGS
// --------------------------------------------

export async function getNotificationSettings(): Promise<NotificationSettings> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_NOTIFICATION_SETTINGS };
    return { ...DEFAULT_NOTIFICATION_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_NOTIFICATION_SETTINGS };
  }
}

async function storeNotificationSettings(settings: NotificationSettings) {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}

// Asks the phone for permission if we don't have it yet.
export async function ensureNotificationPermission() {
  if (!notificationsSupported) return false;

  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;

  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

async function hasPermission() {
  if (!notificationsSupported) return false;
  const current = await Notifications.getPermissionsAsync();
  return current.granted;
}

/*
  Saves new settings and reschedules everything.
  Returns false if the player turned something on
  but denied permission (settings are then saved
  with everything off).
*/
export async function updateNotificationSettings(
  settings: NotificationSettings
): Promise<boolean> {
  const wantsAny =
    settings.reminderEnabled ||
    settings.streakEnabled ||
    settings.progressEnabled;

  let next = settings;
  let granted = true;

  if (wantsAny) {
    granted = await ensureNotificationPermission();

    if (!granted) {
      next = {
        ...settings,
        reminderEnabled: false,
        streakEnabled: false,
        progressEnabled: false,
      };
    }
  }

  await storeNotificationSettings(next);
  await scheduleDailyReminder(next);

  if (!next.streakEnabled) {
    await cancel(STREAK_ID);
  } else {
    await refreshStreakWarning();
  }

  return granted;
}

async function cancel(identifier: string) {
  if (!notificationsSupported) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(identifier);
  } catch {
    // Nothing was scheduled.
  }
}

// --------------------------------------------
// 1. DAILY WORKOUT REMINDER
// --------------------------------------------

async function scheduleDailyReminder(settings: NotificationSettings) {
  if (!notificationsSupported) return;

  await cancel(REMINDER_ID);

  if (!settings.reminderEnabled || !(await hasPermission())) return;

  await Notifications.scheduleNotificationAsync({
    identifier: REMINDER_ID,
    content: {
      title: 'Time to train 💪',
      body: 'Your workout is waiting. Go earn some XP!',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: settings.reminderHour,
      minute: settings.reminderMinute,
    },
  });
}

// --------------------------------------------
// 2. STREAK ABOUT TO BREAK
// --------------------------------------------
//
// streakService allows gaps of up to 2 days, so
// the streak breaks if there's no workout by the
// end of (last workout day + 2). We warn at 7 PM
// on that day.

function streakDeadline(lastWorkoutDate: string) {
  const [year, month, day] = lastWorkoutDate.split('-').map(Number);
  return new Date(year, month - 1, day + 2, STREAK_WARNING_HOUR, 0, 0);
}

async function getLastWorkoutDate(userId: string): Promise<string | null> {
  const { data, error } = await supabase
    .from('workouts')
    .select('workout_date, end_time')
    .eq('user_id', userId)
    .order('workout_date', { ascending: false })
    .order('workout_id', { ascending: false })
    .limit(1);

  if (error || !data?.length) return null;

  const row = data[0];
  const finished = row.end_time ? new Date(row.end_time) : null;

  return finished && Number.isFinite(finished.getTime())
    ? formatLocalDate(finished)
    : row.workout_date;
}

export async function refreshStreakWarning(userId?: string) {
  if (!notificationsSupported) return;

  await cancel(STREAK_ID);

  const settings = await getNotificationSettings();
  if (!settings.streakEnabled || !(await hasPermission())) return;

  try {
    let id = userId;

    if (!id) {
      const { data } = await supabase.auth.getUser();
      id = data.user?.id;
    }

    if (!id) return;

    const [streak, lastDate] = await Promise.all([
      getGymStreak(id),
      getLastWorkoutDate(id),
    ]);

    if (streak <= 0 || !lastDate) return;

    const when = streakDeadline(lastDate);
    if (when.getTime() <= Date.now()) return;

    await Notifications.scheduleNotificationAsync({
      identifier: STREAK_ID,
      content: {
        title: `Your ${streak}-day streak ends tonight 🔥`,
        body: 'Log a workout before midnight to keep it alive.',
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: when,
      },
    });
  } catch (error) {
    console.warn('Could not schedule streak warning:', error);
  }
}

// --------------------------------------------
// 3. RANK UP / LEVEL UP
// --------------------------------------------

export async function notifyProgress(result: {
  progressionUpdated: boolean;
  oldPlayerLevel: number;
  playerLevel: number;
}) {
  if (!notificationsSupported || !result.progressionUpdated) return;

  const settings = await getNotificationSettings();
  if (!settings.progressEnabled || !(await hasPermission())) return;

  const oldRank = getRankFromLevel(result.oldPlayerLevel).name;
  const newRank = getRankFromLevel(result.playerLevel).name;

  let content: Notifications.NotificationContentInput | null = null;

  if (oldRank !== newRank) {
    content = {
      title: `Rank up! You're now ${newRank} 🏆`,
      body: `You hit level ${result.playerLevel}. Keep climbing!`,
    };
  } else if (result.playerLevel > result.oldPlayerLevel) {
    content = {
      title: `Level up! Level ${result.playerLevel} ⬆️`,
      body: 'Nice work. Your next level is waiting.',
    };
  }

  if (!content) return;

  await Notifications.scheduleNotificationAsync({ content, trigger: null });
}

// Call after a workout is saved.
export async function handleWorkoutSavedNotifications(result: {
  progressionUpdated: boolean;
  oldPlayerLevel: number;
  playerLevel: number;
}) {
  if (!notificationsSupported) return;

  try {
    await notifyProgress(result);
    await refreshStreakWarning();
  } catch (error) {
    console.warn('Notification update failed:', error);
  }
}
