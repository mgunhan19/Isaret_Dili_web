"use server";

import * as z from "zod";
import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { gorevOlustur, gorevSil } from "@/backend/gorevDeposu";
import { AdminGirisSemasi, GorevOlusturSemasi } from "@/backend/semalar";

export type GirisFormDurumu = {
  basarili?: boolean;
  genelHata?: string;
  hatalar?: Partial<Record<string, string[]>>;
  degerler?: Record<string, string>;
};

export async function adminGirisYap(
  _onceki: GirisFormDurumu,
  formData: FormData
): Promise<GirisFormDurumu> {
  const ham = {
    email: String(formData.get("email") ?? ""),
    sifre: String(formData.get("sifre") ?? ""),
  };

  const sonuc = AdminGirisSemasi.safeParse(ham);
  if (!sonuc.success) {
    return {
      hatalar: z.flattenError(sonuc.error).fieldErrors,
      degerler: { email: ham.email },
    };
  }

  const beklenenEmail = process.env.ADMIN_EMAIL;
  const beklenenSifre = process.env.ADMIN_PASSWORD;

  if (
    !beklenenEmail ||
    !beklenenSifre ||
    sonuc.data.email !== beklenenEmail ||
    sonuc.data.sifre !== beklenenSifre
  ) {
    return {
      genelHata: "Hatalı yönetici e-posta veya şifresi.",
      degerler: { email: ham.email },
    };
  }

  return { basarili: true };
}

export type GorevFormDurumu = {
  basarili?: boolean;
  hatalar?: Partial<Record<string, string[]>>;
  degerler?: Record<string, string>;
};

export async function gorevEkleAction(
  _onceki: GorevFormDurumu,
  formData: FormData
): Promise<GorevFormDurumu> {
  const ham = {
    baslik: String(formData.get("baslik") ?? ""),
    aciklama: String(formData.get("aciklama") ?? ""),
    xp: String(formData.get("xp") ?? ""),
    zorluk: String(formData.get("zorluk") ?? ""),
  };

  const sonuc = GorevOlusturSemasi.safeParse({
    ...ham,
    aktif: formData.get("aktif") === "on",
  });

  if (!sonuc.success) {
    // Hataları ve girilen değerleri forma geri gönder
    return {
      hatalar: z.flattenError(sonuc.error).fieldErrors,
      degerler: ham,
    };
  }

  try {
    await gorevOlustur(sonuc.data);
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
  await gorevSil(id);
  revalidatePath("/gorevler");
  revalidatePath("/admin");
}
