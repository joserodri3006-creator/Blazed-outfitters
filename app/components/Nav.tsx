'use client';

import Link from "next/link";
import { useCart } from "@/context/CartContext";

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

        {/* Language / Google Translate */}
        <button
          onClick={() => {
            const select = document.querySelector<HTMLSelectElement>(".goog-te-combo");
            if (select) {
              select.focus();
              select.click();
            }
          }}
          aria-label="Sprache wechseln"
          className="hidden sm:flex items-center gap-1.5 text-ink3 hover:text-ink transition-colors"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
          </svg>
          <span className="font-body text-[10px] tracking-widest uppercase">DE</span>
        </button>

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
      </nav>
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
