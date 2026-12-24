import type { Metadata } from "next";
import { girisGerekli } from "@/backend/dal";
import { tamamlananGorevleriGetir } from "@/backend/gorevDeposu";
import {
  kazanilanRozetIdleriniGetir,
  rozetleriListele,
} from "@/backend/rozetDeposu";
import { cikisYap } from "@/app/hesap/actions";
import ProfilIstemci from "./ProfilIstemci";

export const metadata: Metadata = {
  title: "Profilim — HandLingo",
  description: "Puan, seviye, rozetler, günlük seri ve puan geçmişinizi inceleyin.",
};

export default async function ProfilSayfasi() {
  const kullanici = await girisGerekli(); // proxy olsa da olmasa da kontrol burada
  const [tamamlananGorevler, rozetler, kazanilanRozetIdleri] = await Promise.all([
    tamamlananGorevleriGetir(kullanici.id),
    rozetleriListele(),
    kazanilanRozetIdleriniGetir(kullanici.id),
  ]);

  return (
    <div className="space-y-8">
      <div className="border-b border-line pb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-ink-muted">
            Hesap
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-ink">
            Oyuncu Profili
          </h1>
        </div>
        <form action={cikisYap}>
          <button
            type="submit"
            className="px-3.5 py-2 rounded-lg border border-line bg-surface hover:bg-surface-muted text-xs font-medium text-ink transition-colors"
          >
            Çıkış Yap
          </button>
        </form>
      </div>

      <ProfilIstemci
        tamamlananGorevler={tamamlananGorevler}
        rozetler={rozetler}
        kazanilanRozetIdleri={kazanilanRozetIdleri}
      />
    </div>
  );
}
