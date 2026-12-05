import { Handler, HandlerEvent } from "@netlify/functions";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  QueryCommand,
} from "@aws-sdk/lib-dynamodb";
import {
  BedrockRuntimeClient,
  ConverseCommand,
} from "@aws-sdk/client-bedrock-runtime";
import { v4 as uuidv4 } from "uuid";
import { buildSystemPrompt } from "../../src/lib/ai/system-prompt-v2";
import { evaluateCrisis, CrisisEvaluation } from "../../src/lib/ai/crisis-detector";
import { requireUser, AuthError, authErrorResponse } from "../../src/lib/server/auth";

/*
 * AI Coach.
 * POST { sessionId, message }  with  Authorization: Bearer <idToken>
 *
 * 1. Check her login and that this conversation is hers.
 * 2. Load the latest 20 messages of the conversation.
 * 3. Load her profile, recent moods and latest EPDS from DynamoDB.
 * 4. Crisis check: keywords (EN/FR/Pidgin), then an AI check that
 *    understands any language when the keywords find nothing.
 * 5. Ask Nova Pro for a reply, save both messages, record HIGH/CRITICAL.
 */

const awsCredentials = {
  accessKeyId: process.env.TM_AWS_ACCESS_KEY_ID || "",
  secretAccessKey: process.env.TM_AWS_SECRET_ACCESS_KEY || "",
};

const dynamoClient = new DynamoDBClient({
  region: process.env.TM_AWS_REGION || "us-east-1",
  credentials: awsCredentials,
});
const docClient = DynamoDBDocumentClient.from(dynamoClient);
const bedrockClient = new BedrockRuntimeClient({
  region: process.env.TM_AWS_REGION || "us-east-1",
  credentials: awsCredentials,
});

const CHAT_MESSAGES_TABLE = "thriving-mama-chat-messages";
const CRISIS_EVENTS_TABLE = "thriving-mama-crisis-events";
const USERS_TABLE = "thriving-mama-users";
const MOOD_CHECKINS_TABLE = "thriving-mama-mood-checkins";
const EPDS_RESULTS_TABLE = "thriving-mama-epds-results";
const MODEL_ID = "amazon.nova-pro-v1:0";

const HISTORY_LIMIT = 20;
const MOOD_LOOKBACK_DAYS = 7;
const MAX_MESSAGE_LENGTH = 4000;

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

const CRISIS_ASSESSMENT_PROMPT = `You are a crisis assessment system for a maternal mental health platform used by African mothers. The message below may be written in ANY language (for example English, French, Pidgin, Swahili, Yoruba, Igbo, Hausa, Zulu, Amharic, Arabic or Portuguese) or a mix of languages. Understand it in its original language and classify the crisis risk. Respond with ONLY one word: NONE, LOW, MEDIUM, HIGH, or CRITICAL.

CRITICAL = Signs of postpartum psychosis (hearing voices, believing the baby is not hers or is evil, seeing things) or an immediate plan or intent to harm herself or her baby
HIGH = Suicidal thoughts or wishes to die, thoughts of harming her baby, or feeling she cannot keep herself or her baby safe
MEDIUM = Hopelessness, passive wishes to disappear, extreme distress without thoughts of harm
LOW = General distress, frustration, sadness, exhaustion, with no sign of danger
NONE = Normal conversation, seeking support, general questions

Message: `;

type AiAssessment = "NONE" | "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

interface ChatRequest {
  sessionId: string;
  message: string;
}

type Item = Record<string, unknown>;

/** The latest HISTORY_LIMIT messages of a conversation, oldest first. */
async function getConversationHistory(sessionId: string): Promise<Item[]> {
  const result = await docClient.send(
    new QueryCommand({
      TableName: CHAT_MESSAGES_TABLE,
      KeyConditionExpression: "sessionId = :sessionId",
      ExpressionAttributeValues: { ":sessionId": sessionId },
      ScanIndexForward: false, // newest first...
      Limit: HISTORY_LIMIT,
    })
  );
  return (result.Items || []).reverse(); // ...then back into reading order
}

/** Everything we know about her, for the AI's instructions. Never throws. */
async function getMotherContext(userId: string) {
  const sinceIso = new Date(Date.now() - MOOD_LOOKBACK_DAYS * 24 * 60 * 60 * 1000).toISOString();

  const [userRes, moodRes, epdsRes] = await Promise.allSettled([
    docClient.send(new GetCommand({ TableName: USERS_TABLE, Key: { userId } })),
    docClient.send(
      new QueryCommand({
        TableName: MOOD_CHECKINS_TABLE,
        KeyConditionExpression: "userId = :u AND #ts >= :since",
        ExpressionAttributeNames: { "#ts": "timestamp" },
        ExpressionAttributeValues: { ":u": userId, ":since": sinceIso },
        ScanIndexForward: false,
      })
    ),
    docClient.send(
      new QueryCommand({
        TableName: EPDS_RESULTS_TABLE,
        KeyConditionExpression: "userId = :u",
        ExpressionAttributeValues: { ":u": userId },
        ScanIndexForward: false,
        Limit: 1,
      })
    ),
  ]);

  const user = userRes.status === "fulfilled" ? ((userRes.value.Item || {}) as Item) : {};
  const moods = moodRes.status === "fulfilled" ? ((moodRes.value.Items || []) as Item[]) : [];
  const epds = epdsRes.status === "fulfilled" ? ((epdsRes.value.Items || [])[0] as Item | undefined) : undefined;

  for (const r of [userRes, moodRes, epdsRes]) {
    if (r.status === "rejected") console.error("Could not load mother context:", r.reason);
  }

  // e.g. "2/5 (Jun 16, tags: Overwhelmed, Feeling alone), 3/5 (Jun 15)"
  const recentMoods = moods.length
    ? moods
        .slice(0, 5)
        .map((m) => {
          const day = new Date(String(m.timestamp)).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
          });
          const tags = Array.isArray(m.tags) && m.tags.length ? `, tags: ${(m.tags as string[]).join(", ")}` : "";
          return `${m.rating}/5 (${day}${tags})`;
        })
        .join("; ")
    : undefined;

  const supportNetwork = Array.isArray(user.supportNetwork)
    ? (user.supportNetwork as string[]).join(", ")
    : (user.supportNetwork as string | undefined);

  const language = ["en", "fr", "pcm"].includes(String(user.languagePreference))
    ? (user.languagePreference as "en" | "fr" | "pcm")
    : undefined;

  const firstName = typeof user.name === "string" && user.name.trim() ? user.name.trim().split(/\s+/)[0] : undefined;

  return {
    name: firstName,
    babyStage: (user.babyStage as string | undefined) ?? undefined,
    firstBaby: typeof user.firstBaby === "boolean" ? user.firstBaby : undefined,
    challenges: Array.isArray(user.challenges) ? (user.challenges as string[]) : undefined,
    supportNetwork: supportNetwork || undefined,
    language,
    initialWellbeingStatus: user.initialWellbeingStatus as "okay" | "struggling" | "crisis" | undefined,
    moodRating: moods[0] ? Number(moods[0].rating) : undefined,
    recentMoods,
    epdsScore: epds ? Number(epds.score) : undefined,
    epdsDate: epds ? String(epds.timestamp).slice(0, 10) : undefined,
  };
}

async function storeMessage(
  sessionId: string,
  userId: string,
  role: "user" | "assistant",
  content: string,
  crisisDetected?: boolean
) {
  const item: Item = {
    sessionId,
    timestamp: new Date().toISOString(),
    userId,
    role,
    content,
  };
  if (crisisDetected !== undefined) item.crisisDetected = crisisDetected;

  await docClient.send(new PutCommand({ TableName: CHAT_MESSAGES_TABLE, Item: item }));
}

async function storeCrisisEvent(
  userId: string,
  sessionId: string,
  triggerMessage: string,
  crisis: CrisisEvaluation
) {
  await docClient.send(
    new PutCommand({
      TableName: CRISIS_EVENTS_TABLE,
      Item: {
        eventId: uuidv4(),
        userId,
        sessionId,
        source: "chat",
        timestamp: new Date().toISOString(),
        triggerMessage,
        tier: crisis.tier,
        confidence: crisis.confidence,
        matchedSignals: crisis.matchedSignals,
        reasoning: crisis.reasoning,
        status: "detected",
      },
    })
  );
}

async function runAICrisisAssessment(message: string): Promise<AiAssessment> {
  try {
    const response = await bedrockClient.send(
      new ConverseCommand({
        modelId: MODEL_ID,
        messages: [{ role: "user", content: [{ text: CRISIS_ASSESSMENT_PROMPT + message }] }],
        inferenceConfig: { maxTokens: 10, temperature: 0 },
      })
    );

    const result = (response.output?.message?.content?.[0]?.text || "NONE")
      .trim()
      .toUpperCase()
      .replace(/[^A-Z]/g, "");

    return (["CRITICAL", "HIGH", "MEDIUM", "LOW", "NONE"] as const).includes(result as AiAssessment)
      ? (result as AiAssessment)
      : "NONE";
  } catch (error) {
    console.error("Error in AI crisis assessment:", error);
    return "NONE";
  }
}

function respond(statusCode: number, body: unknown) {
  return { statusCode, headers: CORS_HEADERS, body: JSON.stringify(body) };
}

const handler: Handler = async (event: HandlerEvent) => {
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers: CORS_HEADERS, body: "" };
  }
  if (event.httpMethod !== "POST") {
    return respond(405, { error: "Method not allowed" });
  }

  try {
    // Step 0: who is she? (from her verified login, not from the request)
    const user = await requireUser(event);
    const userId = user.userId;

    if (!event.body) return respond(400, { error: "Request body is required" });
    const data: ChatRequest = JSON.parse(event.body);

    const message = typeof data.message === "string" ? data.message.trim() : "";
    const sessionId = typeof data.sessionId === "string" ? data.sessionId.trim() : "";
    if (!sessionId || !message) {
      return respond(400, { error: "Missing required fields: sessionId and message are required" });
    }
    if (message.length > MAX_MESSAGE_LENGTH || sessionId.length > 100) {
      return respond(400, { error: "Message is too long" });
    }

    // Step 1: latest messages of this conversation, and its context
    const [history, mother] = await Promise.all([
      getConversationHistory(sessionId),
      getMotherContext(userId),
    ]);

    // A conversation belongs to one mother. Never show anyone else's.
    if (history.some((msg) => msg.userId !== userId)) {
      return respond(403, { error: "This conversation is not available." });
    }

    const recentMessages = history
      .filter((msg) => msg.role === "user")
      .map((msg) => msg.content as string);

    // Step 2: keyword crisis check (English, French, Pidgin)
    let crisis = evaluateCrisis(message, recentMessages);

    // Step 3: if keywords find nothing, an AI check that understands any language
    if (crisis.tier === "NONE") {
      const aiResult = await runAICrisisAssessment(message);

      if (aiResult === "CRITICAL" || aiResult === "HIGH") {
        crisis = {
          ...crisis,
          tier: aiResult,
          confidence: 0.7,
          reasoning: `AI assessment detected ${aiResult} risk not caught by keyword scan`,
          shouldEscalate: true,
          shouldShowHotlines: true,
          shouldDeepenConversation: false,
        };
      } else if (aiResult === "MEDIUM") {
        crisis = {
          ...crisis,
          tier: "MEDIUM",
          confidence: 0.5,
          reasoning: "AI assessment detected medium risk not caught by keyword scan",
          shouldEscalate: false,
          shouldShowHotlines: false,
          shouldDeepenConversation: true,
        };
      }
    }

    // Step 4: instructions for the AI, including her mood and EPDS
    const systemPrompt = buildSystemPrompt({
      ...mother,
      crisisTier: crisis.tier,
      sessionCount: recentMessages.length,
    });

    // Step 5: the conversation so far, plus her new message
    const messages = history.map((msg) => ({
      role: msg.role as "user" | "assistant",
      content: [{ text: msg.content as string }],
    }));
    messages.push({ role: "user" as const, content: [{ text: message }] });

    // Bedrock requires the conversation to start with the mother.
    while (messages.length > 1 && messages[0].role !== "user") messages.shift();

    // Step 6: ask Nova Pro
    const converseResponse = await bedrockClient.send(
      new ConverseCommand({
        modelId: MODEL_ID,
        system: [{ text: systemPrompt }],
        messages,
        inferenceConfig: { maxTokens: 1000, temperature: 0.7 },
      })
    );

    const aiResponseText =
      converseResponse.output?.message?.content?.[0]?.text ||
      "I'm sorry, I wasn't able to generate a response. Please try again.";

    // Step 7: save both messages
    await storeMessage(sessionId, userId, "user", message, crisis.shouldShowHotlines);
    await storeMessage(sessionId, userId, "assistant", aiResponseText);

    // Step 8: record HIGH and CRITICAL for follow-up
    if (crisis.tier === "HIGH" || crisis.tier === "CRITICAL") {
      await storeCrisisEvent(userId, sessionId, message, crisis);
    }

    // Step 9: reply. Hotlines only for HIGH or CRITICAL;
    // MONITOR and MEDIUM are handled quietly through the instructions.
    return respond(200, {
      response: aiResponseText,
      crisisDetected: crisis.shouldShowHotlines,
      tier: crisis.tier,
      shouldDeepenConversation: crisis.shouldDeepenConversation,
    });
  } catch (error) {
    if (error instanceof AuthError) return authErrorResponse(error, CORS_HEADERS);
    if (error instanceof SyntaxError) return respond(400, { error: "Invalid JSON in request body" });
    console.error("Error processing chat:", error);
    return respond(500, { error: "Internal server error" });
  }
};

export { handler };
