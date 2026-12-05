/*
 * Built-in peer avatars. A mother can pick one instead of (or as well as)
 * a photo. Avatars are shown to everyone; photos only to connected mothers.
 * Used by both the peers page and netlify/functions/peers.ts.
 */

export interface PeerAvatar {
  id: string;
  emoji: string;
  label: string;
  /** Tailwind gradient classes for the circle background. */
  bg: string;
}

export const PEER_AVATARS: PeerAvatar[] = [
  { id: "sunflower", emoji: "🌻", label: "Sunflower", bg: "from-sunshine-200 to-sunshine-400" },
  { id: "hibiscus", emoji: "🌺", label: "Hibiscus", bg: "from-primary-200 to-primary-400" },
  { id: "butterfly", emoji: "🦋", label: "Butterfly", bg: "from-secondary-200 to-secondary-400" },
  { id: "baobab", emoji: "🌳", label: "Baobab tree", bg: "from-earth-200 to-earth-400" },
  { id: "moon", emoji: "🌙", label: "Moon", bg: "from-indigo-200 to-indigo-400" },
  { id: "leaf", emoji: "🌿", label: "Leaf", bg: "from-green-200 to-green-400" },
  { id: "dove", emoji: "🕊️", label: "Dove", bg: "from-sky-200 to-sky-400" },
  { id: "blossom", emoji: "🌸", label: "Blossom", bg: "from-pink-200 to-pink-400" },
];

export const AVATAR_IDS = PEER_AVATARS.map((a) => a.id);

export const findAvatar = (id: string | null | undefined) =>
  PEER_AVATARS.find((a) => a.id === id) ?? null;
