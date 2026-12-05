import { Handler, HandlerEvent } from "@netlify/functions";
import { neon } from "@neondatabase/serverless";
import { CognitoJwtVerifier } from "aws-jwt-verify";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand } from "@aws-sdk/lib-dynamodb";
import {
  S3Client,
  GetObjectCommand,
  HeadObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { createPresignedPost } from "@aws-sdk/s3-presigned-post";
import { randomUUID } from "crypto";
import { AVATAR_IDS } from "../../src/lib/peers/avatars";

/*
 * Peer support API (Neon Postgres).
 *
 * Every request must send the mother's Cognito ID token:
 *   Authorization: Bearer <idToken>
 * The user ID is taken from the verified token, never from the request,
 * so nobody can pretend to be another mother.
 *
 * GET  ?action=profile                     -> my peer profile (or null)
 * GET  ?action=matches                     -> my top 3 matches
 * GET  ?action=connections                 -> my pending + accepted connections
 * GET  ?action=messages&connectionId=...   -> messages in one connection
 *
 * POST { action: "join", guidelinesAccepted: true, aboutMe? }
 * POST { action: "leave" }
 * POST { action: "updateAbout", aboutMe }
 * POST { action: "setAvatar", avatarId | null }
 * POST { action: "photoUploadUrl" }        -> { url, fields, key } for a direct S3 upload
 * POST { action: "photoConfirm", key }     -> makes the uploaded photo hers
 * POST { action: "removePhoto" }
 *
 * Photos are only ever sent to mothers with an ACCEPTED connection.
 * POST { action: "connect", peerId }
 * POST { action: "respond", connectionId, accept: true|false }
 * POST { action: "send", connectionId, content }
 * POST { action: "end", connectionId }
 * POST { action: "block", peerId }
 * POST { action: "report", peerId, reason, details?, connectionId?, messageId? }
 */

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
  "Content-Type": "application/json",
};

const USERS_TABLE = "thriving-mama-users";
const MAX_MESSAGE_LENGTH = 2000;
const MAX_REPORT_DETAILS = 1000;
const MAX_ABOUT_ME_LENGTH = 200;
const MAX_PHOTO_BYTES = 2 * 1024 * 1024; // photos are resized to ~100 KB in the browser
const PHOTO_URL_SECONDS = 60 * 60; // photo links stop working after 1 hour
const UPLOAD_URL_SECONDS = 5 * 60;
const MESSAGE_PAGE_SIZE = 100;
const MATCH_LIMIT = 3;

const VALID_BABY_STAGES = ["pregnant", "0-3m", "3-6m", "6-12m", "12m+"];
const VALID_LANGUAGES = ["en", "fr", "pcm"];
const VALID_REPORT_REASONS = [
  "harassment",
  "inappropriate",
  "spam",
  "contact_sharing",
  "safety_concern",
  "other",
];

// ---------- Clients ----------

const dynamo = DynamoDBDocumentClient.from(
  new DynamoDBClient({
    region: process.env.TM_AWS_REGION || "us-east-1",
    credentials: {
      accessKeyId: process.env.TM_AWS_ACCESS_KEY_ID || "",
      secretAccessKey: process.env.TM_AWS_SECRET_ACCESS_KEY || "",
    },
  })
);

// Profile photos live in a private S3 bucket. If TM_PHOTOS_BUCKET is not set,
// photos are switched off and everything else keeps working.
const PHOTOS_BUCKET = process.env.TM_PHOTOS_BUCKET || "";
const photosEnabled = () => PHOTOS_BUCKET !== "";

let s3Client: S3Client | null = null;
function s3() {
  if (!s3Client) {
    s3Client = new S3Client({
      region: process.env.TM_AWS_REGION || "us-east-1",
      credentials: {
        accessKeyId: process.env.TM_AWS_ACCESS_KEY_ID || "",
        secretAccessKey: process.env.TM_AWS_SECRET_ACCESS_KEY || "",
      },
    });
  }
  return s3Client;
}

let sqlClient: ReturnType<typeof neon> | null = null;
function db() {
  if (!sqlClient) {
    const url = process.env.TM_NEON_DATABASE_URL;
    if (!url) throw new Error("TM_NEON_DATABASE_URL is not set");
    sqlClient = neon(url);
  }
  return sqlClient;
}

let verifier: ReturnType<typeof CognitoJwtVerifier.create> | null = null;
function tokenVerifier() {
  if (!verifier) {
    const userPoolId = process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID;
    const clientId = process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID;
    if (!userPoolId || !clientId) {
      throw new Error("Cognito user pool or client ID is not set");
    }
    verifier = CognitoJwtVerifier.create({
      userPoolId,
      clientId,
      tokenUse: "id",
    });
  }
  return verifier;
}

// ---------- Helpers ----------

type Row = Record<string, unknown>;

class HttpError extends Error {
  constructor(public statusCode: number, message: string) {
    super(message);
  }
}

function respond(statusCode: number, body: unknown) {
  return { statusCode, headers: CORS_HEADERS, body: JSON.stringify(body) };
}

interface Caller {
  userId: string;
  name: string;
}

async function authenticate(event: HandlerEvent): Promise<Caller> {
  const header = event.headers.authorization || event.headers.Authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (!token) throw new HttpError(401, "Please log in again.");

  let payload: Record<string, unknown>;
  try {
    payload = (await tokenVerifier().verify(token)) as unknown as Record<string, unknown>;
  } catch {
    throw new HttpError(401, "Your session has expired. Please log in again.");
  }

  const groups = (payload["cognito:groups"] as string[] | undefined) || [];
  if (!groups.includes("Mothers")) {
    throw new HttpError(403, "Peer support is only available to mothers.");
  }

  return {
    userId: String(payload.sub),
    name: typeof payload.name === "string" ? payload.name : "",
  };
}

/** "Fatima Ngono Bello" -> "Fatima B." so full names are never shown. */
function toDisplayName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "Mama";
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[parts.length - 1][0].toUpperCase()}.`;
}

/**
 * Returns a reason if the text looks like it shares contact details
 * (phone, email, social handle, link, messaging app), otherwise null.
 */
function findContactDetails(text: string): string | null {
  const lower = text.toLowerCase();

  if (/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(text)) return "an email address";

  // 9+ digits (shortest local number in our countries), allowing spaces,
  // dashes, dots, brackets and a leading +. Dates like 2026-06-17 have 8.
  const phoneLike = text.match(/\+?\d[\d\s\-().]{7,}\d/g) || [];
  if (phoneLike.some((m) => m.replace(/\D/g, "").length >= 9)) return "a phone number";

  if (/(^|\s)@[a-z0-9_.]{3,}/i.test(text)) return "a social media handle";

  if (/(https?:\/\/|www\.|wa\.me|t\.me|bit\.ly)/i.test(lower)) return "a link";

  if (/\b(whatsapp|whats app|telegram|instagram|insta|snapchat|facebook|tiktok|signal app)\b/i.test(lower)) {
    return "another app to talk on";
  }

  return null;
}

/**
 * Cleans the "About me" text. Returns null when empty.
 * Refuses contact details, the same as messages.
 */
function cleanAboutMe(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const text = raw.trim().replace(/\s+/g, " ");
  if (!text) return null;
  if (text.length > MAX_ABOUT_ME_LENGTH) {
    throw new HttpError(400, `"About me" can be up to ${MAX_ABOUT_ME_LENGTH} characters.`);
  }
  const found = findContactDetails(text);
  if (found) {
    throw new HttpError(
      400,
      `For everyone's safety, please don't include ${found} in your "About me".`
    );
  }
  return text;
}

async function getProfile(userId: string): Promise<Row | null> {
  const rows = (await db()`
    SELECT user_id, display_name, baby_stage, language, country_code, challenges, about_me,
           avatar_id, photo_key, is_active
    FROM peer_profiles WHERE user_id = ${userId}
  `) as Row[];
  return rows[0] || null;
}

/** A short-lived private link to a photo, or null. */
async function photoUrl(key: unknown): Promise<string | null> {
  if (!photosEnabled() || typeof key !== "string" || !key) return null;
  try {
    return await getSignedUrl(s3(), new GetObjectCommand({ Bucket: PHOTOS_BUCKET, Key: key }), {
      expiresIn: PHOTO_URL_SECONDS,
    });
  } catch (error) {
    console.error("Could not sign photo URL:", error);
    return null;
  }
}

async function deletePhotoObject(key: unknown) {
  if (!photosEnabled() || typeof key !== "string" || !key) return;
  try {
    await s3().send(new DeleteObjectCommand({ Bucket: PHOTOS_BUCKET, Key: key }));
  } catch (error) {
    console.error("Could not delete old photo:", error);
  }
}

/** My own profile, with a link to my photo. The raw storage key is not sent. */
async function getMyProfile(me: string) {
  const profile = await getProfile(me);
  if (!profile) return null;
  const { photo_key, ...rest } = profile;
  return { ...rest, photo_url: await photoUrl(photo_key) };
}

async function requireActiveProfile(userId: string): Promise<Row> {
  const profile = await getProfile(userId);
  if (!profile || !profile.is_active) {
    throw new HttpError(403, "Please join peer support first.");
  }
  return profile;
}

async function isBlockedEitherWay(a: string, b: string): Promise<boolean> {
  const rows = (await db()`
    SELECT 1 FROM peer_blocks
    WHERE (blocker_id = ${a} AND blocked_id = ${b})
       OR (blocker_id = ${b} AND blocked_id = ${a})
    LIMIT 1
  `) as Row[];
  return rows.length > 0;
}

/** Loads a connection the caller belongs to, or throws 404. */
async function getMyConnection(connectionId: string, me: string): Promise<Row> {
  if (!/^[0-9a-f-]{36}$/i.test(connectionId || "")) {
    throw new HttpError(400, "Invalid connection.");
  }
  const rows = (await db()`
    SELECT id, requester_id, recipient_id, status
    FROM peer_connections
    WHERE id = ${connectionId}
      AND (requester_id = ${me} OR recipient_id = ${me})
  `) as Row[];
  if (!rows[0]) throw new HttpError(404, "Connection not found.");
  return rows[0];
}

function otherMember(conn: Row, me: string): string {
  return conn.requester_id === me ? String(conn.recipient_id) : String(conn.requester_id);
}

// ---------- GET actions ----------

async function getMatches(me: string) {
  await requireActiveProfile(me);
  const rows = (await db()`
    SELECT
      p.user_id, p.display_name, p.baby_stage, p.language, p.country_code, p.challenges, p.about_me,
      p.avatar_id,
      (
        CASE WHEN p.baby_stage = me.baby_stage THEN 40 ELSE 0 END
        + CASE WHEN p.language = me.language THEN 30 ELSE 0 END
        + CASE WHEN p.country_code = me.country_code AND me.country_code <> 'XX' THEN 15 ELSE 0 END
        + LEAST(15, 5 * cardinality(ARRAY(
            SELECT unnest(p.challenges) INTERSECT SELECT unnest(me.challenges)
          )))
      ) AS match_score
    FROM peer_profiles p
    JOIN peer_profiles me ON me.user_id = ${me}
    WHERE p.user_id <> ${me}
      AND p.is_active
      AND NOT EXISTS (
        SELECT 1 FROM peer_blocks b
        WHERE (b.blocker_id = ${me} AND b.blocked_id = p.user_id)
           OR (b.blocker_id = p.user_id AND b.blocked_id = ${me})
      )
      AND NOT EXISTS (
        SELECT 1 FROM peer_connections c
        WHERE c.status IN ('pending', 'accepted')
          AND ((c.requester_id = ${me} AND c.recipient_id = p.user_id)
            OR (c.requester_id = p.user_id AND c.recipient_id = ${me}))
      )
    ORDER BY match_score DESC, p.created_at DESC
    LIMIT ${MATCH_LIMIT}
  `) as Row[];

  return rows.map((r) => ({
    peerId: r.user_id,
    displayName: r.display_name,
    babyStage: r.baby_stage,
    language: r.language,
    countryCode: r.country_code,
    challenges: r.challenges,
    aboutMe: r.about_me ?? null,
    avatarId: r.avatar_id ?? null,
    // No photo here: photos are only shown to connected mothers.
    matchScore: Number(r.match_score),
  }));
}

async function getConnections(me: string) {
  await requireActiveProfile(me);
  const rows = (await db()`
    SELECT
      c.id, c.status, c.requester_id, c.created_at,
      o.user_id AS peer_id, o.display_name AS peer_name, o.baby_stage AS peer_baby_stage,
      o.language AS peer_language, o.country_code AS peer_country_code, o.challenges AS peer_challenges,
      o.about_me AS peer_about_me,
      o.avatar_id AS peer_avatar_id, o.photo_key AS peer_photo_key,
      lm.content AS last_message, lm.created_at AS last_message_at
    FROM peer_connections c
    JOIN peer_profiles o
      ON o.user_id = CASE WHEN c.requester_id = ${me} THEN c.recipient_id ELSE c.requester_id END
    LEFT JOIN LATERAL (
      SELECT content, created_at FROM peer_messages m
      WHERE m.connection_id = c.id
      ORDER BY created_at DESC LIMIT 1
    ) lm ON TRUE
    WHERE (c.requester_id = ${me} OR c.recipient_id = ${me})
      AND c.status IN ('pending', 'accepted')
      AND NOT EXISTS (
        SELECT 1 FROM peer_blocks b
        WHERE (b.blocker_id = ${me} AND b.blocked_id = o.user_id)
           OR (b.blocker_id = o.user_id AND b.blocked_id = ${me})
      )
    ORDER BY COALESCE(lm.created_at, c.created_at) DESC
  `) as Row[];

  return Promise.all(rows.map(async (r) => ({
    connectionId: r.id,
    status: r.status,
    // "incoming" = someone asked me; "outgoing" = I asked them
    direction: r.requester_id === me ? "outgoing" : "incoming",
    peerId: r.peer_id,
    peerName: r.peer_name,
    peerBabyStage: r.peer_baby_stage,
    peerLanguage: r.peer_language,
    peerCountryCode: r.peer_country_code,
    peerChallenges: r.peer_challenges ?? [],
    peerAboutMe: r.peer_about_me ?? null,
    peerAvatarId: r.peer_avatar_id ?? null,
    // Her photo is only shared once the connection is accepted.
    peerPhotoUrl: r.status === "accepted" ? await photoUrl(r.peer_photo_key) : null,
    lastMessage: r.last_message ?? null,
    lastMessageAt: r.last_message_at ?? null,
    createdAt: r.created_at,
  })));
}

async function getMessages(me: string, connectionId: string) {
  const conn = await getMyConnection(connectionId, me);
  if (conn.status !== "accepted") throw new HttpError(403, "This conversation is not open.");
  if (await isBlockedEitherWay(me, otherMember(conn, me))) {
    throw new HttpError(403, "This conversation is not available.");
  }

  const rows = (await db()`
    SELECT id, sender_id, content, created_at FROM (
      SELECT id, sender_id, content, created_at FROM peer_messages
      WHERE connection_id = ${connectionId}
      ORDER BY created_at DESC
      LIMIT ${MESSAGE_PAGE_SIZE}
    ) recent
    ORDER BY created_at ASC
  `) as Row[];

  return rows.map((r) => ({
    id: r.id,
    isMine: r.sender_id === me,
    senderId: r.sender_id,
    content: r.content,
    createdAt: r.created_at,
  }));
}

// ---------- POST actions ----------

async function join(caller: Caller, body: Row) {
  if (body.guidelinesAccepted !== true) {
    throw new HttpError(400, "Please accept the community guidelines to join.");
  }

  // Matching details come from the mother's onboarding answers in DynamoDB.
  const result = await dynamo.send(
    new GetCommand({ TableName: USERS_TABLE, Key: { userId: caller.userId } })
  );
  const user = (result.Item || {}) as Row;

  const babyStage = String(user.babyStage || "");
  if (!VALID_BABY_STAGES.includes(babyStage)) {
    throw new HttpError(400, "Please finish onboarding before joining peer support.");
  }
  const language = VALID_LANGUAGES.includes(String(user.languagePreference))
    ? String(user.languagePreference)
    : "en";
  const countryCode = /^[A-Z]{2}$/.test(String(user.countryCode || ""))
    ? String(user.countryCode)
    : "XX";
  const challenges = Array.isArray(user.challenges)
    ? (user.challenges as unknown[]).map(String).slice(0, 20)
    : [];
  const displayName = toDisplayName(caller.name);
  const aboutMe = cleanAboutMe(body.aboutMe);

  await db()`
    INSERT INTO peer_profiles
      (user_id, display_name, baby_stage, language, country_code, challenges, about_me, is_active, guidelines_accepted_at)
    VALUES
      (${caller.userId}, ${displayName}, ${babyStage}, ${language}, ${countryCode}, ${challenges}, ${aboutMe}, TRUE, now())
    ON CONFLICT (user_id) DO UPDATE SET
      display_name = EXCLUDED.display_name,
      baby_stage = EXCLUDED.baby_stage,
      language = EXCLUDED.language,
      country_code = EXCLUDED.country_code,
      challenges = EXCLUDED.challenges,
      about_me = COALESCE(EXCLUDED.about_me, peer_profiles.about_me),
      is_active = TRUE,
      guidelines_accepted_at = now(),
      updated_at = now()
  `;

  return { success: true, profile: await getProfile(caller.userId) };
}

async function updateAbout(me: string, body: Row) {
  await requireActiveProfile(me);
  const aboutMe = cleanAboutMe(body.aboutMe);
  await db()`
    UPDATE peer_profiles SET about_me = ${aboutMe}, updated_at = now() WHERE user_id = ${me}
  `;
  return { success: true, aboutMe };
}

async function setAvatar(me: string, body: Row) {
  await requireActiveProfile(me);
  const avatarId = body.avatarId == null || body.avatarId === "" ? null : String(body.avatarId);
  if (avatarId !== null && !AVATAR_IDS.includes(avatarId)) {
    throw new HttpError(400, "Please choose one of the avatars.");
  }
  await db()`
    UPDATE peer_profiles SET avatar_id = ${avatarId}, updated_at = now() WHERE user_id = ${me}
  `;
  return { success: true, avatarId };
}

/**
 * Step 1 of a photo upload: give the browser a one-time, 5-minute upload form.
 * S3 itself rejects anything that isn't a JPEG under 2 MB, or that goes to a
 * different place than the one we chose.
 */
async function photoUploadUrl(me: string) {
  await requireActiveProfile(me);
  if (!photosEnabled()) throw new HttpError(503, "Profile photos are not available yet.");

  const key = `peer-photos/${me}/${randomUUID()}.jpg`;
  const { url, fields } = await createPresignedPost(s3(), {
    Bucket: PHOTOS_BUCKET,
    Key: key,
    Conditions: [
      ["content-length-range", 1, MAX_PHOTO_BYTES],
      ["eq", "$Content-Type", "image/jpeg"],
    ],
    Fields: { "Content-Type": "image/jpeg" },
    Expires: UPLOAD_URL_SECONDS,
  });
  return { url, fields, key };
}

/** Step 2 of a photo upload: check the file arrived, then make it her photo. */
async function photoConfirm(me: string, body: Row) {
  await requireActiveProfile(me);
  if (!photosEnabled()) throw new HttpError(503, "Profile photos are not available yet.");

  const key = String(body.key || "");
  const ownKey = new RegExp(`^peer-photos/${me.replace(/[^a-zA-Z0-9-]/g, "")}/[0-9a-f-]{36}\\.jpg$`);
  if (!ownKey.test(key)) throw new HttpError(400, "Invalid photo.");

  try {
    const head = await s3().send(new HeadObjectCommand({ Bucket: PHOTOS_BUCKET, Key: key }));
    if (!head.ContentLength || head.ContentLength > MAX_PHOTO_BYTES) {
      await deletePhotoObject(key);
      throw new HttpError(400, "This photo is too large.");
    }
  } catch (error) {
    if (error instanceof HttpError) throw error;
    throw new HttpError(400, "The photo did not finish uploading. Please try again.");
  }

  const old = await getProfile(me);
  await db()`
    UPDATE peer_profiles SET photo_key = ${key}, updated_at = now() WHERE user_id = ${me}
  `;
  if (old?.photo_key && old.photo_key !== key) await deletePhotoObject(old.photo_key);

  return { success: true, photoUrl: await photoUrl(key) };
}

async function removePhoto(me: string) {
  const old = await getProfile(me);
  if (!old) throw new HttpError(403, "Please join peer support first.");
  await db()`
    UPDATE peer_profiles SET photo_key = NULL, updated_at = now() WHERE user_id = ${me}
  `;
  await deletePhotoObject(old.photo_key);
  return { success: true };
}

async function leave(me: string) {
  await db()`
    UPDATE peer_profiles SET is_active = FALSE, updated_at = now() WHERE user_id = ${me}
  `;
  return { success: true };
}

async function connect(me: string, body: Row) {
  await requireActiveProfile(me);
  const peerId = String(body.peerId || "");
  if (!peerId || peerId === me) throw new HttpError(400, "Invalid peer.");

  const peer = await getProfile(peerId);
  if (!peer || !peer.is_active) throw new HttpError(404, "This mother is not available.");
  if (await isBlockedEitherWay(me, peerId)) throw new HttpError(404, "This mother is not available.");

  try {
    const rows = (await db()`
      INSERT INTO peer_connections (requester_id, recipient_id)
      VALUES (${me}, ${peerId})
      RETURNING id, status
    `) as Row[];
    return { success: true, connectionId: rows[0].id, status: rows[0].status };
  } catch (error) {
    if ((error as { code?: string }).code === "23505") {
      throw new HttpError(409, "You already have a request or connection with this mother.");
    }
    throw error;
  }
}

async function respondToRequest(me: string, body: Row) {
  const conn = await getMyConnection(String(body.connectionId || ""), me);
  if (conn.recipient_id !== me || conn.status !== "pending") {
    throw new HttpError(400, "There is no request to respond to.");
  }
  const newStatus = body.accept === true ? "accepted" : "declined";
  await db()`
    UPDATE peer_connections
    SET status = ${newStatus}, responded_at = now()
    WHERE id = ${conn.id}
  `;
  return { success: true, status: newStatus };
}

async function sendMessage(me: string, body: Row) {
  const conn = await getMyConnection(String(body.connectionId || ""), me);
  if (conn.status !== "accepted") throw new HttpError(403, "This conversation is not open.");
  if (await isBlockedEitherWay(me, otherMember(conn, me))) {
    throw new HttpError(403, "This conversation is not available.");
  }

  const content = typeof body.content === "string" ? body.content.trim() : "";
  if (!content) throw new HttpError(400, "Message cannot be empty.");
  if (content.length > MAX_MESSAGE_LENGTH) {
    throw new HttpError(400, `Messages can be up to ${MAX_MESSAGE_LENGTH} characters.`);
  }

  const found = findContactDetails(content);
  if (found) {
    return {
      success: false,
      blocked: true,
      error: `For everyone's safety, please don't share ${found} here. Keep conversations inside ThrivingMama.`,
    };
  }

  const rows = (await db()`
    INSERT INTO peer_messages (connection_id, sender_id, content)
    VALUES (${conn.id}, ${me}, ${content})
    RETURNING id, created_at
  `) as Row[];

  return {
    success: true,
    message: { id: rows[0].id, isMine: true, senderId: me, content, createdAt: rows[0].created_at },
  };
}

async function endConnection(me: string, body: Row) {
  const conn = await getMyConnection(String(body.connectionId || ""), me);
  if (conn.status !== "pending" && conn.status !== "accepted") {
    return { success: true, status: conn.status };
  }
  await db()`
    UPDATE peer_connections SET status = 'ended', ended_at = now() WHERE id = ${conn.id}
  `;
  return { success: true, status: "ended" };
}

async function block(me: string, body: Row) {
  await requireActiveProfile(me);
  const peerId = String(body.peerId || "");
  if (!peerId || peerId === me) throw new HttpError(400, "Invalid peer.");
  if (!(await getProfile(peerId))) throw new HttpError(404, "This mother was not found.");

  await db()`
    INSERT INTO peer_blocks (blocker_id, blocked_id)
    VALUES (${me}, ${peerId})
    ON CONFLICT DO NOTHING
  `;
  // A block also closes any open connection between the two mothers.
  await db()`
    UPDATE peer_connections SET status = 'ended', ended_at = now()
    WHERE status IN ('pending', 'accepted')
      AND ((requester_id = ${me} AND recipient_id = ${peerId})
        OR (requester_id = ${peerId} AND recipient_id = ${me}))
  `;
  return { success: true };
}

async function report(me: string, body: Row) {
  await requireActiveProfile(me);
  const peerId = String(body.peerId || "");
  if (!peerId || peerId === me) throw new HttpError(400, "Invalid peer.");
  if (!(await getProfile(peerId))) throw new HttpError(404, "This mother was not found.");

  const reason = String(body.reason || "");
  if (!VALID_REPORT_REASONS.includes(reason)) throw new HttpError(400, "Please choose a reason.");

  const details =
    typeof body.details === "string" && body.details.trim()
      ? body.details.trim().slice(0, MAX_REPORT_DETAILS)
      : null;

  // Only link a connection/message if it really belongs to this pair.
  let connectionId: string | null = null;
  let messageId: string | null = null;
  if (body.connectionId) {
    const conn = await getMyConnection(String(body.connectionId), me);
    if (otherMember(conn, me) === peerId) {
      connectionId = String(conn.id);
      if (body.messageId && /^[0-9a-f-]{36}$/i.test(String(body.messageId))) {
        const msg = (await db()`
          SELECT id FROM peer_messages
          WHERE id = ${String(body.messageId)} AND connection_id = ${connectionId}
        `) as Row[];
        messageId = msg[0] ? String(msg[0].id) : null;
      }
    }
  }

  await db()`
    INSERT INTO peer_reports (reporter_id, reported_id, connection_id, message_id, reason, details)
    VALUES (${me}, ${peerId}, ${connectionId}, ${messageId}, ${reason}, ${details})
  `;
  return { success: true };
}

// ---------- Handler ----------

const handler: Handler = async (event: HandlerEvent) => {
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers: CORS_HEADERS, body: "" };
  }

  try {
    const caller = await authenticate(event);
    const me = caller.userId;

    if (event.httpMethod === "GET") {
      const params = event.queryStringParameters || {};
      switch (params.action) {
        case "profile":
          return respond(200, {
            profile: await getMyProfile(me),
            photosEnabled: photosEnabled(),
          });
        case "matches":
          return respond(200, { matches: await getMatches(me) });
        case "connections":
          return respond(200, { connections: await getConnections(me) });
        case "messages":
          return respond(200, { messages: await getMessages(me, params.connectionId || "") });
        default:
          return respond(400, { error: "Unknown action" });
      }
    }

    if (event.httpMethod === "POST") {
      const body = (event.body ? JSON.parse(event.body) : {}) as Row;
      switch (body.action) {
        case "join":
          return respond(200, await join(caller, body));
        case "leave":
          return respond(200, await leave(me));
        case "updateAbout":
          return respond(200, await updateAbout(me, body));
        case "setAvatar":
          return respond(200, await setAvatar(me, body));
        case "photoUploadUrl":
          return respond(200, await photoUploadUrl(me));
        case "photoConfirm":
          return respond(200, await photoConfirm(me, body));
        case "removePhoto":
          return respond(200, await removePhoto(me));
        case "connect":
          return respond(200, await connect(me, body));
        case "respond":
          return respond(200, await respondToRequest(me, body));
        case "send":
          return respond(200, await sendMessage(me, body));
        case "end":
          return respond(200, await endConnection(me, body));
        case "block":
          return respond(200, await block(me, body));
        case "report":
          return respond(200, await report(me, body));
        default:
          return respond(400, { error: "Unknown action" });
      }
    }

    return respond(405, { error: "Method not allowed" });
  } catch (error) {
    if (error instanceof HttpError) {
      return respond(error.statusCode, { error: error.message });
    }
    if (error instanceof SyntaxError) {
      return respond(400, { error: "Invalid JSON in request body" });
    }
    console.error("Error in peers function:", error);
    return respond(500, { error: "Internal server error" });
  }
};

export { handler };
