import fs from "node:fs";
import path from "node:path";
import { randomBytes, scrypt } from "node:crypto";
import { promisify } from "node:util";
import dotenv from "dotenv";
import {
  GorevKosulTipi,
  PrismaClient,
  Rol,
  RozetKosulTipi,
  TidDurum,
  TidTur,
  Zorluk,
} from "@prisma/client";

// .env.local dosyasını yükle (yoksa standart .env kullanılır)
dotenv.config({ path: path.join(process.cwd(), ".env.local") });
dotenv.config();

const prisma = new PrismaClient();
const scryptAsync = promisify(scrypt) as (
  parola: string,
  tuz: Buffer,
  uzunluk: number
) => Promise<Buffer>;

// Hafta 12 ders notundaki "tuzHex:hashHex" biçimiyle uyumlu scrypt hash üretici
async function parolaHashle(parola: string): Promise<string> {
  const tuz = randomBytes(16);
  const hash = await scryptAsync(parola, tuz, 64);
  return `${tuz.toString("hex")}:${hash.toString("hex")}`;
}

interface HamTidKaydi {
  id: string;
  tur: TidTur;
  metin: string;
  gorsel_url: string | null;
  video_url: string | null;
  aciklama: string;
  zorluk: Zorluk;
  kaynak_url: string | null;
  durum: TidDurum;
}

const ROZET_TOHUMLARI: Array<{
  kod: string;
  ad: string;
  aciklama: string;
  kosulMetni: string;
  kosulTipi: RozetKosulTipi;
  hedefDeger: number;
  nadir: boolean;
}> = [
  {
    kod: "ilk-adim",
    ad: "İlk Adım",
    aciklama: "İşaret dili yolculuğuna ilk adımı attın.",
    kosulMetni: "En az 1 ders tamamlamak",
    kosulTipi: "dersSayisi",
    hedefDeger: 1,
    nadir: false,
  },
  {
    kod: "alfabe-kasifi",
    ad: "Alfabe Kaşifi",
    aciklama: "Temel işaretlerde ustalaşmaya başladın.",
    kosulMetni: "5 farklı ders tamamlamak",
    kosulTipi: "dersSayisi",
    hedefDeger: 5,
    nadir: false,
  },
  {
    kod: "hatasiz-usta",
    ad: "Hatasız Usta",
    aciklama: "Kusursuz odaklanma ile dersi bitirdin.",
    kosulMetni: "En az 1 oturumu %100 doğrulukla tamamlamak",
    kosulTipi: "hatasizOturum",
    hedefDeger: 1,
    nadir: false,
  },
  {
    kod: "alev-bekcisi",
    ad: "Alev Bekçisi",
    aciklama: "Düzenli çalışma alışkanlığı kazandın.",
    kosulMetni: "Art arda 3 gün seri (streak) yakalamak",
    kosulTipi: "gunlukSeri",
    hedefDeger: 3,
    nadir: true,
  },
  {
    kod: "gorev-avcisi",
    ad: "Görev Avcısı",
    aciklama: "Meydan okumaları başarıyla tamamladın.",
    kosulMetni: "En az 3 süreli görevi tamamlamak",
    kosulTipi: "gorevSayisi",
    hedefDeger: 3,
    nadir: true,
  },
  {
    kod: "puan-sampiyonu",
    ad: "Puan Şampiyonu",
    aciklama: "Yüksek deneyime ulaşan seçkin öğrencilerden birisin.",
    kosulMetni: "Toplam 500 XP barajına ulaşmak",
    kosulTipi: "toplamXp",
    hedefDeger: 500,
    nadir: true,
  },
];

const GOREV_TOHUMLARI: Array<{
  baslik: string;
  aciklama: string;
  hedefSayi: number;
  xp: number;
  zorluk: Zorluk;
  kosulTipi: GorevKosulTipi;
  bitisTarihi: Date;
  aktif: boolean;
}> = [
  {
    baslik: "Günün İlk Dersi",
    aciklama: "Bugün en az 1 Türk İşaret Dili dersini başarıyla tamamla.",
    hedefSayi: 1,
    xp: 20,
    zorluk: "kolay",
    kosulTipi: "dersTamamla",
    bitisTarihi: gunSonra(1),
    aktif: true,
  },
  {
    baslik: "Sabah Rutini",
    aciklama: "Güne 2 ders tamamlayarak başla.",
    hedefSayi: 2,
    xp: 30,
    zorluk: "kolay",
    kosulTipi: "dersTamamla",
    bitisTarihi: gunSonra(1),
    aktif: true,
  },
  {
    baslik: "Alfabe Maratonu",
    aciklama: "Hafta bitmeden 8 farklı TİD işaretini çalış.",
    hedefSayi: 8,
    xp: 50,
    zorluk: "orta",
    kosulTipi: "isaretOgren",
    bitisTarihi: gunSonra(7),
    aktif: true,
  },
  {
    baslik: "Hatasız Pratik",
    aciklama: "Bir ders quizini hiç hata yapmadan %100 doğrulukla bitir.",
    hedefSayi: 1,
    xp: 40,
    zorluk: "zor",
    kosulTipi: "hatasizDers",
    bitisTarihi: gunSonra(7),
    aktif: true,
  },
];

function gunOnce(gun: number): Date {
  return new Date(Date.now() - gun * 24 * 60 * 60 * 1000);
}

function gunSonra(gun: number): Date {
  return new Date(Date.now() + gun * 24 * 60 * 60 * 1000);
}

async function main() {
  console.log("HandLingo veritabanı tohumlama (seed) başlıyor...");

  // 1. Dersler (data/tid-content.json -> tekilleştirerek upsert)
  const veriYolu = path.join(process.cwd(), "data", "tid-content.json");
  const hamIcerik = JSON.parse(fs.readFileSync(veriYolu, "utf-8")) as HamTidKaydi[];

  const benzersizDersler = new Map<string, HamTidKaydi>();
  for (const kayit of hamIcerik) {
    // Aynı id varsa video/görsel içeren veya "tam" olan kaydı tercih et
    const mevcut = benzersizDersler.get(kayit.id);
    if (!mevcut || (mevcut.durum !== "tam" && kayit.durum === "tam")) {
      benzersizDersler.set(kayit.id, kayit);
    }
  }

  for (const ders of benzersizDersler.values()) {
    await prisma.ders.upsert({
      where: { id: ders.id },
      update: {
        tur: ders.tur,
        metin: ders.metin,
        gorselUrl: ders.gorsel_url,
        videoUrl: ders.video_url,
        aciklama: ders.aciklama,
        zorluk: ders.zorluk,
        kaynakUrl: ders.kaynak_url,
        durum: ders.durum,
      },
      create: {
        id: ders.id,
        tur: ders.tur,
        metin: ders.metin,
        gorselUrl: ders.gorsel_url,
        videoUrl: ders.video_url,
        aciklama: ders.aciklama,
        zorluk: ders.zorluk,
        kaynakUrl: ders.kaynak_url,
        durum: ders.durum,
      },
    });
  }
  console.log(`✓ ${benzersizDersler.size} TİD dersi eklendi/güncellendi.`);

  // 2. Rozetler
  const rozetHaritasi = new Map<string, number>();
  for (const rozet of ROZET_TOHUMLARI) {
    const kayit = await prisma.rozet.upsert({
      where: { kod: rozet.kod },
      update: {
        ad: rozet.ad,
        aciklama: rozet.aciklama,
        kosulMetni: rozet.kosulMetni,
        kosulTipi: rozet.kosulTipi,
        hedefDeger: rozet.hedefDeger,
        nadir: rozet.nadir,
      },
      create: rozet,
    });
    rozetHaritasi.set(kayit.kod, kayit.id);
  }
  console.log(`✓ ${ROZET_TOHUMLARI.length} rozet eklendi/güncellendi.`);

  // 3. Görevler
  const gorevListesi: Array<{ id: number; baslik: string }> = [];
  for (const gorev of GOREV_TOHUMLARI) {
    const kayit = await prisma.gorev.upsert({
      where: { baslik: gorev.baslik },
      update: {
        aciklama: gorev.aciklama,
        hedefSayi: gorev.hedefSayi,
        xp: gorev.xp,
        zorluk: gorev.zorluk,
        kosulTipi: gorev.kosulTipi,
        bitisTarihi: gorev.bitisTarihi,
        aktif: gorev.aktif,
      },
      create: gorev,
    });
    gorevListesi.push({ id: kayit.id, baslik: kayit.baslik });
  }
  console.log(`✓ ${GOREV_TOHUMLARI.length} görev eklendi/güncellendi.`);

  // 4. Demo ve Örnek Kullanıcılar
  // Demo Yönetici: admin@handlingo.dev / Admin123!
  // Demo Oyuncu:   oyuncu@handlingo.dev / Oyuncu123!
  const yoneticiHash = await parolaHashle("Admin123!");
  const oyuncuHash = await parolaHashle("Oyuncu123!");

  const ornekKullanicilar: Array<{
    ad: string;
    eposta: string;
    parolaHash: string;
    rol: Rol;
    toplamXp: number;
    gunlukSeri: number;
    hatasizOturumSayisi: number;
    tamamlananDersler: string[];
    tamamlananGorevSayisi: number;
    puanKayitlari: Array<{ eylem: string; xp: number; gunOnce: number }>;
  }> = [
    {
      ad: "Mehmet Günhan",
      eposta: "admin@handlingo.dev",
      parolaHash: yoneticiHash,
      rol: "yonetici",
      toplamXp: 340,
      gunlukSeri: 4,
      hatasizOturumSayisi: 2,
      tamamlananDersler: ["kelime-merhaba", "kelime-aile", "kelime-anne"],
      tamamlananGorevSayisi: 2,
      puanKayitlari: [
        { eylem: "Merhaba dersi tamamlandı", xp: 25, gunOnce: 0 },
        { eylem: "Hatasız oturum bonusu", xp: 10, gunOnce: 0 },
        { eylem: "Günlük seri (streak) bonusu", xp: 10, gunOnce: 0 },
        { eylem: "Aile dersi tamamlandı", xp: 25, gunOnce: 1 },
        { eylem: "Anne dersi tamamlandı", xp: 25, gunOnce: 2 },
        { eylem: "Sabah Rutini görevi tamamlandı", xp: 30, gunOnce: 3 },
        { eylem: "Günün İlk Dersi görevi tamamlandı", xp: 20, gunOnce: 4 },
        { eylem: "Geçmiş pratik oturumları", xp: 195, gunOnce: 14 },
      ],
    },
    {
      ad: "Feyzi Can Cingözler",
      eposta: "oyuncu@handlingo.dev",
      parolaHash: oyuncuHash,
      rol: "oyuncu",
      toplamXp: 420,
      gunlukSeri: 5,
      hatasizOturumSayisi: 3,
      tamamlananDersler: [
        "kelime-merhaba",
        "kelime-aile",
        "kelime-anne",
        "kelime-baba",
        "kelime-evet",
      ],
      tamamlananGorevSayisi: 3,
      puanKayitlari: [
        { eylem: "Baba dersi tamamlandı", xp: 25, gunOnce: 0 },
        { eylem: "Hatasız oturum bonusu", xp: 10, gunOnce: 0 },
        { eylem: "Alfabe Maratonu görevi tamamlandı", xp: 50, gunOnce: 1 },
        { eylem: "Evet dersi tamamlandı", xp: 25, gunOnce: 2 },
        { eylem: "Hatasız Pratik görevi tamamlandı", xp: 40, gunOnce: 3 },
        { eylem: "Sabah Rutini görevi tamamlandı", xp: 30, gunOnce: 5 },
        { eylem: "Geçmiş pratik oturumları", xp: 240, gunOnce: 12 },
      ],
    },
    {
      ad: "Zeynep Kaya",
      eposta: "zeynep@ornek.com",
      parolaHash: oyuncuHash,
      rol: "oyuncu",
      toplamXp: 610,
      gunlukSeri: 7,
      hatasizOturumSayisi: 4,
      tamamlananDersler: [
        "kelime-merhaba",
        "kelime-aile",
        "kelime-anne",
        "kelime-baba",
        "kelime-evet",
        "kelime-su",
      ],
      tamamlananGorevSayisi: 4,
      puanKayitlari: [
        { eylem: "Su dersi tamamlandı", xp: 25, gunOnce: 0 },
        { eylem: "Hatasız oturum bonusu", xp: 10, gunOnce: 0 },
        { eylem: "Alfabe Maratonu görevi tamamlandı", xp: 50, gunOnce: 1 },
        { eylem: "Hatasız Pratik görevi tamamlandı", xp: 40, gunOnce: 2 },
        { eylem: "Etkileşimli pratik oturumları", xp: 105, gunOnce: 4 },
        { eylem: "Geçmiş dönem XP kazanımları", xp: 380, gunOnce: 16 },
      ],
    },
    {
      ad: "Ahmet Yılmaz",
      eposta: "ahmet@ornek.com",
      parolaHash: oyuncuHash,
      rol: "oyuncu",
      toplamXp: 215,
      gunlukSeri: 2,
      hatasizOturumSayisi: 1,
      tamamlananDersler: ["kelime-merhaba", "kelime-aile"],
      tamamlananGorevSayisi: 1,
      puanKayitlari: [
        { eylem: "Aile dersi tamamlandı", xp: 25, gunOnce: 1 },
        { eylem: "Merhaba dersi tamamlandı", xp: 25, gunOnce: 2 },
        { eylem: "Günün İlk Dersi görevi tamamlandı", xp: 20, gunOnce: 3 },
        { eylem: "Geçmiş pratik oturumları", xp: 145, gunOnce: 15 },
      ],
    },
    {
      ad: "Elif Demir",
      eposta: "elif@ornek.com",
      parolaHash: oyuncuHash,
      rol: "oyuncu",
      toplamXp: 95,
      gunlukSeri: 1,
      hatasizOturumSayisi: 0,
      tamamlananDersler: ["kelime-merhaba"],
      tamamlananGorevSayisi: 0,
      puanKayitlari: [
        { eylem: "Merhaba dersi tamamlandı", xp: 25, gunOnce: 0 },
        { eylem: "Etkileşimli pratik oturumu", xp: 15, gunOnce: 2 },
        { eylem: "Geçmiş pratik oturumları", xp: 55, gunOnce: 11 },
      ],
    },
  ];

  for (const k of ornekKullanicilar) {
    const mevcut = await prisma.kullanici.findUnique({
      where: { eposta: k.eposta },
    });

    const kullanici =
      mevcut ??
      (await prisma.kullanici.create({
        data: {
          ad: k.ad,
          eposta: k.eposta,
          parolaHash: k.parolaHash,
          rol: k.rol,
          toplamXp: k.toplamXp,
          gunlukSeri: k.gunlukSeri,
          sonAktiviteTarihi: new Date(),
          hatasizOturumSayisi: k.hatasizOturumSayisi,
        },
      }));

    // Yalnızca yeni oluşturulduysa geçmiş kayıtlarını ekle (seed tekrar çalışırsa çoğaltmaz)
    if (!mevcut) {
      // Tamamlanan dersler
      for (let i = 0; i < k.tamamlananDersler.length; i++) {
        const dersId = k.tamamlananDersler[i];
        if (!benzersizDersler.has(dersId)) continue;
        await prisma.dersTamamlama.create({
          data: {
            kullaniciId: kullanici.id,
            dersId,
            dogrulukYuzdesi: i < k.hatasizOturumSayisi ? 100 : 80,
            hatasizMi: i < k.hatasizOturumSayisi,
            ilkTamamlamaMi: true,
            tamamlanmaTarihi: gunOnce(i),
          },
        });
      }

      // Puan geçmişi
      for (const p of k.puanKayitlari) {
        await prisma.puanKaydi.create({
          data: {
            kullaniciId: kullanici.id,
            eylem: p.eylem,
            xp: p.xp,
            tarih: gunOnce(p.gunOnce),
          },
        });
      }

      // Tamamlanan görevler (bileşik PK ile tekrar önlenir)
      for (let i = 0; i < Math.min(k.tamamlananGorevSayisi, gorevListesi.length); i++) {
        const gorev = gorevListesi[i];
        await prisma.kullaniciGorev.upsert({
          where: {
            kullaniciId_gorevId: {
              kullaniciId: kullanici.id,
              gorevId: gorev.id,
            },
          },
          update: {},
          create: {
            kullaniciId: kullanici.id,
            gorevId: gorev.id,
            mevcutIlerleme: 1,
            tamamlandiMi: true,
            tamamlanmaTarihi: gunOnce(i + 1),
          },
        });
      }

      // Koşulunu sağladığı rozetleri otomatik bağla
      for (const rozet of ROZET_TOHUMLARI) {
        let saglandi = false;
        if (rozet.kosulTipi === "dersSayisi") {
          saglandi = k.tamamlananDersler.length >= rozet.hedefDeger;
        } else if (rozet.kosulTipi === "hatasizOturum") {
          saglandi = k.hatasizOturumSayisi >= rozet.hedefDeger;
        } else if (rozet.kosulTipi === "gunlukSeri") {
          saglandi = k.gunlukSeri >= rozet.hedefDeger;
        } else if (rozet.kosulTipi === "gorevSayisi") {
          saglandi = k.tamamlananGorevSayisi >= rozet.hedefDeger;
        } else if (rozet.kosulTipi === "toplamXp") {
          saglandi = k.toplamXp >= rozet.hedefDeger;
        }

        const rozetId = rozetHaritasi.get(rozet.kod);
        if (saglandi && rozetId) {
          await prisma.kullaniciRozet.upsert({
            where: {
              kullaniciId_rozetId: {
                kullaniciId: kullanici.id,
                rozetId,
              },
            },
            update: {},
            create: {
              kullaniciId: kullanici.id,
              rozetId,
            },
          });
        }
      }
    }
  }

  console.log(`✓ ${ornekKullanicilar.length} kullanıcı ve ilişkili kayıtları hazır.`);
  console.log("  Demo Yönetici -> admin@handlingo.dev / Admin123!");
  console.log("  Demo Oyuncu   -> oyuncu@handlingo.dev / Oyuncu123!");
}

main()
  .catch((hata) => {
    console.error("Seed sırasında hata oluştu:", hata);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
