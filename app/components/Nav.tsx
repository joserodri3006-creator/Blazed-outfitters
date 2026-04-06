'use client';

import Link from "next/link";
import { useState, useEffect } from "react";
import type { User } from "@supabase/supabase-js";
import { useCart } from "@/context/CartContext";
import { createClient } from "@/lib/supabase";

const NAV_LINKS = [
  { label: "Shop",         href: "/shop" },
  { label: "Kollektionen", href: "/kollektionen" },
  { label: "Lookbook",     href: "/lookbook" },
  { label: "Story",        href: "/story" },
];

export default function Nav() {
  const { count } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [user,     setUser]     = useState<User | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  return (
    <>
      <header className="sticky top-0 z-50 bg-paper/95 backdrop-blur-sm border-b border-paper3">
        <nav className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">

          {/* Hamburger — mobile/tablet only */}
          <button
            onClick={() => setMenuOpen(true)}
            className="md:hidden flex flex-col justify-center gap-1.5 w-8 h-8"
            aria-label="Menü öffnen"
          >
            <span className="block w-5 h-px bg-ink" />
            <span className="block w-5 h-px bg-ink" />
            <span className="block w-5 h-px bg-ink" />
          </button>

          {/* Logo */}
          <Link
            href="/"
            className="text-ink font-heading text-xl tracking-widest uppercase absolute left-1/2 -translate-x-1/2 md:static md:translate-x-0"
          >
            Blazed Outfitters
          </Link>

          {/* Desktop center links */}
          <ul className="hidden md:flex items-center gap-10">
            {NAV_LINKS.map(({ label, href }) => (
              <li key={label}>
                <Link
                  href={href}
                  className="text-ink3 font-body text-xs tracking-widest uppercase hover:text-ink transition-colors"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>

          {/* Right side */}
          <div className="flex items-center gap-5">
            <div id="google_translate_element" className="hidden sm:block" />

            {/* Account icon — desktop */}
            <Link
              href={user ? "/konto" : "/auth/login"}
              aria-label={user ? "Mein Konto" : "Einloggen"}
              title={user ? "Mein Konto" : "Einloggen"}
              className="relative text-ink hover:text-ink3 transition-colors hidden sm:block"
            >
              <AccountIcon />
              {user && (
                <span className="absolute -top-1.5 -right-1.5 w-2 h-2 rounded-full bg-sage" />
              )}
            </Link>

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

      {/* ── Mobile menu overlay ──────────────────────────────────────────── */}
      {menuOpen && (
        <>
          <div
            className="fixed inset-0 z-50 bg-black/40 md:hidden"
            onClick={() => setMenuOpen(false)}
          />
          <div className="fixed top-0 left-0 bottom-0 z-50 w-72 bg-paper flex flex-col shadow-2xl md:hidden">
            <div className="flex items-center justify-between px-6 h-16 border-b border-paper3 shrink-0">
              <Link
                href="/"
                onClick={() => setMenuOpen(false)}
                className="font-heading text-lg tracking-widest uppercase text-ink"
              >
                Blazed Outfitters
              </Link>
              <button
                onClick={() => setMenuOpen(false)}
                className="text-2xl leading-none text-ink3 hover:text-ink transition-colors w-8 h-8 flex items-center justify-center"
                aria-label="Menü schließen"
              >
                ×
              </button>
            </div>

            <ul className="flex-1 flex flex-col px-6 py-8 gap-1">
              {NAV_LINKS.map(({ label, href }) => (
                <li key={label}>
                  <Link
                    href={href}
                    onClick={() => setMenuOpen(false)}
                    className="block font-body text-xs tracking-[0.3em] uppercase text-ink3 hover:text-ink py-3 border-b border-paper3 transition-colors"
                  >
                    {label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/cart"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-between font-body text-xs tracking-[0.3em] uppercase text-ink3 hover:text-ink py-3 border-b border-paper3 transition-colors"
                >
                  Warenkorb
                  {count > 0 && (
                    <span className="w-5 h-5 rounded-full bg-sage text-paper font-body text-[9px] flex items-center justify-center">
                      {count}
                    </span>
                  )}
                </Link>
              </li>
              <li>
                <Link
                  href={user ? "/konto" : "/auth/login"}
                  onClick={() => setMenuOpen(false)}
                  className="block font-body text-xs tracking-[0.3em] uppercase text-ink3 hover:text-ink py-3 border-b border-paper3 transition-colors"
                >
                  {user ? "Mein Konto" : "Einloggen"}
                </Link>
              </li>
            </ul>

            <div className="px-6 py-6 border-t border-paper3">
              <p className="font-body text-[10px] text-ink3 tracking-wide">
                Stay Blazed. Stay Low.
              </p>
            </div>
          </div>
        </>
      )}
    </>
  );
}

function CartIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </svg>
  );
}

function AccountIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
    </svg>
  );
}
