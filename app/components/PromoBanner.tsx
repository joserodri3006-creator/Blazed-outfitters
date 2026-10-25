'use client';

import { useState, useEffect } from "react";
import Link from "next/link";
import shopConfig from "@/shop.config";

const promo = shopConfig.promo!;

export default function PromoBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!sessionStorage.getItem(promo.storageKey)) {
      setVisible(true);
    }
  }, []);

  function dismiss() {
    sessionStorage.setItem(promo.storageKey, "1");
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div
      className="relative w-full flex items-center justify-center px-10"
      style={{ backgroundColor: promo.bgColor, minHeight: "40px" }}
      role="banner"
    >
      <Link href="/kollektionen/just-blazed" className="block transition-opacity hover:opacity-80">
        {/* Desktop */}
        <p
          className="hidden sm:block text-[11px] font-bold tracking-[0.18em] uppercase leading-none"
          style={{ color: promo.textColor, fontFamily: "var(--font-col-heading)" }}
        >
        {promo.code ? (
          <>
            {promo.labelDesktop.replace(promo.code, "").trim().replace(/·.*/, "").trim()}{" "}
            <span
              className="inline-block px-2 py-0.5 mx-1"
              style={{ backgroundColor: promo.textColor, color: promo.bgColor, fontFamily: "var(--font-col-body)", letterSpacing: "0.2em" }}
            >
              {promo.code}
            </span>
            · Gültig bis {promo.validUntil}
          </>
          ) : promo.labelDesktop}
        </p>

        {/* Mobile */}
        <p
          className="sm:hidden text-[10px] font-bold tracking-[0.1em] uppercase leading-none"
          style={{ color: promo.textColor, fontFamily: "var(--font-col-heading)" }}
        >
        {promo.code ? (
          <>
            🌿 420 SPECIAL — Code{" "}
            <span
              className="inline-block px-1.5 py-0.5 mx-0.5"
              style={{ backgroundColor: promo.textColor, color: promo.bgColor, fontFamily: "var(--font-col-body)", letterSpacing: "0.15em" }}
            >
              {promo.code}
            </span>
            · -{promo.discountPercent}%
          </>
          ) : promo.labelMobile}
        </p>
      </Link>

      <button
        onClick={dismiss}
        aria-label="Banner schließen"
        className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center text-xl leading-none transition-colors"
        style={{ color: `${promo.textColor}80` }}
      >
        ×
      </button>
    </div>
  );
}
