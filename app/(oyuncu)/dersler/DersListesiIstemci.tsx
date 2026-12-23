"use client";

import { useState } from "react";
import { TidIcerik, TidTur } from "@/backend/tipler";
import DersKarti from "@/frontend/components/DersKarti";
import { useOturum } from "@/frontend/components/OturumSaglayici";

interface DersListesiIstemciProps {
  icerikler: TidIcerik[];
}

export default function DersListesiIstemci({ icerikler }: DersListesiIstemciProps) {
  const { oyuncu } = useOturum();
  const [seciliTur, setSeciliTur] = useState<TidTur | "tumu">("tumu");
  const [sadeceHazir, setSadeceHazir] = useState<boolean>(true);

  const filtrelenmis = icerikler.filter((k) => {
    const turUygun = seciliTur === "tumu" || k.tur === seciliTur;
    const medyaUygun = !sadeceHazir || Boolean(k.video_url || k.gorsel_url);
    return turUygun && medyaUygun;
  });

  const turler: { deger: TidTur | "tumu"; etiket: string }[] = [
    { deger: "tumu", etiket: "Tümü" },
    { deger: "kelime", etiket: "Kelimeler" },
    { deger: "harf", etiket: "Harfler" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {turler.map((t) => (
            <button
              key={t.deger}
              type="button"
              onClick={() => setSeciliTur(t.deger)}
              className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
                seciliTur === t.deger
                  ? "bg-brand border-brand text-[#FAF7F2]"
                  : "bg-surface border-line text-ink-muted hover:text-ink"
              }`}
            >
              {t.etiket}
            </button>
          ))}
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-ink-muted cursor-pointer">
          <input
            type="checkbox"
            checked={sadeceHazir}
            onChange={(e) => setSadeceHazir(e.target.checked)}
          />
          <span>Sadece medyası hazır olanları göster</span>
        </label>
      </div>

      {filtrelenmis.length === 0 ? (
        <div className="p-8 rounded-xl border border-line bg-surface text-center text-sm text-ink-muted">
          Bu filtrede gösterilecek içerik bulunmuyor.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtrelenmis.map((icerik) => (
            <DersKarti
              key={icerik.id}
              icerik={icerik}
              tamamlandiMi={oyuncu?.tamamlananDersler.includes(icerik.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
