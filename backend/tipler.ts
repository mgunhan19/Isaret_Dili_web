export type Rol = "oyuncu" | "yonetici";

export type TidTur = "harf" | "kelime";
export type TidZorluk = "kolay" | "orta" | "zor";
export type TidDurum = "tam" | "eksik" | "icerik_yok";

export interface TidIcerik {
  id: string;
  tur: TidTur;
  metin: string;
  gorsel_url: string | null;
  video_url: string | null;
  aciklama: string;
  zorluk: TidZorluk;
  kaynak_url: string | null;
  durum: TidDurum;
}

export type RozetKosulTipi =
  | "dersSayisi"
  | "hatasizOturum"
  | "gunlukSeri"
  | "gorevSayisi"
  | "toplamXp";

export interface Rozet {
  id: number;
  ad: string;
  aciklama: string;
  kosulMetni: string;
  kosulTipi: RozetKosulTipi;
  hedefDeger: number;
}

export interface Gorev {
  id: string;
  baslik: string;
  aciklama: string;
  hedefSayi: number;
  mevcutIlerleme: number;
  xpOdulu: number;
  sonTarih: string;
  emoji: string;
  tamamlandiMi: boolean;
}

export interface PuanKaydi {
  id: string;
  eylem: string;
  xp: number;
  tarih: string;
}

export interface Oyuncu {
  id: string;
  ad: string;
  email: string;
  rol: Rol;
  toplamXp: number;
  haftalikXp: number;
  gunlukSeri: number;
  tamamlananDersler: string[];
  hatasizOturumSayisi: number;
  tamamlananGorevSayisi: number;
  puanGecmisi: PuanKaydi[];
}

// Liderlik tablosunda herkese gösterilen alanlar
export type LiderlikOyuncusu = Pick<
  Oyuncu,
  "id" | "ad" | "toplamXp" | "haftalikXp" | "gunlukSeri"
>;

// Oyuncunun pratikte verdiği cevaplar; doğru olup olmadığına sunucu bakar
export interface PratikCevaplari {
  quizCevabi: string;
  eslestirmeler: { medyaId: string; metinId: string }[]; // yanlış denemeler dahil
}

export type DersSonucu =
  | { gecti: false; dogrulukYuzdesi: number }
  | {
      gecti: true;
      dogrulukYuzdesi: number;
      hatasizMi: boolean;
      puanlar: { eylem: string; xp: number }[];
      kazanilanXp: number;
      gunlukSeri: number;
      yeniSeviye: { seviye: number; unvan: string } | null;
      yeniRozetler: { id: number; ad: string }[];
    };

export interface SeviyeBilgisi {
  seviye: number;
  unvan: string;
  minXp: number;
  sonrakiSeviyeXp: number | null;
  kalanXp: number;
  yuzde: number;
}
