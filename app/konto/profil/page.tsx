"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function ProfilPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    first_name: "", last_name: "", email: "", phone: "", city: "",
  });
  const [saving,  setSaving]  = useState(false);
  const [success, setSuccess] = useState(false);
  const [error,   setError]   = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) { router.replace("/auth/login"); return; }

      const { data } = await supabase
        .from("customers")
        .select("first_name, last_name, email, phone, city")
        .eq("user_id", user.id)
        .eq("venture", "blazed_outfitters")
        .maybeSingle<{ first_name: string; last_name: string; email: string; phone: string; city: string }>();

      if (data) {
        setForm({
          first_name: data.first_name ?? "",
          last_name:  data.last_name  ?? "",
          email:      data.email      ?? "",
          phone:      data.phone      ?? "",
          city:       data.city       ?? "",
        });
      } else {
        setForm((p) => ({ ...p, email: user.email ?? "" }));
      }
    });
  }, [router]);

  function set(field: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((p) => ({ ...p, [field]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(false);

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setError("Nicht eingeloggt."); setSaving(false); return; }

    const { error: dbError } = await supabase
      .from("customers")
      .update({ first_name: form.first_name, last_name: form.last_name, email: form.email, phone: form.phone, city: form.city })
      .eq("user_id", user.id)
      .eq("venture", "blazed_outfitters");

    if (dbError) {
      setError(dbError.message);
    } else {
      setSuccess(true);
    }
    setSaving(false);
  }

  const inputCls = "w-full h-11 px-4 bg-paper border border-paper3 text-ink font-body text-sm placeholder:text-ink3 focus:outline-none focus:border-ink transition-colors";
  const labelCls = "font-body text-[10px] tracking-widest uppercase text-ink3 mb-1 block";

  return (
    <main className="flex-1 bg-paper2">
      <div className="max-w-2xl mx-auto px-6 py-12">
        <Link href="/konto" className="font-body text-[10px] tracking-widest uppercase text-ink3 hover:text-ink transition-colors mb-10 inline-block">
          ← Mein Konto
        </Link>

        <p className="font-body text-[10px] tracking-[0.3em] uppercase text-tan mb-2">Mein Konto</p>
        <h1 className="font-heading text-[clamp(2rem,5vw,3rem)] text-ink mb-10">Profil bearbeiten</h1>

        <form onSubmit={handleSubmit} className="bg-paper p-6 border border-paper3 space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Vorname</label>
              <input value={form.first_name} onChange={set("first_name")} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Nachname</label>
              <input value={form.last_name} onChange={set("last_name")} className={inputCls} />
            </div>
          </div>
          <div>
            <label className={labelCls}>E-Mail</label>
            <input type="email" value={form.email} onChange={set("email")} className={inputCls} />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Telefon</label>
              <input type="tel" value={form.phone} onChange={set("phone")} className={inputCls} placeholder="+49 170 1234567" />
            </div>
            <div>
              <label className={labelCls}>Stadt</label>
              <input value={form.city} onChange={set("city")} className={inputCls} placeholder="Frankfurt am Main" />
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
