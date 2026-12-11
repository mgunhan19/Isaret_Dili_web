import type { Metadata } from "next";
import ProfilIstemci from "./ProfilIstemci";

export const metadata: Metadata = {
  title: "Profilim — HandLingo",
  description: "Puan, seviye, rozetler, günlük seri ve puan geçmişinizi inceleyin.",
};

export default function ProfilSayfasi() {
  return (
    <div className="space-y-8">
      <div className="border-b border-line pb-5">
        <p className="text-xs font-medium uppercase tracking-widest text-ink-muted">
          Hesap
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-ink">
          Oyuncu Profili
        </h1>
      </div>

      <ProfilIstemci />
    </div>
  );
}
