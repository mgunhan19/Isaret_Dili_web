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
