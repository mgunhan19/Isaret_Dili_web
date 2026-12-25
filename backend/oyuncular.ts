import "server-only";
import { prisma } from "./prisma";
import { tamamlananDersleriBul } from "./mufredat";
import { guncelSeri } from "./oyunlastirma";
import type { LiderlikOyuncusu, Oyuncu } from "./tipler";

const YEDI_GUN = 7 * 24 * 60 * 60 * 1000;

const tarihBicimi = new Intl.DateTimeFormat("tr-TR", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Europe/Istanbul",
});

// Giriş yapan kullanıcının kendi profil verisi (parola hash'i seçilmez)
export async function oyuncuGetir(id: number): Promise<Oyuncu | null> {
  const k = await prisma.kullanici.findUnique({
    where: { id },
    select: {
      id: true,
      ad: true,
      eposta: true,
      rol: true,
      toplamXp: true,
      gunlukSeri: true,
      sonAktiviteTarihi: true,
      hatasizOturumSayisi: true,
      dersTamamlamalari: { distinct: ["dersId"], select: { dersId: true } },
      puanKayitlari: { orderBy: { tarih: "desc" }, take: 20 },
      _count: { select: { gorevler: { where: { tamamlandiMi: true } } } },
    },
  });
  if (!k) return null;

  const haftalik = await prisma.puanKaydi.aggregate({
    where: { kullaniciId: id, tarih: { gte: new Date(Date.now() - YEDI_GUN) } },
    _sum: { xp: true },
  });

  const ogrenilenIsaretler = k.dersTamamlamalari.map((d) => d.dersId);

  return {
    id: String(k.id),
    ad: k.ad,
    email: k.eposta,
    rol: k.rol,
    toplamXp: k.toplamXp,
    haftalikXp: haftalik._sum.xp ?? 0,
    gunlukSeri: guncelSeri(k.gunlukSeri, k.sonAktiviteTarihi, new Date()),
    ogrenilenIsaretler,
    tamamlananDersler: tamamlananDersleriBul(ogrenilenIsaretler),
    hatasizOturumSayisi: k.hatasizOturumSayisi,
    tamamlananGorevSayisi: k._count.gorevler,
    puanGecmisi: k.puanKayitlari.map((p) => ({
      id: String(p.id),
      eylem: p.eylem,
      xp: p.xp,
      tarih: tarihBicimi.format(p.tarih),
    })),
  };
}

// Liderlik tablosu: herkese gösterildiği için e-posta gibi alanlar seçilmez
export async function liderlikOyunculariniGetir(): Promise<LiderlikOyuncusu[]> {
  const [kullanicilar, haftalik] = await Promise.all([
    prisma.kullanici.findMany({
      select: {
        id: true,
        ad: true,
        toplamXp: true,
        gunlukSeri: true,
        sonAktiviteTarihi: true,
      },
    }),
    prisma.puanKaydi.groupBy({
      by: ["kullaniciId"],
      where: { tarih: { gte: new Date(Date.now() - YEDI_GUN) } },
      _sum: { xp: true },
    }),
  ]);

  const haftalikXp = new Map(haftalik.map((h) => [h.kullaniciId, h._sum.xp ?? 0]));
  return kullanicilar.map((k) => ({
    id: String(k.id),
    ad: k.ad,
    toplamXp: k.toplamXp,
    haftalikXp: haftalikXp.get(k.id) ?? 0,
    gunlukSeri: guncelSeri(k.gunlukSeri, k.sonAktiviteTarihi, new Date()),
  }));
}
