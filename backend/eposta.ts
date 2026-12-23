import "server-only";
import nodemailer from "nodemailer";

export function epostaAyarliMi() {
  return Boolean(process.env.EPOSTA_KULLANICI && process.env.EPOSTA_SIFRE);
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

  const port = Number(process.env.EPOSTA_PORT ?? 465);
  const tasiyici = nodemailer.createTransport({
    host: process.env.EPOSTA_HOST ?? "smtp.gmail.com",
    port,
    secure: port === 465,
    requireTLS: port !== 465, // şifre asla şifrelenmemiş bağlantıdan gitmez
    auth: { user: process.env.EPOSTA_KULLANICI, pass: process.env.EPOSTA_SIFRE },
    connectionTimeout: 10_000,
    socketTimeout: 15_000,
  });

  await tasiyici.sendMail({
    from: { name: "HandLingo", address: process.env.EPOSTA_KULLANICI! },
    to: alici,
    subject: "HandLingo e-posta doğrulama kodu",
    text: `HandLingo kaydını tamamlamak için doğrulama kodun: ${kod}

Kod 10 dakika geçerlidir. Bu kaydı sen başlatmadıysan bu e-postayı yok sayabilirsin.`,
  });
}
