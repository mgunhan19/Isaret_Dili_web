import type { Metadata } from "next";
import { gorevleriListele } from "@/backend/gorevDeposu";
import AdminPaneliIstemci from "./AdminPaneliIstemci";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Yönetici Paneli — HandLingo",
  description: "Rozet ve süreli görevleri sunucu doğrulamasıyla yönetin.",
};

export default async function AdminSayfasi() {
  const sunucuGorevleri = await gorevleriListele();

  return (
    <div className="space-y-8">
      <div className="border-b border-line pb-5">
        <p className="text-xs font-medium uppercase tracking-widest text-ink-muted">
          Yönetim
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-ink">
          Yönetici Paneli
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Görev ve rozet kurallarını sunucu tarafında yönetin.
        </p>
      </div>

      <AdminPaneliIstemci sunucuGorevleri={sunucuGorevleri} />
    </div>
  );
}
