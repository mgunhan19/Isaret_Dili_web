import type { Metadata } from "next";
import { girisGerekli } from "@/backend/dal";
import { oyuncuGorevleriniGetir } from "@/backend/gorevDeposu";
import GorevKarti from "@/frontend/components/GorevKarti";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Görevler — HandLingo",
  description: "Süreli görevleri ve meydan okumaları tamamlayarak ekstra XP kazan.",
};

export default async function GorevlerSayfasi() {
  const kullanici = await girisGerekli(); // proxy olsa da olmasa da kontrol burada
  const gorevler = await oyuncuGorevleriniGetir(kullanici.id);

  return (
    <div className="space-y-8">
      <div className="border-b border-line pb-5">
        <p className="text-xs font-medium uppercase tracking-widest text-ink-muted">
          Meydan Okumalar
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-ink">
          Görevler
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Aktif görevleri tamamlayarak ekstra XP kazan ve rozetlerin kilidini aç.
        </p>
      </div>

      {gorevler.length === 0 && (
        <p className="text-sm text-ink-muted">Şu anda açık görev yok.</p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {gorevler.map((gorev) => (
          <GorevKarti key={gorev.id} gorev={gorev} />
        ))}
      </div>
    </div>
  );
}
