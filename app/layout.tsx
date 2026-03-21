import type { Metadata } from "next";
import { Cormorant, Jost } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const cormorant = Cormorant({
  variable: "--font-cormorant",
  subsets: ["latin"],
  display: "swap",
});

const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Blazed Outfitters",
  description: "Premium streetwear — curated with intention.",
};

function Nav() {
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

        {/* Cart */}
        <Link
          href="/cart"
          aria-label="Shopping cart"
          className="text-ink hover:text-ink3 transition-colors"
        >
          <CartIcon />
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${jost.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-paper text-ink antialiased">
        <Nav />
        {children}
      </body>
    </html>
  );
}
