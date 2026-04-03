"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();

  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function set(field: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((p) => ({ ...p, [field]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const result = await login(form.email, form.password);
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
        <h1 className="font-heading text-[clamp(2rem,5vw,3rem)] text-ink mb-10 text-center">Einloggen</h1>

        <form onSubmit={handleSubmit} className="bg-paper p-8 border border-paper3 space-y-5">
          <div>
            <label className={labelCls}>E-Mail</label>
            <input required type="email" value={form.email} onChange={set("email")} className={inputCls} placeholder="deine@email.de" />
          </div>
          <div>
            <label className={labelCls}>Passwort</label>
            <input required type="password" value={form.password} onChange={set("password")} className={inputCls} placeholder="••••••••" />
          </div>

          {error && <p className="font-body text-sm text-red-400">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 bg-ink text-paper font-body text-xs tracking-widest uppercase hover:bg-sage disabled:opacity-60 transition-colors"
          >
            {loading ? "Wird eingeloggt…" : "Einloggen"}
          </button>

          <div className="flex items-center justify-between pt-2">
            <Link
              href={`${process.env.NEXT_PUBLIC_WOO_URL ?? ""}/mein-konto/passwort-vergessen/`}
              className="font-body text-[10px] tracking-widest uppercase text-ink3 hover:text-ink transition-colors"
            >
              Passwort vergessen?
            </Link>
            <Link
              href="/registrieren"
              className="font-body text-[10px] tracking-widest uppercase text-ink3 hover:text-ink transition-colors"
            >
              Registrieren →
            </Link>
          </div>
        </form>
      </div>
    </main>
  );
}
