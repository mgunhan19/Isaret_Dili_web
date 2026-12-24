import "server-only";
import { prisma } from "./prisma";
import { rozetleriVer } from "./rozetDeposu";
import { gunFarki, seviyeHesapla, yeniSeriHesapla } from "./oyunlastirma";
import { GECME_YUZDESI, PUAN_KURALLARI } from "./veriler";
import type { DersSonucu, PratikCevaplari, TidIcerik } from "./tipler";

// Cevapları doğru yanıtlarla karşılaştırır. Eksik veya soruda olmayan cevap varsa null döner.
export function cevaplariDegerlendir(
  dersId: string,
  sorular: { secenekler: TidIcerik[]; eslestirmeKayitlari: TidIcerik[] },
  cevaplar: PratikCevaplari
) {
  const { quizCevabi, eslestirmeler } = cevaplar;
  if (!sorular.secenekler.some((s) => s.id === quizCevabi)) return null;

  const kayitIdleri = sorular.eslestirmeKayitlari.map((k) => k.id);
  const gecersizVar = eslestirmeler.some(
    (e) => !kayitIdleri.includes(e.medyaId) || !kayitIdleri.includes(e.metinId)
  );
  const dogruEslesenler = eslestirmeler.filter((e) => e.medyaId === e.metinId);
  const hepsiEslesti = kayitIdleri.every((id) =>
    dogruEslesenler.some((e) => e.medyaId === id)
  );
  if (gecersizVar || !hepsiEslesti) return null;

  const dogruSayisi = (quizCevabi === dersId ? 1 : 0) + kayitIdleri.length;
  const yanlisSayisi =
    (quizCevabi === dersId ? 0 : 1) +
    eslestirmeler.filter((e) => e.medyaId !== e.metinId).length;

  return {
    hatasizMi: yanlisSayisi === 0,
    dogrulukYuzdesi: Math.floor((dogruSayisi / (dogruSayisi + yanlisSayisi)) * 100),
  };
}

// Dersi, XP'yi, günlük seriyi ve rozetleri tek transaction'da yazar (hepsi ya da hiçbiri)
export async function dersiTamamla(
  kullaniciId: number,
  ders: TidIcerik,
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

    const sonTamamlama = await tx.dersTamamlama.findFirst({
      where: { kullaniciId, dersId: ders.id },
      orderBy: { tamamlanmaTarihi: "desc" },
      select: { tamamlanmaTarihi: true },
    });
    await tx.dersTamamlama.create({
      data: {
        kullaniciId,
        dersId: ders.id,
        dogrulukYuzdesi,
        hatasizMi,
        ilkTamamlamaMi: !sonTamamlama,
        tamamlanmaTarihi: simdi,
      },
    });

    // Kazanılan puanlar: aynı ders aynı gün içinde ikinci kez XP vermez
    const puanlar: { eylem: string; xp: number }[] = [];
    if (!sonTamamlama) {
      puanlar.push({
        eylem: `${ders.metin} dersi tamamlandı`,
        xp: PUAN_KURALLARI.yeniDers,
      });
    } else if (gunFarki(sonTamamlama.tamamlanmaTarihi, simdi) > 0) {
      puanlar.push({
        eylem: `${ders.metin} dersi tekrar edildi`,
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
