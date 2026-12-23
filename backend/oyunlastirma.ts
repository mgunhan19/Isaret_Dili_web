import { LiderlikOyuncusu, Oyuncu, Rozet, SeviyeBilgisi } from "./tipler";

interface SeviyeEsigi {
  seviye: number;
  unvan: string;
  minXp: number;
}

export const SEVIYE_ESIKLERI: SeviyeEsigi[] = [
  { seviye: 1, unvan: "Çırak İşaretçi", minXp: 0 },
  { seviye: 2, unvan: "Alfabe Gezgini", minXp: 100 },
  { seviye: 3, unvan: "Parmak Ustası", minXp: 250 },
  { seviye: 4, unvan: "Akıcı İletişimci", minXp: 500 },
  { seviye: 5, unvan: "Sessiz Bilge", minXp: 900 },
  { seviye: 6, unvan: "İşaret Dili Şampiyonu", minXp: 1500 },
];

export function seviyeHesapla(toplamXp: number): SeviyeBilgisi {
  let aktifIndeks = 0;

  for (let i = 0; i < SEVIYE_ESIKLERI.length; i++) {
    if (toplamXp >= SEVIYE_ESIKLERI[i].minXp) {
      aktifIndeks = i;
    }
  }

  const mevcut = SEVIYE_ESIKLERI[aktifIndeks];
  const sonraki = SEVIYE_ESIKLERI[aktifIndeks + 1] ?? null;

  if (!sonraki) {
    return {
      seviye: mevcut.seviye,
      unvan: mevcut.unvan,
      minXp: mevcut.minXp,
      sonrakiSeviyeXp: null,
      kalanXp: 0,
      yuzde: 100,
    };
  }

  const aralik = sonraki.minXp - mevcut.minXp;
  const ilerleme = toplamXp - mevcut.minXp;
  const yuzde = Math.min(100, Math.round((ilerleme / aralik) * 100));

  return {
    seviye: mevcut.seviye,
    unvan: mevcut.unvan,
    minXp: mevcut.minXp,
    sonrakiSeviyeXp: sonraki.minXp,
    kalanXp: sonraki.minXp - toplamXp,
    yuzde,
  };
}

export function rozetKazanildiMi(oyuncu: Oyuncu, rozet: Rozet): boolean {
  switch (rozet.kosulTipi) {
    case "dersSayisi":
      return oyuncu.tamamlananDersler.length >= rozet.hedefDeger;
    case "hatasizOturum":
      return oyuncu.hatasizOturumSayisi >= rozet.hedefDeger;
    case "gunlukSeri":
      return oyuncu.gunlukSeri >= rozet.hedefDeger;
    case "gorevSayisi":
      return oyuncu.tamamlananGorevSayisi >= rozet.hedefDeger;
    case "toplamXp":
      return oyuncu.toplamXp >= rozet.hedefDeger;
  }
}

export function kazanilanRozetleriGetir(oyuncu: Oyuncu, rozetler: Rozet[]): Rozet[] {
  return rozetler.filter((rozet) => rozetKazanildiMi(oyuncu, rozet));
}

export interface LiderlikSatiri {
  sira: number;
  oyuncu: LiderlikOyuncusu;
  gosterilenXp: number;
  seviye: SeviyeBilgisi;
}

export function liderlikTablosuOlustur(
  oyuncular: LiderlikOyuncusu[],
  aralik: "haftalik" | "tumZamanlar"
): LiderlikSatiri[] {
  return [...oyuncular]
    .sort((a, b) => {
      const xpA = aralik === "haftalik" ? a.haftalikXp : a.toplamXp;
      const xpB = aralik === "haftalik" ? b.haftalikXp : b.toplamXp;
      return xpB - xpA;
    })
    .map((oyuncu, index) => ({
      sira: index + 1,
      oyuncu,
      gosterilenXp: aralik === "haftalik" ? oyuncu.haftalikXp : oyuncu.toplamXp,
      seviye: seviyeHesapla(oyuncu.toplamXp),
    }));
}
