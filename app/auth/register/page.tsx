"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";

export default function RegisterPage() {
  const router = useRouter();

  const [form,    setForm]    = useState({ first_name: "", last_name: "", email: "", password: "" });
  const [agb,     setAgb]     = useState(false);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);

  function set(field: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((p) => ({ ...p, [field]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!agb) { setError("Bitte stimme den AGB und der Datenschutzerklärung zu."); return; }
    setLoading(true);
    setError(null);

    const supabase = createClient();

    const { data, error: sbError } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: { first_name: form.first_name, last_name: form.last_name },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (sbError) {
      setError(sbError.message);
      setLoading(false);
      return;
    }

    // Create customer entry in Supabase (if session is immediate)
    if (data.session && data.user) {
      await supabase.from("customers").insert({
        user_id:    data.user.id,
        venture:    "blazed_outfitters",
        first_name: form.first_name,
        last_name:  form.last_name,
        email:      form.email,
      });
      router.push("/konto");
      router.refresh();
      return;
    }

    // Email confirmation required
    setConfirm(true);
    setLoading(false);
  }

  const inputCls = "w-full h-11 px-4 bg-paper border border-paper3 text-ink font-body text-sm placeholder:text-ink3 focus:outline-none focus:border-ink transition-colors";
  const labelCls = "font-body text-[10px] tracking-widest uppercase text-ink3 mb-1 block";

  if (confirm) {
    return (
      <main className="flex-1 bg-paper2 flex items-center justify-center px-6 py-20">
        <div className="w-full max-w-md text-center">
          <p className="font-body text-[10px] tracking-[0.3em] uppercase text-tan mb-2">Fast geschafft</p>
          <h1 className="font-heading text-[clamp(2rem,5vw,2.5rem)] text-ink mb-4">E-Mail bestätigen</h1>
          <p className="font-body text-sm text-ink3 mb-8">
            Wir haben dir eine Bestätigungs-E-Mail an <strong className="text-ink">{form.email}</strong> geschickt.
            Bitte klicke auf den Link darin, um dein Konto zu aktivieren.
          </p>
          <Link
            href="/auth/login"
            className="inline-flex items-center justify-center h-12 px-10 bg-ink text-paper font-body text-xs tracking-widest uppercase hover:bg-sage transition-colors"
          >
            Zum Login
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 bg-paper2 flex items-center justify-center px-6 py-20">
      <div className="w-full max-w-md">
        <p className="font-body text-[10px] tracking-[0.3em] uppercase text-tan mb-2 text-center">Mein Konto</p>
        <h1 className="font-heading text-[clamp(2rem,5vw,3rem)] text-ink mb-10 text-center">Registrieren</h1>

        <form onSubmit={handleSubmit} className="bg-paper p-8 border border-paper3 space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Vorname</label>
              <input required value={form.first_name} onChange={set("first_name")} className={inputCls} placeholder="Max" autoComplete="given-name" />
            </div>
            <div>
              <label className={labelCls}>Nachname</label>
              <input required value={form.last_name} onChange={set("last_name")} className={inputCls} placeholder="Mustermann" autoComplete="family-name" />
            </div>
          </div>
          <div>
            <label className={labelCls}>E-Mail</label>
            <input required type="email" value={form.email} onChange={set("email")} className={inputCls} placeholder="deine@email.de" autoComplete="email" />
          </div>
          <div>
            <label className={labelCls}>Passwort</label>
            <input required type="password" value={form.password} onChange={set("password")} className={inputCls} placeholder="Mindestens 6 Zeichen" minLength={6} autoComplete="new-password" />
          </div>

          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={agb}
              onChange={(e) => setAgb(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-ink shrink-0"
            />
            <span className="font-body text-[10px] text-ink3 leading-relaxed">
              Ich stimme den{" "}
              <Link href="/agb" className="underline hover:text-ink transition-colors">AGB</Link>
              {" "}und der{" "}
              <Link href="/datenschutz" className="underline hover:text-ink transition-colors">Datenschutzerklärung</Link>
              {" "}zu.
            </span>
          </label>

          {error && <p className="font-body text-sm text-red-400">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 bg-ink text-paper font-body text-xs tracking-widest uppercase hover:bg-sage disabled:opacity-60 transition-colors"
          >
            {loading ? "Wird registriert…" : "Konto erstellen"}
          </button>

          <p className="font-body text-[10px] text-ink3 text-center">
            Bereits registriert?{" "}
            <Link href="/auth/login" className="underline hover:text-ink transition-colors">Einloggen</Link>
          </p>
        </form>
      </div>
    </main>
  );
}
