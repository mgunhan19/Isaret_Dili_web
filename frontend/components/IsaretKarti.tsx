"use client";

import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { TidIcerik } from "@/backend/tipler";

interface IsaretKartiProps {
  icerik: TidIcerik;
  ogrenildiMi?: boolean;
}

// Üzerine gelince (veya klavyeyle seçilince) resmin yerine işaret videosu oynar
export default function IsaretKarti({ icerik, ogrenildiMi = false }: IsaretKartiProps) {
  const [oynuyor, setOynuyor] = useState<boolean>(false);

  return (
    <Link
      href={`/sozluk/${icerik.id}`}
      onMouseEnter={() => setOynuyor(true)}
      onMouseLeave={() => setOynuyor(false)}
      onFocus={() => setOynuyor(true)}
      onBlur={() => setOynuyor(false)}
      className="block overflow-hidden rounded-3xl border-2 border-b-4 border-line bg-surface hover:border-brand hover:-translate-y-1 transition"
    >
      <span className="block aspect-square bg-[#DDF1E6]">
        {oynuyor && icerik.video_url ? (
          <video
            src={icerik.video_url}
            poster={icerik.gorsel_url ?? undefined}
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover"
          />
        ) : icerik.gorsel_url ? (
          <img
            src={icerik.gorsel_url}
            alt=""
            loading="lazy"
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="w-full h-full flex flex-col items-center justify-center gap-1 text-[#17302A]">
            {icerik.tur === "harf" && (
              <span className="font-display text-5xl font-bold">{icerik.metin}</span>
            )}
            <span className="text-sm">Yakında</span>
          </span>
        )}
      </span>
      <span className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
        <span className="font-display text-lg font-bold text-ink">{icerik.metin}</span>
        {ogrenildiMi && (
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-brand">
            <Check className="w-4 h-4" strokeWidth={3} />
            <span>Öğrendin</span>
          </span>
        )}
      </span>
    </Link>
  );
}
