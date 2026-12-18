import "server-only";
import { Prisma } from "@prisma/client";
import { prisma } from "./prisma";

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
