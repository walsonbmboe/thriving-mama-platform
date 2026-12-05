import type { HandlerEvent } from "@netlify/functions";
import { CognitoJwtVerifier } from "aws-jwt-verify";

/*
 * Shared login check for Netlify functions (server side only).
 *
 * The browser sends the mother's Cognito ID token:
 *   Authorization: Bearer <idToken>
 * We verify it with Cognito's public keys and take her user ID from the
 * token itself, never from the request body, so nobody can read or write
 * another mother's data by changing an ID.
 */

export class AuthError extends Error {
  constructor(public statusCode: 401 | 403, message: string) {
    super(message);
  }
}

export interface AuthUser {
  userId: string;
  name: string;
  groups: string[];
}

let verifier: ReturnType<typeof CognitoJwtVerifier.create> | null = null;

function getVerifier() {
  if (!verifier) {
    const userPoolId = process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID;
    const clientId = process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID;
    if (!userPoolId || !clientId) {
      throw new Error("Cognito user pool or client ID is not set");
    }
    verifier = CognitoJwtVerifier.create({ userPoolId, clientId, tokenUse: "id" });
  }
  return verifier;
}

export async function requireUser(event: HandlerEvent): Promise<AuthUser> {
  const header = event.headers.authorization || event.headers.Authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (!token) throw new AuthError(401, "Please log in again.");

  let payload: Record<string, unknown>;
  try {
    payload = (await getVerifier().verify(token)) as unknown as Record<string, unknown>;
  } catch {
    throw new AuthError(401, "Your session has expired. Please log in again.");
  }

  return {
    userId: String(payload.sub),
    name: typeof payload.name === "string" ? payload.name : "",
    groups: (payload["cognito:groups"] as string[] | undefined) || [],
  };
}

/** Builds the JSON error response for an AuthError. */
export function authErrorResponse(error: AuthError, headers: Record<string, string>) {
  return {
    statusCode: error.statusCode,
    headers,
    body: JSON.stringify({ error: error.message }),
  };
}
