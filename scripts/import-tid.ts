import fs from "node:fs";
import path from "node:path";

export type TidTur = "harf" | "kelime";
export type TidZorluk = "kolay" | "orta" | "zor";
export type TidDurum = "tam" | "eksik" | "icerik_yok";

export interface TidKayit {
  id: string;
  tur: TidTur;
  metin: string;
  gorsel_url: string | null;
  video_url: string | null;
  aciklama: string;
  zorluk: TidZorluk;
  kaynak_url: string | null;
  durum: TidDurum;
}

interface HedefGirdi {
  id: string;
  tur: TidTur;
  metin: string;
  aranacaklar: string[];
  zorluk: TidZorluk;
}

const BASE_URL = "https://tidsozluk.aile.gov.tr";
const SOZCUK_ARAMA_YOLU = `/tr/${encodeURIComponent("Sözcük")}/Arama`;
const BEKLEME_MS = 900;
const PROJE_KOK = process.cwd();
const VERI_DOSYASI = path.join(PROJE_KOK, "data", "tid-content.json");
const MEDYA_KLASORU = path.join(PROJE_KOK, "public", "media");

const TURK_HARFLERI = [
  "A", "B", "C", "Ç", "D", "E", "F", "G", "Ğ", "H",
  "I", "İ", "J", "K", "L", "M", "N", "O", "Ö", "P",
  "R", "S", "Ş", "T", "U", "Ü", "V", "Y", "Z",
];

const TEMEL_KELIMELER: Array<{
  slug: string;
  metin: string;
  aranacaklar: string[];
  zorluk: TidZorluk;
}> = [
  // Selamlaşma ve İletişim
  { slug: "merhaba", metin: "Merhaba", aranacaklar: ["merhaba"], zorluk: "kolay" },
  { slug: "tesekkur", metin: "Teşekkür", aranacaklar: ["teşekkür", "teşekkür etmek"], zorluk: "kolay" },
  { slug: "gunaydin", metin: "Günaydın", aranacaklar: ["günaydın"], zorluk: "kolay" },
  { slug: "hos-geldin", metin: "Hoş Geldin", aranacaklar: ["hoş geldin", "hoş geldiniz"], zorluk: "orta" },
  { slug: "nasilsin", metin: "Nasılsın", aranacaklar: ["nasıl", "nasılsın"], zorluk: "kolay" },
  { slug: "evet", metin: "Evet", aranacaklar: ["evet"], zorluk: "kolay" },
  { slug: "hayir", metin: "Hayır", aranacaklar: ["hayır"], zorluk: "kolay" },
  { slug: "lutfen", metin: "Lütfen", aranacaklar: ["lütfen"], zorluk: "kolay" },
  { slug: "ozur", metin: "Özür", aranacaklar: ["özür", "özür dilemek"], zorluk: "orta" },
  { slug: "iyi", metin: "İyi", aranacaklar: ["iyi"], zorluk: "kolay" },

  // Aile ve İnsanlar
  { slug: "aile", metin: "Aile", aranacaklar: ["aile"], zorluk: "kolay" },
  { slug: "anne", metin: "Anne", aranacaklar: ["anne"], zorluk: "kolay" },
  { slug: "baba", metin: "Baba", aranacaklar: ["baba"], zorluk: "kolay" },
  { slug: "kardes", metin: "Kardeş", aranacaklar: ["kardeş"], zorluk: "kolay" },
  { slug: "cocuk", metin: "Çocuk", aranacaklar: ["çocuk"], zorluk: "kolay" },
  { slug: "arkadas", metin: "Arkadaş", aranacaklar: ["arkadaş"], zorluk: "kolay" },
  { slug: "ogretmen", metin: "Öğretmen", aranacaklar: ["öğretmen"], zorluk: "orta" },
  { slug: "ogrenci", metin: "Öğrenci", aranacaklar: ["öğrenci"], zorluk: "orta" },
  { slug: "doktor", metin: "Doktor", aranacaklar: ["doktor"], zorluk: "orta" },
  { slug: "insan", metin: "İnsan", aranacaklar: ["insan"], zorluk: "kolay" },

  // Günlük Yaşam ve Mekânlar
  { slug: "ev", metin: "Ev", aranacaklar: ["ev"], zorluk: "kolay" },
  { slug: "okul", metin: "Okul", aranacaklar: ["okul"], zorluk: "kolay" },
  { slug: "hastane", metin: "Hastane", aranacaklar: ["hastane"], zorluk: "orta" },
  { slug: "su", metin: "Su", aranacaklar: ["su"], zorluk: "kolay" },
  { slug: "ekmek", metin: "Ekmek", aranacaklar: ["ekmek"], zorluk: "kolay" },
  { slug: "yemek", metin: "Yemek", aranacaklar: ["yemek"], zorluk: "kolay" },
  { slug: "cay", metin: "Çay", aranacaklar: ["çay"], zorluk: "kolay" },
  { slug: "araba", metin: "Araba", aranacaklar: ["araba"], zorluk: "kolay" },
  { slug: "kitap", metin: "Kitap", aranacaklar: ["kitap"], zorluk: "kolay" },
  { slug: "saat", metin: "Saat", aranacaklar: ["saat"], zorluk: "orta" },

  // Duygular ve Kavramlar
  { slug: "sevgi", metin: "Sevgi", aranacaklar: ["sevmek", "sevgi"], zorluk: "kolay" },
  { slug: "mutlu", metin: "Mutlu", aranacaklar: ["mutlu"], zorluk: "orta" },
  { slug: "uzgun", metin: "Üzgün", aranacaklar: ["üzgün", "üzülmek"], zorluk: "orta" },
  { slug: "yardim", metin: "Yardım", aranacaklar: ["yardım"], zorluk: "orta" },
  { slug: "turkiye", metin: "Türkiye", aranacaklar: ["türkiye"], zorluk: "orta" },
];

function slugifyTr(metin: string): string {
  const harita: Record<string, string> = {
    ç: "c", Ç: "c", ğ: "g", Ğ: "g", ı: "i", I: "i",
    İ: "i", i: "i", ö: "o", Ö: "o", ş: "s", Ş: "s",
    ü: "u", Ü: "u",
  };
  return metin
    .split("")
    .map((ch) => harita[ch] ?? ch.toLowerCase())
    .join("")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function normalizeTr(metin: string): string {
  return metin.trim().toLocaleLowerCase("tr-TR");
}

function bekle(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function metinGetir(url: string): Promise<string | null> {
  try {
    const yanit = await fetch(url, {
      headers: {
        "User-Agent": "HandLingo-Egitim-Importer/1.0 (Akademik Web Programlama Projesi)",
        Accept: "text/html,application/xhtml+xml",
      },
    });
    if (!yanit.ok) return null;
    return await yanit.text();
  } catch {
    return null;
  }
}

async function dosyaIndir(url: string, hedefYol: string): Promise<boolean> {
  try {
    const yanit = await fetch(url, {
      headers: {
        "User-Agent": "HandLingo-Egitim-Importer/1.0 (Akademik Web Programlama Projesi)",
      },
    });
    if (!yanit.ok) return false;
    const buffer = Buffer.from(await yanit.arrayBuffer());
    if (buffer.length < 100) return false;
    fs.writeFileSync(hedefYol, buffer);
    return true;
  } catch {
    return false;
  }
}

async function robotsKontrolEt(): Promise<boolean> {
  try {
    const yanit = await fetch(`${BASE_URL}/robots.txt`);
    if (yanit.status === 404) {
      console.log("[robots.txt] 404 — kısıtlama kuralı yok, kibar hız limiti ile devam ediliyor.");
      return true;
    }
    const metin = await yanit.text();
    if (/Disallow:\s*\/\s*$/m.test(metin)) {
      console.error("[robots.txt] Tüm siteye erişim yasaklanmış.");
      return false;
    }
    return true;
  } catch {
    return true;
  }
}

function aramaSayfasindanLinkBul(
  html: string,
  aranacaklar: string[],
  sadeceTamEslesme: boolean
): string | null {
  const regex =
    /<a\s+href="(\/tr\/[^"]+\?d=\d+)"[^>]*>[\s\S]*?<h3[^>]*>([^<]+)<\/h3>/gi;
  let match: RegExpExecArray | null;
  const adaylar: Array<{ href: string; parcalar: string[]; tam: string }> = [];

  while ((match = regex.exec(html)) !== null) {
    const href = match[1];
    const etiket = match[2].trim();
    const parcalar = etiket.split(",").map((p) => normalizeTr(p));
    adaylar.push({ href, parcalar, tam: normalizeTr(etiket) });
  }

  // 1. Tam eşleşme önceliği
  for (const aranan of aranacaklar) {
    for (const aday of adaylar) {
      if (aday.tam === aranan || aday.parcalar.includes(aranan)) {
        return aday.href;
      }
    }
  }

  // 2. Kelimeler için ilk sonuç (harflerde asla yanlış kelimeye düşme!)
  if (!sadeceTamEslesme && adaylar.length > 0) {
    return adaylar[0].href;
  }

  return null;
}

function detaySayfasiniCozumle(html: string) {
  const videoAdaylari = [
    /data-target="(\/vidz_proc\/[^"]*\/degiske\/[^"]*_0\.5\.mp4)"/i,
    /src="(\/vidz_proc\/[^"]*\/degiske\/[^"]*\.mp4)(?:#[^"]*)?"/i,
    /data-target="(\/vidz_proc\/[^"]*\/anlam\/[^"]*_0\.5\.mp4)"/i,
    /src="(\/vidz_proc\/[^"]*\/anlam\/[^"]*\.mp4)(?:#[^"]*)?"/i,
  ];

  let videoYolu: string | null = null;
  for (const r of videoAdaylari) {
    const m = html.match(r);
    if (m?.[1]) {
      videoYolu = m[1];
      break;
    }
  }

  const elGorselMatch = html.match(/src="(\/imgz\/degiske_el-konum\/el\/\d+\.png)"/i);
  const elGorselYolu = elGorselMatch?.[1] ?? null;

  const konumMatch = html.match(
    /src="\/imgz\/degiske_el-konum\/konum\/\d+\.png"[^>]*alt="([^"]*)"/i
  );
  const konumMetni = konumMatch?.[1]?.trim() ?? "";

  const aciklama = konumMetni
    ? `El konumu: ${konumMetni}. Videoyu izleyerek el şeklini ve hareketi tekrar edin.`
    : "TİD Sözlüğü video ve el şekli kaydını izleyerek hareketi tekrar edin.";

  return { videoYolu, elGorselYolu, aciklama };
}

function hedefleriOlustur(): HedefGirdi[] {
  const harfler: HedefGirdi[] = TURK_HARFLERI.map((h) => ({
    id: `harf-${slugifyTr(h)}`,
    tur: "harf",
    metin: h,
    aranacaklar: [normalizeTr(h)],
    zorluk: "kolay",
  }));

  const kelimeler: HedefGirdi[] = TEMEL_KELIMELER.map((k) => ({
    id: `kelime-${k.slug}`,
    tur: "kelime",
    metin: k.metin,
    aranacaklar: k.aranacaklar.map(normalizeTr),
    zorluk: k.zorluk,
  }));

  return [...harfler, ...kelimeler];
}

async function main() {
  fs.mkdirSync(path.dirname(VERI_DOSYASI), { recursive: true });
  fs.mkdirSync(MEDYA_KLASORU, { recursive: true });

  const izinVar = await robotsKontrolEt();
  if (!izinVar) process.exit(1);

  let mevcutKayitlar: TidKayit[] = [];
  if (fs.existsSync(VERI_DOSYASI)) {
    try {
      mevcutKayitlar = JSON.parse(fs.readFileSync(VERI_DOSYASI, "utf-8"));
    } catch {
      mevcutKayitlar = [];
    }
  }
  const mevcutHarita = new Map<string, TidKayit>(
    mevcutKayitlar.map((k) => [k.id, k])
  );

  const hedefler = hedefleriOlustur();
  const guncelKayitlar: TidKayit[] = [];

  for (const hedef of hedefler) {
    const onceki = mevcutHarita.get(hedef.id);
    const yerelVideoVar =
      onceki?.video_url &&
      fs.existsSync(path.join(PROJE_KOK, "public", onceki.video_url.replace(/^\//, "")));
    const yerelGorselVar =
      onceki?.gorsel_url &&
      fs.existsSync(path.join(PROJE_KOK, "public", onceki.gorsel_url.replace(/^\//, "")));

    if (onceki && onceki.durum === "tam" && yerelVideoVar && yerelGorselVar) {
      guncelKayitlar.push(onceki);
      continue;
    }

    // Harfler için önceki kontrolde içerik yoksa tekrar 28 istek atma
    if (hedef.tur === "harf" && onceki && onceki.durum === "icerik_yok") {
      guncelKayitlar.push(onceki);
      continue;
    }

    // Sözcük araması (/tr/Sözcük/Arama/{terim})
    let bulunanHref: string | null = null;
    for (const aranan of hedef.aranacaklar) {
      const aramaUrl = `${BASE_URL}${SOZCUK_ARAMA_YOLU}/${encodeURIComponent(aranan)}`;
      console.log(`[Arama] ${hedef.metin} (${aranan})...`);
      const html = await metinGetir(aramaUrl);
      await bekle(BEKLEME_MS);

      if (html) {
        bulunanHref = aramaSayfasindanLinkBul(
          html,
          hedef.aranacaklar,
          hedef.tur === "harf"
        );
        if (bulunanHref) break;
      }
    }

    if (!bulunanHref) {
      guncelKayitlar.push({
        id: hedef.id,
        tur: hedef.tur,
        metin: hedef.metin,
        gorsel_url: null,
        video_url: null,
        aciklama: "İçerik yok",
        zorluk: hedef.zorluk,
        kaynak_url: null,
        durum: "icerik_yok",
      });
      continue;
    }

    const detayUrl = `${BASE_URL}${bulunanHref}`;
    console.log(`[İndiriliyor] ${hedef.metin} -> ${detayUrl}`);
    const detayHtml = await metinGetir(detayUrl);
    await bekle(BEKLEME_MS);

    if (!detayHtml) {
      guncelKayitlar.push({
        id: hedef.id,
        tur: hedef.tur,
        metin: hedef.metin,
        gorsel_url: null,
        video_url: null,
        aciklama: "İçerik yok",
        zorluk: hedef.zorluk,
        kaynak_url: detayUrl,
        durum: "icerik_yok",
      });
      continue;
    }

    const { videoYolu, elGorselYolu, aciklama } = detaySayfasiniCozumle(detayHtml);

    let videoUrl: string | null = null;
    if (videoYolu) {
      const dosyaAdi = `${hedef.id}.mp4`;
      const hedefYol = path.join(MEDYA_KLASORU, dosyaAdi);
      const indirildi = fs.existsSync(hedefYol)
        ? true
        : await dosyaIndir(`${BASE_URL}${videoYolu}`, hedefYol);
      if (indirildi) videoUrl = `/media/${dosyaAdi}`;
      await bekle(300);
    }

    let gorselUrl: string | null = null;
    if (elGorselYolu) {
      const dosyaAdi = `${hedef.id}.png`;
      const hedefYol = path.join(MEDYA_KLASORU, dosyaAdi);
      const indirildi = fs.existsSync(hedefYol)
        ? true
        : await dosyaIndir(`${BASE_URL}${elGorselYolu}`, hedefYol);
      if (indirildi) gorselUrl = `/media/${dosyaAdi}`;
      await bekle(200);
    }

    const durum: TidDurum =
      videoUrl && gorselUrl
        ? "tam"
        : videoUrl || gorselUrl
          ? "eksik"
          : "icerik_yok";

    guncelKayitlar.push({
      id: hedef.id,
      tur: hedef.tur,
      metin: hedef.metin,
      gorsel_url: gorselUrl,
      video_url: videoUrl,
      aciklama: durum === "icerik_yok" ? "İçerik yok" : aciklama,
      zorluk: hedef.zorluk,
      kaynak_url: detayUrl,
      durum,
    });
  }

  fs.writeFileSync(VERI_DOSYASI, JSON.stringify(guncelKayitlar, null, 2), "utf-8");

  const harfKayitlari = guncelKayitlar.filter((k) => k.tur === "harf");
  const kelimeKayitlari = guncelKayitlar.filter((k) => k.tur === "kelime");

  console.log("\n=== TİD İÇE AKTARIM RAPORU ===");
  console.log(
    `Harfler (${harfKayitlari.length}): Video=${harfKayitlari.filter((k) => k.video_url).length}, Görsel=${harfKayitlari.filter((k) => k.gorsel_url).length}, İçerik Yok=${harfKayitlari.filter((k) => k.durum === "icerik_yok").length}`
  );
  console.log(
    `Kelimeler (${kelimeKayitlari.length}): Video=${kelimeKayitlari.filter((k) => k.video_url).length}, Görsel=${kelimeKayitlari.filter((k) => k.gorsel_url).length}, İçerik Yok=${kelimeKayitlari.filter((k) => k.durum === "icerik_yok").length}`
  );
  const eksikKelimeler = kelimeKayitlari
    .filter((k) => k.durum !== "tam")
    .map((k) => k.metin);
  if (eksikKelimeler.length > 0) {
    console.log("Eksik kelimeler:", eksikKelimeler.join(", "));
  }
}

main();
