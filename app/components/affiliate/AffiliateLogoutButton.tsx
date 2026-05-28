"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AffiliateLogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function logout() {
    setLoading(true);
    await fetch("/api/affiliate/logout", { method: "POST" });
    router.push("/affiliate/login");
    router.refresh();
  }

  return (
    <button
      onClick={logout}
      disabled={loading}
      className="h-10 px-4 border border-paper3 bg-paper font-body text-[10px] tracking-[0.2em] uppercase text-ink3 hover:border-ink hover:text-ink disabled:opacity-60"
      type="button"
    >
      {loading ? "..." : "Logout"}
    </button>
  );
}
