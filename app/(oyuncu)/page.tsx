import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Award, Flame, Trophy, Zap } from "lucide-react";
import { hazirTidIcerikleriniGetir, tumTidIcerikleriniGetir } from "@/backend/tidIcerik";
import DersKarti from "@/frontend/components/DersKarti";
import HeroKartIllustrasyon from "@/frontend/components/HeroKartIllustrasyon";

export const metadata: Metadata = {
  title: "Ana Sayfa — HandLingo",
  description:
    "Türk İşaret Dili öğrenme yolculuğuna aşamalı harf dersleri ve oyunlaştırma ile başla.",
};

export default function AnaSayfa() {
  const hazirlar = hazirTidIcerikleriniGetir();
  const oneCikanlar = (hazirlar.length > 0 ? hazirlar : tumTidIcerikleriniGetir()).slice(0, 3);

  return (
    <div className="space-y-16">
      {/* Hero Bölümü — Tek düz marka rengi + asimetrik 7/5 yerleşim */}
      <section className="rounded-xl bg-[#134E4A] text-[#FAF7F2] border border-[#0F3F3C] p-8 md:p-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-medium uppercase tracking-widest text-[#FAF7F2]/70">
              Türk İşaret Dili · Aşamalı Öğrenme
            </p>
            <h1 className="font-display text-3xl md:text-5xl font-semibold leading-[1.15] tracking-tight text-[#FAF7F2]">
              İşaret dilini harf harf öğren,{" "}
              <span className="text-[#F07D47]">XP Kazan</span> ve seviye atla.
            </h1>
            <p className="max-w-lg text-sm md:text-base leading-relaxed text-[#FAF7F2]/80">
              Kısa ve net derslerle TİD alfabesini kavra, etkileşimli pratiklerle
              pekiştir ve günlük serini koruyarak sıralamada yüksel.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Link
                href="/dersler"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-[#FAF7F2] text-sm font-medium transition-colors"
              >
                <span>Öğrenmeye Başla</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </Link>
              <Link
                href="/liderlik"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#FAF7F2]/30 hover:bg-[#FAF7F2]/10 text-[#FAF7F2] text-sm font-medium transition-colors"
              >
                <span>Liderlik Tablosu</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <HeroKartIllustrasyon />
          </div>
        </div>
      </section>

      {/* Asimetrik Oyunlaştırma Özeti — Şablon 3 eşit kutu yerine 4/8 editoryal düzen */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-4 space-y-3">
          <p className="text-xs font-medium uppercase tracking-widest text-accent">
            Nasıl Çalışır
          </p>
          <h2 className="font-display text-2xl md:text-3xl font-semibold tracking-tight text-ink">
            Düzenli pratik için sade oyunlaştırma
          </h2>
          <p className="text-sm leading-relaxed text-ink-muted">
            Her tamamladığın ders ve görev sunucuda doğrulanır; puan, seviye ve
            rozetlerin otomatik olarak güncellenir.
          </p>
        </div>

        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-5 rounded-xl bg-surface border border-line">
            <div className="w-9 h-9 rounded-lg bg-brand-soft text-brand inline-flex items-center justify-center">
              <Zap className="w-4 h-4" strokeWidth={1.75} />
            </div>
            <h3 className="mt-4 font-display text-base font-semibold text-ink">
              Puan ve 6 Seviye
            </h3>
            <p className="mt-1 text-sm text-ink-muted">
              Derslerden, hatasız pratiklerden ve görevlerden XP toplayarak
              Çırak İşaretçi&apos;den Şampiyon&apos;a ilerle.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-surface border border-line">
            <div className="w-9 h-9 rounded-lg bg-accent-soft text-accent inline-flex items-center justify-center">
              <Flame className="w-4 h-4" strokeWidth={1.75} />
            </div>
            <h3 className="mt-4 font-display text-base font-semibold text-ink">
              Günlük Seri (Streak)
            </h3>
            <p className="mt-1 text-sm text-ink-muted">
              Her gün en az bir ders veya pratik tamamlayarak serini sürdür ve
              ekstra seri bonusu kazan.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-surface border border-line">
            <div className="w-9 h-9 rounded-lg bg-brand-soft text-brand inline-flex items-center justify-center">
              <Award className="w-4 h-4" strokeWidth={1.75} />
            </div>
            <h3 className="mt-4 font-display text-base font-semibold text-ink">
              Otomatik Rozetler
            </h3>
            <p className="mt-1 text-sm text-ink-muted">
              İlk Adım, Alfabe Kaşifi ve Hatasız Usta gibi başarımlar
              koşullarını sağladığında otomatik açılır.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-surface border border-line">
            <div className="w-9 h-9 rounded-lg bg-brand-soft text-brand inline-flex items-center justify-center">
              <Trophy className="w-4 h-4" strokeWidth={1.75} />
            </div>
            <h3 className="mt-4 font-display text-base font-semibold text-ink">
              Haftalık ve Genel Sıralama
            </h3>
            <p className="mt-1 text-sm text-ink-muted">
              Liderlik tablosunda hem haftalık performansını hem de tüm
              zamanlardaki sıranı takip et.
            </p>
          </div>
        </div>
      </section>

      {/* Başlangıç Dersleri */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-ink-muted">
              Müfredat
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-ink">
              Başlangıç Dersleri
            </h2>
          </div>
          <Link
            href="/dersler"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline"
          >
            <span>Tüm Dersler</span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {oneCikanlar.map((icerik) => (
            <DersKarti key={icerik.id} icerik={icerik} />
          ))}
        </div>
      </section>
    </div>
  );
}
