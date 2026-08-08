function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  const value = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const int = parseInt(value, 16);
  return { r: (int >> 16) & 255, g: (int >> 8) & 255, b: int & 255 };
}

/**
 * Per-habit intensity scale. Raised the floor from 0.10 to 0.55 — a
 * single completed day needs to read clearly as "done" at a glance, not
 * just marginally darker than an empty cell. The climb from there stays
 * gentle since visual distinction between a 3-day and 90-day streak
 * matters less than "is this day done or not" being obvious immediately.
 */
const INTENSITY_ALPHA = [0.08, 0.55, 0.68, 0.8, 0.9, 1] as const;

export function intensityColor(hex: string, intensity: number): string {
  const { r, g, b } = hexToRgb(hex);
  const alpha = INTENSITY_ALPHA[Math.min(intensity, INTENSITY_ALPHA.length - 1)];
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}