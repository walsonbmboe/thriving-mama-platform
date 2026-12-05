export interface MoodEntry {
  date: string;
  rating: number;
  note?: string;
}

export const mockMoodHistory: MoodEntry[] = [
  { date: "2026-06-17", rating: 3, note: "Okay day, baby slept a bit longer" },
  { date: "2026-06-16", rating: 2, note: "Very tired, didn't sleep well" },
  { date: "2026-06-15", rating: 2 },
  { date: "2026-06-14", rating: 3, note: "Went for a walk with the baby" },
  { date: "2026-06-13", rating: 4, note: "Good chat with my sister" },
  { date: "2026-06-12", rating: 3 },
  { date: "2026-06-11", rating: 2, note: "Feeling isolated" },
  { date: "2026-06-10", rating: 3 },
  { date: "2026-06-09", rating: 4, note: "Baby smiled for the first time!" },
  { date: "2026-06-08", rating: 3 },
  { date: "2026-06-07", rating: 2 },
  { date: "2026-06-06", rating: 3, note: "Partner helped with feeds" },
  { date: "2026-06-05", rating: 4 },
  { date: "2026-06-04", rating: 3 },
  { date: "2026-06-03", rating: 2, note: "Overwhelming day" },
  { date: "2026-06-02", rating: 3 },
  { date: "2026-06-01", rating: 3, note: "Managed to cook a meal" },
  { date: "2026-05-31", rating: 4 },
  { date: "2026-05-30", rating: 3 },
  { date: "2026-05-29", rating: 2 },
  { date: "2026-05-28", rating: 3 },
  { date: "2026-05-27", rating: 3, note: "Visited the clinic" },
  { date: "2026-05-26", rating: 4 },
  { date: "2026-05-25", rating: 3 },
  { date: "2026-05-24", rating: 2, note: "Crying a lot today" },
  { date: "2026-05-23", rating: 3 },
  { date: "2026-05-22", rating: 3 },
  { date: "2026-05-21", rating: 4, note: "Joined a mothers group" },
  { date: "2026-05-20", rating: 3 },
  { date: "2026-05-19", rating: 3 },
];

// One neutral style for every mood (design pack: no red failure cues, no rewards).
const NEUTRAL = "bg-warm-gray-100 text-warm-gray-700 border-warm-gray-200";
export const moodLabels: Record<number, { label: string; emoji: string; color: string }> = {
  1: { label: "Very low", emoji: "😢", color: NEUTRAL },
  2: { label: "Low", emoji: "😔", color: NEUTRAL },
  3: { label: "Okay", emoji: "😐", color: NEUTRAL },
  4: { label: "Good", emoji: "😊", color: NEUTRAL },
  5: { label: "Very good", emoji: "🌟", color: NEUTRAL },
};
