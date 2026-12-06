import { getCurrentUser } from "aws-amplify/auth";
import { authFetch } from "@/lib/auth/authFetch";

/*
 * Offline mood check-ins ("outbox").
 * When there's no connection, a check-in is kept on this phone, under the
 * mother's own user ID, and sent when the connection comes back.
 * Each item keeps the time she recorded it; the server uses that time as the
 * record key, so sending the same item twice never creates a duplicate.
 * The outbox is cleared on logout (see AuthContext).
 */

export interface PendingCheckin {
  rating: number;
  note: string;
  tags: string[];
  recordedAt: string; // ISO time she checked in
}

const MOOD_ENDPOINT = "/.netlify/functions/mood";
const KEY_PREFIX = "thriving-mama-mood-outbox:";
const MAX_ITEMS = 50;

const keyFor = (userId: string) => `${KEY_PREFIX}${userId}`;

function read(userId: string): PendingCheckin[] {
  try {
    const raw = localStorage.getItem(keyFor(userId));
    return raw ? (JSON.parse(raw) as PendingCheckin[]) : [];
  } catch {
    return [];
  }
}

function write(userId: string, items: PendingCheckin[]) {
  if (items.length === 0) localStorage.removeItem(keyFor(userId));
  else localStorage.setItem(keyFor(userId), JSON.stringify(items.slice(-MAX_ITEMS)));
}

export function queueCheckin(userId: string, item: PendingCheckin) {
  write(userId, [...read(userId), item]);
}

export function pendingCount(userId: string): number {
  return read(userId).length;
}

/** True when the error means "no connection", not "the server said no". */
export function isNetworkError(err: unknown): boolean {
  return (typeof navigator !== "undefined" && !navigator.onLine) || err instanceof TypeError;
}

let flushing = false;

/** Sends saved check-ins for the logged-in mother. Returns how many were sent. */
export async function flushMoodOutbox(): Promise<number> {
  if (flushing || typeof navigator === "undefined" || !navigator.onLine) return 0;
  let userId: string;
  try {
    userId = (await getCurrentUser()).userId;
  } catch {
    return 0; // not logged in
  }

  flushing = true;
  let sent = 0;
  try {
    const items = read(userId);
    const remaining: PendingCheckin[] = [];
    for (let i = 0; i < items.length; i++) {
      try {
        const res = await authFetch(MOOD_ENDPOINT, { method: "POST", body: JSON.stringify(items[i]) });
        if (res.ok) sent++;
        else if (res.status >= 500) remaining.push(items[i]); // try again later
        // 4xx (e.g. too old): the server won't ever accept it, so drop it.
      } catch {
        remaining.push(...items.slice(i)); // connection dropped again: keep the rest
        break;
      }
    }
    write(userId, remaining);
  } finally {
    flushing = false;
  }
  if (sent > 0) window.dispatchEvent(new CustomEvent("thriving-mama:mood-synced", { detail: { sent } }));
  return sent;
}

/** Removes every saved check-in on this phone (used on logout). */
export function clearAllMoodOutboxes() {
  for (let i = localStorage.length - 1; i >= 0; i--) {
    const key = localStorage.key(i);
    if (key?.startsWith(KEY_PREFIX)) localStorage.removeItem(key);
  }
}
