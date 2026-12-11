import "server-only";

export interface SunucuGorevi {
  id: number;
  baslik: string;
  aciklama: string;
  xp: number;
  zorluk: "kolay" | "orta" | "zor";
  aktif: boolean;
}

// Şimdilik bellekte. Route Handler'lar ve sayfalar ayrı paketlere derlendiği için
// veriyi globalThis üzerinde tutuyoruz; veritabanı (Prisma/PostgreSQL) bağlandığında
// yalnızca bu dosyadaki fonksiyonların içi veritabanı sorgularına çevrilir.
const depo = globalThis as unknown as {
  handlingoGorevler?: SunucuGorevi[];
  handlingoSonId?: number;
};

depo.handlingoGorevler ??= [
  {
    id: 1,
    baslik: "Günün İlk Dersi",
    aciklama: "Bugün en az 1 Türk İşaret Dili dersini başarıyla tamamla.",
    xp: 20,
    zorluk: "kolay",
    aktif: true,
  },
  {
    id: 2,
    baslik: "Sabah Rutini",
    aciklama: "Merhaba selamlaşma dersini tamamlayarak güne başla.",
    xp: 30,
    zorluk: "kolay",
    aktif: true,
  },
  {
    id: 3,
    baslik: "Alfabe Maratonu",
    aciklama: "Hafta bitmeden 3 farklı TİD harfini öğren ve pratik yap.",
    xp: 50,
    zorluk: "orta",
    aktif: true,
  },
  {
    id: 4,
    baslik: "Hatasız Pratik",
    aciklama: "Bir ders quizini hiç hata yapmadan %100 doğrulukla bitir.",
    xp: 40,
    zorluk: "zor",
    aktif: true,
  },
];
depo.handlingoSonId ??= 4;

const gorevler = depo.handlingoGorevler;

export async function gorevleriListele(
  filtre: { zorluk?: SunucuGorevi["zorluk"]; aktif?: boolean } = {}
) {
  return gorevler.filter(
    (g) =>
      (filtre.zorluk === undefined || g.zorluk === filtre.zorluk) &&
      (filtre.aktif === undefined || g.aktif === filtre.aktif)
  );
}

export async function gorevGetir(id: number) {
  return gorevler.find((g) => g.id === id);
}

export async function gorevOlustur(veri: Omit<SunucuGorevi, "id">) {
  depo.handlingoSonId = (depo.handlingoSonId ?? 0) + 1;
  const yeni: SunucuGorevi = { id: depo.handlingoSonId, ...veri };
  gorevler.push(yeni);
  return yeni;
}

export async function gorevGuncelle(
  id: number,
  degisiklik: Partial<Omit<SunucuGorevi, "id">>
) {
  const gorev = gorevler.find((g) => g.id === id);
  if (!gorev) return undefined;
  Object.assign(gorev, degisiklik);
  return gorev;
}

export async function gorevSil(id: number) {
  const sira = gorevler.findIndex((g) => g.id === id);
  if (sira === -1) return false;
  gorevler.splice(sira, 1);
  return true;
}
