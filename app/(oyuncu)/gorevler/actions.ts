"use server";

import { revalidatePath } from "next/cache";
import { idOku } from "@/backend/api";
import { mevcutKullanici } from "@/backend/dal";
import { gorevTamamla } from "@/backend/gorevDeposu";

export type OdulDurumu = { mesaj?: string };

// Tarayıcı yalnızca görevin id'sini gönderir. Kim olduğu oturumdan,
// hedefin tutup tutmadığı ve XP miktarı veritabanından gelir.
export async function odulAlAction(
  gorevId: number,
  _onceki: OdulDurumu,
  _formData: FormData
): Promise<OdulDurumu> {
  const kullanici = await mevcutKullanici();
  if (!kullanici) return { mesaj: "Önce giriş yapmalısın." };

  const id = idOku(String(gorevId));
  if (id === null) return { mesaj: "Görev bulunamadı." };

  const sonuc = await gorevTamamla(kullanici.id, id);
  if (sonuc.durum === "kapali") return { mesaj: "Bu görev artık açık değil." };
  if (sonuc.durum === "eksik") return { mesaj: "Hedefe henüz ulaşmadın." };
  if (sonuc.durum === "zaten") return { mesaj: "Bu ödülü zaten aldın." };

  // Üst menüdeki XP, profil ve liderlik de yenilensin
  revalidatePath("/", "layout");

  const rozetler = sonuc.yeniRozetler.map((r) => r.ad).join(", ");
  return {
    mesaj: `+${sonuc.xp} XP kazandın!${rozetler ? ` Yeni rozet: ${rozetler}` : ""}`,
  };
}
