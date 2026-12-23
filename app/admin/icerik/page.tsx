import type { Metadata } from "next";
import Link from "next/link";
import { Check, Minus } from "lucide-react";
import { yoneticiGerekli } from "@/backend/dal";
import {
  tidOzetIstatistikGetir,
  tumTidIcerikleriniGetir,
} from "@/backend/tidIcerik";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "İçerik Durumu — HandLingo Yönetici",
  description: "Harf ve kelimelerin görsel ve video içerik durumlarını takip edin.",
};

export default async function AdminIcerikSayfasi() {
  await yoneticiGerekli();

  const icerikler = tumTidIcerikleriniGetir();
  const ozet = tidOzetIstatistikGetir();

  return (
    <div className="space-y-8">
      <div className="border-b border-line pb-5">
        <p className="text-xs font-medium uppercase tracking-widest text-ink-muted">
          İçerik Envanteri
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-ink">
          Harf ve Kelime Medya Durumu
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Merkezi <code>data/tid-content.json</code> dosyasındaki görsel ve video kayıtlarının anlık durumu.
        </p>
      </div>

      {/* Özet İstatistik Kartları */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-surface border border-line">
          <p className="text-xs text-ink-muted">Harfler (Video / Görsel)</p>
          <p className="mt-1 font-display text-2xl font-semibold text-ink">
            {ozet.harfVideo} / {ozet.harfGorsel}
            <span className="text-sm font-normal text-ink-muted">
              {" "}
              ({ozet.harfToplam} harf)
            </span>
          </p>
        </div>

        <div className="p-4 rounded-xl bg-surface border border-line">
          <p className="text-xs text-ink-muted">Kelimeler (Video / Görsel)</p>
          <p className="mt-1 font-display text-2xl font-semibold text-ink">
            {ozet.kelimeVideo} / {ozet.kelimeGorsel}
            <span className="text-sm font-normal text-ink-muted">
              {" "}
              ({ozet.kelimeToplam} kelime)
            </span>
          </p>
        </div>

        <div className="p-4 rounded-xl bg-surface border border-line">
          <p className="text-xs text-ink-muted">Eksik / İçerik Yok (Harf)</p>
          <p className="mt-1 font-display text-2xl font-semibold text-accent">
            {ozet.harfEksik}
          </p>
        </div>

        <div className="p-4 rounded-xl bg-surface border border-line">
          <p className="text-xs text-ink-muted">Eksik / İçerik Yok (Kelime)</p>
          <p className="mt-1 font-display text-2xl font-semibold text-accent">
            {ozet.kelimeEksik}
          </p>
        </div>
      </div>

      {/* İçerik Tablosu */}
      <div className="bg-surface rounded-xl border border-line overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface-muted border-b border-line text-xs font-medium text-ink-muted">
            <tr>
              <th className="py-3 px-4">Kayıt</th>
              <th className="py-3 px-4">Tür</th>
              <th className="py-3 px-4">Video</th>
              <th className="py-3 px-4">Görsel</th>
              <th className="py-3 px-4">Durum</th>
              <th className="py-3 px-4 text-right">Önizleme</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {icerikler.map((k) => (
              <tr key={k.id}>
                <td className="py-3 px-4 font-medium text-ink">{k.metin}</td>
                <td className="py-3 px-4 text-ink-muted">
                  {k.tur === "harf" ? "Harf" : "Kelime"}
                </td>
                <td className="py-3 px-4">
                  {k.video_url ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-brand">
                      <Check className="w-3.5 h-3.5" strokeWidth={2} />
                      <span>Var</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
                      <Minus className="w-3.5 h-3.5" strokeWidth={1.75} />
                      <span>Yok</span>
                    </span>
                  )}
                </td>
                <td className="py-3 px-4">
                  {k.gorsel_url ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-brand">
                      <Check className="w-3.5 h-3.5" strokeWidth={2} />
                      <span>Var</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
                      <Minus className="w-3.5 h-3.5" strokeWidth={1.75} />
                      <span>Yok</span>
                    </span>
                  )}
                </td>
                <td className="py-3 px-4">
                  <span
                    className={`px-2 py-0.5 rounded-md text-xs font-medium ${
                      k.durum === "tam"
                        ? "bg-brand-soft text-brand"
                        : "bg-accent-soft text-accent"
                    }`}
                  >
                    {k.durum === "tam"
                      ? "Tam"
                      : k.durum === "eksik"
                        ? "Eksik"
                        : "İçerik yok"}
                  </span>
                </td>
                <td className="py-3 px-4 text-right">
                  <Link
                    href={`/dersler/${k.id}`}
                    className="text-xs font-medium text-brand hover:underline"
                  >
                    Sayfayı Aç
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
