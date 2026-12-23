import "server-only";
import { randomInt, randomUUID } from "node:crypto";
import { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import { dogrulamaKoduGonder } from "./eposta";
import { kullaniciOlustur } from "./kullanicilar";
import { parolaDogrula, parolaHashle } from "./parola";

const DAKIKA = 60 * 1000;
const KOD_OMRU = 10 * DAKIKA;
const TEKRAR_BEKLEME = DAKIKA;
const EN_FAZLA_DENEME = 5;

// Kodu üretip gönderir; veritabanına kodun kendisi değil hash'i yazılır.
// Gönderilemezse null döner.
async function kodUretVeGonder(eposta: string) {
  const kod = String(randomInt(0, 1_000_000)).padStart(6, "0");
  try {
    await dogrulamaKoduGonder(eposta, kod);
  } catch (e) {
    console.error("Doğrulama e-postası gönderilemedi:", e);
    return null;
  }
  return {
    kodHash: await parolaHashle(kod),
    denemeSayisi: 0,
    sonGonderim: new Date(),
    gecerlilik: new Date(Date.now() + KOD_OMRU),
  };
}

function cokErkenMi(sonGonderim: Date) {
  return Date.now() - sonGonderim.getTime() < TEKRAR_BEKLEME;
}

// Başarılıysa bekleyen kaydın kimliğini döndürür
export async function bekleyenKayitOlustur(veri: {
  ad: string;
  eposta: string;
  parolaHash: string;
}): Promise<string | "cok-erken" | "gonderilemedi"> {
  // Bir günden eski, tamamlanmamış kayıtları saklamayız
  await prisma.bekleyenKayit.deleteMany({
    where: { gecerlilik: { lt: new Date(Date.now() - 24 * 60 * DAKIKA) } },
  });

  const onceki = await prisma.bekleyenKayit.findUnique({
    where: { eposta: veri.eposta },
  });
  if (onceki && cokErkenMi(onceki.sonGonderim)) return "cok-erken";

  const kodAlanlari = await kodUretVeGonder(veri.eposta);
  if (!kodAlanlari) return "gonderilemedi";

  // Aynı e-postayla yeniden başlanırsa kimlik de değişir, eski tarayıcı geçersiz kalır
  const alanlar = { ...veri, ...kodAlanlari, id: randomUUID() };
  const kayit = await prisma.bekleyenKayit.upsert({
    where: { eposta: veri.eposta },
    update: alanlar,
    create: alanlar,
  });
  return kayit.id;
}

export async function bekleyenKayitGetir(id: string) {
  return prisma.bekleyenKayit.findUnique({
    where: { id },
    select: { eposta: true },
  });
}

export async function yeniKodGonder(id: string) {
  const kayit = await prisma.bekleyenKayit.findUnique({ where: { id } });
  if (!kayit) return "yok" as const;
  if (cokErkenMi(kayit.sonGonderim)) return "cok-erken" as const;

  const kodAlanlari = await kodUretVeGonder(kayit.eposta);
  if (!kodAlanlari) return "gonderilemedi" as const;

  await prisma.bekleyenKayit.updateMany({ where: { id }, data: kodAlanlari });
  return "gonderildi" as const;
}

export async function koduDogrula(id: string, kod: string) {
  // Deneme hakkı kontrolden önce tek sorguda düşülür; aynı anda gelen istekler sınırı aşamaz
  const { count } = await prisma.bekleyenKayit.updateMany({
    where: {
      id,
      denemeSayisi: { lt: EN_FAZLA_DENEME },
      gecerlilik: { gt: new Date() },
    },
    data: { denemeSayisi: { increment: 1 } },
  });

  const kayit = await prisma.bekleyenKayit.findUnique({ where: { id } });
  if (!kayit) return { durum: "yok" } as const;
  if (count === 0) {
    return kayit.denemeSayisi >= EN_FAZLA_DENEME
      ? ({ durum: "cok-deneme" } as const)
      : ({ durum: "suresi-doldu" } as const);
  }
  if (!(await parolaDogrula(kod, kayit.kodHash))) {
    return { durum: "yanlis" } as const;
  }

  try {
    const kullanici = await kullaniciOlustur({
      ad: kayit.ad,
      eposta: kayit.eposta,
      parolaHash: kayit.parolaHash,
    });
    await prisma.bekleyenKayit.deleteMany({ where: { id } });
    return { durum: "tamam", kullanici } as const;
  } catch (e) {
    // Aynı e-posta bu arada başka bir istekle kaydedildiyse
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return { durum: "kayitli" } as const;
    }
    throw e;
  }
}
