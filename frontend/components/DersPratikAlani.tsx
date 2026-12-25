"use client";

import { useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { dersTamamlaAction } from "@/app/(oyuncu)/dersler/actions";
import type { DersAdimi, DersSonucu, PratikCevaplari } from "@/backend/tipler";
import DersSonucEkrani from "./DersSonucEkrani";
import DersSorusu from "./DersSorusu";
import { dugmeStili } from "./Dugme";
import EslestirmeSorusu from "./EslestirmeSorusu";
import KelimeIlerlemesi from "./KelimeIlerlemesi";
import Maskot from "./Maskot";
import OgrenmeKarti from "./OgrenmeKarti";
import { useOturum } from "./OturumSaglayici";

interface DersPratikAlaniProps {
  dersId: string;
  baslik: string;
  adimlar: DersAdimi[];
}

const BOS_CEVAPLAR: PratikCevaplari = { secimler: [], eslestirmeler: [] };

export default function DersPratikAlani({ dersId, baslik, adimlar }: DersPratikAlaniProps) {
  const { oyuncu } = useOturum();

  // Kuyruk, gösterilecek adımların sırasıdır; yanlış yapılan soru sona tekrar eklenir
  const [kuyruk, setKuyruk] = useState<number[]>(adimlar.map((_, sira) => sira));
  const [konum, setKonum] = useState<number>(0);
  const [cevaplar, setCevaplar] = useState<PratikCevaplari>(BOS_CEVAPLAR);

  const [artArdaDogru, setArtArdaDogru] = useState<number>(0);

  // Sunucudan gelen sonuç
  const [sonuc, setSonuc] = useState<DersSonucu | null>(null);
  const [hata, setHata] = useState<string | null>(null);

  if (!oyuncu) {
    return (
      <div className="flex flex-col items-center text-center rounded-3xl border-2 border-line bg-surface px-6 pt-8">
        <h1 className="font-display text-3xl font-bold text-ink">{baslik}</h1>
        <p className="mt-2 text-base text-ink-muted">
          Birlikte çalışalım. Önce giriş yap ki ilerlemeni kaydedeyim.
        </p>
        <Link href="/giris" className={`mt-5 ${dugmeStili()}`}>
          Giriş Yap
        </Link>
        <Maskot poz="selam" className="mt-6 w-64" />
      </div>
    );
  }

  // Yalnızca cevaplar gönderilir; doğruluğu ve XP'yi sunucu hesaplar
  const dersiBitir = async (sonCevaplar: PratikCevaplari) => {
    setHata(null);
    try {
      const yanit = await dersTamamlaAction(dersId, sonCevaplar);
      if ("hata" in yanit) setHata(yanit.hata);
      else setSonuc(yanit);
    } catch {
      setHata("Sunucuya ulaşılamadı. Bağlantını kontrol edip tekrar dene.");
    }
  };

  const ilerle = (yeniKuyruk: number[], yeniCevaplar: PratikCevaplari) => {
    setKuyruk(yeniKuyruk);
    setCevaplar(yeniCevaplar);
    setKonum(konum + 1);
    if (konum + 1 === yeniKuyruk.length) dersiBitir(yeniCevaplar);
  };

  const soruCevaplandi = (adimSirasi: number, dogruMu: boolean, cevap: string) => {
    // Puana yalnızca ilk cevap sayılır, tekrar sorulanlar pekiştirmek içindir
    const ilkCevapMi = !cevaplar.secimler.some((s) => s.adim === adimSirasi);
    const secimler = ilkCevapMi
      ? [...cevaplar.secimler, { adim: adimSirasi, cevap }]
      : cevaplar.secimler;
    setArtArdaDogru(dogruMu ? artArdaDogru + 1 : 0);
    ilerle(dogruMu ? kuyruk : [...kuyruk, adimSirasi], {
      ...cevaplar,
      secimler,
    });
  };

  const bastanBasla = () => {
    setKuyruk(adimlar.map((_, sira) => sira));
    setKonum(0);
    setCevaplar(BOS_CEVAPLAR);
    setArtArdaDogru(0);
    setSonuc(null);
  };

  if (sonuc) {
    return (
      <DersSonucEkrani
        baslik={baslik}
        sonuc={sonuc}
        adimlar={adimlar}
        cevaplar={cevaplar}
        tekrarDene={bastanBasla}
      />
    );
  }

  if (konum >= kuyruk.length) {
    return (
      <div className="p-6 bg-surface rounded-xl border border-line flex flex-wrap items-center gap-3 text-sm">
        <p aria-live="polite" className={hata ? "font-medium text-accent" : "text-ink-muted"}>
          {hata ?? "Sonuç kaydediliyor..."}
        </p>
        {hata && (
          <button
            type="button"
            onClick={() => dersiBitir(cevaplar)}
            className="font-medium text-brand hover:underline"
          >
            Yeniden gönder
          </button>
        )}
      </div>
    );
  }

  const adimSirasi = kuyruk[konum];
  const adim = adimlar[adimSirasi];

  let etiket = "";
  if (konum >= adimlar.length) etiket = "Yanlışlarını düzeltelim";
  else if (adim.tip === "soru" && adim.tekrarMi) etiket = "Önceki derslerden";

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-4">
        <Link
          href="/dersler"
          aria-label="Dersten çık"
          className="p-1.5 -ml-1.5 rounded-xl text-ink-muted hover:text-ink hover:bg-surface-muted transition-colors"
        >
          <X className="w-6 h-6" strokeWidth={2.5} />
        </Link>
        <div
          role="progressbar"
          aria-label="Ders ilerlemesi"
          aria-valuemin={0}
          aria-valuemax={kuyruk.length}
          aria-valuenow={konum}
          className="flex-1 h-4 rounded-full bg-surface-muted overflow-hidden"
        >
          <div
            className="h-full rounded-full bg-brand transition-all duration-500"
            style={{ width: `${(konum / kuyruk.length) * 100}%` }}
          />
        </div>
      </div>

      <KelimeIlerlemesi
        adimlar={adimlar}
        secimler={cevaplar.secimler}
        gorulenler={kuyruk.slice(0, konum + 1)}
      />

      {/* key: her adımda bileşen sıfırdan başlar, önceki seçim taşınmaz */}
      <div key={konum} className="p-5 sm:p-8 rounded-3xl border-2 border-line bg-surface">
        {etiket && (
          <p className="w-fit mx-auto mb-3 px-3 py-1 rounded-full bg-sun-soft text-ink text-sm font-semibold">
            {etiket}
          </p>
        )}
        {adim.tip === "ogren" && (
          <OgrenmeKarti kayit={adim.kayit} devamEt={() => ilerle(kuyruk, cevaplar)} />
        )}
        {adim.tip === "soru" && (
          <DersSorusu
            soru={adim}
            artArdaDogru={artArdaDogru}
            devamEt={(cevap) =>
              soruCevaplandi(adimSirasi, cevap === adim.dogruCevap, cevap)
            }
          />
        )}
        {adim.tip === "eslestirme" && (
          <EslestirmeSorusu
            kayitlar={adim.kayitlar}
            bitince={(eslestirmeler) => ilerle(kuyruk, { ...cevaplar, eslestirmeler })}
          />
        )}
      </div>
    </div>
  );
}
