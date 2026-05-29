'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AffiliateLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/affiliate/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    setLoading(false);
    if (res.ok) {
      const data = await res.json() as { user?: { role?: string } };
      router.push(data.user?.role === "admin" ? "/admin/affiliates" : "/affiliate/dashboard");
      router.refresh();
      return;
    }
    setError("Login fehlgeschlagen.");
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <label className="block">
        <span className="font-body text-[10px] tracking-[0.2em] uppercase text-ink3">E-Mail</span>
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-2 h-12 w-full bg-paper2 border border-paper3 px-4 font-body text-sm text-ink focus:outline-none focus:border-ink" />
      </label>
      <label className="block">
        <span className="font-body text-[10px] tracking-[0.2em] uppercase text-ink3">Passwort</span>
        <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="mt-2 h-12 w-full bg-paper2 border border-paper3 px-4 font-body text-sm text-ink focus:outline-none focus:border-ink" />
      </label>
      {error && <p className="font-body text-sm text-sage">{error}</p>}
      <button disabled={loading} className="h-13 w-full bg-ink text-paper font-body text-xs tracking-[0.25em] uppercase hover:bg-sage transition-colors disabled:opacity-50">
        {loading ? "Pruefe..." : "Einloggen"}
      </button>
    </form>
  );
}
