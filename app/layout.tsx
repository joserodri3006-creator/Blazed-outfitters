import type { Metadata } from "next";
import { Cormorant, Jost } from "next/font/google";
import Link from "next/link";
import CookieBanner from "@/app/components/CookieBanner";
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

function Footer() {
  return (
    <footer className="bg-ink text-paper mt-auto">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="flex flex-col md:flex-row justify-between gap-8">
          {/* Brand */}
          <div>
            <p className="font-heading text-xl tracking-widest uppercase mb-2">Blazed Outfitters</p>
            <p className="font-body text-xs text-tan leading-relaxed max-w-[220px]">
              Premium streetwear — curated with intention.
            </p>
          </div>

          {/* Links */}
          <div className="flex flex-col sm:flex-row gap-8">
            <div>
              <p className="font-body text-[9px] tracking-[0.3em] uppercase text-tan mb-3">Shop</p>
              <ul className="space-y-2">
                {[
                  { label: "Shop", href: "/shop" },
                  { label: "Kundenservice", href: "/kundenservice" },
                ].map(({ label, href }) => (
                  <li key={href}>
                    <Link href={href} className="font-body text-xs text-paper/70 hover:text-paper transition-colors">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-body text-[9px] tracking-[0.3em] uppercase text-tan mb-3">Rechtliches</p>
              <ul className="space-y-2">
                {[
                  { label: "Impressum", href: "/impressum" },
                  { label: "Datenschutz", href: "/datenschutz" },
                  { label: "AGB", href: "/agb" },
                  { label: "Cookies", href: "/cookies" },
                ].map(({ label, href }) => (
                  <li key={href}>
                    <Link href={href} className="font-body text-xs text-paper/70 hover:text-paper transition-colors">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="border-t border-paper/10 mt-10 pt-6 flex flex-col sm:flex-row justify-between gap-2">
          <p className="font-body text-[10px] text-tan">
            © {new Date().getFullYear()} R&amp;C Lifestyle UG (haftungsbeschränkt)
          </p>
          <p className="font-body text-[10px] text-tan">
            Made in Frankfurt
          </p>
        </div>
      </div>
    </footer>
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
        <Footer />
        <CookieBanner />
      </body>
    </html>
  );
}
