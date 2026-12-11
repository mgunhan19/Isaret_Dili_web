import { gorevGetir } from "@/backend/gorevDeposu";
import { GorevTamamlaSemasi } from "@/backend/semalar";
import { dogrulamaHatasi, govdeOku, hata, idOku } from "@/backend/api";

type Baglam = { params: Promise<{ id: string }> };

// POST /api/gorevler/[id]/tamamla — gövde: { "oyuncu": "ayse" }
export async function POST(request: Request, { params }: Baglam) {
  const id = idOku((await params).id);
  if (id === null) return hata(400, "Geçersiz id");

  const govde = await govdeOku(request);
  if (govde === undefined) {
    return hata(400, "İstek gövdesi geçerli JSON olmalı");
  }

  const sonuc = GorevTamamlaSemasi.safeParse(govde);
  if (!sonuc.success) return dogrulamaHatasi(sonuc.error);

  const gorev = await gorevGetir(id);
  if (!gorev) return hata(404, "Görev bulunamadı");
  if (!gorev.aktif) return hata(409, "Pasif görev tamamlanamaz");

  // XP miktarını istemci değil, sunucudaki görev kaydı belirler
  return Response.json({
    oyuncu: sonuc.data.oyuncu,
    kazanilanXp: gorev.xp,
  });
}
