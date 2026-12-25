"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Gauge, Hand } from "lucide-react";
import type { TidIcerik } from "@/backend/tipler";
import Dugme from "./Dugme";

interface OgrenmeKartiProps {
  kayit: TidIcerik;
  devamEt: () => void;
}

// Yeni işaret iki aşamada öğretilir: önce izlenir, sonra karakterle birlikte yapılır
export default function OgrenmeKarti({ kayit, devamEt }: OgrenmeKartiProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [asama, setAsama] = useState<"izle" | "yap">("izle");
  const [yavas, setYavas] = useState<boolean>(false);

  useEffect(() => {
    if (videoRef.current) videoRef.current.playbackRate = yavas ? 0.5 : 1;
  }, [yavas]);

  const yapmayaGec = () => {
    setAsama("yap");
    setYavas(true);
  };

  return (
    <div className="space-y-5">
      <div className="text-center">
        <p className="text-base text-ink-muted">
          {asama === "izle" ? "Yeni işaret" : "Şimdi benimle birlikte yap"}
        </p>
        <h2 className="font-display text-4xl font-bold text-ink">{kayit.metin}</h2>
      </div>

      <div className="max-w-xl mx-auto">
        <video
          ref={videoRef}
          src={kayit.video_url ?? undefined}
          poster={kayit.gorsel_url ?? undefined}
          autoPlay
          loop
          muted
          playsInline
          aria-label={`${kayit.metin} işaretinin videosu`}
          className={`w-full aspect-video object-cover rounded-3xl border-4 bg-[#DDF1E6] transition-colors ${
            asama === "yap" ? "border-sun" : "border-brand-soft"
          }`}
        />
      </div>

      <button
        type="button"
        aria-pressed={yavas}
        onClick={() => setYavas(!yavas)}
        className={`mx-auto flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold transition-colors ${
          yavas ? "bg-sun text-[#17302A]" : "bg-surface-muted text-ink hover:bg-brand-soft"
        }`}
      >
        <Gauge className="w-4 h-4" strokeWidth={2} />
        <span>{yavas ? "Yavaş" : "Yavaşlat"}</span>
      </button>

      <p className="max-w-md mx-auto text-center text-base text-ink-muted">
        {asama === "izle"
          ? kayit.aciklama.split(". ")[0].replace(/\.$/, "")
          : "Videoyu yavaşlattım. Birkaç kez tekrar et."}
      </p>

      <div className="flex justify-center">
        {asama === "izle" ? (
          <Dugme onClick={yapmayaGec} className="w-full sm:w-auto">
            <Hand className="w-5 h-5" strokeWidth={2} />
            <span>Ben de yapayım</span>
          </Dugme>
        ) : (
          <Dugme renk="vurgu" onClick={devamEt} className="w-full sm:w-auto">
            <Check className="w-5 h-5" strokeWidth={2.5} />
            <span>Yaptım, sorulara geç</span>
            <ArrowRight className="w-5 h-5" strokeWidth={2} />
          </Dugme>
        )}
      </div>
    </div>
  );
}
