"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { StatusBadge } from "@/app/konto/page";
import type { WooOrder } from "@/app/api/orders/route";

export default function BestellungenPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [orders, setOrders]         = useState<WooOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [expanded, setExpanded]     = useState<number | null>(null);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;
    fetch("/api/orders")
      .then((r) => r.ok ? r.json() : { orders: [] })
      .then((d: { orders: WooOrder[] }) => setOrders(d.orders))
      .finally(() => setOrdersLoading(false));
  }, [user]);

  if (loading || !user) return null;

  return (
    <main className="flex-1 bg-paper2">
      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="flex items-center gap-4 mb-10">
          <Link href="/konto" className="font-body text-[10px] tracking-widest uppercase text-ink3 hover:text-ink transition-colors">
            ← Mein Konto
          </Link>
        </div>

        <p className="font-body text-[10px] tracking-[0.3em] uppercase text-tan mb-2">Mein Konto</p>
        <h1 className="font-heading text-[clamp(2rem,5vw,3rem)] text-ink mb-10">Bestellungen</h1>

        {ordersLoading && (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => <div key={i} className="h-20 bg-paper animate-pulse" />)}
          </div>
        )}

        {!ordersLoading && orders.length === 0 && (
          <div className="text-center py-20">
            <p className="font-heading text-3xl text-ink3 mb-4">Noch keine Bestellungen</p>
            <Link href="/shop" className="inline-flex items-center justify-center h-12 px-10 bg-ink text-paper font-body text-xs tracking-widest uppercase hover:bg-sage transition-colors">
              Jetzt shoppen
            </Link>
          </div>
        )}

        {!ordersLoading && orders.length > 0 && (
          <div className="space-y-3">
            {orders.map((order) => (
              <div key={order.id} className="bg-paper border border-paper3">
                {/* Order header */}
                <button
                  onClick={() => setExpanded(expanded === order.id ? null : order.id)}
                  className="w-full flex items-center justify-between px-6 py-4 hover:bg-paper2 transition-colors text-left"
                >
                  <div className="flex items-center gap-6">
                    <div>
                      <p className="font-body text-xs text-ink">Bestellung #{order.id}</p>
                      <p className="font-body text-[10px] text-ink3 mt-0.5">
                        {new Date(order.date_created).toLocaleDateString("de-DE", { day: "2-digit", month: "long", year: "numeric" })}
                      </p>
                    </div>
                    <StatusBadge status={order.status} />
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-heading text-lg text-ink">€{order.total}</span>
                    <span className="font-body text-ink3 text-lg leading-none">{expanded === order.id ? "−" : "+"}</span>
                  </div>
                </button>

                {/* Order detail */}
                {expanded === order.id && (
                  <div className="border-t border-paper3 px-6 py-5">
                    {/* Line items */}
                    <div className="space-y-3 mb-5">
                      {order.line_items.map((item) => (
                        <div key={item.id} className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            {item.image?.src && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={item.image.src} alt={item.name} className="w-10 h-10 object-cover bg-paper2" />
                            )}
                            <div>
                              <p className="font-body text-xs text-ink">{item.name}</p>
                              <p className="font-body text-[10px] text-ink3">× {item.quantity}</p>
                            </div>
                          </div>
                          <span className="font-body text-xs text-ink">€{item.total}</span>
                        </div>
                      ))}
                    </div>

                    {/* Shipping address */}
                    <div className="border-t border-paper3 pt-4 grid sm:grid-cols-2 gap-4">
                      <div>
                        <p className="font-body text-[10px] tracking-widest uppercase text-ink3 mb-1">Lieferadresse</p>
                        <p className="font-body text-xs text-ink leading-relaxed">
                          {order.shipping.address_1}<br />
                          {order.shipping.postcode} {order.shipping.city}<br />
                          {order.shipping.country}
                        </p>
                      </div>
                      <div>
                        <p className="font-body text-[10px] tracking-widest uppercase text-ink3 mb-1">Zahlungsart</p>
                        <p className="font-body text-xs text-ink">{order.payment_method_title}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
