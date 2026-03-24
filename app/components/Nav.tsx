'use client';

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/context/CartContext";

const LANGUAGES = [
  { code: "de", label: "DE", flag: "🇩🇪", name: "Deutsch" },
  { code: "en", label: "EN", flag: "🇬🇧", name: "English" },
  { code: "nl", label: "NL", flag: "🇳🇱", name: "Nederlands" },
  { code: "fr", label: "FR", flag: "🇫🇷", name: "Français" },
  { code: "es", label: "ES", flag: "🇪🇸", name: "Español" },
];

function LanguageSwitcher() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("de");
  const ref = useRef<HTMLDivElement>(null);

  /* Detect active language from googtrans cookie on mount */
  useEffect(() => {
    const match = document.cookie.match(/googtrans=\/[a-z-]+\/([a-z-]+)/);
    if (match?.[1] && match[1] !== "de") setActive(match[1]);
  }, []);

  /* Close on outside click */
  useEffect(() => {
    function onPointerDown(e: PointerEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  function switchLanguage(code: string) {
    setActive(code);
    setOpen(false);

    if (code === "de") {
      /* Clear googtrans cookies on both domain variants, then reload */
      const host = window.location.hostname;
      document.cookie = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=.${host}`;
      window.location.reload();
      return;
    }

    /* Retry until Google Translate has injected its select */
    const trySwitch = () => {
      const select = document.querySelector<HTMLSelectElement>(".goog-te-combo");
      if (select) {
        select.value = code;
        select.dispatchEvent(new Event("change"));
      } else {
        setTimeout(trySwitch, 500);
      }
    };
    trySwitch();
  }

  const current = LANGUAGES.find((l) => l.code === active) ?? LANGUAGES[0];


  return (
    <div ref={ref} className="relative hidden sm:block">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Sprache wechseln"
        aria-expanded={open}
        className="flex items-center gap-1.5 text-ink3 hover:text-ink transition-colors"
      >
        <svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
        <span className="font-body text-[10px] tracking-widest uppercase">
          {current.label}
        </span>
        <svg
          width="8"
          height="8"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {open && (
        <div className="absolute top-full right-0 mt-2 w-36 bg-paper border border-paper3 shadow-md z-[100]">
          {LANGUAGES.map((lang) => (
            <button
              key={lang.code}
              onClick={() => switchLanguage(lang.code)}
              className={[
                "flex items-center gap-2.5 w-full px-4 py-2.5 text-left",
                "font-body text-[10px] tracking-widest uppercase transition-colors",
                active === lang.code
                  ? "text-ink bg-paper2"
                  : "text-ink3 hover:text-ink hover:bg-paper2",
              ].join(" ")}
            >
              <span className="text-sm leading-none">{lang.flag}</span>
              <span>{lang.label}</span>
              <span className="ml-auto font-body text-[9px] text-tan normal-case tracking-normal">
                {lang.name}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Nav() {
  const { count } = useCart();

  return (
    <header className="sticky top-0 z-50 bg-paper/95 backdrop-blur-sm border-b border-paper3">
      <nav className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link
          href="/"
          className="text-ink font-heading text-xl tracking-widest uppercase"
        >
          Blazed Outfitters
        </Link>

        {/* Center links */}
        <ul className="hidden md:flex items-center gap-10">
          {["Shop", "Kollektionen", "Lookbook", "Story"].map((label) => (
            <li key={label}>
              <Link
                href={`/${label.toLowerCase().replace("ö", "o")}`}
                className="text-ink3 font-body text-xs tracking-widest uppercase hover:text-ink transition-colors"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Right side */}
        <div className="flex items-center gap-5">
          <LanguageSwitcher />

          {/* Cart icon with count badge */}
          <Link
            href="/cart"
            aria-label={`Warenkorb${count > 0 ? `, ${count} Artikel` : ""}`}
            className="relative text-ink hover:text-ink3 transition-colors"
          >
            <CartIcon />
            {count > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex items-center justify-center w-4 h-4 rounded-full bg-sage text-paper font-body text-[9px] leading-none">
                {count > 99 ? "99" : count}
              </span>
            )}
          </Link>
        </div>
      </nav>

      {/* Hidden Google Translate mount — kept in DOM for the combo select */}
      <div id="google_translate_element" aria-hidden="true" />
    </header>
  );
}

function CartIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </svg>
  );
}
