import { NextRequest } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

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
  const { messages, productsContext } = await req.json();

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return new Response(JSON.stringify({ error: "API key not configured" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  const system = SYSTEM_PROMPT.replace("{PRODUCTS_CONTEXT}", productsContext ?? "Keine Produkte geladen.");

  const stream = client.messages.stream({
    model: "claude-sonnet-4-20250514",
    max_tokens: 500,
    system,
    messages,
  });

  const encoder = new TextEncoder();

  const readable = new ReadableStream({
    async start(controller) {
      try {
        for await (const event of stream) {
          if (
            event.type === "content_block_delta" &&
            event.delta.type === "text_delta"
          ) {
            controller.enqueue(encoder.encode(event.delta.text));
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
