import "server-only";
import fs from "node:fs";
import path from "node:path";
import { TidIcerik } from "./tipler";

const VERI_YOLU = path.join(process.cwd(), "data", "tid-content.json");

export function tumTidIcerikleriniGetir(): TidIcerik[] {
  if (!fs.existsSync(VERI_YOLU)) {
    return [];
  }
  try {
    const icerik = fs.readFileSync(VERI_YOLU, "utf-8");
    return JSON.parse(icerik) as TidIcerik[];
  } catch {
    return [];
  }
}

export function tidIcerikGetir(id: string): TidIcerik | undefined {
  return tumTidIcerikleriniGetir().find((kayit) => kayit.id === id);
}

export function hazirTidIcerikleriniGetir(): TidIcerik[] {
  return tumTidIcerikleriniGetir().filter(
    (kayit) => kayit.video_url !== null || kayit.gorsel_url !== null
  );
}

// Bir dersin quiz ve eşleştirme soruları. Sayfa soruları göstermek, Server Action
// cevapları kontrol etmek için aynı fonksiyonu çağırır.
export function pratikSorulariniGetir(icerik: TidIcerik) {
  const digerleri = hazirTidIcerikleriniGetir().filter((k) => k.id !== icerik.id);
  const ayniTur = digerleri.filter((k) => k.tur === icerik.tur);
  const havuz = ayniTur.length >= 3 ? ayniTur : digerleri;

  return {
    // Alfabetik sıra: doğru cevap her zaman ilk şıkta durmasın
    secenekler: [icerik, ...havuz.slice(0, 3)].sort((a, b) =>
      a.metin.localeCompare(b.metin, "tr")
    ),
    eslestirmeKayitlari: [icerik, ...havuz.slice(0, 2)],
  };
}

export function tidOzetIstatistikGetir() {
  const tumu = tumTidIcerikleriniGetir();
  const harfler = tumu.filter((k) => k.tur === "harf");
  const kelimeler = tumu.filter((k) => k.tur === "kelime");

  return {
    toplam: tumu.length,
    harfToplam: harfler.length,
    harfVideo: harfler.filter((k) => k.video_url !== null).length,
    harfGorsel: harfler.filter((k) => k.gorsel_url !== null).length,
    harfEksik: harfler.filter((k) => k.durum !== "tam").length,
    kelimeToplam: kelimeler.length,
    kelimeVideo: kelimeler.filter((k) => k.video_url !== null).length,
    kelimeGorsel: kelimeler.filter((k) => k.gorsel_url !== null).length,
    kelimeEksik: kelimeler.filter((k) => k.durum !== "tam").length,
  };
}
