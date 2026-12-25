/**
 * Value to show for a counter `elapsed` ms after it started. Always finishes at
 * exactly `target`, and treats bad timing input as "finished" so that a counter
 * can never be left at zero.
 */
export function countAt(target: number, elapsed: number, duration: number): number {
  if (!Number.isFinite(elapsed) || duration <= 0 || elapsed >= duration) return target;
  const t = Math.max(0, elapsed) / duration;
  return Math.round(target * (1 - Math.pow(1 - t, 3)));
}
