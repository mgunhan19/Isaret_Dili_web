import "server-only";
import { prisma } from "./prisma";
import { rozetleriVer } from "./rozetDeposu";
import { gunFarki, seviyeHesapla, yeniSeriHesapla } from "./oyunlastirma";
import { GECME_YUZDESI, PUAN_KURALLARI } from "./veriler";
import type { Ders, DersAdimi, DersSonucu, PratikCevaplari } from "./tipler";

// Cevapları doğru yanıtlarla karşılaştırır. Eksik cevap varsa null döner.
export function cevaplariDegerlendir(
  adimlar: DersAdimi[],
  { secimler, eslestirmeler }: PratikCevaplari
) {
  let dogruSayisi = 0;
  let yanlisSayisi = 0;

  for (const [sira, adim] of adimlar.entries()) {
    if (adim.tip === "soru") {
      // Hatalı sorular ders sonunda tekrar sorulur ama puana ilk cevap sayılır
      const secim = secimler.find((s) => s.adim === sira);
      if (!secim) return null;
      if (secim.cevap === adim.dogruCevap) dogruSayisi++;
      else yanlisSayisi++;
    }

    if (adim.tip === "eslestirme") {
      const idler = adim.kayitlar.map((k) => k.id);
      const gecersizVar = eslestirmeler.some(
        (e) => !idler.includes(e.medyaId) || !idler.includes(e.metinId)
      );
      const hepsiEslesti = idler.every((id) =>
        eslestirmeler.some((e) => e.medyaId === id && e.metinId === id)
      );
      if (gecersizVar || !hepsiEslesti) return null;
      dogruSayisi += idler.length;
      yanlisSayisi += eslestirmeler.filter((e) => e.medyaId !== e.metinId).length;
    }
  }

  return {
    hatasizMi: yanlisSayisi === 0,
    dogrulukYuzdesi: Math.floor((dogruSayisi / (dogruSayisi + yanlisSayisi)) * 100),
  };
}

// Dersi, XP'yi, günlük seriyi ve rozetleri tek transaction'da yazar (hepsi ya da hiçbiri)
export async function dersiTamamla(
  kullaniciId: number,
  ders: Ders,
  sonuc: { hatasizMi: boolean; dogrulukYuzdesi: number }
): Promise<DersSonucu> {
  const { hatasizMi, dogrulukYuzdesi } = sonuc;
  if (dogrulukYuzdesi < GECME_YUZDESI) {
    return { gecti: false, dogrulukYuzdesi };
  }

  return prisma.$transaction(async (tx) => {
    const simdi = new Date();

    // Bu ilk güncelleme kullanıcı satırını kilitler: aynı anda gelen ikinci istek
    // burada bekler, böylece aynı ders için iki kez puan yazılamaz
    const kullanici = await tx.kullanici.update({
      where: { id: kullaniciId },
      data: { hatasizOturumSayisi: { increment: hatasizMi ? 1 : 0 } },
      select: { toplamXp: true, gunlukSeri: true, sonAktiviteTarihi: true },
    });

    // Dersin her işareti için ayrı kayıt tutulur; işaretlerin hepsi varsa ders bitmiştir
    const isaretIdleri = ders.isaretler.map((k) => k.id);
    const oncekiler = await tx.dersTamamlama.findMany({
      where: { kullaniciId, dersId: { in: isaretIdleri } },
      orderBy: { tamamlanmaTarihi: "desc" },
      select: { dersId: true, tamamlanmaTarihi: true },
    });
    const ogrenilmisIdler = oncekiler.map((o) => o.dersId);
    const dahaOnceBitti = isaretIdleri.every((id) => ogrenilmisIdler.includes(id));

    await tx.dersTamamlama.createMany({
      data: isaretIdleri.map((id) => ({
        kullaniciId,
        dersId: id,
        dogrulukYuzdesi,
        hatasizMi,
        ilkTamamlamaMi: !ogrenilmisIdler.includes(id),
        tamamlanmaTarihi: simdi,
      })),
    });

    // Kazanılan puanlar: aynı ders aynı gün içinde ikinci kez XP vermez
    const puanlar: { eylem: string; xp: number }[] = [];
    if (!dahaOnceBitti) {
      puanlar.push({
        eylem: `${ders.baslik} dersi tamamlandı`,
        xp: PUAN_KURALLARI.yeniDers,
      });
    } else if (gunFarki(oncekiler[0].tamamlanmaTarihi, simdi) > 0) {
      puanlar.push({
        eylem: `${ders.baslik} dersi tekrar edildi`,
        xp: PUAN_KURALLARI.dersTekrari,
      });
    }
    if (hatasizMi && puanlar.length > 0) {
      puanlar.push({
        eylem: "Hatasız oturum bonusu",
        xp: PUAN_KURALLARI.hatasizBonus,
      });
    }

    const seri = yeniSeriHesapla(
      kullanici.gunlukSeri,
      kullanici.sonAktiviteTarihi,
      simdi
    );
    if (seri.bonusVar) {
      puanlar.push({
        eylem: "Günlük seri (streak) bonusu",
        xp: PUAN_KURALLARI.seriBonusu,
      });
    }

    const kazanilanXp = puanlar.reduce((toplam, p) => toplam + p.xp, 0);
    const yeniToplam = kullanici.toplamXp + kazanilanXp;

    await tx.puanKaydi.createMany({
      data: puanlar.map((p) => ({ ...p, kullaniciId, tarih: simdi })),
    });
    await tx.kullanici.update({
      where: { id: kullaniciId },
      data: {
        toplamXp: yeniToplam,
        gunlukSeri: seri.gunlukSeri,
        sonAktiviteTarihi: simdi,
      },
    });

    const yeniRozetler = await rozetleriVer(tx, kullaniciId);
    const yeniSeviye = seviyeHesapla(yeniToplam);

    return {
      gecti: true,
      dogrulukYuzdesi,
      hatasizMi,
      puanlar,
      kazanilanXp,
      gunlukSeri: seri.gunlukSeri,
      yeniSeviye:
        yeniSeviye.seviye > seviyeHesapla(kullanici.toplamXp).seviye
          ? { seviye: yeniSeviye.seviye, unvan: yeniSeviye.unvan }
          : null,
      yeniRozetler: yeniRozetler.map((r) => ({ id: r.id, ad: r.ad })),
    };
  });
}
