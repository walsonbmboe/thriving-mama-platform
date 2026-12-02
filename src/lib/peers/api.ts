import { fetchAuthSession } from "aws-amplify/auth";

/*
 * Small client for netlify/functions/peers.ts.
 * Every call sends the mother's Cognito ID token so the server knows
 * who she is. Amplify refreshes the token automatically when needed.
 */

const ENDPOINT = "/.netlify/functions/peers";

export type ReportReason =
  | "harassment"
  | "inappropriate"
  | "spam"
  | "contact_sharing"
  | "safety_concern"
  | "other";

export interface PeerProfile {
  user_id: string;
  display_name: string;
  baby_stage: string;
  language: string;
  country_code: string;
  challenges: string[];
  about_me: string | null;
  is_active: boolean;
}

export interface PeerMatch {
  peerId: string;
  displayName: string;
  babyStage: string;
  language: string;
  countryCode: string;
  challenges: string[];
  aboutMe: string | null;
  matchScore: number;
}

export interface PeerConnection {
  connectionId: string;
  status: "pending" | "accepted";
  direction: "incoming" | "outgoing";
  peerId: string;
  peerName: string;
  peerBabyStage: string;
  peerLanguage: string;
  peerCountryCode: string;
  peerChallenges: string[];
  peerAboutMe: string | null;
  lastMessage: string | null;
  lastMessageAt: string | null;
  createdAt: string;
}

export interface PeerMessage {
  id: string;
  isMine: boolean;
  senderId: string;
  content: string;
  createdAt: string;
}

export interface SendResult {
  success: boolean;
  blocked?: boolean;
  error?: string;
  message?: PeerMessage;
}

export class PeerApiError extends Error {
  /** True when the function could not be reached at all (e.g. plain `npm run dev`). */
  unavailable: boolean;
  status: number;

  constructor(status: number, message: string, unavailable = false) {
    super(message);
    this.status = status;
    this.unavailable = unavailable;
  }
}

async function authHeader(): Promise<string> {
  const session = await fetchAuthSession();
  const token = session.tokens?.idToken?.toString();
  if (!token) throw new PeerApiError(401, "Please log in again.");
  return `Bearer ${token}`;
}

async function request<T>(
  method: "GET" | "POST",
  options: { query?: Record<string, string>; body?: Record<string, unknown> }
): Promise<T> {
  const url = options.query
    ? `${ENDPOINT}?${new URLSearchParams(options.query).toString()}`
    : ENDPOINT;

  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: await authHeader(),
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new PeerApiError(0, "Could not reach the server. Please check your connection.", true);
  }

  let data: Record<string, unknown>;
  try {
    data = await res.json();
  } catch {
    throw new PeerApiError(res.status, "Peer support is not available right now.", true);
  }

  if (!res.ok) {
    throw new PeerApiError(res.status, String(data.error || "Something went wrong. Please try again."));
  }
  return data as T;
}

export const peersApi = {
  profile: () => request<{ profile: PeerProfile | null }>("GET", { query: { action: "profile" } }),
  matches: () => request<{ matches: PeerMatch[] }>("GET", { query: { action: "matches" } }),
  connections: () =>
    request<{ connections: PeerConnection[] }>("GET", { query: { action: "connections" } }),
  messages: (connectionId: string) =>
    request<{ messages: PeerMessage[] }>("GET", { query: { action: "messages", connectionId } }),

  join: (aboutMe?: string) =>
    request<{ success: boolean }>("POST", {
      body: { action: "join", guidelinesAccepted: true, aboutMe },
    }),
  updateAbout: (aboutMe: string) =>
    request<{ success: boolean; aboutMe: string | null }>("POST", {
      body: { action: "updateAbout", aboutMe },
    }),
  leave: () => request<{ success: boolean }>("POST", { body: { action: "leave" } }),
  connect: (peerId: string) =>
    request<{ success: boolean }>("POST", { body: { action: "connect", peerId } }),
  respond: (connectionId: string, accept: boolean) =>
    request<{ success: boolean }>("POST", { body: { action: "respond", connectionId, accept } }),
  send: (connectionId: string, content: string) =>
    request<SendResult>("POST", { body: { action: "send", connectionId, content } }),
  end: (connectionId: string) =>
    request<{ success: boolean }>("POST", { body: { action: "end", connectionId } }),
  block: (peerId: string) => request<{ success: boolean }>("POST", { body: { action: "block", peerId } }),
  report: (params: {
    peerId: string;
    reason: ReportReason;
    details?: string;
    connectionId?: string;
    messageId?: string;
  }) => request<{ success: boolean }>("POST", { body: { action: "report", ...params } }),
};
