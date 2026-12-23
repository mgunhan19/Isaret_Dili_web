import * as z from "zod";
import { mevcutKullanici } from "./dal";
import type { Rol } from "./tipler";

// Tüm hata yanıtları aynı biçimde: { hata: { mesaj, ayrinti? } }
export function hata(status: number, mesaj: string, ayrinti?: unknown) {
  return Response.json({ hata: { mesaj, ayrinti } }, { status });
}

export function dogrulamaHatasi(err: z.ZodError) {
  return hata(400, "Geçersiz girdi", z.flattenError(err).fieldErrors);
}

// Bozuk JSON gelirse hata fırlatmak yerine undefined döner
export async function govdeOku(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return undefined;
  }
}

export function idOku(deger: string) {
  const id = Number(deger);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// Route Handler'lar için yetki kontrolü: 401 (giriş yok) veya 403 (yetki yok)
// yanıtı ya da kullanıcı döner
export async function yetkiKontrol(gerekenRol?: Rol) {
  const kullanici = await mevcutKullanici();
  if (!kullanici) return { yanit: hata(401, "Giriş yapmanız gerekiyor") } as const;
  if (gerekenRol && kullanici.rol !== gerekenRol) {
    return { yanit: hata(403, "Bu işlem için yetkiniz yok") } as const;
  }
  return { kullanici } as const;
}
