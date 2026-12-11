import Link from "next/link";
import { ArrowRight, Check, Hand, Image as ImageIcon, Video } from "lucide-react";
import { TidIcerik } from "@/backend/tipler";

interface DersKartiProps {
  icerik: TidIcerik;
  tamamlandiMi?: boolean;
}

const ZORLUK_XP: Record<TidIcerik["zorluk"], number> = {
  kolay: 25,
  orta: 35,
  zor: 45,
};

export default function DersKarti({ icerik, tamamlandiMi = false }: DersKartiProps) {
  const xp = ZORLUK_XP[icerik.zorluk];

  return (
    <Link
      href={`/dersler/${icerik.id}`}
      className="group flex flex-col justify-between p-5 bg-surface rounded-xl border border-line hover:border-brand transition-colors"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          {icerik.gorsel_url ? (
            <img
              src={icerik.gorsel_url}
              alt={`${icerik.metin} el şekli`}
              loading="lazy"
              className="w-11 h-11 rounded-lg border border-line bg-white p-1 object-contain"
            />
          ) : (
            <div className="w-11 h-11 rounded-lg bg-brand-soft text-brand inline-flex items-center justify-center font-display text-lg font-semibold">
              {icerik.tur === "harf" ? (
                icerik.metin
              ) : (
                <Hand className="w-5 h-5" strokeWidth={1.75} />
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-1.5">
            <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-surface-muted text-ink-muted">
              {icerik.tur === "harf" ? "Harf" : "Kelime"}
            </span>
            {tamamlandiMi && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-brand-soft text-brand">
                <Check className="w-3 h-3" strokeWidth={2} />
                <span>Bitti</span>
              </span>
            )}
          </div>
        </div>

        <h3 className="mt-4 font-display text-lg font-semibold text-ink">
          {icerik.metin}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-muted line-clamp-2">
          {icerik.aciklama}
        </p>

        <div className="mt-3 flex items-center gap-3 text-xs text-ink-muted">
          <span className="inline-flex items-center gap-1">
            <Video className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>{icerik.video_url ? "Video var" : "Video yok"}</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <ImageIcon className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>{icerik.gorsel_url ? "Görsel var" : "Görsel yok"}</span>
          </span>
        </div>
      </div>

      <div className="mt-5 pt-3.5 border-t border-line flex items-center justify-between text-xs font-medium">
        <span className="text-accent">+{xp} XP</span>
        <span className="inline-flex items-center gap-1 text-ink-muted group-hover:text-ink transition-colors">
          <span>İncele</span>
          <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
        </span>
      </div>
    </Link>
  );
}
