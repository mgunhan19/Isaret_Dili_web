import "server-only";
import nodemailer from "nodemailer";
import { env } from "./env";

export function epostaAyarliMi() {
  return Boolean(env.EPOSTA_KULLANICI && env.EPOSTA_SIFRE);
}

// Gönderilemezse hata fırlatır
export async function dogrulamaKoduGonder(alici: string, kod: string) {
  if (!epostaAyarliMi()) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("EPOSTA_KULLANICI ve EPOSTA_SIFRE tanımlı değil");
    }
    // Yalnızca geliştirme modunda: posta ayarı yokken akış denenebilsin
    console.log(`[HandLingo] ${alici} için doğrulama kodu: ${kod}`);
    return;
  }

  const port = env.EPOSTA_PORT;
  const tasiyici = nodemailer.createTransport({
    host: env.EPOSTA_HOST,
    port,
    secure: port === 465,
    requireTLS: port !== 465, // şifre asla şifrelenmemiş bağlantıdan gitmez
    auth: { user: env.EPOSTA_KULLANICI, pass: env.EPOSTA_SIFRE },
    connectionTimeout: 10_000,
    socketTimeout: 15_000,
  });

  await tasiyici.sendMail({
    from: { name: "HandLingo", address: env.EPOSTA_KULLANICI! },
    to: alici,
    subject: "HandLingo e-posta doğrulama kodu",
    text: `HandLingo kaydını tamamlamak için doğrulama kodun: ${kod}

Kod 10 dakika geçerlidir. Bu kaydı sen başlatmadıysan bu e-postayı yok sayabilirsin.`,
  });
}
