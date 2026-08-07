/** Converts `#RRGGBB` to an `{r,g,b}` triple. Falls back to black on malformed input. */
function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  const value = clean.length === 3
    ? clean.split('').map((c) => c + c).join('')
    : clean;
  const int = parseInt(value, 16);
  return { r: (int >> 16) & 255, g: (int >> 8) & 255, b: int & 255 };
}

/**
 * Per-habit intensity scale: instead of a fixed neutral streak-0..5
 * palette, every habit renders its own color at increasing opacity —
 * matching the reference design (empty = faint tint, completed = solid).
 * Index 0 = no data, index 5 = longest run bucket.
 */
const INTENSITY_ALPHA = [0.10, 0.28, 0.46, 0.64, 0.82, 1] as const;

export function intensityColor(hex: string, intensity: number): string {
  const { r, g, b } = hexToRgb(hex);
  const alpha = INTENSITY_ALPHA[Math.min(intensity, INTENSITY_ALPHA.length - 1)];
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}