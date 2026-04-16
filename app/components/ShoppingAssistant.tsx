"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect, useRef, useCallback } from "react";
import { useCart } from "@/context/CartContext";
import type { WooProduct } from "@/lib/woocommerce";

/* ── types ───────────────────────────────────────────────────────────── */

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface ProductCard {
  slug: string;
  name: string;
  price: string;
}

interface AddToCartAction {
  slug: string;
  size: string;
  color: string;
}

/* ── helpers ─────────────────────────────────────────────────────────── */

/** Parse [PRODUKT: slug | name | price] and [ADD_TO_CART: slug | size | color] tags */
function parseAssistantMessage(text: string): {
  cleanText: string;
  products: ProductCard[];
  addToCartActions: AddToCartAction[];
} {
  const products: ProductCard[] = [];
  const addToCartActions: AddToCartAction[] = [];

  // Extract [PRODUKT: ...] tags
  const productRegex = /\[PRODUKT:\s*([^|\]]+)\s*\|\s*([^|\]]+)\s*\|\s*([^\]]+)\]/g;
  let cleanText = text.replace(productRegex, (_, slug, name, price) => {
    products.push({ slug: slug.trim(), name: name.trim(), price: price.trim() });
    return "";
  });

  // Extract [ADD_TO_CART: ...] tags
  const cartRegex = /\[ADD_TO_CART:\s*([^|\]]+)\s*\|\s*([^|\]]+)\s*\|\s*([^\]]+)\]/g;
  cleanText = cleanText.replace(cartRegex, (_, slug, size, color) => {
    addToCartActions.push({ slug: slug.trim(), size: size.trim(), color: color.trim() });
    return "";
  });

  return { cleanText: cleanText.trim(), products, addToCartActions };
}

function buildProductsContext(products: WooProduct[]): string {
  return products
    .slice(0, 50)
    .map((p) => {
      const colors = p.attributes?.find(
        (a) => /^(farbe|pa_farbe|color)$/i.test(a.name)
      )?.options ?? [];
      const sizes = p.attributes?.find(
        (a) => /^(size|größe|grosse)$/i.test(a.name)
      )?.options ?? [];
      const parts = [`- ${p.name}, ${p.price}€, Slug: ${p.slug}`];
      if (colors.length) parts.push(`Farben: ${colors.join(", ")}`);
      if (sizes.length)  parts.push(`Größen: ${sizes.join(", ")}`);
      return parts.join(" | ");
    })
    .join("\n");
}

/* ── typing indicator ────────────────────────────────────────────────── */

function TypingDots() {
  return (
    <div className="flex items-center gap-1 px-4 py-3">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-1.5 h-1.5 rounded-full bg-ink3"
          style={{ animation: `typingDot 1.2s ${i * 0.2}s ease-in-out infinite` }}
        />
      ))}
    </div>
  );
}

/* ── product card (inline in chat) ──────────────────────────────────── */

function InlineProductCard({
  card,
  products,
}: {
  card: ProductCard;
  products: WooProduct[];
}) {
  const product = products.find((p) => p.slug === card.slug);
  const image = product?.images[0]?.src;

  return (
    <Link
      href={`/shop/${card.slug}`}
      className="flex items-center gap-3 mt-2 p-2.5 bg-paper border border-paper3 hover:border-ink3 transition-colors group"
    >
      {image ? (
        <div className="relative w-12 h-12 shrink-0 overflow-hidden bg-paper3">
          <Image
            src={image}
            alt={card.name}
            fill
            sizes="48px"
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
      ) : (
        <div className="w-12 h-12 shrink-0 bg-paper3" />
      )}
      <div className="flex-1 min-w-0">
        <p className="font-heading text-sm text-ink leading-tight truncate">{card.name}</p>
        <p className="font-body text-xs text-sage mt-0.5">€{card.price}</p>
      </div>
      <span className="font-body text-[10px] tracking-widest uppercase text-ink3 group-hover:text-ink transition-colors shrink-0">
        Ansehen →
      </span>
    </Link>
  );
}

/* ── rendered message ────────────────────────────────────────────────── */

function AssistantMessage({
  content,
  products,
  onAddToCart,
}: {
  content: string;
  products: WooProduct[];
  onAddToCart: (action: AddToCartAction) => void;
}) {
  const { cleanText, products: cards, addToCartActions } = parseAssistantMessage(content);

  // Fire add-to-cart actions immediately when this message is rendered
  // (only once, tracked via ref inside parent)
  useEffect(() => {
    addToCartActions.forEach(onAddToCart);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-1">
      {cleanText && (
        <p className="font-body text-sm text-ink leading-relaxed whitespace-pre-wrap">
          {cleanText}
        </p>
      )}
      {cards.map((card) => (
        <InlineProductCard key={card.slug} card={card} products={products} />
      ))}
    </div>
  );
}

/* ── conversation starters ───────────────────────────────────────────── */

const STARTERS = [
  "Empfiehl mir einen Hoodie 🧥",
  "Was passt zusammen? 👕",
  "Infos zu Versand & Rückgabe 📦",
];

/* ── main component ──────────────────────────────────────────────────── */

export default function ShoppingAssistant() {
  const { addToCart } = useCart();

  const [open, setOpen]           = useState(false);
  const [consent, setConsent]     = useState(false);
  const [showConsent, setShowConsent] = useState(false);
  const [messages, setMessages]   = useState<ChatMessage[]>([]);
  const [input, setInput]         = useState("");
  const [typing, setTyping]       = useState(false);
  const [products, setProducts]   = useState<WooProduct[]>([]);
  const [cartToast, setCartToast] = useState<string | null>(null);

  const bottomRef    = useRef<HTMLDivElement>(null);
  const inputRef     = useRef<HTMLInputElement>(null);
  const handledCarts = useRef(new Set<string>());

  /* Check consent from localStorage on mount */
  useEffect(() => {
    if (localStorage.getItem("ai_stylist_consent") === "1") setConsent(true);
  }, []);

  function handleTriggerClick() {
    if (consent) { setOpen(true); return; }
    setShowConsent(true);
  }

  function acceptConsent() {
    localStorage.setItem("ai_stylist_consent", "1");
    setConsent(true);
    setShowConsent(false);
    setOpen(true);
  }

  /* Load products once on mount */
  useEffect(() => {
    fetch("/api/products?per_page=50")
      .then((r) => (r.ok ? r.json() : []))
      .then((data: WooProduct[]) => setProducts(data))
      .catch(() => {});
  }, []);

  /* Scroll to bottom on new messages */
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  /* Focus input when panel opens */
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 200);
  }, [open]);

  const handleAddToCart = useCallback(
    (action: AddToCartAction) => {
      const key = `${action.slug}::${action.size}::${action.color}`;
      if (handledCarts.current.has(key)) return;
      handledCarts.current.add(key);

      const product = products.find((p) => p.slug === action.slug);
      if (!product) return;

      addToCart({
        id: product.id,
        name: product.name,
        price: product.price ?? "0",
        image: product.images[0]?.src ?? "",
        size: action.size,
        color: action.color,
        quantity: 1,
        slug: action.slug,
      });

      setCartToast(`✓ ${product.name} in den Warenkorb gelegt!`);
      setTimeout(() => setCartToast(null), 3000);
    },
    [products, addToCart]
  );

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || typing) return;

    const userMsg: ChatMessage = { role: "user", content: trimmed };
    const next = [...messages, userMsg];
    setMessages(next);
    setInput("");
    setTyping(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: next.map((m) => ({ role: m.role, content: m.content })),
          productsContext: buildProductsContext(products),
        }),
      });

      if (!res.ok || !res.body) throw new Error("Chat API error");

      const reader  = res.body.getReader();
      const decoder = new TextDecoder();
      let assistantText = "";

      // Add placeholder assistant message for streaming
      setMessages((prev) => [...prev, { role: "assistant", content: "" }]);
      setTyping(false);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        assistantText += decoder.decode(value, { stream: true });
        setMessages((prev) => {
          const copy = [...prev];
          copy[copy.length - 1] = { role: "assistant", content: assistantText };
          return copy;
        });
      }
    } catch {
      setTyping(false);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Entschuldigung, da ist was schiefgelaufen. Versuch es nochmal." },
      ]);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  }

  return (
    <>
      {/* ── Keyframe styles ─────────────────────────────────────────── */}
      <style>{`
        @keyframes typingDot {
          0%, 60%, 100% { opacity: 0.3; transform: translateY(0); }
          30% { opacity: 1; transform: translateY(-3px); }
        }
        @keyframes slideInRight {
          from { transform: translateX(100%); opacity: 0; }
          to   { transform: translateX(0);   opacity: 1; }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* ── Cart toast ──────────────────────────────────────────────── */}
      {cartToast && (
        <div
          className="fixed bottom-24 right-6 z-[60] bg-sage text-paper font-body text-xs tracking-wide px-4 py-2.5 shadow-lg"
          style={{ animation: "fadeInUp 0.25s ease both" }}
        >
          {cartToast}
        </div>
      )}

      {/* ── DSGVO Consent modal ─────────────────────────────────────── */}
      {showConsent && (
        <>
          <div className="fixed inset-0 z-50 bg-black/50" onClick={() => setShowConsent(false)} />
          <div
            className="fixed z-50 bottom-20 right-6 w-[min(360px,calc(100vw-3rem))] bg-paper shadow-2xl"
            style={{ animation: "fadeInUp 0.25s ease both" }}
          >
            <div className="px-6 pt-6 pb-5 border-b border-paper3">
              <p className="font-body text-[10px] tracking-[0.3em] uppercase text-tan mb-2">Datenschutzhinweis</p>
              <h2 className="font-heading text-xl text-ink mb-3">AI Stylist</h2>
              <p className="font-body text-xs text-ink3 leading-relaxed">
                Der AI Stylist wird von <strong className="text-ink">Claude AI (Anthropic)</strong> betrieben.
                Deine Nachrichten werden zur Beantwortung an Anthropic übermittelt und nicht dauerhaft gespeichert.
              </p>
              <p className="font-body text-xs text-ink3 leading-relaxed mt-2">
                Es werden keine personenbezogenen Daten ohne deine Eingabe verarbeitet.
                Weitere Infos in unserer{" "}
                <a href="/datenschutz" className="underline hover:text-ink transition-colors">Datenschutzerklärung</a>.
              </p>
            </div>
            <div className="px-6 py-4 flex flex-col gap-2">
              <button
                onClick={acceptConsent}
                className="w-full h-11 bg-ink text-paper font-body text-xs tracking-widest uppercase hover:bg-sage transition-colors"
              >
                Akzeptieren &amp; fortfahren
              </button>
              <button
                onClick={() => setShowConsent(false)}
                className="w-full h-10 font-body text-xs tracking-widest uppercase text-ink3 hover:text-ink transition-colors"
              >
                Abbrechen
              </button>
            </div>
          </div>
        </>
      )}

      {/* ── Floating trigger button ──────────────────────────────────── */}
      {!open && (
        <button
          onClick={handleTriggerClick}
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 bg-ink text-paper pl-3 pr-4 h-12 shadow-lg hover:bg-sage transition-colors group"
          aria-label="AI Stylist öffnen"
          style={{ animation: "fadeInUp 0.4s ease 0.5s both" }}
        >
          {/* Chat icon */}
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
          <span className="font-body text-[11px] tracking-[0.2em] uppercase">AI Stylist</span>
        </button>
      )}

      {/* ── Panel backdrop ───────────────────────────────────────────── */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/20"
          onClick={() => setOpen(false)}
        />
      )}

      {/* ── Slide-in panel ───────────────────────────────────────────── */}
      {open && (
        <div
          className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-[400px] bg-paper flex flex-col shadow-2xl"
          style={{ animation: "slideInRight 0.3s ease both" }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-paper3 bg-paper2 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-ink flex items-center justify-center">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="text-paper">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
              </div>
              <div>
                <p className="font-heading text-base text-ink leading-none">Blazed AI Stylist</p>
                <p className="font-body text-[10px] text-sage tracking-widest uppercase mt-0.5">Online</p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="font-body text-xl leading-none text-ink3 hover:text-ink transition-colors w-8 h-8 flex items-center justify-center"
              aria-label="Schließen"
            >
              ×
            </button>
          </div>

          {/* Messages area */}
          <div className="flex-1 overflow-y-auto px-4 py-5 space-y-4">

            {/* Welcome message */}
            {messages.length === 0 && (
              <div style={{ animation: "fadeInUp 0.3s ease both" }}>
                <div className="bg-paper2 px-4 py-3 space-y-1">
                  <p className="font-body text-sm text-ink leading-relaxed">
                    Hey 👋 Ich bin dein persönlicher Stylist von Blazed Outfitters. Wie kann ich dir helfen?
                  </p>
                  <p className="font-body text-[10px] text-ink3 tracking-wide italic">Stay Blazed. Stay Low.</p>
                </div>

                {/* Conversation starters */}
                <div className="flex flex-col gap-2 mt-4">
                  {STARTERS.map((s) => (
                    <button
                      key={s}
                      onClick={() => sendMessage(s)}
                      className="text-left font-body text-xs text-ink border border-paper3 px-4 py-2.5 hover:bg-paper2 hover:border-ink3 transition-colors"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Chat history */}
            {messages.map((msg, i) => (
              <div
                key={i}
                className={msg.role === "user" ? "flex justify-end" : "flex justify-start"}
                style={{ animation: "fadeInUp 0.2s ease both" }}
              >
                {msg.role === "user" ? (
                  <div className="bg-ink text-paper px-4 py-2.5 max-w-[80%]">
                    <p className="font-body text-sm leading-relaxed">{msg.content}</p>
                  </div>
                ) : (
                  <div className="bg-paper2 px-4 py-3 max-w-[90%]">
                    <AssistantMessage
                      content={msg.content}
                      products={products}
                      onAddToCart={handleAddToCart}
                    />
                  </div>
                )}
              </div>
            ))}

            {/* Typing indicator */}
            {typing && (
              <div className="flex justify-start" style={{ animation: "fadeInUp 0.2s ease both" }}>
                <div className="bg-paper2">
                  <TypingDots />
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input area */}
          <div className="shrink-0 border-t border-paper3 bg-paper px-4 py-3">
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Stell mir eine Frage…"
                disabled={typing}
                className="flex-1 h-10 px-3 bg-paper2 border border-paper3 focus:border-ink focus:outline-none font-body text-sm text-ink placeholder:text-ink3 disabled:opacity-50 transition-colors"
              />
              <button
                onClick={() => sendMessage(input)}
                disabled={!input.trim() || typing}
                className="w-10 h-10 bg-ink text-paper flex items-center justify-center hover:bg-sage disabled:opacity-40 disabled:cursor-not-allowed transition-colors shrink-0"
                aria-label="Senden"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <line x1="22" y1="2" x2="11" y2="13" />
                  <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
              </button>
            </div>
            <p className="font-body text-[10px] leading-relaxed mt-2 text-center" style={{ color: "rgba(0,0,0,0.3)" }}>
              Dieser Chat wird von Claude AI (Anthropic, USA) betrieben. Deine Nachrichten werden zur Verarbeitung an Anthropic übermittelt und nach 7 Tagen gelöscht.{" "}
              <Link href="/datenschutz" className="underline hover:opacity-60 transition-opacity">Datenschutzerklärung</Link>
            </p>
            <p className="font-body text-[9px] text-ink3 tracking-wide mt-1 text-center">
              Powered by Claude AI · Blazed Outfitters
            </p>
          </div>
        </div>
      )}
    </>
  );
}
