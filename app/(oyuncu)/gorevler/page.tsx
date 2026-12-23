import type { Metadata } from "next";
import { Target } from "lucide-react";
import { girisGerekli } from "@/backend/dal";
import { gorevleriListele } from "@/backend/gorevDeposu";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Görevler — HandLingo",
  description: "Süreli görevleri ve meydan okumaları tamamlayarak ekstra XP kazan.",
};

export default async function GorevlerSayfasi() {
  await girisGerekli(); // proxy olsa da olmasa da kontrol burada
  const gorevler = await gorevleriListele({ aktif: true });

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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {gorevler.map((g) => (
          <div
            key={g.id}
            className="p-5 bg-surface rounded-xl border border-line"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="w-9 h-9 rounded-lg bg-brand-soft text-brand inline-flex items-center justify-center shrink-0">
                  <Target className="w-4 h-4" strokeWidth={1.75} />
                </span>
                <div>
                  <h2 className="font-display text-base font-semibold text-ink">
                    {g.baslik}
                  </h2>
                  <span className="inline-block mt-1 px-2 py-0.5 rounded-md text-xs font-medium bg-surface-muted text-ink-muted capitalize">
                    Zorluk: {g.zorluk}
                  </span>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-md text-xs font-medium bg-accent-soft text-accent">
                +{g.xp} XP
              </span>
            </div>

            {g.aciklama && (
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                {g.aciklama}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
