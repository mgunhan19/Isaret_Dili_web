import "server-only";
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify(scrypt) as (
  parola: string,
  tuz: Buffer,
  uzunluk: number
) => Promise<Buffer>;

// Kayıt biçimi: "tuz:hash" (ikisi de hex) — prisma/seed.ts ile aynı
export async function parolaHashle(parola: string) {
  const tuz = randomBytes(16); // her kullanıcıya farklı, rastgele tuz
  const hash = await scryptAsync(parola, tuz, 64);
  return `${tuz.toString("hex")}:${hash.toString("hex")}`;
}

export async function parolaDogrula(parola: string, kayitli: string) {
  const [tuzHex, hashHex] = kayitli.split(":");
  if (!tuzHex || !hashHex) return false;

  const beklenen = Buffer.from(hashHex, "hex");
  const hesaplanan = await scryptAsync(
    parola,
    Buffer.from(tuzHex, "hex"),
    beklenen.length
  );
  return timingSafeEqual(hesaplanan, beklenen); // süresi sabit karşılaştırma
}
