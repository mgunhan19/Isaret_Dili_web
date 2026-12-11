import Navigasyon from "@/frontend/components/Navigasyon";

export default function OyuncuLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="handlingo-canvas min-h-screen flex flex-col">
      <Navigasyon />
      <main className="flex-1 max-w-6xl w-full mx-auto px-5 py-10 md:py-12">
        {children}
      </main>
      <footer className="border-t border-line bg-surface py-6 text-center text-xs text-ink-muted">
        HandLingo · Türk İşaret Dili Öğrenme Platformu · Mehmet Günhan &amp; Feyzi Can Cingözler
      </footer>
    </div>
  );
}
