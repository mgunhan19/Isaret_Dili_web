import type { Metadata } from "next";
import { tumTidIcerikleriniGetir } from "@/backend/tidIcerik";
import DersListesiIstemci from "./DersListesiIstemci";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dersler — HandLingo",
  description: "Türk İşaret Dili harfleri ve temel kelimelerini video ve görsellerle öğrenin.",
};

export default function DerslerSayfasi() {
  const icerikler = tumTidIcerikleriniGetir();

  return (
    <div className="space-y-8">
      <div className="border-b border-line pb-5">
        <p className="text-xs font-medium uppercase tracking-widest text-ink-muted">
          Müfredat
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-ink">
          İşaret Dili Dersleri
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-ink-muted">
          TİD sözlüğünden aktarılan video ve el şekli görselleriyle harf ve kelimeleri öğren.
        </p>
      </div>

      <DersListesiIstemci icerikler={icerikler} />
    </div>
  );
}
