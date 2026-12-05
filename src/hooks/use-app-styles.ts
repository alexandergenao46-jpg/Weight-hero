import { useWindowDimensions } from 'react-native';
import { useMemo } from 'react';
import { usePreferences } from '@/contexts/PreferencesContext';
// Translate the existing dark palette without changing layout or brand-green fills.
const lightSurfaces: Record<string, string> = {
  '#282828': '#F3F5F7', '#111827': '#E8EDF2', '#1e293b': '#FFFFFF',
  '#243044': '#FFFFFF', '#202c3e': '#FFFFFF', '#435064': '#CBD5E1', '#344638': '#DBE8D3', '#354625': '#E4EBD8', '#1b2838': '#FFFFFF', '#374151': '#CBD5E1',
  '#0f172a': '#E8EDF2', '#1f2937': '#FFFFFF', '#333333': '#E2E8F0',
};
const lightText: Record<string, string> = {
  '#ffffff': '#172033', '#fff': '#172033', '#d1d5db': '#475569',
  '#e5e7eb': '#334155', '#9ca3af': '#475569', '#6b7280': '#526175',
  '#bcf16e': '#426B0B', '#f87171': '#B91C1C', '#fca5a5': '#B91C1C', '#34a853': '#22763C',
};
export function useAppStyles<T extends object>(base: T): T {
  const { theme } = usePreferences();
  const { width } = useWindowDimensions();
  const scale = Math.max(.95, Math.min(1.10, width / 390));
  return useMemo(() => {
    // Keep typography responsive in both themes.
    const entries = Object.entries(base).map(([name, raw]) => {
      if (!raw || typeof raw !== 'object') return [name, raw];
      const style = { ...raw } as Record<string, unknown>;
      for (const [key, value] of Object.entries(style)) {
        if (key === 'fontSize' && typeof value === 'number') { style[key] = Math.max(10, Math.round(value * scale)); continue; }
        if (theme === 'dark' || typeof value !== 'string') continue;
        const color = value.toLowerCase();
        if (key === 'color') {
          style[key] = lightText[color] ?? value;
          // Preserve white text on destructive red buttons.
          if (name.toLowerCase().includes('logout') && color === '#ffffff') style[key] = value;
        } else if (key === 'backgroundColor' || key.includes('border') && key.endsWith('Color')) {
          style[key] = lightSurfaces[color] ?? value;
        }
      }
      return [name, style];
    });
    return Object.fromEntries(entries) as T;
  }, [base, theme, scale]);
}
