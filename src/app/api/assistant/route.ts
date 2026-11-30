import { NextRequest, NextResponse } from "next/server";
import {
  AssistantApiResponse,
  AssistantChatTurn,
  AssistantContext,
} from "@/lib/ai/types";
import {
  BRIDGE_AI_SYSTEM_INSTRUCTION,
  GEMINI_RESPONSE_SCHEMA,
  serializeContextForPrompt,
} from "@/lib/ai/systemPrompt";
import { parseAndValidateModelOutput } from "@/lib/ai/validateResponse";
import { generateScriptedReply } from "@/lib/ai/scriptedFallback";

const MAX_BODY_BYTES = 56_000;
const MAX_TURNS = 8;
const MAX_MESSAGE_CHARS = 2_400;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 14;
const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";

// Best-effort in-memory per-IP rate limit bucket
const ipBuckets = new Map<string, { count: number; resetAt: number }>();

function checkIpRateLimit(ip: string): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  const entry = ipBuckets.get(ip);

  // Periodic lightweight cleanup to keep memory bounded
  if (ipBuckets.size > 500) {
    for (const [k, v] of ipBuckets.entries()) {
      if (v.resetAt <= now) ipBuckets.delete(k);
    }
  }

  if (!entry || entry.resetAt <= now) {
    ipBuckets.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (entry.count >= RATE_LIMIT_MAX_REQUESTS) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((entry.resetAt - now) / 1000)
    );
    return { allowed: false, retryAfterSeconds };
  }

  entry.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return req.headers.get("x-real-ip") || "local";
}

function sanitizeMessages(raw: unknown): AssistantChatTurn[] {
  if (!Array.isArray(raw)) return [];
  const valid: AssistantChatTurn[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const role = (item as { role?: unknown }).role;
    const content = (item as { content?: unknown }).content;
    if (
      (role === "user" || role === "assistant") &&
      typeof content === "string" &&
      content.trim()
    ) {
      valid.push({
        role,
        content: content.trim().slice(0, MAX_MESSAGE_CHARS),
      });
    }
  }
  return valid.slice(-MAX_TURNS);
}

function isValidContext(raw: unknown): raw is AssistantContext {
  if (!raw || typeof raw !== "object") return false;
  const ctx = raw as Partial<AssistantContext>;
  return (
    typeof ctx.demoDate === "string" &&
    typeof ctx.screen === "string" &&
    Array.isArray(ctx.listings) &&
    Boolean(ctx.student)
  );
}

export async function POST(req: NextRequest) {
  try {
    // 1. Enforce raw payload size limit
    const rawBody = await req.text();
    if (rawBody.length > MAX_BODY_BYTES) {
      return NextResponse.json(
        { error: "Request payload is too large. Shorten pasted text and try again." },
        { status: 413 }
      );
    }

    let body: {
      messages?: unknown;
      context?: unknown;
      mockMode?: unknown;
    };
    try {
      body = JSON.parse(rawBody);
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const messages = sanitizeMessages(body.messages);
    if (messages.length === 0) {
      return NextResponse.json(
        { error: "Please enter a question for BridgeAI." },
        { status: 400 }
      );
    }

    if (!isValidContext(body.context)) {
      return NextResponse.json(
        { error: "Missing or invalid student workspace context." },
        { status: 400 }
      );
    }

    const context = body.context;
    const forceMock =
      req.nextUrl.searchParams.get("ai") === "mock" || body.mockMode === true;

    // 2. Best-effort in-memory per-IP rate limit (skipped in explicit mock mode for fast testing)
    if (!forceMock) {
      const ip = getClientIp(req);
      const limit = checkIpRateLimit(ip);
      if (!limit.allowed) {
        const offlineFallback: AssistantApiResponse = {
          ...generateScriptedReply(messages, context),
          mode: "offline",
          fallbackReason: "quota",
          retryAfterSeconds: limit.retryAfterSeconds,
        };
        return NextResponse.json(
          {
            error: `Too many requests. Please wait ${limit.retryAfterSeconds}s before asking live AI again.`,
            code: "RATE_LIMIT",
            retryAfterSeconds: limit.retryAfterSeconds,
            fallback: offlineFallback,
          },
          { status: 429 }
        );
      }
    }

    // 3. Offline scripted fallback when ?ai=mock or GEMINI_API_KEY is unset
    const apiKey = process.env.GEMINI_API_KEY?.trim().replace(/^["']|["']$/g, "");
    if (forceMock || !apiKey) {
      const offlineReply: AssistantApiResponse = {
        ...generateScriptedReply(messages, context),
        mode: "offline",
        fallbackReason: forceMock ? "mock_flag" : "missing_key",
      };
      return NextResponse.json(offlineReply, { status: 200 });
    }

    // 4. Call official Gemini API REST endpoint (key stays strictly server-side via header)
    const model =
      process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent`;

    const contextText = serializeContextForPrompt(context);
    const geminiContents = [
      {
        role: "user",
        parts: [
          {
            text: `LIVE_STUDENT_WORKSPACE_CONTEXT_JSON (read-only truth from rule engine & synthetic demo data):\n${contextText}`,
          },
        ],
      },
      {
        role: "model",
        parts: [
          {
            text: "Context received. I will ground all opportunity answers strictly in this JSON and respect the rule engine results.",
          },
        ],
      },
      ...messages.map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      })),
    ];

    let upstreamRes: Response;
    try {
      upstreamRes = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: BRIDGE_AI_SYSTEM_INSTRUCTION }],
          },
          contents: geminiContents,
          generationConfig: {
            temperature: 0.25,
            maxOutputTokens: 1024,
            responseMimeType: "application/json",
            responseSchema: GEMINI_RESPONSE_SCHEMA,
          },
        }),
        signal: AbortSignal.timeout(30_000),
      });
    } catch {
      const offlineFallback: AssistantApiResponse = {
        ...generateScriptedReply(messages, context),
        mode: "offline",
        fallbackReason: "unavailable",
      };
      return NextResponse.json(
        {
          error: "Live AI could not be reached. Showing an offline answer instead.",
          code: "UPSTREAM_UNAVAILABLE",
          fallback: offlineFallback,
        },
        { status: 503 }
      );
    }

    if (upstreamRes.status === 429) {
      const offlineFallback: AssistantApiResponse = {
        ...generateScriptedReply(messages, context),
        mode: "offline",
        fallbackReason: "quota",
        retryAfterSeconds: 30,
      };
      return NextResponse.json(
        {
          error: "Free-tier AI rate limit reached. Showing an offline answer instead.",
          code: "QUOTA_EXCEEDED",
          retryAfterSeconds: 30,
          fallback: offlineFallback,
        },
        { status: 429 }
      );
    }

    if (!upstreamRes.ok) {
      const offlineFallback: AssistantApiResponse = {
        ...generateScriptedReply(messages, context),
        mode: "offline",
        fallbackReason: "unavailable",
      };
      return NextResponse.json(
        {
          error: "Live AI is temporarily unavailable. Showing an offline answer instead.",
          code: "UPSTREAM_UNAVAILABLE",
          fallback: offlineFallback,
        },
        { status: 503 }
      );
    }

    const upstreamJson = (await upstreamRes.json()) as {
      candidates?: {
        content?: { parts?: { text?: string }[] };
      }[];
    };

    const rawText =
      upstreamJson?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text ?? "")
        .join("")
        .trim() ?? "";

    if (!rawText) {
      const offlineFallback: AssistantApiResponse = {
        ...generateScriptedReply(messages, context),
        mode: "offline",
        fallbackReason: "unavailable",
      };
      return NextResponse.json(
        {
          error: "Live AI returned an empty answer. Showing an offline answer instead.",
          code: "UPSTREAM_UNAVAILABLE",
          fallback: offlineFallback,
        },
        { status: 503 }
      );
    }

    const validated = parseAndValidateModelOutput(rawText, context);
    const responsePayload: AssistantApiResponse = {
      ...validated,
      mode: "gemini",
      modelUsed: model,
    };

    return NextResponse.json(responsePayload, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "BridgeAI encountered an unexpected error. Please try again." },
      { status: 500 }
    );
  }
}
