"use server";

import * as z from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@prisma/client";
import { gorevGuncelle, gorevOlustur, gorevSil } from "@/backend/gorevDeposu";
import { rozetGuncelle, rozetOlustur, rozetSil } from "@/backend/rozetDeposu";
import { GirisSemasi, GorevOlusturSemasi, RozetSemasi } from "@/backend/semalar";
import { idOku } from "@/backend/api";
import { COK_DENEME, girisDene, mevcutKullanici } from "@/backend/dal";
import { oturumOlustur, oturumSil } from "@/backend/oturum";
import type { HesapDurumu } from "@/app/hesap/actions";

// Yönetici panelinin kendi giriş ekranı: hesap doğru olsa bile rol de kontrol edilir
export async function adminGirisYap(
  _onceki: HesapDurumu,
  formData: FormData
): Promise<HesapDurumu> {
  const ham = {
    eposta: String(formData.get("eposta") ?? ""),
    parola: String(formData.get("parola") ?? ""),
  };
  const degerler = { eposta: ham.eposta };

  const sonuc = GirisSemasi.safeParse(ham);
  if (!sonuc.success) {
    return { hatalar: z.flattenError(sonuc.error).fieldErrors, degerler };
  }

  const giris = await girisDene(sonuc.data.eposta, sonuc.data.parola, "yonetici");
  if (giris.durum === "engelli") return { mesaj: COK_DENEME, degerler };
  if (giris.durum === "hatali") {
    return { mesaj: "Hatalı yönetici e-postası veya parolası.", degerler };
  }

  const { kullanici } = giris;
  await oturumOlustur({ kullaniciId: kullanici.id, rol: kullanici.rol });
  redirect("/admin");
}

export async function adminCikisYap() {
  await oturumSil();
  redirect("/admin");
}

export type GorevFormDurumu = {
  basarili?: boolean;
  mesaj?: string;
  hatalar?: Partial<Record<string, string[]>>;
  degerler?: Record<string, string>;
};

// Formda id varsa görevi günceller, yoksa yeni görev ekler
export async function gorevKaydetAction(
  _onceki: GorevFormDurumu,
  formData: FormData
): Promise<GorevFormDurumu> {
  // Form yalnızca yöneticiye gösterilse de Server Action dışarıdan çağrılabilir
  if ((await mevcutKullanici())?.rol !== "yonetici") {
    return { mesaj: "Bu işlem için yönetici olmalısınız." };
  }

  const ham = {
    baslik: String(formData.get("baslik") ?? ""),
    aciklama: String(formData.get("aciklama") ?? ""),
    xp: String(formData.get("xp") ?? ""),
    zorluk: String(formData.get("zorluk") ?? ""),
    kosulTipi: String(formData.get("kosulTipi") ?? ""),
    hedefSayi: String(formData.get("hedefSayi") ?? ""),
    bitisTarihi: String(formData.get("bitisTarihi") ?? ""),
    aktif: formData.get("aktif") === "on" ? "on" : "",
  };

  const sonuc = GorevOlusturSemasi.safeParse({
    ...ham,
    aktif: ham.aktif === "on",
  });

  if (!sonuc.success) {
    // Hataları ve girilen değerleri forma geri gönder
    return {
      hatalar: z.flattenError(sonuc.error).fieldErrors,
      degerler: ham,
    };
  }

  try {
    if (formData.has("id")) {
      const id = idOku(String(formData.get("id")));
      if (id === null || !(await gorevGuncelle(id, sonuc.data))) {
        return { mesaj: "Görev bulunamadı.", degerler: ham };
      }
    } else {
      await gorevOlustur(sonuc.data);
    }
  } catch (e) {
    if (
      e instanceof Prisma.PrismaClientKnownRequestError &&
      e.code === "P2002"
    ) {
      return {
        hatalar: { baslik: ["Bu başlıkla kayıtlı bir görev zaten var"] },
        degerler: ham,
      };
    }
    throw e;
  }
  revalidatePath("/gorevler");
  revalidatePath("/admin");

  return { basarili: true };
}

export async function gorevSilAction(id: number) {
  if ((await mevcutKullanici())?.rol !== "yonetici") {
    throw new Error("Bu işlem için yönetici olmalısınız.");
  }

  await gorevSil(id);
  revalidatePath("/gorevler");
  revalidatePath("/admin");
}

// Formda id varsa rozeti günceller, yoksa yeni rozet ekler
export async function rozetKaydetAction(
  _onceki: GorevFormDurumu,
  formData: FormData
): Promise<GorevFormDurumu> {
  if ((await mevcutKullanici())?.rol !== "yonetici") {
    return { mesaj: "Bu işlem için yönetici olmalısınız." };
  }

  const ham = {
    ad: String(formData.get("ad") ?? ""),
    aciklama: String(formData.get("aciklama") ?? ""),
    kosulTipi: String(formData.get("kosulTipi") ?? ""),
    hedefDeger: String(formData.get("hedefDeger") ?? ""),
  };

  const sonuc = RozetSemasi.safeParse(ham);
  if (!sonuc.success) {
    return { hatalar: z.flattenError(sonuc.error).fieldErrors, degerler: ham };
  }

  try {
    if (formData.has("id")) {
      const id = idOku(String(formData.get("id")));
      if (id === null || !(await rozetGuncelle(id, sonuc.data))) {
        return { mesaj: "Rozet bulunamadı.", degerler: ham };
      }
    } else {
      await rozetOlustur(sonuc.data);
    }
  } catch (e) {
    if (
      e instanceof Prisma.PrismaClientKnownRequestError &&
      e.code === "P2002"
    ) {
      return {
        hatalar: { ad: ["Bu adla kayıtlı bir rozet zaten var"] },
        degerler: ham,
      };
    }
    throw e;
  }
  revalidatePath("/profil");
  revalidatePath("/admin");

  return { basarili: true };
}

export async function rozetSilAction(id: number) {
  if ((await mevcutKullanici())?.rol !== "yonetici") {
    throw new Error("Bu işlem için yönetici olmalısınız.");
  }

  await rozetSil(id);
  revalidatePath("/profil");
  revalidatePath("/admin");
}
