"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import type { DersSorusu as DersSorusuTipi } from "@/backend/tipler";
import Dugme from "./Dugme";
import HarfDizme from "./HarfDizme";
import IsaretMedyasi from "./IsaretMedyasi";
import Maskot from "./Maskot";
import SoruSecenekleri from "./SoruSecenekleri";

interface DersSorusuProps {
  soru: DersSorusuTipi;
  artArdaDogru: number;
  devamEt: (cevap: string) => void;
}

const OVGULER = ["Harika!", "Süpersin!", "Çok iyi!", "Aynen böyle!"];

function soruMetni(soru: DersSorusuTipi) {
  switch (soru.tur) {
    case "videodanKelime":
      return "Ne diyorum?";
    case "kelimedenVideo":
      return `Hangisinde "${soru.hedef.metin}" diyorum?`;
    case "harfDiz":
      return "Bu işaretin anlamını harflerle yaz";
    case "dogruMu":
      return `Bu işaret "${soru.sorulanKelime}" demek mi?`;
  }
}

// Bütün soru türlerinin ortak çerçevesi: soru, cevap alanı, kontrol ve geri bildirim
export default function DersSorusu({ soru, artArdaDogru, devamEt }: DersSorusuProps) {
  const [cevap, setCevap] = useState<string | null>(null);
  const [kontrolEdildi, setKontrolEdildi] = useState<boolean>(false);
  const dogruMu = cevap === soru.dogruCevap;

  return (
    <div className="space-y-6">
      <h2 className="font-display text-2xl font-bold text-ink text-center">
        {soruMetni(soru)}
      </h2>

      {soru.tur !== "kelimedenVideo" && (
        <div className="max-w-md mx-auto">
          <IsaretMedyasi kayit={soru.hedef} />
        </div>
      )}

      {soru.tur === "harfDiz" ? (
        <HarfDizme harfler={soru.harfler} kilitli={kontrolEdildi} degisince={setCevap} />
      ) : (
        <SoruSecenekleri
          soru={soru}
          cevap={cevap}
          kontrolEdildi={kontrolEdildi}
          sec={setCevap}
        />
      )}

      {!kontrolEdildi || cevap === null ? (
        <div className="flex justify-end">
          <Dugme
            disabled={cevap === null}
            onClick={() => setKontrolEdildi(true)}
            className="w-full sm:w-auto"
          >
            Kontrol Et
          </Dugme>
        </div>
      ) : (
        <div
          className={`flex flex-wrap items-end gap-x-4 rounded-2xl px-4 sm:px-6 ${
            dogruMu ? "bg-brand-soft" : "bg-accent-soft"
          }`}
        >
          <Maskot poz={dogruMu ? "bravo" : "kederli"} className="w-24 sm:w-28 mt-3" />
          <div aria-live="polite" className="flex-1 min-w-[9rem] py-4 self-center">
            <p
              className={`font-display text-xl font-bold ${
                dogruMu ? "text-brand" : "text-accent"
              }`}
            >
              {dogruMu ? OVGULER[artArdaDogru % OVGULER.length] : "Olsun, tekrar soracağım"}
            </p>
            <p className="text-base text-ink">
              {dogruMu
                ? artArdaDogru >= 2
                  ? `Art arda ${artArdaDogru + 1} doğru yaptın.`
                  : `Bu işaret "${soru.hedef.metin}" demek.`
                : `${soru.tur === "kelimedenVideo" ? "Doğrusu yeşil çerçeveli olan" : `Bu işaret "${soru.hedef.metin}" demek`}.`}
            </p>
          </div>
          <Dugme
            renk={dogruMu ? "ana" : "vurgu"}
            onClick={() => devamEt(cevap)}
            className="w-full sm:w-auto my-4 self-center"
          >
            <span>Devam Et</span>
            <ArrowRight className="w-5 h-5" strokeWidth={2} />
          </Dugme>
        </div>
      )}
    </div>
  );
}
