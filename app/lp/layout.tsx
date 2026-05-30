/* Isolated layout for event landing pages — hides site nav + footer */
export default function LpLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* Hide root layout nav/footer on all /lp/* routes */}
      <style>{`
        body > * header,
        body > * > footer { display: none !important; }
      `}</style>
      {children}
    </>
  );
}
