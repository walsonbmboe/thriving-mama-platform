import { fetchAuthSession } from "aws-amplify/auth";

/**
 * fetch() that adds the mother's login token, so Netlify functions
 * know who she is. Amplify refreshes the token automatically.
 * Throws if she isn't logged in.
 */
export async function authFetch(url: string, init: RequestInit = {}): Promise<Response> {
  const session = await fetchAuthSession();
  const token = session.tokens?.idToken?.toString();
  if (!token) throw new Error("Not logged in");

  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  return fetch(url, { ...init, headers });
}
