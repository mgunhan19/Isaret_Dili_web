import type { Metadata } from "next";
import { liderlikOyunculariniGetir } from "@/backend/oyuncular";
import LiderlikTablosuIstemci from "./LiderlikTablosuIstemci";

export const metadata: Metadata = {
  title: "Liderlik Tablosu — HandLingo",
  description: "Haftalık ve tüm zamanlar XP sıralamasını görüntüleyin.",
};

export default async function LiderlikSayfasi() {
  const oyuncular = await liderlikOyunculariniGetir();

  return (
    <div className="space-y-8">
      <div className="border-b border-line pb-5">
        <p className="text-xs font-medium uppercase tracking-widest text-ink-muted">
          Sıralama
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-ink">
          Liderlik Tablosu
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Haftalık ve tüm zamanlar XP sıralamasında yerini takip et.
        </p>
      </div>

      <LiderlikTablosuIstemci oyuncular={oyuncular} />
    </div>
  );
}
