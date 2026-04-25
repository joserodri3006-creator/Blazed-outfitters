import { NextRequest } from "next/server";
import shopConfig from "@/shop.config";

export const runtime = "edge";

const { aiStylist } = shopConfig;
const RATE_LIMIT = aiStylist?.rateLimit ?? 20;

// ─── Rate Limiting ───────────────────────────────────────────────────────────
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

const CLEANUP_INTERVAL = 5 * 60 * 1000;
let lastCleanup = Date.now();

function cleanupRateLimit() {
  const now = Date.now();
  if (now - lastCleanup < CLEANUP_INTERVAL) return;
  lastCleanup = now;
  for (const [key, value] of rateLimitMap) {
    if (now > value.resetAt) rateLimitMap.delete(key);
  }
}

function checkRateLimit(ip: string): boolean {
  cleanupRateLimit();
  const now = Date.now();
  const windowMs = 60 * 60 * 1000;
  const record = rateLimitMap.get(ip);
  if (!record || now > record.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }
  record.count++;
  return record.count <= RATE_LIMIT;
}
// ─────────────────────────────────────────────────────────────────────────────

const SYSTEM_PROMPT = aiStylist?.systemPrompt ?? "" + `

Verfügbare Produkte (aktuelles Sortiment):
{PRODUCTS_CONTEXT}

Wenn du ein Produkt empfiehlst, formatiere es genau so (eine Zeile pro Produkt):
[PRODUKT: {slug} | {name} | {price}]

Wenn der User ein Produkt kaufen oder in den Warenkorb legen möchte:
[ADD_TO_CART: {slug} | {size} | {color}]`;

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";

  if (!checkRateLimit(ip)) {
    return new Response(
      `Hey, du hast gerade viele Fragen gestellt. Gib mir kurz eine Pause — oder schreib uns direkt an ${shopConfig.contact.email}`,
      { status: 429, headers: { "Retry-After": "3600" } }
    );
  }

  let messages: unknown, productsContext: unknown;
  try {
    const body = await req.json();
    messages = body.messages;
    productsContext = body.productsContext;
  } catch (err) {
    console.error("[chat] Failed to parse request body:", err);
    return new Response("Invalid request body", { status: 400 });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    console.error("[chat] ANTHROPIC_API_KEY is not set");
    return new Response("API key not configured", { status: 500 });
  }

  const system = SYSTEM_PROMPT.replace(
    "{PRODUCTS_CONTEXT}",
    (productsContext as string) ?? "Keine Produkte geladen."
  );

  let anthropicRes: Response;
  try {
    anthropicRes = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 500,
        stream: true,
        system,
        messages,
      }),
    });
  } catch (err) {
    console.error("[chat] fetch to Anthropic failed:", err);
    return new Response("Netzwerkfehler beim Verbinden mit dem AI Stylist.", { status: 502 });
  }

  if (!anthropicRes.ok) {
    const errorBody = await anthropicRes.text();
    console.error("[chat] Anthropic API error:", anthropicRes.status, errorBody);
    return new Response(`Anthropic API Fehler: ${anthropicRes.status}`, { status: 502 });
  }

  if (!anthropicRes.body) {
    return new Response("Leere Antwort vom AI Stylist.", { status: 502 });
  }

  const encoder = new TextEncoder();
  const readable = new ReadableStream({
    async start(controller) {
      const reader = anthropicRes.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            const data = line.slice(6).trim();
            if (data === "[DONE]") continue;
            try {
              const parsed = JSON.parse(data);
              if (parsed.type === "content_block_delta" && parsed.delta?.type === "text_delta") {
                controller.enqueue(encoder.encode(parsed.delta.text));
              }
            } catch { /* ignore malformed SSE */ }
          }
        }
      } catch (err) {
        console.error("[chat] stream read error:", err);
      } finally {
        controller.close();
      }
    },
  });

  return new Response(readable, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
