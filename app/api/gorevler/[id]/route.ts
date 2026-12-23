import { revalidatePath } from "next/cache";
import { gorevGetir, gorevGuncelle, gorevSil } from "@/backend/gorevDeposu";
import { GorevGuncelleSemasi } from "@/backend/semalar";
import { dogrulamaHatasi, govdeOku, hata, idOku, yetkiKontrol } from "@/backend/api";

type Baglam = { params: Promise<{ id: string }> };

// GET /api/gorevler/[id]
export async function GET(_request: Request, { params }: Baglam) {
  const id = idOku((await params).id);
  if (id === null) return hata(400, "Geçersiz id");

  const gorev = await gorevGetir(id);
  if (!gorev) return hata(404, "Görev bulunamadı");
  return Response.json(gorev);
}

// PATCH /api/gorevler/[id] — gövde: yalnızca değişen alanlar; yalnızca yönetici
export async function PATCH(request: Request, { params }: Baglam) {
  const yetki = await yetkiKontrol("yonetici");
  if ("yanit" in yetki) return yetki.yanit;

  const id = idOku((await params).id);
  if (id === null) return hata(400, "Geçersiz id");

  const govde = await govdeOku(request);
  if (govde === undefined) {
    return hata(400, "İstek gövdesi geçerli JSON olmalı");
  }

  const sonuc = GorevGuncelleSemasi.safeParse(govde);
  if (!sonuc.success) return dogrulamaHatasi(sonuc.error);

  const gorev = await gorevGuncelle(id, sonuc.data);
  if (!gorev) return hata(404, "Görev bulunamadı");

  revalidatePath("/gorevler");
  revalidatePath("/admin");
  return Response.json(gorev);
}

// DELETE /api/gorevler/[id] — yalnızca yönetici
export async function DELETE(_request: Request, { params }: Baglam) {
  const yetki = await yetkiKontrol("yonetici");
  if ("yanit" in yetki) return yetki.yanit;

  const id = idOku((await params).id);
  if (id === null) return hata(400, "Geçersiz id");

  const silindi = await gorevSil(id);
  if (!silindi) return hata(404, "Görev bulunamadı");

  revalidatePath("/gorevler");
  revalidatePath("/admin");
  return new Response(null, { status: 204 });
}
