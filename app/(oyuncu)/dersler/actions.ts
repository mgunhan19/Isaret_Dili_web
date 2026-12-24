"use server";

import { revalidatePath } from "next/cache";
import { mevcutKullanici } from "@/backend/dal";
import { cevaplariDegerlendir, dersiTamamla } from "@/backend/dersTamamlama";
import { DersTamamlaSemasi } from "@/backend/semalar";
import { pratikSorulariniGetir, tidIcerikGetir } from "@/backend/tidIcerik";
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

  const ders = tidIcerikGetir(girdi.data.dersId);
  if (!ders || (!ders.video_url && !ders.gorsel_url)) {
    return { hata: "Bu dersin pratiği bulunamadı." };
  }

  const degerlendirme = cevaplariDegerlendir(
    ders.id,
    pratikSorulariniGetir(ders),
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
