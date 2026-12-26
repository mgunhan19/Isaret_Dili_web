import type {
  DersAdimi,
  LiderlikOyuncusu,
  PratikCevaplari,
  Rozet,
  RozetKosulTipi,
  SeviyeBilgisi,
} from "./tipler";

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

// Her koşul tipi için oyuncunun güncel sayısı
export type RozetIstatistikleri = Record<RozetKosulTipi, number>;

export function rozetKazanildiMi(
  istatistikler: RozetIstatistikleri,
  rozet: Pick<Rozet, "kosulTipi" | "hedefDeger">
): boolean {
  return istatistikler[rozet.kosulTipi] >= rozet.hedefDeger;
}

// Türkiye saatine göre takvim günü: "2026-12-24"
export const gunBicimi = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Istanbul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

// İki tarih arasındaki takvim günü farkı (23:59 ile ertesi gün 00:01 arası 1 gündür)
export function gunFarki(once: Date, sonra: Date): number {
  const BIR_GUN = 24 * 60 * 60 * 1000;
  const fark =
    Date.parse(gunBicimi.format(sonra)) - Date.parse(gunBicimi.format(once));
  return Math.round(fark / BIR_GUN);
}

// Ders bitince yeni seri: aynı gün değişmez, ertesi gün artar, gün atlanırsa 1'den başlar
export function yeniSeriHesapla(
  gunlukSeri: number,
  sonAktivite: Date | null,
  simdi: Date
): { gunlukSeri: number; bonusVar: boolean } {
  const fark = sonAktivite ? gunFarki(sonAktivite, simdi) : null;
  if (fark === 1) return { gunlukSeri: gunlukSeri + 1, bonusVar: true };
  if (fark === 0) return { gunlukSeri: Math.max(1, gunlukSeri), bonusVar: false };
  return { gunlukSeri: 1, bonusVar: false };
}

// Gösterilecek seri: dün veya bugün ders yapılmadıysa seri bozulmuştur
export function guncelSeri(
  gunlukSeri: number,
  sonAktivite: Date | null,
  simdi: Date
): number {
  return sonAktivite && gunFarki(sonAktivite, simdi) <= 1 ? gunlukSeri : 0;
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

// Derste öğretilen her kelime için kaç soru soruldu, kaçı ilk denemede doğru
export function kelimeSonuclari(
  adimlar: DersAdimi[],
  secimler: PratikCevaplari["secimler"]
) {
  return adimlar
    .filter((adim) => adim.tip === "ogren")
    .map(({ kayit }) => {
      let dogru = 0;
      let toplam = 0;
      adimlar.forEach((adim, sira) => {
        if (adim.tip !== "soru" || adim.hedef.id !== kayit.id) return;
        toplam++;
        const secim = secimler.find((s) => s.adim === sira);
        if (secim?.cevap === adim.dogruCevap) dogru++;
      });
      return { kayit, dogru, toplam };
    });
}
