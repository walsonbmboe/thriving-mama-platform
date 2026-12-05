import { Handler, HandlerEvent } from "@netlify/functions";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand } from "@aws-sdk/lib-dynamodb";
import { requireUser, AuthError, authErrorResponse } from "../../src/lib/server/auth";

/*
 * GET /.netlify/functions/profile
 * Returns the logged-in mother's own onboarding profile from DynamoDB.
 * Used for her country (crisis hotlines), language and baby stage.
 * Email and phone are not returned.
 */

const docClient = DynamoDBDocumentClient.from(
  new DynamoDBClient({
    region: process.env.TM_AWS_REGION || "us-east-1",
    credentials: {
      accessKeyId: process.env.TM_AWS_ACCESS_KEY_ID || "",
      secretAccessKey: process.env.TM_AWS_SECRET_ACCESS_KEY || "",
    },
  })
);

const USERS_TABLE = "thriving-mama-users";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Content-Type": "application/json",
};

const handler: Handler = async (event: HandlerEvent) => {
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers: CORS_HEADERS, body: "" };
  }
  if (event.httpMethod !== "GET") {
    return { statusCode: 405, headers: CORS_HEADERS, body: JSON.stringify({ error: "Method not allowed" }) };
  }

  try {
    const user = await requireUser(event);
    const result = await docClient.send(
      new GetCommand({ TableName: USERS_TABLE, Key: { userId: user.userId } })
    );
    const item = (result.Item || {}) as Record<string, unknown>;

    return {
      statusCode: 200,
      headers: CORS_HEADERS,
      body: JSON.stringify({
        profile: {
          userId: user.userId,
          name: item.name ?? user.name ?? null,
          countryCode: item.countryCode ?? null,
          languagePreference: item.languagePreference ?? null,
          babyStage: item.babyStage ?? null,
          firstBaby: item.firstBaby ?? null,
          challenges: item.challenges ?? [],
          supportNetwork: item.supportNetwork ?? [],
          isOnboardingComplete: item.isOnboardingComplete ?? false,
        },
      }),
    };
  } catch (error) {
    if (error instanceof AuthError) return authErrorResponse(error, CORS_HEADERS);
    console.error("Error loading profile:", error);
    return { statusCode: 500, headers: CORS_HEADERS, body: JSON.stringify({ error: "Internal server error" }) };
  }
};

export { handler };
