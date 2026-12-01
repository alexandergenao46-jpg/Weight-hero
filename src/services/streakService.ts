import { supabase } from '@/services/supabase';
import { formatLocalDate } from '@/utils/workoutStats';

// Compare calendar dates, not elapsed hours (safe across daylight saving).
function dayNumber(date: string) {
  return Date.parse(`${date}T00:00:00Z`) / 86400000;
}

export function calculateGymStreak(dates: string[], today = formatLocalDate(new Date())) {
  const currentDay = dayNumber(today);
  const days = [...new Set(dates.map(dayNumber))]
    .filter(day => Number.isFinite(day) && day <= currentDay)
    .sort((a, b) => b - a);

  // Today is not a missed day until it ends. Two fully missed days reset the streak.
  if (!days.length || currentDay - days[0] > 2) return 0;
  let streak = 1;
  for (let i = 1; i < days.length; i++) {
    if (days[i - 1] - days[i] > 2) break;
    streak++;
  }
  return streak;
}

export async function getGymStreak(userId: string) {
  const dates: string[] = [];
  const pageSize = 500;
  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await supabase.from('workouts')
      .select('workout_date, end_time, workout_exercises!inner(workout_sets!inner(completed))')
      .eq('user_id', userId)
      .eq('workout_exercises.workout_sets.completed', true)
      .order('workout_date', { ascending: false })
      .order('workout_id', { ascending: false })
      .range(offset, offset + pageSize - 1);
    if (error) throw error;
    for (const row of data ?? []) {
      const finished = row.end_time ? new Date(row.end_time) : null;
      // Count the local day the workout was finished, including overnight workouts.
      dates.push(finished && Number.isFinite(finished.getTime())
        ? formatLocalDate(finished)
        : row.workout_date);
    }
    if (!data || data.length < pageSize) break;
  }
  return calculateGymStreak(dates);
}
