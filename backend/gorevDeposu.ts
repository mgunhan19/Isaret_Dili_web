import "server-only";
import { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import { rozetleriVer } from "./rozetDeposu";
import type { Rozet } from "./tipler";

export interface SunucuGorevi {
  id: number;
  baslik: string;
  aciklama: string;
  xp: number;
  zorluk: "kolay" | "orta" | "zor";
  aktif: boolean;
}

export async function gorevleriListele(
  filtre: { zorluk?: SunucuGorevi["zorluk"]; aktif?: boolean } = {}
): Promise<SunucuGorevi[]> {
  const kayitlar = await prisma.gorev.findMany({
    where: {
      ...(filtre.zorluk !== undefined ? { zorluk: filtre.zorluk } : {}),
      ...(filtre.aktif !== undefined ? { aktif: filtre.aktif } : {}),
    },
    orderBy: { id: "asc" },
    select: {
      id: true,
      baslik: true,
      aciklama: true,
      xp: true,
      zorluk: true,
      aktif: true,
    },
  });

  return kayitlar;
}

export async function gorevGetir(id: number): Promise<SunucuGorevi | undefined> {
  const kayit = await prisma.gorev.findUnique({
    where: { id },
    select: {
      id: true,
      baslik: true,
      aciklama: true,
      xp: true,
      zorluk: true,
      aktif: true,
    },
  });

  return kayit ?? undefined;
}

export async function gorevOlustur(
  veri: Omit<SunucuGorevi, "id">
): Promise<SunucuGorevi> {
  return prisma.gorev.create({
    data: {
      baslik: veri.baslik,
      aciklama: veri.aciklama,
      xp: veri.xp,
      zorluk: veri.zorluk,
      aktif: veri.aktif,
    },
    select: {
      id: true,
      baslik: true,
      aciklama: true,
      xp: true,
      zorluk: true,
      aktif: true,
    },
  });
}

export async function gorevGuncelle(
  id: number,
  degisiklik: Partial<Omit<SunucuGorevi, "id">>
): Promise<SunucuGorevi | undefined> {
  try {
    return await prisma.gorev.update({
      where: { id },
      data: degisiklik,
      select: {
        id: true,
        baslik: true,
        aciklama: true,
        xp: true,
        zorluk: true,
        aktif: true,
      },
    });
  } catch (e) {
    if (
      e instanceof Prisma.PrismaClientKnownRequestError &&
      e.code === "P2025"
    ) {
      return undefined;
    }
    throw e;
  }
}

export async function gorevSil(id: number): Promise<boolean> {
  try {
    await prisma.gorev.delete({ where: { id } });
    return true;
  } catch (e) {
    if (
      e instanceof Prisma.PrismaClientKnownRequestError &&
      e.code === "P2025"
    ) {
      return false;
    }
    throw e;
  }
}

// Görevi kullanıcıya tamamlanmış yazar, XP'sini ve hak ettiği rozetleri verir
// (hepsi ya da hiçbiri). Yeni kazanılan rozetleri döndürür; kullanıcı görevi
// daha önce tamamladıysa null döner.
export async function gorevTamamla(
  kullaniciId: number,
  gorevId: number
): Promise<Rozet[] | null> {
  try {
    return await prisma.$transaction(async (tx) => {
      const gorev = await tx.gorev.findUniqueOrThrow({ where: { id: gorevId } });
      const tamamlanma = {
        mevcutIlerleme: gorev.hedefSayi,
        tamamlandiMi: true,
        tamamlanmaTarihi: new Date(),
      };

      // Yarım kalmış kayıt varsa tamamla, hiç kayıt yoksa oluştur
      const { count } = await tx.kullaniciGorev.updateMany({
        where: { kullaniciId, gorevId, tamamlandiMi: false },
        data: tamamlanma,
      });
      if (count === 0) {
        await tx.kullaniciGorev.create({
          data: { kullaniciId, gorevId, ...tamamlanma },
        });
      }

      await tx.puanKaydi.create({
        data: {
          kullaniciId,
          eylem: `${gorev.baslik} görevi tamamlandı`,
          xp: gorev.xp,
        },
      });
      await tx.kullanici.update({
        where: { id: kullaniciId },
        data: { toplamXp: { increment: gorev.xp } },
      });
      return rozetleriVer(tx, kullaniciId);
    });
  } catch (e) {
    // Bileşik anahtar (kullanıcı + görev) çakıştı: görev zaten tamamlanmış
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return null;
    }
    throw e;
  }
}

export async function tamamlananGorevleriGetir(kullaniciId: number) {
  const kayitlar = await prisma.kullaniciGorev.findMany({
    where: { kullaniciId, tamamlandiMi: true },
    orderBy: { tamamlanmaTarihi: "desc" },
    select: { gorev: { select: { id: true, baslik: true, xp: true } } },
  });
  return kayitlar.map((k) => k.gorev);
}
