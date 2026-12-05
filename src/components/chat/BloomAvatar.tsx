/* eslint-disable @next/next/no-img-element */

/*
 * The AI Coach's abstract flower avatar (design pack: ai-coach-bloom.svg).
 * Deliberately not a human face, so the AI never impersonates a person.
 * Decorative: always shown next to the "AI Coach" label, so alt is empty.
 */
export default function BloomAvatar({ size = 32, className = "" }: { size?: number; className?: string }) {
  return (
    <img
      src="/images/illustrations/ai-coach-bloom.svg"
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      className={`shrink-0 rounded-full ${className}`}
    />
  );
}
