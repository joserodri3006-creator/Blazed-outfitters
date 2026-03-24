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

        {/* Right side */}
        <div className="flex items-center gap-5">
          {/* Google Translate widget */}
          <div id="google_translate_element" className="hidden sm:block" />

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
