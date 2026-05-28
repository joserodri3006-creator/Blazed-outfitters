'use client';

import { useState } from "react";

export default function LinkGenerator() {
  const [targetUrl, setTargetUrl] = useState("/shop");
  const [campaign, setCampaign] = useState("");
  const [result, setResult] = useState("");

  async function generate() {
    const res = await fetch("/api/affiliate/generate-link", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ targetUrl, campaign }),
    });
    const data = await res.json();
    if (res.ok) setResult(data.generatedUrl);
  }

  return (
    <div className="bg-paper2 border border-paper3 p-5">
      <p className="font-body text-[10px] tracking-[0.25em] uppercase text-sage mb-4">Referral Link Generator</p>
      <div className="grid md:grid-cols-[1fr_180px_auto] gap-3">
        <input value={targetUrl} onChange={(e) => setTargetUrl(e.target.value)} className="h-11 bg-paper border border-paper3 px-3 font-body text-sm focus:outline-none focus:border-ink" />
        <input value={campaign} onChange={(e) => setCampaign(e.target.value)} placeholder="Campaign" className="h-11 bg-paper border border-paper3 px-3 font-body text-sm focus:outline-none focus:border-ink" />
        <button onClick={generate} className="h-11 px-5 bg-ink text-paper font-body text-[10px] tracking-[0.2em] uppercase hover:bg-sage">Erzeugen</button>
      </div>
      {result && (
        <button onClick={() => navigator.clipboard.writeText(result)} className="mt-4 w-full text-left bg-paper border border-paper3 p-3 font-body text-xs text-ink3 break-all hover:border-ink">
          {result}
        </button>
      )}
    </div>
  );
}
