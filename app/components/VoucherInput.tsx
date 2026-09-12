"use client";

import { useState } from "react";

export interface VoucherInputProps {
  orderValue: number;
  customerEmail?: string;
  onVoucherApplied: (discount: number, voucherId: string, code: string) => void;
  onVoucherRemoved: () => void;
}

interface RedeemSuccess {
  discount: number;
  voucher_id: string;
  code: string;
}

type Status = "idle" | "loading" | "success" | "error";

export default function VoucherInput({
  orderValue,
  customerEmail,
  onVoucherApplied,
  onVoucherRemoved,
}: VoucherInputProps) {
  const [code, setCode]               = useState("");
  const [status, setStatus]           = useState<Status>("idle");
  const [errorMsg, setErrorMsg]       = useState<string | null>(null);
  const [applied, setApplied]         = useState<RedeemSuccess | null>(null);

  /** Format discount: 5 → '-5,00 EUR' */
  function fmtDiscount(n: number): string {
    return `-${n.toLocaleString("de-DE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })} EUR`;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) return;

    setStatus("loading");
    setErrorMsg(null);

    try {
      const res = await fetch("/api/voucher/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: trimmed,
          order_value: orderValue,
          venture: "blazed_outfitters",
          ...(customerEmail ? { customer_email: customerEmail } : {}),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setStatus("error");
        setErrorMsg(
          data?.error ?? "Gutschein konnte nicht eingelöst werden."
        );
        return;
      }

      const result: RedeemSuccess = {
        discount:   data.discount,
        voucher_id: data.voucher_id,
        code:       trimmed,
      };

      setApplied(result);
      setStatus("success");
      onVoucherApplied(result.discount, result.voucher_id, result.code);
    } catch {
      setStatus("error");
      setErrorMsg("Netzwerkfehler. Bitte versuche es erneut.");
    }
  }

  function handleRemove() {
    setApplied(null);
    setCode("");
    setStatus("idle");
    setErrorMsg(null);
    onVoucherRemoved();
  }

  /* ── Applied state ─────────────────────────────────────────────── */
  if (status === "success" && applied) {
    return (
      <div className="flex items-center justify-between gap-3 bg-[#EEF4EE] border border-[rgba(61,90,62,0.35)] px-4 py-3">
        <div className="flex items-center gap-2.5 min-w-0">
          {/* checkmark */}
          <svg
            className="shrink-0 w-4 h-4 text-forest"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="2.5 8.5 6.5 12.5 13.5 4.5" />
          </svg>
          <div className="min-w-0">
            <p className="font-body text-sm font-medium text-forest leading-tight truncate">
              {fmtDiscount(applied.discount)} Rabatt wird abgezogen
            </p>
            <p className="font-body text-[11px] text-ink4 tracking-wider uppercase mt-0.5 truncate">
              Code: {applied.code}
            </p>
          </div>
        </div>

        {/* Remove button */}
        <button
          type="button"
          onClick={handleRemove}
          aria-label="Gutschein entfernen"
          className="shrink-0 w-7 h-7 flex items-center justify-center text-ink4 hover:text-terra transition-colors"
        >
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className="w-3.5 h-3.5"
          >
            <line x1="2" y1="2" x2="14" y2="14" />
            <line x1="14" y1="2" x2="2" y2="14" />
          </svg>
        </button>
      </div>
    );
  }

  /* ── Input form ─────────────────────────────────────────────────── */
  return (
    <div className="space-y-2">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={code}
          onChange={(e) => {
            setCode(e.target.value);
            if (status === "error") {
              setStatus("idle");
              setErrorMsg(null);
            }
          }}
          placeholder="Gutscheincode eingeben"
          autoComplete="off"
          spellCheck={false}
          disabled={status === "loading"}
          className={[
            "flex-1 h-10 px-3 bg-paper border font-body text-sm text-ink",
            "placeholder-ink4 focus:outline-none transition-colors",
            "disabled:opacity-50 disabled:cursor-not-allowed",
            status === "error"
              ? "border-terra focus:border-terra"
              : "border-paper3 focus:border-ink",
          ].join(" ")}
        />
        <button
          type="submit"
          disabled={status === "loading" || !code.trim()}
          className={[
            "h-10 px-5 font-body text-[11px] tracking-widest uppercase",
            "transition-colors whitespace-nowrap",
            "disabled:opacity-40 disabled:cursor-not-allowed",
            "bg-ink text-paper hover:bg-terra",
          ].join(" ")}
        >
          {status === "loading" ? (
            <span className="inline-flex items-center gap-1.5">
              <LoadingDots />
            </span>
          ) : (
            "Einlösen"
          )}
        </button>
      </form>

      {/* Error message */}
      {status === "error" && errorMsg && (
        <p
          role="alert"
          className="flex items-center gap-1.5 font-body text-xs text-terra leading-snug"
        >
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className="shrink-0 w-3.5 h-3.5"
          >
            <circle cx="8" cy="8" r="6.5" />
            <line x1="8" y1="5" x2="8" y2="8.5" />
            <line x1="8" y1="11" x2="8" y2="11.2" strokeWidth="2.4" />
          </svg>
          {errorMsg}
        </p>
      )}
    </div>
  );
}

/** Three animated dots shown during loading */
function LoadingDots() {
  return (
    <>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="inline-block w-1 h-1 rounded-full bg-paper opacity-70"
          style={{ animation: `typingDot 1.2s ease-in-out ${i * 0.2}s infinite` }}
        />
      ))}
    </>
  );
}
