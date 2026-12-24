import type { Metadata } from "next";
import { gorevleriListele } from "@/backend/gorevDeposu";
import { rozetleriListele } from "@/backend/rozetDeposu";
import { mevcutKullanici } from "@/backend/dal";
import HesapFormu from "@/frontend/components/HesapFormu";
import { adminGirisYap } from "./actions";
import AdminPaneliIstemci from "./AdminPaneliIstemci";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Yönetici Paneli — HandLingo",
  description: "Rozet ve süreli görevleri sunucu doğrulamasıyla yönetin.",
};

export default async function AdminSayfasi() {
  // Yetki yoksa panel verisi hiç okunmaz ve tarayıcıya gönderilmez
  const kullanici = await mevcutKullanici();
  if (kullanici?.rol !== "yonetici") {
    return (
      <div className="max-w-md mx-auto mt-8 p-6 bg-surface rounded-xl border border-line space-y-5">
        <div>
          <h1 className="font-display text-xl font-semibold text-ink">
            Yönetici Girişi
          </h1>
          {kullanici && (
            <p className="mt-1 text-xs text-ink-muted">
              {kullanici.ad} hesabının yönetici yetkisi yok.
            </p>
          )}
        </div>
        <HesapFormu eylem={adminGirisYap} />
      </div>
    );
  }

  const [sunucuGorevleri, rozetler] = await Promise.all([
    gorevleriListele(),
    rozetleriListele(),
  ]);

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

      <AdminPaneliIstemci sunucuGorevleri={sunucuGorevleri} rozetler={rozetler} />
    </div>
  );
}
