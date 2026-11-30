import { createContext, useContext, useMemo, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/services/supabase';
export type WeightUnit = 'lbs' | 'kg';
export type AppTheme = 'light' | 'dark';
type Preferences = { unit: WeightUnit; theme: AppTheme; savePreferences: (changes: { weight_unit?: WeightUnit; app_theme?: AppTheme }) => Promise<void> };
const Context = createContext<Preferences | null>(null);
export function PreferencesProvider({ session, children }: {session: Session | null; children: ReactNode}) {
  const unit = session?.user.user_metadata?.weight_unit === 'kg' ? 'kg' : 'lbs';
  const theme = session?.user.user_metadata?.app_theme === 'light' ? 'light' : 'dark';
  const value = useMemo<Preferences>(() => ({unit, theme, async savePreferences(changes) {
    const { error } = await supabase.auth.updateUser({ data: changes });
    if (error) throw error;
  }}), [unit, theme]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function usePreferences() {
  const context = useContext(Context);
  if (!context) throw new Error('PreferencesProvider is missing');
  return context;
}
// Database, XP and PRs always use pounds. Only input and display are converted.
export function toPounds(value: number, unit: WeightUnit) {
  return unit === 'kg' ? Math.round(value / 0.45359237 * 100) / 100 : value;
}
export function displayWeight(pounds: number, unit: WeightUnit) {
  return Math.round((unit === 'kg' ? pounds * 0.45359237 : pounds) * 100) / 100;
}
