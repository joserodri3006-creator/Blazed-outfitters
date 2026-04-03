"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function RegistrierenPage() {
  const { register } = useAuth();
  const router = useRouter();

  const [form, setForm] = useState({ first_name: "", last_name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [agb, setAgb] = useState(false);

  function set(field: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((p) => ({ ...p, [field]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!agb) { setError("Bitte stimme den AGB und der Datenschutzerklärung zu."); return; }
    setLoading(true);
    setError(null);

    const result = await register(form);
    if (result.error) {
      setError(result.error);
      setLoading(false);
    } else {
      router.push("/konto");
    }
  }

  const inputCls = "w-full h-11 px-4 bg-paper border border-paper3 text-ink font-body text-sm placeholder:text-ink3 focus:outline-none focus:border-ink transition-colors";
  const labelCls = "font-body text-[10px] tracking-widest uppercase text-ink3 mb-1 block";

  return (
    <main className="flex-1 bg-paper2 flex items-center justify-center px-6 py-20">
      <div className="w-full max-w-md">
        <p className="font-body text-[10px] tracking-[0.3em] uppercase text-tan mb-2 text-center">Mein Konto</p>
        <h1 className="font-heading text-[clamp(2rem,5vw,3rem)] text-ink mb-10 text-center">Registrieren</h1>

        <form onSubmit={handleSubmit} className="bg-paper p-8 border border-paper3 space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Vorname</label>
              <input required value={form.first_name} onChange={set("first_name")} className={inputCls} placeholder="Max" />
            </div>
            <div>
              <label className={labelCls}>Nachname</label>
              <input required value={form.last_name} onChange={set("last_name")} className={inputCls} placeholder="Mustermann" />
            </div>
          </div>
          <div>
            <label className={labelCls}>E-Mail</label>
            <input required type="email" value={form.email} onChange={set("email")} className={inputCls} placeholder="deine@email.de" />
          </div>
          <div>
            <label className={labelCls}>Passwort</label>
            <input required type="password" value={form.password} onChange={set("password")} className={inputCls} placeholder="Mindestens 8 Zeichen" minLength={8} />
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
            <Link href="/login" className="underline hover:text-ink transition-colors">Einloggen</Link>
          </p>
        </form>
      </div>
    </main>
  );
}
