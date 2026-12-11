import { Award, Check, Flame, Lock, Target, Trophy, Zap } from "lucide-react";
import { Rozet, RozetKosulTipi } from "@/backend/tipler";

interface RozetKartiProps {
  rozet: Rozet;
  kazanildiMi: boolean;
}

function RozetIkonu({ tip }: { tip: RozetKosulTipi }) {
  const sinif = "w-5 h-5";
  switch (tip) {
    case "dersSayisi":
      return <Award className={sinif} strokeWidth={1.75} />;
    case "hatasizOturum":
      return <Target className={sinif} strokeWidth={1.75} />;
    case "gunlukSeri":
      return <Flame className={sinif} strokeWidth={1.75} />;
    case "gorevSayisi":
      return <Trophy className={sinif} strokeWidth={1.75} />;
    case "toplamXp":
      return <Zap className={sinif} strokeWidth={1.75} />;
  }
}

export default function RozetKarti({ rozet, kazanildiMi }: RozetKartiProps) {
  return (
    <div
      className={`p-5 rounded-xl border transition-colors ${
        kazanildiMi
          ? "bg-surface border-brand"
          : "bg-surface-muted/60 border-line opacity-75"
      }`}
    >
      <div className="flex items-center justify-between">
        <span
          className={`w-10 h-10 rounded-lg inline-flex items-center justify-center ${
            kazanildiMi
              ? "bg-brand-soft text-brand"
              : "bg-surface text-ink-muted border border-line"
          }`}
        >
          <RozetIkonu tip={rozet.kosulTipi} />
        </span>

        {kazanildiMi ? (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-brand-soft text-brand">
            <Check className="w-3 h-3" strokeWidth={2} />
            <span>Kazanıldı</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-surface text-ink-muted border border-line">
            <Lock className="w-3 h-3" strokeWidth={1.75} />
            <span>Kilitli</span>
          </span>
        )}
      </div>

      <h3 className="mt-4 font-display text-base font-semibold text-ink">
        {rozet.ad}
      </h3>
      <p className="mt-1 text-sm text-ink-muted">{rozet.aciklama}</p>
      <p className="mt-3 pt-3 border-t border-line text-xs text-ink-muted">
        Koşul: {rozet.kosulMetni}
      </p>
    </div>
  );
}
