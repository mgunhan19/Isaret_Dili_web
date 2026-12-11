"use client";

import { useEffect, useRef, useState } from "react";
import { Gauge, ImageOff, Pause, Play, VideoOff } from "lucide-react";
import { TidIcerik } from "@/backend/tipler";

interface TidMedyaOynaticiProps {
  icerik: TidIcerik;
}

export default function TidMedyaOynatici({ icerik }: TidMedyaOynaticiProps) {
  const kapsayiciRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [gorunurMu, setGorunurMu] = useState<boolean>(false);
  const [videoHazir, setVideoHazir] = useState<boolean>(false);
  const [videoHatasi, setVideoHatasi] = useState<boolean>(false);
  const [oynuyor, setOynuyor] = useState<boolean>(true);
  const [yavasMod, setYavasMod] = useState<boolean>(false);

  // Lazy-load: video yalnızca ekrana girdiğinde yüklenir
  useEffect(() => {
    const eleman = kapsayiciRef.current;
    if (!eleman) return;

    const gozlemci = new IntersectionObserver(
      (girdiler) => {
        if (girdiler[0]?.isIntersecting) {
          setGorunurMu(true);
          gozlemci.disconnect();
        }
      },
      { rootMargin: "120px" }
    );

    gozlemci.observe(eleman);
    return () => gozlemci.disconnect();
  }, []);

  // Yavaş oynatma (0.5x / 1x) senkronizasyonu
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = yavasMod ? 0.5 : 1;
    }
  }, [yavasMod, videoHazir]);

  const oynatDuraklat = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setOynuyor(true);
    } else {
      v.pause();
      setOynuyor(false);
    }
  };

  const videoKullanilabilir = Boolean(icerik.video_url) && !videoHatasi;
  const aciklamaId = `tid-aciklama-${icerik.id}`;

  return (
    <div ref={kapsayiciRef} className="space-y-4">
      {/* Üst Alan: Video Oynatıcı (yoksa görsele fallback) */}
      <div className="rounded-xl border border-line bg-surface-muted overflow-hidden">
        {videoKullanilabilir ? (
          <div className="relative">
            {!videoHazir && (
              <div
                aria-label="Video yükleniyor"
                className="w-full aspect-video bg-surface-muted animate-pulse flex items-center justify-center text-xs text-ink-muted"
              >
                Video yükleniyor...
              </div>
            )}

            <video
              ref={videoRef}
              src={gorunurMu ? icerik.video_url ?? undefined : undefined}
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
              aria-describedby={aciklamaId}
              onLoadedData={() => setVideoHazir(true)}
              onError={() => setVideoHatasi(true)}
              className={`w-full aspect-video object-contain bg-[#0F1F1A] ${
                videoHazir ? "block" : "hidden"
              }`}
            />

            {/* Sade kontrol çubuğu: Oynat/Duraklat + Yavaş Oynat (0.5x) */}
            <div className="px-4 py-2.5 bg-surface border-t border-line flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-ink-muted">
                {icerik.metin} — işaret videosu (sessiz döngü)
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={oynatDuraklat}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-line bg-surface hover:bg-surface-muted text-xs font-medium text-ink transition-colors"
                >
                  {oynuyor ? (
                    <>
                      <Pause className="w-3.5 h-3.5" strokeWidth={1.75} />
                      <span>Duraklat</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" strokeWidth={1.75} />
                      <span>Oynat</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setYavasMod((onceki) => !onceki)}
                  aria-pressed={yavasMod}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                    yavasMod
                      ? "bg-accent border-accent text-[#FAF7F2]"
                      : "bg-surface border-line text-ink hover:bg-surface-muted"
                  }`}
                >
                  <Gauge className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>{yavasMod ? "Yavaş (0.5x)" : "Yavaş Oynat (0.5x)"}</span>
                </button>
              </div>
            </div>
          </div>
        ) : icerik.gorsel_url ? (
          <div className="p-6 flex flex-col items-center justify-center text-center gap-3">
            <img
              src={icerik.gorsel_url}
              alt={`${icerik.metin} Türk İşaret Dili el şekli görseli`}
              loading="lazy"
              className="w-32 h-32 object-contain rounded-lg border border-line bg-white p-2"
            />
            <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
              <VideoOff className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Bu kayıt için video bulunamadı, sabit görsel gösteriliyor.</span>
            </span>
          </div>
        ) : (
          <div className="p-8 flex flex-col items-center justify-center text-center gap-2 text-ink-muted">
            <ImageOff className="w-6 h-6" strokeWidth={1.75} />
            <p className="text-sm font-medium text-ink">İçerik yok</p>
            <p className="text-xs">
              Bu kayıt için TİD sözlüğünde görsel veya video bulunamadı.
            </p>
          </div>
        )}
      </div>

      {/* Alt Alan: Sabit El Şekli Görseli + Kısa Açıklama */}
      <div className="p-4 rounded-xl border border-line bg-surface flex flex-col sm:flex-row items-start sm:items-center gap-4">
        {icerik.gorsel_url ? (
          <img
            src={icerik.gorsel_url}
            alt={`${icerik.metin} için temel el şekli`}
            loading="lazy"
            className="w-20 h-20 rounded-lg border border-line bg-white p-1.5 object-contain shrink-0"
          />
        ) : (
          <div className="w-20 h-20 rounded-lg border border-line bg-surface-muted flex items-center justify-center text-xs text-ink-muted shrink-0">
            Görsel yok
          </div>
        )}

        <div id={aciklamaId} className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">
            El Şekli ve Konum Açıklaması
          </p>
          <p className="text-sm leading-relaxed text-ink">{icerik.aciklama}</p>
        </div>
      </div>
    </div>
  );
}
