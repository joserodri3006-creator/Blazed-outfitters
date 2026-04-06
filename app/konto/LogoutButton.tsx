"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";

export default function LogoutButton() {
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <button
      onClick={handleLogout}
      className="font-body text-[10px] tracking-widest uppercase text-ink3 hover:text-ink transition-colors underline underline-offset-2"
    >
      Ausloggen
    </button>
  );
}
