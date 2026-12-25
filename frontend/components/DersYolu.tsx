"use client";

import Link from "next/link";
import { Check, Lock, Play } from "lucide-react";
import type { Ders } from "@/backend/tipler";
import Maskot, { KonusmaBalonu } from "./Maskot";
import { useOturum } from "./OturumSaglayici";

// Durakların sağa sola kayarak yol oluşturması için boşluklar
const KAYMALAR = ["ml-0", "ml-10 sm:ml-24", "ml-16 sm:ml-40", "ml-10 sm:ml-24"];

const DURAK_RENKLERI = {
  bitti: "bg-brand border-brand-dark text-white",
  acik: "bg-accent border-accent-dark text-white",
  kilitli: "bg-surface-muted border-line text-ink-muted",
};

// Sırayla açılan dersler: bitenler, sıradaki ve kilitli olanlar
export default function DersYolu({
  dersler,
  bitisMesaji = false,
}: {
  dersler: Ders[];
  bitisMesaji?: boolean;
}) {
  const { oyuncu } = useOturum();
  const bitenler = oyuncu?.tamamlananDersler ?? [];
  const siradaki = dersler.find((d) => !bitenler.includes(d.id));

  return (
    <ol className="space-y-6">
      {dersler.map((ders, sira) => {
        const bitti = bitenler.includes(ders.id);
        const acik = bitti || sira === 0 || bitenler.includes(dersler[sira - 1].id);
        const durum = bitti ? "bitti" : acik ? "acik" : "kilitli";
        const Ikon = bitti ? Check : acik ? Play : Lock;

        const durak = (
          <>
            <span
              className={`w-20 h-20 shrink-0 rounded-full border-b-8 inline-flex items-center justify-center transition ${
                acik ? "group-hover:-translate-y-1 group-active:translate-y-1" : ""
              } ${DURAK_RENKLERI[durum]}`}
            >
              <Ikon className="w-8 h-8" strokeWidth={2.5} />
            </span>
            <span className="min-w-0">
              <span
                className={`block font-display text-xl font-bold ${
                  acik ? "text-ink" : "text-ink-muted"
                }`}
              >
                {sira + 1}. {ders.baslik}
              </span>
              <span className="block text-base text-ink-muted">
                {ders.isaretler.map((k) => k.metin).join(", ")}
              </span>
            </span>
          </>
        );

        return (
          <li key={ders.id} className={KAYMALAR[sira % KAYMALAR.length]}>
            {acik ? (
              <Link href={`/dersler/${ders.id}`} className="group flex items-center gap-4">
                {durak}
              </Link>
            ) : (
              <div className="flex items-center gap-4" aria-label={`${ders.baslik}, kilitli`}>
                {durak}
              </div>
            )}

            {ders.id === siradaki?.id && (
              <div className="mt-3 flex items-center gap-3">
                <Maskot poz="selam" className="w-28" />
                <KonusmaBalonu>
                  <p className="text-base font-semibold">
                    {sira === 0 ? "Merhaba! Buradan başlıyoruz." : "Sıradaki dersin bu, hazır mısın?"}
                  </p>
                </KonusmaBalonu>
              </div>
            )}
          </li>
        );
      })}

      {bitisMesaji && !siradaki && (
        <li className="flex items-center gap-3">
          <Maskot poz="sevinc" className="w-36" />
          <KonusmaBalonu>
            <p className="text-base font-semibold">
              Bütün dersleri bitirdin! İstediğin dersi tekrar edebilirsin.
            </p>
          </KonusmaBalonu>
        </li>
      )}
    </ol>
  );
}
