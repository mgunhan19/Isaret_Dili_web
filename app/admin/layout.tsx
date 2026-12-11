import type { Metadata } from "next";
import AdminNavigasyon from "@/frontend/components/AdminNavigasyon";

export const metadata: Metadata = {
  title: "Yönetici Paneli — HandLingo",
  description: "HandLingo bağımsız yönetici yönetim paneli.",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="handlingo-canvas min-h-screen flex flex-col">
      <AdminNavigasyon />
      <main className="flex-1 max-w-6xl w-full mx-auto px-5 py-10 md:py-12">
        {children}
      </main>
      <footer className="border-t border-line bg-surface py-5 text-center text-xs text-ink-muted">
        HandLingo Yönetici Paneli · Yalnızca Yetkili Yöneticiler İçin
      </footer>
    </div>
  );
}
