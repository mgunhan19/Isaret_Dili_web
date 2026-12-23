"use client";

import { createContext, useContext, useState } from "react";
import { Gorev, Oyuncu, Rozet } from "@/backend/tipler";
import { BASLANGIC_GOREVLERI, ROZETLER } from "@/backend/veriler";

interface OturumContextTipi {
  oyuncu: Oyuncu | null; // null: giriş yapılmamış
  rozetler: Rozet[];
  gorevler: Gorev[];
  dersTamamla: (dersId: string, dersBaslik: string, hatasizMi: boolean) => number;
  gorevTamamla: (gorevId: string) => void;
  yeniRozetEkle: (rozet: Rozet) => void;
  rozetSil: (rozetId: string) => void;
  yeniGorevEkle: (gorev: Gorev) => void;
  gorevSil: (gorevId: string) => void;
}

const OturumContext = createContext<OturumContextTipi | null>(null);

export default function OturumSaglayici({
  baslangicOyuncu,
  children,
}: {
  baslangicOyuncu: Oyuncu | null;
  children: React.ReactNode;
}) {
  const [oyuncu, setOyuncu] = useState<Oyuncu | null>(baslangicOyuncu);
  const [rozetler, setRozetler] = useState<Rozet[]>(ROZETLER);
  const [gorevler, setGorevler] = useState<Gorev[]>(BASLANGIC_GOREVLERI);

  const dersTamamla = (
    dersId: string,
    dersBaslik: string,
    hatasizMi: boolean
  ): number => {
    if (!oyuncu) return 0;

    const dahaOnceTamamlandi = oyuncu.tamamlananDersler.includes(dersId);
    const temelXp = dahaOnceTamamlandi ? 10 : 25;
    const bonusXp = hatasizMi ? 10 : 0;
    const kazanilanXp = temelXp + bonusXp;

    const yeniKayitlar = [
      {
        id: `p-${Date.now()}-1`,
        eylem: `${dersBaslik} ${dahaOnceTamamlandi ? "tekrar edildi" : "tamamlandı"}`,
        xp: temelXp,
        tarih: "Şimdi",
      },
      ...(hatasizMi
        ? [
            {
              id: `p-${Date.now()}-2`,
              eylem: "Hatasız oturum bonusu",
              xp: bonusXp,
              tarih: "Şimdi",
            },
          ]
        : []),
    ];

    const guncelOyuncu: Oyuncu = {
      ...oyuncu,
      toplamXp: oyuncu.toplamXp + kazanilanXp,
      haftalikXp: oyuncu.haftalikXp + kazanilanXp,
      tamamlananDersler: dahaOnceTamamlandi
        ? oyuncu.tamamlananDersler
        : [...oyuncu.tamamlananDersler, dersId],
      hatasizOturumSayisi: hatasizMi
        ? oyuncu.hatasizOturumSayisi + 1
        : oyuncu.hatasizOturumSayisi,
      puanGecmisi: [...yeniKayitlar, ...oyuncu.puanGecmisi],
    };

    setOyuncu(guncelOyuncu);
    return kazanilanXp;
  };

  const gorevTamamla = (gorevId: string) => {
    if (!oyuncu) return;

    const hedefGorev = gorevler.find((g) => g.id === gorevId);
    if (!hedefGorev || hedefGorev.tamamlandiMi) return;
    if (hedefGorev.mevcutIlerleme < hedefGorev.hedefSayi) return;

    setGorevler((onceki) =>
      onceki.map((g) =>
        g.id === gorevId ? { ...g, tamamlandiMi: true } : g
      )
    );

    const guncelOyuncu: Oyuncu = {
      ...oyuncu,
      toplamXp: oyuncu.toplamXp + hedefGorev.xpOdulu,
      haftalikXp: oyuncu.haftalikXp + hedefGorev.xpOdulu,
      tamamlananGorevSayisi: oyuncu.tamamlananGorevSayisi + 1,
      puanGecmisi: [
        {
          id: `g-${Date.now()}`,
          eylem: `Görev tamamlandı: ${hedefGorev.baslik}`,
          xp: hedefGorev.xpOdulu,
          tarih: "Şimdi",
        },
        ...oyuncu.puanGecmisi,
      ],
    };

    setOyuncu(guncelOyuncu);
  };

  const yeniRozetEkle = (rozet: Rozet) => {
    setRozetler((onceki) => [...onceki, rozet]);
  };

  const rozetSil = (rozetId: string) => {
    setRozetler((onceki) => onceki.filter((r) => r.id !== rozetId));
  };

  const yeniGorevEkle = (gorev: Gorev) => {
    setGorevler((onceki) => [...onceki, gorev]);
  };

  const gorevSil = (gorevId: string) => {
    setGorevler((onceki) => onceki.filter((g) => g.id !== gorevId));
  };

  return (
    <OturumContext.Provider
      value={{
        oyuncu,
        rozetler,
        gorevler,
        dersTamamla,
        gorevTamamla,
        yeniRozetEkle,
        rozetSil,
        yeniGorevEkle,
        gorevSil,
      }}
    >
      {children}
    </OturumContext.Provider>
  );
}

export function useOturum() {
  const ctx = useContext(OturumContext);
  if (!ctx) {
    throw new Error("useOturum, OturumSaglayici içinde kullanılmalıdır.");
  }
  return ctx;
}
