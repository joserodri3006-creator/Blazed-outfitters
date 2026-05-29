"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";

type Asset = {
  id: string;
  title: string;
  description: string | null;
  category: string;
  file_url: string;
  thumbnail_url: string | null;
  status: string;
};

const CATEGORIES = ["Product Images", "Lifestyle", "Story Templates", "Banners", "Captions", "Logos", "Event Assets"];
const STATUSES = ["active", "draft", "archived"];

export default function AdminAssetManager({ assets }: { assets: Asset[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<Asset | null>(null);
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const filteredAssets = assets.filter((asset) => {
    const matchesSearch = `${asset.title} ${asset.description ?? ""} ${asset.file_url}`.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === "all" || asset.category === categoryFilter;
    const matchesStatus = statusFilter === "all" || asset.status === statusFilter;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setFeedback("");
    const form = new FormData(event.currentTarget);
    const payload = {
      id: editing?.id,
      title: String(form.get("title") ?? ""),
      description: String(form.get("description") ?? ""),
      category: String(form.get("category") ?? ""),
      fileUrl: String(form.get("fileUrl") ?? ""),
      thumbnailUrl: String(form.get("thumbnailUrl") ?? ""),
      status: String(form.get("status") ?? "active"),
    };
    const res = await fetch("/api/admin/assets", {
      method: editing ? "PATCH" : "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) {
      setFeedback(data.error ?? "Speichern fehlgeschlagen.");
      return;
    }
    setFeedback(editing ? "Werbemittel aktualisiert." : "Werbemittel angelegt.");
    setEditing(null);
    event.currentTarget.reset();
    router.refresh();
  }

  async function archive(id: string) {
    await fetch("/api/admin/assets", {
      method: "DELETE",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id }),
    });
    router.refresh();
  }

  async function remove(id: string) {
    if (!window.confirm("Werbemittel endgültig löschen?")) return;
    await fetch("/api/admin/assets", {
      method: "DELETE",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id, hardDelete: true }),
    });
    router.refresh();
  }

  const inputClass = "h-11 bg-paper border border-paper3 px-3 font-body text-sm text-ink focus:outline-none focus:border-ink";
  const labelClass = "font-body text-[10px] tracking-[0.2em] uppercase text-ink3 mb-2";

  return (
    <div className="grid xl:grid-cols-[0.8fr_1.2fr] gap-6">
      <form onSubmit={submit} className="bg-paper2 border border-paper3 p-5 sm:p-6 space-y-4">
        <div>
          <p className="font-body text-[10px] tracking-[0.25em] uppercase text-tan mb-2">Werbemittel</p>
          <h3 className="font-heading text-3xl text-ink">{editing ? "Bearbeiten" : "Neu anlegen"}</h3>
        </div>
        <label className="block">
          <p className={labelClass}>Titel</p>
          <input name="title" defaultValue={editing?.title ?? ""} className={inputClass} required />
        </label>
        <label className="block">
          <p className={labelClass}>Kategorie</p>
          <select name="category" defaultValue={editing?.category ?? CATEGORIES[0]} className={inputClass}>
            {CATEGORIES.map((category) => <option key={category}>{category}</option>)}
          </select>
        </label>
        <label className="block">
          <p className={labelClass}>Datei-URL</p>
          <input name="fileUrl" defaultValue={editing?.file_url ?? ""} className={inputClass} required />
        </label>
        <label className="block">
          <p className={labelClass}>Thumbnail-URL</p>
          <input name="thumbnailUrl" defaultValue={editing?.thumbnail_url ?? ""} className={inputClass} />
        </label>
        <label className="block">
          <p className={labelClass}>Status</p>
          <select name="status" defaultValue={editing?.status ?? "active"} className={inputClass}>
            {STATUSES.map((status) => <option key={status}>{status}</option>)}
          </select>
        </label>
        <label className="block">
          <p className={labelClass}>Beschreibung</p>
          <textarea name="description" defaultValue={editing?.description ?? ""} rows={4} className="w-full bg-paper border border-paper3 p-3 font-body text-sm text-ink focus:outline-none focus:border-ink" />
        </label>
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <button disabled={loading} className="h-11 px-5 bg-ink text-paper font-body text-[10px] tracking-[0.2em] uppercase hover:bg-sage disabled:opacity-60">
            {loading ? "Speichert..." : editing ? "Aktualisieren" : "Anlegen"}
          </button>
          {editing && (
            <button type="button" onClick={() => setEditing(null)} className="h-11 px-5 border border-paper3 text-ink3 font-body text-[10px] tracking-[0.2em] uppercase hover:border-ink hover:text-ink">
              Abbrechen
            </button>
          )}
        </div>
        {feedback && <p className="font-body text-xs text-ink3">{feedback}</p>}
      </form>

      <div className="border border-paper3 overflow-x-auto">
        <div className="grid md:grid-cols-[1fr_180px_160px] gap-3 p-4 bg-paper2 border-b border-paper3">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Werbemittel suchen"
            className={inputClass}
          />
          <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} className={inputClass}>
            <option value="all">Alle Kategorien</option>
            {CATEGORIES.map((category) => <option key={category}>{category}</option>)}
          </select>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className={inputClass}>
            <option value="all">Alle Status</option>
            {STATUSES.map((status) => <option key={status}>{status}</option>)}
          </select>
        </div>
        <table className="w-full min-w-[760px] text-left font-body text-xs">
          <thead className="bg-paper2 text-ink3 uppercase tracking-[0.16em]">
            <tr><th className="p-3">Titel</th><th className="p-3">Kategorie</th><th className="p-3">Status</th><th className="p-3">URL</th><th className="p-3">Aktion</th></tr>
          </thead>
          <tbody>
            {filteredAssets.map((asset) => (
              <tr key={asset.id} className="border-t border-paper3 align-top">
                <td className="p-3">
                  <span className="font-semibold">{asset.title}</span>
                  {asset.description && <p className="text-ink3 mt-1 leading-relaxed">{asset.description}</p>}
                </td>
                <td className="p-3">{asset.category}</td>
                <td className="p-3 uppercase">{asset.status}</td>
                <td className="p-3 break-all text-ink3">{asset.file_url}</td>
                <td className="p-3">
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => setEditing(asset)} className="h-8 px-3 bg-ink text-paper font-body text-[10px] tracking-[0.16em] uppercase">Bearbeiten</button>
                    {asset.status !== "archived" && (
                      <button onClick={() => archive(asset.id)} className="h-8 px-3 border border-ink3 text-ink3 font-body text-[10px] tracking-[0.16em] uppercase">Archiv</button>
                    )}
                    <button onClick={() => remove(asset.id)} className="h-8 px-3 border border-red-900 text-red-900 font-body text-[10px] tracking-[0.16em] uppercase">Löschen</button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredAssets.length === 0 && (
              <tr className="border-t border-paper3">
                <td className="p-5 text-ink3" colSpan={5}>Keine Werbemittel gefunden.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
