const HUES = [262, 210, 160, 330, 24, 288, 190, 230];

function hueFor(name: string): number {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) % 997;
  return HUES[hash % HUES.length]!;
}

/** Subtle dark gradient per participant, used for tiles and avatar fallbacks. */
export function participantGradient(name: string): string {
  const hue = hueFor(name);
  return `linear-gradient(135deg, hsl(${hue} 55% 30% / 0.9), hsl(${(hue + 32) % 360} 60% 12% / 0.95))`;
}
