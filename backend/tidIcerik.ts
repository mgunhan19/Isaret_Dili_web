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
