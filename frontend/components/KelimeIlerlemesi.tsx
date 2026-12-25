import { Check } from "lucide-react";
import type { DersAdimi, PratikCevaplari } from "@/backend/tipler";
import { kelimeSonuclari } from "@/backend/oyunlastirma";

interface KelimeIlerlemesiProps {
  adimlar: DersAdimi[];
  secimler: PratikCevaplari["secimler"];
  gorulenler: number[]; // şimdiye kadar gösterilen adımlar
}

// Dersteki her kelimenin ne kadar pekiştiğini gösteren şerit
export default function KelimeIlerlemesi({
  adimlar,
  secimler,
  gorulenler,
}: KelimeIlerlemesiProps) {
  return (
    <ul className="grid grid-cols-4 gap-2">
      {kelimeSonuclari(adimlar, secimler).map(({ kayit, dogru, toplam }) => {
        const goruldu = gorulenler.some((sira) => {
          const adim = adimlar[sira];
          return adim.tip === "ogren" && adim.kayit.id === kayit.id;
        });
        const tamam = dogru === toplam;
        return (
          <li key={kayit.id} className={goruldu ? undefined : "opacity-40"}>
            <span className="flex items-center justify-center gap-1 text-sm font-semibold text-ink">
              {tamam && <Check className="w-4 h-4 text-brand" strokeWidth={3} />}
              <span className="truncate">{goruldu ? kayit.metin : "?"}</span>
            </span>
            <span className="mt-1 block h-2 rounded-full bg-surface-muted overflow-hidden">
              <span
                className="block h-full rounded-full bg-sun transition-all duration-500"
                style={{ width: `${(dogru / toplam) * 100}%` }}
              />
            </span>
          </li>
        );
      })}
    </ul>
  );
}
