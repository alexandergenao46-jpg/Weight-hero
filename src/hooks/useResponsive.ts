import { useWindowDimensions } from 'react-native';
export function useResponsive() {
  const { width, height, fontScale } = useWindowDimensions();
  const contentWidth = Math.min(width * .94, 800);
  const scale = (value: number) => Math.round(value * Math.min(1.12, Math.max(.9, contentWidth / 390)));
  return { width, height, fontScale, contentWidth, scale, compact: width < 390 };
}
