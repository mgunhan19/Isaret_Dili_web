"use server";

import { revalidatePath } from "next/cache";
import { mevcutKullanici } from "@/backend/dal";
import { cevaplariDegerlendir, dersiTamamla } from "@/backend/dersTamamlama";
import { dersAcikMi, dersAdimlariniGetir, dersleriGetir } from "@/backend/mufredat";
import { oyuncuGetir } from "@/backend/oyuncular";
import { DersTamamlaSemasi } from "@/backend/semalar";
import type { DersSonucu, PratikCevaplari } from "@/backend/tipler";

// İstemci yalnızca verdiği cevapları gönderir; doğruluğa ve XP'ye sunucu karar verir
export async function dersTamamlaAction(
  dersId: string,
  cevaplar: PratikCevaplari
): Promise<DersSonucu | { hata: string }> {
  const kullanici = await mevcutKullanici();
  if (!kullanici) return { hata: "XP kazanmak için giriş yapmalısın." };

  const girdi = DersTamamlaSemasi.safeParse({ dersId, cevaplar });
  if (!girdi.success) return { hata: "Geçersiz cevap gönderildi." };

  const ders = dersleriGetir().find((d) => d.id === girdi.data.dersId);
  if (!ders) return { hata: "Bu ders bulunamadı." };

  // Kilidi arayüz gösterir ama asıl kontrol burada yapılır
  const oyuncu = await oyuncuGetir(kullanici.id);
  if (!dersAcikMi(ders.id, oyuncu?.tamamlananDersler ?? [])) {
    return { hata: "Önce bir önceki dersi bitirmelisin." };
  }

  const degerlendirme = cevaplariDegerlendir(
    dersAdimlariniGetir(ders),
    girdi.data.cevaplar
  );
  if (!degerlendirme) return { hata: "Pratik eksik veya geçersiz cevap içeriyor." };

  try {
    const sonuc = await dersiTamamla(kullanici.id, ders, degerlendirme);
    // Üst menü, profil ve liderlik yeni puanı göstersin
    if (sonuc.gecti) revalidatePath("/", "layout");
    return sonuc;
  } catch (e) {
    console.error("Ders tamamlanamadı:", e);
    return { hata: "Sonuç kaydedilemedi. Lütfen tekrar dene." };
  }
}
