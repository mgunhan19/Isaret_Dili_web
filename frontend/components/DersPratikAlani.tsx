"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { TidIcerik } from "@/backend/tipler";
import { useOturum } from "./OturumSaglayici";

interface DersPratikAlaniProps {
  hedef: TidIcerik;
  secenekler: TidIcerik[];
  eslestirmeKayitlari: TidIcerik[];
}

export default function DersPratikAlani({
  hedef,
  secenekler,
  eslestirmeKayitlari,
}: DersPratikAlaniProps) {
  const { oyuncu, dersTamamla } = useOturum();

  // Adım 1: Medyadan doğru harf/kelimeyi seçme quizi
  // Adım 2: Görsel - metin eşleştirme
  const [asama, setAsama] = useState<"quiz" | "eslestirme" | "sonuc">("quiz");
  const [secilenId, setSecilenId] = useState<string | null>(null);
  const [quizKontrolEdildi, setQuizKontrolEdildi] = useState<boolean>(false);
  const [quizDogruMu, setQuizDogruMu] = useState<boolean>(false);

  // Eşleştirme durumu
  const [seciliMedyaId, setSeciliMedyaId] = useState<string | null>(null);
  const [eslesenIdler, setEslesenIdler] = useState<string[]>([]);
  const [eslestirmeHatasi, setEslestirmeHatasi] = useState<boolean>(false);

  const [kazanilanXp, setKazanilanXp] = useState<number>(0);

  if (!hedef.video_url && !hedef.gorsel_url) {
    return (
      <div className="p-6 bg-surface rounded-xl border border-line text-sm text-ink-muted">
        Bu kayıt için görsel veya video içeriği henüz bulunmadığından pratik
        alıştırması devre dışı.
      </div>
    );
  }

  if (!oyuncu) {
    return (
      <div className="p-6 bg-surface rounded-xl border border-line flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-ink-muted">
          Pratik yapıp XP kazanmak için giriş yapmalısın.
        </p>
        <Link
          href="/giris"
          className="px-5 py-2.5 rounded-lg bg-brand hover:bg-brand-hover text-[#FAF7F2] text-sm font-medium transition-colors"
        >
          Giriş Yap
        </Link>
      </div>
    );
  }

  const quiziKontrolEt = () => {
    if (!secilenId) return;
    const dogru = secilenId === hedef.id;
    setQuizDogruMu(dogru);
    setQuizKontrolEdildi(true);
  };

  const eslestirmeyeGec = () => {
    if (eslestirmeKayitlari.length >= 2) {
      setAsama("eslestirme");
    } else {
      const xp = dersTamamla(hedef.id, hedef.metin, quizDogruMu);
      setKazanilanXp(xp);
      setAsama("sonuc");
    }
  };

  const metinSec = (metinId: string) => {
    if (!seciliMedyaId || eslesenIdler.includes(metinId)) return;

    if (seciliMedyaId === metinId) {
      const yeniEslesenler = [...eslesenIdler, metinId];
      setEslesenIdler(yeniEslesenler);
      setSeciliMedyaId(null);

      if (yeniEslesenler.length === eslestirmeKayitlari.length) {
        const hatasiz = quizDogruMu && !eslestirmeHatasi;
        const xp = dersTamamla(hedef.id, hedef.metin, hatasiz);
        setKazanilanXp(xp);
        setAsama("sonuc");
      }
    } else {
      setEslestirmeHatasi(true);
      setSeciliMedyaId(null);
    }
  };

  if (asama === "sonuc") {
    const hatasiz = quizDogruMu && !eslestirmeHatasi;
    return (
      <div className="p-8 bg-surface rounded-xl border border-brand text-center">
        <div className="w-12 h-12 mx-auto rounded-lg bg-brand-soft text-brand inline-flex items-center justify-center">
          <CheckCircle2 className="w-6 h-6" strokeWidth={1.75} />
        </div>
        <h3 className="mt-4 font-display text-2xl font-semibold text-ink">
          {hedef.metin} Pratiği Tamamlandı
        </h3>
        <p className="mt-2 text-sm text-ink-muted">
          {hatasiz
            ? "Tüm alıştırmaları hatasız tamamladın (+10 XP bonus)."
            : "Alıştırmayı tamamladın, tekrar ederek pekiştirebilirsin."}
        </p>
        <p className="mt-2 font-display text-xl font-semibold text-accent">
          +{kazanilanXp} XP
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/dersler"
            className="px-5 py-2.5 rounded-lg bg-brand hover:bg-brand-hover text-[#FAF7F2] text-sm font-medium transition-colors"
          >
            Derslere Dön
          </Link>
          <Link
            href="/profil"
            className="px-5 py-2.5 rounded-lg border border-line bg-surface hover:bg-surface-muted text-ink text-sm font-medium transition-colors"
          >
            Profili İncele
          </Link>
        </div>
      </div>
    );
  }

  if (asama === "eslestirme") {
    const tersSirali = [...eslestirmeKayitlari].reverse();

    return (
      <div className="p-6 bg-surface rounded-xl border border-line space-y-5">
        <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
          <span>EŞLEŞTİRME ALIŞTIRMASI</span>
          <span>
            {eslesenIdler.length} / {eslestirmeKayitlari.length} eşleşti
          </span>
        </div>

        <h3 className="font-display text-lg font-semibold text-ink">
          Soldaki işaret görselini sağdaki doğru karşılığıyla eşleştir
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2.5">
            {eslestirmeKayitlari.map((kayit) => {
              const eslesti = eslesenIdler.includes(kayit.id);
              const secili = seciliMedyaId === kayit.id;
              return (
                <button
                  key={kayit.id}
                  type="button"
                  disabled={eslesti}
                  onClick={() => setSeciliMedyaId(kayit.id)}
                  className={`w-full p-3 rounded-lg border flex items-center justify-center transition-colors ${
                    eslesti
                      ? "border-brand bg-brand-soft opacity-60"
                      : secili
                        ? "border-accent bg-accent-soft"
                        : "border-line bg-surface hover:border-brand"
                  }`}
                >
                  {kayit.gorsel_url ? (
                    <img
                      src={kayit.gorsel_url}
                      alt="Eşleştirilecek işaret görseli"
                      className="w-16 h-16 object-contain rounded bg-white p-1"
                    />
                  ) : kayit.video_url ? (
                    <video
                      src={kayit.video_url}
                      autoPlay
                      loop
                      muted
                      playsInline
                      preload="metadata"
                      className="w-28 h-16 object-contain rounded bg-[#0F1F1A]"
                    />
                  ) : null}
                </button>
              );
            })}
          </div>

          <div className="space-y-2.5">
            {tersSirali.map((kayit) => {
              const eslesti = eslesenIdler.includes(kayit.id);
              return (
                <button
                  key={kayit.id}
                  type="button"
                  disabled={eslesti || !seciliMedyaId}
                  onClick={() => metinSec(kayit.id)}
                  className={`w-full h-[88px] px-4 rounded-lg border text-sm font-medium transition-colors ${
                    eslesti
                      ? "border-brand bg-brand-soft text-brand"
                      : "border-line bg-surface hover:border-brand text-ink disabled:opacity-60"
                  }`}
                >
                  {kayit.metin}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-surface rounded-xl border border-line space-y-5">
      <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
        <span>PRATİK QUİZ</span>
        <span>Adım 1 / {eslestirmeKayitlari.length >= 2 ? 2 : 1}</span>
      </div>

      <h3 className="font-display text-lg font-semibold text-ink">
        Aşağıdaki işaret hangi {hedef.tur === "harf" ? "harfi" : "kelimeyi"} göstermektedir?
      </h3>

      <div className="rounded-lg border border-line bg-surface-muted overflow-hidden flex items-center justify-center p-3">
        {hedef.video_url ? (
          <video
            src={hedef.video_url}
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            aria-label="Quiz işaret videosu"
            className="w-full max-w-sm aspect-video object-contain rounded bg-[#0F1F1A]"
          />
        ) : hedef.gorsel_url ? (
          <img
            src={hedef.gorsel_url}
            alt="Quiz işaret görseli"
            className="w-32 h-32 object-contain rounded bg-white p-2"
          />
        ) : null}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {secenekler.map((secenek) => {
          const secili = secilenId === secenek.id;
          const dogruSecenek = secenek.id === hedef.id;

          let stil = "border-line bg-surface hover:border-brand text-ink";
          if (quizKontrolEdildi) {
            if (dogruSecenek) {
              stil = "border-brand bg-brand-soft text-brand";
            } else if (secili) {
              stil = "border-accent bg-accent-soft text-accent";
            }
          } else if (secili) {
            stil = "border-brand bg-brand-soft text-brand";
          }

          return (
            <button
              key={secenek.id}
              type="button"
              disabled={quizKontrolEdildi}
              onClick={() => setSecilenId(secenek.id)}
              className={`w-full text-left p-3.5 rounded-lg border text-sm font-medium transition-colors ${stil}`}
            >
              {secenek.metin}
            </button>
          );
        })}
      </div>

      <div className="flex justify-end">
        {!quizKontrolEdildi ? (
          <button
            type="button"
            disabled={!secilenId}
            onClick={quiziKontrolEt}
            className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              secilenId
                ? "bg-brand hover:bg-brand-hover text-[#FAF7F2]"
                : "bg-surface-muted text-ink-muted cursor-not-allowed"
            }`}
          >
            Kontrol Et
          </button>
        ) : (
          <button
            type="button"
            onClick={eslestirmeyeGec}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-[#FAF7F2] text-sm font-medium transition-colors"
          >
            <span>
              {eslestirmeKayitlari.length >= 2 ? "Eşleştirmeye Geç" : "Dersi Bitir"}
            </span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
          </button>
        )}
      </div>
    </div>
  );
}
