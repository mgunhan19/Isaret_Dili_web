import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import type { Rol } from "./tipler";

export type OturumVerisi = { kullaniciId: number; rol: Rol };

const YEDI_GUN = 7 * 24 * 60 * 60 * 1000;

// Anahtar eksikse boş anahtarla imzalamak yerine açık bir hata veririz
function anahtarGetir() {
  const deger = process.env.OTURUM_ANAHTARI;
  if (!deger || deger.length < 32) {
    throw new Error(
      "OTURUM_ANAHTARI .env.local dosyasında tanımlı ve en az 32 karakter olmalı"
    );
  }
  return new TextEncoder().encode(deger);
}

// JWT imzalanır, şifrelenmez: içeriğini herkes okuyabilir, ama kimse değiştiremez
export async function imzala(veri: OturumVerisi) {
  return new SignJWT(veri)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(anahtarGetir());
}

export async function dogrula(
  token: string | undefined
): Promise<OturumVerisi | null> {
  if (!token) return null;
  const anahtar = anahtarGetir();
  try {
    const { payload } = await jwtVerify<OturumVerisi>(token, anahtar, {
      algorithms: ["HS256"],
    });
    return { kullaniciId: payload.kullaniciId, rol: payload.rol };
  } catch {
    return null; // imza bozuk veya süresi dolmuş
  }
}

export async function oturumOlustur(veri: OturumVerisi) {
  const cerezler = await cookies();
  cerezler.set("oturum", await imzala(veri), {
    httpOnly: true, // tarayıcıdaki JavaScript okuyamaz
    secure: process.env.NODE_ENV === "production", // canlıda yalnızca HTTPS
    sameSite: "lax",
    path: "/",
    expires: new Date(Date.now() + YEDI_GUN),
  });
}

export async function oturumSil() {
  (await cookies()).delete("oturum");
}

export async function oturumuOku() {
  return dogrula((await cookies()).get("oturum")?.value);
}

// Kod bekleyen kaydın rastgele kimliği: kodu yalnızca kaydı başlatan tarayıcı girebilir
const BEKLEYEN_CEREZ = "bekleyen_kayit";

export async function bekleyenCerezYaz(id: string) {
  (await cookies()).set(BEKLEYEN_CEREZ, id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60, // 1 saat
  });
}

export async function bekleyenCerezOku() {
  return (await cookies()).get(BEKLEYEN_CEREZ)?.value;
}

export async function bekleyenCerezSil() {
  (await cookies()).delete(BEKLEYEN_CEREZ);
}
