import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import {
  hazirTidIcerikleriniGetir,
  tidIcerikGetir,
} from "@/backend/tidIcerik";
import TidMedyaOynatici from "@/frontend/components/TidMedyaOynatici";
import DersPratikAlani from "@/frontend/components/DersPratikAlani";

export const dynamic = "force-dynamic";

export default async function DersDetaySayfasi({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const icerik = tidIcerikGetir(id);

  if (!icerik) {
    notFound();
  }

  // Quiz ve eşleştirme için yalnızca merkezi veri dosyasındaki hazır kayıtlar kullanılır
  const hazirDigerleri = hazirTidIcerikleriniGetir().filter(
    (k) => k.id !== icerik.id
  );
  const ayniTurDigerleri = hazirDigerleri.filter((k) => k.tur === icerik.tur);
  const kaynakHavuz =
    ayniTurDigerleri.length >= 3 ? ayniTurDigerleri : hazirDigerleri;

  const secenekler = [icerik, ...kaynakHavuz.slice(0, 3)];
  const eslestirmeKayitlari = [icerik, ...kaynakHavuz.slice(0, 2)].filter(
    (k) => k.gorsel_url || k.video_url
  );

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <Link
        href="/dersler"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink transition-colors"
      >
        <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
        <span>Tüm Derslere Dön</span>
      </Link>

      <div className="p-6 md:p-8 bg-surface rounded-xl border border-line space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-ink-muted">
              {icerik.tur === "harf" ? "TİD Alfabesi · Harf" : "TİD Sözlüğü · Kelime"} ·{" "}
              <span className="capitalize">{icerik.zorluk}</span>
            </p>
            <h1 className="mt-1 font-display text-3xl font-semibold text-ink">
              {icerik.metin}
            </h1>
          </div>
          <span className="px-3 py-1 rounded-lg bg-accent-soft text-accent text-xs font-medium">
            +{icerik.zorluk === "kolay" ? 25 : icerik.zorluk === "orta" ? 35 : 45} XP
          </span>
        </div>

        <TidMedyaOynatici icerik={icerik} />
      </div>

      <DersPratikAlani
        hedef={icerik}
        secenekler={secenekler}
        eslestirmeKayitlari={eslestirmeKayitlari}
      />
    </div>
  );
}
