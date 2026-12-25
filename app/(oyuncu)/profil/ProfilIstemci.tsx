"use client";

import { Award, Flame, Hand, Zap } from "lucide-react";
import { useOturum } from "@/frontend/components/OturumSaglayici";
import RozetKarti from "@/frontend/components/RozetKarti";
import { seviyeHesapla } from "@/backend/oyunlastirma";
import type { Rozet } from "@/backend/tipler";

interface ProfilIstemciProps {
  tamamlananGorevler: { id: number; baslik: string; xp: number }[];
  rozetler: Rozet[];
  kazanilanRozetIdleri: number[];
}

export default function ProfilIstemci({
  tamamlananGorevler,
  rozetler,
  kazanilanRozetIdleri,
}: ProfilIstemciProps) {
  const { oyuncu } = useOturum();
  if (!oyuncu) return null;

  const seviye = seviyeHesapla(oyuncu.toplamXp);

  return (
    <div className="space-y-10">
      <section className="p-6 md:p-8 bg-surface rounded-xl border border-line">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
          <div>
            <h2 className="font-display text-2xl font-semibold text-ink">
              {oyuncu.ad}
            </h2>
            <p className="text-sm text-ink-muted">{oyuncu.email}</p>
          </div>
          <span className="px-3 py-1 rounded-lg bg-brand-soft text-brand text-xs font-medium">
            Seviye {seviye.seviye} · {seviye.unvan}
          </span>
        </div>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-lg bg-surface-muted border border-line">
            <div className="flex items-center gap-1.5 text-xs text-ink-muted">
              <Zap className="w-3.5 h-3.5 text-brand" strokeWidth={1.75} />
              <span>Toplam Puan</span>
            </div>
            <p className="mt-1.5 font-display text-2xl font-semibold text-ink">
              {oyuncu.toplamXp} XP
            </p>
          </div>

          <div className="p-4 rounded-lg bg-surface-muted border border-line">
            <div className="flex items-center gap-1.5 text-xs text-ink-muted">
              <Award className="w-3.5 h-3.5 text-brand" strokeWidth={1.75} />
              <span>Tamamlanan Ders</span>
            </div>
            <p className="mt-1.5 font-display text-2xl font-semibold text-ink">
              {oyuncu.tamamlananDersler.length}
            </p>
          </div>

          <div className="p-4 rounded-lg bg-surface-muted border border-line">
            <div className="flex items-center gap-1.5 text-xs text-ink-muted">
              <Hand className="w-3.5 h-3.5 text-brand" strokeWidth={1.75} />
              <span>Öğrenilen İşaret</span>
            </div>
            <p className="mt-1.5 font-display text-2xl font-semibold text-ink">
              {oyuncu.ogrenilenIsaretler.length}
            </p>
          </div>

          <div className="p-4 rounded-lg bg-surface-muted border border-line">
            <div className="flex items-center gap-1.5 text-xs text-ink-muted">
              <Flame className="w-3.5 h-3.5 text-accent" strokeWidth={1.75} />
              <span>Günlük Seri</span>
            </div>
            <p className="mt-1.5 font-display text-2xl font-semibold text-ink">
              {oyuncu.gunlukSeri} Gün
            </p>
          </div>
        </div>

        <div className="mt-6">
          <div className="flex items-center justify-between text-xs font-medium text-ink-muted mb-2">
            <span>Seviye {seviye.seviye} İlerlemesi</span>
            <span>
              {seviye.sonrakiSeviyeXp !== null
                ? `Sonraki seviyeye ${seviye.kalanXp} XP kaldı`
                : "En yüksek seviyeye ulaştın"}
            </span>
          </div>
          <div className="w-full h-2.5 bg-surface-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-brand rounded-full transition-all"
              style={{ width: `${seviye.yuzde}%` }}
            />
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-xl font-semibold text-ink">
          Rozetler
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {rozetler.map((rozet) => (
            <RozetKarti
              key={rozet.id}
              rozet={rozet}
              kazanildiMi={kazanilanRozetIdleri.includes(rozet.id)}
            />
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-xl font-semibold text-ink">
          Tamamlanan Görevler
        </h2>
        <div className="bg-surface rounded-xl border border-line divide-y divide-line">
          {tamamlananGorevler.length === 0 ? (
            <p className="p-5 text-sm text-ink-muted">
              Henüz tamamlanan görev bulunmuyor.
            </p>
          ) : (
            tamamlananGorevler.map((gorev) => (
              <div
                key={gorev.id}
                className="p-4 md:px-5 flex items-center justify-between gap-4"
              >
                <p className="text-sm font-medium text-ink">{gorev.baslik}</p>
                <span className="text-sm font-semibold text-accent">
                  +{gorev.xp} XP
                </span>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-xl font-semibold text-ink">
          Puan Geçmişi
        </h2>
        <div className="bg-surface rounded-xl border border-line divide-y divide-line">
          {oyuncu.puanGecmisi.length === 0 ? (
            <p className="p-5 text-sm text-ink-muted">
              Henüz puan kaydı bulunmuyor.
            </p>
          ) : (
            oyuncu.puanGecmisi.map((kayit) => (
              <div
                key={kayit.id}
                className="p-4 md:px-5 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="text-sm font-medium text-ink">{kayit.eylem}</p>
                  <p className="text-xs text-ink-muted">{kayit.tarih}</p>
                </div>
                <span className="text-sm font-semibold text-accent">
                  +{kayit.xp} XP
                </span>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
