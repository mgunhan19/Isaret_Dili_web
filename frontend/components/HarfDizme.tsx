"use client";

import { useState } from "react";

interface HarfDizmeProps {
  harfler: string[];
  kilitli: boolean;
  degisince: (kelime: string | null) => void;
}

// Harflere sırayla basıp kelimeyi kurma; yukarıdaki harfe basınca geri alınır
export default function HarfDizme({ harfler, kilitli, degisince }: HarfDizmeProps) {
  // Aynı harf iki kez olabildiği için harfin kendisi değil sırası tutulur
  const [secilenler, setSecilenler] = useState<number[]>([]);

  const guncelle = (yeni: number[]) => {
    setSecilenler(yeni);
    degisince(yeni.length > 0 ? yeni.map((i) => harfler[i]).join("") : null);
  };

  const harfStili =
    "w-11 h-12 sm:w-12 sm:h-14 rounded-xl border-2 border-b-4 font-display text-xl font-bold transition";

  return (
    <div className="space-y-5">
      <div className="min-h-[4rem] flex flex-wrap items-center justify-center gap-2 border-b-2 border-line pb-3">
        {secilenler.length === 0 && (
          <span className="text-base text-ink-muted">Aşağıdaki harflere sırayla bas</span>
        )}
        {secilenler.map((harfSirasi) => (
          <button
            key={harfSirasi}
            type="button"
            aria-label={`${harfler[harfSirasi]} harfini geri al`}
            disabled={kilitli}
            onClick={() => guncelle(secilenler.filter((i) => i !== harfSirasi))}
            className={`${harfStili} border-brand bg-brand-soft text-brand`}
          >
            {harfler[harfSirasi]}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        {harfler.map((harf, sira) => {
          const kullanildi = secilenler.includes(sira);
          return (
            <button
              key={sira}
              type="button"
              disabled={kilitli || kullanildi}
              onClick={() => guncelle([...secilenler, sira])}
              className={`${harfStili} ${
                kullanildi
                  ? "border-line bg-surface-muted text-transparent"
                  : "border-line bg-surface text-ink hover:border-brand hover:-translate-y-0.5"
              }`}
            >
              {harf}
            </button>
          );
        })}
      </div>
    </div>
  );
}
