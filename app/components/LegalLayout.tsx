import type { ReactNode } from "react";

interface Props {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export default function LegalLayout({ title, subtitle, children }: Props) {
  return (
    <main className="flex-1 bg-paper">
      {/* Hero */}
      <div className="bg-ink text-paper py-16 px-6 text-center">
        <p className="font-body text-[10px] tracking-[0.3em] uppercase text-tan mb-4">
          {subtitle}
        </p>
        <h1 className="font-heading italic text-[clamp(2.5rem,5vw,4rem)] leading-tight">
          {title}
        </h1>
      </div>

      {/* Content */}
      <div className="max-w-[800px] mx-auto px-6 py-16">
        <div className="space-y-10">{children}</div>
      </div>
    </main>
  );
}

/* Reusable section block */
export function Section({
  title,
  children,
}: {
  title?: string;
  children: ReactNode;
}) {
  return (
    <section className="bg-paper2 px-8 py-8 rounded-sm">
      {title && (
        <h2 className="font-heading text-2xl text-ink mb-4">{title}</h2>
      )}
      <div className="font-body text-sm text-ink3 leading-relaxed space-y-3">
        {children}
      </div>
    </section>
  );
}

export function Divider() {
  return <hr className="border-paper3" />;
}
