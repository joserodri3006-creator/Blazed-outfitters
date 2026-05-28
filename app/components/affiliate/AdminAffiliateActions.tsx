'use client';

import { useRouter } from "next/navigation";
import { useState } from "react";

export function AdminAffiliateActions({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function update(nextStatus: string) {
    setLoading(true);
    await fetch("/api/admin/affiliates", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id, status: nextStatus }),
    });
    setLoading(false);
    router.refresh();
  }

  return (
    <div className="flex flex-wrap gap-2">
      {status !== "active" && <button disabled={loading} onClick={() => update("active")} className="h-8 px-3 bg-sage text-paper font-body text-[10px] tracking-[0.16em] uppercase">Freigeben</button>}
      {status !== "rejected" && <button disabled={loading} onClick={() => update("rejected")} className="h-8 px-3 border border-ink3 text-ink3 font-body text-[10px] tracking-[0.16em] uppercase">Ablehnen</button>}
      {status !== "suspended" && <button disabled={loading} onClick={() => update("suspended")} className="h-8 px-3 bg-ink text-paper font-body text-[10px] tracking-[0.16em] uppercase">Sperren</button>}
    </div>
  );
}

export function AdminCommissionActions({ id }: { id: string }) {
  const router = useRouter();

  async function update(status: string) {
    await fetch("/api/admin/commissions", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    router.refresh();
  }

  return (
    <div className="flex flex-wrap gap-2">
      <button onClick={() => update("approved")} className="h-8 px-3 bg-sage text-paper font-body text-[10px] tracking-[0.16em] uppercase">OK</button>
      <button onClick={() => update("cancelled")} className="h-8 px-3 border border-ink3 text-ink3 font-body text-[10px] tracking-[0.16em] uppercase">Storno</button>
    </div>
  );
}

export function PayoutRunButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function createRun() {
    setLoading(true);
    await fetch("/api/admin/payout-runs", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({}),
    });
    setLoading(false);
    router.refresh();
  }

  return (
    <div className="flex flex-wrap gap-3">
      <button disabled={loading} onClick={createRun} className="h-10 px-5 bg-ink text-paper font-body text-[10px] tracking-[0.2em] uppercase hover:bg-sage">
        Auszahlungslauf
      </button>
      <a href="/api/admin/payout-runs?format=csv" className="h-10 px-5 border border-ink3 text-ink3 font-body text-[10px] tracking-[0.2em] uppercase inline-flex items-center hover:border-ink hover:text-ink">
        CSV Export
      </a>
    </div>
  );
}
