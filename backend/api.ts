import * as z from "zod";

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
