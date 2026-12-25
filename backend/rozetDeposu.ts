import "server-only";
import { randomUUID } from "node:crypto";
import { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import { tamamlananDersleriBul } from "./mufredat";
import { rozetKazanildiMi } from "./oyunlastirma";
import { ROZET_KOSULLARI } from "./veriler";
import type { Rozet } from "./tipler";

const ROZET_ALANLARI = {
  id: true,
  ad: true,
  aciklama: true,
  kosulMetni: true,
  kosulTipi: true,
  hedefDeger: true,
} as const;

export type RozetVerisi = Omit<Rozet, "id" | "kosulMetni">;

export async function rozetleriListele(): Promise<Rozet[]> {
  return prisma.rozet.findMany({
    orderBy: { id: "asc" },
    select: ROZET_ALANLARI,
  });
}

export async function kazanilanRozetIdleriniGetir(kullaniciId: number) {
  const kayitlar = await prisma.kullaniciRozet.findMany({
    where: { kullaniciId },
    select: { rozetId: true },
  });
  return kayitlar.map((k) => k.rozetId);
}

function kosulMetniUret(veri: RozetVerisi) {
  return ROZET_KOSULLARI[veri.kosulTipi].metin(veri.hedefDeger);
}

export async function rozetOlustur(veri: RozetVerisi) {
  await prisma.rozet.create({
    data: { ...veri, kod: randomUUID(), kosulMetni: kosulMetniUret(veri) },
  });
}

// Rozet bu arada silinmişse false döner
export async function rozetGuncelle(id: number, veri: RozetVerisi) {
  const { count } = await prisma.rozet.updateMany({
    where: { id },
    data: { ...veri, kosulMetni: kosulMetniUret(veri) },
  });
  return count > 0;
}

export async function rozetSil(id: number) {
  await prisma.rozet.deleteMany({ where: { id } });
}

// Kullanıcının koşulunu sağladığı ama henüz almadığı rozetleri verir, yeni alınanları döndürür.
// Puan yazan transaction'ın son adımı olarak çağrılır; böylece güncel sayıları görür.
export async function rozetleriVer(
  tx: Prisma.TransactionClient,
  kullaniciId: number
): Promise<Rozet[]> {
  const kullanici = await tx.kullanici.findUniqueOrThrow({
    where: { id: kullaniciId },
    select: {
      toplamXp: true,
      gunlukSeri: true,
      hatasizOturumSayisi: true,
      dersTamamlamalari: { distinct: ["dersId"], select: { dersId: true } },
      _count: { select: { gorevler: { where: { tamamlandiMi: true } } } },
    },
  });
  const adaylar = await tx.rozet.findMany({
    where: { kullanicilar: { none: { kullaniciId } } },
    orderBy: { id: "asc" },
    select: ROZET_ALANLARI,
  });

  const yeniler = adaylar.filter((rozet) =>
    rozetKazanildiMi(
      {
        dersSayisi: tamamlananDersleriBul(
          kullanici.dersTamamlamalari.map((d) => d.dersId)
        ).length,
        hatasizOturum: kullanici.hatasizOturumSayisi,
        gunlukSeri: kullanici.gunlukSeri,
        gorevSayisi: kullanici._count.gorevler,
        toplamXp: kullanici.toplamXp,
      },
      rozet
    )
  );

  await tx.kullaniciRozet.createMany({
    data: yeniler.map((rozet) => ({ kullaniciId, rozetId: rozet.id })),
    skipDuplicates: true,
  });
  return yeniler;
}
