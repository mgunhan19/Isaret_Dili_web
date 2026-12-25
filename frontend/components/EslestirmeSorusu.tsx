"use client";

import { useState } from "react";
import type { PratikCevaplari, TidIcerik } from "@/backend/tipler";
import IsaretMedyasi from "./IsaretMedyasi";

type Eslestirmeler = PratikCevaplari["eslestirmeler"];

interface EslestirmeSorusuProps {
  kayitlar: TidIcerik[];
  bitince: (denemeler: Eslestirmeler) => void;
}

// Derste öğretilen videoları anlamlarıyla eşleştirme
export default function EslestirmeSorusu({ kayitlar, bitince }: EslestirmeSorusuProps) {
  const [seciliMedyaId, setSeciliMedyaId] = useState<string | null>(null);
  const [denemeler, setDenemeler] = useState<Eslestirmeler>([]);

  const eslesenIdler = denemeler
    .filter((d) => d.medyaId === d.metinId)
    .map((d) => d.medyaId);
  const sonDeneme = denemeler.at(-1);
  const sonDenemeYanlis = sonDeneme && sonDeneme.medyaId !== sonDeneme.metinId;
  const anlamlar = [...kayitlar].sort((a, b) => a.metin.localeCompare(b.metin, "tr"));

  const metinSec = (metinId: string) => {
    if (!seciliMedyaId) return;
    const yeniDenemeler = [...denemeler, { medyaId: seciliMedyaId, metinId }];
    setDenemeler(yeniDenemeler);
    setSeciliMedyaId(null);

    const dogruMu = seciliMedyaId === metinId;
    if (dogruMu && eslesenIdler.length + 1 === kayitlar.length) bitince(yeniDenemeler);
  };

  return (
    <div className="space-y-5">
      <h2 className="font-display text-2xl font-bold text-ink text-center">
        Videoları anlamlarıyla eşleştir
      </h2>

      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <div className="space-y-2.5">
          {kayitlar.map((kayit, sira) => {
            const eslesti = eslesenIdler.includes(kayit.id);
            return (
              <button
                key={kayit.id}
                type="button"
                aria-label={`${sira + 1}. video`}
                disabled={eslesti}
                onClick={() => setSeciliMedyaId(kayit.id)}
                className={`w-full h-24 sm:h-36 p-1.5 overflow-hidden flex items-center justify-center rounded-2xl border-2 border-b-4 transition ${
                  eslesti
                    ? "border-brand bg-brand-soft opacity-60"
                    : seciliMedyaId === kayit.id
                      ? "border-accent bg-accent-soft"
                      : "border-line bg-surface hover:border-brand"
                }`}
              >
                <span className="block h-full max-w-full aspect-video">
                  <IsaretMedyasi kayit={kayit} />
                </span>
              </button>
            );
          })}
        </div>

        <div className="space-y-2.5">
          {anlamlar.map((kayit) => {
            const eslesti = eslesenIdler.includes(kayit.id);
            return (
              <button
                key={kayit.id}
                type="button"
                disabled={eslesti || !seciliMedyaId}
                onClick={() => metinSec(kayit.id)}
                className={`w-full h-24 sm:h-36 px-2 rounded-2xl border-2 border-b-4 text-lg font-semibold transition ${
                  eslesti
                    ? "border-brand bg-brand-soft text-brand"
                    : "border-line bg-surface hover:border-brand text-ink disabled:hover:border-line"
                }`}
              >
                {kayit.metin}
              </button>
            );
          })}
        </div>
      </div>

      <p aria-live="polite" className="min-h-[1.5rem] text-center text-base font-semibold">
        {sonDenemeYanlis && !seciliMedyaId ? (
          <span className="text-accent">Bu ikisi eşleşmiyor, tekrar dene.</span>
        ) : (
          <span className="text-ink-muted">
            {seciliMedyaId ? "Şimdi anlamını seç." : "Önce bir videoya bas."}
          </span>
        )}
      </p>
    </div>
  );
}
