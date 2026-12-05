/*
 * Neutral mood faces, 1 (very low) to 5 (very good).
 * Design pack rule: one calm colour for every mood. No red "failure" cues and
 * no extra reward for positive moods; only the mouth shape changes.
 * Decorative: always shown next to its text label.
 */

// Mouth curve: negative = turned down, positive = smile.
const MOUTH_CURVE: Record<number, number> = { 1: -7, 2: -3.5, 3: 0, 4: 3.5, 5: 7 };

export default function MoodIcon({ rating, size = 32, className = "" }: { rating: number; size?: number; className?: string }) {
  const curve = MOUTH_CURVE[rating] ?? 0;
  return (
    <svg
      viewBox="0 0 40 40"
      width={size}
      height={size}
      aria-hidden="true"
      className={`shrink-0 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
    >
      <circle cx="20" cy="20" r="17" />
      <circle cx="14" cy="16" r="1.6" fill="currentColor" stroke="none" />
      <circle cx="26" cy="16" r="1.6" fill="currentColor" stroke="none" />
      <path d={`M12.5 ${26 - curve / 2} Q20 ${26 + curve} 27.5 ${26 - curve / 2}`} />
    </svg>
  );
}
