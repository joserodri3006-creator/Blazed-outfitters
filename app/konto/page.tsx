"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import type { WooOrder } from "@/app/api/orders/route";

const STATUS_MAP: Record<string, { label: string; cls: string }> = {
  pending:    { label: "Ausstehend",      cls: "bg-paper3 text-ink3" },
  processing: { label: "In Bearbeitung",  cls: "bg-amber-100 text-amber-800" },
  "on-hold":  { label: "Zurückgestellt",  cls: "bg-paper3 text-ink3" },
  completed:  { label: "Geliefert",       cls: "bg-green-100 text-green-800" },
  cancelled:  { label: "Storniert",       cls: "bg-red-100 text-red-700" },
  refunded:   { label: "Erstattet",       cls: "bg-paper3 text-ink3" },
  failed:     { label: "Fehlgeschlagen",  cls: "bg-red-100 text-red-700" },
};

export function StatusBadge({ status }: { status: string }) {
  const s = STATUS_MAP[status] ?? { label: status, cls: "bg-paper3 text-ink3" };
  return (
    <span className={`font-body text-[10px] tracking-widest uppercase px-2.5 py-1 rounded-sm ${s.cls}`}>
      {s.label}
    </span>
  );
}

export default function KontoPage() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [orders, setOrders]         = useState<WooOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;
    fetch("/api/orders")
      .then((r) => r.ok ? r.json() : { orders: [] })
      .then((d: { orders: WooOrder[] }) => setOrders(d.orders.slice(0, 3)))
      .finally(() => setOrdersLoading(false));
  }, [user]);

  async function handleLogout() {
    await logout();
    router.push("/");
  }

  if (loading || !user) return null;

  return (
    <main className="flex-1 bg-paper2">
      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="mb-10">
          <p className="font-body text-[10px] tracking-[0.3em] uppercase text-tan mb-2">Mein Konto</p>
          <h1 className="font-heading text-[clamp(2rem,5vw,3rem)] text-ink">Hey, {user.name.split(" ")[0]}.</h1>
        </div>

        <div className="grid md:grid-cols-3 gap-4 mb-10">
          {[
            { label: "Bestellungen",      href: "/konto/bestellungen", icon: "📦" },
            { label: "Profil bearbeiten", href: "/konto/profil",        icon: "✏️" },
            { label: "Shop",              href: "/shop",                icon: "🛍️" },
          ].map(({ label, href, icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 bg-paper p-5 hover:border-ink border border-paper3 transition-colors group"
            >
              <span className="text-xl">{icon}</span>
              <span className="font-body text-xs tracking-widest uppercase text-ink3 group-hover:text-ink transition-colors">
                {label}
              </span>
            </Link>
          ))}
        </div>

        {/* Account info */}
        <div className="bg-paper p-6 mb-6 border border-paper3">
          <h2 className="font-heading text-xl text-ink mb-4">Kontodaten</h2>
          <div className="space-y-2">
            <div className="flex gap-4">
              <span className="font-body text-[10px] tracking-widest uppercase text-ink3 w-24">Name</span>
              <span className="font-body text-sm text-ink">{user.name}</span>
            </div>
            <div className="flex gap-4">
              <span className="font-body text-[10px] tracking-widest uppercase text-ink3 w-24">E-Mail</span>
              <span className="font-body text-sm text-ink">{user.email}</span>
            </div>
          </div>
        </div>

        {/* Recent orders */}
        <div className="bg-paper p-6 border border-paper3 mb-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-heading text-xl text-ink">Letzte Bestellungen</h2>
            <Link href="/konto/bestellungen" className="font-body text-[10px] tracking-widest uppercase text-ink3 hover:text-ink transition-colors underline underline-offset-2">
              Alle ansehen
            </Link>
          </div>

          {ordersLoading && (
            <div className="space-y-3">
              {[1, 2].map((i) => <div key={i} className="h-14 bg-paper2 animate-pulse" />)}
            </div>
          )}

          {!ordersLoading && orders.length === 0 && (
            <p className="font-body text-sm text-ink3">Noch keine Bestellungen vorhanden.</p>
          )}

          {!ordersLoading && orders.map((order) => (
            <div key={order.id} className="flex items-center justify-between py-3 border-b border-paper3 last:border-0">
              <div>
                <p className="font-body text-xs text-ink">Bestellung #{order.id}</p>
                <p className="font-body text-[10px] text-ink3 mt-0.5">
                  {new Date(order.date_created).toLocaleDateString("de-DE")}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status={order.status} />
                <span className="font-heading text-sm text-ink">€{order.total}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="font-body text-[10px] tracking-widest uppercase text-ink3 hover:text-ink transition-colors underline underline-offset-2"
        >
          Ausloggen
        </button>
      </div>
    </main>
  );
}
