import type { GorevKosulTipi, RozetKosulTipi } from "./tipler";

// Oyunlaştırma kurallarının sabit değerleri (README'deki tablolarla aynı olmalı).
// İstemci bunları yalnızca göstermek için okur; puanı sunucu hesaplar.
export const PUAN_KURALLARI = {
  yeniDers: 25,
  dersTekrari: 10, // aynı ders için günde 1 kez
  hatasizBonus: 10,
  seriBonusu: 10, // art arda gelen her yeni günde 1 kez
};

// Pratik bu oranın altında kalırsa ders tamamlanmış sayılmaz
export const GECME_YUZDESI = 60;

export const ROZET_KOSULLARI: Record<
  RozetKosulTipi,
  { etiket: string; metin: (hedef: number) => string }
> = {
  dersSayisi: {
    etiket: "Ders Sayısı",
    metin: (n) => `${n} farklı ders tamamlamak`,
  },
  toplamXp: {
    etiket: "Toplam XP",
    metin: (n) => `Toplam ${n} XP barajına ulaşmak`,
  },
  gunlukSeri: {
    etiket: "Günlük Seri",
    metin: (n) => `Art arda ${n} gün seri yakalamak`,
  },
  hatasizOturum: {
    etiket: "Hatasız Oturum",
    metin: (n) => `${n} oturumu %100 doğrulukla tamamlamak`,
  },
  gorevSayisi: {
    etiket: "Görev Sayısı",
    metin: (n) => `${n} görevi tamamlamak`,
  },
};

// Yönetici formundaki görev koşulu seçenekleri
export const GOREV_KOSULLARI: Record<GorevKosulTipi, string> = {
  dersTamamla: "Ders tamamla",
  isaretOgren: "Farklı işaret çalış",
  hatasizDers: "Hatasız ders bitir",
};
