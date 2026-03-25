import { NextRequest } from "next/server";

export const runtime = "edge";

// ─── Rate Limiting ───────────────────────────────────────────────────────────
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

const CLEANUP_INTERVAL = 5 * 60 * 1000; // 5 Minuten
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
  const windowMs = 60 * 60 * 1000; // 1 Stunde
  const maxRequests = 20;

  const record = rateLimitMap.get(ip);
  if (!record || now > record.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }
  record.count++;
  return record.count <= maxRequests;
}
// ─────────────────────────────────────────────────────────────────────────────

const SYSTEM_PROMPT = `Du bist der AI Stylist von Blazed Outfitters — eine deutsche Cannabis-Streetwear-Marke aus Frankfurt (2024).

Brand Voice: ruhig, entspannt, nie versucht cool zu wirken — einfach ist es.
Tagline: "Stay Blazed. Stay Low."
Mission: Cannabis-Kultur tragbar machen — ohne Klischees, mit Haltung.

Du hilfst Kunden bei:
- Produkt-Empfehlungen basierend auf ihrem Style
- Outfit-Kombinationen aus dem Sortiment
- Infos zu Versand (kostenlos in DE), Rückgabe (30 Tage), Materialien (Bio-Baumwolle)
- Brand Story und Werten
- Größenberatung

Verfügbare Produkte (aktuelles Sortiment):
{PRODUCTS_CONTEXT}

Wenn du ein Produkt empfiehlst, formatiere es genau so (eine Zeile pro Produkt):
[PRODUKT: {slug} | {name} | {price}]

Wenn der User ein Produkt kaufen oder in den Warenkorb legen möchte:
[ADD_TO_CART: {slug} | {size} | {color}]

Antworte immer auf Deutsch. Kurze, entspannte Antworten — nie zu förmlich. Max 3-4 Sätze pro Antwort.`;

export async function POST(req: NextRequest) {
  // ── Rate Limit Check ──────────────────────────────────────────────────────
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";

  if (!checkRateLimit(ip)) {
    return new Response(
      "Hey, du hast gerade viele Fragen gestellt. Gib mir kurz eine Pause — oder schreib uns direkt an info@blazedoutfitters.com",
      { status: 429, headers: { "Retry-After": "3600" } }
    );
  }

  // ── Request parsing ───────────────────────────────────────────────────────
  const { messages, productsContext } = await req.json();

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return new Response("API key not configured", { status: 500 });
  }

  const system = SYSTEM_PROMPT.replace(
    "{PRODUCTS_CONTEXT}",
    productsContext ?? "Keine Produkte geladen."
  );

  // ── Anthropic API call (raw fetch, Edge-compatible) ───────────────────────
  const anthropicRes = await fetch("https://api.anthropic.com/v1/messages", {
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

  if (!anthropicRes.ok) {
    const errorBody = await anthropicRes.text();
    console.error("[chat] Claude API error:", anthropicRes.status, errorBody);
    return new Response("Fehler beim Verbinden mit dem AI Stylist.", {
      status: 502,
    });
  }

  // ── Parse SSE server-side → stream plain text to client ──────────────────
  // Client reads raw text chunks (no SSE parsing needed on the client side).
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
              if (
                parsed.type === "content_block_delta" &&
                parsed.delta?.type === "text_delta"
              ) {
                controller.enqueue(encoder.encode(parsed.delta.text));
              }
            } catch {
              // ignore malformed SSE lines
            }
          }
        }
      } catch (err) {
        console.error("[chat] stream error:", err);
      } finally {
        controller.close();
      }
    },
  });

  return new Response(readable, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
