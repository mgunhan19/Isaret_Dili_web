import "server-only";
import { tumTidIcerikleriniGetir } from "./tidIcerik";
import type { Ders, DersAdimi, TidIcerik } from "./tipler";

// Ders yolu: her derste birkaç yeni işaret öğretilir, sıra buradaki gibidir.
// Bir dersin bütün videoları hazır değilse o ders yolda görünmez.
const DERS_PLANI = [
  { id: "selamlasma", baslik: "Selamlaşma", isaretler: ["kelime-merhaba", "kelime-nasilsin", "kelime-iyi", "kelime-tesekkur"] },
  { id: "kisa-cevaplar", baslik: "Kısa Cevaplar", isaretler: ["kelime-evet", "kelime-hayir", "kelime-lutfen", "kelime-ozur"] },
  { id: "aile", baslik: "Aile", isaretler: ["kelime-anne", "kelime-baba", "kelime-kardes", "kelime-aile"] },
  { id: "insanlar", baslik: "İnsanlar", isaretler: ["kelime-insan", "kelime-cocuk", "kelime-arkadas", "kelime-doktor"] },
  { id: "okul", baslik: "Okul", isaretler: ["kelime-okul", "kelime-ogretmen", "kelime-ogrenci", "kelime-kitap"] },
  { id: "yiyecek-icecek", baslik: "Yiyecek ve İçecek", isaretler: ["kelime-su", "kelime-ekmek", "kelime-yemek", "kelime-cay"] },
  { id: "gunluk-hayat", baslik: "Günlük Hayat", isaretler: ["kelime-ev", "kelime-araba", "kelime-hastane", "kelime-saat"] },
  { id: "duygular", baslik: "Duygular", isaretler: ["kelime-sevgi", "kelime-mutlu", "kelime-uzgun", "kelime-yardim"] },
  { id: "karsilama", baslik: "Karşılama", isaretler: ["kelime-gunaydin", "kelime-hos-geldin", "kelime-turkiye"] },
  { id: "harfler-1", baslik: "Harfler: A - D", isaretler: ["harf-a", "harf-b", "harf-c", "harf-c-cengelli", "harf-d"] },
  { id: "harfler-2", baslik: "Harfler: E - H", isaretler: ["harf-e", "harf-f", "harf-g", "harf-g-yumusak", "harf-h"] },
  { id: "harfler-3", baslik: "Harfler: I - L", isaretler: ["harf-i-noktasiz", "harf-i", "harf-j", "harf-k", "harf-l"] },
  { id: "harfler-4", baslik: "Harfler: M - P", isaretler: ["harf-m", "harf-n", "harf-o", "harf-o-noktali", "harf-p"] },
  { id: "harfler-5", baslik: "Harfler: R - T", isaretler: ["harf-r", "harf-s", "harf-s-cengelli", "harf-t"] },
  { id: "harfler-6", baslik: "Harfler: U - Z", isaretler: ["harf-u", "harf-u-noktali", "harf-v", "harf-y", "harf-z"] },
];

// Yalnızca bütün videoları hazır olan dersler
export function dersleriGetir(): Ders[] {
  const icerikler = new Map(tumTidIcerikleriniGetir().map((k) => [k.id, k]));

  return DERS_PLANI.map((ders) => ({
    id: ders.id,
    baslik: ders.baslik,
    isaretler: ders.isaretler
      .map((id) => icerikler.get(id))
      .filter((k): k is TidIcerik => Boolean(k?.video_url)),
  })).filter(
    (ders, sira) => ders.isaretler.length === DERS_PLANI[sira].isaretler.length
  );
}

// Bir ders, bütün işaretleri öğrenilince tamamlanmış sayılır
export function tamamlananDersleriBul(ogrenilenIdler: string[]): string[] {
  return dersleriGetir()
    .filter((ders) => ders.isaretler.every((k) => ogrenilenIdler.includes(k.id)))
    .map((ders) => ders.id);
}

// Dersler sırayla açılır: önceki ders bitmeden sonraki yapılamaz
export function dersAcikMi(dersId: string, tamamlananDersler: string[]): boolean {
  const dersler = dersleriGetir();
  const sira = dersler.findIndex((d) => d.id === dersId);
  if (sira === -1) return false;
  return (
    sira === 0 ||
    tamamlananDersler.includes(dersId) ||
    tamamlananDersler.includes(dersler[sira - 1].id)
  );
}

// Şıklar: doğru cevap + öğretilmiş işaretlerden ona en yakın 3 tanesi.
// Alfabetik sıralanır ki doğru cevap hep aynı yerde durmasın.
function secenekleriSec(hedef: TidIcerik, ogretilenler: TidIcerik[]) {
  const hedefSirasi = ogretilenler.indexOf(hedef);
  const yakinlar = ogretilenler
    .map((kayit, sira) => ({ kayit, uzaklik: Math.abs(sira - hedefSirasi) }))
    .sort((a, b) => a.uzaklik - b.uzaklik)
    .slice(0, 4)
    .map((y) => y.kayit);
  return yakinlar.sort((a, b) => a.metin.localeCompare(b.metin, "tr"));
}

// Kelimeyi harflerinden kurma sorusunun harfleri. Kısa kelimelere, dersteki
// diğer kelimelerden harf eklenir; alfabetik sıralanınca harfler karışmış olur.
function harfleriHazirla(kelime: string, digerKelimeler: string[]) {
  const harfler = [...kelime];
  for (const harf of digerKelimeler.join("")) {
    if (harfler.length >= 5) break;
    if (!harfler.includes(harf)) harfler.push(harf);
  }
  return harfler.sort((a, b) => a.localeCompare(b, "tr"));
}

function buyukHarf(metin: string) {
  return metin.replaceAll(" ", "").toLocaleUpperCase("tr");
}

// Dersin adımları. Sayfa adımları göstermek, Server Action cevapları kontrol
// etmek için aynı fonksiyonu çağırır. Kural: bir işaret önce öğretilir, sonra sorulur.
export function dersAdimlariniGetir(ders: Ders): DersAdimi[] {
  const dersler = dersleriGetir();
  const dersSirasi = dersler.findIndex((d) => d.id === ders.id);
  const eskiler = dersler.slice(0, dersSirasi).flatMap((d) => d.isaretler);
  const yeniler = ders.isaretler;

  const adimlar: DersAdimi[] = [];
  const ogretilenler = [...eskiler];

  const secmeliSor = (
    hedef: TidIcerik,
    tur: "videodanKelime" | "kelimedenVideo",
    tekrarMi = false
  ) => {
    adimlar.push({
      tip: "soru",
      tur,
      hedef,
      dogruCevap: hedef.id,
      secenekler: secenekleriSec(hedef, ogretilenler),
      tekrarMi,
    });
  };

  const harfDizdir = (hedef: TidIcerik) => {
    const kelime = buyukHarf(hedef.metin);
    if (kelime.length < 2) return; // harf derslerinde dizilecek kelime yok
    adimlar.push({
      tip: "soru",
      tur: "harfDiz",
      hedef,
      dogruCevap: kelime,
      harfler: harfleriHazirla(
        kelime,
        yeniler.filter((k) => k.id !== hedef.id).map((k) => buyukHarf(k.metin))
      ),
      tekrarMi: false,
    });
  };

  // 1) Her işaret öğretilir öğretilmez aynı işaretle ilgili üç soru gelir
  yeniler.forEach((kayit, i) => {
    ogretilenler.push(kayit);
    adimlar.push({ tip: "ogren", kayit });

    if (ogretilenler.length === 1) {
      // İlk dersin ilk kelimesi: şık olacak başka kelime henüz yok
      harfDizdir(kayit);
      return;
    }
    secmeliSor(kayit, "videodanKelime");
    harfDizdir(kayit);
    secmeliSor(kayit, "kelimedenVideo");

    // İlk kelimenin şıklı soruları ikinci kelime öğretilince sorulur
    if (i === 1 && eskiler.length === 0) {
      secmeliSor(yeniler[0], "videodanKelime");
      secmeliSor(yeniler[0], "kelimedenVideo");
    }
  });

  // 2) Önceki derslerden iki işaret tekrar sorulur: biri son dersten, biri daha eskiden
  if (eskiler.length > 0) {
    const sonDers = dersler[dersSirasi - 1].isaretler;
    const sonDersten = sonDers[dersSirasi % sonDers.length];
    const digerleri = eskiler.filter((k) => k.id !== sonDersten.id);
    secmeliSor(sonDersten, "videodanKelime", true);
    secmeliSor(digerleri[(dersSirasi * 3) % digerleri.length], "kelimedenVideo", true);
  }

  // 3) Yeni işaretler karışık olarak bir kez daha: bu video gerçekten o kelime mi?
  yeniler.forEach((hedef, i) => {
    const dogruMu = (i + dersSirasi) % 2 === 0;
    const digeri = yeniler[(i + 1) % yeniler.length];
    adimlar.push({
      tip: "soru",
      tur: "dogruMu",
      hedef,
      dogruCevap: dogruMu ? "evet" : "hayir",
      sorulanKelime: dogruMu ? hedef.metin : digeri.metin,
      tekrarMi: false,
    });
  });

  // 4) Son adım: yalnızca bu derste öğretilenler eşleştirilir
  adimlar.push({
    tip: "eslestirme",
    kayitlar: [...yeniler.slice(1), yeniler[0]],
  });
  return adimlar;
}
