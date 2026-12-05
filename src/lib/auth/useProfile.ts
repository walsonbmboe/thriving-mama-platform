"use client";

import { useEffect, useState } from "react";
import { useAuth } from "./AuthContext";
import { authFetch } from "./authFetch";

/** The logged-in mother's onboarding profile (from GET /profile). */
export interface MotherProfile {
  userId: string;
  name: string | null;
  countryCode: string | null;
  languagePreference: string | null;
  babyStage: string | null;
  firstBaby: boolean | null;
  challenges: string[];
  supportNetwork: string[];
  isOnboardingComplete: boolean;
}

/**
 * Loads her profile once she is logged in.
 * `loading` is true until we know; `profile` stays null if it can't be loaded
 * (e.g. plain `npm run dev`, where functions don't run).
 */
export function useProfile() {
  const { user, isLoading: authLoading } = useAuth();
  const [profile, setProfile] = useState<MotherProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user?.userId) {
      // Not logged in (e.g. the public crisis page): nothing to load.
      setProfile(null);
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res = await authFetch("/.netlify/functions/profile");
        if (!res.ok) throw new Error(`Profile request failed: ${res.status}`);
        const data = await res.json();
        if (!cancelled) setProfile(data.profile ?? null);
      } catch (error) {
        console.error("Could not load profile:", error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user?.userId, authLoading]);

  return { profile, loading };
}
