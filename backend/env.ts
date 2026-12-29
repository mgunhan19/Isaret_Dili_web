import "server-only";
import * as z from "zod";

// .env.local'da "" bırakılan değer, hiç yazılmamış sayılır
const bosIseYok = (deger: unknown) => (deger === "" ? undefined : deger);

// Ortam değişkenleri tek yerde, bir kez doğrulanır (Hafta 13).
// Eksik ya da hatalı değer, hangi değişken olduğunu söyleyen bir mesajla fark edilir.
const EnvSemasi = z.object({
  DATABASE_URL: z
    .string("DATABASE_URL .env.local dosyasında tanımlı olmalı")
    .startsWith("postgres", "DATABASE_URL bir PostgreSQL adresi olmalı"),
  OTURUM_ANAHTARI: z
    .string("OTURUM_ANAHTARI .env.local dosyasında tanımlı olmalı")
    .min(32, "OTURUM_ANAHTARI en az 32 karakter olmalı"),
  YONETICI_EPOSTA: z.preprocess(
    bosIseYok,
    z
      .string()
      .trim()
      .toLowerCase()
      .pipe(z.email("YONETICI_EPOSTA geçerli bir e-posta olmalı"))
      .optional()
  ),
  // Posta ayarı boşsa geliştirme modunda kod terminale yazılır (backend/eposta.ts)
  EPOSTA_KULLANICI: z.preprocess(bosIseYok, z.string().optional()),
  EPOSTA_SIFRE: z.preprocess(bosIseYok, z.string().optional()),
  EPOSTA_HOST: z.preprocess(bosIseYok, z.string().default("smtp.gmail.com")),
  EPOSTA_PORT: z.preprocess(
    bosIseYok,
    z.coerce.number("EPOSTA_PORT bir sayı olmalı").int().min(1).default(465)
  ),
});

export const env = EnvSemasi.parse(process.env);
