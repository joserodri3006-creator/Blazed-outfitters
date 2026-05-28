import Link from "next/link";
import AffiliateLoginForm from "@/app/components/affiliate/AffiliateLoginForm";

export default function AffiliateLoginPage() {
  return (
    <main className="flex-1 bg-paper">
      <div className="max-w-md mx-auto px-6 py-20">
        <p className="font-body text-[10px] tracking-[0.3em] uppercase text-tan mb-2">Affiliate Login</p>
        <h1 className="font-heading italic text-5xl text-ink mb-6">Dashboard</h1>
        <AffiliateLoginForm />
        <Link href="/affiliate/register" className="block mt-5 font-body text-xs text-ink3 underline underline-offset-4 hover:text-ink">
          Noch kein Zugang? Bewerbung absenden
        </Link>
      </div>
    </main>
  );
}
