import "server-only";
import { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import { rozetleriVer } from "./rozetDeposu";
import type { Gorev, GorevKosulTipi, Rozet } from "./tipler";

export interface SunucuGorevi {
  id: number;
  baslik: string;
  aciklama: string;
  xp: number;
  zorluk: "kolay" | "orta" | "zor";
  aktif: boolean;
  kosulTipi: GorevKosulTipi;
  hedefSayi: number;
  bitisTarihi: Date;
}

const GOREV_ALANLARI = {
  id: true,
  baslik: true,
  aciklama: true,
  xp: true,
  zorluk: true,
  aktif: true,
  kosulTipi: true,
  hedefSayi: true,
  bitisTarihi: true,
} as const;

export async function gorevleriListele(
  filtre: { zorluk?: SunucuGorevi["zorluk"]; aktif?: boolean } = {}
): Promise<SunucuGorevi[]> {
  const kayitlar = await prisma.gorev.findMany({
    where: {
      ...(filtre.zorluk !== undefined ? { zorluk: filtre.zorluk } : {}),
      ...(filtre.aktif !== undefined ? { aktif: filtre.aktif } : {}),
    },
    orderBy: { id: "asc" },
    select: GOREV_ALANLARI,
  });

  return kayitlar;
}

export async function gorevGetir(id: number): Promise<SunucuGorevi | undefined> {
  const kayit = await prisma.gorev.findUnique({
    where: { id },
    select: GOREV_ALANLARI,
  });

  return kayit ?? undefined;
}

export async function gorevOlustur(
  veri: Omit<SunucuGorevi, "id">
): Promise<SunucuGorevi> {
  return prisma.gorev.create({
    data: veri,
    select: GOREV_ALANLARI,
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
      select: GOREV_ALANLARI,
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

// Oyuncunun görevde kaça geldiğini, ders kayıtlarını sayarak bulur.
// Yalnızca görev açıldıktan sonra ve süresi dolmadan yapılan dersler sayılır.
async function ilerlemeHesapla(
  tx: Prisma.TransactionClient,
  kullaniciId: number,
  gorev: { kosulTipi: GorevKosulTipi; olusturmaTarihi: Date; bitisTarihi: Date }
): Promise<number> {
  const kayitlar = await tx.dersTamamlama.findMany({
    where: {
      kullaniciId,
      tamamlanmaTarihi: { gte: gorev.olusturmaTarihi, lte: gorev.bitisTarihi },
      ...(gorev.kosulTipi === "hatasizDers" ? { hatasizMi: true } : {}),
    },
    select: { dersId: true, tamamlanmaTarihi: true },
  });

  // Bir ders bitince her işaret için bir satır yazılır ve hepsinin saati aynıdır.
  // İşaret sayarken farklı işaretlere, ders sayarken farklı saatlere bakarız.
  const farklilar = new Set(
    kayitlar.map((k) =>
      gorev.kosulTipi === "isaretOgren"
        ? k.dersId
        : k.tamamlanmaTarihi.getTime()
    )
  );
  return farklilar.size;
}

const bitisBicimi = new Intl.DateTimeFormat("tr-TR", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Europe/Istanbul",
});

// Görevler sayfası: açık görevler ve giriş yapan oyuncunun ilerlemesi
export async function oyuncuGorevleriniGetir(
  kullaniciId: number
): Promise<Gorev[]> {
  const gorevler = await prisma.gorev.findMany({
    where: { aktif: true, bitisTarihi: { gt: new Date() } },
    orderBy: { bitisTarihi: "asc" },
    include: { kullanicilar: { where: { kullaniciId, tamamlandiMi: true } } },
  });

  return Promise.all(
    gorevler.map(async (g) => {
      const tamamlandiMi = g.kullanicilar.length > 0;
      const ilerleme = tamamlandiMi
        ? g.hedefSayi
        : await ilerlemeHesapla(prisma, kullaniciId, g);
      return {
        id: g.id,
        baslik: g.baslik,
        aciklama: g.aciklama,
        hedefSayi: g.hedefSayi,
        mevcutIlerleme: Math.min(ilerleme, g.hedefSayi),
        xpOdulu: g.xp,
        sonTarih: bitisBicimi.format(g.bitisTarihi),
        tamamlandiMi,
      };
    })
  );
}

export type GorevSonucu =
  | { durum: "tamam"; xp: number; yeniRozetler: Rozet[] }
  | { durum: "kapali" } // görev yok, pasif ya da süresi dolmuş
  | { durum: "eksik" } // hedefe henüz ulaşılmamış
  | { durum: "zaten" }; // ödül daha önce alınmış

// Hedefi kontrol eder; tamamsa görevi, XP'yi ve rozetleri birlikte yazar
// (hepsi ya da hiçbiri).
export async function gorevTamamla(
  kullaniciId: number,
  gorevId: number
): Promise<GorevSonucu> {
  try {
    return await prisma.$transaction(async (tx) => {
      const gorev = await tx.gorev.findFirst({
        where: { id: gorevId, aktif: true, bitisTarihi: { gt: new Date() } },
      });
      if (!gorev) return { durum: "kapali" };

      const ilerleme = await ilerlemeHesapla(tx, kullaniciId, gorev);
      if (ilerleme < gorev.hedefSayi) return { durum: "eksik" };

      await tx.kullaniciGorev.create({
        data: {
          kullaniciId,
          gorevId,
          mevcutIlerleme: gorev.hedefSayi,
          tamamlandiMi: true,
          tamamlanmaTarihi: new Date(),
        },
      });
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
      const yeniRozetler = await rozetleriVer(tx, kullaniciId);
      return { durum: "tamam", xp: gorev.xp, yeniRozetler };
    });
  } catch (e) {
    // Bileşik anahtar (kullanıcı + görev) çakıştı: ödül zaten alınmış
    if (
      e instanceof Prisma.PrismaClientKnownRequestError &&
      e.code === "P2002"
    ) {
      return { durum: "zaten" };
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
