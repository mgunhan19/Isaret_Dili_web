import * as z from "zod";

const GorevAlanlari = z.object({
  baslik: z
    .string()
    .trim()
    .min(3, "Başlık en az 3 karakter olmalı")
    .max(60, "Başlık en fazla 60 karakter olabilir"),
  aciklama: z
    .string()
    .trim()
    .max(200, "Açıklama en fazla 200 karakter olabilir"),
  xp: z.coerce
    .number({ error: "XP bir sayı olmalı" })
    .int("XP tam sayı olmalı")
    .min(5, "XP en az 5 olmalı")
    .max(500, "XP en fazla 500 olabilir"),
  zorluk: z.enum(["kolay", "orta", "zor"], "Zorluk kolay, orta veya zor olmalı"),
  kosulTipi: z.enum(
    ["dersTamamla", "isaretOgren", "hatasizDers"],
    "Geçerli bir koşul seçin"
  ),
  hedefSayi: z.coerce
    .number({ error: "Hedef bir sayı olmalı" })
    .int("Hedef tam sayı olmalı")
    .min(1, "Hedef en az 1 olmalı")
    .max(100, "Hedef en fazla 100 olabilir"),
  // Formdan "2026-12-31" gelir, o günün Türkiye saatiyle son anına çevrilir
  bitisTarihi: z
    .string()
    .regex(
      /^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$/,
      "Bir bitiş tarihi seçin"
    )
    .transform((gun) => new Date(`${gun}T23:59:59+03:00`)),
  aktif: z.boolean(),
});

// Oluştururken: açıklama ve aktif verilmezse varsayılan değer alır
export const GorevOlusturSemasi = GorevAlanlari.extend({
  aciklama: GorevAlanlari.shape.aciklama.default(""),
  aktif: GorevAlanlari.shape.aktif.default(true),
});

// Güncellerken: her alan isteğe bağlı, varsayılan yok
export const GorevGuncelleSemasi = GorevAlanlari.partial();

// Liste sorgusu: /api/gorevler?zorluk=zor&aktif=true
export const ListeSorgusu = z.object({
  zorluk: GorevAlanlari.shape.zorluk.optional(),
  aktif: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
});

// Rozet ekleme ve düzenleme formu
export const RozetSemasi = z.object({
  ad: z
    .string()
    .trim()
    .min(3, "Ad en az 3 karakter olmalı")
    .max(60, "Ad en fazla 60 karakter olabilir"),
  aciklama: z
    .string()
    .trim()
    .min(3, "Açıklama en az 3 karakter olmalı")
    .max(200, "Açıklama en fazla 200 karakter olabilir"),
  kosulTipi: z.enum(
    ["dersSayisi", "hatasizOturum", "gunlukSeri", "gorevSayisi", "toplamXp"],
    "Geçerli bir koşul seçin"
  ),
  hedefDeger: z.coerce
    .number({ error: "Hedef bir sayı olmalı" })
    .int("Hedef tam sayı olmalı")
    .min(1, "Hedef en az 1 olmalı")
    .max(100000, "Hedef en fazla 100000 olabilir"),
});

// Ders pratiğinde verilen cevaplar
const DersId = z.string().min(1).max(80);
export const DersTamamlaSemasi = z.object({
  dersId: DersId,
  cevaplar: z.object({
    secimler: z
      .array(z.object({ adim: z.number().int().min(0), cevap: z.string().min(1).max(80) }))
      .max(50),
    eslestirmeler: z
      .array(z.object({ medyaId: DersId, metinId: DersId }))
      .max(100),
  }),
});

// Hesap şemaları
const Eposta = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("Geçerli bir e-posta girin"));

export const KayitSemasi = z.object({
  ad: z
    .string()
    .trim()
    .min(2, "Ad en az 2 karakter olmalı")
    .max(30, "Ad en fazla 30 karakter olabilir"),
  eposta: Eposta,
  parola: z
    .string()
    .min(8, "Parola en az 8 karakter olmalı")
    .regex(/[a-zA-Z]/, "Parola en az bir harf içermeli")
    .regex(/[0-9]/, "Parola en az bir rakam içermeli"),
});

// Kayıt sırasında e-postaya gönderilen 6 haneli kod
export const KodSemasi = z.object({
  kod: z.string().trim().regex(/^[0-9]{6}$/, "Kod 6 rakamdan oluşmalı"),
});

export const GirisSemasi = z.object({
  eposta: Eposta,
  parola: z.string().min(1, "Parola gerekli"),
});
