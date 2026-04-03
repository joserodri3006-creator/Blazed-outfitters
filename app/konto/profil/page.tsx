"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function ProfilPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  const [form, setForm]     = useState({ first_name: "", last_name: "", email: "" });
  const [address, setAddress] = useState({ address_1: "", city: "", postcode: "", country: "DE" });
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError]   = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;
    const [first_name, ...rest] = user.name.split(" ");
    setForm({ first_name, last_name: rest.join(" "), email: user.email });
  }, [user]);

  function setF(field: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement>) => setForm((p) => ({ ...p, [field]: e.target.value }));
  }
  function setA(field: keyof typeof address) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setAddress((p) => ({ ...p, [field]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(false);

    const updateRes = await fetch(`/api/konto/profil`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, shipping: address, billing: { ...address, email: form.email } }),
    });

    if (!updateRes.ok) {
      const d = await updateRes.json().catch(() => ({})) as { error?: string };
      setError(d.error ?? "Speichern fehlgeschlagen.");
    } else {
      setSuccess(true);
    }
    setSaving(false);
  }

  if (loading || !user) return null;

  const inputCls = "w-full h-11 px-4 bg-paper border border-paper3 text-ink font-body text-sm placeholder:text-ink3 focus:outline-none focus:border-ink transition-colors";
  const labelCls = "font-body text-[10px] tracking-widest uppercase text-ink3 mb-1 block";

  return (
    <main className="flex-1 bg-paper2">
      <div className="max-w-2xl mx-auto px-6 py-12">
        <div className="flex items-center gap-4 mb-10">
          <Link href="/konto" className="font-body text-[10px] tracking-widest uppercase text-ink3 hover:text-ink transition-colors">
            ← Mein Konto
          </Link>
        </div>

        <p className="font-body text-[10px] tracking-[0.3em] uppercase text-tan mb-2">Mein Konto</p>
        <h1 className="font-heading text-[clamp(2rem,5vw,3rem)] text-ink mb-10">Profil bearbeiten</h1>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Personal data */}
          <div className="bg-paper p-6 border border-paper3">
            <h2 className="font-heading text-xl text-ink mb-5">Persönliche Daten</h2>
            <div className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Vorname</label>
                  <input value={form.first_name} onChange={setF("first_name")} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Nachname</label>
                  <input value={form.last_name} onChange={setF("last_name")} className={inputCls} />
                </div>
              </div>
              <div>
                <label className={labelCls}>E-Mail</label>
                <input type="email" value={form.email} onChange={setF("email")} className={inputCls} />
              </div>
            </div>
          </div>

          {/* Shipping address */}
          <div className="bg-paper p-6 border border-paper3">
            <h2 className="font-heading text-xl text-ink mb-5">Versandadresse</h2>
            <div className="space-y-4">
              <div>
                <label className={labelCls}>Straße &amp; Hausnummer</label>
                <input value={address.address_1} onChange={setA("address_1")} className={inputCls} placeholder="Musterstraße 1" />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>PLZ</label>
                  <input value={address.postcode} onChange={setA("postcode")} className={inputCls} placeholder="60313" />
                </div>
                <div>
                  <label className={labelCls}>Stadt</label>
                  <input value={address.city} onChange={setA("city")} className={inputCls} placeholder="Frankfurt am Main" />
                </div>
              </div>
              <div>
                <label className={labelCls}>Land</label>
                <select value={address.country} onChange={setA("country")} className={inputCls}>
                  <option value="DE">Deutschland</option>
                  <option value="AT">Österreich</option>
                  <option value="CH">Schweiz</option>
                </select>
              </div>
            </div>
          </div>

          {error   && <p className="font-body text-sm text-red-400">{error}</p>}
          {success && <p className="font-body text-sm text-sage">Gespeichert ✓</p>}

          <button
            type="submit"
            disabled={saving}
            className="w-full h-12 bg-ink text-paper font-body text-xs tracking-widest uppercase hover:bg-sage disabled:opacity-60 transition-colors"
          >
            {saving ? "Wird gespeichert…" : "Speichern"}
          </button>
        </form>
      </div>
    </main>
  );
}
