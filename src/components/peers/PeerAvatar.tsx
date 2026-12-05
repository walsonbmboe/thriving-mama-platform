"use client";

import { useState } from "react";
import { findAvatar } from "@/lib/peers/avatars";

/*
 * Shows a mother's picture in this order:
 *   1. her photo (only sent by the server for connected mothers)
 *   2. her chosen avatar
 *   3. her initials
 */

const SIZES = {
  sm: { box: "w-8 h-8", text: "text-xs", emoji: "text-base" },
  md: { box: "w-10 h-10", text: "text-sm", emoji: "text-xl" },
  lg: { box: "w-14 h-14", text: "text-base", emoji: "text-2xl" },
  xl: { box: "w-20 h-20", text: "text-2xl", emoji: "text-4xl" },
};

const initialsOf = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .replace(".", "")
    .slice(0, 2)
    .toUpperCase();

interface Props {
  name: string;
  avatarId?: string | null;
  photoUrl?: string | null;
  size?: keyof typeof SIZES;
  className?: string;
}

export default function PeerAvatar({ name, avatarId, photoUrl, size = "md", className = "" }: Props) {
  const [photoFailed, setPhotoFailed] = useState(false);
  const s = SIZES[size];
  const avatar = findAvatar(avatarId);

  if (photoUrl && !photoFailed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={photoUrl}
        alt={`Photo of ${name}`}
        onError={() => setPhotoFailed(true)}
        className={`${s.box} rounded-full object-cover shrink-0 ${className}`}
      />
    );
  }

  if (avatar) {
    return (
      <div
        className={`${s.box} rounded-full bg-gradient-to-br ${avatar.bg} flex items-center justify-center shrink-0 ${className}`}
        role="img"
        aria-label={`${name}'s avatar: ${avatar.label}`}
      >
        <span className={s.emoji} aria-hidden="true">
          {avatar.emoji}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`${s.box} rounded-full bg-gradient-to-br from-secondary-300 to-primary-300 flex items-center justify-center shrink-0 ${className}`}
      aria-hidden="true"
    >
      <span className={`${s.text} text-white font-bold`}>{initialsOf(name)}</span>
    </div>
  );
}
