"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";

type AffiliateOption = {
  id: string;
  display_name: string;
  email: string;
};

type EditableAffiliate = {
  id: string;
  status: string;
  first_name: string;
  last_name: string;
  display_name: string;
  main_channel: string;
  social_url: string | null;
  website_url: string | null;
  target_audience: string | null;
  country: string;
  payout_email: string | null;
  iban: string | null;
  notes: string | null;
  referred_by_affiliate_id: string | null;
  commission_rate: string | number | null;
  level_2_commission_rate: string | number | null;
};

export function AdminAffiliateEditor({
  affiliate,
  parentOptions,
}: {
  affiliate: EditableAffiliate;
  parentOptions: AffiliateOption[];
}) {
  const router = useRouter();
  const [status, setStatus] = useState(affiliate.status);
  const [parentAffiliateId, setParentAffiliateId] = useState(affiliate.referred_by_affiliate_id ?? "");
  const [commissionRate, setCommissionRate] = useState(String(affiliate.commission_rate ?? ""));
  const [level2CommissionRate, setLevel2CommissionRate] = useState(String(affiliate.level_2_commission_rate ?? ""));
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFeedback("");
    const form = new FormData(event.currentTarget);
    const res = await fetch("/api/admin/affiliates", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        id: affiliate.id,
        status,
        firstName: form.get("firstName"),
        lastName: form.get("lastName"),
        displayName: form.get("displayName"),
        mainChannel: form.get("mainChannel"),
        socialUrl: form.get("socialUrl"),
        websiteUrl: form.get("websiteUrl"),
        targetAudience: form.get("targetAudience"),
        country: form.get("country"),
        payoutEmail: form.get("payoutEmail"),
        iban: form.get("iban"),
        notes: form.get("notes"),
        parentAffiliateId: parentAffiliateId || null,
        commissionRate: commissionRate || null,
        level2CommissionRate: level2CommissionRate || null,
      }),
    });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) {
      setFeedback(data.error ?? "Speichern fehlgeschlagen.");
      return;
    }
    setFeedback("Gespeichert.");
    router.refresh();
  }

  const fieldClass = "h-11 bg-paper border border-paper3 px-3 font-body text-sm text-ink focus:outline-none focus:border-ink";
  const labelClass = "font-body text-[10px] tracking-[0.2em] uppercase text-ink3 mb-2";

  return (
    <form onSubmit={save} className="bg-paper2 border border-paper3 p-5 sm:p-6 space-y-6">
      <div className="grid sm:grid-cols-2 gap-4">
        <label>
          <p className={labelClass}>Status</p>
          <select value={status} onChange={(event) => setStatus(event.target.value)} className={fieldClass}>
            {["pending", "active", "rejected", "suspended", "inactive"].map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <label>
          <p className={labelClass}>Parent Affiliate</p>
          <select value={parentAffiliateId} onChange={(event) => setParentAffiliateId(event.target.value)} className={fieldClass}>
            <option value="">Kein Parent</option>
            {parentOptions.map((option) => (
              <option key={option.id} value={option.id}>{option.display_name} · {option.email}</option>
            ))}
          </select>
        </label>
        <label>
          <p className={labelClass}>Vorname</p>
          <input name="firstName" defaultValue={affiliate.first_name} className={fieldClass} />
        </label>
        <label>
          <p className={labelClass}>Nachname</p>
          <input name="lastName" defaultValue={affiliate.last_name} className={fieldClass} />
        </label>
        <label>
          <p className={labelClass}>Anzeigename</p>
          <input name="displayName" defaultValue={affiliate.display_name} className={fieldClass} />
        </label>
        <label>
          <p className={labelClass}>Hauptkanal</p>
          <input name="mainChannel" defaultValue={affiliate.main_channel} className={fieldClass} />
        </label>
        <label>
          <p className={labelClass}>Social URL</p>
          <input name="socialUrl" defaultValue={affiliate.social_url ?? ""} className={fieldClass} />
        </label>
        <label>
          <p className={labelClass}>Website</p>
          <input name="websiteUrl" defaultValue={affiliate.website_url ?? ""} className={fieldClass} />
        </label>
        <label>
          <p className={labelClass}>Land</p>
          <input name="country" defaultValue={affiliate.country} className={fieldClass} />
        </label>
        <label>
          <p className={labelClass}>PayPal E-Mail</p>
          <input name="payoutEmail" defaultValue={affiliate.payout_email ?? ""} className={fieldClass} />
        </label>
        <label>
          <p className={labelClass}>Direkt-Provision %</p>
          <input value={commissionRate} onChange={(event) => setCommissionRate(event.target.value)} type="number" step="0.01" min="0" max="100" placeholder="Default 10" className={fieldClass} />
        </label>
        <label>
          <p className={labelClass}>Level-2-Provision %</p>
          <input value={level2CommissionRate} onChange={(event) => setLevel2CommissionRate(event.target.value)} type="number" step="0.01" min="0" max="100" placeholder="Default 2.5" className={fieldClass} />
        </label>
      </div>
      <label className="block">
        <p className={labelClass}>IBAN</p>
        <input name="iban" defaultValue={affiliate.iban ?? ""} className={fieldClass} />
      </label>
      <label className="block">
        <p className={labelClass}>Zielgruppe</p>
        <textarea name="targetAudience" defaultValue={affiliate.target_audience ?? ""} rows={4} className="w-full bg-paper border border-paper3 p-3 font-body text-sm text-ink focus:outline-none focus:border-ink" />
      </label>
      <label className="block">
        <p className={labelClass}>Admin Notizen</p>
        <textarea name="notes" defaultValue={affiliate.notes ?? ""} rows={5} className="w-full bg-paper border border-paper3 p-3 font-body text-sm text-ink focus:outline-none focus:border-ink" />
      </label>
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <button disabled={saving} className="h-11 px-5 bg-ink text-paper font-body text-[10px] tracking-[0.2em] uppercase hover:bg-sage disabled:opacity-60">
          {saving ? "Speichert..." : "Affiliate speichern"}
        </button>
        {feedback && <p className="font-body text-xs text-ink3">{feedback}</p>}
      </div>
    </form>
  );
}

export function AdminAffiliateContactForm({ affiliateId, affiliateName }: { affiliateId: string; affiliateName: string }) {
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState("");

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setFeedback("");
    const res = await fetch("/api/admin/affiliates/contact", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ affiliateId, subject, message }),
    });
    const data = await res.json().catch(() => ({}));
    setSending(false);
    if (!res.ok) {
      setFeedback(data.error ?? "Nachricht konnte nicht gesendet werden.");
      return;
    }
    setFeedback("Nachricht gesendet.");
    setSubject("");
    setMessage("");
  }

  return (
    <form onSubmit={send} className="bg-ink text-paper p-5 sm:p-6 space-y-4">
      <div>
        <p className="font-body text-[10px] tracking-[0.25em] uppercase text-tan mb-2">Kontakt</p>
        <h2 className="font-heading italic text-3xl leading-none">Nachricht an {affiliateName}</h2>
      </div>
      <input value={subject} onChange={(event) => setSubject(event.target.value)} placeholder="Betreff" className="h-11 w-full bg-paper text-ink border border-paper/30 px-3 font-body text-sm focus:outline-none" required />
      <textarea value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Nachricht" rows={7} className="w-full bg-paper text-ink border border-paper/30 p-3 font-body text-sm focus:outline-none" required />
      <button disabled={sending} className="h-11 px-5 bg-paper text-ink font-body text-[10px] tracking-[0.2em] uppercase hover:bg-tan disabled:opacity-60">
        {sending ? "Sendet..." : "Senden"}
      </button>
      {feedback && <p className="font-body text-xs text-paper/70">{feedback}</p>}
    </form>
  );
}
