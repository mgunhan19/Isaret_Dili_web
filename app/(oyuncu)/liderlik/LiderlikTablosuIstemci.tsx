"use client";

import { useState } from "react";
import { Flame, Trophy } from "lucide-react";
import { useOturum } from "@/frontend/components/OturumSaglayici";
import { LiderlikOyuncusu } from "@/backend/tipler";
import { liderlikTablosuOlustur } from "@/backend/oyunlastirma";

export default function LiderlikTablosuIstemci({
  oyuncular,
}: {
  oyuncular: LiderlikOyuncusu[];
}) {
  const { oyuncu } = useOturum();
  const [aralik, setAralik] = useState<"haftalik" | "tumZamanlar">("haftalik");

  const satirlar = liderlikTablosuOlustur(oyuncular, aralik);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setAralik("haftalik")}
          className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
            aralik === "haftalik"
              ? "bg-brand border-brand text-[#FAF7F2]"
              : "bg-surface border-line text-ink-muted hover:text-ink"
          }`}
        >
          Haftalık
        </button>
        <button
          type="button"
          onClick={() => setAralik("tumZamanlar")}
          className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
            aralik === "tumZamanlar"
              ? "bg-brand border-brand text-[#FAF7F2]"
              : "bg-surface border-line text-ink-muted hover:text-ink"
          }`}
        >
          Tüm Zamanlar
        </button>
      </div>

      <div className="bg-surface rounded-xl border border-line overflow-hidden">
        <div className="divide-y divide-line">
          {satirlar.map((satir) => {
            const benMiyim = satir.oyuncu.id === oyuncu?.id;
            return (
              <div
                key={satir.oyuncu.id}
                className={`p-4 md:px-6 flex items-center justify-between gap-4 ${
                  benMiyim ? "bg-brand-soft/60" : ""
                }`}
              >
                <div className="flex items-center gap-4">
                  <span
                    className={`w-8 h-8 rounded-lg inline-flex items-center justify-center text-sm font-semibold ${
                      satir.sira <= 3
                        ? "bg-accent-soft text-accent"
                        : "bg-surface-muted text-ink-muted"
                    }`}
                  >
                    {satir.sira === 1 ? (
                      <Trophy className="w-4 h-4" strokeWidth={1.75} />
                    ) : (
                      satir.sira
                    )}
                  </span>
                  <div>
                    <p className="font-medium text-ink">
                      {satir.oyuncu.ad}{" "}
                      {benMiyim && (
                        <span className="ml-1.5 text-xs font-medium text-brand">
                          (Sen)
                        </span>
                      )}
                    </p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-ink-muted">
                      <span>
                        Seviye {satir.seviye.seviye} · {satir.seviye.unvan}
                      </span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1 whitespace-nowrap">
                        <Flame className="w-3 h-3 text-accent" strokeWidth={1.75} />
                        {satir.oyuncu.gunlukSeri} gün
                      </span>
                    </p>
                  </div>
                </div>

                <span className="shrink-0 whitespace-nowrap font-display text-base font-semibold text-brand">
                  {satir.gosterilenXp} XP
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
