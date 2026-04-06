import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase-server";
import LogoutButton from "./LogoutButton";

type Customer = {
  id: string;
  first_name: string | null;
  last_name: string | null;
  email: string | null;
  phone: string | null;
  city: string | null;
};

type Order = {
  id: string;
  title: string | null;
  value: number | null;
  status: string | null;
  created_at: string;
  invoice_number: string | null;
};

const STATUS_MAP: Record<string, { label: string; cls: string }> = {
  pending:    { label: "Ausstehend",     cls: "bg-paper3 text-ink3" },
  processing: { label: "In Bearbeitung", cls: "bg-amber-100 text-amber-800" },
  "on-hold":  { label: "Zurückgestellt", cls: "bg-paper3 text-ink3" },
  completed:  { label: "Abgeschlossen",  cls: "bg-green-100 text-green-800" },
  cancelled:  { label: "Storniert",      cls: "bg-red-100 text-red-700" },
  paid:       { label: "Bezahlt",        cls: "bg-green-100 text-green-800" },
  draft:      { label: "Entwurf",        cls: "bg-paper3 text-ink3" },
};

function StatusBadge({ status }: { status: string | null }) {
  const s = STATUS_MAP[status ?? ""] ?? { label: status ?? "–", cls: "bg-paper3 text-ink3" };
  return (
    <span className={`font-body text-[10px] tracking-widest uppercase px-2.5 py-1 rounded-sm ${s.cls}`}>
      {s.label}
    </span>
  );
}

export default async function KontoPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login");

  // Fetch customer profile
  const { data: customer } = await supabase
    .from("customers")
    .select("id, first_name, last_name, email, phone, city")
    .eq("user_id", user.id)
    .eq("venture", "blazed_outfitters")
    .maybeSingle<Customer>();

  // Create customer row if missing (lazy init after email confirmation)
  if (!customer) {
    const meta = user.user_metadata as { first_name?: string; last_name?: string };
    await supabase.from("customers").insert({
      user_id:    user.id,
      venture:    "blazed_outfitters",
      first_name: meta.first_name ?? "",
      last_name:  meta.last_name  ?? "",
      email:      user.email ?? "",
    });
  }

  // Fetch orders
  const { data: orders } = customer
    ? await supabase
        .from("orders")
        .select("id, title, value, status, created_at, invoice_number")
        .eq("customer_id", customer.id)
        .eq("venture", "blazed_outfitters")
        .order("created_at", { ascending: false })
        .limit(20)
    : { data: [] as Order[] };

  const displayName = [customer?.first_name, customer?.last_name].filter(Boolean).join(" ")
    || user.email?.split("@")[0]
    || "Kunde";

  return (
    <main className="flex-1 bg-paper2">
      <div className="max-w-4xl mx-auto px-6 py-12">

        {/* Header */}
        <div className="mb-10">
          <p className="font-body text-[10px] tracking-[0.3em] uppercase text-tan mb-2">Mein Konto</p>
          <h1 className="font-heading text-[clamp(2rem,5vw,3rem)] text-ink">
            Hey, {displayName.split(" ")[0]}.
          </h1>
        </div>

        {/* Quick nav */}
        <div className="grid md:grid-cols-2 gap-4 mb-10">
          {[
            { label: "Profil bearbeiten", href: "/konto/profil", icon: "✏️" },
            { label: "Shop",              href: "/shop",          icon: "🛍️" },
          ].map(({ label, href, icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 bg-paper p-5 border border-paper3 hover:border-ink transition-colors group"
            >
              <span className="text-xl">{icon}</span>
              <span className="font-body text-xs tracking-widest uppercase text-ink3 group-hover:text-ink transition-colors">
                {label}
              </span>
            </Link>
          ))}
        </div>

        {/* Profile summary */}
        <div className="bg-paper p-6 mb-6 border border-paper3">
          <h2 className="font-heading text-xl text-ink mb-4">Kontodaten</h2>
          <div className="space-y-2">
            {[
              { key: "Name",   val: [customer?.first_name, customer?.last_name].filter(Boolean).join(" ") || "–" },
              { key: "E-Mail", val: customer?.email || user.email || "–" },
              { key: "Telefon", val: customer?.phone || "–" },
              { key: "Stadt",   val: customer?.city  || "–" },
            ].map(({ key, val }) => (
              <div key={key} className="flex gap-4">
                <span className="font-body text-[10px] tracking-widest uppercase text-ink3 w-20 shrink-0">{key}</span>
                <span className="font-body text-sm text-ink">{val}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Orders */}
        <div className="bg-paper p-6 border border-paper3 mb-8">
          <h2 className="font-heading text-xl text-ink mb-5">Bestellungen</h2>

          {(!orders || orders.length === 0) && (
            <p className="font-body text-sm text-ink3">Noch keine Bestellungen vorhanden.</p>
          )}

          {orders && orders.length > 0 && (
            <div className="divide-y divide-paper3">
              {orders.map((order) => (
                <div key={order.id} className="py-4 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-body text-xs text-ink truncate">
                      {order.title || `Bestellung`}
                    </p>
                    <div className="flex items-center gap-3 mt-1 flex-wrap">
                      <p className="font-body text-[10px] text-ink3">
                        {new Date(order.created_at).toLocaleDateString("de-DE", {
                          day: "2-digit", month: "long", year: "numeric",
                        })}
                      </p>
                      {order.invoice_number && (
                        <p className="font-body text-[10px] text-ink3">
                          Rg. {order.invoice_number}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <StatusBadge status={order.status} />
                    {order.value != null && (
                      <span className="font-heading text-sm text-ink">
                        €{order.value.toFixed(2)}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <LogoutButton />
      </div>
    </main>
  );
}
