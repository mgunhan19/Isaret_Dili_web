import type { Metadata } from "next";
import { mevcutKullanici } from "@/backend/dal";
import { dersleriGetir } from "@/backend/mufredat";
import { oyuncuGetir } from "@/backend/oyuncular";
import DersYolu from "@/frontend/components/DersYolu";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dersler — HandLingo",
  description: "Türk İşaret Dili kelimelerini sırayla açılan kısa derslerle öğrenin.",
};

export default async function DerslerSayfasi() {
  const dersler = dersleriGetir();
  const kullanici = await mevcutKullanici();
  const oyuncu = kullanici ? await oyuncuGetir(kullanici.id) : null;
  const biten = oyuncu?.tamamlananDersler.length ?? 0;

  return (
    <div className="max-w-2xl mx-auto space-y-10">
      <div className="space-y-4">
        <h1 className="font-display text-4xl font-bold tracking-tight text-ink">
          Ders yolun
        </h1>
        <div className="flex items-center gap-4">
          <div className="flex-1 h-4 rounded-full bg-surface-muted overflow-hidden">
            <div
              className="h-full rounded-full bg-sun"
              style={{ width: `${(biten / dersler.length) * 100}%` }}
            />
          </div>
          <p className="text-base font-semibold text-ink">
            {biten} / {dersler.length} ders
          </p>
        </div>
      </div>

      <DersYolu dersler={dersler} bitisMesaji />
    </div>
  );
}
