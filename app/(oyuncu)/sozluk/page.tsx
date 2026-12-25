import type { Metadata } from "next";
import { tumTidIcerikleriniGetir } from "@/backend/tidIcerik";
import SozlukIstemci from "./SozlukIstemci";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sözlük — HandLingo",
  description: "Türk İşaret Dili harfleri ve kelimelerinin video sözlüğü.",
};

export default function SozlukSayfasi() {
  return (
    <div className="space-y-8">
      <div className="border-b border-line pb-5">
        <p className="text-xs font-medium uppercase tracking-widest text-ink-muted">
          Tüm İşaretler
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-ink">
          İşaret Sözlüğü
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-ink-muted">
          Merak ettiğin işaretin videosuna istediğin zaman buradan bakabilirsin.
        </p>
      </div>

      <SozlukIstemci icerikler={tumTidIcerikleriniGetir()} />
    </div>
  );
}
