"use client";

import { Check, Target } from "lucide-react";
import { Gorev } from "@/backend/tipler";

interface GorevKartiProps {
  gorev: Gorev;
  onOdulAl: (gorevId: string) => void;
}

export default function GorevKarti({ gorev, onOdulAl }: GorevKartiProps) {
  const oran = Math.min(
    100,
    Math.round((gorev.mevcutIlerleme / gorev.hedefSayi) * 100)
  );
  const odulAlinabilir =
    gorev.mevcutIlerleme >= gorev.hedefSayi && !gorev.tamamlandiMi;

  return (
    <div className="p-5 bg-surface rounded-xl border border-line">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-lg bg-surface-muted text-brand inline-flex items-center justify-center">
            <Target className="w-5 h-5" strokeWidth={1.75} />
          </span>
          <div>
            <h3 className="font-display text-base font-semibold text-ink">
              {gorev.baslik}
            </h3>
            <p className="text-xs text-ink-muted">Son Tarih: {gorev.sonTarih}</p>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-md text-xs font-medium bg-accent-soft text-accent">
          +{gorev.xpOdulu} XP
        </span>
      </div>

      <p className="mt-3 text-sm text-ink-muted">{gorev.aciklama}</p>

      <div className="mt-4">
        <div className="flex items-center justify-between text-xs text-ink-muted mb-1.5">
          <span>İlerleme</span>
          <span>
            {gorev.mevcutIlerleme} / {gorev.hedefSayi}
          </span>
        </div>
        <div className="w-full h-2 bg-surface-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-brand rounded-full transition-all"
            style={{ width: `${oran}%` }}
          />
        </div>
      </div>

      <div className="mt-4 flex justify-end">
        {gorev.tamamlandiMi ? (
          <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-brand-soft text-brand">
            <Check className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Ödül Alındı</span>
          </span>
        ) : (
          <button
            type="button"
            disabled={!odulAlinabilir}
            onClick={() => onOdulAl(gorev.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              odulAlinabilir
                ? "bg-brand hover:bg-brand-hover text-[#FAF7F2]"
                : "bg-surface-muted text-ink-muted cursor-not-allowed"
            }`}
          >
            {odulAlinabilir ? "Ödülü Al" : "Devam Ediyor"}
          </button>
        )}
      </div>
    </div>
  );
}
